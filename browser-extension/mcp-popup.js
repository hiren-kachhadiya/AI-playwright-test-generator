// MCP AI-Enhanced Popup Script
document.addEventListener('DOMContentLoaded', function() {
  const startBtn = document.getElementById('startRecording');
  const stopBtn = document.getElementById('stopRecording');
  const status = document.getElementById('status');
  const actionCount = document.getElementById('actionCount');
  const analyzeBtn = document.getElementById('analyzeWithAI');
  const generateAIBtn = document.getElementById('generateAITest');
  const generateScenariosBtn = document.getElementById('generateScenarios');
  const optimizeBtn = document.getElementById('optimizeSelectors');
  const aiStatus = document.getElementById('aiStatus');
  const sessionInfo = document.getElementById('sessionInfo');
  const aiAnalysisDiv = document.getElementById('aiAnalysis');

  let currentSessionId = null;
  let isRecording = false;

  // Check initial status
  checkRecordingStatus();
  checkAIServerStatus();

  // Event listeners
  startBtn.addEventListener('click', startRecording);
  stopBtn.addEventListener('click', stopRecording);
  analyzeBtn.addEventListener('click', analyzeWithAI);
  generateAIBtn.addEventListener('click', generateAITest);
  generateScenariosBtn.addEventListener('click', generateScenarios);
  optimizeBtn.addEventListener('click', optimizeSelectors);

  async function checkRecordingStatus() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      // Inject MCP content script if not already present
      try {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ['mcp-content.js']
        });
      } catch (error) {
        console.log('Content script already injected or failed:', error);
      }

      // Get status from content script
      chrome.tabs.sendMessage(tab.id, { action: 'getStatus' }, (response) => {
        if (response) {
          updateUI(response);
        } else {
          // Retry after a delay
          setTimeout(() => {
            chrome.tabs.sendMessage(tab.id, { action: 'getStatus' }, (response) => {
              if (response) {
                updateUI(response);
              }
            });
          }, 1000);
        }
      });
    } catch (error) {
      console.error('Failed to check recording status:', error);
      status.textContent = '❌ Failed to connect to page';
    }
  }

  async function checkAIServerStatus() {
    try {
      const response = await fetch('http://localhost:3001/api/health');
      const result = await response.json();
      
      if (result.mcpConnected) {
        aiStatus.textContent = '🤖 AI Server: Connected';
        aiStatus.className = 'ai-status connected';
      } else {
        aiStatus.textContent = '⚠️ AI Server: MCP Disconnected';
        aiStatus.className = 'ai-status warning';
      }
    } catch (error) {
      aiStatus.textContent = '❌ AI Server: Offline';
      aiStatus.className = 'ai-status error';
    }
  }

  function updateUI(response) {
    isRecording = response.isRecording;
    currentSessionId = response.sessionId;
    
    if (isRecording) {
      status.textContent = '🤖 AI Recording Active';
      status.className = 'status recording';
      actionCount.textContent = `Actions: ${response.actionCount}`;
      
      startBtn.style.display = 'none';
      stopBtn.style.display = 'block';
      
      // Enable AI features during recording
      analyzeBtn.disabled = false;
      optimizeBtn.disabled = false;
      
      if (currentSessionId) {
        sessionInfo.textContent = `Session: ${currentSessionId}`;
        sessionInfo.style.display = 'block';
      }
    } else {
      status.textContent = '⭕ Not Recording';
      status.className = 'status idle';
      actionCount.textContent = 'Actions: 0';
      
      startBtn.style.display = 'block';
      stopBtn.style.display = 'none';
      
      // Enable test generation if we have a session
      generateAIBtn.disabled = !currentSessionId;
      generateScenariosBtn.disabled = !currentSessionId;
      analyzeBtn.disabled = !currentSessionId;
      optimizeBtn.disabled = true;
      
      if (!currentSessionId) {
        sessionInfo.style.display = 'none';
      }
    }
  }

  async function startRecording() {
    try {
      const sessionName = `AI Recording ${new Date().toLocaleTimeString()}`;
      
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      chrome.tabs.sendMessage(tab.id, { 
        action: 'startRecording', 
        sessionName: sessionName 
      }, (response) => {
        if (response && response.success) {
          console.log('✅ AI Recording started');
          setTimeout(checkRecordingStatus, 500);
        } else {
          console.error('❌ Failed to start recording');
          status.textContent = '❌ Failed to start recording';
        }
      });
    } catch (error) {
      console.error('Failed to start recording:', error);
      status.textContent = '❌ Error starting recording';
    }
  }

  async function stopRecording() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      chrome.tabs.sendMessage(tab.id, { action: 'stopRecording' }, (response) => {
        if (response && response.success) {
          console.log('✅ Recording stopped');
          setTimeout(checkRecordingStatus, 500);
        }
      });
    } catch (error) {
      console.error('Failed to stop recording:', error);
    }
  }

  async function analyzeWithAI() {
    if (!currentSessionId) {
      alert('No session to analyze');
      return;
    }

    try {
      analyzeBtn.disabled = true;
      analyzeBtn.textContent = '🤖 Analyzing...';
      
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      chrome.tabs.sendMessage(tab.id, { action: 'analyzeJourney' }, (response) => {
        analyzeBtn.disabled = false;
        analyzeBtn.textContent = '🔍 Analyze Journey';
        
        if (response && response.success) {
          showAIInsights('Journey analysis completed! Check console or page modal for details.');
        } else {
          alert('AI analysis failed');
        }
      });
    } catch (error) {
      console.error('AI analysis failed:', error);
      analyzeBtn.disabled = false;
      analyzeBtn.textContent = '🔍 Analyze Journey';
      alert('AI analysis failed: ' + error.message);
    }
  }

  async function generateAITest() {
    if (!currentSessionId) {
      alert('No session to generate test from');
      return;
    }

    try {
      generateAIBtn.disabled = true;
      generateAIBtn.textContent = '🤖 Generating...';
      
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      chrome.tabs.sendMessage(tab.id, { action: 'generateAITest' }, (response) => {
        generateAIBtn.disabled = false;
        generateAIBtn.textContent = '🎭 Generate AI Test';
        
        if (response && response.success) {
          showAIInsights('AI-enhanced test generated successfully! Check generated-tests/ folder.');
        } else {
          alert('AI test generation failed');
        }
      });
    } catch (error) {
      console.error('AI test generation failed:', error);
      generateAIBtn.disabled = false;
      generateAIBtn.textContent = '🎭 Generate AI Test';
      alert('AI test generation failed: ' + error.message);
    }
  }

  async function generateScenarios() {
    if (!currentSessionId) {
      alert('No session to generate scenarios from');
      return;
    }

    try {
      generateScenariosBtn.disabled = true;
      generateScenariosBtn.textContent = '🤖 AI Generating...';
      
      const response = await fetch('http://localhost:3001/api/mcp/generate-scenarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: currentSessionId })
      });

      const result = await response.json();
      
      generateScenariosBtn.disabled = false;
      generateScenariosBtn.textContent = '🤖 Generate Test Scenarios';
      
      if (result.success) {
        showAIInsights('🎉 AI generated test scenarios! Check test-data/ and generated-tests/ folders. Run: npx playwright test *_DataDriven.spec.cjs');
      } else {
        alert('Scenario generation failed: ' + result.error);
      }
    } catch (error) {
      console.error('Scenario generation failed:', error);
      generateScenariosBtn.disabled = false;
      generateScenariosBtn.textContent = '🤖 Generate Test Scenarios';
      alert('Scenario generation failed: ' + error.message);
    }
  }

  async function optimizeSelectors() {
    if (!currentSessionId) {
      alert('No active session to optimize');
      return;
    }

    try {
      optimizeBtn.disabled = true;
      optimizeBtn.textContent = '🤖 Optimizing...';
      
      const response = await fetch('http://localhost:3001/api/mcp/optimize-selectors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: currentSessionId })
      });

      const result = await response.json();
      
      optimizeBtn.disabled = false;
      optimizeBtn.textContent = '🔧 Optimize Selectors';
      
      if (result.success) {
        showAIInsights('Selectors optimized with AI! Recording will use enhanced selectors.');
      } else {
        alert('Selector optimization failed: ' + result.error);
      }
    } catch (error) {
      console.error('Selector optimization failed:', error);
      optimizeBtn.disabled = false;
      optimizeBtn.textContent = '🔧 Optimize Selectors';
      alert('Selector optimization failed: ' + error.message);
    }
  }

  function showAIInsights(message) {
    aiAnalysisDiv.textContent = message;
    aiAnalysisDiv.style.display = 'block';
    aiAnalysisDiv.className = 'ai-analysis success';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
      aiAnalysisDiv.style.display = 'none';
    }, 5000);
  }

  // Refresh status every 2 seconds
  setInterval(() => {
    if (isRecording) {
      checkRecordingStatus();
    }
    checkAIServerStatus();
  }, 2000);
});


