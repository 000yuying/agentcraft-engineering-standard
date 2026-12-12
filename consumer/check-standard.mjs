import { readFile, realpath } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const hash = value => createHash('sha256').update(value).digest('hex');
function contained(root, target) {
  const path = relative(root, target);
  if (path === '..' || path.startsWith('../') || isAbsolute(path)) {
    throw new Error('規範路徑不可超出專案範圍。');
  }
}

async function verifyApi(root, api) {
  const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  if (!object(api) || Object.keys(api).length !== 1 ||
      !(api.none === true || (typeof api.openapi === 'string' && api.openapi.trim()))) {
    throw new Error('API 契約宣告格式錯誤：請使用 {"openapi":"docs/api/openapi.json"} 或 {"none":true}。');
  }
  if (api.none === true) return;
  if (isAbsolute(api.openapi)) throw new Error('API 契約路徑必須是專案內的相對路徑。');
  const target = resolve(root, api.openapi);
  contained(root, target);
  let actual;
  try { actual = await realpath(target); }
  catch { throw new Error(`API 契約檔案不存在或無法存取：${api.openapi}`); }
  contained(root, actual);
  let body;
  try { body = await readFile(actual, 'utf8'); }
  catch { throw new Error(`API 契約檔案無法讀取：${api.openapi}`); }
  let spec;
  try { spec = JSON.parse(body); }
  catch { throw new Error(`API 契約檔案不是有效的 JSON：${api.openapi}`); }
  if (!object(spec) || typeof spec.openapi !== 'string' || !spec.openapi.startsWith('3.1.')) {
    throw new Error('API 契約的 openapi 版本必須為 3.1.x。');
  }
  if (!object(spec.paths)) throw new Error('API 契約的 paths 必須為物件。');
}

export async function verifyStandard(root = projectRoot, {strict = false, latestDir = process.env.AGENTCRAFT_STANDARD_DIR, log = console.log} = {}) {
  root = await realpath(root);
  const lock = JSON.parse(await readFile(resolve(root, 'engineering-standard.lock.json'), 'utf8'));
  contained(root, resolve(root, lock.source));
  const sourceRoot = await realpath(resolve(root, lock.source));
  contained(root, sourceRoot);
  const canonical = JSON.parse(await readFile(resolve(sourceRoot, 'standard.json'), 'utf8'));
  if (canonical.name !== lock.name || canonical.version !== lock.version) {
    throw new Error('共用規範版本與引用鎖定檔不一致。');
  }
  const aliases = {'.github/workflows/standard-guard.yml': 'consumer/standard-guard.yml', 'scripts/scan-private.mjs': 'consumer/scan-private.mjs', 'scripts/check-standard.mjs': 'consumer/check-standard.mjs', '.gitleaks.toml': 'consumer/gitleaks.toml'};
  const required = ['docs/engineering.md', '.github/pull_request_template.md', ...Object.keys(aliases)].filter(file => Object.hasOwn(canonical.files, aliases[file] || file));
  if (!lock.files || !Object.keys(lock.files).length || required.some(file => !Object.hasOwn(lock.files, file))) {
    throw new Error('規範鎖定清單缺少核心檔案。');
  }
  for (const [file, expected] of Object.entries(lock.files)) {
    const input = aliases[file] || file;
    if (canonical.files[input] !== expected) throw new Error('引用快照與規範來源清單不一致。');
    const target = await realpath(resolve(root, file));
    const source = await realpath(resolve(sourceRoot, input));
    contained(root, target);
    contained(sourceRoot, source);
    if (hash(await readFile(target)) !== expected || hash(await readFile(source)) !== expected) {
      throw new Error(`工程規範快照已偏離 ${lock.version}：${file}`);
    }
  }
  if (Object.hasOwn(lock, 'api')) await verifyApi(root, lock.api);
  log(`工程規範引用 ${lock.version}：一致。`);
  for (const [file, message] of [['docs/known-issues.md', '缺少 docs/known-issues.md'], ['AGENTS.md', 'AGENTS.md 未連到 docs/known-issues.md']]) {
    let body = '';
    try { body = await readFile(resolve(root, file), 'utf8'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
    if (!body || (file === 'AGENTS.md' && !body.includes('docs/known-issues.md'))) log(`提醒：${message}`);
  }
  const candidates = latestDir ? [latestDir] : [resolve(root, '../engineering-standard'), resolve(root, '../agentcraft-engineering-standard')];
  let latest;
  for (const candidate of candidates) {
    try {
      const value = JSON.parse(await readFile(resolve(candidate, 'standard.json'), 'utf8'));
      if (value.name === lock.name && /^\d+\.\d+\.\d+$/.test(value.version)) { latest = value.version; break; }
    } catch { /* 找不到可用來源時只提醒，不影響快照檢查。 */ }
  }
  if (!latest) { log('無法取得最新版本（未比對）'); return; }
  const current = lock.version.split('.').map(Number), newest = latest.split('.').map(Number);
  const difference = current.map((n, i) => Math.sign(n - newest[i])).find(n => n !== 0) || 0;
  if (difference < 0) {
    log(`目前 ${lock.version}，最新 ${latest}，落後`);
    if (strict) throw new Error('規範版本落後（嚴格模式）。');
  } else log(difference === 0 ? `目前 ${lock.version}，最新 ${latest}，已是最新` : `目前 ${lock.version}，來源 ${latest}，目前版本較新`);
}

if (process.argv[1] && await realpath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2);
    if (args.length && !(args.length === 1 && args[0] === '--strict')) throw new Error('用法：check-standard.mjs [--strict]');
    await verifyStandard(projectRoot, {strict: args.includes('--strict')});
  }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
