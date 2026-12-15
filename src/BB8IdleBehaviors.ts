/**
 * Hands-off idle behaviors for the nursery.
 *
 * These are ordinary moments: they use the same pastime slot as every other
 * scene, so they never play on top of one. They are kept out of the random
 * adventure pool. This file decides when one may start.
 *
 * Tweak the pacing in IDLE_TIMING and the mix in IDLE_WEIGHTS.
 * Scene length for each behavior is IDLE_DURATIONS_MS.
 * The owner's birthday is OWNER_BIRTHDAY (placeholder until the real date is known).
 * Preview one behavior without clicking by opening `?idle=sneeze` (also
 * `sleepy`, `weather`, `dance`, `chase`, `holiday`, `daydream`, `selfcare`,
 * `season`, `nightlight`, `hiccups`, `sweep`, `bubbles`, `plant`, `doodle`,
 * `echo`, `morning`, `bored`).
 * Optional previews: `&outfit=santa|pumpkin|party`, `&look=umbrella|sunglasses|scarf`,
 * `&season=blossoms|breeze|fireflies|leaves|snow`, `&plant=0|1|2|3|4`.
 * New idle moments: `radio`, `bubblewrap`, `shadowpuppet`, `cloudwatch`,
 * `somersault`, `snail`, `kite`, `juggle`, `bookbalance`, `robin`, `tiptoe`,
 * `marble`, `snowglobe`, `tickle`.
 */

/** PLACEHOLDER birthday — replace with the owner's real month (1–12) and day. BB-8 wears a party hat on this local date. */
export const OWNER_BIRTHDAY = { month: 6, day: 21 } as const;

export const IDLE_TIMING = {
  /** Quiet time after the page opens before the first idle behavior may start. */
  firstDelayMs: 45_000,
  /** Minimum time between idle behaviors. Ordinary moments fill this gap. */
  gapMs: 5 * 60_000,
  /** Once the gap has passed, the chance the next free moment is an idle behavior. */
  chance: 0.32,
  /** Local hours [nightStart, 24) and [0, nightEnd) favor the sleepy cycle and the night light. */
  nightStartHour: 21,
  nightEndHour: 6,
  /** Local hours [morningStart, morningEnd) are his oil-and-stretch morning. */
  morningStartHour: 6,
  morningEndHour: 10,
  /** After this long with no idle behavior, a bored twirl becomes likely. */
  boredAfterMs: 9 * 60_000,
  /** How often to ask the weather again. A failure just waits until the next try. */
  weatherRefreshMs: 30 * 60_000,
} as const;

export const IDLE_WEIGHTS = {
  sleepyDay: 1,
  sleepyNight: 8,
  dance: 2,
  sneeze: 2,
  chase: 2,
  daydream: 2,
  selfcare: 2,
  weather: 5,
  holiday: 6,
  season: 3,
  nightlight: 6,
  hiccups: 2,
  sweep: 2,
  bubbles: 2,
  plant: 2,
  doodle: 2,
  echo: 2,
  morning: 7,
  bored: 9,
  radio: 1,
  bubblewrap: 1,
  shadowpuppet: 1,
  cloudwatch: 1,
  somersault: 1,
  snail: 1,
  kite: 1,
  juggle: 1,
  bookbalance: 1,
  robin: 1,
  tiptoe: 1,
  marble: 1,
  snowglobe: 1,
  tickle: 1,
} as const;

export const IDLE_BEHAVIOR_IDS = [
  'idle-sleepy',
  'idle-weather',
  'idle-dance',
  'idle-sneeze',
  'idle-chase',
  'idle-holiday',
  'idle-daydream',
  'idle-selfcare',
  'idle-season',
  'idle-nightlight',
  'idle-hiccups',
  'idle-sweep',
  'idle-bubbles',
  'idle-plant',
  'idle-doodle',
  'idle-echo',
  'idle-morning',
  'idle-bored',
  'idle-radio',
  'idle-bubblewrap',
  'idle-shadowpuppet',
  'idle-cloudwatch',
  'idle-somersault',
  'idle-snail',
  'idle-kite',
  'idle-juggle',
  'idle-bookbalance',
  'idle-robin',
  'idle-tiptoe',
  'idle-marble',
  'idle-snowglobe',
  'idle-tickle',
] as const;

export type IdleBehaviorId = typeof IDLE_BEHAVIOR_IDS[number];

export const IDLE_DURATIONS_MS: Record<IdleBehaviorId, number> = {
  'idle-sleepy': 32_000,
  'idle-weather': 22_000,
  'idle-dance': 18_000,
  'idle-sneeze': 14_000,
  'idle-chase': 24_000,
  'idle-holiday': 20_000,
  'idle-daydream': 18_000,
  'idle-selfcare': 26_000,
  'idle-season': 22_000,
  'idle-nightlight': 24_000,
  'idle-hiccups': 14_000,
  'idle-sweep': 22_000,
  'idle-bubbles': 20_000,
  'idle-plant': 18_000,
  'idle-doodle': 22_000,
  'idle-echo': 16_000,
  'idle-morning': 24_000,
  'idle-bored': 16_000,
  'idle-radio': 12_000,
  'idle-bubblewrap': 14_000,
  'idle-shadowpuppet': 12_000,
  'idle-cloudwatch': 16_000,
  'idle-somersault': 10_000,
  'idle-snail': 18_000,
  'idle-kite': 16_000,
  'idle-juggle': 12_000,
  'idle-bookbalance': 12_000,
  'idle-robin': 16_000,
  'idle-tiptoe': 12_000,
  'idle-marble': 14_000,
  'idle-snowglobe': 16_000,
  'idle-tickle': 10_000,
};

export type WeatherLook = 'umbrella' | 'sunglasses' | 'scarf';
export type HolidayOutfit = 'santa' | 'pumpkin' | 'party';

export type IdleClock = { now: number; hour: number; month: number; day: number };
export type IdleScheduleState = { startedAt: number; lastIdleAt: number | null; lastIdleId: IdleBehaviorId | null };

export type WeatherSnapshot = {
  look: WeatherLook | null;
  temperatureC: number | null;
  code: number | null;
  precipitation: number | null;
  place: string;
  offline: boolean;
  usedFallbackLocation: boolean;
};

/** Used only when an IP lookup cannot find a rough location. No browser location prompt. */
export const CHICAGO_IL = { latitude: 41.8781, longitude: -87.6298, label: 'Chicago, IL' } as const;

const IDLE_ALIASES: Record<string, IdleBehaviorId> = {
  sleepy: 'idle-sleepy',
  weather: 'idle-weather',
  dance: 'idle-dance',
  sneeze: 'idle-sneeze',
  chase: 'idle-chase',
  holiday: 'idle-holiday',
  daydream: 'idle-daydream',
  selfcare: 'idle-selfcare',
  season: 'idle-season',
  nightlight: 'idle-nightlight',
  hiccups: 'idle-hiccups',
  sweep: 'idle-sweep',
  bubbles: 'idle-bubbles',
  plant: 'idle-plant',
  doodle: 'idle-doodle',
  echo: 'idle-echo',
  morning: 'idle-morning',
  bored: 'idle-bored',
  'idle-sleepy': 'idle-sleepy',
  'idle-weather': 'idle-weather',
  'idle-dance': 'idle-dance',
  'idle-sneeze': 'idle-sneeze',
  'idle-chase': 'idle-chase',
  'idle-holiday': 'idle-holiday',
  'idle-daydream': 'idle-daydream',
  'idle-selfcare': 'idle-selfcare',
  'idle-season': 'idle-season',
  'idle-nightlight': 'idle-nightlight',
  'idle-hiccups': 'idle-hiccups',
  'idle-sweep': 'idle-sweep',
  'idle-bubbles': 'idle-bubbles',
  'idle-plant': 'idle-plant',
  'idle-doodle': 'idle-doodle',
  'idle-echo': 'idle-echo',
  'idle-morning': 'idle-morning',
  'idle-bored': 'idle-bored',
  radio: 'idle-radio',
  bubblewrap: 'idle-bubblewrap',
  shadowpuppet: 'idle-shadowpuppet',
  cloudwatch: 'idle-cloudwatch',
  somersault: 'idle-somersault',
  snail: 'idle-snail',
  kite: 'idle-kite',
  juggle: 'idle-juggle',
  bookbalance: 'idle-bookbalance',
  robin: 'idle-robin',
  tiptoe: 'idle-tiptoe',
  marble: 'idle-marble',
  snowglobe: 'idle-snowglobe',
  tickle: 'idle-tickle',
  'idle-radio': 'idle-radio',
  'idle-bubblewrap': 'idle-bubblewrap',
  'idle-shadowpuppet': 'idle-shadowpuppet',
  'idle-cloudwatch': 'idle-cloudwatch',
  'idle-somersault': 'idle-somersault',
  'idle-snail': 'idle-snail',
  'idle-kite': 'idle-kite',
  'idle-juggle': 'idle-juggle',
  'idle-bookbalance': 'idle-bookbalance',
  'idle-robin': 'idle-robin',
  'idle-tiptoe': 'idle-tiptoe',
  'idle-marble': 'idle-marble',
  'idle-snowglobe': 'idle-snowglobe',
  'idle-tickle': 'idle-tickle',
};

export type SeasonLook = 'blossoms' | 'breeze' | 'fireflies' | 'leaves' | 'snow';
export type PlantStage = 0 | 1 | 2 | 3 | 4;

export type IdlePreview = {
  id: IdleBehaviorId;
  holiday: HolidayOutfit | null;
  weather: WeatherLook | null;
  dream: 'stars' | 'rey' | 'oil' | null;
  quarry: 'butterfly' | 'ball' | null;
  season: SeasonLook | null;
  plant: PlantStage | null;
};

export function readIdlePreview(search: string): IdlePreview | null {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const id = IDLE_ALIASES[params.get('idle') ?? ''];
  if (!id) return null;
  const outfit = params.get('outfit');
  const look = params.get('look');
  const dream = params.get('dream');
  const quarry = params.get('quarry');
  const season = params.get('season');
  const plantRaw = params.get('plant');
  const plant = plantRaw === null || plantRaw.trim() === '' ? null : Number(plantRaw);
  return {
    id,
    holiday: outfit === 'santa' || outfit === 'pumpkin' || outfit === 'party' ? outfit : null,
    weather: look === 'umbrella' || look === 'sunglasses' || look === 'scarf' ? look : null,
    dream: dream === 'stars' || dream === 'rey' || dream === 'oil' ? dream : null,
    quarry: quarry === 'butterfly' || quarry === 'ball' ? quarry : null,
    season: season === 'blossoms' || season === 'breeze' || season === 'fireflies' || season === 'leaves' || season === 'snow' ? season : null,
    plant: plant === 0 || plant === 1 || plant === 2 || plant === 3 || plant === 4 ? plant : null,
  };
}

export function clockFromDate(date: Date): IdleClock {
  return { now: date.getTime(), hour: date.getHours(), month: date.getMonth() + 1, day: date.getDate() };
}

export function isNightHour(hour: number, timing = IDLE_TIMING): boolean {
  return hour >= timing.nightStartHour || hour < timing.nightEndHour;
}

export function isMorningHour(hour: number, timing = IDLE_TIMING): boolean {
  return hour >= timing.morningStartHour && hour < timing.morningEndHour;
}

/** Spring blossoms, summer fireflies after dark, autumn leaves, winter snow. */
export function seasonLook(month: number, hour: number): SeasonLook {
  if (month >= 3 && month <= 5) return 'blossoms';
  if (month >= 6 && month <= 8) return isNightHour(hour) ? 'fireflies' : 'breeze';
  if (month >= 9 && month <= 11) return 'leaves';
  return 'snow';
}

export function isBored(state: IdleScheduleState, now: number, timing = IDLE_TIMING): boolean {
  const since = state.lastIdleAt === null ? now - state.startedAt : now - state.lastIdleAt;
  return since >= timing.boredAfterMs;
}

export const PLANT_STORAGE_KEY = 'bb8-idle-plant';
export const PLANT_DAY_MS = 86_400_000;
export type PlantBuddy = { plantedAt: number; lastWateredAt: number };

export function parsePlant(raw: string | null, now: number): PlantBuddy {
  try {
    const data = raw ? JSON.parse(raw) as { plantedAt?: unknown; lastWateredAt?: unknown } : null;
    const plantedAt = typeof data?.plantedAt === 'number' && data.plantedAt > 0 && data.plantedAt <= now + 60_000 ? data.plantedAt : now;
    const lastWateredAt = typeof data?.lastWateredAt === 'number' && data.lastWateredAt >= plantedAt - 60_000 && data.lastWateredAt <= now + 60_000 ? data.lastWateredAt : plantedAt;
    return { plantedAt, lastWateredAt };
  } catch {
    return { plantedAt: now, lastWateredAt: now };
  }
}

export function plantProgress(plant: PlantBuddy, now: number): { stage: PlantStage; thirsty: boolean; days: number } {
  const days = Math.max(0, Math.floor((now - plant.plantedAt) / PLANT_DAY_MS));
  const stage: PlantStage = days >= 10 ? 4 : days >= 6 ? 3 : days >= 3 ? 2 : days >= 1 ? 1 : 0;
  return { stage, thirsty: now - plant.lastWateredAt >= 2 * PLANT_DAY_MS, days };
}

export function waterPlant(plant: PlantBuddy, now: number): PlantBuddy {
  return { ...plant, lastWateredAt: now };
}

export function holidayOutfit(month: number, day: number, birthday: { month: number; day: number } = OWNER_BIRTHDAY): HolidayOutfit | null {
  if (month === birthday.month && day === birthday.day) return 'party';
  if (month === 12) return 'santa';
  if (month === 10) return 'pumpkin';
  return null;
}

export function holidayOutfitFor(date: Date, birthday: { month: number; day: number } = OWNER_BIRTHDAY): HolidayOutfit | null {
  return holidayOutfit(date.getMonth() + 1, date.getDate(), birthday);
}

export function idleDurationMs(id: string): number | null {
  return Object.prototype.hasOwnProperty.call(IDLE_DURATIONS_MS, id) ? IDLE_DURATIONS_MS[id as IdleBehaviorId] : null;
}

/** WMO weather codes plus temperature. Mild weather returns null so he keeps his usual look. */
export function classifyWeather(code: number, temperatureC: number, precipitation = 0): WeatherLook | null {
  const snow = (code >= 71 && code <= 77) || code === 85 || code === 86;
  const rain = precipitation >= 0.2 || (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95;
  if (snow) return 'scarf';
  if (rain) return 'umbrella';
  if (temperatureC <= 4) return 'scarf';
  const clear = code === 0 || code === 1 || code === 2;
  if (clear && temperatureC >= 24) return 'sunglasses';
  if (code === 0 && temperatureC >= 20) return 'sunglasses';
  return null;
}

export function openMeteoForecastUrl(latitude: number, longitude: number): string {
  const params = new URLSearchParams({
    latitude: latitude.toFixed(4),
    longitude: longitude.toFixed(4),
    current: 'temperature_2m,weather_code,precipitation',
    timezone: 'auto',
  });
  return `https://api.open-meteo.com/v1/forecast?${params}`;
}

export type FetchLike = (input: string, init?: { signal?: AbortSignal }) => Promise<{ ok: boolean; json: () => Promise<unknown> }>;

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' ? value as Record<string, unknown> : null;
}

function readFinite(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

async function readApproximatePlace(fetchImpl: FetchLike): Promise<{ latitude: number; longitude: number; label: string; fallback: boolean }> {
  const sources = ['https://get.geojs.io/v1/ip/geo.json', 'https://ipwho.is/'];
  for (const url of sources) {
    try {
      const response = await fetchImpl(url, { signal: AbortSignal.timeout(5000) });
      if (!response.ok) continue;
      const data = asRecord(await response.json());
      if (!data || data.success === false) continue;
      const latitude = readFinite(data.latitude);
      const longitude = readFinite(data.longitude);
      if (latitude === null || longitude === null) continue;
      if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) continue;
      const city = typeof data.city === 'string' ? data.city : '';
      const region = typeof data.region === 'string' ? data.region : '';
      const label = [city, region].filter(Boolean).join(', ') || 'nearby';
      return { latitude, longitude, label, fallback: false };
    } catch { /* Try the next lookup, then the Chicago fallback. */ }
  }
  return { ...CHICAGO_IL, fallback: true };
}

const offlineWeather = (place: string = CHICAGO_IL.label, usedFallbackLocation = true): WeatherSnapshot => ({
  look: null, temperatureC: null, code: null, precipitation: null, place, offline: true, usedFallbackLocation,
});

export async function loadIdleWeather(fetchImpl?: FetchLike): Promise<WeatherSnapshot> {
  const request: FetchLike = fetchImpl ?? (async (url, init) => {
    const response = await fetch(url, init);
    return { ok: response.ok, json: () => response.json() };
  });
  let place: { latitude: number; longitude: number; label: string; fallback: boolean } = { ...CHICAGO_IL, fallback: true };
  try {
    place = await readApproximatePlace(request);
    const response = await request(openMeteoForecastUrl(place.latitude, place.longitude), { signal: AbortSignal.timeout(6000) });
    if (!response.ok) return offlineWeather(place.label, place.fallback);
    const body = asRecord(await response.json());
    const current = asRecord(body?.current);
    const temperatureC = readFinite(current?.temperature_2m);
    const code = readFinite(current?.weather_code);
    const precipitation = readFinite(current?.precipitation) ?? 0;
    if (temperatureC === null || code === null) return offlineWeather(place.label, place.fallback);
    return {
      look: classifyWeather(code, temperatureC, Number.isFinite(precipitation) ? precipitation : 0),
      temperatureC,
      code,
      precipitation: Number.isFinite(precipitation) ? precipitation : 0,
      place: place.label,
      offline: false,
      usedFallbackLocation: place.fallback,
    };
  } catch {
    return offlineWeather(place.label, place.fallback);
  }
}

function weightedPick<T>(items: { id: T; weight: number }[], random: () => number): T {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  let roll = random() * total;
  for (const item of items) {
    roll -= item.weight;
    if (roll < 0) return item.id;
  }
  return items[items.length - 1].id;
}

export function considerIdleBehavior(options: {
  clock: IdleClock;
  state: IdleScheduleState;
  weather: WeatherLook | null;
  random?: () => number;
  sleeping?: boolean;
  playdate?: boolean;
  preview?: IdleBehaviorId | null;
}): IdleBehaviorId | null {
  const { clock, state, weather, sleeping = false, playdate = false, preview = null } = options;
  const random = options.random ?? Math.random;
  if (playdate) return null;
  if (preview && (IDLE_BEHAVIOR_IDS as readonly string[]).includes(preview)) return preview;
  if (sleeping) return null;
  if (clock.now < state.startedAt + IDLE_TIMING.firstDelayMs) return null;
  if (state.lastIdleAt !== null && clock.now - state.lastIdleAt < IDLE_TIMING.gapMs) return null;
  if (random() >= IDLE_TIMING.chance) return null;
  const holiday = holidayOutfit(clock.month, clock.day);
  const weighted: { id: IdleBehaviorId; weight: number }[] = [
    { id: 'idle-sleepy', weight: isNightHour(clock.hour) ? IDLE_WEIGHTS.sleepyNight : IDLE_WEIGHTS.sleepyDay },
    { id: 'idle-dance', weight: IDLE_WEIGHTS.dance },
    { id: 'idle-sneeze', weight: IDLE_WEIGHTS.sneeze },
    { id: 'idle-chase', weight: IDLE_WEIGHTS.chase },
    { id: 'idle-daydream', weight: IDLE_WEIGHTS.daydream },
    { id: 'idle-selfcare', weight: IDLE_WEIGHTS.selfcare },
    { id: 'idle-season', weight: IDLE_WEIGHTS.season },
    { id: 'idle-hiccups', weight: IDLE_WEIGHTS.hiccups },
    { id: 'idle-sweep', weight: IDLE_WEIGHTS.sweep },
    { id: 'idle-bubbles', weight: IDLE_WEIGHTS.bubbles },
    { id: 'idle-plant', weight: IDLE_WEIGHTS.plant },
    { id: 'idle-doodle', weight: IDLE_WEIGHTS.doodle },
    { id: 'idle-echo', weight: IDLE_WEIGHTS.echo },
    { id: 'idle-radio', weight: IDLE_WEIGHTS.radio },
    { id: 'idle-bubblewrap', weight: IDLE_WEIGHTS.bubblewrap },
    { id: 'idle-shadowpuppet', weight: IDLE_WEIGHTS.shadowpuppet },
    { id: 'idle-cloudwatch', weight: IDLE_WEIGHTS.cloudwatch },
    { id: 'idle-somersault', weight: IDLE_WEIGHTS.somersault },
    { id: 'idle-snail', weight: IDLE_WEIGHTS.snail },
    { id: 'idle-kite', weight: IDLE_WEIGHTS.kite },
    { id: 'idle-juggle', weight: IDLE_WEIGHTS.juggle },
    { id: 'idle-bookbalance', weight: IDLE_WEIGHTS.bookbalance },
    { id: 'idle-robin', weight: IDLE_WEIGHTS.robin },
    { id: 'idle-tiptoe', weight: IDLE_WEIGHTS.tiptoe },
    { id: 'idle-marble', weight: IDLE_WEIGHTS.marble },
    { id: 'idle-snowglobe', weight: IDLE_WEIGHTS.snowglobe },
    { id: 'idle-tickle', weight: IDLE_WEIGHTS.tickle },
  ];
  if (isNightHour(clock.hour)) weighted.push({ id: 'idle-nightlight', weight: IDLE_WEIGHTS.nightlight });
  if (isMorningHour(clock.hour)) weighted.push({ id: 'idle-morning', weight: IDLE_WEIGHTS.morning });
  if (isBored(state, clock.now)) weighted.push({ id: 'idle-bored', weight: IDLE_WEIGHTS.bored });
  if (weather) weighted.push({ id: 'idle-weather', weight: IDLE_WEIGHTS.weather });
  if (holiday) weighted.push({ id: 'idle-holiday', weight: IDLE_WEIGHTS.holiday });
  const choices = weighted.filter(item => item.id !== state.lastIdleId);
  return weightedPick(choices.length ? choices : weighted, random);
}

export function weatherLookPhrase(look: WeatherLook): string {
  if (look === 'umbrella') return 'Rainy weather. He brought a little umbrella.';
  if (look === 'sunglasses') return 'Sunny and warm. The tiny sunglasses are on.';
  return 'Cold enough for a little scarf.';
}

export function idleMomentCopy(id: string, scene: { look: WeatherLook | null; holiday: HolidayOutfit | null; season?: SeasonLook | null }): { title: string; detail: string } | null {
  if (id === 'idle-weather') {
    if (scene.look === 'umbrella') return { title: 'Rainy-day umbrella', detail: 'Real rain outside. He brought a little umbrella and is keeping his panels dry.' };
    if (scene.look === 'sunglasses') return { title: 'Sunny-day sunglasses', detail: 'It is bright and warm out there. Tiny sunglasses, maximum cool.' };
    if (scene.look === 'scarf') return { title: 'A scarf for cold weather', detail: 'It is cold outside, maybe even snowy. A little scarf keeps his circuits cozy.' };
    return { title: 'Checking the sky', detail: 'He looked for the weather. The report is quiet right now, so he stays in his usual cozy orange.' };
  }
  if (id === 'idle-holiday') {
    if (scene.holiday === 'santa') return { title: 'December Santa hat', detail: 'A soft Santa hat for December. He is on the nice list, obviously.' };
    if (scene.holiday === 'pumpkin') return { title: 'October pumpkin glow', detail: 'October gets a little jack-o’-lantern and a tiny orange bow. Spooky only in the gentlest way.' };
    if (scene.holiday === 'party') return { title: 'A birthday party hat', detail: 'It is a very important birthday. The party hat is on, and the celebration is small and sweet.' };
  }
  if (id === 'idle-season') {
    if (scene.season === 'leaves') return { title: 'Autumn at the window', detail: 'Leaves drift past the porthole. He follows the reddest one all the way down.' };
    if (scene.season === 'snow') return { title: 'Winter at the window', detail: 'Soft snow crosses the stars. He watches every flake like a tiny visitor.' };
    if (scene.season === 'fireflies') return { title: 'Summer night lights', detail: 'Fireflies blink beyond the glass. His lens blinks back, very politely.' };
    if (scene.season === 'breeze') return { title: 'A warm summer breeze', detail: 'The afternoon is bright and lazy. A few warm motes drift by the porthole.' };
    return { title: 'Spring at the window', detail: 'Blossoms and a little rain. He saves the prettiest petal with his eyes.' };
  }
  return null;
}

export type IdleNote = { frequency: number; delay: number; duration: number; waveform?: 'sine' | 'triangle'; level?: number };

/** Short tunes for behaviors that make sound. Callers must skip these when droid sound is muted. */
export function idleTune(id: string): IdleNote[] | null {
  if (id === 'idle-dance') {
    const motif = [392, 440, 494, 440, 523.25, 494, 440, 392, 349.23, 392];
    return motif.map((frequency, index) => ({ frequency, delay: 0.45 + index * 0.28, duration: 0.24, waveform: 'triangle', level: 0.02 }));
  }
  if (id === 'idle-sneeze') {
    return [
      { frequency: 480, delay: 6.1, duration: 0.2, waveform: 'sine', level: 0.012 },
      { frequency: 190, delay: 6.95, duration: 0.24, waveform: 'triangle', level: 0.028 },
      { frequency: 720, delay: 7.05, duration: 0.1, waveform: 'sine', level: 0.014 },
    ];
  }
  if (id === 'idle-sleepy') {
    return [13.4, 16.1, 18.6].map(delay => ({ frequency: 860, delay, duration: 0.18, waveform: 'sine' as const, level: 0.01 }));
  }
  if (id === 'idle-hiccups') {
    return [1.6, 3.8, 6.2].map(delay => ({ frequency: 540, delay, duration: 0.08, waveform: 'sine' as const, level: 0.016 }));
  }
  if (id === 'idle-echo') {
    return [
      { frequency: 520, delay: 0.5, duration: 0.16, waveform: 'sine', level: 0.02 },
      { frequency: 520, delay: 1.25, duration: 0.28, waveform: 'sine', level: 0.007 },
      { frequency: 640, delay: 3.1, duration: 0.18, waveform: 'triangle', level: 0.03 },
      { frequency: 640, delay: 4.0, duration: 0.32, waveform: 'sine', level: 0.012 },
    ];
  }
  if (id === 'idle-morning') {
    return [{ frequency: 392, delay: 14, duration: 0.22, waveform: 'sine', level: 0.014 }];
  }
  if (id === 'idle-bubbles') {
    return [{ frequency: 880, delay: 12.5, duration: 0.08, waveform: 'sine', level: 0.01 }];
  }
  if (id === 'idle-radio') {
    return [
      { frequency: 523, delay: 0.9, duration: 0.22, waveform: 'triangle', level: 0.018 },
      { frequency: 659, delay: 1.2, duration: 0.22, waveform: 'triangle', level: 0.018 },
      { frequency: 784, delay: 1.52, duration: 0.3, waveform: 'triangle', level: 0.018 },
      { frequency: 392, delay: 6.4, duration: 0.26, waveform: 'sine', level: 0.014 },
      { frequency: 523, delay: 6.8, duration: 0.34, waveform: 'sine', level: 0.014 },
    ];
  }
  if (id === 'idle-bubblewrap') {
    return Array.from({ length: 10 }, (_, index) => ({
      frequency: 330 + ((index * 3) % 7) * 42,
      delay: 1.3 + index * 0.28,
      duration: 0.07,
      waveform: 'sine' as const,
      level: 0.013,
    }));
  }
  if (id === 'idle-shadowpuppet') {
    return [
      { frequency: 440, delay: 2.0, duration: 0.2, waveform: 'sine', level: 0.013 },
      { frequency: 587, delay: 5.1, duration: 0.26, waveform: 'triangle', level: 0.014 },
    ];
  }
  if (id === 'idle-cloudwatch') {
    return [
      { frequency: 659, delay: 3.0, duration: 0.4, waveform: 'sine', level: 0.01 },
      { frequency: 523, delay: 9.2, duration: 0.4, waveform: 'sine', level: 0.01 },
    ];
  }
  if (id === 'idle-somersault') {
    return [
      { frequency: 392, delay: 1.0, duration: 0.18, waveform: 'sine', level: 0.014 },
      { frequency: 523, delay: 1.4, duration: 0.2, waveform: 'sine', level: 0.014 },
      { frequency: 659, delay: 1.9, duration: 0.22, waveform: 'triangle', level: 0.014 },
      { frequency: 784, delay: 4.2, duration: 0.26, waveform: 'triangle', level: 0.016 },
    ];
  }
  if (id === 'idle-snail') {
    return [
      { frequency: 330, delay: 2.5, duration: 0.3, waveform: 'sine', level: 0.012 },
      { frequency: 392, delay: 9.5, duration: 0.3, waveform: 'sine', level: 0.011 },
    ];
  }
  if (id === 'idle-kite') {
    return [
      { frequency: 523, delay: 1.2, duration: 0.26, waveform: 'sine', level: 0.014 },
      { frequency: 659, delay: 1.75, duration: 0.24, waveform: 'sine', level: 0.014 },
      { frequency: 784, delay: 2.3, duration: 0.3, waveform: 'triangle', level: 0.015 },
      { frequency: 659, delay: 8.6, duration: 0.2, waveform: 'sine', level: 0.012 },
      { frequency: 784, delay: 9.1, duration: 0.24, waveform: 'sine', level: 0.012 },
    ];
  }
  if (id === 'idle-juggle') {
    return [
      { frequency: 392, delay: 0.7, duration: 0.1, waveform: 'sine', level: 0.014 },
      { frequency: 494, delay: 1.3, duration: 0.1, waveform: 'sine', level: 0.014 },
      { frequency: 392, delay: 1.9, duration: 0.1, waveform: 'sine', level: 0.014 },
      { frequency: 587, delay: 2.5, duration: 0.1, waveform: 'sine', level: 0.014 },
      { frequency: 494, delay: 3.1, duration: 0.1, waveform: 'sine', level: 0.014 },
      { frequency: 784, delay: 4.0, duration: 0.3, waveform: 'triangle', level: 0.016 },
    ];
  }
  if (id === 'idle-bookbalance') {
    return [
      { frequency: 440, delay: 1.0, duration: 0.16, waveform: 'sine', level: 0.012 },
      { frequency: 415, delay: 2.2, duration: 0.16, waveform: 'sine', level: 0.012 },
      { frequency: 440, delay: 3.2, duration: 0.16, waveform: 'sine', level: 0.012 },
      { frequency: 294, delay: 4.0, duration: 0.22, waveform: 'triangle', level: 0.013 },
      { frequency: 659, delay: 5.1, duration: 0.3, waveform: 'triangle', level: 0.015 },
    ];
  }
  if (id === 'idle-robin') {
    return [
      { frequency: 1040, delay: 1.4, duration: 0.09, waveform: 'sine', level: 0.011 },
      { frequency: 1175, delay: 1.56, duration: 0.08, waveform: 'sine', level: 0.01 },
      { frequency: 880, delay: 2.7, duration: 0.16, waveform: 'triangle', level: 0.015 },
      { frequency: 1040, delay: 4.0, duration: 0.09, waveform: 'sine', level: 0.01 },
      { frequency: 1040, delay: 4.18, duration: 0.12, waveform: 'sine', level: 0.01 },
    ];
  }
  if (id === 'idle-tiptoe') {
    return [1.0, 2.3, 3.7, 5.1, 6.4].map((delay, index) => ({
      frequency: 310 + (index % 2) * 10,
      delay,
      duration: 0.05,
      waveform: 'sine' as const,
      level: 0.008,
    }));
  }
  if (id === 'idle-marble') {
    return [
      { frequency: 660, delay: 0.9, duration: 0.12, waveform: 'sine', level: 0.01 },
      { frequency: 620, delay: 1.25, duration: 0.12, waveform: 'sine', level: 0.01 },
      { frequency: 590, delay: 1.6, duration: 0.12, waveform: 'sine', level: 0.01 },
      { frequency: 550, delay: 1.95, duration: 0.14, waveform: 'sine', level: 0.011 },
      { frequency: 880, delay: 3.0, duration: 0.3, waveform: 'triangle', level: 0.017 },
      { frequency: 1175, delay: 3.28, duration: 0.26, waveform: 'sine', level: 0.013 },
    ];
  }
  if (id === 'idle-snowglobe') {
    return [
      { frequency: 784, delay: 1.2, duration: 0.2, waveform: 'sine', level: 0.011 },
      { frequency: 988, delay: 1.5, duration: 0.22, waveform: 'sine', level: 0.011 },
      { frequency: 1175, delay: 1.85, duration: 0.22, waveform: 'sine', level: 0.01 },
      { frequency: 988, delay: 2.25, duration: 0.3, waveform: 'triangle', level: 0.01 },
      { frequency: 659, delay: 10.0, duration: 0.4, waveform: 'sine', level: 0.01 },
    ];
  }
  if (id === 'idle-tickle') {
    return [
      { frequency: 659, delay: 1.0, duration: 0.09, waveform: 'sine', level: 0.014 },
      { frequency: 784, delay: 1.15, duration: 0.08, waveform: 'sine', level: 0.014 },
      { frequency: 659, delay: 1.32, duration: 0.09, waveform: 'sine', level: 0.014 },
      { frequency: 880, delay: 1.5, duration: 0.1, waveform: 'triangle', level: 0.014 },
      { frequency: 784, delay: 1.72, duration: 0.2, waveform: 'sine', level: 0.013 },
    ];
  }
  return null;
}
