export type ViolinStringId = 'G' | 'D' | 'A' | 'E';
export type ViolinFinger = 0 | 1 | 2 | 3 | 4;

export type ViolinSpot = {
  id: string;
  string: ViolinStringId;
  finger: ViolinFinger;
  note: string;
  midi: number;
  frequency: number;
};

export type ViolinString = {
  id: ViolinStringId;
  openSpot: ViolinSpot;
};

const STRING_OPEN_MIDI: Record<ViolinStringId, number> = { G: 55, D: 62, A: 69, E: 76 };
const FINGER_SEMITONES: Record<ViolinFinger, number> = { 0: 0, 1: 2, 2: 4, 3: 5, 4: 7 };
const PITCH_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const FINGER_WORDS = ['open', 'first', 'second', 'third', 'fourth'];

export function midiToNoteName(midi: number) {
  return `${PITCH_NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;
}

export function midiToFrequency(midi: number) {
  return 440 * 2 ** ((midi - 69) / 12);
}

export const violinSpots: ViolinSpot[] = (['G', 'D', 'A', 'E'] as const).flatMap((string) =>
  ([0, 1, 2, 3, 4] as const).map((finger) => {
    const midi = STRING_OPEN_MIDI[string] + FINGER_SEMITONES[finger];
    return {
      id: `${string}-${finger}`,
      string,
      finger,
      note: midiToNoteName(midi),
      midi,
      frequency: midiToFrequency(midi),
    };
  }),
);

export const violinStrings: ViolinString[] = (['G', 'D', 'A', 'E'] as const).map((id) => ({
  id,
  openSpot: violinSpots.find((spot) => spot.string === id && spot.finger === 0)!,
}));

export const violinRows = (['E', 'A', 'D', 'G'] as const).map((string) => ({
  string,
  spots: violinSpots.filter((spot) => spot.string === string),
}));

export const violinNoteNames = Array.from(new Set(violinSpots.map((spot) => spot.note)));

export function violinFingerLabel(finger: ViolinFinger) {
  return finger === 0 ? 'open' : `${FINGER_WORDS[finger]} finger`;
}

export function violinLocation(spot: ViolinSpot) {
  return spot.finger === 0 ? `the open ${spot.string} string` : `the ${violinFingerLabel(spot.finger)} on the ${spot.string} string`;
}

export function violinLocations(note: string) {
  return violinSpots.filter((spot) => spot.note === note).map(violinLocation);
}
