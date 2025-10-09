# 📚 Documentation

## Table of Contents
1. [Getting Started](#getting-started)
2. [API Reference](#api-reference)
3. [Configuration](#configuration)
4. [Troubleshooting](#troubleshooting)
5. [Contributing](#contributing)
6. [License](#license)

## Getting Started

### Prerequisites
- Node.js 18+ 
- Azure OpenAI account
- Chrome/Edge browser
- Git

### Quick Start

1. **Clone and Install**
   ```bash
   git clone https://github.com/yourusername/mcp-pwgen.git
   cd mcp-pwgen
   npm install
   ```

2. **Environment Setup**
   ```bash
   cp .env.example .env
   # Edit .env with your Azure OpenAI credentials
   ```

3. **Start Server**
   ```bash
   npm run mcp-bridge
   ```

4. **Load Extension**
   - Open Chrome/Edge
   - Go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select `browser-extension` folder

## API Reference

### MCP Server Endpoints

#### WebSocket Connection
- **URL**: `ws://localhost:3001`
- **Protocol**: JSON messages

#### Available Tools

##### `start_recording`
Start recording user actions.

**Request:**
```json
{
  "tool": "start_recording",
  "arguments": {
    "sessionName": "My Test Session"
  }
}
```

**Response:**
```json
{
  "sessionId": "session_123",
  "status": "recording_started"
}
```

##### `stop_recording`
Stop recording and return recorded actions.

**Request:**
```json
{
  "tool": "stop_recording",
  "arguments": {
    "sessionId": "session_123"
  }
}
```

**Response:**
```json
{
  "sessionId": "session_123",
  "actions": [
    {
      "type": "click",
      "selector": "#button",
      "timestamp": 1234567890,
      "url": "https://example.com"
    }
  ],
  "status": "recording_stopped"
}
```

##### `generate_ai_test`
Generate Playwright test using AI.

**Request:**
```json
{
  "tool": "generate_ai_test",
  "arguments": {
    "sessionId": "session_123"
  }
}
```

**Response:**
```json
{
  "testCode": "const { test, expect } = require('@playwright/test');...",
  "fileName": "My_Test_Session.spec.cjs",
  "status": "test_generated"
}
```

### Browser Extension API

#### Content Script Events

##### `ACTION_RECORDED`
Sent when a user action is recorded.

**Message:**
```javascript
{
  type: 'ACTION_RECORDED',
  action: {
    type: 'click',
    selector: '#button',
    timestamp: 1234567890,
    url: 'https://example.com'
  }
}
```

#### Background Script Commands

##### `START_RECORDING`
Start recording user actions.

##### `STOP_RECORDING`
Stop recording and send actions to MCP server.

##### `GENERATE_TEST`
Generate test using recorded actions.

## Configuration

### Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `AZURE_OPENAI_ENDPOINT` | Azure OpenAI endpoint URL | Yes | - |
| `AZURE_OPENAI_API_KEY` | Azure OpenAI API key | Yes | - |
| `AZURE_OPENAI_DEPLOYMENT_NAME` | Deployment name | Yes | `gpt-4o` |
| `MCP_SERVER_PORT` | MCP server port | No | `3001` |
| `LOG_LEVEL` | Logging level | No | `info` |

### Browser Extension Settings

#### Manifest Configuration
```json
{
  "manifest_version": 3,
  "name": "AI Playwright Test Generator",
  "version": "1.0.0",
  "permissions": [
    "activeTab",
    "storage"
  ],
  "host_permissions": [
    "http://localhost:3001/*",
    "https://*/*"
  ]
}
```

#### Content Script Configuration
```javascript
// Action recording settings
const RECORDING_CONFIG = {
  captureClicks: true,
  captureInputs: true,
  captureHovers: true,
  captureScrolls: true,
  captureWheelEvents: true,
  maxActions: 1000,
  timeout: 30000
};
```

### MCP Server Configuration

#### WebSocket Server Settings
```typescript
const serverConfig = {
  port: process.env.MCP_SERVER_PORT || 3001,
  maxClients: 10,
  heartbeatInterval: 30000,
  connectionTimeout: 60000
};
```

#### AI Service Configuration
```typescript
const aiConfig = {
  endpoint: process.env.AZURE_OPENAI_ENDPOINT,
  apiKey: process.env.AZURE_OPENAI_API_KEY,
  deploymentName: process.env.AZURE_OPENAI_DEPLOYMENT_NAME,
  maxTokens: 4000,
  temperature: 0.7,
  timeout: 30000
};
```

## Troubleshooting

### Common Issues

#### 1. MCP Server Connection Failed
**Error**: `WebSocket connection failed`

**Solutions:**
- Check if MCP server is running: `npm run mcp-bridge`
- Verify port 3001 is not blocked
- Check firewall settings
- Ensure WebSocket URL is correct: `ws://localhost:3001`

#### 2. Azure OpenAI API Error
**Error**: `API deployment not found`

**Solutions:**
- Verify Azure OpenAI endpoint URL
- Check API key is correct
- Ensure deployment name exists
- Verify deployment is active

#### 3. Browser Extension Not Loading
**Error**: `Could not load manifest`

**Solutions:**
- Check manifest.json syntax
- Verify all required files exist
- Ensure permissions are correct
- Try reloading the extension

#### 4. Test Generation Fails
**Error**: `AI test generation failed`

**Solutions:**
- Check Azure OpenAI quota
- Verify API key permissions
- Ensure deployment is accessible
- Check network connectivity

#### 5. Generated Tests Fail
**Error**: `Test timeout exceeded`

**Solutions:**
- Check selector validity
- Verify page load times
- Increase timeout values
- Add wait conditions

### Debug Mode

Enable debug logging:

```bash
# Set environment variable
export LOG_LEVEL=debug

# Start server with debug logs
npm run mcp-bridge
```

### Log Files

- **MCP Server**: `logs/mcp-server.log`
- **Browser Extension**: Browser console
- **Generated Tests**: `test-results/`

## Contributing

### Development Setup

1. **Fork the repository**
2. **Clone your fork**
   ```bash
   git clone https://github.com/yourusername/mcp-pwgen.git
   cd mcp-pwgen
   ```

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Create feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

5. **Make changes and test**
   ```bash
   npm run lint
   npm test
   ```

6. **Commit changes**
   ```bash
   git add .
   git commit -m "Add your feature"
   ```

7. **Push and create PR**
   ```bash
   git push origin feature/your-feature-name
   ```

### Code Style

- Use TypeScript for server code
- Use JavaScript for browser extension
- Follow ESLint configuration
- Add JSDoc comments for functions
- Write tests for new features

### Testing

Run tests:
```bash
# Unit tests
npm test

# Integration tests
npm run test:integration

# Generated tests
npm run test:generated
```

### Pull Request Guidelines

- Clear description of changes
- Include tests if applicable
- Update documentation
- Ensure CI passes
- Request review from maintainers

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

### MIT License

```
MIT License

Copyright (c) 2024 Your Name

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

**Need Help?** 
- 📧 Email: your-email@example.com
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/mcp-pwgen/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/yourusername/mcp-pwgen/discussions)
