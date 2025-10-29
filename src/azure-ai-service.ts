// Azure OpenAI AI Service for MCP Server
import OpenAI from 'openai';
import { RecordedAction, TestSession } from './types.js';

export interface AzureAIConfig {
  endpoint: any;
  apiKey: any;
  deploymentName: any;
  apiVersion?: any;
}

export class AzureAIService {
  private client: OpenAI;
  private deploymentName: string;

  constructor(config: AzureAIConfig) {
    this.client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: process.env.OPENAI_ENDPOINT,
      defaultQuery: { 'api-version': '2024-02-15-preview' },
      defaultHeaders: {
        'api-key': process.env.OPENAI_API_KEY,
      },
    });
    this.deploymentName = process.env.OPENAI_DEPLOYMENT ? process.env.OPENAI_DEPLOYMENT : 'gpt-4o';
  }


  async generateSmartSelectors(actions: RecordedAction[]): Promise<RecordedAction[]> {
    const clickActions = actions.filter(action => action.type === 'click');
    
    if (clickActions.length === 0) {
      return actions;
    }

    const baseUrl = actions[0]?.url || 'Unknown';
    const urlContext = `Base: ${baseUrl}, Sub-URLs: ${actions.filter(action => action.url && action.url !== baseUrl).length}`;

    const prompt = `
Generate ROBUST fallback selectors for 100% click accuracy on BambooHR job application pages:

Base URL: ${baseUrl}
URL Context: ${urlContext}

Current Actions:
${clickActions.map((action, index) => 
  `${index + 1}. URL: ${action.url} | Selector: ${action.selector} | Text: "${action.text || 'N/A'}" | Description: ${action.description || 'N/A'}`
).join('\n')}

CRITICAL REQUIREMENTS for BambooHR pages:
- Use data-fabric-component attributes (Button, IconV2, Flex, Section)
- Prioritize text-based selectors with exact text matching
- Include role-based selectors (button, link, tab)
- Add aria-label and title attributes
- Use stable class combinations
- Avoid generic selectors (button, a, span, div) unless absolutely necessary

For each action, generate 8-10 SPECIFIC fallback selectors in priority order:
1. Exact text-based selector (text="Exact Text")
2. Data-fabric-component with text (button[data-fabric-component="Button"]:has-text("Text"))
3. Role + text combination (button:has-text("Text"))
4. Aria-label or title attributes
5. Stable class combinations
6. Partial text matches
7. Data attributes only
8. Tag + attribute combinations
9. Generic fallbacks (only as last resort)

EXAMPLES for BambooHR:
- "Apply for This Job" button: ["text='Apply for This Job'", "button[data-fabric-component='Button']:has-text('Apply for This Job')", "span:has-text('Apply for This Job')", "[role='button']:has-text('Apply for This Job')"]
- Job title links: ["a:has-text('Software Engineer')", "text='Software Engineer'", "a[href*='jobs']:has-text('Software Engineer')"]

Return JSON array of arrays (NO markdown formatting, just pure JSON):
[
  ["text='Exact Button Text'", "button[data-fabric-component='Button']:has-text('Exact Button Text')", "span:has-text('Exact Button Text')", "[role='button']:has-text('Exact Button Text')"],
  ["next_action_selectors..."]
]`;

    try {
      const response = await this.client.chat.completions.create({
        model: this.deploymentName,
        messages: [
          {
            role: 'system',
            content: 'You are a senior test automation engineer. Generate robust, maintainable CSS selectors for web testing.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.1,
        max_tokens: 2000
      });

      const content = response.choices[0]?.message?.content || '[]';
      
      // Clean up markdown formatting if present
      let cleanContent = content.trim();
      if (cleanContent.startsWith('```json')) {
        cleanContent = cleanContent.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (cleanContent.startsWith('```')) {
        cleanContent = cleanContent.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }
      
      // Try to fix common JSON issues
      try {
        // Remove any trailing commas before closing brackets/braces
        cleanContent = cleanContent.replace(/,(\s*[}\]])/g, '$1');
        
        // Try to parse JSON
        const selectorArrays = JSON.parse(cleanContent);
        
        // Validate that it's an array
        if (!Array.isArray(selectorArrays)) {
          throw new Error('Response is not an array');
        }
        
        return this.applySelectorOptimizations(actions, selectorArrays);
        
      } catch (parseError) {
        console.error('JSON parsing failed, using original selectors:', parseError instanceof Error ? parseError.message : String(parseError));
        console.log('Raw content:', cleanContent.substring(0, 200) + '...');
        return actions; // Return original actions if parsing fails
      }
    } catch (error) {
      console.error('Azure OpenAI selector optimization error:', error);
      return actions; // Return original actions if optimization fails
    }
  }


  async generateTestDescription(actions: RecordedAction[]): Promise<string> {
    const prompt = `
Generate a clear, descriptive test name and description for this user journey:

Actions:
${actions.map((action, index) => `${index + 1}. ${action.type}: ${action.description || action.selector}`).join('\n')}

Provide:
1. A concise test name (max 50 chars)
2. A detailed description explaining what the test validates

Format as JSON (NO markdown formatting, just pure JSON):
{
  "testName": "Clear test name",
  "description": "Detailed description of what this test validates and covers"
}`;

    try {
      const response = await this.client.chat.completions.create({
        model: this.deploymentName,
        messages: [
          {
            role: 'system',
            content: 'You are a QA engineer who writes clear, descriptive test documentation.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.2,
        max_tokens: 300
      });

      const content = response.choices[0]?.message?.content || '{}';
      
      // Clean up markdown formatting if present
      let cleanContent = content.trim();
      if (cleanContent.startsWith('```json')) {
        cleanContent = cleanContent.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (cleanContent.startsWith('```')) {
        cleanContent = cleanContent.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }
      
      const result = JSON.parse(cleanContent);
      return `${result.testName}: ${result.description}`;
    } catch (error) {
      console.error('Azure OpenAI test description error:', error);
      return 'AI-Generated Test: Automated test based on recorded user interactions';
    }
  }

  // Helper method to apply selector optimizations
  private applySelectorOptimizations(actions: RecordedAction[], selectorArrays: string[][]): RecordedAction[] {
    let clickIndex = 0;
    return actions.map(action => {
      if (action.type === 'click' && clickIndex < selectorArrays.length) {
        const fallbackSelectors = selectorArrays[clickIndex];
        const improvedAction = {
          ...action,
          selector: fallbackSelectors[0] || action.selector, // Primary selector
          metadata: {
            ...action.metadata,
            originalSelector: action.selector,
            fallbackSelectors: fallbackSelectors,
            aiOptimized: true
          }
        };
        clickIndex++;
        return improvedAction;
      }
      return action;
    });
  }



  // Detect website type for adaptive selector strategy
  private detectWebsiteType(baseUrl: string): string {
    const url = baseUrl.toLowerCase();
    if (url.includes('bamboohr')) return 'bamboohr';
    if (url.includes('amazon')) return 'amazon';
    if (url.includes('wikipedia')) return 'wikipedia';
    if (url.includes('linkedin')) return 'linkedin';
    if (url.includes('greenhouse')) return 'greenhouse';
    if (url.includes('lever')) return 'lever';
    if (url.includes('workday')) return 'workday';
    return 'generic';
  }

  // Extract navigation pattern from actions
  private extractNavigationPattern(actions: RecordedAction[]): string {
    const urls = actions.map(action => action.url).filter(Boolean);
    const uniqueUrls = [...new Set(urls)];
    return uniqueUrls.join(' → ');
  }

  // AI-Powered Test Scenario Generation (Data-Driven Testing)
  async generateTestScenarios(actions: RecordedAction[]): Promise<any[]> {
    // Extract form fields from input actions
    const formFields = actions
      .filter(action => action.type === 'input')
      .map(action => ({
        selector: action.selector,
        name: this.extractFieldName(action.selector || ''),
        value: action.value,
        type: this.detectFieldType(action.selector || '', action.value || '')
      }));

    if (formFields.length === 0) {
      return [];
    }

    const prompt = `
Analyze this registration/form submission and generate comprehensive test scenarios.

Form Fields:
${formFields.map(f => `- ${f.name} (${f.type}): Example value "${f.value}"`).join('\n')}

Generate 10-12 CRITICAL test scenarios covering:

1. NEGATIVE TESTS (6-7 scenarios):
   - Blank required fields
   - Invalid email/phone formats
   - Spaces in fields

2. POSITIVE TESTS (3-4 scenarios):
   - Valid complete data
   - Special characters (if allowed)

3. EDGE CASES (1-2 scenarios):
   - Boundary values
   - Maximum lengths (use actual long strings, NOT .repeat() or expressions)

For each scenario, provide:
- testCaseName: Clear test case name
- description: What is being tested
- inputData: Object with field values (MUST be actual string values, NO JavaScript expressions)
- shouldSucceed: true/false
- expectedError: Error message (if shouldSucceed is false)
- expectedSuccess: Success message (if shouldSucceed is true)
- validationType: "negative", "positive", or "edge-case"

CRITICAL RULES:
1. Return ONLY a valid JSON array, no markdown formatting
2. DO NOT use JavaScript expressions like .repeat(), .join(), etc.
3. Use actual string values only (e.g., "aaaaaaa..." not "a".repeat(10))
4. All values must be static JSON values, not code

Example format:
[
  {
    "testCaseName": "FirstName is blank",
    "description": "Test that blank first name shows error",
    "inputData": {
      "firstName": "",
      "lastName": "Doe",
      "email": "test@example.com",
      "phone": "1231231231",
      "password": "password123"
    },
    "shouldSucceed": false,
    "expectedError": "First name is required",
    "validationType": "negative"
  },
  {
    "testCaseName": "Valid registration",
    "description": "Test successful registration with valid data",
    "inputData": {
      "firstName": "John",
      "lastName": "Doe",
      "email": "test@example.com",
      "phone": "1231231231",
      "password": "password123"
    },
    "shouldSucceed": true,
    "expectedSuccess": "Registration successful",
    "validationType": "positive"
  }
]

Return ONLY a valid JSON array with 10-12 scenarios (MOST CRITICAL test cases only).
IMPORTANT: Ensure the JSON is complete and valid. DO NOT truncate.`;

    try {
      const response = await this.client.chat.completions.create({
        model: this.deploymentName,
        messages: [
          {
            role: 'system',
            content: 'You are a QA test engineer specializing in validation testing. Generate comprehensive test scenarios covering negative tests, positive tests, and edge cases. Return ONLY valid JSON array with no markdown formatting. IMPORTANT: Use only static JSON values - NO JavaScript expressions, NO .repeat(), NO .join(), NO code. All string values must be actual strings.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 8000  // Increased for 26 scenarios
      });

      const content = response.choices[0]?.message?.content || '[]';
      
      // Clean up markdown formatting if present
      let cleanContent = content.trim();
      if (cleanContent.startsWith('```json')) {
        cleanContent = cleanContent.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (cleanContent.startsWith('```')) {
        cleanContent = cleanContent.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }
      
      // Check for JavaScript expressions (common AI mistake)
      if (cleanContent.includes('.repeat(') || cleanContent.includes('.join(') || cleanContent.includes('.map(')) {
        console.error('❌ AI generated JavaScript code instead of JSON!');
        console.error('⚠️ Found JavaScript expressions like .repeat(), .join(), etc.');
        console.error('🔧 This is a prompt issue - AI should generate static values only');
        throw new Error('AI generated JavaScript expressions in JSON (use static values only)');
      }
      
      try {
        // Try to fix common JSON issues
        let fixedContent = cleanContent;
        
        // Check if JSON is incomplete (missing closing bracket)
        const openBrackets = (fixedContent.match(/\[/g) || []).length;
        const closeBrackets = (fixedContent.match(/\]/g) || []).length;
        
        if (openBrackets > closeBrackets) {
          console.log('⚠️ JSON incomplete, attempting to fix...');
          // Remove incomplete last object
          const lastCommaIndex = fixedContent.lastIndexOf(',');
          if (lastCommaIndex > 0) {
            fixedContent = fixedContent.substring(0, lastCommaIndex) + '\n]';
          }
        }
        
        const scenarios = JSON.parse(fixedContent);
        
        if (!Array.isArray(scenarios)) {
          throw new Error('Response is not an array');
        }
        
        if (scenarios.length === 0) {
          throw new Error('No scenarios generated');
        }
        
        console.log(`✅ AI generated ${scenarios.length} test scenarios`);
        return scenarios;
        
      } catch (parseError) {
        console.error('❌ JSON parsing failed:', parseError instanceof Error ? parseError.message : String(parseError));
        console.log('📝 Response length:', cleanContent.length, 'characters');
        console.log('📝 First 300 chars:', cleanContent.substring(0, 300));
        console.log('📝 Last 300 chars:', cleanContent.substring(Math.max(0, cleanContent.length - 300)));
        
        // Log to help debug
        console.error('\n⚠️ TROUBLESHOOTING:');
        console.error('1. Check if max_tokens is sufficient (current: 8000)');
        console.error('2. Try reducing number of scenarios in prompt');
        console.error('3. Check Azure OpenAI deployment limits');
        
        return [];
      }
    } catch (error) {
      console.error('AI scenario generation error:', error);
      return [];
    }
  }

  // Helper: Extract field name from selector
  private extractFieldName(selector: string): string {
    // Try to extract name from id or name attribute
    const idMatch = selector.match(/#(\w+)/);
    const nameMatch = selector.match(/\[name="?(\w+)"?\]/);
    const placeholderMatch = selector.match(/\[placeholder.*?(\w+)/);
    
    if (idMatch) return idMatch[1];
    if (nameMatch) return nameMatch[1];
    if (placeholderMatch) return placeholderMatch[1];
    
    return 'field';
  }

  // Helper: Detect field type from selector and value
  private detectFieldType(selector: string, value: string): string {
    const lowerSelector = selector.toLowerCase();
    
    if (lowerSelector.includes('email')) return 'email';
    if (lowerSelector.includes('phone') || lowerSelector.includes('tel')) return 'phone';
    if (lowerSelector.includes('password') || lowerSelector.includes('pwd')) return 'password';
    if (lowerSelector.includes('name')) return 'text';
    if (lowerSelector.includes('date')) return 'date';
    if (lowerSelector.includes('number')) return 'number';
    
    // Analyze value pattern
    if (value.includes('@')) return 'email';
    if (/^\d+$/.test(value)) return 'phone';
    
    return 'text';
  }

  // AI-Powered Complete Test Generation
  async generateCompleteTest(session: TestSession): Promise<string> {
    const navigationPattern = this.extractNavigationPattern(session.actions);
    const urlAnalysis = session.actions.reduce((acc, action) => {
      if (action.url) {
        acc[action.url] = (acc[action.url] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);
    const urlAnalysisText = Object.entries(urlAnalysis)
      .map(([url, count]) => `${url}: ${count} actions`)
      .join('\n');
    const websiteType = this.detectWebsiteType(session.baseUrl);
    
    const prompt = `
Generate complete Playwright test code for ${websiteType} web application testing:

Base URL: ${session.baseUrl}
Test Name: ${session.name}
Total Actions: ${session.actions.length}
Website Type: ${websiteType}

URL Navigation Pattern:
${navigationPattern}

URL Analysis:
${urlAnalysisText}

Actions with URL Context:
${session.actions.map((action: RecordedAction, index: number) => 
  `${index + 1}. ${action.type.toUpperCase()} on ${action.url || session.baseUrl}: ${action.description || action.selector}`
).join('\n')}

CRITICAL REQUIREMENTS for web application testing:
- Use ROBUST selectors with multiple fallbacks for each click action
- NEVER use Playwright-specific selectors (text=, :has-text()) in page.evaluate() calls
- Use ONLY standard CSS selectors in page.evaluate() calls
- SANITIZE all selectors to avoid invalid CSS characters (colons, spaces, special chars)
- Add comprehensive error handling with try-catch blocks
- Include element visibility checks before clicking
- Use JavaScript click fallback for stubborn elements
- Add wait strategies for dynamic content
- Include external redirect blocking (LinkedIn, job sites, etc.)
- Add URL validation and navigation verification
- Include screenshot capture for debugging
- Add performance monitoring
- Use proper timeout management (max 3 minutes for complex sites)
- Handle browser context closure gracefully

INPUT FIELD HANDLING - CRITICAL:
- Use STEP-BY-STEP async approach for all input actions
- Wait for element visibility before interacting
- Scroll element into view before clicking
- Click to focus input field before typing
- Clear field completely before entering new value
- Use proper method for different input types:
  * Date inputs: Use fill() method, not type()
  * Text inputs: Use type() with delay for better accuracy
  * Email/Phone: Use appropriate input type selectors
- Verify input value after entering
- Retry with different approach if first attempt fails
- Use multiple fallback selectors for input fields
- Handle form validation and error states
- Wait for input processing before moving to next action

SELECTOR STRATEGY - TWO APPROACHES:

1. FOR PLAYWRIGHT API CALLS (page.click, page.hover, etc.):
   - Use Playwright selectors: text="Apply for This Job", :has-text("Apply")
   - Use data attributes: [data-fabric-component="Button"]
   - Use role + text: button:has-text("Apply for This Job")
   - Use aria attributes: [aria-label="Apply for This Job"]

2. FOR page.evaluate() CALLS (DOM queries):
   - Use ONLY standard CSS selectors: #id, .class, [attribute="value"]
   - For text-based finding, use JavaScript: Array.from(document.querySelectorAll('button')).find(el => el.textContent.includes('Apply'))
   - Use XPath for complex text matching: document.evaluate("//button[contains(text(), 'Apply')]", document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue
   - Use data attributes: [data-fabric-component="Button"]
   - Use aria attributes: [aria-label="Apply for This Job"]

SELECTOR SANITIZATION RULES:
- NEVER use IDs with colons, spaces, or special characters directly
- Escape special characters: #id-with:colons → '[id="id-with:colons"]'
- Use attribute selectors for complex IDs: [id="RFC_at_RSN:_The_Telegraph_on_trans_issues"]
- Validate selectors before using: try { document.querySelector(selector) } catch { /* use fallback */ }

DOM QUERY EXAMPLES for page.evaluate():
- Find by text: Array.from(document.querySelectorAll('button')).find(el => el.textContent.trim() === 'Apply for This Job')
- Find by partial text: Array.from(document.querySelectorAll('button')).find(el => el.textContent.includes('Apply'))
- Find by attribute: document.querySelector('[data-fabric-component="Button"]')
- Find by class: document.querySelector('.button-class')
- Find by ID (simple): document.querySelector('#button-id')
- Find by ID (complex): document.querySelector('[id="RFC_at_RSN:_The_Telegraph_on_trans_issues"]')
- Find by escaped ID: document.querySelector('[id="id-with:colons"]')

SELECTOR VALIDATION PATTERN:
\`\`\`javascript
function sanitizeSelector(selector) {
  // Handle IDs with special characters
  if (selector.startsWith('#') && /[:()\[\]{}]/.test(selector)) {
    const id = selector.substring(1);
    return \`[id="\${id}"]\`;
  }
  return selector;
}

// Always validate before use
try {
  const element = document.querySelector(sanitizeSelector(selector));
} catch (error) {
  // Use fallback selector
  const element = Array.from(document.querySelectorAll('button, a, span')).find(el => 
    el.textContent && el.textContent.includes('target text')
  );
}
\`\`\`

WEBSITE-SPECIFIC SELECTOR STRATEGIES:

${websiteType === 'amazon' ? `
AMAZON-SPECIFIC SELECTORS:
- Add to Cart: #add-to-cart-button, [name="submit.add-to-cart"], input[type="submit"][value*="Add"]
- Buy Now: #buy-now-button, [name="submit.buy-now"]
- Product links: [data-asin], a[href*="/dp/"]
- Navigation: #nav-link-accountList, #nav-cart
- Search: #twotabsearchtextbox, #nav-search-submit-button
` : ''}

${websiteType === 'bamboohr' ? `
BAMBOOHR-SPECIFIC SELECTORS:
- Apply buttons: [data-fabric-component="Button"], .fabric-1ou0vao-Button-content
- Form fields: [data-fabric-component="TextField"], .fabric-TextField
- Icons: [data-fabric-component="IconV2"], svg[data-icon-name]
- Sections: [data-fabric-component="Section"], .fabric-Section
` : ''}

${websiteType === 'wikipedia' ? `
WIKIPEDIA-SPECIFIC SELECTORS:
- Navigation: .vector-main-menu, .vector-page-tools, .vector-appearance
- Search: #searchInput, .cdx-search-input__end-button, .vector-sticky-header-search-toggle
- Content: .mw-content-ltr, .mw-parser-output, .mw-headline
- Links: a[href*="/wiki/"], a[href*="Wikipedia:"]
- Complex IDs: Use [id="RFC_at_RSN:_The_Telegraph_on_trans_issues"] format
- Buttons: .cdx-button, .vector-pinnable-header-toggle-button
- Avoid: Direct ID selectors with colons or special characters
` : ''}

${websiteType === 'generic' ? `
GENERIC SELECTOR STRATEGY:
- Use semantic selectors: button, input, a, form
- Look for common patterns: [role="button"], [aria-label], [title]
- Use stable IDs and classes when available
- Fallback to text content matching with JavaScript
- Always sanitize complex IDs with special characters
` : ''}

ERROR HANDLING PATTERN:
\`\`\`javascript
// Enhanced error handling with timeout and context management
try {
  // Set reasonable timeouts for different actions
  const timeout = actionType === 'hover' ? 5000 : 10000;
  
  // Try Playwright selector first with sanitization
  const sanitizedSelector = sanitizeSelector(selector);
  await page.click(sanitizedSelector, { timeout });
  
} catch (error) {
  if (error.message.includes('Target page, context or browser has been closed')) {
    console.log('⚠️ Browser context closed, skipping remaining actions');
    return; // Graceful exit
  }
  
  if (error.message.includes('Timeout')) {
    console.log('⚠️ Timeout exceeded, trying fallback');
    // Try fallback with shorter timeout
    try {
      await page.click(sanitizedSelector, { timeout: 3000, force: true });
    } catch (fallbackError) {
      // Final fallback: JavaScript click
      await page.evaluate((sel) => {
        const element = document.querySelector(sanitizeSelector(sel));
        if (element) element.click();
      }, selector);
    }
  } else {
    // Other errors - try DOM query fallback
    const element = await page.evaluate((sel) => {
      return Array.from(document.querySelectorAll('button, a, span')).find(el => 
        el.textContent && el.textContent.includes('target text')
      );
    });
    if (element) {
      await page.evaluate(() => {
        const el = Array.from(document.querySelectorAll('button, a, span')).find(el => 
          el.textContent && el.textContent.includes('target text')
        );
        if (el) el.click();
      });
    }
  }
}
\`\`\`

TIMEOUT MANAGEMENT:
- Set test timeout to 300000ms (5 minutes) for complex sites
- Use shorter timeouts for individual actions (5-10 seconds)
- Implement graceful degradation when timeout approaches
- Skip remaining actions if browser context is closed
- Add progress monitoring to avoid unnecessary waits
- SCREENSHOT TIMEOUT: Use 60000ms timeout and disable font loading wait
- FINAL ACTIONS: Don't fail test for missing elements in last few actions

SCREENSHOT CONFIGURATION:
\`\`\`javascript
// Take screenshot with proper timeout and font handling
try {
  await page.screenshot({
    path: 'test-results/AI_Enhanced_Test_final.png',
    fullPage: true,
    timeout: 60000, // 1 minute timeout
    animations: 'disabled' // Disable animations for faster capture
  });
  console.log('✅ Screenshot captured successfully');
} catch (error) {
  console.log('⚠️ Screenshot failed, but test completed:', error.message);
  // Don't fail the entire test for screenshot issues
}
\`\`\`

ELEMENT VISIBILITY VALIDATION:
\`\`\`javascript
// Always check element visibility before clicking
const elementInfo = await page.evaluate((sel) => {
  const el = document.querySelector(sel);
  if (!el) return null;
  return {
    tag: el.tagName,
    text: el.textContent?.trim(),
    visible: el.offsetParent !== null,
    disabled: el.disabled,
    classes: el.className
  };
}, selector);

if (elementInfo && !elementInfo.visible) {
  console.log('⚠️ Element is hidden, trying to make visible...');
  await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.style.display = 'block';
      el.style.visibility = 'visible';
    }
  }, selector);
  await page.waitForTimeout(1000);
}
\`\`\`

Return complete test file content as a single string.`;

    try {
      const response = await this.client.chat.completions.create({
        model: this.deploymentName,
        messages: [
          {
            role: 'system',
            content: 'You are a senior Playwright test automation engineer. Generate production-ready, maintainable test code with comprehensive error handling and AI-optimized selectors. CRITICAL: Never use Playwright-specific selectors (text=, :has-text()) in page.evaluate() calls - use only standard CSS selectors and JavaScript DOM queries.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.1,
        max_tokens: 6000
      });

      return response.choices[0]?.message?.content || 'Unable to generate test code';
    } catch (error) {
      console.error('Azure OpenAI test generation error:', error);
      return `❌ Test generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
    }
  }
}
