// background.js

// This function injects the necessary scripts and styles into the active tab.
async function injectScripts(tabId) {
  try {
    await chrome.scripting.insertCSS({
      target: { tabId: tabId },
      files: ['styles.css'],
    });
    await chrome.scripting.executeScript({
      target: { tabId: tabId },
      files: ['lib/marked.min.js', 'content.js'],
    });
  } catch (err) {
    console.error('Failed to inject scripts:', err);
  }
}

// Listen for the extension's icon click.
chrome.action.onClicked.addListener(async (tab) => {
  // Check if the tab is valid and not a system page.
  if (tab.url && (tab.url.startsWith('http') || tab.url.startsWith('file'))) {
    // First, inject the scripts. This is safe to run multiple times; Chrome handles it.
    await injectScripts(tab.id);

    // After ensuring scripts are there, send the toggle message.
    try {
      await chrome.tabs.sendMessage(tab.id, { action: "toggle_note" });
    } catch (e) {
      console.error("Could not send toggle message, perhaps the script is still loading.", e);
    }
  } else {
    console.log("TabNote cannot run on this special page.");
  }
});


// Listen for messages from content scripts (e.g., to open a tab).
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'open_tab') {
        chrome.tabs.create({ url: request.url });
        sendResponse({status: "ok"});
    }
    return true; // Keep message channel open for async response
});