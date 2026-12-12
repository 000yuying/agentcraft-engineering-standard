import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, mkdirSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {parseName, readMode, parseRun, collect, summarize} from '../scripts/agent-usage.mjs';

const event = value => JSON.stringify(value);
const command = (cmd, code) => event({type: 'item.completed', item: {type: 'command_execution', command: cmd, exit_code: code, status: 'completed'}});
const usage = (input, cached, output) => event({type: 'turn.completed', usage: {input_tokens: input, cached_input_tokens: cached, output_tokens: output}});

test('從檔名取出任務編號與第幾次派工', () => {
  assert.deepEqual(parseName('SHIFT-S005-r6'), {task: 'SHIFT-S005', attempt: 6});
  assert.deepEqual(parseName('ERP-S014'), {task: 'ERP-S014', attempt: 1});
});

test('派工說明開頭的模式標記，未標記視為 A', () => {
  assert.equal(readMode('# 任務\n模式：B\n'), 'B');
  assert.equal(readMode('mode: c'), 'C');
  assert.equal(readMode('# 沒有標記'), 'A');
  assert.equal(readMode('1\n2\n3\n4\n5\n模式：B'), 'A');
});

test('計算未快取輸入、指令、讀取類與失敗指令', () => {
  const run = parseRun([
    command("/bin/zsh -lc 'sed -n 1,40p src/app.js'", 0),
    command("/bin/zsh -lc 'rg -n foo src'", 1),
    command("/bin/zsh -lc 'npm test'", '0'),
    'not json',
    usage(1000, 900, 50)
  ].join('\n'));
  assert.equal(run.uncached, 100);
  assert.equal(run.output, 50);
  assert.equal(run.commands, 3);
  assert.equal(run.readCommands, 2);
  assert.equal(run.failedCommands, 1);
  assert.equal(run.completed, true);
  assert.equal(run.limitHit, false);
});

test('撞到額度上限的執行會被標記且不算完成', () => {
  const run = parseRun(event({type: 'error', message: "You've hit your usage limit."}));
  assert.equal(run.limitHit, true);
  assert.equal(run.completed, false);
});

test('依模式彙整中位數，少於 5 筆標樣本不足，重試次數取最大', () => {
  const dir = mkdtempSync(join(tmpdir(), 'agent-usage-'));
  for (const [name, uncached] of [['A-S001', 100], ['A-S002', 300], ['A-S003-r3', 200]]) {
    writeFileSync(join(dir, `${name}.jsonl`), usage(1000 + uncached, 1000, 10));
  }
  writeFileSync(join(dir, 'B-S001.jsonl'), usage(500, 450, 5));
  writeFileSync(join(dir, 'B-S001-prompt.md'), '模式：B\n');
  mkdirSync(join(dir, 'archive-limit'));
  writeFileSync(join(dir, 'archive-limit', 'A-S004.jsonl'), event({message: 'usage limit'}));

  const modes = summarize(collect(dir));
  assert.equal(modes.A.completedRuns, 3);
  assert.equal(modes.A.median.uncached, 200);
  assert.equal(modes.A.maxAttempt, 3);
  assert.equal(modes.A.sampleEnough, false);
  assert.equal(modes.B.median.uncached, 50);

  const withArchive = summarize(collect(dir, {includeArchive: true}));
  assert.equal(withArchive.A.runs, 4);
  assert.equal(withArchive.A.limitHits, 1);
});
