import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, readFile, writeFile, mkdir, rm, symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve, join} from 'node:path';
import {execFileSync, spawnSync} from 'node:child_process';
import {scanLine, scanPrivate, publicIPv4} from '../consumer/scan-private.mjs';
import {initConsumer} from '../scripts/init-consumer.mjs';
import {syncConsumer} from '../scripts/sync-consumer.mjs';
import {verifyStandard} from '../consumer/check-standard.mjs';

async function fixture(run) {
  const root = await mkdtemp(join(tmpdir(), 'standard-guard-'));
  try { await run(root); } finally { await rm(root, {recursive:true, force:true}); }
}
const publicIP = [8, 8, 4, 4].join('.');
const email = ['person', ['mail', 'org'].join('.')].join('@');
const git = (root, ...args) => execFileSync('git', args, {cwd: root, encoding:'utf8', stdio:['ignore','pipe','pipe']}).trim();
function initGit(root) {
  git(root, 'init');
  git(root, '-c', 'user.name=測試', '-c', 'user.email=test@example.test', 'commit', '--allow-empty', '-m', '測試基準');
}

test('IPv4 命中與每個指定排除網段、無效位址', () => {
  assert.equal(publicIPv4(publicIP), true);
  assert.deepEqual(scanLine(publicIP), ['公開 IPv4']);
  for (const value of ['127.9.8.7','10.1.2.3','172.16.0.1','172.31.255.255','192.168.1.1','192.0.2.9','198.51.100.9','203.0.113.9','0.0.0.0','999.0.0.1']) assert.deepEqual(scanLine(value), [], value);
  for (const parts of [[172,15,0,1],[172,32,0,1]]) assert.equal(publicIPv4(parts.join('.')), true);
});
test('Email 排除、安全範例、允許清單採完整相符；私人清單忽略大小寫', () => {
  assert.deepEqual(scanLine(email), ['Email']);
  for (const domain of ['example.com', 'example.test', 'example.invalid', 'demo.test', 'demo.invalid', 'users.noreply.github.com']) assert.deepEqual(scanLine(`demo@${domain}`), []);
  assert.deepEqual(scanLine(`${email} ${publicIP}`, [email, publicIP]), []);
  assert.deepEqual(scanLine(email, [email.split('@')[1]]), ['Email']);
  assert.deepEqual(scanLine('PRIVATE-VALUE', [], ['private-value']), ['私人比對清單']);
  assert.deepEqual(scanLine('PRIVATE-VALUE', ['private-value'], ['private-value']), []);
});
test('staged、range、變更行、允許清單註解與輸出不含原文', async () => fixture(async root => {
  initGit(root);
  await writeFile(join(root,'data.txt'), `舊行 ${publicIP}\n安全\n`);
  git(root,'add','.'); git(root,'-c','user.name=測試','-c','user.email=test@example.test','commit','-m','舊資料');
  const base = git(root,'rev-parse','HEAD');
  await writeFile(join(root,'data.txt'), `舊行 ${publicIP}\n安全\n${email}\nPRIVATE-VALUE\n203.0.113.8\n`);
  git(root,'add','.');
  const output = [];
  assert.equal(scanPrivate({root, staged:true, denylist:'private-value', log:s=>output.push(s)}), 2);
  assert.match(output.join('\n'), /data.txt.*:3 Email/);
  assert.ok(!output.join('\n').includes(email));
  assert.ok(!output.join('\n').includes('PRIVATE-VALUE'));
  assert.ok(!output.join('\n').includes(publicIP));
  git(root,'-c','user.name=測試','-c','user.email=test@example.test','commit','-m','新增資料');
  const range = `${base}..HEAD`;
  assert.equal(scanPrivate({root,range,denylist:'private-value',log:()=>{}}),2);
  await writeFile(join(root,'.standard-allowlist'), `# 註解\n${email.toUpperCase()} # 帳號\nprivate-value\n`);
  assert.equal(scanPrivate({root,range,denylist:'private-value',log:()=>{}}),0);
  const cli = resolve('consumer/scan-private.mjs');
  const result = spawnSync(process.execPath,[cli,'--range',range],{cwd:root,encoding:'utf8',env:{...process.env,PRIVATE_DENYLIST:''}});
  assert.equal(result.status,0); assert.match(result.stdout,/未設定私人比對清單，只做一般規則/);
  assert.equal(spawnSync(process.execPath,[cli,'--staged'],{cwd:root}).status,0);
  assert.equal(spawnSync(process.execPath,[cli,'--range','--bad..HEAD'],{cwd:root}).status,2);
}));
test('新增分支可用空樹比對；檔名特殊字元不會成為原文輸出', async () => fixture(async root => {
  initGit(root);
  const empty = execFileSync('git',['hash-object','-w','-t','tree','--stdin'],{cwd:root,input:'',encoding:'utf8'}).trim();
  await writeFile(join(root,'含 空白.txt'),email);
  git(root,'add','.');git(root,'-c','user.name=測試','-c','user.email=test@example.test','commit','-m','新增');
  assert.equal(scanPrivate({root,range:`${empty}..HEAD`,log:()=>{}}),1);
}));
test('初始化完整、不覆寫、重跑相同、同步護欄防覆寫', async () => fixture(async root => {
  await writeFile(join(root,'README.md'),'既有說明');
  await writeFile(join(root,'AGENTS.md'),'既有入口');
  await writeFile(join(root,'.gitignore'),'既有忽略');
  const output=[];
  await initConsumer(root,'測試產品','CM',{log:s=>output.push(s)});
  const names=['AGENTS.md','CLAUDE.md','GEMINI.md','docs/known-issues.md','docs/progress.md','.standard-allowlist','.gitignore','.github/workflows/standard-guard.yml','scripts/scan-private.mjs'];
  const before=await Promise.all(names.map(f=>readFile(join(root,f),'utf8')));
  await initConsumer(root,'另一名稱','CM',{log:s=>output.push(s)});
  assert.deepEqual(await Promise.all(names.map(f=>readFile(join(root,f),'utf8'))),before);
  assert.equal(before[0],'既有入口'); assert.equal(before[6],'既有忽略');
  assert.equal(await readFile(join(root,'README.md'),'utf8'),'既有說明');
  assert.ok(output.some(s=>s.includes('已存在略過')));
  await verifyStandard(root,{latestDir:root,log:()=>{}});
  await writeFile(join(root,'.github/workflows/standard-guard.yml'),'修改');
  await assert.rejects(syncConsumer(root),/拒絕覆蓋/);
}));
test('空目錄入口連結與拒絕自身、越界、目標與祖先符號連結', async () => fixture(async root => {
  const target=join(root,'new','product');
  await initConsumer(target,'測試產品','CM',{log:()=>{}});
  assert.match(await readFile(join(target,'AGENTS.md'),'utf8'),/docs\/known-issues.md/);
  assert.match(await readFile(join(target,'.gitignore'),'utf8'),/\.env\n.local\//);
  await assert.rejects(initConsumer(resolve('.'),'測試','CM'),/不可與來源相同/);
  await assert.rejects(initConsumer(`${root}/../outside`,'測試','CM'),/越界/);
  await symlink(target,join(root,'link'));
  await assert.rejects(initConsumer(join(root,'link'),'測試','CM'),/符號連結/);
  await assert.rejects(initConsumer(join(root,'link','child'),'測試','CM'),/符號連結/);
}));
test('最新版本：落後提醒、strict 失敗、相同、較新、找不到與入口提醒', async () => fixture(async root => {
  const project=join(root,'product'), latest=join(root,'engineering-standard');
  await mkdir(project); await mkdir(latest);
  const lock=await syncConsumer(project);
  const report=async (version,strict=false) => {
    await writeFile(join(latest,'standard.json'),JSON.stringify({name:lock.name,version}));
    const output=[];
    await verifyStandard(project,{strict,log:s=>output.push(s)});
    return output.join('\n');
  };
  assert.match(await report('99.0.0'),/落後/);
  await assert.rejects(report('99.0.0',true),/嚴格模式/);
  assert.match(await report(lock.version),/已是最新/);
  assert.match(await report('0.0.1'),/目前版本較新/);
  const logs=[];
  await verifyStandard(project,{latestDir:join(root,'missing'),strict:true,log:s=>logs.push(s)});
  assert.match(logs.join('\n'),/無法取得最新版本（未比對）/);
  assert.match(logs.join('\n'),/缺少 docs\/known-issues.md/);
  assert.match(logs.join('\n'),/AGENTS.md 未連到/);
}));

test('workflow 的 YAML 結構、觸發、唯讀權限、範圍與安全下載', t => {
  const probe = spawnSync('ruby',['-ryaml','-rjson','-e', 'puts JSON.generate(YAML.load_file(ARGV[0]))',resolve('consumer/standard-guard.yml')],{encoding:'utf8'});
  if (probe.error?.code === 'ENOENT') { t.skip('未安裝 Ruby，無法以標準函式庫解析 YAML'); return; }
  assert.equal(probe.status,0,probe.stderr);
  const workflow=JSON.parse(probe.stdout);
  const triggers=workflow.on || workflow.true;
  assert.ok(Object.hasOwn(triggers,'pull_request'));
  assert.deepEqual(triggers.push.branches,['develop','main']);
  assert.deepEqual(workflow.permissions,{contents:'read'});
  const job=workflow.jobs.standard;
  assert.equal(job['runs-on'],'ubuntu-latest');
  const steps=job.steps;
  for (const step of steps.filter(s=>s.uses)) assert.match(step.uses,/@[a-f0-9]{40}$/);
  assert.equal(steps[0].with['fetch-depth'],0);
  assert.equal(steps[0].with['persist-credentials'],false);
  assert.ok(steps.some(s=>s.run==='node scripts/check-standard.mjs'));
  const download=steps.find(s=>s.env?.GITLEAKS_SHA256);
  assert.match(download.env.GITLEAKS_SHA256,/^[a-f0-9]{64}$/);
  assert.match(download.run,/sha256sum --check --status/);
  assert.ok(download.run.indexOf('sha256sum')<download.run.indexOf('tar -xzf'));
  assert.match(download.run,/> \/dev\/null 2>&1/);
  assert.match(download.run,/--log-opts="\$COMMITS"/);
  const range=steps.find(s=>s.id==='range');
  assert.match(range.run,/event\.pull_request\?\.base.sha \|\| event.before/);
  assert.match(range.run,/hash-object/);
  const privateStep=steps.at(-1);
  assert.equal(privateStep.env.PRIVATE_DENYLIST,'${{ secrets.PRIVATE_DENYLIST }}');
  assert.equal(privateStep.run,'node scripts/scan-private.mjs --range "$DIFF_RANGE"');
  for (const step of steps.filter(s=>s.run)) {
    const shell=spawnSync('bash',['-n'],{input:step.run,encoding:'utf8'});
    assert.equal(shell.status,0,shell.stderr);
  }
});

test('掃描 CLI 命中為 1、錯誤為 2；刪除行與未暫存內容不掃描', async () => fixture(async root => {
  initGit(root);
  await writeFile(join(root,'data.txt'),`${email}\n`);git(root,'add','.');
  const cli=resolve('consumer/scan-private.mjs');
  const result=spawnSync(process.execPath,[cli,'--staged'],{cwd:root,encoding:'utf8',env:{...process.env,PRIVATE_DENYLIST:''}});
  assert.equal(result.status,1); assert.ok(!result.stdout.includes(email));
  git(root,'-c','user.name=測試','-c','user.email=test@example.test','commit','-m','舊資料');
  await writeFile(join(root,'data.txt'),'安全\n');git(root,'add','.');
  await writeFile(join(root,'data.txt'),`${email}\n`);
  assert.equal(scanPrivate({root,staged:true,log:()=>{}}),0);
  assert.equal(spawnSync(process.execPath,[cli,'--range','missing..HEAD'],{cwd:root}).status,2);
}));
test('版本環境來源與 strict CLI，以及第二個慣用來源', async () => fixture(async root => {
  const project=join(root,'product'),latest=join(root,'agentcraft-engineering-standard');
  await mkdir(project);await mkdir(latest);
  const lock=await syncConsumer(project);
  await writeFile(join(latest,'standard.json'),JSON.stringify({name:lock.name,version:'99.0.0'}));
  const logs=[];await verifyStandard(project,{latestDir:'',log:s=>logs.push(s)});
  assert.match(logs.join('\n'),/落後/);
  const script=join(project,'scripts/check-standard.mjs');
  const result=spawnSync(process.execPath,[script,'--strict'],{cwd:project,encoding:'utf8',env:{...process.env,AGENTCRAFT_STANDARD_DIR:latest}});
  assert.equal(result.status,1);assert.match(result.stderr,/嚴格模式/);
  assert.equal(spawnSync(process.execPath,[script],{cwd:project,env:{...process.env,AGENTCRAFT_STANDARD_DIR:latest}}).status,0);
}));

test('個資掃描不把版本號、IP 位址與 Action 參照當成 Email', async () => {
  const {scanPrivate} = await import('../consumer/scan-private.mjs');
  const {mkdtempSync, writeFileSync} = await import('node:fs');
  const {tmpdir} = await import('node:os');
  const {join} = await import('node:path');
  const {execFileSync} = await import('node:child_process');
  const root = mkdtempSync(join(tmpdir(), 'scan-email-'));
  const run = args => execFileSync('git', args, {cwd: root});
  run(['init', '-q']); run(['config', 'user.email', 'dev@example.test']); run(['config', 'user.name', 'dev']);
  writeFileSync(join(root, 'a.txt'), 'x\n'); writeFileSync(join(root, '.standard-allowlist'), 'operator@test.com\n'); run(['add', '.']); run(['commit', '-qm', 'init']);
  const user = 'someone', host = ['mail', 'sample', 'org'].join('.');
  writeFileSync(join(root, 'a.txt'), ['x', 'uses: actions/checkout@v4', 'pkg@8.3.8001', 'db@127.0.0.1', 'tool@v1.67.4', '帳號 `operator@test.com` 已放行', `${user}@${host}`, ''].join('\n'));
  run(['add', '.']); run(['commit', '-qm', 'probe']);
  const lines = [];
  const found = scanPrivate({root, range: 'HEAD~1..HEAD', denylist: '', log: line => lines.push(line)});
  const hits = lines.filter(line => line.includes('Email'));
  assert.equal(hits.length, 1, lines.join('\n'));
  assert.ok(hits[0].includes(':7'));
  assert.ok(!lines.join('\n').includes(host));
  void found;
});

test('引號包住的 Email 仍以允許清單比對；規範快照檔案不掃描', async () => {
  const {mkdtempSync, writeFileSync, mkdirSync} = await import('node:fs');
  const {tmpdir} = await import('node:os');
  const {join} = await import('node:path');
  const {execFileSync} = await import('node:child_process');
  assert.deepEqual(scanLine(`x = 'operator@test.com\\n';`, ['operator@test.com']), []);
  assert.deepEqual(scanLine('x = "operator@test.com";', ['operator@test.com']), []);
  assert.deepEqual(scanLine(`x = '${['someone', ['mail', 'sample', 'org'].join('.')].join('@')}';`), ['Email']);
  const root = mkdtempSync(join(tmpdir(), 'scan-snapshot-'));
  const run = args => execFileSync('git', args, {cwd: root});
  run(['init', '-q']); run(['config', 'user.email', 'dev@example.test']); run(['config', 'user.name', 'dev']);
  const probe = ['someone', ['mail', 'sample', 'org'].join('.')].join('@');
  writeFileSync(join(root, 'engineering-standard.lock.json'), JSON.stringify({source: 'workspace-packages/engineering-standard', files: {'docs/engineering.md': 'x', '.standard-allowlist': 'x'}}));
  mkdirSync(join(root, 'workspace-packages/engineering-standard'), {recursive: true}); mkdirSync(join(root, 'docs'));
  writeFileSync(join(root, 'workspace-packages/engineering-standard/a.md'), `${probe}\n`);
  writeFileSync(join(root, 'docs/engineering.md'), `${probe}\n`);
  writeFileSync(join(root, 'own.md'), `${probe}\n`);
  run(['add', '.']);
  const lines = [];
  assert.equal(scanPrivate({root, staged: true, log: line => lines.push(line)}), 1, lines.join('\n'));
  assert.ok(lines.some(line => line.includes('"own.md"')));
});
