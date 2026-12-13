# 本機埠號與環境檔（STD-S008）

本規範供專案維護者與 AI Agent 設定本機服務，讓多個產品可同時啟動，並讓網址、安全來源與測試設定隨埠號一起調整。跨專案規則已由擁有者於 STD-S008 核准；套件 0.5.0 仍待審，尚未發布。本規範不改動正式環境的部署與安全政策。

## 變數與預設分配

主要入口必須使用 `APP_PORT`；只有前後端分開執行的專案另使用 `API_PORT` 指定後端埠號。不得另取別名。單一入口不得為內部處理自行新增 `API_PORT`。既有 `PORT`、`MINI_PREVIEW_PORT` 等名稱必須遷移；若暫時相容，須在 README 註明已淘汰、移除任務與期限，且統一名稱優先。新程式與範例不得再依賴舊名稱。

| 專案 | APP_PORT | API_PORT |
| --- | --- | --- |
| Portal | 8100 | — |
| Office | 8101 | — |
| ShiftFlow | 8110 | — |
| FlowERP | 8120 | — |
| PocketPOS | 8130（前端） | 8131（後端） |
| MiniMarket | 8140 | — |
| Security Lab | 8150（前端） | 8151（Go API） |
| CookMotion | 8160（前端） | 8161（後端） |
| LifeKeep | 8170 | — |

原則為 81xx：十位數代表專案，個位數 0 為主要入口、1 為後端。Office 的 8101 是已核准的既有例外，不代表 Portal 的 API，也不得重新分配。

新專案必須先在此表登記未使用的十位區段，由 **8180、8190** 接續分配（8160 CookMotion、8170 LifeKeep 已登記），分離後端使用同區段的尾數 1；不可只在本機挑一個空埠當正式預設。81xx 用完時由維護者另行核准擴充分配，不自行循環重用。並行 worktree 的臨時埠可在各自本機環境檔調整，不改表內預設。

## 環境檔、優先順序與安全

1. 必須提交 `.env.example` 或語言慣用的範例檔，包含預設埠、用途註解與必要操作說明。真實 `.env`／`.env.local` 必須由 `.gitignore` 排除，範例檔則明確例外放行；不得包含憑證。埠號是非機密設定，可在範例保留數值。
2. 優先順序必須為：啟動程序已有的環境變數（含 Infrastructure `local:up` 傳入的 `APP_PORT`／`API_PORT`）→ 本機環境檔 → 集中的專案預設。不得用強制覆寫的 dotenv 設定或 shell `source .env` 蓋過外部傳入值。
3. 沒有實際本機環境檔時，必須使用表內該專案預設，不得因缺檔失敗。可將範例檔作為可讀取的預設來源，或使用單一設定模組；範例與模組若都含預設數值，必須以測試確認一致，其他程式不得再複製數字。
4. 明確設定的埠號必須驗證為 1～65535 的整數；空值、非數字或前後端相同埠應清楚報錯，不可默默退回預設。埠被占用時應失敗並提示改環境檔，不得自動跳號，使衍生網址失去一致性。
5. 開發代理目標、允許來源（CORS，跨來源資源共用；Origin，來源；CSRF，跨站請求偽造防護的可信來源）、`APP_URL`、測試 `baseURL`、Tauri `devUrl` 必須從解析後的同一份埠設定推算。後端代理使用 `API_PORT`；瀏覽器允許來源使用前端 `APP_PORT`。若框架強制需要 `APP_URL`，啟動時推算後傳入，不再手動維護第二份本機網址。
6. 本機監聽與允許來源只限 `127.0.0.1`／`localhost` 及設定埠號。不得為了換埠放寬成 `*`、任意埠或對外監聽。不同框架的 Host、Origin、CSRF 格式不同，須依欄位語意產生精確值，不能將無埠的 host 清單冒充完整來源限制。
7. 程式、設定與測試不得散落舊埠號 `4173、8000、8035、8015、8024、1423、8014、5178` 或新的預設埠數字；預設數字集中於上述來源，測試從來源讀取預設。文件可說明預設；自訂埠測試可使用與預設不同的測試資料。

## README 與啟動流程

各專案 README 必須列出前置版本、範例檔位置、預設分配、啟動指令與缺檔行為，流程為「複製 `.env.example` → 修改 `APP_PORT`（分離後端另改 `API_PORT`）→ 啟動」。例如在專案根目錄：

```sh
cp .env.example .env
# 編輯 .env 的 APP_PORT；前後端分離時另改 API_PORT。
npm run dev
```

提供 npm script、composer script、Makefile 或小型啟動腳本作為唯一入口；README 與 Infrastructure 均使用同一入口。啟動時輸出解析後的本機網址，避免印出整份環境變數。以下是各語言的讀取模式，導入者須替換為該專案的集中預設與路徑，依鎖定框架版本驗證；它們不是要求安裝全部框架。

## Node.js：內建環境檔與可執行參考

Node.js 22.9 以上可用 `--env-file-if-exists`。先載入已提交的預設，再載入可缺省的本機檔；程序原有環境變數優先於兩個檔案。同名變數在後載入的檔案優先。見 [Node.js 官方說明](https://nodejs.org/learn/command-line/how-to-read-environment-variables-from-nodejs)。

本套件的 `examples/local-port/.env.example` 是新專案分離後端的示例，沿用 8160 只作示例，正式分配以上表為準。從該目錄執行：

```sh
node --env-file=.env.example --env-file-if-exists=.env config.mjs
```

`config.mjs` 以 `process.env.APP_PORT`／`process.env.API_PORT` 讀值，驗證埠號，再輸出代理、安全來源、測試與桌面開發網址的同一份設定。它只輸出設定，不啟動服務。實際專案 npm script 可將 `config.mjs` 換成服務入口；單一入口版本移除 API 相關欄位。較舊 Node 須使用專案已鎖定的 dotenv 載入器並保持相同優先順序，不可直接採用不支援的旗標。

## Laravel：.env 與 config

Laravel 依框架慣例載入 `.env`，`env()` 只在設定檔使用；應用程式透過 `config()` 取得值。例如 Office 的集中設定 `config/local.php`：

```php
return ['app_port' => env('APP_PORT', 8101)];
```

啟動用專案 Artisan 指令（例如 `local:serve`），在 Laravel 完成環境載入後驗證 `config('local.app_port')`，再呼叫 `serve` 並傳入 `host => '127.0.0.1'`、`port => $port`、`tries => 1`；composer script 指向 `php artisan local:serve`。不得使用會自行跳號的預設重試行為。相同啟動流程從 `$port` 產生 `http://127.0.0.1:{$port}`，供 `config('app.url')` 與測試使用，可信來源另包含對應的 localhost。

範例檔填入 `APP_PORT=8101` 並加註解。這裡的數字只出現在集中預設與範例檔，導入測試確認兩者相同。本機變更環境檔後如有設定快取，先執行 `php artisan config:clear` 再啟動；不得讓舊快取覆蓋 Infrastructure 傳入值，也不要將本機 `.env` 提交。

## FastAPI＋uvicorn：Python 啟動腳本

使用專案已鎖定的 `python-dotenv`，以 `python scripts/dev.py` 啟動。示例使用 ShiftFlow 單一入口的範例檔作為唯一預設來源：

```python
import os
from pathlib import Path
from dotenv import dotenv_values
import uvicorn

root = Path(__file__).resolve().parents[1]
values = {
    **dotenv_values(root / '.env.example'),
    **dotenv_values(root / '.env'),
    **os.environ,
}
# require_port 為專案的集中驗證函式，驗證整數與範圍。
port = require_port(values['APP_PORT'])
os.environ['APP_PORT'] = str(port)
os.environ['APP_URL'] = f'http://127.0.0.1:{port}'

if __name__ == '__main__':
    uvicorn.run('app.main:app', host='127.0.0.1', port=port, reload=True)
```

`require_port` 需由專案實作並測試；不得遺漏就直接複製啟動。應用設定與測試共用同一解析函式與結果，CORS／CSRF 來源由該結果推算。分離後端改讀 `API_PORT` 啟動 uvicorn，`APP_PORT` 保留給前端來源。不要只設定 uvicorn 的 `--env-file` 就假設它會處理伺服器監聽埠。

## Spring Boot：屬性預設與環境載入

MiniMarket 單一入口可在唯一集中預設 `application.properties` 設定：

```properties
server.address=127.0.0.1
server.port=${APP_PORT:8140}
```

Spring Boot 不會自動將 `.env` 當成 dotenv 檔讀取。啟動腳本須先以已鎖定的 dotenv 工具載入可缺省的 `.env` 並保留已有環境變數，再啟動 Gradle／jar；不可直接假設 `.env` 存在就會生效。若採 Java properties 慣例，可提交 `.env.example.properties`，複製為被忽略的 `.env.local.properties`，並在 `application.properties` 使用：

```properties
spring.config.import=optional:file:./.env.local.properties
```

本機 properties 填 `APP_PORT`，環境變數優先於設定資料；缺檔時由 `server.port` 的集中預設接手。README 明確選定其中一種流程。範例檔的埠與集中預設以測試比對；設定 bean 從解析後的 `server.port` 推算網址與可信來源，測試亦使用它，不再複製數值。不得為開發套用全允許的 CORS。

## Vite：loadEnv 與代理

Vite 的設定檔使用 `loadEnv`；以下 `defaults` 為從 `.env.example` 解析出的物件，`requirePort` 為共用驗證函式，兩者由專案的集中設定模組提供：

```ts
import { defineConfig, loadEnv } from 'vite';
import { defaults, requirePort } from './scripts/local-config';

export default defineConfig(({ mode }) => {
  const env = { ...defaults, ...loadEnv(mode, process.cwd(), ''), ...process.env };
  const appPort = requirePort(env.APP_PORT);
  const apiPort = requirePort(env.API_PORT); // 單一入口移除此行與 proxy。
  const origins = [`http://127.0.0.1:${appPort}`, `http://localhost:${appPort}`];
  return {
    server: {
      host: '127.0.0.1', port: appPort, strictPort: true,
      cors: { origin: origins },
      proxy: { '/api': { target: `http://127.0.0.1:${apiPort}` } },
    },
    preview: {
      host: '127.0.0.1', port: appPort, strictPort: true, cors: { origin: origins },
    },
  };
});
```

`loadEnv` 的空前綴只供設定程序讀值；不得將全部值傳給 `define`、前端程式或設成空的 `envPrefix`，以免洩漏私密設定。模式專用環境檔的優先順序須在 README 說明；Infrastructure 的程序環境變數仍最高。見 [Vite 環境檔](https://vite.dev/guide/env-and-mode.html)。後端來源與 Playwright `baseURL` 也必須讀相同的解析結果。

## Tauri：由啟動腳本傳入 devUrl

靜態 `tauri.conf.json` 不做 `${APP_PORT}` 的 shell 插值。使用已載入環境檔的 Node 啟動腳本，將共用解析結果交給 CLI 的 `--config` 合併設定：

```js
import { spawnSync } from 'node:child_process';
import { local } from './local-config.mjs';
const result = spawnSync('tauri', [
  'dev', '--config', JSON.stringify({ build: { devUrl: local.appUrl } }),
], { stdio: 'inherit', env: { ...process.env, APP_PORT: String(local.appPort) } });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
```

此腳本從 npm script 執行，使 `tauri` 位於本機工具 PATH。`beforeDevCommand` 使用同一環境設定啟動 Vite，靜態設定移除原先數字埠，避免第二份來源。分離後端亦將解析後 `API_PORT` 傳給子程序。開發 CSP（內容安全政策）或連線權限如含本機網址，也由同一結果產生精確來源，不放寬萬用字元。CLI 設定方式見 [Tauri 官方設定](https://tauri.app/reference/config/)。

## Go：os.Getenv 與 dotenv 載入

`os.Getenv` 不讀 `.env`。Go 啟動入口須先用專案已鎖定的 dotenv 載入器依「程序環境 → 本機檔 → 範例預設」讀取；例如 `godotenv.Load` 不覆寫既有環境，缺檔只忽略不存在錯誤，先載入 `.env` 再載入 `.env.example`。不要用 `Overload` 覆蓋 Infrastructure 的值。

```go
raw := os.Getenv("API_PORT") // Security Lab 的 Go API；單一入口改 APP_PORT。
port, err := strconv.Atoi(raw)
if err != nil || port < 1 || port > 65535 {
    log.Fatal("API_PORT 必須是 1～65535 的整數")
}
address := net.JoinHostPort("127.0.0.1", strconv.Itoa(port))
log.Fatal(http.ListenAndServe(address, handler))
```

載入器與 `handler` 為既有專案元件；不要因範例而建立空殼抽象。前端來源從同一份設定的 `APP_PORT` 推算，僅允許對應兩個本機來源，測試使用同一解析函式。

## 驗證、引用宣告與導入邊界

各消費專案導入時，必須實測：無本機檔使用登記預設；只改 `APP_PORT`；分離專案另改 `API_PORT`；程序變數覆蓋本機檔；所有代理、允許來源、APP_URL、baseURL、devUrl 同步變動；非法值與占用埠清楚失敗。另確認 `.env.example` 可提交、`.env`／`.env.local` 被忽略且未被 Git 追蹤（`.gitignore` 不會解除已追蹤檔案）。

執行既有測試、適用的型別檢查／建置、規範檢查與 `git diff --check`。使用下列舊埠掃描並列出指令、搜尋範圍與結果；命中須逐項移除或說明。新預設埠也須搜尋，除集中預設與範例外不得殘留；不要用全 Repo 數字封鎖誤判文件、雜湊或第三方套件。

```sh
grep -RInE '(^|[^0-9])(4173|8000|8035|8015|8024|1423|8014|5178)([^0-9]|$)' scripts consumer tests examples .github --exclude='*.md'
```

本套件不提供服務，僅有 Node 參考設定與測試；不宣稱各框架啟動已驗證。無法監聽、連網或啟動瀏覽器時，交接必須如實列出，後續由派工者以預設與自訂埠啟動驗證。

引用仍沿用 `engineering-standard.lock.json` 的版本、檔案雜湊及快照；**本次不新增必要宣告欄位，不因既有專案缺少環境檔而讓共用校驗器失敗**。範例與規範隨版本清單同步；各產品另立任務導入並加入自己的環境檔與衍生值測試。本套件測試自動確認參考範例檔存在且可載入，不能取代消費專案的環境與啟動檢查。
