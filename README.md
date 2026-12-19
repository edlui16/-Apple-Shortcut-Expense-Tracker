# 💸 極速記帳 Apple Shortcut Expense Tracker (`v1.1.0`)

🌐 **語言 / Language:** [繁體中文（廣東話）](#繁體中文廣東話) | [English](#english)

---

<a id="繁體中文廣東話"></a>
## 🇭🇰 繁體中文（廣東話）

一套專為 **iOS 27**（支援 iPhone 14 Pro Max 及所有非 Apple Intelligence 機型）同 **香港日常消費** 設計嘅極速記帳工具，配合 **Google Sheets** 全自動記帳、統計同出圖表。

### ✨ 功能亮點
1. **🔔 Apple 銀包通知全自動記帳（支援八達通＋實體／網上 Apple Pay）**
   - 支援 **港鐵／巴士／便利店八達通**（自動由副標題抽車費，唔會捉錯餘額）、**Foodpanda／Keeta 網上 Apple Pay** 及 **街舖 Apple Pay**。
   - **自動認兩大類：** 八達通 → `Octopus`；香港常用銀行卡（Mox、BOCHK 中銀、HSBC、恒生、渣打、Citi、DBS、東亞、ZA Bank 等）→ 一律歸類為 `Apple Pay`。
   - **智能防誤記＋自動標記：** 港鐵入閘（`Trip in Progress`＋餘額通知）／只讀無收費拍卡、`$0` 預授權、被拒交易自動停止；自動記帳備註會加上 `(Auto) ` 前綴並清理車費字樣（例如 `(Auto) Train`），且有 60 秒內防重覆去重。
2. **⌨️ 手動 4 步極速記帳**
   - `輸入銀碼` → `揀分類` → `揀付款方式` → `備註（可留空）`，幾秒完成。
3. **📷 影收據 / 揀相（原生 Vision OCR，無需 Apple Intelligence）**
   - 自動辨識收據日期同港幣銀碼（支援 `HK$`、`HKD`、`$`、`港幣`、`Total`、`合計` 等）。
   - **多筆銀碼自動加總：** 如果截圖有多個港幣銀碼，會彈出多選清單，單選或全選後自動加總為純數字預填，並保留空白備註等你自行輸入。
4. **📊 Google Sheets 跨月自動建頁＋互動報表**
   - 每個月踏入 1 號記第一筆數時，自動建立新月份分頁（例如 `01/2027`），同時更新「總結報表」同 3 個圖表，完全唔使手動開新頁。
   - 可喺「設定」頁 `D:E` 欄自由增減**商戶關鍵字 → 自動分類規則**。

---

### 📦 檔案清單 (`v1.1.0`)

| 檔案 | 用途 |
| --- | --- |
| `Code.gs` | Google Apps Script 後端程式碼（`v1.1.0`，貼入試算表部署） |
| `極速記帳_v1.1.0.plist` | 主捷徑 XML 原始檔（手動記帳＋影收據 OCR＋接收自動記帳，於 Mac 簽署後匯入） |
| `AutoRun_v1.1.0.plist` | iOS 27 銀包通知自動化 XML 原始檔（於 Mac 簽署後匯入開啟即用） |
| `sign_on_mac.sh` | macOS 一鍵版本簽署腳本（直接將兩個 `.plist` 簽署成 `.shortcut`） |
| `README.md` | 本說明文件（繁體中文／English） |

---

### 🛠️ 完整安裝及設定教學

#### 步驟 1：建立你的 Google Sheet 試算表
- **方法 A（使用 Google Sheets 範本，最推薦）：** 打開 [極速記帳 Expense Tracker (Template)](https://docs.google.com/spreadsheets/d/15rwarh7o3btb0lVv53ZNCcusW7U0dOTEa4DtxIyEihg/edit) → 頂部選單撳 **檔案 → 建立副本** 存落自己嘅 Google Drive。
- **方法 B（從 `.xlsx` 匯入）：** 若使用 Excel 範本匯入 Google Sheets，請注意 Excel 不允許工作表名含斜線 `/`，所以匯入後需先將 `122026` 分頁重新命名為 **`12/2026`**（或改為當月 `MM/yyyy`），再執行下一步嘅 `setupAll`。
- **方法 C（全新空白試算表）：** 開一份全新空白 Google Sheet，下一步執行 `setupAll` 會自動建立所有分頁、公式同圖表。

#### 步驟 2：貼上並部署 Google Apps Script
1. 打開你嘅試算表 → 頂部選單撳 **擴充功能 → Apps Script**。
2. 刪除預設程式碼，將本資料夾嘅 **`Code.gs`** 全部複製貼上。
3. 修改第 2 行密碼為你自己嘅密碼（例如英數混合）：
   ```javascript
   var SECRET_TOKEN = "YOUR_SECRET_TOKEN";
   ```
4. 按 **儲存 (`⌘S`)**。
5. *(如用空白表或 `.xlsx` 匯入，先喺頂部揀函數 `setupAll` 按 **執行** 並完成授權，系統會自動同步本月分頁、`總結報表` 及 `設定` 頁。)*
6. 右上角撳 **部署 → 新增部署作業**：
   - 類型揀：**網頁應用程式 (Web app)**
   - 執行身分：**我 (Me)**
   - 誰可以存取：**所有人 (Anyone)**
   - 撳 **部署** → 複製產生出嚟嘅 **`/exec` 網址**。
   - **快速檢查版本：** 直接用瀏覽器打開條 `/exec` 網址，見到 `Expense Tracker API v1.1.0 is ready` 就代表部署成功！
   *(之後如更新 `Code.gs`，記得撳 **部署 → 管理部署作業 → 編輯 → 版本揀「新版本」→ 部署**。)*

#### 步驟 3：喺 Mac 簽署並匯入兩個捷徑到 iPhone
> Apple 規定外部 `.shortcut` 檔必須經 macOS `shortcuts sign` 簽署先可以匯入 iPhone。

1. 喺 Mac 打開 **終端機 (Terminal)**，進入解壓後嘅資料夾執行：
   ```bash
   chmod +x sign_on_mac.sh && ./sign_on_mac.sh
   ```
   *(直接按 Enter 預設簽署 `1.1.0`，或執行 `./sign_on_mac.sh 1.1.0`。)*
2. 成功後會一次過產生兩個已簽署檔案：
   - **`極速記帳_v1.1.0.shortcut`**（主記帳捷徑）
   - **`AutoRun_v1.1.0.shortcut`**（銀包通知自動化捷徑）
3. 喺 Mac 雙擊匯入（透過 iCloud 自動同步到 iPhone）或 AirDrop 傳去 iPhone。
4. 匯入 `極速記帳_v1.1.0` 時會問兩條設定題：
   - **Apps Script 網址：** 貼上步驟 2 複製嘅 `/exec` 網址
   - **SECRET_TOKEN：** 輸入同步驟 2 一模一樣嘅密碼

#### 步驟 4：喺 iPhone 啟用「銀包通知」自動化（只做一次）
1. **開啟銀包通知：**
   - **設定 → 通知 → 銀包 (Wallet)** → 開啟 **允許通知**。
   - 打開 **銀包 App** → 檢查八達通及 Apple Pay 信用卡右上角 `•••` → 開啟交易通知。
2. **啟用已匯入嘅 `AutoRun_v1.1.0`（⚠️ 匯入 iPhone 後必做 — Apple iOS 27 安全機制）：**
   > 分享匯入嘅自動化預設會係**關閉狀態**；匯入後請打開 **`AutoRun_v1.1.0`** 完成以下 3 項檢查：
   - 開啟 **自動化開關**（設為 **立即執行 / Run Immediately**），並確認頂部監聽 App 顯示為 **`銀包 (Wallet)`**（如果顯示空白，點一下重選 **`銀包`** 即可）。
   - 確認 **`執行 (Run)`** 指向你部機嗰個捷徑名（例如 **`極速記帳_v1.1.0`**），且 **`輸入 (Input)`** 駁住上面個 **`文字 (Text)`**。
   - 撳底部 **`ⓘ` → 私隱 (Privacy)** → 開啟 **`鎖定時允許執行` (Allow Running When Locked)**（主捷徑 **`極速記帳_v1.1.0`** 亦一併開啟，並先手動執行一次允許連線至 `script.google.com`）。
3. ***(如唔匯入自動化檔，亦可手動建立：)***
   - 新增 **`收到通知` (Notification)** 自動化 → App 揀 **`銀包` (Wallet)** → **`立即執行`** → 加 2 個動作：
     1. **`文字` (Text)**：`AUTO||[標題]||[副標題]||[內文]`（用 `捷徑輸入` 屬性）
     2. **`執行捷徑` (Run Shortcut)**：揀 **`極速記帳_v1.1.0`**，將 **`輸入`** 設為上面個 **`文字`**。

#### 步驟 5：免費模擬測試（唔使真係碌卡）
- **測試捷徑解析：** 開個臨時捷徑放 `文字`（貼 `AUTO||Octopus||HK$4.90 for Train||Your new balance is HK$206.80.` 或 `AUTO||Mox||foodpanda||HK$7.00`）→ `執行捷徑` 揀 `極速記帳_v1.1.0`（駁好 `輸入`），按執行即可見到 Google Sheet 自動入帳並標記 `(Auto) `。
- **測試入閘攔截：** 貼 `AUTO||Octopus||Trip in Progress||Your balance is HK$206.80.`，應該會自動停止唔入帳。
- **測試系統通知觸發：** 暫時將自動化 App 改做 **`提醒事項`**，設一個 1 分鐘後嘅提醒 `Octopus HK$4.90 for Train`，鎖屏等通知彈出驗證自動入帳；測完記得改返做 **`銀包 (Wallet)`**！

---

### 📝 版本紀錄 (Changelog)
- **`v1.1.0`**
  - 新增版本號管理（`Code.gs` 健康檢查回傳 `v1.1.0`、捷徑檔案與 `sign_on_mac.sh` 全面支援 `vX.Y.Z` 命名）。
  - 隨包附帶可匯入嘅 iOS 27 銀包通知自動化捷徑 **`AutoRun_v1.1.0`**，`sign_on_mac.sh` 支援一鍵同時簽署主捷徑與自動化。
  - 徹底過濾港鐵入閘 `Trip in Progress`／`行程進行中` 與剔除 `Your (new) balance is ...` 餘額字樣，避免誤記八達通餘額。
  - 自動記帳備註統一加上 `(Auto) ` 前綴並自動清理 `HK$4.90 for ` 車費前綴。
  - 香港常用銀行品牌（Mox、BOCHK、HSBC、恒生、渣打、Citi、DBS、ZA Bank 等）一律乾淨歸為 `Apple Pay`。
  - 影收據 OCR 支援純港幣多筆銀碼自動加總為純數字，備註留空自行輸入。

---

<a id="english"></a>
## 🇬🇧 English

A fast personal expense tracker designed for **iOS 27** (works on iPhone 14 Pro Max and all non-Apple Intelligence devices) and **Hong Kong daily spending**, synced automatically to **Google Sheets** with interactive dashboards and charts.

### ✨ Key Features
1. **🔔 Automatic Apple Wallet Notification Logging (Octopus + In-Store & Online Apple Pay)**
   - Captures **MTR / Bus / Retail Octopus** charges (reads fare from the notification subtitle and strips card balance text), **in-app / online Apple Pay** (e.g. Foodpanda, Keeta, Uber), and **physical Apple Pay taps**.
   - **Clean 2-Bucket Auto Payment Classification:** Octopus / 八達通 → `Octopus`; all major Hong Kong retail & digital banks (Mox, BOCHK, HSBC, Hang Seng, Standard Chartered, Citi, DBS, BEA, ZA Bank, WeLab, Livi, Amex, etc.) → `Apple Pay`.
   - **Smart Protection & `(Auto)` Tagging:** Automatically stops and ignores MTR entry alerts (`Trip in Progress` + card balance), read-only / no-charge taps, `$0` pre-authorizations, and declined alerts; automatically prefixes notes with `(Auto) ` (e.g., `(Auto) Train`) with a 60-second deduplication guard.
2. **⌨️ 4-Step Quick Manual Entry**
   - `Amount` → `Category` → `Payment Method` → `Note (optional)` in seconds.
3. **📷 Receipt Photo / Screenshot OCR (Native Vision Live Text — No Apple Intelligence Required)**
   - Automatically detects receipt date and HKD amounts (`HK$`, `HKD`, `$`, `港幣`, `Total`, `合計`, etc.).
   - **Multi-Amount Picker & Auto-Sum:** When multiple HKD amounts are detected on a screenshot, displays a multi-select list and automatically sums your selection into a pure numeric pre-fill, while keeping the Note field blank for your own custom note.
4. **📊 Automatic Monthly Tabs & Interactive Dashboard in Google Sheets**
   - On your first transaction of a new month (e.g. `01/2027`), Apps Script automatically creates the new `MM/yyyy` sheet, preserves all prior months untouched, and refreshes `總結報表` (Summary Dashboard) and its 3 charts.
   - Manage custom **Merchant Keyword → Category** rules directly in columns `D:E` of the `設定` (Settings) sheet.

---

### 📦 Package Contents (`v1.1.0`)

| File | Description |
| --- | --- |
| `Code.gs` | Google Apps Script backend (`v1.1.0` — paste into your Google Sheet and deploy as Web App) |
| `極速記帳_v1.1.0.plist` | Main Shortcut XML source (manual + receipt OCR + auto-log receiver; sign on Mac to import) |
| `AutoRun_v1.1.0.plist` | iOS 27 Wallet Notification automation XML source (sign on Mac and enable after import) |
| `sign_on_mac.sh` | Versioned macOS signing script (signs both `.plist` files into `.shortcut` in one run) |
| `README.md` | Bilingual setup guide (Traditional Chinese Cantonese / English) |

---

### 🛠️ Step-by-Step Setup Guide

#### Step 1: Create Your Google Sheet
- **Option A (Google Sheets Template — Recommended):** Open [極速記帳 Expense Tracker (Template)](https://docs.google.com/spreadsheets/d/15rwarh7o3btb0lVv53ZNCcusW7U0dOTEa4DtxIyEihg/edit) → click **File → Make a copy** to save your own private copy in Google Drive.
- **Option B (From `.xlsx` file):** Excel does not allow `/` in worksheet names, so after importing an `.xlsx` template into Google Sheets, rename the `122026` tab back to **`12/2026`** (or the current `MM/yyyy`) and run `setupAll` in Step 2.
- **Option C (Blank Sheet):** Create a new blank Google Sheet; running `setupAll` in Step 2 auto-builds all tabs, formulas, validations, and charts.

#### Step 2: Deploy Google Apps Script
1. Open your Google Sheet → go to **Extensions → Apps Script**.
2. Replace all existing code with the full contents of **`Code.gs`**.
3. Change line 2 to your own private token:
   ```javascript
   var SECRET_TOKEN = "YOUR_SECRET_TOKEN";
   ```
4. Save (**`⌘S`**).
5. *(If starting from a blank sheet or `.xlsx`, select `setupAll` in the toolbar and click **Run** once to grant permissions and initialize tabs.)*
6. Click **Deploy → New deployment**:
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy** and copy the generated **`/exec` Web App URL**.
   - **Quick Version Check:** Open your `/exec` URL in a browser — seeing `Expense Tracker API v1.1.0 is ready` confirms `v1.1.0` is live!
   *(Whenever you update `Code.gs` later, go to **Deploy → Manage deployments → Edit → Version: New version → Deploy**.)*

#### Step 3: Sign Both Shortcuts on Mac & Import to iPhone
> Apple requires third-party `.shortcut` files to be signed with macOS `shortcuts sign` before iOS will import them.

1. Open **Terminal** on your Mac inside the unzipped folder and run:
   ```bash
   chmod +x sign_on_mac.sh && ./sign_on_mac.sh
   ```
   *(Press Enter for default `1.1.0`, or pass a version like `./sign_on_mac.sh 1.1.0`.)*
2. This signs both shortcuts in one go:
   - **`極速記帳_v1.1.0.shortcut`** (main expense tracker)
   - **`AutoRun_v1.1.0.shortcut`** (Wallet notification automation)
3. Double-click both on Mac (syncs via iCloud) or AirDrop them to your iPhone.
4. When importing `極速記帳_v1.1.0`, enter your two values when prompted:
   - **Web App URL:** Your `/exec` URL from Step 2
   - **SECRET_TOKEN:** Your matching token from Step 2

#### Step 4: Enable the iOS 27 Wallet Notification Automation (One-Time Setup)
1. **Enable Wallet Notifications:**
   - Go to **Settings → Notifications → Wallet** and turn on **Allow Notifications**.
   - In the **Wallet** app, open your Octopus and Apple Pay cards → tap `•••` → ensure transaction notifications are enabled.
2. **Activate `AutoRun_v1.1.0` (⚠️ Required After Import — iOS 27 Security Policy):**
   > Shared iOS 27 automations arrive **switched OFF** by default. Open **`AutoRun_v1.1.0`** on your iPhone and verify these 3 items:
   - Switch **Automation ON** (**Run Immediately**), and confirm the trigger app shows **Wallet (`銀包`)** (if blank, tap it and re-select **Wallet**).
   - Confirm the **Run** action points to your installed main shortcut name (e.g., **`極速記帳_v1.1.0`**) with **Input** wired to the **Text** action above.
   - Tap **`ⓘ` → Privacy** → enable **Allow Running When Locked** (enable this on **`極速記帳_v1.1.0`** as well, and run it once manually to approve network access to `script.google.com`).
3. ***(Manual alternative if you prefer not to import the automation file:)***
   - Add a **Notification** trigger → App: **Wallet** → **Run Immediately** → add 2 actions:
     1. **Text:** `AUTO||[Title]||[Subtitle]||[Body]` (from `Shortcut Input`)
     2. **Run Shortcut:** **`極速記帳_v1.1.0`**, with **Input** = the **Text** above.

#### Step 5: Free Simulation Test (No Real Purchase Needed)
- **Test Shortcut Parsing:** Create a temporary 2-action shortcut: `Text` (`AUTO||Octopus||HK$4.90 for Train||Your new balance is HK$206.80.` or `AUTO||Mox||foodpanda||HK$7.00`) → `Run Shortcut` (`極速記帳_v1.1.0`, passing `Text` as Input). Confirm it logs with `(Auto) ` prefix and auto-detected category.
- **Test Entry Gate Guard:** Test `AUTO||Octopus||Trip in Progress||Your balance is HK$206.80.` — it should stop silently with nothing recorded.
- **Test Real OS Notification Trigger:** Temporarily switch the Automation's App to **Reminders**, create a reminder 1 minute ahead titled `Octopus HK$4.90 for Train`, lock your screen, and confirm it logs automatically — then switch the App back to **Wallet**!

---

### 📝 Changelog
- **`v1.1.0`**
  - Added semantic versioning across all artifacts (`Code.gs` health-check prints `v1.1.0`, versioned `極速記帳_v1.1.0.*` shortcut files, and versioned `sign_on_mac.sh`).
  - Bundled importable iOS 27 Wallet notification automation **`AutoRun_v1.1.0`**, signed together by `sign_on_mac.sh`.
  - Added `Trip in Progress` / card balance stripping so MTR entry alerts and Octopus balances are never mis-logged as expenses.
  - Added automatic `(Auto) ` note prefix and Octopus fare prefix cleanup (`HK$4.90 for Train` → `(Auto) Train`).
  - Normalized all major Hong Kong retail & digital banks cleanly into `Apple Pay`.
  - Added pure-number multi-amount OCR picker & auto-sum with blank custom Note prompt.
