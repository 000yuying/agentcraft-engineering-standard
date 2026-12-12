# STD-S010：規範護欄交接

用途：供 Claude 與本人驗收 0.6.0 草案；日期：2026-12-12。工作分支 feat/STD-S010-guardrails，基準 develop 1106a3f。未 commit、push、合併或發布，未同步任何引用專案；只在臨時測試目錄建立快照。

## 變更檔案

- `consumer/standard-guard.yml`：PR 與 develop/main push 的規範、固定版密鑰與個資檢查。
- `consumer/scan-private.mjs`：新增行掃描、保留值排除、允許清單、私人環境清單與不含原文的輸出。
- `scripts/sync-consumer.mjs`、`consumer/check-standard.mjs`：新增快照映射、防覆寫、入口提醒、本機最新版來源與 strict 模式。
- `scripts/init-consumer.mjs`、`consumer/known-issues.md`：新專案只補缺檔，入口與共用踩坑空表。
- `tests/guardrails.test.mjs`、`tests/consumer.test.mjs`：掃描規則、CLI、初始化、防覆寫、版本與 YAML 結構驗證。
- `AGENTS.md`、`docs/engineering.md`、`docs/known-issues.md`、`README.md`：共用踩坑流程與操作說明。
- `docs/progress.md`、`CHANGELOG.md`、本紀錄、`package.json`、`standard.json`：進度、版本與內容指紋。

## 設計決定

保留同步工具先完整檢查再寫入的規則，新增 workflow 與兩支 consumer 腳本的來源映射並列入 lock；升級舊版校驗器時僅接受舊快照雜湊相符的檔案。新專案入口使用獨占建立旗標，既有入口與忽略檔均不動，不建立產品 README。

個資掃描逐檔解析零行上下文 Git diff，只掃新增行；禁止外部 diff 與 textconv，避免執行專案自訂轉換程式。允許清單完整比對 IPv4／Email；私人字串以不分大小寫的子字串比對，允許清單可放行完整私人項目。缺私人清單只提示。輸出以 JSON 跳脫檔名，避免檔名控制字元偽裝成另一行。

PR 使用 base/head，push 使用 before/after；首次 push 以空樹做 diff、密鑰掃描全部可達 commit。gitleaks 固定 8.24.2。Claude 驗收時改用 ubuntu-latest（與其他 workflow 一致，私人 Repo 的 Windows 分鐘數以兩倍計），linux_x64 雜湊取自官方 checksums.txt，並實際下載產物核對 SHA-256 相符。密鑰工具原始輸出全部隱藏，只讀取 JSON 結果的檔名、行號與規則；不發布報告產物。

版本只比較本機 standard.json，明確指定來源時不退回其他目錄；找不到只提醒。並排 Repo 與 worktree 的來源設定見 README。

## 測試結果

- `npm run check`：36 項測試通過、失敗 0、略過 0，包含既有 PHP 架構與 PR 格式測試；內容指紋一致。
- YAML 結構：以 Ruby 標準函式庫實際解析，核對觸發、分支、權限、固定 Action commit、下載驗證與掃描步驟；每段 shell 以 `bash -n` 通過語法檢查。Ruby 未安裝時此測試明確略過，不列通過。
- 臨時 Git repo 實際演練：在 `/private/tmp` 建立 repo，執行 init-consumer → check-standard，得到「一致／已是最新」。加入文件保留網段後 staged 掃描結束碼 0；動態組成公開 IP 後 staged 與 range 均結束碼 1，只印 probe.txt 第 2 行與「公開 IPv4」，沒有原文。
- `grep -En` 自查全部新增／修改行（含未追蹤檔）：檢查 IPv4、Email 與網域。比對到的位址為規格指定的私人／文件保留網段、無效位址、安全範例與 GitHub 官方排除網域；下載與來源連結使用 GitHub 官方服務。沒有新增私人網域、實際個人 Email、固定公開 IP 或憑證；公開 IP／命中 Email 測試以動態字串建立。
- `git diff --check`：通過。

補強測試曾揭露 macOS 暫存路徑別名造成 CLI 入口未執行；已改以 realpath 比較，strict CLI 負向測試通過，並記入 docs/known-issues.md。

## 未驗證項目與限制

- GitHub 上未實跑；未驗證 Windows runner 的下載、解壓、Git Bash 與 gitleaks 實際掃描。
- gitleaks 官方下載因沙箱 DNS 無法連線；要求連網的核准遭系統拒絕（approval request failed）。透過網頁工具讀取 Microsoft 清單交叉核對雜湊，沒有本機產物雜湊證據。
- 不掃既有未變更行；一般規則只涵蓋指定 IPv4、Email 與選用私人清單，不保證識別所有個資。
- 本機來源版本可能是待審版本；提醒不是已發布證明。無來源即使 strict 也只提示。

## Claude 技術驗收（2026-12-12）

- CI 由 windows-latest 改為 ubuntu-latest（與其他 workflow 一致；私人 Repo 的 Windows 分鐘數以兩倍計）。gitleaks 8.24.2 linux_x64 雜湊取自官方 checksums.txt，並實際下載 Windows 與 Linux 產物比對官方雜湊相符；固定的 actions/checkout、actions/setup-node commit 已向 GitHub 查證存在。
- 以 FlowERP 的本機 clone 演練：sync-consumer 由 0.2.1 升到 0.6.0 成功；check-standard 正確提醒缺 known-issues；指定最新來源時顯示「已是最新」。
- 個資掃描在真實歷史上誤判 Email：`actions/checkout@v4`、`套件@8.3.8001`、`使用者@127.0.0.1`、`工具@v1.67.4`。修正 Email 規則（網域最後一段須為英文字母、前面不可接 `/`），並新增測試；修正後只剩框架 README 的官方聯絡信箱一筆，屬於導入時以 `.standard-allowlist` 放行的情況。
- `--range` 原本不接受 `HEAD~5` 這類寫法，已放寬為可含 `~`、`^`，實際仍以 `git rev-parse --verify` 驗證。
- 以私人比對清單（不寫入 Repo）掃描 FlowERP 全部歷史：無命中。
- 撰寫 STD-S011 時發現 Markdown 行內程式碼的反引號被當成 Email 的一部分，導致允許清單比對不到（例如 `` `operator@test.com` ``）；已把反引號從 Email 規則移除並加入測試。
- `npm run check`：37 項通過、0 失敗。


請審查 0.6.0；核准後由每個引用專案各開 PR 導入與設定 PRIVATE_DENYLIST。無需提供私人清單內容給本 Repo。

## 建議 commit 訊息

```text
feat(STD-S010): 建立密鑰個資護欄與新專案規範繼承

原因：公開前需要自動攔截敏感資料，並讓各 AI 共用踩坑紀錄與規範版本資訊。

修改：新增固定版密鑰與新增行個資掃描、初始化入口、共享踩坑規則及版本落後提醒，升版至 0.6.0。

測試：npm run check 36 項通過；臨時 Git repo 驗證初始化、一致性與 staged／range 攔截，grep 自查及差異格式檢查完成；GitHub Actions 與 gitleaks 下載執行未驗證。
```
