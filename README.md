# Firebase Realtime Word Cloud

一個使用 Firebase Cloud Firestore 的即時文字雲網頁。

## 功能

- 送出關鍵字後即時同步到 Firestore
- 所有開啟頁面會即時更新文字雲
- 支援重複關鍵字累計權重
- 可清除目前文字雲資料

## Firebase

- Project ID: `my-teaching-tools-51fb2`
- Collection: `wordcloud_words`
- Hosting public folder: `public`

## 本機預覽

直接開啟 `public/index.html` 即可預覽。

## 部署

```powershell
npx.cmd -y firebase-tools@latest deploy --only hosting
```
