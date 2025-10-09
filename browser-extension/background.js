// MCP Auto Recorder - Background Service Worker
class MCPRecorderBackground {
  constructor() {
    this.init();
  }

  init() {
    // Handle extension installation
    chrome.runtime.onInstalled.addListener(() => {
      console.log('MCP Auto Recorder installed');
    });

    // Handle messages from content scripts
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (message.action === 'recordingStarted') {
        this.updateBadge('REC', '#ff4757');
        sendResponse({ success: true });
      } else if (message.action === 'recordingStopped') {
        this.updateBadge('', '#48bb78');
        setTimeout(() => this.updateBadge(''), 3000);
        sendResponse({ success: true });
      } else if (message.action === 'actionRecorded') {
        this.updateBadge(message.count.toString(), '#ff4757');
        sendResponse({ success: true });
      }
    });

    // Handle tab updates (for cleanup)
    chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
      if (changeInfo.status === 'complete') {
        // Reset badge when page loads
        this.updateBadge('');
      }
    });
  }

  updateBadge(text, color = '#667eea') {
    chrome.action.setBadgeText({ text: text });
    chrome.action.setBadgeBackgroundColor({ color: color });
  }
}

// Initialize background service
new MCPRecorderBackground();
