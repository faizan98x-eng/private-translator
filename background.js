// Runs only when you click the extension's toolbar icon.
// It puts the translator bubble on the page you are looking at (or hides it).
// Chrome gives access to that one tab, because you clicked. Nothing else.

chrome.action.onClicked.addListener(async (tab) => {
  const target = { tabId: tab.id };
  try {
    await chrome.scripting.insertCSS({ target, files: ["style.css"] });
    await chrome.scripting.executeScript({ target, files: ["content.js"] });
  } catch {
    // Chrome does not allow extensions on some pages, such as its own settings.
    await chrome.action.setBadgeText({ tabId: tab.id, text: "X" });
    await chrome.action.setTitle({ tabId: tab.id, title: "Private Translator cannot run on this page" });
  }
});
