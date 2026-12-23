import { idleDurationMs } from './BB8IdleBehaviors';

/** Shared playdate moments keep their current lengths. */
export function isPlaydateMoment(id: string) {
  return id.startsWith('playdate-') || id === 'secret-handshake';
}

/** Length before the 50% increase for ordinary activities. */
export function basePastimeDurationMs(id: string, sleeping: boolean, random = Math.random) {
  const idleMs = idleDurationMs(id);
  if (idleMs !== null) return idleMs;
  if (id === 'ambient-cozy') return 45000;
  if (id === 'ambient-observatory' || id === 'playdate-watch-swap') return 36000;
  if (id.startsWith('ambient-')) return 32000;
  if (id.startsWith('with-you-')) return 18000;
  if (['bedtime-ritual', 'playdate-talent', 'surprise-parade', 'surprise-window-visitor', 'surprise-bubble-heart', 'surprise-ship-launch', 'surprise-moon-bloom', 'surprise-precious-repair', 'surprise-night-garden'].includes(id)) return 30000;
  if (['playdate-nap', 'playdate-quiet', 'playdate-still'].includes(id)) return 60000;
  if (id === 'goodbye' || id === 'welcome') return 9000;
  if (id === 'waking') return 14000;
  if (id === 'camera') return 18000;
  if (['dozing', 'negotiating', 'surprise-sleepy-thanks'].includes(id)) return 30000;
  if (sleeping) return 14000;
  return 25000 + random() * 10000;
}

export function pastimeDurationMs(id: string, sleeping: boolean, random = Math.random) {
  const base = basePastimeDurationMs(id, sleeping, random);
  return isPlaydateMoment(id) ? base : base * 1.5;
}
