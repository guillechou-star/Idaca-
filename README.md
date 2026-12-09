# 展開國際 IDAC-A 官網

idac-a.com 的網站檔案，由 Netlify 自動部署（main 分支，無建置指令，發布目錄為根目錄）。

| 檔案 | 用途 |
|---|---|
| `index.html` | 官網首頁（繁中／西文／英文） |
| `intro.html` | 一分鐘介紹影片 |
| `music.mp3` | 影片配樂（鋼琴＋提琴） |
| `news.json` | 首頁「墨西哥・阿根廷 商貿頭條」，每日更新 |
| `members/` | 會員企業的標誌、照片、影音 |
| `tools/music-score.js` | 配樂的樂譜原始碼（不在網站上使用） |

## news.json 格式

```json
{
  "updated": "YYYY-MM-DD",
  "items": [
    {"country": "MX 或 AR", "date": "YYYY-MM-DD，不確定就留空字串",
     "title": ["繁中", "español", "English"],
     "summary": ["繁中", "español", "English"],
     "source": "媒體名稱", "url": "https://原文連結"}
  ]
}
```

每日更新規則：只收錄可查證的真實新聞，附原文連結；預測數字要註明是預測；日期不確定就留空，網站會顯示「本週」。保留最新 8–10 則，墨西哥與阿根廷各半。
