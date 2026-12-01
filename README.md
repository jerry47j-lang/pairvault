# PairVault · 質感理財方舟

> **方舟黑金美學 × 日本 OsidOri（伴侶雙空間隔離）× 美國 Monarch Money（淨值與桑基現金流）× 財務自由倒數**
> 簡單、乾淨、好用且上癮——100% 開源、免綁銀行帳密的質感理財空間。

🚀 **推薦分享＆一起下載方舟**：👉 **[https://supr.link/JSsae](https://supr.link/JSsae)**

---

## ✨ 核心亮點

* **🔒 空間色彩識別 × 雙空間嚴格隔離（OsidOri 靈魂）**
  * `🔒 我的私密`（沉靜霧藍）、`💑 我們共享`（溫暖珊瑚橘）、`🌐 全景淨值`（翡翠森綠）一鍵切換。
  * 內建 Demo 伴侶身分切換（小明 / 小美），親眼實測私房錢與秘密禮物完全隔離；支援單筆消費「**↗ 一鍵轉拋共享**」與防偷窺模糊開關（快捷鍵 `H`）。
* **⚖️ 不傷感情智慧分帳與月底一鍵結算**
  * 支援 50/50 均分、按薪資比例（如 60/40）、公基金與單方代墊，結算記為轉移絕不重複灌水支出，並支援撤銷重算與伴侶表情／留言互動。
* **💎 Monarch 級全資產儀表板 ＋ 免綁定股息日曆**
  * 淨值成長曲線、多幣別匯率（TWD / USD / JPY / EUR）、Watch-Only 公開加密地址、**1–12 月預估配息長條圖**，完全不碰券商與銀行帳密。
* **📊 現金流桑基圖（Sankey）× 三層彈性預算 × 共同夢想罐**
  * 視覺化呈現收入與支出流向、區分「固定帳單／年度預留罐／自由生活費」、雙色呈現伴侶各自對夢想目標的貢獻進度。
* **⚡ 2 秒快手記帳 ＋ 免帳密自動化 ＋ BYOK AI 財務長**
  * 內建計算機鍵盤（支援 `+` `-`）、日曆視圖與無消費日 ⭐ 星星、CSV 自動去重匯入、以及自帶 Gemini / OpenAI 金鑰（或免金鑰本機智慧分析）的溫柔 AI 財務長與每月伴侶月報。

---

## 🚀 三種零門檻部署與使用方式

### 1. GitHub Pages 靜態 PWA（零成本、打開就能用）
將本專案推上 GitHub 後，到 **Settings → Pages → Source 選擇 GitHub Actions**，`.github/workflows/deploy.yml` 會自動建置並發布成手機可安裝的 PWA 網頁版！

### 2. 本機開發啟動
```bash
npm install
npm run dev
```

### 3. Docker 一鍵自架（適合 NAS / 隱私極客）
```bash
docker compose up -d
# 開啟 http://localhost:8080
```

### 4. 伴侶雲端即時同步（免費 Supabase + 嚴格 RLS 隔離）
在免費的 [Supabase](https://supabase.com) 專案執行 [`supabase/schema.sql`](./supabase/schema.sql)，即可啟用資料庫層級的 Row-Level Security（RLS），確保另一半絕無可能撈到你的私密空間明細。

---

## 🔗 分享與下載方舟

喜歡 PairVault 嗎？歡迎把這份開源專案與方舟下載連結分享給伴侶和好朋友：
👉 **[https://supr.link/JSsae](https://supr.link/JSsae)**

---

## 📄 License
MIT License
