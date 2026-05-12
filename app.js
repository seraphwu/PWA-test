// 輔助函式：在畫面上顯示 log，方便除錯與觀察流程
function logMessage(msg) {
  const logsContainer = document.getElementById('logs');
  const logEl = document.createElement('div');
  logEl.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
  logsContainer.appendChild(logEl);
  // 自動捲動到最底部
  logsContainer.scrollTop = logsContainer.scrollHeight;
  console.log(msg);
}

// 更新畫面上的按鈕狀態與權限顯示
function updateUI() {
  const permStatusEl = document.getElementById('permission-status');
  const btnRequest = document.getElementById('btn-request-permission');
  const btnLocal = document.getElementById('btn-send-local');
  const btnScheduled = document.getElementById('btn-send-scheduled');

  if (!('Notification' in window)) {
    permStatusEl.textContent = '此瀏覽器不支援通知';
    permStatusEl.className = 'status-badge denied';
    btnRequest.disabled = true;
    return;
  }

  const permission = Notification.permission;
  
  if (permission === 'granted') {
    permStatusEl.textContent = '已允許';
    permStatusEl.className = 'status-badge granted';
    btnRequest.disabled = true;
    btnLocal.disabled = false;
    btnScheduled.disabled = false;
  } else if (permission === 'denied') {
    permStatusEl.textContent = '已拒絕';
    permStatusEl.className = 'status-badge denied';
    btnRequest.disabled = true; // 被拒絕通常無法再次透過按鈕觸發授權
    btnLocal.disabled = true;
    btnScheduled.disabled = true;
  } else {
    permStatusEl.textContent = '尚未決定 (Default)';
    permStatusEl.className = 'status-badge unknown';
    btnRequest.disabled = false;
    btnLocal.disabled = true;
    btnScheduled.disabled = true;
  }
}

// 註冊 Service Worker
async function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    try {
      // 為了適應 GitHub Pages 的子目錄結構，使用相對路徑註冊，並指定 scope
      const registration = await navigator.serviceWorker.register('./service-worker.js', {
        scope: './'
      });
      logMessage(`Service Worker 註冊成功, Scope: ${registration.scope}`);
    } catch (error) {
      logMessage(`Service Worker 註冊失敗: ${error.message}`);
    }
  } else {
    logMessage('此瀏覽器不支援 Service Worker 功能');
  }
}

// 申請通知權限
async function requestNotificationPermission() {
  try {
    const permission = await Notification.requestPermission();
    logMessage(`通知權限狀態更新: ${permission}`);
    updateUI();
  } catch (error) {
    logMessage(`申請通知權限發生錯誤: ${error.message}`);
  }
}

// 發送本地測試通知 (透過 Service Worker 呼叫，確保背景可用性)
async function sendLocalNotification() {
  if (Notification.permission !== 'granted') {
    logMessage('無法發送通知：未取得權限');
    return;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    registration.showNotification('哈囉！這是一則本地測試通知', {
      body: '通知功能目前運作正常！',
      icon: './icon-192.png',
      badge: './icon-192.png',
      vibrate: [200, 100, 200],
      data: {
        url: window.location.href // 點擊後回到當前網頁
      }
    });
    logMessage('已發送本地測試通知');
  } catch (error) {
    logMessage(`發送通知錯誤: ${error.message}`);
  }
}

// 發送排程通知
function sendScheduledNotification() {
  if (Notification.permission !== 'granted') {
    logMessage('無法發送通知：未取得權限');
    return;
  }

  logMessage('排程通知已設定，將於 5 秒後發送...');
  const btnScheduled = document.getElementById('btn-send-scheduled');
  btnScheduled.disabled = true; // 防止重複點擊
  
  let countdown = 5;
  btnScheduled.textContent = `發送中... (${countdown})`;
  
  const timer = setInterval(() => {
    countdown -= 1;
    if(countdown > 0){
        btnScheduled.textContent = `發送中... (${countdown})`;
    } else {
        clearInterval(timer);
        btnScheduled.textContent = '發送排程通知 (5秒後)';
        btnScheduled.disabled = false;
        
        // 5秒倒數完畢後發送通知
        navigator.serviceWorker.ready.then(registration => {
            registration.showNotification('⏰ 排程通知到了！', {
                body: '這是您剛剛設定的 5 秒排程通知。',
                icon: './icon-192.png',
                vibrate: [100, 50, 100, 50, 100],
                data: {
                  url: window.location.href
                }
            });
            logMessage('已成功觸發排程通知');
        });
    }
  }, 1000);
}

// 處理 PWA 安裝提示 (beforeinstallprompt 事件)
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
  // 防止 Chrome 較舊版本自動顯示提示
  e.preventDefault();
  // 將事件儲存起來以便稍後由使用者手動觸發
  deferredPrompt = e;
  
  // 更新 UI：顯示自訂的安裝按鈕
  const installBtn = document.getElementById('btn-install-pwa');
  const installStatus = document.getElementById('install-status');
  installBtn.style.display = 'inline-block';
  installStatus.textContent = '可安裝 (點擊下方按鈕)';
  installStatus.className = 'status-badge unknown';
  logMessage('觸發 beforeinstallprompt 事件，可以安裝此 PWA');

  installBtn.addEventListener('click', async () => {
    // 點擊後先隱藏按鈕
    installBtn.style.display = 'none';
    // 顯示瀏覽器原生的安裝提示
    deferredPrompt.prompt();
    // 等待使用者回應 (接受或拒絕)
    const { outcome } = await deferredPrompt.userChoice;
    logMessage(`使用者對於安裝 PWA 的回應: ${outcome}`);
    if(outcome === 'accepted'){
        installStatus.textContent = '安裝程序啟動中...';
    } else {
        // 若拒絕則再次顯示按鈕
        installBtn.style.display = 'inline-block';
        installStatus.textContent = '使用者取消安裝';
    }
    // deferredPrompt 只能被使用一次，用完就要清空
    deferredPrompt = null;
  });
});

// 監聽 PWA 已成功安裝事件
window.addEventListener('appinstalled', () => {
  logMessage('PWA 已成功安裝至裝置！');
  const installStatus = document.getElementById('install-status');
  installStatus.textContent = '已安裝';
  installStatus.className = 'status-badge granted';
  document.getElementById('btn-install-pwa').style.display = 'none';
});

// 頁面初始化
window.addEventListener('DOMContentLoaded', () => {
  // 檢查是否處於 PWA 獨立視窗模式 (standalone)
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
  if(isStandalone) {
      const installStatus = document.getElementById('install-status');
      installStatus.textContent = '目前為 PWA 獨立模式';
      installStatus.className = 'status-badge granted';
      logMessage('應用程式以 PWA 獨立視窗模式執行中');
  }

  updateUI();
  registerServiceWorker();

  // 綁定所有按鈕點擊事件
  document.getElementById('btn-request-permission').addEventListener('click', requestNotificationPermission);
  document.getElementById('btn-send-local').addEventListener('click', sendLocalNotification);
  document.getElementById('btn-send-scheduled').addEventListener('click', sendScheduledNotification);
});
