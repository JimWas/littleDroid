import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  midiToFrequency,
  midiToNoteName,
  violinFingerLabel,
  violinLocation,
  violinLocations,
  violinNoteNames,
  violinRows,
  violinSpots,
  violinStrings,
} from '../src/ViolinNotes.ts';

test('the first-position map has four strings and all twenty finger spots', () => {
  assert.deepEqual(violinStrings.map(({ id }) => id), ['G', 'D', 'A', 'E']);
  assert.equal(violinSpots.length, 20);
  assert.equal(new Set(violinSpots.map((spot) => spot.id)).size, 20);
  assert.deepEqual(violinRows.map(({ string }) => string), ['E', 'A', 'D', 'G']);
  for (const row of violinRows) assert.equal(row.spots.length, 5);
  assert.deepEqual(violinStrings.map(({ openSpot }) => openSpot.note), ['G3', 'D4', 'A4', 'E5']);
});

test('the 20 stops are the correct D-major first-position notes', () => {
  const expected = {
    G: ['G3', 'A3', 'B3', 'C4', 'D4'],
    D: ['D4', 'E4', 'F♯4', 'G4', 'A4'],
    A: ['A4', 'B4', 'C♯5', 'D5', 'E5'],
    E: ['E5', 'F♯5', 'G♯5', 'A5', 'B5'],
  };
  for (const row of violinRows) assert.deepEqual(row.spots.map((spot) => spot.note), expected[row.string]);
});

test('the map covers 17 different pitches, with exactly three notes on two strings', () => {
  assert.equal(violinNoteNames.length, 17);
  assert.deepEqual(violinNoteNames, ['G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F♯4', 'G4', 'A4', 'B4', 'C♯5', 'D5', 'E5', 'F♯5', 'G♯5', 'A5', 'B5']);
  const counts = new Map();
  for (const spot of violinSpots) counts.set(spot.note, (counts.get(spot.note) ?? 0) + 1);
  assert.deepEqual([...counts].filter(([, count]) => count > 1).map(([note]) => note), ['D4', 'A4', 'E5']);
});

test('violin frequencies are tuned from A4 = 440 Hz and use the right octaves', () => {
  const a4 = violinSpots.find((spot) => spot.id === 'A-0');
  const g3 = violinSpots.find((spot) => spot.id === 'G-0');
  const b5 = violinSpots.find((spot) => spot.id === 'E-4');
  assert.ok(a4 && g3 && b5);
  assert.ok(Math.abs(a4.frequency - 440) < 1e-9);
  assert.ok(Math.abs(g3.frequency - 196) < 0.01);
  assert.ok(Math.abs(b5.frequency - 987.77) < 0.01);
  for (const spot of violinSpots) assert.ok(Math.abs(spot.frequency - midiToFrequency(spot.midi)) < 1e-9);
  assert.equal(midiToNoteName(69), 'A4');
  assert.equal(midiToNoteName(55), 'G3');
});

test('lesson wording names the finger and string, including duplicate homes for a pitch', () => {
  const d4 = violinSpots.find((spot) => spot.id === 'G-4');
  const openG = violinSpots.find((spot) => spot.id === 'G-0');
  assert.ok(d4 && openG);
  assert.equal(violinLocation(d4), 'the fourth finger on the G string');
  assert.equal(violinLocation(openG), 'the open G string');
  assert.equal(violinFingerLabel(0), 'open');
  assert.equal(violinFingerLabel(2), 'second finger');
  assert.deepEqual(violinLocations('A4'), ['the fourth finger on the D string', 'the open A string']);
});


test('the nursery links to the violin lesson query page', async () => {
  const monitor = await readFile(new URL('../src/BB8Monitor.tsx', import.meta.url), 'utf8');
  assert.match(monitor, /has\('violin-lesson'\)/);
  assert.match(monitor, /<ViolinLesson resident=\{resident\}\/>/);
  assert.match(monitor, /\?violin-lesson=1/);
});
