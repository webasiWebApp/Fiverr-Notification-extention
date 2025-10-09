// Background service worker
chrome.runtime.onInstalled.addListener(() => {
  console.log('Fiverr Notification Alarm extension installed!');
});

// Listen for messages from content script if needed
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'playAlarm') {
    console.log('Alarm triggered from content script');
    sendResponse({status: 'success'});
  }
});