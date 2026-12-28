import {readFileSync, writeFileSync} from 'node:fs';
import {spawnSync, execSync} from 'node:child_process';
const [,, app, outDir, phase] = process.argv;
const sh = (c) => execSync(c, {cwd: app, encoding: 'utf8'});
const muts = [
  ['C1', "if (clash) return send(response, 409", "if (false) return send(response, 409"],
  ['C2', "!owner || !title || !isValidDate", "!owner || !isValidDate"],
  ['C3', "weeks > 12", "weeks > 99"],
  ['C4', "start_time < ? AND end_time > ?", "start_time < ? AND end_time >= ?"],
];
const file = app + '/server/index.js';
for (const [id, from, to] of muts) {
  if (sh('git status --porcelain').trim()) throw new Error('not clean before ' + id);
  const orig = readFileSync(file, 'utf8');
  if (orig.split(from).length !== 2) throw new Error('anchor ' + id);
  let out, diff;
  try {
    writeFileSync(file, orig.replace(from, to));
    diff = sh('git diff -U0 -- server/index.js');
    const r = spawnSync('npm test', {cwd: app, shell: true, encoding: 'utf8'});
    out = r.stdout + r.stderr + `\nexit code: ${r.status}\n`;
  } finally { sh('git checkout -- server/index.js'); }
  const st = sh('git status --porcelain').trim();
  writeFileSync(`${outDir}/${phase}-${id}.txt`, `# Làm hỏng ${id}\n${diff}\n$ npm test\n${out}\n$ git checkout -- server/index.js\n$ git status --porcelain\n${st || '(sạch)'}\n`);
  console.log(id, out.match(/^. (tests|pass|fail) \d+/gm).join(' '), '| red:', [...new Set(out.match(/^✖ C\d.*$/gm) || [])].join('; '), '| status:', st || 'clean');
}
