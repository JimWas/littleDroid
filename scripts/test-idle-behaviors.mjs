import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
import {
  CHICAGO_IL,
  IDLE_BEHAVIOR_IDS,
  IDLE_TIMING,
  OWNER_BIRTHDAY,
  classifyWeather,
  clockFromDate,
  considerIdleBehavior,
  holidayOutfit,
  idleDurationMs,
  idleTune,
  isBored,
  loadIdleWeather,
  openMeteoForecastUrl,
  parsePlant,
  plantProgress,
  readIdlePreview,
  seasonLook,
  waterPlant,
} from '../src/BB8IdleBehaviors.ts';

const awake = { sleeping: false, playdate: false, weather: null, preview: null };
const open = (now, hour, month = 6, day = 2) => ({ now, hour, month, day });
function state(now, lastIdleAt = null, lastIdleId = null) {
  return { startedAt: now - IDLE_TIMING.firstDelayMs - 1000, lastIdleAt, lastIdleId };
}
function rng(seed = 123) {
  return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2 ** 32; };
}

test('thirty-two idle behaviors are named, timed, and kept off the random adventure pool', async () => {
  assert.equal(IDLE_BEHAVIOR_IDS.length, 32);
  assert.equal(new Set(IDLE_BEHAVIOR_IDS).size, 32);
  for (const id of IDLE_BEHAVIOR_IDS) assert.ok(idleDurationMs(id) >= 10_000);
  assert.equal(idleDurationMs('reading'), null);
  const asModule = source => `data:text/javascript;base64,${Buffer.from(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText).toString('base64')}`;
  const catalog = asModule(await readFile(new URL('../src/BB8BuddyCatalog.ts', import.meta.url), 'utf8'));
  const rules = asModule((await readFile(new URL('../src/BB8PlaydateRules.ts', import.meta.url), 'utf8')).replace("'./BB8BuddyCatalog'", JSON.stringify(catalog)));
  const source = (await readFile(new URL('../src/BB8LittleActivities.ts', import.meta.url), 'utf8')).replace("'./BB8PlaydateRules'", JSON.stringify(rules));
  const { littleActivities, pickLittleActivity } = await import(asModule(source));
  const idle = littleActivities.filter(item => item.id.startsWith('idle-'));
  assert.equal(idle.length, 32);
  const random = rng();
  const context = { sleeping: false, fullyCharged: false, hasBuddies: false, hasDroidFriend: false, hasKeepsakes: false };
  for (let i = 0; i < 2000; i++) assert.ok(!pickLittleActivity(null, random, context).id.startsWith('idle-'));
});

test('fourteen more idle moments are named, previewable, and have tunes', async () => {
  const added = ['radio', 'bubblewrap', 'shadowpuppet', 'cloudwatch', 'somersault', 'snail', 'kite', 'juggle', 'bookbalance', 'robin', 'tiptoe', 'marble', 'snowglobe', 'tickle'];
  const scenes = await readFile(new URL('../src/BB8IdleScenes.tsx', import.meta.url), 'utf8');
  for (const name of added) {
    const id = `idle-${name}`;
    assert.ok(IDLE_BEHAVIOR_IDS.includes(id), id);
    assert.ok(idleDurationMs(id) >= 10_000, id);
    assert.equal(readIdlePreview(`?idle=${name}`)?.id, id);
    assert.ok((idleTune(id)?.length ?? 0) > 0, id);
    assert.ok(scenes.includes(`'${id}'`), `${id} has a scene`);
  }
});

test('idle moments are available to both BB-8 and BB-9E', async () => {
  const behaviors = await readFile(new URL('../src/BB8IdleBehaviors.ts', import.meta.url), 'utf8');
  const monitor = await readFile(new URL('../src/BB8Monitor.tsx', import.meta.url), 'utf8');
  assert.equal(behaviors.includes('bb8?: boolean'), false);
  assert.equal(monitor.includes("resident !== 'bb8'"), false);
});

test('idle behaviors stay spaced out and yield to sleep or a playdate', () => {
  assert.ok(IDLE_TIMING.gapMs >= 2 * 60_000);
  assert.ok(IDLE_TIMING.chance <= 0.6);
  const now = 1_000_000_000;
  const clock = open(now, 15);
  assert.equal(considerIdleBehavior({ ...awake, clock: open(now, 15), state: { startedAt: now, lastIdleAt: null, lastIdleId: null }, random: () => 0 }), null);
  assert.equal(considerIdleBehavior({ ...awake, clock, state: state(now, now - 1000, 'idle-dance'), random: () => 0 }), null);
  assert.equal(considerIdleBehavior({ ...awake, sleeping: true, clock, state: state(now), random: () => 0 }), null);
  assert.equal(considerIdleBehavior({ ...awake, playdate: true, clock, state: state(now), random: () => 0 }), null);
});

test('the sleepy cycle is much more likely at night, and the same behavior does not repeat immediately', () => {
  const now = 5_000_000_000;
  const count = (hour) => {
    const random = rng(99);
    let sleepy = 0;
    let offers = 0;
    for (let i = 0; i < 4000; i++) {
      const id = considerIdleBehavior({ ...awake, clock: open(now + i, hour), state: state(now + i), random });
      if (!id) continue;
      offers++;
      if (id === 'idle-sleepy') sleepy++;
    }
    return sleepy / offers;
  };
  const night = count(23);
  const day = count(14);
  assert.ok(night > day * 3, `night ${night} should dwarf day ${day}`);
  assert.ok(night > 0.12, `night sleepy rate ${night}`);
  assert.ok(day < 0.1, `day sleepy rate ${day}`);
  let previous = null;
  const random = rng(7);
  const schedule = state(now);
  for (let i = 0; i < 80; i++) {
    const clock = open(now + IDLE_TIMING.gapMs * (i + 1), 15);
    const id = considerIdleBehavior({ ...awake, clock, state: { ...schedule, lastIdleId: previous }, random });
    if (!id) continue;
    assert.notEqual(id, previous);
    previous = id;
  }
});

test('weather and holiday behaviors only join the mix when the sky or the calendar says so', () => {
  const now = 8_000_000_000;
  const seen = new Set();
  const random = rng(4);
  for (let i = 0; i < 3000; i++) seen.add(considerIdleBehavior({ ...awake, clock: open(now, 15, 11, 30), state: state(now), random }));
  assert.ok(!seen.has('idle-weather'));
  assert.ok(!seen.has('idle-holiday'));
  const rainy = new Set();
  const december = new Set();
  const weatherRandom = rng(5);
  const holidayRandom = rng(6);
  for (let i = 0; i < 2000; i++) {
    rainy.add(considerIdleBehavior({ ...awake, weather: 'umbrella', clock: open(now, 15, 11, 30), state: state(now), random: weatherRandom }));
    december.add(considerIdleBehavior({ ...awake, clock: open(now, 15, 12, 3), state: state(now), random: holidayRandom }));
  }
  assert.ok(rainy.has('idle-weather'));
  assert.ok(december.has('idle-holiday'));
});

test('holiday outfits follow the month, and the birthday placeholder wins that one day', () => {
  assert.equal(typeof OWNER_BIRTHDAY.month, 'number');
  assert.equal(typeof OWNER_BIRTHDAY.day, 'number');
  assert.equal(holidayOutfit(12, 25), 'santa');
  assert.equal(holidayOutfit(12, 1), 'santa');
  assert.equal(holidayOutfit(10, 31), 'pumpkin');
  assert.equal(holidayOutfit(11, 30), null);
  assert.equal(holidayOutfit(OWNER_BIRTHDAY.month, OWNER_BIRTHDAY.day), 'party');
  assert.equal(holidayOutfit(12, OWNER_BIRTHDAY.day, { month: 12, day: OWNER_BIRTHDAY.day }), 'party');
  assert.equal(holidayOutfit(10, 11, { month: 10, day: 10 }), 'pumpkin');
  const birthday = new Date(2026, OWNER_BIRTHDAY.month - 1, OWNER_BIRTHDAY.day, 21, 0, 0);
  assert.equal(clockFromDate(birthday).month, OWNER_BIRTHDAY.month);
});

test('weather classification and the Chicago fallback never ask the browser for a location', async () => {
  assert.equal(classifyWeather(61, 12, 1), 'umbrella');
  assert.equal(classifyWeather(95, 18, 0), 'umbrella');
  assert.equal(classifyWeather(71, -2, 0), 'scarf');
  assert.equal(classifyWeather(3, 3, 0), 'scarf');
  assert.equal(classifyWeather(0, 27, 0), 'sunglasses');
  assert.equal(classifyWeather(2, 18, 0), null);
  assert.equal(classifyWeather(3, 16, 0), null);
  const source = await readFile(new URL('../src/BB8IdleBehaviors.ts', import.meta.url), 'utf8');
  const scenes = await readFile(new URL('../src/BB8IdleScenes.tsx', import.meta.url), 'utf8');
  assert.equal(source.includes('geolocation'), false);
  assert.equal(scenes.includes('geolocation'), false);
  assert.match(openMeteoForecastUrl(CHICAGO_IL.latitude, CHICAGO_IL.longitude), /api\.open-meteo\.com/);
  const offline = await loadIdleWeather(async () => { throw new Error('offline'); });
  assert.equal(offline.offline, true);
  assert.equal(offline.look, null);
  assert.equal(offline.place, 'Chicago, IL');
  let forecast = '';
  const rainy = await loadIdleWeather(async (url) => {
    forecast = String(url);
    if (String(url).includes('geojs')) return { ok: false, json: async () => ({}) };
    if (String(url).includes('ipwho')) throw new Error('lookup down');
    return { ok: true, json: async () => ({ current: { temperature_2m: 11, weather_code: 63, precipitation: 0.4 } }) };
  });
  assert.match(forecast, /api\.open-meteo\.com/);
  assert.match(forecast, /latitude=41\.8781/);
  assert.equal(rainy.look, 'umbrella');
  assert.equal(rainy.offline, false);
  assert.equal(rainy.usedFallbackLocation, true);
  const located = await loadIdleWeather(async (url) => {
    if (String(url).includes('geojs')) return { ok: true, json: async () => ({ latitude: '51.5', longitude: '-0.12', city: 'London', region: 'England' }) };
    return { ok: true, json: async () => ({ current: { temperature_2m: 2, weather_code: 2, precipitation: 0 } }) };
  });
  assert.equal(located.place, 'London, England');
  assert.equal(located.look, 'scarf');
  assert.equal(located.usedFallbackLocation, false);
  const blank = await loadIdleWeather(async (url) => {
    if (String(url).includes('open-meteo')) return { ok: true, json: async () => ({ current: { temperature_2m: null, weather_code: '', precipitation: null } }) };
    return { ok: true, json: async () => ({ latitude: null, longitude: '', city: 'Nowhere' }) };
  });
  assert.equal(blank.offline, true);
  assert.equal(blank.look, null);
  assert.equal(blank.usedFallbackLocation, true);
});

test('dance, sneeze, and sleepy sounds are opt-in and the scenes respect reduced motion', async () => {
  assert.ok(idleTune('idle-dance')?.length >= 8);
  assert.ok(idleTune('idle-sneeze')?.some(note => note.delay > 5));
  const sleepyNotes = idleTune('idle-sleepy');
  assert.ok(sleepyNotes && sleepyNotes.length > 0);
  assert.ok(sleepyNotes.every(note => note.level <= 0.02));
  assert.equal(idleTune('idle-chase'), null);
  const monitor = await readFile(new URL('../src/BB8Monitor.tsx', import.meta.url), 'utf8');
  const tuneAt = monitor.indexOf('const notes = idleTune');
  const soundGate = monitor.slice(Math.max(0, tuneAt - 280), tuneAt);
  assert.match(soundGate, /!sound/);
  assert.match(monitor.slice(tuneAt, tuneAt + 700), /return \(\) => hush\(voices\)/);
  const css = await readFile(new URL('../src/BB8IdleScenes.css', import.meta.url), 'utf8');
  const reduced = css.slice(css.lastIndexOf('prefers-reduced-motion'));
  assert.match(reduced, /prefers-reduced-motion:\s*reduce/);
  for (const name of ['bb8-idle-shades', 'bb8-idle-scarf', 'bb8-idle-santa', 'bb8-idle-party', 'bb8-idle-umbrella']) assert.match(reduced, new RegExp(name));
  const preview = readIdlePreview('?idle=sneeze');
  assert.equal(preview?.id, 'idle-sneeze');
  assert.equal(readIdlePreview('?idle=holiday&outfit=santa')?.holiday, 'santa');
  assert.equal(readIdlePreview('?idle=daydream&dream=rey')?.dream, 'rey');
  assert.equal(readIdlePreview('?idle=chase&quarry=ball')?.quarry, 'ball');
  assert.equal(readIdlePreview('?idle=nope'), null);
  const now = 9_000_000_000;
  assert.equal(considerIdleBehavior({ ...awake, sleeping: true, clock: open(now, 3), state: { startedAt: now, lastIdleAt: now, lastIdleId: 'idle-dance' }, preview: 'idle-sneeze' }), 'idle-sneeze');
  assert.equal(considerIdleBehavior({ ...awake, playdate: true, clock: open(now, 3), state: state(now), preview: 'idle-dance' }), null);
  assert.equal(readIdlePreview('?idle=season&season=fireflies')?.season, 'fireflies');
  assert.equal(readIdlePreview('?idle=plant&plant=4')?.plant, 4);
  assert.equal(readIdlePreview('?idle=morning')?.id, 'idle-morning');
});

test('seasons follow the local date, and morning, night, and boredom stay in their windows', () => {
  assert.equal(seasonLook(4, 14), 'blossoms');
  assert.equal(seasonLook(7, 15), 'breeze');
  assert.equal(seasonLook(7, 22), 'fireflies');
  assert.equal(seasonLook(10, 11), 'leaves');
  assert.equal(seasonLook(12, 8), 'snow');
  assert.equal(seasonLook(1, 23), 'snow');
  const now = 9_000_000_000;
  const fresh = state(now);
  const quiet = { startedAt: now - IDLE_TIMING.boredAfterMs - 1000, lastIdleAt: null, lastIdleId: null };
  assert.equal(isBored(fresh, now), false);
  assert.equal(isBored(quiet, now), true);
  const seenDay = new Set();
  const seenNight = new Set();
  const seenMorning = new Set();
  const seenBored = new Set();
  const random = rng(11);
  for (let i = 0; i < 2500; i++) {
    seenDay.add(considerIdleBehavior({ ...awake, clock: open(now, 15, 7, 4), state: fresh, random }));
    seenNight.add(considerIdleBehavior({ ...awake, clock: open(now, 23, 7, 4), state: fresh, random }));
    seenMorning.add(considerIdleBehavior({ ...awake, clock: open(now, 8, 4, 4), state: fresh, random }));
    seenBored.add(considerIdleBehavior({ ...awake, clock: open(now + IDLE_TIMING.gapMs, 15, 7, 4), state: quiet, random }));
  }
  assert.ok(seenDay.has('idle-season'));
  assert.ok(!seenDay.has('idle-nightlight'));
  assert.ok(!seenDay.has('idle-morning'));
  assert.ok(!seenDay.has('idle-bored'));
  assert.ok(seenNight.has('idle-nightlight'));
  assert.ok(seenMorning.has('idle-morning'));
  assert.ok(!seenMorning.has('idle-nightlight'));
  assert.ok(seenBored.has('idle-bored'));
});

test('the plant grows across real days and remembers a drink', () => {
  const planted = 1_700_000_000_000;
  assert.equal(plantProgress({ plantedAt: planted, lastWateredAt: planted }, planted).stage, 0);
  assert.equal(plantProgress({ plantedAt: planted, lastWateredAt: planted }, planted + 86_400_000).stage, 1);
  assert.equal(plantProgress({ plantedAt: planted, lastWateredAt: planted }, planted + 3 * 86_400_000).stage, 2);
  assert.equal(plantProgress({ plantedAt: planted, lastWateredAt: planted }, planted + 6 * 86_400_000).stage, 3);
  assert.equal(plantProgress({ plantedAt: planted, lastWateredAt: planted }, planted + 10 * 86_400_000).stage, 4);
  assert.equal(plantProgress({ plantedAt: planted, lastWateredAt: planted }, planted + 2 * 86_400_000).thirsty, true);
  const watered = waterPlant({ plantedAt: planted, lastWateredAt: planted }, planted + 3 * 86_400_000);
  assert.equal(plantProgress(watered, planted + 3 * 86_400_000).thirsty, false);
  assert.equal(plantProgress(watered, planted + 3 * 86_400_000).stage, 2);
  assert.equal(parsePlant('nope', planted).plantedAt, planted);
  assert.equal(parsePlant('{"plantedAt":"yesterday","lastWateredAt":99}', planted).plantedAt, planted);
  assert.equal(readIdlePreview('?idle=sneeze')?.plant, null);
});
