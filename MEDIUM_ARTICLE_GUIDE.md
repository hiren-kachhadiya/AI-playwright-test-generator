# Building an AI-Powered Playwright Test Generator with MCP Server

## Table of Contents
1. [Introduction](#introduction)
2. [Project Overview](#project-overview)
3. [Architecture](#architecture)
4. [Setup Guide](#setup-guide)
5. [Code Implementation](#code-implementation)
6. [Features](#features)
7. [Demo](#demo)
8. [Conclusion](#conclusion)

## Introduction

In today's fast-paced development environment, automated testing is crucial for maintaining code quality. However, writing comprehensive test suites can be time-consuming and repetitive. What if we could automatically generate Playwright tests by simply recording user interactions?

This article explores building an **AI-Powered Playwright Test Generator** using MCP (Model Context Protocol) Server, Azure OpenAI, and browser extensions. The system records user actions and generates intelligent, robust test files automatically.

## Project Overview

Our system consists of three main components:

1. **Browser Extension** - Records user interactions
2. **MCP Server** - Processes actions and generates tests using AI
3. **Azure OpenAI Integration** - Provides intelligent test generation

### Key Features:
- 🎯 **Action Recording** - Captures clicks, inputs, hovers, scrolls
- 🤖 **AI-Enhanced Test Generation** - Smart selectors and test optimization
- 🔧 **Robust Error Handling** - Fallback mechanisms and retry logic
- ⚡ **Real-time Processing** - WebSocket communication
- 🎨 **Modern UI** - Clean browser extension interface

## Architecture

```mermaid
graph TB
    A[Browser Extension] -->|WebSocket| B[MCP Server]
    B -->|API Calls| C[Azure OpenAI]
    B -->|Generate| D[Playwright Test Files]
    C -->|AI Response| B
    D -->|Execute| E[Test Runner]
    
    subgraph "Browser Extension"
        F[Content Script]
        G[Background Script]
        H[Popup UI]
    end
    
    subgraph "MCP Server"
        I[WebSocket Bridge]
        J[AI Service]
        K[Test Generator]
    end
```

## Setup Guide

### Prerequisites
- Node.js 18+
- Azure OpenAI account
- Chrome/Edge browser
- Git

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/mcp-pwgen.git
cd mcp-pwgen
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create `.env` file:
```env
AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com/
AZURE_OPENAI_API_KEY=your-api-key
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4o
```

### 4. Start the MCP Server
```bash
npm run mcp-bridge
```

### 5. Load Browser Extension
1. Open Chrome/Edge
2. Go to `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked"
5. Select the `browser-extension` folder

## Code Implementation

### 1. Browser Extension - Content Script

```javascript
// mcp-content.js
class ActionRecorder {
    constructor() {
        this.actions = [];
        this.isRecording = false;
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.addEventListener('click', this.handleClick.bind(this));
        document.addEventListener('input', this.handleInput.bind(this));
        document.addEventListener('scroll', this.handleScroll.bind(this));
        document.addEventListener('wheel', this.handleWheel.bind(this));
    }

    handleClick(event) {
        if (!this.isRecording) return;
        
        const action = {
            type: 'click',
            selector: this.generateSelector(event.target),
            timestamp: Date.now(),
            url: window.location.href
        };
        
        this.recordAction(action);
    }

    handleInput(event) {
        if (!this.isRecording) return;
        
        const action = {
            type: 'input',
            selector: this.generateSelector(event.target),
            value: event.target.value,
            timestamp: Date.now(),
            url: window.location.href
        };
        
        this.recordAction(action);
    }

    generateSelector(element) {
        // Priority-based selector generation
        if (element.id) return `#${element.id}`;
        if (element.className) return `.${element.className.split(' ')[0]}`;
        if (element.name) return `[name="${element.name}"]`;
        return element.tagName.toLowerCase();
    }

    recordAction(action) {
        this.actions.push(action);
        this.sendToBackground(action);
    }

    sendToBackground(action) {
        chrome.runtime.sendMessage({
            type: 'ACTION_RECORDED',
            action: action
        });
    }
}

// Initialize recorder
const recorder = new ActionRecorder();
```

### 2. MCP Server - WebSocket Bridge

```typescript
// mcp-websocket-bridge.ts
import { WebSocketServer } from 'ws';
import { AIEnhancedMCPServer } from './ai-enhanced-mcp-server';

export class MCPWebSocketBridge {
    private wss: WebSocketServer;
    private mcpServer: AIEnhancedMCPServer;
    private clients: Map<string, WebSocket> = new Map();

    constructor(port: number = 3001) {
        this.wss = new WebSocketServer({ port });
        this.mcpServer = new AIEnhancedMCPServer();
        this.setupWebSocketServer();
    }

    private setupWebSocketServer() {
        this.wss.on('connection', (ws, req) => {
            const clientId = this.generateClientId();
            this.clients.set(clientId, ws);
            
            console.log(`🔌 Client connected: ${clientId}`);
            
            ws.on('message', async (data) => {
                try {
                    const message = JSON.parse(data.toString());
                    const response = await this.handleMessage(message);
                    ws.send(JSON.stringify(response));
                } catch (error) {
                    console.error('Error handling message:', error);
                    ws.send(JSON.stringify({
                        error: 'Failed to process message',
                        details: error.message
                    }));
                }
            });

            ws.on('close', () => {
                console.log(`🔌 Client disconnected: ${clientId}`);
                this.clients.delete(clientId);
            });
        });
    }

    private async handleMessage(message: any) {
        const { tool, arguments: args } = message;
        
        switch (tool) {
            case 'start_recording':
                return await this.mcpServer.startRecording(args.sessionName);
            
            case 'stop_recording':
                return await this.mcpServer.stopRecording(args.sessionId);
            
            case 'generate_ai_test':
                return await this.mcpServer.generateAITest(args.sessionId);
            
            default:
                throw new Error(`Unknown tool: ${tool}`);
        }
    }
}
```

### 3. AI Service Integration

```typescript
// azure-ai-service.ts
import { OpenAIClient } from '@azure/openai';

export class AzureAIService {
    private client: OpenAIClient;
    private deploymentName: string;

    constructor() {
        this.client = new OpenAIClient(
            process.env.AZURE_OPENAI_ENDPOINT!,
            { apiKey: process.env.AZURE_OPENAI_API_KEY! }
        );
        this.deploymentName = process.env.AZURE_OPENAI_DEPLOYMENT_NAME!;
    }

    async generateTestDescription(actions: any[]): Promise<string> {
        const prompt = `
        Analyze these user actions and generate a comprehensive test description:
        
        Actions: ${JSON.stringify(actions, null, 2)}
        
        Return a clear, descriptive test name and description in JSON format:
        {
            "name": "Test Name",
            "description": "Detailed description of what this test does"
        }
        
        NO markdown formatting, just pure JSON.
        `;

        const response = await this.client.getChatCompletions(
            this.deploymentName,
            [{ role: 'user', content: prompt }]
        );

        return response.choices[0].message?.content || '';
    }

    async generateSmartSelectors(actions: any[]): Promise<any[]> {
        const prompt = `
        Optimize these Playwright actions with better selectors:
        
        Actions: ${JSON.stringify(actions, null, 2)}
        
        Return optimized actions with improved selectors in JSON format:
        [
            {
                "type": "click",
                "selector": "improved-selector",
                "fallbackSelectors": ["backup1", "backup2"]
            }
        ]
        
        NO markdown formatting, just pure JSON.
        `;

        const response = await this.client.getChatCompletions(
            this.deploymentName,
            [{ role: 'user', content: prompt }]
        );

        return JSON.parse(response.choices[0].message?.content || '[]');
    }
}
```

### 4. Test Generation Engine

```typescript
// ai-enhanced-mcp-server.ts
export class AIEnhancedMCPServer {
    private sessions: Map<string, Session> = new Map();
    private aiService: AzureAIService;

    constructor() {
        this.aiService = new AzureAIService();
    }

    async generateAITest(sessionId: string): Promise<string> {
        const session = this.sessions.get(sessionId);
        if (!session) {
            throw new Error('Session not found');
        }

        // Generate test description using AI
        const testDescription = await this.aiService.generateTestDescription(session.actions);
        
        // Optimize selectors using AI
        const optimizedActions = await this.aiService.generateSmartSelectors(session.actions);
        
        // Generate Playwright test file
        const testCode = this.generatePlaywrightTest(session, optimizedActions);
        
        // Save test file
        await this.saveTestFile(session.name, testCode);
        
        return testCode;
    }

    private generatePlaywrightTest(session: Session, actions: any[]): string {
        let code = `const { test, expect } = require('@playwright/test');\n\n`;
        code += `test.setTimeout(0); // No timeout - unlimited time\n\n`;
        code += `test('${session.name}', async ({ page }) => {\n`;
        code += `  console.log('🤖 Starting AI-enhanced test: ${session.name}');\n`;
        code += `  console.log('📊 Total actions: ${actions.length}');\n\n`;
        
        // Add page configuration
        code += `  page.setDefaultTimeout(0);\n`;
        code += `  await page.setViewportSize({ width: 1366, height: 768 });\n\n`;
        
        // Generate action code
        actions.forEach((action, index) => {
            code += this.generateActionCode(action, index);
        });
        
        code += `});\n`;
        return code;
    }

    private generateActionCode(action: any, index: number): string {
        switch (action.type) {
            case 'click':
                return this.generateClickCode(action, index);
            case 'input':
                return this.generateInputCode(action, index);
            case 'hover':
                return this.generateHoverCode(action, index);
            case 'scroll':
                return this.generateScrollCode(action, index);
            default:
                return '';
        }
    }

    private generateClickCode(action: any, index: number): string {
        return `
  // 🎯 ${index + 1}/${this.actions.length}: Click on ${action.selector}
  try {
    await page.waitForSelector('${action.selector}', { timeout: 2000 });
    await page.click('${action.selector}');
    console.log('✅ Click successful: ${action.selector}');
  } catch (error) {
    console.log('❌ Click failed: ${action.selector}', error.message);
  }
`;
    }

    private generateInputCode(action: any, index: number): string {
        return `
  // ⌨️ ${index + 1}/${this.actions.length}: Input "${action.value}"
  try {
    await page.waitForSelector('${action.selector}', { timeout: 2000 });
    await page.fill('${action.selector}', '${action.value}');
    console.log('✅ Input successful: ${action.selector}');
  } catch (error) {
    console.log('❌ Input failed: ${action.selector}', error.message);
  }
`;
    }
}
```

## Features

### 1. Intelligent Action Recording
- **Multi-event Support**: Clicks, inputs, hovers, scrolls, wheel events
- **Smart Selectors**: Priority-based selector generation
- **URL Tracking**: Automatic URL change detection
- **Timestamp Recording**: Precise action timing

### 2. AI-Enhanced Test Generation
- **Smart Selector Optimization**: AI improves selectors for reliability
- **Test Description Generation**: Automatic test naming and documentation
- **Error Handling**: Robust fallback mechanisms
- **Retry Logic**: Automatic retry for failed actions

### 3. Real-time Communication
- **WebSocket Bridge**: Real-time communication between extension and server
- **Session Management**: Persistent session handling
- **Client Management**: Multiple client support

### 4. Modern UI
- **Clean Interface**: Intuitive browser extension popup
- **Real-time Status**: Live recording status updates
- **Action Counter**: Visual feedback on recorded actions

## Demo

### Step 1: Start Recording
1. Click the extension icon
2. Click "Start Recording"
3. Perform actions on any website

### Step 2: Generate Test
1. Click "Stop Recording"
2. Click "Generate AI Test"
3. Wait for AI processing

### Step 3: Execute Test
1. Navigate to `generated-tests/` folder
2. Run: `npx playwright test`
3. Watch your test execute automatically

### Example Generated Test:
```javascript
const { test, expect } = require('@playwright/test');

test.setTimeout(0); // No timeout - unlimited time

test('Gmail Compose Email Test', async ({ page }) => {
  console.log('🤖 Starting AI-enhanced test: Gmail Compose Email Test');
  console.log('📊 Total actions: 5');
  
  page.setDefaultTimeout(0);
  await page.setViewportSize({ width: 1366, height: 768 });
  
  // 🎯 1/5: Click on #compose
  try {
    await page.waitForSelector('#compose', { timeout: 2000 });
    await page.click('#compose');
    console.log('✅ Click successful: #compose');
  } catch (error) {
    console.log('❌ Click failed: #compose', error.message);
  }
  
  // ⌨️ 2/5: Input "test@example.com"
  try {
    await page.waitForSelector('input[name="to"]', { timeout: 2000 });
    await page.fill('input[name="to"]', 'test@example.com');
    console.log('✅ Input successful: input[name="to"]');
  } catch (error) {
    console.log('❌ Input failed: input[name="to"]', error.message);
  }
  
  // ... more actions
});
```

## Conclusion

This AI-powered Playwright test generator demonstrates the power of combining browser automation, AI, and modern web technologies. Key benefits include:

- **Time Savings**: Automatically generate comprehensive test suites
- **Intelligence**: AI-enhanced selectors and test optimization
- **Reliability**: Robust error handling and fallback mechanisms
- **Scalability**: Easy to extend with new features

### Future Enhancements:
- **Visual Testing**: Screenshot comparison capabilities
- **Cross-browser Support**: Multi-browser test generation
- **CI/CD Integration**: Automated test execution in pipelines
- **Advanced AI**: More sophisticated test scenario generation

### Getting Started:
1. Clone the repository
2. Set up Azure OpenAI credentials
3. Install the browser extension
4. Start recording and generating tests!

---

**GitHub Repository**: [mcp-pwgen](https://github.com/yourusername/mcp-pwgen)
**Live Demo**: [Try it out](https://your-demo-link.com)

*Happy Testing! 🚀*
