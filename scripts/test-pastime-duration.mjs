import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const asModule = source => `data:text/javascript;base64,${Buffer.from(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText).toString('base64')}`;
const idle = asModule(await readFile(new URL('../src/BB8IdleBehaviors.ts', import.meta.url), 'utf8'));
const source = (await readFile(new URL('../src/BB8PastimeDuration.ts', import.meta.url), 'utf8')).replace("'./BB8IdleBehaviors'", JSON.stringify(idle));
const { basePastimeDurationMs, isPlaydateMoment, pastimeDurationMs } = await import(asModule(source));

const fixed = () => 0;

test('ordinary activities last 50% longer', () => {
  assert.equal(pastimeDurationMs('bb8-antenna', false, fixed), 37500);
  assert.equal(pastimeDurationMs('bb9e-hello', false, () => 1), 52500);
  assert.equal(pastimeDurationMs('idle-somersault', false), 15000);
  assert.equal(pastimeDurationMs('goodbye', false), 13500);
  assert.equal(pastimeDurationMs('ambient-cozy', false), 67500);
  assert.equal(pastimeDurationMs('dream-projecting', true), 21000);
  assert.equal(pastimeDurationMs('camera', false), 27000);
});

test('playdate moments keep their current lengths', () => {
  assert.equal(isPlaydateMoment('playdate-mirror'), true);
  assert.equal(isPlaydateMoment('secret-handshake'), true);
  assert.equal(isPlaydateMoment('bb8-rocks'), false);
  assert.equal(pastimeDurationMs('playdate-mirror', false, fixed), 25000);
  assert.equal(pastimeDurationMs('playdate-still', false), 60000);
  assert.equal(pastimeDurationMs('playdate-nap', true), 60000);
  assert.equal(pastimeDurationMs('playdate-watch-swap', false), 36000);
  assert.equal(pastimeDurationMs('playdate-talent', false), 30000);
  assert.equal(pastimeDurationMs('secret-handshake', false, fixed), 25000);
  assert.equal(basePastimeDurationMs('playdate-quiet', false), pastimeDurationMs('playdate-quiet', false));
});
