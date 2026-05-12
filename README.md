# PWA 通知測試專案

這是一個純前端實作的 Progressive Web App (PWA) 測試專案。主要用於測試與展示 Web Push Notification (網頁推播通知) 以及 PWA 的安裝功能。
完全不需後端伺服器即可運作，並且設計為可無縫部署至 GitHub Pages。

## 🌟 專案功能

- **申請通知權限**：觸發瀏覽器要求通知授權，並顯示目前狀態。
- **本地通知測試**：透過 Service Worker 發送即時測試通知。
- **排程通知測試**：延遲 5 秒後發送通知，確保網頁退至背景時也能成功觸發。
- **PWA 安裝 (Add to Home Screen)**：支援將網頁作為應用程式安裝到桌面或手機主畫面。
- **離線支援**：具備基本的 Service Worker 快取機制，離線時仍可開啟應用介面。

---

## 🛠️ 如何取得圖示 (Icons)

為了讓 PWA 能夠被瀏覽器視為「可安裝」，以及確保通知上能正確顯示圖片，你需要準備兩個圖示檔案。請將圖示放置於專案根目錄：

1. **`icon-192.png`** (尺寸 192x192 像素)
2. **`icon-512.png`** (尺寸 512x512 像素)

*提示：你可以使用線上工具 (如 favicon.io) 快速產生這些尺寸的 PNG 圖片，並將其放入資料夾中。*

---

## 🚀 GitHub Pages 部署步驟

因為 PWA 規定必須在 `HTTPS` 環境下才能運作，部署到 GitHub Pages 是免費且最快的測試方式：

1. 在 GitHub 上建立一個新的儲存庫 (Repository)，例如命名為 `pwa-test`。
2. 將這個資料夾內的所有檔案推送 (Push) 到該儲存庫：
   ```bash
   git init
   git add .
   git commit -m "feat: init PWA test project"
   git branch -M main
   git remote add origin https://github.com/<你的使用者名稱>/<專案名稱>.git
   git push -u origin main
   ```
3. 在 GitHub 網頁上進入該專案的 **Settings**。
4. 左側側邊欄點選 **Pages**。
5. 在 "Build and deployment" 區塊，將 Source 選擇為 **`Deploy from a branch`**。
6. Branch 選擇 **`main`** (或 master)，資料夾選擇 **`/ (root)`**，點擊 **Save**。
7. 等待約 1~2 分鐘，GitHub 會在該頁面上方顯示你的專案網址（通常為 `https://<你的使用者名稱>.github.io/<專案名稱>/`）。
8. 使用瀏覽器開啟該網址即可開始測試！

---

## 📱 行動裝置測試注意事項

### 🍎 iOS Safari (iPhone/iPad)
- **支援限制**：iOS 16.4 以後的版本才正式支援 Web Push Notifications。
- **⚠️ 核心必要條件**：在 iOS 上，**你必須先將該 PWA「加入主畫面」**。從主畫面開啟這個 App 後，才能夠順利申請通知權限。直接在 Safari 瀏覽器中點擊是無法觸發權限申請的。
- **測試步驟**：
  1. 使用 Safari 開啟你的 GitHub Pages 網址。
  2. 點擊 Safari 底部工具列中間的「分享」圖示（方框向上箭頭）。
  3. 選擇 **「加入主畫面」**。
  4. 回到 iOS 主畫面，點擊剛加入的 App 圖示開啟它。
  5. 點擊「申請通知權限」，系統就會正確跳出授權詢問視窗。
  6. 點擊「發送排程通知」，然後把 App 退到背景（回主畫面），5秒後就會收到推播。

### 🤖 Android Chrome
- **支援度高**：Chrome for Android 原生支援度非常好。通常直接在瀏覽器中開啟網頁即可完整測試。
- **安裝 PWA**：開啟網頁後，畫面底部通常會自動跳出「加到主畫面」的提示橫幅 (beforeinstallprompt)。此專案也有做自訂按鈕攔截，你可以點擊畫面上的「安裝此 PWA」來測試流程。

---

## 🔧 開發除錯小提醒

1. **Service Worker 快取未更新**：如果修改了 `app.js` 或 `index.html` 卻沒有看到畫面更新，是因為 Service Worker 啟動了快取。
   - **解法**：在電腦版 Chrome 按 `F12` 開啟開發者工具 -> 切換到 `Application` 頁籤 -> 點選左側 `Service Workers` -> 勾選 `Update on reload` 或手動點擊 `Unregister`，然後重新整理網頁。
2. **相對路徑的重要性**：為了相容 GitHub Pages 的子目錄結構 (不是根網域)，此專案的 HTML 資源引入、Service Worker 的 Scope，以及 `manifest.json` 中的 `start_url` 都是使用 `./` 開頭的相對路徑。若隨意改成絕對路徑 `/` 會導致 404 找不到檔案。
