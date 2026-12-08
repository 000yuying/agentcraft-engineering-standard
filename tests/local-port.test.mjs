import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, copyFile, writeFile, rm, readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {parseEnv} from 'node:util';

async function fixture(run) {
  const root = await mkdtemp(join(tmpdir(), 'standard-port-'));
  try {
    for (const file of ['.env.example', 'config.mjs']) {
      await copyFile(new URL(`../examples/local-port/${file}`, import.meta.url), join(root, file));
    }
    const env = {...process.env};
    delete env.APP_PORT;
    delete env.API_PORT;
    const launch = extra => spawnSync(process.execPath, [
      '--env-file=.env.example', '--env-file-if-exists=.env', 'config.mjs',
    ], {cwd: root, env: {...env, ...extra}, encoding: 'utf8'});
    await run(root, launch);
  } finally { await rm(root, {recursive: true, force: true}); }
}
function verify(result, app, api) {
  assert.equal(result.status, 0, result.stderr);
  const config = JSON.parse(result.stdout);
  const url = `http://127.0.0.1:${app}`;
  assert.equal(config.appPort, Number(app));
  assert.equal(config.apiPort, Number(api));
  for (const key of ['appUrl', 'baseURL', 'devUrl']) assert.equal(config[key], url);
  for (const key of ['apiUrl', 'proxyTarget']) assert.equal(config[key], `http://127.0.0.1:${api}`);
  for (const key of ['allowedOrigins', 'csrfTrustedOrigins']) {
    assert.deepEqual(config[key], [url, `http://localhost:${app}`]);
  }
}
test('沒有本機環境檔時使用範例預設值並推算全部衍生網址', () => fixture(async (root, launch) => {
  const defaults = parseEnv(await readFile(join(root, '.env.example'), 'utf8'));
  verify(launch(), defaults.APP_PORT, defaults.API_PORT);
}));
test('本機環境檔可調整 APP_PORT 與 API_PORT', () => fixture(async (root, launch) => {
  await writeFile(join(root, '.env'), 'APP_PORT=19000\nAPI_PORT=19001\n');
  verify(launch(), '19000', '19001');
}));
test('Infrastructure 傳入的環境變數優先於本機環境檔', () => fixture(async (root, launch) => {
  await writeFile(join(root, '.env'), 'APP_PORT=19000\nAPI_PORT=19001\n');
  verify(launch({APP_PORT: '19100', API_PORT: '19101'}), '19100', '19101');
}));
test('只覆寫 APP_PORT 時保留 API_PORT 預設值', () => fixture(async (root, launch) => {
  const defaults = parseEnv(await readFile(join(root, '.env.example'), 'utf8'));
  verify(launch({APP_PORT: '19000'}), '19000', defaults.API_PORT);
}));
test('拒絕無效、空白、超出範圍或相同的埠號', () => fixture(async (_root, launch) => {
  for (const value of ['', 'abc', '0', '65536', '1.5']) {
    for (const key of ['APP_PORT', 'API_PORT']) assert.notEqual(launch({[key]: value}).status, 0);
  }
  assert.notEqual(launch({APP_PORT: '19000', API_PORT: '19000'}).status, 0);
}));
