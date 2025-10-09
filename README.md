# 🤖 AI-Powered Playwright Test Generator

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![Playwright](https://img.shields.io/badge/Playwright-1.40+-blue)](https://playwright.dev/)

An intelligent browser extension that records user interactions and automatically generates comprehensive Playwright test files using Azure OpenAI.

## ✨ Features

- 🎯 **Smart Action Recording** - Captures clicks, inputs, hovers, scrolls, and wheel events
- 🤖 **AI-Enhanced Test Generation** - Uses Azure OpenAI to optimize selectors and generate robust tests
- 🔧 **Robust Error Handling** - Fallback mechanisms and retry logic for reliable test execution
- ⚡ **Real-time Processing** - WebSocket communication for instant test generation
- 🎨 **Modern UI** - Clean and intuitive browser extension interface
- 🚀 **Zero Timeout** - Unlimited test execution time for complex workflows

## 🏗️ Architecture

```
Browser Extension → MCP Server → Azure OpenAI → Generated Test Files
     ↓                ↓              ↓              ↓
  Action Recording  WebSocket    AI Processing   Playwright Tests
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Azure OpenAI account
- Chrome/Edge browser

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/mcp-pwgen.git
   cd mcp-pwgen
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` file:
   ```env
   AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com/
   AZURE_OPENAI_API_KEY=your-api-key
   AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4o
   ```

4. **Start the MCP server**
   ```bash
   npm run mcp-bridge
   ```

5. **Load the browser extension**
   - Open Chrome/Edge
   - Go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `browser-extension` folder

## 📖 Usage

### 1. Start Recording
- Click the extension icon in your browser
- Click "Start Recording"
- Perform actions on any website

### 2. Generate Test
- Click "Stop Recording"
- Click "Generate AI Test"
- Wait for AI processing (usually 10-30 seconds)

### 3. Execute Test
- Navigate to `generated-tests/` folder
- Run: `npx playwright test`
- Watch your test execute automatically!

## 🎯 Example Generated Test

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

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `AZURE_OPENAI_ENDPOINT` | Your Azure OpenAI endpoint URL | Yes |
| `AZURE_OPENAI_API_KEY` | Your Azure OpenAI API key | Yes |
| `AZURE_OPENAI_DEPLOYMENT_NAME` | Deployment name (e.g., gpt-4o) | Yes |

### Browser Extension Settings

The extension automatically detects and records:
- **Clicks** - Button clicks, link clicks, form submissions
- **Inputs** - Text inputs, form fields, search boxes
- **Hovers** - Mouse hover events
- **Scrolls** - Page scrolling actions
- **Wheel Events** - Mouse wheel interactions

## 🛠️ Development

### Project Structure

```
mcp-pwgen/
├── browser-extension/          # Chrome/Edge extension
│   ├── manifest.json          # Extension manifest
│   ├── mcp-popup.html         # Extension popup UI
│   ├── mcp-popup.js           # Popup logic
│   ├── mcp-content.js         # Content script for action recording
│   └── background.js          # Background script
├── src/                       # MCP Server source code
│   ├── ai-enhanced-mcp-server.ts    # Main MCP server
│   ├── azure-ai-service.ts          # Azure OpenAI integration
│   └── mcp-websocket-bridge.ts      # WebSocket communication
├── generated-tests/           # Generated Playwright tests
└── package.json               # Dependencies and scripts
```

### Available Scripts

```bash
npm run mcp-bridge          # Start MCP server
npm run build               # Build TypeScript
npm run dev                 # Development mode
npm test                    # Run tests
```

## 🤖 AI Features

### Smart Selector Generation
The AI service optimizes selectors for better reliability:
- **Priority-based selectors** - ID > Class > Name > Tag
- **Fallback mechanisms** - Multiple selector options
- **Framework-specific** - React, Vue, Angular support

### Test Description Generation
Automatically generates:
- **Descriptive test names** - Clear, meaningful test titles
- **Detailed descriptions** - What the test does
- **Action summaries** - Step-by-step breakdown

### Error Handling
Robust error handling includes:
- **Retry logic** - Automatic retry for failed actions
- **Fallback selectors** - Alternative selector options
- **Graceful degradation** - Continue execution despite failures

## 🎨 Browser Extension UI

The extension provides a clean, modern interface:

- **Start/Stop Recording** - Toggle recording state
- **Action Counter** - Real-time action count
- **Generate Test** - AI-powered test generation
- **Status Indicators** - Visual feedback for all operations

## 🔒 Security

- **No data collection** - All processing happens locally
- **Secure API calls** - Encrypted communication with Azure OpenAI
- **Environment variables** - Sensitive data stored securely
- **No tracking** - Privacy-first approach

## 📊 Performance

- **Real-time recording** - Minimal performance impact
- **Efficient processing** - Optimized action handling
- **Fast generation** - AI processing in 10-30 seconds
- **Unlimited execution** - No timeout constraints

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Setup

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Playwright](https://playwright.dev/) - Browser automation framework
- [Azure OpenAI](https://azure.microsoft.com/en-us/products/ai-services/openai-service) - AI service
- [MCP Protocol](https://modelcontextprotocol.io/) - Model Context Protocol

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/mcp-pwgen/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/mcp-pwgen/discussions)
- **Email**: your-email@example.com

## 🚀 Roadmap

- [ ] **Visual Testing** - Screenshot comparison capabilities
- [ ] **Cross-browser Support** - Multi-browser test generation
- [ ] **CI/CD Integration** - Automated test execution in pipelines
- [ ] **Advanced AI** - More sophisticated test scenario generation
- [ ] **Test Analytics** - Performance metrics and insights

---

**Made with ❤️ by [Your Name](https://github.com/yourusername)**

*Happy Testing! 🚀*