# STD-S008：本機埠號與環境檔

目的：讓多個專案本機啟動時有一致的埠號分配、環境檔優先順序與安全來源，換埠後代理及測試網址可同步變動。

修改：新增 `docs/deployment/local-port-environment.md`，包含已核准預設表、Office 例外、8160 起的接續選號、七種語言／工具讀取方式、啟動操作、安全及驗收條件。同步 README、核心規範、品質關卡、審查清單、進度與變更紀錄；修正機密範例無值規則與非機密埠號預設的區別。新增可執行 Node 設定範例、五項測試與 `.env.example` 的 Git 忽略例外。依 STD-S006／STD-S007 的新增規範慣例升為 0.5.0 待審，更新版本雜湊清單。

分支：`feat/STD-S008-local-port`，起點 `origin/develop`，本地參照 SHA `0a248eae24ddc739e73b98d73c8ae92f1fb1d360`；開始時工作目錄乾淨。本任務只修改本 Repo。

## 驗證結果

執行環境：Node.js v25.8.2。本套件既有必要檢查包含 PHP 靜態邊界測試；未安裝新套件。

- `node --test tests/local-port.test.mjs`：5 項通過，0 失敗，涵蓋缺檔預設、自訂雙埠、外部環境優先、單獨覆寫 APP_PORT、非法值與雙埠相同；代理、APP_URL、安全來源、baseURL 與 devUrl 同時核對。
- `npm run check`：0.5.0 內容雜湊與格式檢查通過，全部 25 項測試通過，0 失敗／取消／略過／待辦，包含原有 20 項。既有消費專案同步與 API 宣告測試維持通過。
- `git diff --check`：結束碼 0，無空白格式錯誤。
- 以下舊埠掃描：無輸出，結束碼 1（grep 無符合項目），程式、設定與測試無殘留。

```sh
grep -RInE '(^|[^0-9])(4173|8000|8035|8015|8024|1423|8014|5178)([^0-9]|$)' scripts consumer tests examples .github --exclude='*.md'
```

- 以下新預設掃描：結束碼 0，只命中 `examples/local-port/.env.example` 第 2、3 行的 APP_PORT／API_PORT 預設，符合集中來源規則。

```sh
grep -RInE '(^|[^0-9])81[0-9]{2}([^0-9]|$)' scripts consumer tests examples .github --exclude='*.md'
```

- `git check-ignore --no-index .env .env.local examples/local-port/.env examples/local-port/.env.local`：結束碼 0，四個本機檔路徑全部被忽略。
- `git check-ignore --no-index examples/local-port/.env.example`：結束碼 1、無輸出，範例可提交。
- `git ls-files -- .env .env.local ':(glob)**/.env' ':(glob)**/.env.local'`：結束碼 0、無輸出，未追蹤真實環境檔。
- 人工檢視本任務差異：僅有公開工具文件連結、非機密埠號與測試設定，未新增憑證；非專用掃描工具結果。

## 相容性與限制

- 引用宣告沿用既有版本、雜湊與 API 選用欄位，本次不新增必要欄位，也不變更消費專案校驗器或同步腳本，避免缺少環境檔的既有 Repo 直接失敗。既有同步測試會驗證新規範與範例隨清單複製、舊引用仍相容。
- 共用檢查腳本本身不變；以版本雜湊清單納入新規範與範例，`npm run check` 自動執行新增測試，缺少 `.env.example` 會失敗。未新增會誤判消費 Repo 的全域埠號封鎖。
- 本套件沒有 HTTP 服務、型別檢查或建置指令，無實際監聽埠與瀏覽器驗證。Node 範例只驗證設定，不證明所有框架已啟動；其餘語言為導入模式，須由各 Repo 依鎖定版本補實作與測試，派工者再以預設與自訂埠實際驗證。
- 本輪不修改其他 Repo，也未同步全域管理進度；各產品遷移及全域同編號交接由派工者處理。未執行專用敏感資訊掃描工具，提交前人工檢視差異，不宣稱完整掃描通過。
- 本機提交受阻：執行 `git add` 時無法在沙箱外的共用 Git 目錄 `/Users/yuying/www/agentcraft-workspace/engineering-standard/.git/worktrees/standard-STD-S008/` 建立 `index.lock`（Operation not permitted，結束碼 128）。依工具規則重試權限提升，回傳 `approval request failed`，因此未暫存、未提交；修改完整保留。派工者可在沙箱外暫存本任務檔案，使用 `feat(STD-S008): 新增本機埠號與環境檔規範` 提交。不推送、不開 PR、不合併、不發布、不加入 Co-Authored-By。
