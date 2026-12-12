import { mkdir, readFile, writeFile, realpath } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { syncConsumer, safeDestination, safeTarget } from './sync-consumer.mjs';

const source = fileURLToPath(new URL('../', import.meta.url));
export async function initConsumer(target, name, prefix, {log = console.log} = {}) {
  if (!name?.trim() || /[\r\n]/.test(name) || !/^[A-Z][A-Z0-9]*$/.test(prefix || '')) throw new Error('請提供單行產品名稱與大寫英數任務前綴。');
  target = await safeTarget(target, {rejectTraversal: true});
  if (target === await realpath(source)) throw new Error('引用專案不可與來源相同。');
  await mkdir(target, {recursive: true});
  target = await realpath(target);
  const entrance = '# 工具入口\n請主動讀取 [AGENTS.md](AGENTS.md)，依照其中閱讀順序與規範操作。無法讀取時明確回報。\n';
  const files = {
    'AGENTS.md': `# ${name} 工程入口\n\n先讀 README.md（若已建立）、docs/engineering.md、docs/known-issues.md、docs/progress.md 與指定任務。\n\n所有文件、Commit 與 PR 使用繁體中文及臺灣用語。任務使用 ${prefix}-S三位數。修改前檢查 Git 狀態，不覆寫未提交內容；必要檢查為 node scripts/check-standard.mjs 與專案測試，提交前執行 node scripts/scan-private.mjs --staged 及密鑰掃描。不得寫入憑證或個資，未執行的檢查不能填通過。人工確認才能合併或發布。任務結束前更新 [踩過的坑](docs/known-issues.md)。\n`,
    'CLAUDE.md': entrance, 'GEMINI.md': entrance,
    'docs/known-issues.md': await readFile(resolve(source, 'consumer/known-issues.md'), 'utf8'),
    'docs/progress.md': `# ${name} 專案進度\n\n任務前綴：${prefix}；尚未建立產品任務。請記錄任務目標、範圍、驗收條件、依賴、狀態與實際測試證據。\n`,
    '.standard-allowlist': '# 每行一個刻意公開的值；Email 與 IPv4 須完整相符。\n# 請經人工審查後才新增，不能放私人資訊。\n',
    '.gitignore': '.env\n.local/\n',
  };
  // 預先檢查全部入口，避免遇到符號連結後才留下部分入口。
  for (const file of Object.keys(files)) await safeDestination(target, resolve(target, file));
  await syncConsumer(target);
  for (const [file, body] of Object.entries(files)) {
    await mkdir(dirname(resolve(target, file)), {recursive: true});
    try { await writeFile(resolve(target, file), body, {flag: 'wx'}); log(`已建立：${file}`); }
    catch (error) { if (error.code !== 'EEXIST') throw error; log(`已存在略過：${file}`); }
  }
}
if (process.argv[1] && await realpath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2);
    if (args.length !== 6 || args[0] !== '--target' || args[2] !== '--name' || args[4] !== '--prefix') throw new Error('用法：--target <資料夾> --name <產品名稱> --prefix <任務前綴>');
    await initConsumer(args[1], args[3], args[5]);
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
