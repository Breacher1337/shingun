import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Post-mortem writer: plain markdown, written when a swarm ends
 * (solved/stopped/capped).
 */
/** Escape a value for a markdown table cell without dropping content:
 *  pipes would break the column layout, raw newlines would break the row. */
function cell(value) {
  return String(value ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

export function renderPostmortem({ swarm, challenge, events, workers, flags, deadStrategies = [] }) {
  const attempts = workers.map((w) => {
    const status = w.lastStatus ?? 'finished';
    const key = cell(w.keyFinding);
    return '| ' + [w.id, w.persona, w.steps ?? 0, (w.tokensIn ?? 0) + '/' + (w.tokensOut ?? 0), status, key].join(' | ') + ' |';
  }).join('\n');

  const timeline = events
    .filter((e) => ['swarm.update', 'flag.found', 'worker.spawn', 'worker.pruned', 'budget.capped', 'admission.blocked'].includes(e.type))
    .map((e) => '| ' + [e.t, e.type, e.worker ?? '-', cell(JSON.stringify(e.data))].join(' | ') + ' |')
    .join('\n');

  const flagRows = flags.map((f) =>
    '| ' + [f.workerId, f.flag, f.formatMatch, cell(f.reasoning)].join(' | ') + ' |'
  ).join('\n');

  const dead = deadStrategies.length
    ? deadStrategies.map((d) => '- ' + d).join('\n')
    : 'None recorded.';

  const lines = [
    '# Post-mortem: swarm ' + swarm.id,
    '',
    '- **Challenge**: ' + challenge.id + ' (' + (challenge.sourceType ?? '?') + ': ' + (challenge.sourceValue ?? '?') + ')',
    '- **Category**: ' + (challenge.category ?? 'unknown') + ' · **Flag format**: ' + (challenge.flagFormat ?? 'unknown') + ' (' + (challenge.flagFormatSource ?? 'unknown') + ')',
    '- **Status**: ' + swarm.status + (swarm.solvedBy ? ' · solved by ' + swarm.solvedBy : ''),
    '',
    '## Flags',
    '',
    '| Worker | Flag | Format match | Reasoning |',
    '| --- | --- | --- | --- |',
    flagRows || '| - | - | - | - |',
    '',
    '## Attempts',
    '',
    '| Worker | Persona | Steps | Tokens in/out | Status | Key finding |',
    '| --- | --- | --- | --- | --- | --- |',
    attempts || '| - | - | - | - | - | - |',
    '',
    '## Timeline',
    '',
    '| Time | Event | Worker | Data |',
    '| --- | --- | --- | --- |',
    timeline || '| - | - | - | - |',
    '',
    '## Dead ends',
    '',
    dead,
    '',
    '## Artifacts',
    '',
    '- Transcripts: transcripts/ · Diffs: diffs/ · Shared notes: notes.jsonl',
    ''
  ];
  return lines.join('\n');
}

export async function writePostmortem({ challengeDir, swarmId, content }) {
  const dir = path.join(challengeDir, 'postmortems');
  await fs.mkdir(dir, { recursive: true });
  const { nowIso } = await import('./util.mjs');
  const out = path.join(dir, nowIso().slice(0, 10) + '-' + swarmId + '.md');
  await fs.writeFile(out, content, 'utf8');
  return out;
}
