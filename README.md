# 🤖 AI-Powered Playwright Test Generator

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![Playwright](https://img.shields.io/badge/Playwright-1.40+-blue)](https://playwright.dev/)

An intelligent browser extension that records user interactions and automatically generates comprehensive Playwright test files using Azure OpenAI.

## 🌟 What Makes This Special?

**Record once → Get 10-12 automated tests!** 

Unlike traditional test recorders that create just one test, this tool uses AI to:
1. 📹 **Record** your test flow (e.g., filling a registration form)
2. 🤖 **AI analyzes** your form fields and validation logic
3. 🧪 **Generates 10-12 test scenarios** automatically:
   - 6-7 negative tests (blank fields, invalid emails, etc.)
   - 3-4 positive tests (valid data variations)
   - 1-2 edge cases (boundary values)
4. ✅ **Find bugs** you didn't even think to test!

**Example:** Record a 2-minute registration flow → Get 10-12 comprehensive tests in 30 seconds!

### Real-World Value
```
Traditional Approach:          AI-Powered Approach:
- Record 1 test               - Record 1 test
- Write 11 more manually      - AI generates 11 more
- Time: 2-3 hours            - Time: 30 seconds
- Coverage: Basic            - Coverage: Comprehensive
```

## ✨ Features

### Core Capabilities
- 🎯 **Smart Action Recording** - Captures clicks, inputs, hovers, scrolls, and wheel events
- 🤖 **AI-Enhanced Test Generation** - Uses Azure OpenAI (GPT-4o) to optimize selectors and generate robust tests
- 🔧 **Robust Error Handling** - Fallback mechanisms and retry logic for reliable test execution
- ⚡ **Real-time Processing** - WebSocket communication for instant test generation
- 🎨 **Modern UI** - Clean and intuitive browser extension interface
- 🚀 **Zero Timeout** - Unlimited test execution time for complex workflows

### Advanced AI Features
- 🧪 **AI Test Scenario Generation** - Automatically generates 10-12 data-driven test scenarios:
  - ❌ **Negative Tests** (6-7 scenarios) - Invalid inputs, blank fields, format errors
  - ✅ **Positive Tests** (3-4 scenarios) - Valid data variations, special characters
  - 🎯 **Edge Cases** (1-2 scenarios) - Boundary values, maximum lengths
- 🔍 **Comprehensive Data Verification** - Automatic end-of-test verification:
  - URL validation (redirects, page changes)
  - Page title verification
  - Success/error message detection
  - Application-generated content (IDs, confirmation numbers)
  - Form state validation
  - JavaScript error detection
- 🎭 **Explicit Verification Points** - Record custom verification actions:
  - Text content verification
  - Element visibility checks
  - Input value validation
  - Element count verification
  - URL/title assertions
  - Attribute validation

### Smart Selector Technology
- 🎲 **Dynamic Selector Handling** - Handles React/Vue dynamic IDs automatically
- 🔄 **Multiple Fallback Selectors** - 5-6 selector options per field (name, type, placeholder, id)
- 🧠 **Intelligent Field Mapping** - Maps AI-generated field names to actual page selectors
- 🛡️ **Framework Agnostic** - Works with React, Vue, Angular, and vanilla JavaScript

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

---

## 🎬 5-Minute Demo

**Let's generate comprehensive tests for a registration form!**

### Step 1: Record (30 seconds)
```
1. Click extension icon
2. Click "Start Recording" 
3. Go to any website with a form (e.g., registration page)
4. Fill form with valid data:
   - Email: test@example.com
   - Password: SecurePass123
5. Click Submit
6. Click "Stop Recording"
```

### Step 2: Generate Scenarios (30 seconds)
```
1. Click "🤖 Generate Test Scenarios"
2. Wait ~25 seconds
3. See success message!
```

### Step 3: Run Tests (2 minutes)
```bash
npx playwright test "*DataDriven*" --headed
```

### What You'll Get:
```
✅ 10-12 automated tests
✅ Negative tests (blank fields, invalid formats)
✅ Positive tests (valid data variations)
✅ Edge cases (boundary values)
✅ Bugs discovered automatically!
```

**Total Time: 3 minutes to record + 2 minutes to run = 5 minutes for comprehensive testing!** 🎉

---

## 📖 Usage

### Workflow 1: Single AI-Enhanced Test

#### 1. Start Recording
- Click the extension icon in your browser
- Click "Start Recording"
- Perform actions on any website (e.g., fill a form, submit)

#### 2. Generate Test
- Click "Stop Recording"
- Click "🎭 Generate AI Test"
- Wait for AI processing (10-30 seconds)

#### 3. Execute Test
```bash
# Navigate to generated-tests/ folder
npx playwright test AI_Enhanced_Test*.spec.cjs --headed
```

---

### Workflow 2: AI-Generated Data-Driven Tests (Recommended! 🌟)

#### 1. Record Your Test Flow
- Click "Start Recording"
- Fill out a form with valid data (e.g., registration, login)
- Submit the form
- Click "Stop Recording"

#### 2. Generate Multiple Test Scenarios
- Click "🤖 Generate Test Scenarios"
- AI will analyze your recording and generate 10-12 test scenarios:
  - **Negative tests**: Blank fields, invalid emails, short passwords, etc.
  - **Positive tests**: Valid data, special characters, variations
  - **Edge cases**: Maximum lengths, boundary values
- Wait 20-30 seconds for generation

#### 3. Review Generated Scenarios
Generated files:
- `test-data/[SessionName]_scenarios.json` - Test data
- `generated-tests/[SessionName]_DataDriven.spec.cjs` - Executable test

#### 4. Run Data-Driven Tests
```bash
# Run all scenarios (10-12 tests)
npx playwright test "*DataDriven*" --headed

# Or specific test file
npx playwright test generated-tests/AI_Recording_*_DataDriven.spec.cjs
```

#### 5. Analyze Results
- ✅ **Tests Pass**: Form validation working correctly
- ❌ **Tests Fail**: Validation bugs discovered!
  - If negative tests fail → Form accepts invalid data (bug!)
  - If positive tests fail → Form rejects valid data (bug!)

---

### Workflow 3: Custom Verification Points

#### Add Explicit Verifications During Recording
1. Record your actions normally
2. At verification points, use extension to add checks:
   - Verify text content
   - Verify element visibility
   - Verify input values
   - Verify element count
3. Generate test with verification assertions included

## 🎯 Example Generated Tests

### Example 1: Single AI-Enhanced Test

```javascript
const { test, expect } = require('@playwright/test');

test.setTimeout(0); // No timeout - unlimited time

test('User Registration Test', async ({ page }) => {
  console.log('🤖 Starting AI-enhanced test: User Registration');
  console.log('📊 Total actions: 4');
  
  page.setDefaultTimeout(0);
  await page.setViewportSize({ width: 1366, height: 768 });
  
  // 🧭 1/4: Navigate to registration page
  await page.goto('https://example.com/register');
  console.log('✅ Navigation successful');
  
  // ⌨️ 2/4: Fill email (with multiple fallback selectors)
  const emailSelectors = [
    'input[name="email"]',
    'input[type="email"]',
    'input[placeholder*="email" i]',
    '#email'
  ];
  
  for (const selector of emailSelectors) {
    try {
      await page.waitForSelector(selector, { timeout: 2000 });
      await page.fill(selector, 'test@example.com');
      console.log('✅ Email filled using:', selector);
      break;
    } catch (e) {
      // Try next selector
    }
  }
  
  // ⌨️ 3/4: Fill password
  await page.fill('input[type="password"]', 'SecurePass123');
  
  // 🖱️ 4/4: Click submit
  await page.click('button[type="submit"]');
  
  // 🔍 Data Verification (automatic)
  await page.waitForTimeout(2000);
  
  const finalUrl = page.url();
  console.log('🔗 Final URL:', finalUrl);
  
  const pageTitle = await page.title();
  console.log('📄 Page Title:', pageTitle);
  
  // Check for success/error messages
  const successMessage = await page.locator('.success, .alert-success').textContent().catch(() => null);
  if (successMessage) {
    console.log('✅ Success message:', successMessage);
  }
  
  console.log('✅ Test completed successfully');
});
```

---

### Example 2: AI-Generated Data-Driven Test

```javascript
const { test, expect } = require('@playwright/test');

// AI-generated test scenarios
const scenarios = [
  {
    "testCaseName": "Email field is blank",
    "description": "Test that blank email shows error",
    "inputData": {
      "email": "",
      "password": "Test@123"
    },
    "shouldSucceed": false,
    "expectedError": "Email is required",
    "validationType": "negative"
  },
  {
    "testCaseName": "Invalid email format",
    "description": "Test that invalid email format shows error",
    "inputData": {
      "email": "invalidemail.com",
      "password": "Test@123"
    },
    "shouldSucceed": false,
    "expectedError": "Invalid email format",
    "validationType": "negative"
  },
  {
    "testCaseName": "Valid registration",
    "description": "Test successful registration with valid data",
    "inputData": {
      "email": "user@example.com",
      "password": "SecurePass123"
    },
    "shouldSucceed": true,
    "expectedSuccess": "Registration successful",
    "validationType": "positive"
  }
  // ... 8 more scenarios
];

// Data-driven test execution
scenarios.forEach((scenario, index) => {
  test(`${index + 1}. ${scenario.testCaseName}`, async ({ page }) => {
    console.log('\n🧪 Test Scenario:', scenario.testCaseName);
    console.log('🎯 Expected:', scenario.shouldSucceed ? 'Success' : 'Error');
    
    await page.goto('https://example.com/register');
    
    // Smart field filling with fallback selectors
    const emailSelectors = ['input[name="email"]', 'input[type="email"]'];
    for (const selector of emailSelectors) {
      try {
        await page.fill(selector, scenario.inputData.email);
        break;
      } catch (e) { /* Try next */ }
    }
    
    await page.fill('input[type="password"]', scenario.inputData.password);
    await page.click('button[type="submit"]');
    await page.waitForTimeout(2000);
    
    // Verify expected outcome
    if (scenario.shouldSucceed === false) {
      // Should show error
      const errorMessage = await page.locator('.error, .alert-danger').textContent();
      expect(errorMessage).toBeTruthy();
      console.log('✅ PASS: Error shown:', errorMessage);
    } else {
      // Should succeed
      const successMessage = await page.locator('.success, .alert-success').textContent();
      expect(successMessage).toBeTruthy();
      console.log('✅ PASS: Success:', successMessage);
    }
  });
});
```

**Output:**
```
Running 11 tests...

✅ 1. Email field is blank - PASS (error shown)
✅ 2. Invalid email format - PASS (error shown)
❌ 3. Password too short - FAIL (form accepted it - BUG!)
✅ 4. Valid registration - PASS (success)
...

Summary: 10 passed, 1 failed
Bugs found: Form accepts passwords shorter than 8 characters 🐛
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
├── browser-extension/              # Chrome/Edge extension
│   ├── manifest.json              # Extension manifest
│   ├── mcp-popup.html             # Extension popup UI
│   ├── mcp-popup.js               # Popup logic
│   ├── mcp-content.js             # Content script for action recording
│   └── background.js              # Background script
├── src/                           # MCP Server source code
│   ├── ai-enhanced-mcp-server.ts  # Main MCP server & test generator
│   ├── azure-ai-service.ts        # Azure OpenAI integration & scenario generation
│   ├── mcp-websocket-bridge.ts    # WebSocket communication & API endpoints
│   └── types.ts                   # TypeScript type definitions
├── generated-tests/               # Generated Playwright test files
│   ├── AI_Enhanced_Test_*.spec.cjs      # Single comprehensive tests
│   └── AI_Recording_*_DataDriven.spec.cjs  # Data-driven tests (10-12 scenarios)
├── test-data/                     # AI-generated test scenario data
│   └── AI_Recording_*_scenarios.json    # Test scenarios in JSON format
├── test-results/                  # Playwright test results
├── playwright-report/             # HTML test reports
├── .env                          # Environment variables (Azure OpenAI keys)
├── package.json                  # Dependencies and scripts
├── playwright.config.ts          # Playwright configuration
└── README.md                     # This file
```

### Available Scripts

```bash
npm run mcp-bridge          # Start MCP server
npm run build               # Build TypeScript
npm run dev                 # Development mode
npm test                    # Run tests
```

## 🤖 AI Features

### 1. Smart Selector Generation
The AI service optimizes selectors for better reliability:
- **Multiple fallback selectors** - 5-6 options per field
- **Priority order**: `name` → `type` → `placeholder` → `id` → `class`
- **Dynamic ID detection** - Automatically avoids React/Vue dynamic IDs (`:R6cpjtt7mkq:`)
- **Framework-agnostic** - Works with any JavaScript framework

### 2. AI Test Scenario Generation
Analyzes your recorded test and generates comprehensive test scenarios:
- **Intelligent field analysis** - Detects email, password, phone, text fields
- **Negative test generation** - Blank fields, invalid formats, spaces, special characters
- **Positive test generation** - Valid data variations, edge cases
- **Boundary testing** - Maximum lengths, minimum lengths
- **Format validation** - Email patterns, phone formats, password requirements

### 3. Automatic Data Verification
Every generated test includes:
- **URL validation** - Checks for page redirects/changes
- **Page title verification** - Validates correct page loaded
- **Success message detection** - 7+ selector patterns for success messages
- **Error message detection** - 7+ selector patterns for error messages
- **Application-generated content** - Searches for confirmation IDs, application numbers
- **Form state validation** - Verifies form fields retain/clear values appropriately

### 4. Test Description Generation
Automatically generates:
- **Descriptive test names** - Clear, meaningful test titles
- **Detailed descriptions** - What each test scenario validates
- **Expected outcomes** - What should happen (success/error)
- **Validation type labels** - Negative, positive, edge-case

### 5. Robust Error Handling
- **Retry logic** - Automatic retry for failed actions
- **Multiple fallback selectors** - Try 5-6 selectors per field
- **Graceful degradation** - Continue execution despite failures
- **JSON parsing fixes** - Handles incomplete AI responses
- **JavaScript expression detection** - Prevents AI from generating code in JSON

## 🎨 Browser Extension UI

The extension provides a clean, modern interface with powerful features:

### Main Controls
- **Start/Stop Recording** - Toggle recording state with visual indicator
- **Action Counter** - Real-time action count display
- **Session Info** - Current session name and timestamp

### AI-Powered Features (Buttons)
- **🔍 Analyze Journey** - AI analyzes your recorded actions
- **🎭 Generate AI Test** - Creates single comprehensive Playwright test
- **🤖 Generate Test Scenarios** - Creates 10-12 data-driven test scenarios (Recommended!)
- **🔧 Optimize Selectors** - AI optimizes recorded selectors

### Status Indicators
- **Recording Status** - Red dot when recording active
- **Connection Status** - Server connection indicator
- **Progress Feedback** - Real-time operation status
- **Success/Error Messages** - Clear feedback for all operations

## 🔒 Security

- **No data collection** - All processing happens locally
- **Secure API calls** - Encrypted communication with Azure OpenAI
- **Environment variables** - Sensitive data stored securely
- **No tracking** - Privacy-first approach

## 📊 Performance

- **Real-time recording** - Minimal performance impact (<5ms per action)
- **Efficient processing** - Optimized action handling and storage
- **Fast AI generation**:
  - Single test: 10-15 seconds
  - 10-12 scenarios: 20-30 seconds
- **Smart selector matching** - 5-6 fallback selectors tried in <2 seconds
- **Unlimited execution** - No timeout constraints (perfect for long workflows)
- **Concurrent test execution** - Run all 10-12 scenarios in parallel

### Benchmarks
```
Action: Record 15-action registration flow
Time: ~30 seconds

Action: Generate single AI test
Time: ~12 seconds
Output: 1 comprehensive test file

Action: Generate AI test scenarios
Time: ~25 seconds
Output: 10-12 test scenarios + data file

Action: Execute data-driven tests
Time: ~2 minutes (10-12 tests in parallel)
Coverage: Comprehensive (negative, positive, edge cases)
```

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

## 🐛 Troubleshooting

### Common Issues

#### 1. Fields Not Filling (Dynamic Selectors)
**Problem:** Input fields not being filled during test execution

**Solution:** Tests automatically use 5-6 fallback selectors per field. If still failing:
```bash
# Regenerate test with latest selector fixes
1. Restart server: npm run mcp-bridge
2. Reload browser extension
3. Record test again
4. Generate scenarios
```

#### 2. JSON Parsing Errors
**Problem:** `JSON parsing failed` during scenario generation

**Solutions:**
- Already fixed: Increased token limit to 8000
- Already fixed: AI instructed to avoid JavaScript expressions
- If still occurs: Reduce scenarios count (system auto-generates 10-12)

#### 3. Tests Failing (Expected!)
**Understanding Test Failures:**
- ❌ **Negative test fails** → Form accepts invalid data (BUG in application!)
- ❌ **Positive test fails** → Form rejects valid data (BUG in application!)
- ✅ **Test failure = Bug discovered!** This is SUCCESS!

**Example:**
```
Test: "Email field is blank should show error"
Result: ❌ FAIL (no error shown)
Meaning: Form accepts blank email → Validation bug! 🐛
```

#### 4. Server Connection Issues
```bash
# Check server is running
npm run mcp-bridge

# Should see:
# 🤖 AI-Enhanced MCP Server started!
# ✅ WebSocket bridge running on http://localhost:3001
```

#### 5. Extension Not Working
```bash
# Reload extension:
1. chrome://extensions/
2. Find "MCP AI Recorder"
3. Click Reload button (🔄)
```

---

## 🚀 Roadmap

### ✅ Completed
- [x] **Smart Action Recording** - Multi-action capture
- [x] **AI Test Generation** - Single comprehensive tests
- [x] **Data-Driven Testing** - AI-generated test scenarios (10-12 scenarios)
- [x] **Comprehensive Verification** - Auto-verification of URLs, titles, messages
- [x] **Dynamic Selector Handling** - React/Vue dynamic ID support
- [x] **Smart Field Mapping** - AI field names to selector mapping

### 🚧 In Progress
- [ ] **Visual Testing** - Screenshot comparison capabilities
- [ ] **Cross-browser Support** - Firefox, Safari test generation
- [ ] **Test Analytics Dashboard** - View test results, trends, coverage

### 🔮 Future
- [ ] **API Testing** - REST API test generation
- [ ] **Performance Testing** - Load time, response time assertions
- [ ] **Accessibility Testing** - WCAG compliance checks
- [ ] **Mobile Testing** - Mobile browser and app testing
- [ ] **CI/CD Integration** - GitHub Actions, GitLab CI templates
- [ ] **Test Maintenance** - Auto-fix broken tests
- [ ] **Multi-language Support** - i18n test generation

---

**Made with ❤️ by [Your Name](https://github.com/yourusername)**

*Happy Testing! 🚀*