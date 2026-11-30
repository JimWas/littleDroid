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
 * `sleepy`, `weather`, `dance`, `chase`, `holiday`, `daydream`, `selfcare`).
 * Holiday and weather previews accept `&outfit=santa|pumpkin|party` and
 * `&look=umbrella|sunglasses|scarf`.
 */

/** PLACEHOLDER birthday — replace with the owner's real month (1–12) and day. BB-8 wears a party hat on this local date. */
export const OWNER_BIRTHDAY = { month: 6, day: 21 } as const;

export const IDLE_TIMING = {
  /** Quiet time after the page opens before the first idle behavior may start. */
  firstDelayMs: 45_000,
  /** Minimum time between idle behaviors. Ordinary moments fill this gap. */
  gapMs: 4 * 60_000,
  /** Once the gap has passed, the chance the next free moment is an idle behavior. */
  chance: 0.4,
  /** Local hours [nightStart, 24) and [0, nightEnd) favor the sleepy cycle. */
  nightStartHour: 21,
  nightEndHour: 6,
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
  'idle-sleepy': 'idle-sleepy',
  'idle-weather': 'idle-weather',
  'idle-dance': 'idle-dance',
  'idle-sneeze': 'idle-sneeze',
  'idle-chase': 'idle-chase',
  'idle-holiday': 'idle-holiday',
  'idle-daydream': 'idle-daydream',
  'idle-selfcare': 'idle-selfcare',
};

export type IdlePreview = {
  id: IdleBehaviorId;
  holiday: HolidayOutfit | null;
  weather: WeatherLook | null;
  dream: 'stars' | 'rey' | 'oil' | null;
  quarry: 'butterfly' | 'ball' | null;
};

export function readIdlePreview(search: string): IdlePreview | null {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const id = IDLE_ALIASES[params.get('idle') ?? ''];
  if (!id) return null;
  const outfit = params.get('outfit');
  const look = params.get('look');
  const dream = params.get('dream');
  const quarry = params.get('quarry');
  return {
    id,
    holiday: outfit === 'santa' || outfit === 'pumpkin' || outfit === 'party' ? outfit : null,
    weather: look === 'umbrella' || look === 'sunglasses' || look === 'scarf' ? look : null,
    dream: dream === 'stars' || dream === 'rey' || dream === 'oil' ? dream : null,
    quarry: quarry === 'butterfly' || quarry === 'ball' ? quarry : null,
  };
}

export function clockFromDate(date: Date): IdleClock {
  return { now: date.getTime(), hour: date.getHours(), month: date.getMonth() + 1, day: date.getDate() };
}

export function isNightHour(hour: number, timing = IDLE_TIMING): boolean {
  return hour >= timing.nightStartHour || hour < timing.nightEndHour;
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
  /** These scenes are drawn on BB-8. BB-9E keeps his own routine. */
  bb8?: boolean;
  preview?: IdleBehaviorId | null;
}): IdleBehaviorId | null {
  const { clock, state, weather, sleeping = false, playdate = false, bb8 = true, preview = null } = options;
  const random = options.random ?? Math.random;
  if (playdate || !bb8) return null;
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
  ];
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

export function idleMomentCopy(id: string, scene: { look: WeatherLook | null; holiday: HolidayOutfit | null }): { title: string; detail: string } | null {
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
  return null;
}
