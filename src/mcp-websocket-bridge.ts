// MCP WebSocket Bridge - Connects Browser Extension to MCP Server
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import { spawn, ChildProcess } from 'child_process';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface MCPRequest {
  id: string;
  method: string;
  params?: any;
}

interface MCPResponse {
  id: string;
  result?: any;
  error?: any;
}

class MCPWebSocketBridge {
  private app: express.Application;
  private wss: WebSocketServer;
  private mcpProcess: ChildProcess | null = null;
  private pendingRequests: Map<string, (response: any) => void> = new Map();
  private requestId = 1;

  constructor() {
    this.app = express();
    this.setupMiddleware();
    this.setupRoutes();
  }

  private setupMiddleware() {
    this.app.use(cors({
      origin: true,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
    }));
    this.app.use(express.json());
    this.app.use(express.static(path.join(__dirname, '../browser-extension')));
  }

  private setupRoutes() {
    // Health check
    this.app.get('/api/health', (req, res) => {
      res.json({ 
        status: 'MCP WebSocket Bridge running',
        mcpConnected: this.mcpProcess !== null,
        timestamp: new Date().toISOString()
      });
    });

    // MCP Proxy endpoints for browser extension
    this.app.post('/api/mcp/create-ai-session', async (req, res) => {
      try {
        const { name, baseUrl } = req.body;
        const result = await this.callMCPTool('create_ai_recording_session', {
          name: name || 'Browser Recording Session',
          baseUrl: baseUrl || 'https://example.com'
        });
        res.json({ success: true, result });
      } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    this.app.post('/api/mcp/record-smart-action', async (req, res) => {
      try {
        // 🔍 DEBUG: Log all incoming action data
        console.log('🔍 BRIDGE DEBUG: Received action from extension:', JSON.stringify(req.body, null, 2));
        
        const { sessionId, actionType, selector, value, url, description, text, coordinates, scrollX, scrollY, deltaX, deltaY } = req.body;
        
        // Special logging for scroll actions
        if (actionType === 'scroll') {
          console.log('🔍 SCROLL DEBUG: scrollX =', scrollX, ', scrollY =', scrollY);
        }
        
        const result = await this.callMCPTool('record_smart_action', {
          sessionId,
          actionType,
          selector,
          value,
          url,
          description,
          text,
          coordinates,
          scrollX,
          scrollY,
          deltaX,
          deltaY
        });
        res.json({ success: true, result });
      } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
      }
    });


    this.app.post('/api/mcp/generate-ai-test', async (req, res) => {
      try {
        const { sessionId, testName } = req.body;
        const result = await this.callMCPTool('generate_ai_enhanced_test', { 
          sessionId, 
          testName: testName || 'AI_Enhanced_Test'
        });
        res.json({ success: true, result });
      } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
      }
    });


    this.app.get('/api/mcp/list-sessions', async (req, res) => {
      try {
        const result = await this.callMCPTool('list_ai_sessions', {});
        res.json({ success: true, result });
      } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    this.app.post('/api/mcp/generate-scenarios', async (req, res) => {
      try {
        const { sessionId } = req.body;
        const result = await this.callMCPTool('generate_test_scenarios', { 
          sessionId,
          generateDataDrivenTest: true
        });
        res.json({ success: true, result });
      } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
      }
    });
  }

  private async startMCPServer(): Promise<void> {
    return new Promise((resolve, reject) => {
      console.log('🤖 Starting AI MCP Server...');
      
      this.mcpProcess = spawn('npx', ['tsx', 'src/ai-enhanced-mcp-server.ts'], {
        cwd: path.join(__dirname, '..'),
        stdio: ['pipe', 'pipe', 'pipe'],
        shell: true
      });

      this.mcpProcess.stdout?.on('data', (data) => {
        const output = data.toString();
        console.log('📤 MCP Server:', output.trim());
        
        if (output.includes('AI-Enhanced MCP Server started')) {
          console.log('✅ MCP Server ready for connections');
          resolve();
        }
      });

      this.mcpProcess.stderr?.on('data', (data) => {
        const output = data.toString().trim();
        
        // Check if this is normal MCP server startup/logging (not an actual error)
        if (output.includes('AI-Enhanced MCP Server started') || 
            output.includes('Available AI tools') ||
            output.includes('create_ai_recording_session') ||
            output.includes('record_smart_action') ||
            output.includes('generate_ai_enhanced_test') ||
            output.includes('list_ai_sessions') ||
            output.includes('Connect to Claude Desktop') ||
            output.includes('Environment variables loaded') ||
            output.includes('AZURE_OPENAI_ENDPOINT') ||
            output.includes('AZURE_OPENAI_API_KEY') ||
            output.includes('AZURE_OPENAI_DEPLOYMENT') ||
            output.includes('-----------------------------------------------------------------------------------------------------------------------------') ||
            output.includes('true') || // Debug output
            output.includes('false')) {
          console.log('📤 MCP Server:', output);
          
          if (output.includes('AI-Enhanced MCP Server started')) {
            console.log('✅ MCP Server ready for connections');
            resolve();
          }
        } else {
          // This is an actual error
          console.error('❌ MCP Server Error:', output);
        }
      });

      this.mcpProcess.on('error', (error) => {
        console.error('❌ Failed to start MCP Server:', error);
        reject(error);
      });

      this.mcpProcess.on('exit', (code) => {
        console.log(`🔄 MCP Server exited with code ${code}`);
        this.mcpProcess = null;
      });

      // Timeout after 10 seconds
      setTimeout(() => {
        if (this.mcpProcess && !this.mcpProcess.killed) {
          console.log('✅ MCP Server assumed ready (timeout)');
          resolve();
        }
      }, 10000);
    });
  }

  private createMCPRequest(toolName: string, params: any): any {
    const requestId = `req_${this.requestId++}`;
    return {
      jsonrpc: '2.0',
      id: requestId,
      method: 'tools/call',
      params: {
        name: toolName,
        arguments: params
      }
    };
  }

  private setupRequestTimeout(requestId: string, reject: (error: Error) => void): NodeJS.Timeout {
    return setTimeout(() => {
      if (this.pendingRequests.has(requestId)) {
        this.pendingRequests.delete(requestId);
        reject(new Error('MCP Tool call timeout'));
      }
    }, 30000);
  }

  private async callMCPTool(toolName: string, params: any): Promise<any> {
    if (!this.mcpProcess) {
      throw new Error('MCP Server not running');
    }

    const request = this.createMCPRequest(toolName, params);

    return new Promise((resolve, reject) => {
      // Store the resolver for this request
      this.pendingRequests.set(request.id, (response) => {
        if (response.error) {
          reject(new Error(response.error.message || 'MCP Tool call failed'));
        } else {
          resolve(response.result);
        }
      });

      // Send request to MCP server
      if (this.mcpProcess?.stdin) {
        this.mcpProcess.stdin.write(JSON.stringify(request) + '\n');
      } else {
        reject(new Error('Cannot write to MCP server'));
      }

      // Setup timeout
      this.setupRequestTimeout(request.id, reject);
    });
  }

  private setupWebSocket(server: any) {
    this.wss = new WebSocketServer({ server });

    this.wss.on('connection', (ws: WebSocket) => {
      console.log('🔗 Browser extension connected via WebSocket');

      ws.on('message', async (message: Buffer) => {
        try {
          const data = JSON.parse(message.toString());
          console.log('📨 WebSocket message:', data);

          // Handle different message types
          switch (data.type) {
            case 'mcp_call':
              const result = await this.callMCPTool(data.tool, data.params);
              ws.send(JSON.stringify({
                type: 'mcp_response',
                id: data.id,
                result
              }));
              break;

            case 'ping':
              ws.send(JSON.stringify({ type: 'pong' }));
              break;

            default:
              ws.send(JSON.stringify({
                type: 'error',
                message: `Unknown message type: ${data.type}`
              }));
          }
        } catch (error: any) {
          console.error('❌ WebSocket error:', error);
          ws.send(JSON.stringify({
            type: 'error',
            message: error.message
          }));
        }
      });

      ws.on('close', () => {
        console.log('🔌 Browser extension disconnected');
      });
    });
  }

  public async start(port: number = 3001): Promise<void> {
    try {
      // Start MCP server first
      await this.startMCPServer();

      // Start HTTP server
      const server = this.app.listen(port, () => {
        console.log(`🌉 MCP WebSocket Bridge running on http://localhost:${port}`);
        console.log('📁 Extension files served from: browser-extension/');
        console.log('🔗 Load extension from: chrome://extensions/');
        console.log('');
        console.log('🤖 AI MCP Features Available:');
        console.log('   • Real-time AI analysis during recording');
        console.log('   • Smart selector optimization with Azure OpenAI');
        console.log('   • AI-enhanced test generation with variations');
        console.log('   • Intelligent journey analysis and insights');
        console.log('');
        console.log('📋 MCP API endpoints:');
        console.log('   POST /api/mcp/create-ai-session - Create AI recording session');
        console.log('   POST /api/mcp/record-smart-action - Record action with AI optimization');
        console.log('   POST /api/mcp/generate-ai-test - Generate AI-enhanced test');
        console.log('   POST /api/mcp/generate-scenarios - 🤖 AI Generate 25+ test scenarios');
        console.log('   GET  /api/mcp/list-sessions - List AI sessions');
        console.log('   GET  /api/health - Health check');
      });

      // Setup WebSocket
      this.setupWebSocket(server);

      // Handle MCP server responses
      if (this.mcpProcess?.stdout) {
        this.mcpProcess.stdout.on('data', (data) => {
          const output = data.toString();
          try {
            // Try to parse as JSON response
            const lines = output.split('\n').filter(line => line.trim());
            for (const line of lines) {
              if (line.startsWith('{')) {
                const response = JSON.parse(line);
                if (response.id && this.pendingRequests.has(response.id)) {
                  const resolver = this.pendingRequests.get(response.id);
                  if (resolver) {
                    resolver(response);
                    this.pendingRequests.delete(response.id);
                  }
                }
              }
            }
          } catch (e) {
            // Not JSON, just log output
            if (!output.includes('MCP Server:')) {
              console.log('📤 MCP:', output.trim());
            }
          }
        });
      }

    } catch (error) {
      console.error('❌ Failed to start MCP WebSocket Bridge:', error);
      process.exit(1);
    }
  }

  public stop() {
    if (this.mcpProcess) {
      this.mcpProcess.kill();
      this.mcpProcess = null;
    }
    if (this.wss) {
      this.wss.close();
    }
  }
}

// Start server if run directly
const isMainModule = process.argv[1] && (
  process.argv[1].includes('mcp-websocket-bridge') || 
  process.argv[1].endsWith('mcp-websocket-bridge.ts')
);

if (isMainModule) {
  const bridge = new MCPWebSocketBridge();
  bridge.start(3001);

  // Graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down MCP WebSocket Bridge...');
    bridge.stop();
    process.exit(0);
  });
}

export { MCPWebSocketBridge };
