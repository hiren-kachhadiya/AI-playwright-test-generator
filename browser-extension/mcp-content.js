// MCP-Integrated Content Script - AI-Enhanced Recording
console.log('🤖 MCP AI Content Script loaded!');

class MCPRecorder {
  constructor() {
    this.isRecording = false;
    this.actions = [];
    this.sessionId = null;
    this.baseUrl = null;
    this.actionCount = 0;
    this.aiEnabled = true;
    this.mcpServerUrl = 'http://localhost:3001'; // MCP WebSocket Bridge
    this.aiAnalysisCache = new Map();
    
    console.log('🤖 MCP AI Recorder initialized');
    this.setupListeners();
    
    // Restore state after DOM is ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        this.restoreRecordingState();
      });
    } else {
      this.restoreRecordingState();
    }
    
    // Also restore on page show (for back/forward navigation)
    window.addEventListener('pageshow', () => {
      setTimeout(() => this.restoreRecordingState(), 100);
    });
  }

  setupListeners() {
    // Listen for popup messages
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      console.log('🤖 MCP Message received:', message);
      
      if (message.action === 'startRecording') {
        this.startAIRecording(message.sessionName);
        sendResponse({ success: true });
      } else if (message.action === 'stopRecording') {
        this.stopRecording();
        sendResponse({ success: true });
      } else if (message.action === 'getStatus') {
        sendResponse({ 
          isRecording: this.isRecording, 
          actionCount: this.actions.length,
          aiEnabled: this.aiEnabled,
          sessionId: this.sessionId
        });
      } else if (message.action === 'analyzeJourney') {
        this.analyzeJourneyWithAI();
        sendResponse({ success: true });
      } else if (message.action === 'generateAITest') {
        this.generateAIEnhancedTest();
        sendResponse({ success: true });
      }
    });
  }

  async startAIRecording(sessionName = 'AI Recording Session') {
    console.log('🤖 Starting AI-enhanced recording...');
    
    try {
      this.baseUrl = window.location.href;
      
      // Create AI recording session via MCP
      const response = await fetch(`${this.mcpServerUrl}/api/mcp/create-ai-session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: sessionName,
          baseUrl: this.baseUrl
        })
      });

      const result = await response.json();
      console.log('🔍 Session creation result:', result);
      
      if (result.success && result.result) {
        this.sessionId = this.extractSessionId(result.result);
        
        // Validate session ID
        if (!this.sessionId || this.sessionId === 'undefined') {
          throw new Error('Invalid session ID received from server');
        }
        
        this.isRecording = true;
        this.actions = [];
        this.actionCount = 0;
        
        this.setupRecordingListeners();
        this.saveRecordingState();
        
        console.log('✅ AI Recording started with session:', this.sessionId);
        this.showRecordingIndicator();
      } else {
        throw new Error(result.error || 'Failed to create AI session');
      }
    } catch (error) {
      console.error('❌ Failed to start AI recording:', error);
      alert('Failed to start AI recording: ' + error.message);
    }
  }

  extractSessionId(mcpResult) {
    // Extract session ID from MCP result
    console.log('🔍 Extracting session ID from:', mcpResult);
    
    if (mcpResult && mcpResult.content && mcpResult.content[0] && mcpResult.content[0].text) {
      const text = mcpResult.content[0].text;
      const match = text.match(/Session ID: ([^\s\n]+)/);
      if (match) {
        console.log('✅ Found session ID:', match[1]);
        return match[1];
      }
    }
    
    // Fallback: generate consistent ID
    const fallbackId = `ai_${Date.now()}`;
    console.log('⚠️ Using fallback session ID:', fallbackId);
    return fallbackId;
  }

  setupRecordingListeners() {
    if (this.isRecording) {
      // Enhanced event listeners with AI optimization
      document.addEventListener('click', this.handleAIClick.bind(this), true);
      document.addEventListener('input', this.handleAIInput.bind(this), true);
      document.addEventListener('scroll', this.handleAIScroll.bind(this), true);
      document.addEventListener('wheel', this.handleAIWheel.bind(this), true);
      document.addEventListener('mouseover', this.handleAIHover.bind(this), true);
      document.addEventListener('change', this.handleAISelect.bind(this), true);
      document.addEventListener('submit', this.handleAISubmit.bind(this), true);
      
      // Navigation listener
      window.addEventListener('beforeunload', this.recordNavigationAction.bind(this));
      
      console.log('🤖 AI recording listeners active');
    }
  }

  async handleAIClick(event) {
    if (!this.isRecording) return;

    const element = event.target;
    const selector = this.getAIOptimizedSelector(element);
    const targetText = this.cleanText(element.textContent || element.value || '');
    
    const action = {
      type: 'click',
      selector: selector,
      text: targetText,
      description: `Click on ${element.tagName.toLowerCase()}${targetText ? `: "${targetText}"` : ''}`,
      coordinates: { x: event.clientX, y: event.clientY },
      timestamp: Date.now()
    };

    await this.recordSmartAction(action);
    console.log('🤖 AI Click recorded:', action);
  }

  async handleAIInput(event) {
    if (!this.isRecording) return;

    const element = event.target;
    if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
      const selector = this.getAIOptimizedSelector(element);
      
      const action = {
        type: 'input',
        selector: selector,
        value: element.value,
        description: `Enter "${element.value}" in ${element.type || 'text'} field`,
        inputType: element.type || 'text',
        timestamp: Date.now()
      };

      await this.recordSmartAction(action);
      console.log('🤖 AI Input recorded:', action);
    }
  }

  async handleAIScroll(event) {
    if (!this.isRecording) return;

    // Throttle scroll events
    if (this.lastScrollTime && Date.now() - this.lastScrollTime < 1000) return;
    this.lastScrollTime = Date.now();

    const scrollX = window.scrollX || window.pageXOffset;
    const scrollY = window.scrollY || window.pageYOffset;

    // Only record significant scroll changes
    if (this.lastScrollX !== undefined && 
        Math.abs(scrollX - this.lastScrollX) < 50 && 
        Math.abs(scrollY - this.lastScrollY) < 50) {
      return;
    }

    this.lastScrollX = scrollX;
    this.lastScrollY = scrollY;

    const action = {
      type: 'scroll',
      scrollX: scrollX,
      scrollY: scrollY,
      description: `Scroll to position (${scrollX}, ${scrollY})`,
      timestamp: Date.now()
    };

    await this.recordSmartAction(action);
    console.log('🤖 AI Scroll recorded:', action);
  }

  async handleAIWheel(event) {
    if (!this.isRecording) return;

    // Throttle wheel events
    if (this.lastWheelTime && Date.now() - this.lastWheelTime < 800) return;
    this.lastWheelTime = Date.now();

    const action = {
      type: 'wheel',
      deltaX: event.deltaX,
      deltaY: event.deltaY,
      description: `Mouse wheel: deltaX=${event.deltaX}, deltaY=${event.deltaY}`,
      timestamp: Date.now()
    };

    await this.recordSmartAction(action);
    console.log('🤖 AI Wheel recorded:', action);
  }

  async handleAIHover(event) {
    if (!this.isRecording) return;

    // Throttle hover events
    if (this.lastHoverTime && Date.now() - this.lastHoverTime < 1000) return;
    this.lastHoverTime = Date.now();

    const element = event.target;
    const selector = this.getAIOptimizedSelector(element);
    const targetText = this.cleanText(element.textContent || element.value || '');
    
    const action = {
      type: 'hover',
      selector: selector,
      text: targetText,
      description: `Hover over ${element.tagName.toLowerCase()}${targetText ? `: "${targetText}"` : ''}`,
      timestamp: Date.now()
    };

    await this.recordSmartAction(action);
    console.log('🤖 AI Hover recorded:', action);
  }

  async handleAISelect(event) {
    if (!this.isRecording) return;

    const element = event.target;
    if (element.tagName === 'SELECT') {
      const selector = this.getAIOptimizedSelector(element);
      
      const action = {
        type: 'select',
        selector: selector,
        value: element.value,
        description: `Select "${element.value}" from dropdown`,
        timestamp: Date.now()
      };

      await this.recordSmartAction(action);
      console.log('🤖 AI Select recorded:', action);
    }
  }

  async handleAISubmit(event) {
    if (!this.isRecording) return;

    const element = event.target;
    const selector = this.getAIOptimizedSelector(element);
    
    const action = {
      type: 'submit',
      selector: selector,
      description: `Submit form: ${element.tagName.toLowerCase()}`,
      timestamp: Date.now()
    };

    await this.recordSmartAction(action);
    console.log('🤖 AI Submit recorded:', action);
  }

  async recordSmartAction(action) {
    // Validate session before recording
    if (!this.sessionId) {
      console.error('❌ No session ID available for recording action');
      return;
    }
    
    try {
      console.log('🎬 Recording action with session:', this.sessionId, action.type);
      
      // Send action to MCP server for AI processing
      const response = await fetch(`${this.mcpServerUrl}/api/mcp/record-smart-action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: this.sessionId,
          actionType: action.type,
          selector: action.selector,
          value: action.value,
          url: action.url,
          description: action.description,
          text: action.text,
          coordinates: action.coordinates,
          scrollX: action.scrollX,
          scrollY: action.scrollY,
          deltaX: action.deltaX,
          deltaY: action.deltaY
        })
      });

      const result = await response.json();
      if (result.success) {
        this.actions.push(action);
        this.actionCount++;
        this.saveRecordingState();
        
        // Real-time AI optimization feedback
        if (result.result && typeof result.result === 'string' && result.result.includes('AI Optimization')) {
          console.log('🤖 AI Feedback:', result.result);
        }
      }
    } catch (error) {
      console.error('❌ Failed to record smart action:', error);
      // Fallback: store locally
      this.actions.push(action);
      this.actionCount++;
      this.saveRecordingState();
    }
  }

  getAIOptimizedSelector(element) {
    // AI-enhanced selector generation with priority order
    const selectors = [];

    // 1. ID (highest priority)
    if (element.id) {
      selectors.push(`#${element.id}`);
    }

    // 2. Data attributes with semantic context
    const dataAttrs = Array.from(element.attributes).filter(attr => attr.name.startsWith('data-'));
    for (const attr of dataAttrs) {
      if (attr.name.includes('testid') || attr.name.includes('test') || attr.name.includes('qa')) {
        selectors.push(`[${attr.name}="${attr.value}"]`);
      } else {
        selectors.push(`${element.tagName.toLowerCase()}[${attr.name}="${attr.value}"]`);
      }

    }

    // 3. Name attribute
    if (element.name) {
      selectors.push(`${element.tagName.toLowerCase()}[name="${element.name}"]`);
    }

    // 4. ARIA attributes
    if (element.getAttribute('aria-label')) {
      selectors.push(`[aria-label="${element.getAttribute('aria-label')}"]`);
    }
    if (element.getAttribute('role')) {
      selectors.push(`[role="${element.getAttribute('role')}"]`);
    }

    // 5. Text content for buttons and links
    const text = this.cleanText(element.textContent || '');
    if (text && (element.tagName === 'BUTTON' || element.tagName === 'A')) {
      selectors.push(`${element.tagName.toLowerCase()}:has-text("${text.substring(0, 30)}")`);
    }

    // 6. Input type and placeholder
    if (element.tagName === 'INPUT') {
      if (element.type) {
        selectors.push(`input[type="${element.type}"]`);
      }
      if (element.placeholder) {
        selectors.push(`input[placeholder="${element.placeholder}"]`);
      }
    }

    // 7. Stable CSS classes (avoid dynamic ones)
    if (element.className) {
      const classes = element.className.split(' ').filter(cls => 
        cls && !cls.match(/^[a-f0-9]{6,}$/) && !cls.includes('_') && cls.length > 2
      );
      if (classes.length > 0) {
        selectors.push(`.${classes[0]}`);
      }
    }

    // 8. Parent-child relationship
    if (element.parentElement) {
      const parentTag = element.parentElement.tagName.toLowerCase();
      const childIndex = Array.from(element.parentElement.children).indexOf(element) + 1;
      selectors.push(`${parentTag} > ${element.tagName.toLowerCase()}:nth-child(${childIndex})`);
    }

    // 9. Fallback to tag name
    selectors.push(element.tagName.toLowerCase());

    // Return the most specific selector
    return selectors[0] || element.tagName.toLowerCase();
  }

  cleanText(text) {
    return text
      .replace(/[\n\r\t]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .substring(0, 100);
  }

  async analyzeJourneyWithAI() {
    if (!this.sessionId) {
      alert('No active recording session to analyze');
      return;
    }

    try {
      console.log('🤖 Analyzing journey with Azure OpenAI...');
      
      const response = await fetch(`${this.mcpServerUrl}/api/mcp/analyze-journey`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: this.sessionId })
      });

      const result = await response.json();
      if (result.success) {
        const analysis = result.result;
        console.log('🤖 AI Analysis:', analysis);
        
        // Cache analysis for popup display
        this.aiAnalysisCache.set(this.sessionId, analysis);
        
        // Show analysis in a modal or send to popup
        this.showAIAnalysis(analysis);
      } else {
        throw new Error(result.error || 'AI analysis failed');
      }
    } catch (error) {
      console.error('❌ AI analysis failed:', error);
      alert('AI analysis failed: ' + error.message);
    }
  }

  async generateAIEnhancedTest() {
    if (!this.sessionId) {
      alert('No active recording session to generate test from');
      return;
    }

    try {
      console.log('🤖 Generating AI-enhanced test...');
      
      const response = await fetch(`${this.mcpServerUrl}/api/mcp/generate-ai-test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          sessionId: this.sessionId,
          testName: 'AI_Enhanced_Test'
        })
      });

      const result = await response.json();
      if (result.success) {
        console.log('✅ AI-enhanced test generated:', result.result);
        alert('AI-enhanced test generated successfully! Check generated-tests/ folder.');
      } else {
        throw new Error(result.error || 'AI test generation failed');
      }
    } catch (error) {
      console.error('❌ AI test generation failed:', error);
      alert('AI test generation failed: ' + error.message);
    }
  }

  showAIAnalysis(analysis) {
    // Create a modal to show AI analysis
    const modal = document.createElement('div');
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0,0,0,0.8);
      z-index: 10000;
      display: flex;
      align-items: center;
      justify-content: center;
    `;

    const content = document.createElement('div');
    content.style.cssText = `
      background: white;
      padding: 20px;
      border-radius: 10px;
      max-width: 80%;
      max-height: 80%;
      overflow-y: auto;
      font-family: monospace;
      white-space: pre-wrap;
    `;

    content.innerHTML = `
      <h3>🤖 AI Journey Analysis</h3>
      <pre>${analysis}</pre>
      <button onclick="this.parentElement.parentElement.remove()" style="margin-top: 10px; padding: 10px 20px;">Close</button>
    `;

    modal.appendChild(content);
    document.body.appendChild(modal);

    // Auto-remove after 30 seconds
    setTimeout(() => {
      if (modal.parentElement) {
        modal.remove();
      }
    }, 30000);
  }

  showRecordingIndicator() {
    // Create recording indicator
    const indicator = document.createElement('div');
    indicator.id = 'mcp-recording-indicator';
    indicator.style.cssText = `
      position: fixed;
      top: 10px;
      right: 10px;
      background: #ff4444;
      color: white;
      padding: 10px 15px;
      border-radius: 20px;
      font-family: Arial, sans-serif;
      font-size: 14px;
      font-weight: bold;
      z-index: 9999;
      box-shadow: 0 2px 10px rgba(0,0,0,0.3);
      animation: pulse 2s infinite;
    `;
    indicator.innerHTML = '🤖 AI Recording Active';

    // Add pulse animation
    const style = document.createElement('style');
    style.textContent = `
      @keyframes pulse {
        0% { opacity: 1; }
        50% { opacity: 0.7; }
        100% { opacity: 1; }
      }
    `;
    document.head.appendChild(style);
    document.body.appendChild(indicator);
  }

  stopRecording() {
    console.log('🤖 Stopping AI recording...');
    
    this.isRecording = false;
    this.removeRecordingListeners();
    this.clearRecordingState();
    
    // Remove recording indicator
    const indicator = document.getElementById('mcp-recording-indicator');
    if (indicator) {
      indicator.remove();
    }
    
    console.log(`✅ AI Recording stopped. Total actions: ${this.actionCount}`);
  }

  removeRecordingListeners() {
    document.removeEventListener('click', this.handleAIClick.bind(this), true);
    document.removeEventListener('input', this.handleAIInput.bind(this), true);
    document.removeEventListener('scroll', this.handleAIScroll.bind(this), true);
    document.removeEventListener('wheel', this.handleAIWheel.bind(this), true);
    document.removeEventListener('mouseover', this.handleAIHover.bind(this), true);
    document.removeEventListener('change', this.handleAISelect.bind(this), true);
    document.removeEventListener('submit', this.handleAISubmit.bind(this), true);
    window.removeEventListener('beforeunload', this.recordNavigationAction.bind(this));
  }

  recordNavigationAction() {
    if (this.isRecording && this.sessionId) {
      const currentUrl = window.location.href;
      
      // Always record navigation if URL is different from base URL
      if (currentUrl !== this.baseUrl) {
        const action = {
          type: 'navigate',
          url: currentUrl,
          description: `Navigate to ${currentUrl}${currentUrl.includes('tab') || currentUrl !== this.baseUrl ? ' (new tab/page)' : ''}`,
          timestamp: Date.now()
        };
        
        console.log('🤖 Recording navigation:', action.description);
        this.recordSmartAction(action);
        
        // Update base URL to current URL for future comparisons
        this.baseUrl = currentUrl;
        this.saveRecordingState();
      }
    }
  }

  saveRecordingState() {
    const state = {
      isRecording: this.isRecording,
      sessionId: this.sessionId,
      baseUrl: this.baseUrl,
      actions: this.actions,
      actionCount: this.actionCount,
      aiEnabled: this.aiEnabled,
      timestamp: Date.now()
    };
    
    // Save to both sessionStorage and localStorage for persistence across tabs
    sessionStorage.setItem('mcpRecordingState', JSON.stringify(state));
    localStorage.setItem('mcpRecordingState', JSON.stringify(state));
    
    // Also save to chrome.storage for cross-tab synchronization
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.set({ mcpRecordingState: state });
    }
  }

  restoreRecordingState() {
    // Try multiple sources for state restoration
    let state = null;
    
    // 1. Try sessionStorage first
    const sessionState = sessionStorage.getItem('mcpRecordingState');
    if (sessionState) {
      try {
        state = JSON.parse(sessionState);
      } catch (e) {
        console.warn('Failed to parse sessionStorage state');
      }
    }
    
    // 2. Try localStorage if sessionStorage failed
    if (!state) {
      const localState = localStorage.getItem('mcpRecordingState');
      if (localState) {
        try {
          state = JSON.parse(localState);
        } catch (e) {
          console.warn('Failed to parse localStorage state');
        }
      }
    }
    
    // 3. Try chrome.storage as last resort
    if (!state && typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.get(['mcpRecordingState'], (result) => {
        if (result.mcpRecordingState) {
          this.applyRecordingState(result.mcpRecordingState);
        }
      });
    }
    
    if (state) {
      this.applyRecordingState(state);
    }
  }
  
  applyRecordingState(state) {
    try {
      // Check if state is recent (within last 24 hours)
      const stateAge = Date.now() - (state.timestamp || 0);
      if (stateAge > 24 * 60 * 60 * 1000) {
        console.log('🤖 Recording state too old, clearing...');
        this.clearRecordingState();
        return;
      }
      
      this.isRecording = state.isRecording || false;
      this.sessionId = state.sessionId || null;
      this.baseUrl = state.baseUrl || null;
      this.actions = state.actions || [];
      this.actionCount = state.actionCount || 0;
      this.aiEnabled = state.aiEnabled !== false;
      
      if (this.isRecording && this.sessionId) {
        console.log('🤖 Restored AI recording state:', this.sessionId);
        this.setupRecordingListeners();
        this.showRecordingIndicator();
        
        // Record navigation to new tab/URL
        if (window.location.href !== this.baseUrl) {
          this.recordNavigationAction();
        }
      }
    } catch (error) {
      console.error('❌ Failed to apply recording state:', error);
      this.clearRecordingState();
    }
  }

  clearRecordingState() {
    sessionStorage.removeItem('mcpRecordingState');
    localStorage.removeItem('mcpRecordingState');
    
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.remove(['mcpRecordingState']);
    }
  }
}

// Initialize MCP AI Recorder
const mcpRecorder = new MCPRecorder();
window.mcpRecorder = mcpRecorder;

console.log('✅ MCP AI Content Script ready!');



