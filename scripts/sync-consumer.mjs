import { readFile, writeFile, mkdir, realpath, lstat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, dirname, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = fileURLToPath(new URL('../', import.meta.url));
const hash = value => createHash('sha256').update(value).digest('hex');
const json = value => JSON.stringify(value, null, 2) + '\n';
async function readOptional(path) {
  try { return await readFile(path); }
  catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}
export async function safeDestination(root, path) {
  const rel = relative(root, path);
  if (rel === '..' || rel.startsWith('../') || isAbsolute(rel)) throw new Error('拒絕越界路徑。');
  let current = root;
  for (const part of rel.split('/')) {
    current = resolve(current, part);
    try {
      if ((await lstat(current)).isSymbolicLink()) throw new Error('拒絕寫入符號連結。');
    } catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
}

export async function safeTarget(target, {rejectTraversal = false} = {}) {
  if (rejectTraversal && target.split(/[\\/]/).includes('..')) throw new Error('拒絕越界路徑。');
  target = resolve(target);
  // macOS 的系統暫存別名不是專案建立的符號連結。
  for (const alias of ['/tmp', '/var']) {
    if (target.startsWith(`${alias}/`)) target = resolve(await realpath(alias), target.slice(alias.length + 1));
  }
  await safeDestination('/', target);
  return target;
}

export async function syncConsumer(target, source = packageRoot) {
  target = await realpath(await safeTarget(target));
  source = await realpath(source);
  if (target === source) throw new Error('引用專案不可與來源相同。');
  const manifest = JSON.parse(await readFile(resolve(source, 'standard.json'), 'utf8'));
  const vendor = 'workspace-packages/engineering-standard';
  const writes = new Map();
  for (const [file, expected] of Object.entries(manifest.files)) {
    const input = resolve(source, file);
    await safeDestination(source, input);
    const body = await readFile(input);
    if (hash(body) !== expected) throw new Error(`來源雜湊不一致：${file}`);
    writes.set(`${vendor}/${file}`, body);
  }
  writes.set(`${vendor}/standard.json`, Buffer.from(json(manifest)));
  const snapshots = {
    'docs/engineering.md': 'docs/engineering.md',
    '.github/pull_request_template.md': '.github/pull_request_template.md',
    '.github/workflows/standard-guard.yml': 'consumer/standard-guard.yml',
    'scripts/check-standard.mjs': 'consumer/check-standard.mjs',
    'scripts/scan-private.mjs': 'consumer/scan-private.mjs',
    '.gitleaks.toml': 'consumer/gitleaks.toml',
  };
  for (const [destination, input] of Object.entries(snapshots)) writes.set(destination, await readFile(resolve(source, input)));
  const lock = {
    name: manifest.name, version: manifest.version, source: vendor,
    repository: 'https://github.com/000yuying/agentcraft-engineering-standard',
    state: 'vendored-snapshot',
    files: Object.fromEntries(Object.entries(snapshots).map(([file, input]) => [file, manifest.files[input]])),
  };
  const lockPath = resolve(target, 'engineering-standard.lock.json');
  await safeDestination(target, lockPath);
  const oldLockBody = await readOptional(lockPath);
  const oldLock = oldLockBody ? JSON.parse(oldLockBody) : null;
  if (oldLock && Object.hasOwn(oldLock, 'api')) lock.api = oldLock.api;
  writes.set('engineering-standard.lock.json', Buffer.from(json(lock)));
  if (oldLock && oldLock.source !== vendor) throw new Error('既有來源位置不同，請先人工確認。');
  const oldManifestPath = resolve(target, vendor, 'standard.json');
  await safeDestination(target, oldManifestPath);
  const oldManifestBody = await readOptional(oldManifestPath);
  const oldManifest = oldManifestBody ? JSON.parse(oldManifestBody) : null;
  // 先完整檢查，再開始寫入，避免覆蓋引用專案自行修改的內容。
  for (const [file, body] of writes) {
    const destination = resolve(target, file);
    await safeDestination(target, destination);
    const existing = await readOptional(destination);
    if (!existing || existing.equals(body)) continue;
    const expected = file.startsWith(`${vendor}/`)
      ? oldManifest?.files[file.slice(vendor.length + 1)] : (oldLock?.files[file] ||
        (file === 'scripts/check-standard.mjs' ? oldManifest?.files['consumer/check-standard.mjs'] : undefined));
    if (expected && hash(existing) === expected) continue;
    if (file === 'engineering-standard.lock.json' || file === `${vendor}/standard.json`) continue;
    // 舊版 Portal 校驗器由本次明確遷移；不自動覆蓋任意專案程式。
    throw new Error(`既有內容不同，拒絕覆蓋：${file}`);
  }
  for (const [file, body] of writes) {
    const destination = resolve(target, file);
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, body);
  }
  console.log(`已同步工程規範 ${manifest.version} 的專案內快照。`);
  return lock;
}

if (process.argv[1] && await realpath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (process.argv.length !== 4 || process.argv[2] !== '--target') throw new Error('用法：--target 引用專案目錄');
    await syncConsumer(process.argv[3]);
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
