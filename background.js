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
      files: ['lib/marked.min.js', 'lib/note-data.js', 'content.js'],
    });
  } catch (err) {
    console.error('Failed to inject scripts:', err);
  }
}

async function toggleNote(tab) {
  if (!tab?.id || !tab.url || !/^https?:\/\//i.test(tab.url)) {
    console.log("TabNote can only run on HTTP or HTTPS pages.");
    return;
  }

  await injectScripts(tab.id);
  try {
    await chrome.tabs.sendMessage(tab.id, { action: "toggle_note" });
  } catch (error) {
    console.error("Could not toggle TabNote on the active page.", error);
  }
}

chrome.action.onClicked.addListener(toggleNote);

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "toggle-note") return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  await toggleNote(tab);
});


// Listen for messages from content scripts (e.g., to open a tab).
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (sender.id !== chrome.runtime.id || request.action !== 'open_tab') return false;
  try {
    const url = new URL(request.url);
    if (!['http:', 'https:'].includes(url.protocol)) {
      sendResponse({ status: "error", message: "Only HTTP(S) links can be opened." });
      return false;
    }
    chrome.tabs.create({ url: url.href });
    sendResponse({ status: "ok" });
  } catch {
    sendResponse({ status: "error", message: "Invalid link." });
  }
  return false;
});