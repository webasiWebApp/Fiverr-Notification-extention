// Content script to monitor Fiverr favicon changes
let audio = null;
let alarmEnabled = true;
let currentFavicon = '';

// Initialize audio
function initAudio() {
  if (!audio) {
    audio = new Audio(chrome.runtime.getURL('alarm.mp3'));
    audio.volume = 0.8;
    audio.loop = true; // Loop the alarm until user stops it
  }
}

// Play alarm sound
function playAlarm() {
  if (!alarmEnabled) return;
  
  initAudio();
  audio.currentTime = 0;
  audio.play().catch(err => console.log('Audio play failed:', err));
  showAlarmUI();
}

// Stop alarm
function stopAlarm() {
  if (audio) {
    audio.pause();
    audio.currentTime = 0;
  }
  hideAlarmUI();
}

// Create alarm control UI
function createAlarmUI() {
  const alarmDiv = document.createElement('div');
  alarmDiv.id = 'fiverr-alarm-ui';
  alarmDiv.innerHTML = `
    <div style="position: fixed; top: 20px; right: 20px; z-index: 999999; 
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                padding: 20px 25px; border-radius: 12px; 
                box-shadow: 0 10px 40px rgba(0,0,0,0.3);
                font-family: Arial, sans-serif;
                min-width: 280px;
                animation: slideIn 0.3s ease-out;">
      <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 15px;">
        <div style="font-size: 30px;">🔔</div>
        <div style="color: white; flex: 1;">
          <div style="font-weight: bold; font-size: 16px;">New Fiverr Notification!</div>
          <div style="font-size: 12px; opacity: 0.9;">Alarm is ringing...</div>
        </div>
      </div>
      <button id="stop-alarm-btn" style="width: 100%; padding: 12px; 
              background: white; color: #667eea; border: none; 
              border-radius: 8px; font-weight: bold; font-size: 14px;
              cursor: pointer; transition: all 0.2s;">
        Stop Alarm
      </button>
      <div style="margin-top: 10px; text-align: center;">
        <label style="color: white; font-size: 12px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;">
          <input type="checkbox" id="toggle-alarm-checkbox" ${alarmEnabled ? 'checked' : ''} 
                 style="width: 16px; height: 16px; cursor: pointer;">
          Enable alarm notifications
        </label>
      </div>
    </div>
    <style>
      @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
      #stop-alarm-btn:hover {
        background: #f0f0f0;
        transform: scale(1.02);
      }
    </style>
  `;
  document.body.appendChild(alarmDiv);
  
  // Add event listeners
  document.getElementById('stop-alarm-btn').addEventListener('click', stopAlarm);
  document.getElementById('toggle-alarm-checkbox').addEventListener('change', (e) => {
    alarmEnabled = e.target.checked;
    if (!alarmEnabled) {
      stopAlarm();
    }
    chrome.storage.local.set({ alarmEnabled: alarmEnabled });
  });
}

// Show alarm UI
function showAlarmUI() {
  let alarmUI = document.getElementById('fiverr-alarm-ui');
  if (!alarmUI) {
    createAlarmUI();
  } else {
    alarmUI.style.display = 'block';
  }
}

// Hide alarm UI
function hideAlarmUI() {
  const alarmUI = document.getElementById('fiverr-alarm-ui');
  if (alarmUI) {
    alarmUI.style.display = 'none';
  }
}

// Check favicon for changes
function checkFavicon() {
  const faviconLink = document.querySelector('link[rel="shortcut icon"]');
  
  if (faviconLink) {
    const newFavicon = faviconLink.getAttribute('href');
    
    // Initialize on first check
    if (currentFavicon === '') {
      currentFavicon = newFavicon;
      console.log('Initial favicon:', newFavicon);
      return;
    }
    
    // Check if favicon changed to active state
    if (newFavicon.includes('favicon-active') && currentFavicon.includes('favicon.') && !currentFavicon.includes('favicon-active')) {
      console.log('🔔 New notification detected! Favicon changed to active state');
      playAlarm();
    }
    
    currentFavicon = newFavicon;
  }
}

// Initialize
initAudio();

// Load saved alarm preference
chrome.storage.local.get(['alarmEnabled'], (result) => {
  if (result.alarmEnabled !== undefined) {
    alarmEnabled = result.alarmEnabled;
  }
});

// Start monitoring with MutationObserver
const observer = new MutationObserver((mutations) => {
  mutations.forEach((mutation) => {
    if (mutation.type === 'attributes' && mutation.target.tagName === 'LINK') {
      checkFavicon();
    }
  });
});

// Observe the head for attribute changes
const headElement = document.querySelector('head');
if (headElement) {
  observer.observe(headElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['href']
  });
}

// Also check periodically as a backup
setInterval(checkFavicon, 1000);

// Initial check
setTimeout(checkFavicon, 1000);

console.log('Fiverr Notification Alarm extension loaded and monitoring favicon changes!');