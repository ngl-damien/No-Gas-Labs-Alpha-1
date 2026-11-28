import { readFile } from 'node:fs/promises';

const REQUIRED_SECTIONS = [
  'NGL delivery type',
  'Player or operator outcome',
  'Evidence and verification',
  'Remaining limitations'
];

function section(body, heading) {
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp('^##\\s+' + escaped + '\\s*\\n([\\s\\S]*?)(?=^##\\s+|\\s*$)', 'mi').exec(body);
  return match?.[1]?.trim() ?? '';
}

function substantive(value) {
  const text = value.replace(/<!--([\\s\\S]*?)-->/g, '').trim();
  if (text.length < 20) return false;
  return !/^(todo|tbd|describe here|not provided|n\\/?a|none yet)[.! ]*$/i.test(text);
}

export function evaluateDeliveryGate({ body = '', files = [] } = {}) {
  const failures = [];
  const normalized = files.map(file => typeof file === 'string' ? file : file.filename).filter(Boolean);
  const typeText = section(body, REQUIRED_SECTIONS[0]);
  const type = typeText.split(/[\\s\\r\\n]/)[0].replace(/[^A-Z]/g, '');
  const allowed = new Set(['GAMEPLAY', 'RELIABILITY', 'GOVERNANCE', 'CHECKPOINT', 'OTHER']);

  for (const heading of REQUIRED_SECTIONS) {
    if (!substantive(section(body, heading))) failures.push('PR body needs a substantive "' + heading + '" section.');
  }
  if (!allowed.has(type)) {
    failures.push('Choose exactly one NGL delivery type: GAMEPLAY, RELIABILITY, GOVERNANCE, CHECKPOINT, or OTHER.');
  }

  const hasTest = normalized.some(path => /^(test|tests)\\/.test(path) && /\\.(test|spec)\\.[cm]?[jt]sx?$/.test(path));
  const runtimeFiles = normalized.filter(path =>
    /^(game|src|scripts|android)\\//.test(path) &&
    /\\.(mjs|cjs|js|ts|tsx|jsx|java|kt|kts)$/.test(path) &&
    !/\\.test\\.|\\.spec\\./.test(path)
  );
  const hasGovernance = normalized.some(path =>
    /^(docs\\/(institution|operations)|\\.github\\/)/.test(path)
  );

  if (type === 'GAMEPLAY') {
    if (!normalized.some(path => /^game\\//.test(path) && /\\.(mjs|js|html|css)$/.test(path))) {
      failures.push('GAMEPLAY must change executable/player-facing game code under game/.');
    }
    if (!hasTest) failures.push('GAMEPLAY must include an automated regression or acceptance test.');
    if (!substantive(section(body, 'Player or operator outcome'))) {
      failures.push('GAMEPLAY must explain the concrete player-visible result, not merely implementation activity.');
    }
  } else if (type === 'RELIABILITY') {
    if (!runtimeFiles.length) failures.push('RELIABILITY must change executable source, not documentation alone.');
    if (!hasTest) failures.push('RELIABILITY must include an automated regression test.');
  } else if (type === 'GOVERNANCE') {
    if (!hasGovernance) failures.push('GOVERNANCE must change a canonical governance document or GitHub control under docs/institution, docs/operations, or .github/.');
  } else if (type === 'CHECKPOINT') {
    if (!normalized.length || normalized.some(path => !/^docs\\/operations\\//.test(path))) {
      failures.push('CHECKPOINT is reserved for docs/operations-only continuity records; it cannot be represented as gameplay.');
    }
  }

  return { ok: failures.length === 0, type, files: normalized, failures };
}

async function main() {
  let files;
  try { files = JSON.parse(process.env.NGL_CHANGED_FILES ?? '[]'); }
  catch { throw new Error('NGL_CHANGED_FILES must be a JSON array of changed paths.'); }
  const result = evaluateDeliveryGate({ body: process.env.NGL_PR_BODY ?? '', files });
  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) process.exitCode = 1;
}

if (process.argv[1] && new URL(import.meta.url).pathname === process.argv[1]) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
