#!/usr/bin/env node
// 彙整實作 AI（Codex）派工紀錄的用量，作為改善前後比較的依據。
// 用法：node scripts/agent-usage.mjs --dir <派工紀錄資料夾> [--json] [--include-archive]
// 只讀取 <名稱>.jsonl 與同名的 <名稱>-prompt.md，不輸出指令內容與檔案內容。
import {readFileSync, readdirSync, existsSync, statSync} from 'node:fs';
import {join, basename} from 'node:path';
import {fileURLToPath} from 'node:url';

export const MIN_SAMPLE = 5;
const READ_COMMAND = /(^|[\s;&|'"(])(cat|head|tail|sed -n|rg|grep|ls|find|wc)\s/;

export function parseName(name) {
  const match = /^(.*?)-r(\d+)$/.exec(name);
  return match ? {task: match[1], attempt: Number(match[2])} : {task: name, attempt: 1};
}

export function readMode(promptText) {
  const match = /(?:模式|mode)\s*[:：]\s*([ABC])\b/i.exec(promptText.split('\n').slice(0, 5).join('\n'));
  return match ? match[1].toUpperCase() : 'A';
}

export function parseRun(jsonlText) {
  const run = {input: 0, cached: 0, uncached: 0, output: 0, commands: 0, readCommands: 0, failedCommands: 0, limitHit: false, completed: false};
  for (const line of jsonlText.split('\n')) {
    if (!line.trim()) continue;
    if (line.includes('usage limit')) run.limitHit = true;
    let event;
    try { event = JSON.parse(line); } catch { continue; }
    const item = event.item ?? {};
    if (event.type === 'item.completed' && item.type === 'command_execution') {
      run.commands += 1;
      if (READ_COMMAND.test(String(item.command ?? ''))) run.readCommands += 1;
      const code = item.exit_code === null || item.exit_code === undefined ? null : Number(item.exit_code);
      if (code !== null && code !== 0) run.failedCommands += 1;
    }
    if (event.type === 'turn.completed' && event.usage) {
      run.completed = true;
      run.input += event.usage.input_tokens ?? 0;
      run.cached += event.usage.cached_input_tokens ?? 0;
      run.output += event.usage.output_tokens ?? 0;
    }
  }
  run.uncached = run.input - run.cached;
  return run;
}

export function collect(dir, {includeArchive = false} = {}) {
  const dirs = [dir];
  if (includeArchive && existsSync(join(dir, 'archive-limit'))) dirs.push(join(dir, 'archive-limit'));
  const runs = [];
  for (const folder of dirs) {
    for (const file of readdirSync(folder).filter(name => name.endsWith('.jsonl')).sort()) {
      const name = basename(file, '.jsonl');
      const prompt = join(dir, `${name}-prompt.md`);
      runs.push({
        name,
        ...parseName(name),
        mode: existsSync(prompt) ? readMode(readFileSync(prompt, 'utf8')) : 'A',
        date: statSync(join(folder, file)).mtime.toISOString().slice(0, 10),
        archived: folder !== dir,
        ...parseRun(readFileSync(join(folder, file), 'utf8'))
      });
    }
  }
  return runs;
}

const median = values => {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : Math.round((sorted[middle - 1] + sorted[middle]) / 2);
};

export function summarize(runs) {
  const modes = {};
  for (const mode of [...new Set(runs.map(run => run.mode))].sort()) {
    const group = runs.filter(run => run.mode === mode);
    const done = group.filter(run => run.completed);
    modes[mode] = {
      runs: group.length,
      completedRuns: done.length,
      sampleEnough: done.length >= MIN_SAMPLE,
      median: Object.fromEntries(['uncached', 'output', 'commands', 'readCommands', 'failedCommands'].map(key => [key, median(done.map(run => run[key]))])),
      cacheRate: done.reduce((sum, run) => sum + run.input, 0) ? Number((done.reduce((sum, run) => sum + run.cached, 0) / done.reduce((sum, run) => sum + run.input, 0)).toFixed(3)) : null,
      limitHits: group.filter(run => run.limitHit).length,
      maxAttempt: Math.max(...group.map(run => run.attempt))
    };
  }
  return modes;
}

function format(runs, modes) {
  const lines = ['模式 | 次數 | 未快取輸入 | 輸出 | 指令 | 讀取類 | 失敗 | 快取率 | 撞上限 | 最多派幾次 | 樣本'];
  for (const [mode, s] of Object.entries(modes)) {
    lines.push([mode, `${s.completedRuns}/${s.runs}`, s.median.uncached, s.median.output, s.median.commands, s.median.readCommands, s.median.failedCommands,
      s.cacheRate === null ? '-' : `${(s.cacheRate * 100).toFixed(1)}%`, s.limitHits, s.maxAttempt, s.sampleEnough ? '足夠' : '樣本不足'].join(' | '));
  }
  lines.push('', '數值為中位數。累計輸入包含每次呼叫重送的對話，不等於浪費；請看未快取輸入，並同時比較驗收品質。');
  const retried = runs.filter(run => run.attempt > 2);
  if (retried.length) lines.push(`超過重試上限（派 3 次以上）：${retried.map(run => run.name).join('、')}`);
  return lines.join('\n');
}

function main(argv) {
  const dirIndex = argv.indexOf('--dir');
  if (dirIndex < 0 || !argv[dirIndex + 1]) {
    console.error('用法：node scripts/agent-usage.mjs --dir <派工紀錄資料夾> [--json] [--include-archive]');
    process.exit(2);
  }
  const runs = collect(argv[dirIndex + 1], {includeArchive: argv.includes('--include-archive')});
  const modes = summarize(runs);
  console.log(argv.includes('--json') ? JSON.stringify({runs, modes}, null, 2) : format(runs, modes));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main(process.argv.slice(2));
