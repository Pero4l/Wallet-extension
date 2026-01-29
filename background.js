// MV3 service worker (plain JS, no imports)
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  // For now, just forward to popup
  chrome.runtime.sendMessage(msg);
  sendResponse({ status: "forwarded" });
});
