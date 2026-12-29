# 系統模智慧算量

牆模照片／截圖人工標註與算量的網頁 app。目前版本：V0.4，內建規則 R34。

- 案件、照片標記存在各裝置的瀏覽器，不會上傳，也不會跨裝置同步。
- 試用版：結果需人工覆核，不代表工程安全核准。

## 更新版本

1. 用新版 app 的 HTML 取代 `index.html`（檔名不變），推送到 `main`。
2. 確認新檔仍含 `manifest.webmanifest` 的 `<link>` 和註冊 `sw.js` 的 `<script>`；「離線版」HTML 沒有這兩行，要補上。
3. 不要用 ChatGPT 套件裡的 `sw.js` 覆蓋這裡的版本：原版會刪除同網域其他 app 的離線快取。

使用者連線後重新開啟 app 就會載入新版。新規則仍需在「共用規則更新中心」按「確認安裝」。

## 從舊版搬移案件

舊版與這個網址的儲存空間不同。先在舊版逐案「匯出案件 JSON」，再到新版匯入。

## 圖面材料檢核（drawing-check/）

上傳 PDF、截圖或照片，由 Claude 讀圖清點構件與接點，再依規則計算配件並和手算比對。

- 使用位置：https://claude.ai/artifact/YXQmXYdKzPpskbBkP8wWkg 。讀圖需要 claude.ai 的功能，在 GitHub Pages 開啟時不能讀圖。
- 規則與讀圖說明在 `drawing-check/rules.js`；修改後執行 `node drawing-check/rules.test.js`，再把 `index.html`、`rules.js` 更新到上面的頁面。
- 目前只有蜂巢鋼單面牆模（FW-002-T002）有已確認數量的測試資料。
