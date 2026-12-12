import { execFileSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const entries = text => text.split(/\r?\n/).map(line => line.split('#')[0].trim().toLowerCase()).filter(Boolean);
export function publicIPv4(value) {
  const parts = value.split('.').map(Number);
  if (parts.length !== 4 || parts.some(n => n > 255)) return false;
  const [a,b,c,d] = parts;
  return !(a === 10 || a === 127 || (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) || (a === 192 && b === 0 && c === 2) ||
    (a === 198 && b === 51 && c === 100) || (a === 203 && b === 0 && c === 113) ||
    (a === 0 && b === 0 && c === 0 && d === 0));
}
export function scanLine(line, allow = [], deny = []) {
  const rules = new Set();
  const allowed = value => allow.includes(value.toLowerCase());
  for (const match of line.matchAll(/(?<![\w.])(?:\d{1,3}\.){3}\d{1,3}(?![\w.])/g)) {
    if (publicIPv4(match[0]) && !allowed(match[0])) rules.add('公開 IPv4');
  }
  for (const match of line.matchAll(/(?<![\w/])[a-z0-9.!#$%&'*+=?^_`{|}~-]+@(?:[a-z0-9-]+\.)+[a-z]{2,}(?![\w.-]*\.[0-9])(?![\w-])/gi)) {
    const value = match[0].toLowerCase(), domain = value.split('@')[1];
    if (!/^(?:example\.(?:com|test|invalid)|users\.noreply\.github\.com)$/.test(domain) &&
        !/\.(?:test|invalid)$/.test(domain) && !allowed(value)) rules.add('Email');
  }
  const lower = line.toLowerCase();
  if (deny.some(value => lower.includes(value.toLowerCase()) && !allowed(value))) rules.add('私人比對清單');
  return [...rules];
}
function git(root, args) {
  try { return execFileSync('git', ['-c', 'core.quotePath=false', ...args], {cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 128 * 1024 * 1024}); }
  catch { throw new Error('無法讀取 Git 變更，請確認範圍與儲存庫。'); }
}
export function scanPrivate({root = process.cwd(), staged = false, range, denylist = process.env.PRIVATE_DENYLIST || '', log = console.log} = {}) {
  if (staged === Boolean(range)) throw new Error('用法：--staged 或 --range <base>..<head>');
  let revisions = [];
  if (range) {
    const match = /^([\w./~^-]+)\.\.([\w./~^-]+)$/.exec(range);
    if (!match || match[1].startsWith('-') || match[2].startsWith('-')) throw new Error('Git 範圍格式錯誤。');
    revisions = match.slice(1).map((ref, index) => git(root, ['rev-parse', '--verify', `${ref}^{${index ? 'commit' : 'tree'}}`]).trim());
  }
  let allow = [];
  try { allow = entries(readFileSync(resolve(root, '.standard-allowlist'), 'utf8')); }
  catch (error) { if (error.code !== 'ENOENT') throw new Error('無法讀取專案允許清單。'); }
  const deny = denylist.split(/\r?\n/).map(s => s.trim().toLowerCase()).filter(Boolean);
  if (!deny.length) log('未設定私人比對清單，只做一般規則');
  // 逐檔讀取 diff，避免把新增內容中的 +++ 誤認為檔名。
  const args = staged ? ['--cached'] : revisions;
  const files = git(root, ['diff', ...args, '--name-only', '-z', '--diff-filter=ACMRT', '--']).split('\0').filter(Boolean);
  let hits = 0;
  for (const file of files) {
    const diff = git(root, ['diff', ...args, '--no-ext-diff', '--no-textconv', '--no-color', '--unified=0', '--', file]);
    let line = 0, inHunk = false;
    for (const text of diff.split('\n')) {
      const hunk = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(text);
      if (hunk) { line = Number(hunk[1]); inHunk = true; continue; }
      if (!inHunk) continue;
      if (text.startsWith('+')) {
        for (const rule of scanLine(text.slice(1), allow, deny)) {
          log(`${JSON.stringify(file)}:${line} ${rule}`); hits++;
        }
        line++;
      } else if (text.startsWith(' ')) line++;
    }
  }
  return hits;
}
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2);
    if (!(args.length === 1 && args[0] === '--staged') && !(args.length === 2 && args[0] === '--range')) throw new Error('用法：--staged 或 --range <base>..<head>');
    process.exitCode = scanPrivate({staged: args[0] === '--staged', range: args[1]}) ? 1 : 0;
  } catch (error) { console.error(error.message); process.exitCode = 2; }
}
