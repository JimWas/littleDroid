// The committed nursery arrangement lives in src/nurseryRoomLayout.json.
// Visitors render that file. The hidden room editor exports the same JSON.

export const NURSERY_LAYOUT_VERSION = 1;
export const NURSERY_LAYOUT_PATH = 'src/nurseryRoomLayout.json';
export const NURSERY_LAYOUT_DRAFT_KEY = 'bb8-nursery-room-draft';
export const SCENE_WIDTH = 960;
export const SCENE_HEIGHT = 650;
export const LAYOUT_SNAP = 10;
export const SCALE_MIN = 0.35;
export const SCALE_MAX = 2.75;
/** Nested crib items below this paint under the quilt; the rest paint over it. */
export const CRIB_QUILT_Z = 50;

export const ROOM_ITEM_IDS = [
  'porthole',
  'wall-frame',
  'memory-shelf',
  'mobile',
  'crib',
  'plush-right',
  'plush-left',
  'plush-foot',
  'crib-frame',
  'lamp',
] as const;

export type RoomItemId = (typeof ROOM_ITEM_IDS)[number];

/** Stuffed animals, in the same order as the crib's original slots. */
export const PLUSH_SLOT_IDS = ['plush-right', 'plush-left', 'plush-foot'] as const;

/** Drawn inside the crib so they keep its shadow and move when the crib moves. */
export const CRIB_NESTED_IDS = ['plush-right', 'plush-left', 'plush-foot', 'crib-frame'] as const satisfies readonly RoomItemId[];

export type RoomAnchor = {
  cx: number;
  cy: number;
  width: number;
  height: number;
  /** Extra scene-space boxes that also select this item. */
  extra?: { x: number; y: number; width: number; height: number }[];
};

// Centers match the artwork's current bounds. A zero offset is therefore invisible.
export const ROOM_ANCHORS: Record<RoomItemId, RoomAnchor> = {
  porthole: { cx: 727, cy: 177, width: 270, height: 238 },
  'wall-frame': { cx: 177, cy: 157, width: 190, height: 140 },
  'memory-shelf': { cx: 179, cy: 268, width: 190, height: 90 },
  mobile: { cx: 430, cy: 110, width: 250, height: 220 },
  crib: {
    cx: 480,
    cy: 450,
    width: 720,
    height: 300,
    extra: [{ x: 390, y: 150, width: 190, height: 200 }],
  },
  'plush-right': { cx: 765, cy: 355, width: 120, height: 180 },
  'plush-left': { cx: 245, cy: 330, width: 130, height: 210 },
  'plush-foot': { cx: 670, cy: 365, width: 120, height: 180 },
  'crib-frame': { cx: 480, cy: 575, width: 140, height: 110 },
  lamp: { cx: 80, cy: 310, width: 150, height: 180 },
};

export const ROOM_ITEM_LABELS: Record<RoomItemId, string> = {
  porthole: 'Porthole',
  'wall-frame': 'Wall picture',
  'memory-shelf': 'Memory shelf',
  mobile: 'Mobile',
  crib: 'Crib',
  'plush-right': 'Stuffed animal (right)',
  'plush-left': 'Stuffed animal (left)',
  'plush-foot': 'Stuffed animal (foot)',
  'crib-frame': 'Crib picture',
  lamp: 'Lamp',
};

/** Fixed paint slots that are part of the room, not furniture Jim moves. */
export const FIXED_LAYER_Z = {
  shell: 0,
  surpriseBack: 40,
  ambientGlow: 50,
  visitors: 200,
  camera: 210,
  surpriseFront: 220,
  shade: 1000,
} as const;

const DEFAULT_Z: Record<RoomItemId, number> = {
  porthole: 10,
  'wall-frame': 20,
  'memory-shelf': 30,
  mobile: 60,
  crib: 70,
  'plush-right': 10,
  'plush-left': 20,
  'plush-foot': 30,
  'crib-frame': 80,
  lamp: 90,
};

export type RoomPlacement = {
  id: RoomItemId;
  x: number;
  y: number;
  scale: number;
  flip: boolean;
  z: number;
};

export type NurseryLayout = {
  version: number;
  items: RoomPlacement[];
};

export type RoomPoint = { x: number; y: number };
export type RoomMatrix = { a: number; b: number; c: number; d: number; e: number; f: number };
export type ResizeCorner = 0 | 1 | 2 | 3;

export type DraftStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

export function isRoomItemId(value: string): value is RoomItemId {
  return (ROOM_ITEM_IDS as readonly string[]).includes(value);
}

export function isCribNested(id: RoomItemId): boolean {
  return (CRIB_NESTED_IDS as readonly RoomItemId[]).includes(id);
}

export function defaultPlacement(id: RoomItemId): RoomPlacement {
  return { id, x: 0, y: 0, scale: 1, flip: false, z: DEFAULT_Z[id] };
}

export function defaultNurseryLayout(): NurseryLayout {
  return { version: NURSERY_LAYOUT_VERSION, items: ROOM_ITEM_IDS.map(defaultPlacement) };
}

export function isIdentityPlacement(item: Pick<RoomPlacement, 'x' | 'y' | 'scale' | 'flip'>): boolean {
  return item.x === 0 && item.y === 0 && item.scale === 1 && !item.flip;
}

export function paintsBeforeCribQuilt(item: Pick<RoomPlacement, 'z'>): boolean {
  return item.z < CRIB_QUILT_Z;
}

function finite(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function round3(value: number): number {
  return Math.round(value * 1000) / 1000;
}

function clampScale(value: number): number {
  return Math.min(SCALE_MAX, Math.max(SCALE_MIN, value));
}

function normalizePlacement(id: RoomItemId, raw: Partial<RoomPlacement> | undefined): RoomPlacement {
  const fallback = defaultPlacement(id);
  return {
    id,
    x: round3(finite(raw?.x, fallback.x)),
    y: round3(finite(raw?.y, fallback.y)),
    scale: round3(clampScale(finite(raw?.scale, fallback.scale))),
    flip: raw?.flip === true,
    z: round3(finite(raw?.z, fallback.z)),
  };
}

export function parseNurseryLayout(input: unknown): NurseryLayout {
  let source = input;
  if (typeof input === 'string') {
    try { source = JSON.parse(input) as unknown; } catch { source = null; }
  }
  const record = source && typeof source === 'object' ? source as { version?: unknown; items?: unknown } : {};
  if ('version' in record && record.version !== NURSERY_LAYOUT_VERSION) return defaultNurseryLayout();
  const byId = new Map<RoomItemId, Partial<RoomPlacement>>();
  if (Array.isArray(record.items)) {
    for (const entry of record.items) {
      if (!entry || typeof entry !== 'object') continue;
      const id = (entry as { id?: unknown }).id;
      if (typeof id === 'string' && isRoomItemId(id)) byId.set(id, entry as Partial<RoomPlacement>);
    }
  }
  return { version: NURSERY_LAYOUT_VERSION, items: ROOM_ITEM_IDS.map(id => normalizePlacement(id, byId.get(id))) };
}

export function serializeNurseryLayout(layout: NurseryLayout): string {
  const normalized = parseNurseryLayout(layout);
  const body = {
    version: NURSERY_LAYOUT_VERSION,
    items: normalized.items.map(item => ({
      id: item.id,
      x: item.x,
      y: item.y,
      scale: item.scale,
      flip: item.flip,
      z: item.z,
    })),
  };
  return `${JSON.stringify(body, null, 2)}\n`;
}

export function layoutItem(layout: NurseryLayout, id: RoomItemId): RoomPlacement {
  return layout.items.find(item => item.id === id) ?? defaultPlacement(id);
}

export function replacePlacement(layout: NurseryLayout, next: RoomPlacement): NurseryLayout {
  return {
    version: NURSERY_LAYOUT_VERSION,
    items: ROOM_ITEM_IDS.map(id => (id === next.id ? { ...next, id } : layoutItem(layout, id))),
  };
}

export function readRoomEditor(search: string): boolean {
  const value = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search).get('edit');
  return value === '1' || value === 'true';
}

/** `?edit=1` stays a shortcut. Closing the editor removes only that parameter. */
export function withRoomEditorParam(search: string, editing: boolean): string {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  if (editing) params.set('edit', '1');
  else params.delete('edit');
  const text = params.toString();
  return text ? `?${text}` : '';
}

/** The picture shows the committed file until the editor is open. A draft is private to that browser. */
export function visibleNurseryLayout(editing: boolean, draftLayout: NurseryLayout, committed: unknown): NurseryLayout {
  return editing ? draftLayout : parseNurseryLayout(committed);
}

export type LayoutStamp = Partial<Record<RoomItemId, number>>;

export type LayoutDraft = {
  layout: NurseryLayout;
  updated: LayoutStamp;
};

export function committedFingerprint(committed: unknown): string {
  return serializeNurseryLayout(parseNurseryLayout(committed));
}

function readStamps(value: unknown): LayoutStamp {
  if (!value || typeof value !== 'object') return {};
  const stamps: LayoutStamp = {};
  for (const id of ROOM_ITEM_IDS) {
    const stamp = (value as Record<string, unknown>)[id];
    if (typeof stamp === 'number' && Number.isFinite(stamp)) stamps[id] = stamp;
  }
  return stamps;
}

export function serializeLayoutDraft(layout: NurseryLayout, committed: unknown, updated: LayoutStamp = {}): string {
  const stamps = readStamps(updated);
  return JSON.stringify({
    version: NURSERY_LAYOUT_VERSION,
    base: committedFingerprint(committed),
    updated: Object.fromEntries(ROOM_ITEM_IDS.filter(id => stamps[id] !== undefined).map(id => [id, stamps[id]])),
    layout: JSON.parse(serializeNurseryLayout(layout)) as NurseryLayout,
  });
}

/** A draft is kept only when it was saved against the committed layout open now. */
export function parseLayoutDraft(draft: string, committed: unknown): LayoutDraft | null {
  try {
    const value = JSON.parse(draft) as { version?: unknown; base?: unknown; updated?: unknown; layout?: unknown };
    if (!value || typeof value !== 'object' || value.version !== NURSERY_LAYOUT_VERSION || typeof value.base !== 'string') return null;
    if (value.base !== committedFingerprint(committed)) return null;
    return { layout: parseNurseryLayout(value.layout), updated: readStamps(value.updated) };
  } catch {
    return null;
  }
}

export function mergeLayoutDrafts(local: LayoutDraft, remote: LayoutDraft): LayoutDraft {
  const updated: LayoutStamp = {};
  const items = ROOM_ITEM_IDS.map(id => {
    const localAt = local.updated[id] ?? 0;
    const remoteAt = remote.updated[id] ?? 0;
    updated[id] = Math.max(localAt, remoteAt);
    return layoutItem(remoteAt > localAt ? remote.layout : local.layout, id);
  });
  return { layout: { version: NURSERY_LAYOUT_VERSION, items }, updated };
}

export function layoutsEqual(left: NurseryLayout, right: NurseryLayout): boolean {
  return serializeNurseryLayout(left) === serializeNurseryLayout(right);
}

/** Visitors always get the committed file. A draft is only consulted in edit mode. */
export function layoutForVisit(search: string, draft: string | null, committed: unknown): NurseryLayout {
  const base = parseNurseryLayout(committed);
  if (!readRoomEditor(search) || draft === null) return base;
  return parseLayoutDraft(draft, committed)?.layout ?? base;
}

export function loadEditorState(editing: boolean, committed: unknown, storage: DraftStorage | null): LayoutDraft {
  const layout = parseNurseryLayout(committed);
  if (!editing || !storage) return { layout, updated: {} };
  const raw = readLayoutDraft(storage);
  return (raw ? parseLayoutDraft(raw, committed) : null) ?? { layout, updated: {} };
}

export function readLayoutDraft(storage: DraftStorage): string | null {
  try { return storage.getItem(NURSERY_LAYOUT_DRAFT_KEY); } catch { return null; }
}

export function openLayoutStorage(getStorage: () => DraftStorage): DraftStorage | null {
  try {
    const storage = getStorage();
    storage.getItem(NURSERY_LAYOUT_DRAFT_KEY);
    return storage;
  } catch {
    return null;
  }
}

export function writeLayoutDraft(storage: DraftStorage, layout: NurseryLayout, committed: unknown, updated: LayoutStamp = {}): { saved: boolean; layout: NurseryLayout; updated: LayoutStamp } {
  const local = { layout, updated: readStamps(updated) };
  try {
    const existing = readLayoutDraft(storage);
    const remote = existing ? parseLayoutDraft(existing, committed) : null;
    const merged = remote ? mergeLayoutDrafts(local, remote) : local;
    const text = serializeLayoutDraft(merged.layout, committed, merged.updated);
    if (existing !== text) storage.setItem(NURSERY_LAYOUT_DRAFT_KEY, text);
    return { saved: true, layout: merged.layout, updated: merged.updated };
  } catch {
    return { saved: false, layout, updated: local.updated };
  }
}

export function clearLayoutDraft(storage: DraftStorage): void {
  try { storage.removeItem(NURSERY_LAYOUT_DRAFT_KEY); } catch { /* Editing still works for this visit. */ }
}

export function placementMatrix(anchor: RoomAnchor, item: Pick<RoomPlacement, 'x' | 'y' | 'scale' | 'flip'>): RoomMatrix {
  const sx = (item.flip ? -item.scale : item.scale);
  const sy = item.scale;
  const tx = anchor.cx + item.x;
  const ty = anchor.cy + item.y;
  return { a: sx, b: 0, c: 0, d: sy, e: tx - sx * anchor.cx, f: ty - sy * anchor.cy };
}

export function placementTransform(anchor: RoomAnchor, item: Pick<RoomPlacement, 'x' | 'y' | 'scale' | 'flip'>): string | undefined {
  if (isIdentityPlacement(item)) return undefined;
  const sx = item.flip ? -item.scale : item.scale;
  const place = (value: number) => String(round3(value));
  return `translate(${place(anchor.cx + item.x)} ${place(anchor.cy + item.y)}) scale(${place(sx)} ${place(item.scale)}) translate(${place(-anchor.cx)} ${place(-anchor.cy)})`;
}

export function multiplyMatrix(left: RoomMatrix, right: RoomMatrix): RoomMatrix {
  return {
    a: left.a * right.a + left.c * right.b,
    b: left.b * right.a + left.d * right.b,
    c: left.a * right.c + left.c * right.d,
    d: left.b * right.c + left.d * right.d,
    e: left.a * right.e + left.c * right.f + left.e,
    f: left.b * right.e + left.d * right.f + left.f,
  };
}

export function invertMatrix(matrix: RoomMatrix): RoomMatrix | null {
  const det = matrix.a * matrix.d - matrix.b * matrix.c;
  if (Math.abs(det) < 1e-8) return null;
  return {
    a: matrix.d / det,
    b: -matrix.b / det,
    c: -matrix.c / det,
    d: matrix.a / det,
    e: (matrix.c * matrix.f - matrix.d * matrix.e) / det,
    f: (matrix.b * matrix.e - matrix.a * matrix.f) / det,
  };
}

export function applyMatrix(matrix: RoomMatrix, x: number, y: number): RoomPoint {
  return { x: matrix.a * x + matrix.c * y + matrix.e, y: matrix.b * x + matrix.d * y + matrix.f };
}

export function itemLocalMatrix(layout: NurseryLayout, id: RoomItemId): RoomMatrix {
  return placementMatrix(ROOM_ANCHORS[id], layoutItem(layout, id));
}

export function itemWorldMatrix(layout: NurseryLayout, id: RoomItemId): RoomMatrix {
  const local = itemLocalMatrix(layout, id);
  if (!isCribNested(id)) return local;
  return multiplyMatrix(itemLocalMatrix(layout, 'crib'), local);
}

export function pointerInItemSpace(layout: NurseryLayout, id: RoomItemId, point: RoomPoint): RoomPoint {
  if (!isCribNested(id)) return point;
  const inverse = invertMatrix(itemLocalMatrix(layout, 'crib'));
  return inverse ? applyMatrix(inverse, point.x, point.y) : point;
}

function boxCorners(x: number, y: number, width: number, height: number, matrix: RoomMatrix): RoomPoint[] {
  return [
    [x, y],
    [x + width, y],
    [x + width, y + height],
    [x, y + height],
  ].map(([px, py]) => applyMatrix(matrix, px, py));
}

export function itemHandleCorners(layout: NurseryLayout, id: RoomItemId): RoomPoint[] {
  const anchor = ROOM_ANCHORS[id];
  return boxCorners(anchor.cx - anchor.width / 2, anchor.cy - anchor.height / 2, anchor.width, anchor.height, itemWorldMatrix(layout, id));
}

export function pointInCorners(point: RoomPoint, corners: RoomPoint[]): boolean {
  let inside = false;
  for (let i = 0, j = corners.length - 1; i < corners.length; j = i++) {
    const a = corners[i];
    const b = corners[j];
    const crosses = (a.y > point.y) !== (b.y > point.y);
    if (!crosses) continue;
    const x = ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x;
    if (point.x < x) inside = !inside;
  }
  return inside;
}

export function itemHitShapes(layout: NurseryLayout, id: RoomItemId): RoomPoint[][] {
  const matrix = itemWorldMatrix(layout, id);
  const anchor = ROOM_ANCHORS[id];
  const shapes = [boxCorners(anchor.cx - anchor.width / 2, anchor.cy - anchor.height / 2, anchor.width, anchor.height, matrix)];
  for (const extra of anchor.extra ?? []) shapes.push(boxCorners(extra.x, extra.y, extra.width, extra.height, matrix));
  return shapes;
}

export function hitsItem(layout: NurseryLayout, id: RoomItemId, point: RoomPoint): boolean {
  return itemHitShapes(layout, id).some(corners => pointInCorners(point, corners));
}

function hitRank(layout: NurseryLayout, id: RoomItemId): number {
  if (!isCribNested(id)) return layoutItem(layout, id).z;
  // Nested pieces travel with the crib and win over the crib body when both contain the point.
  return layoutItem(layout, 'crib').z + layoutItem(layout, id).z * 0.001 + 0.0001;
}

export function itemsFrontToBack(layout: NurseryLayout): RoomItemId[] {
  return [...ROOM_ITEM_IDS].sort((a, b) => hitRank(layout, b) - hitRank(layout, a));
}

export function itemAtPoint(layout: NurseryLayout, point: RoomPoint): RoomItemId | null {
  return itemsFrontToBack(layout).find(id => hitsItem(layout, id, point)) ?? null;
}

export function snapValue(value: number, step = LAYOUT_SNAP): number {
  return Math.round(value / step) * step;
}

export function movePlacement(origin: RoomPlacement, dx: number, dy: number, snap: boolean): RoomPlacement {
  const x = origin.x + dx;
  const y = origin.y + dy;
  return { ...origin, x: snap ? snapValue(x) : x, y: snap ? snapValue(y) : y };
}

const CORNER_SIGNS: readonly (readonly [number, number])[] = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];

export function resizeFromCorner(start: RoomPlacement, corner: ResizeCorner, pointer: RoomPoint): RoomPlacement {
  const anchor = ROOM_ANCHORS[start.id];
  const hw = anchor.width / 2;
  const hh = anchor.height / 2;
  const [sx, sy] = CORNER_SIGNS[corner];
  const [ox, oy] = CORNER_SIGNS[(corner + 2) % 4];
  const dragged = { x: anchor.cx + sx * hw, y: anchor.cy + sy * hh };
  const opposite = { x: anchor.cx + ox * hw, y: anchor.cy + oy * hh };
  const matrix = placementMatrix(anchor, start);
  const oppositeWorld = applyMatrix(matrix, opposite.x, opposite.y);
  const draggedWorld = applyMatrix(matrix, dragged.x, dragged.y);
  const dirX = draggedWorld.x - oppositeWorld.x;
  const dirY = draggedWorld.y - oppositeWorld.y;
  const length = dirX * dirX + dirY * dirY;
  if (length < 1e-8 || start.scale === 0) return start;
  // Uniform scale follows the pointer's projection along the corner diagonal, so one axis cannot drag the handle backward.
  const along = ((pointer.x - oppositeWorld.x) * dirX + (pointer.y - oppositeWorld.y) * dirY) / length;
  const scale = clampScale(start.scale * along);
  const signed = start.flip ? -scale : scale;
  return {
    ...start,
    scale,
    x: oppositeWorld.x - signed * (opposite.x - anchor.cx) - anchor.cx,
    y: oppositeWorld.y - scale * (opposite.y - anchor.cy) - anchor.cy,
  };
}

const DROID_SURPRISES = new Set([
  'surprise-camera-gift',
  'surprise-costume-mixup',
  'surprise-blanket-hide',
  'surprise-delivery',
  'surprise-quiet-kindness',
  'surprise-photo-pose',
  'surprise-sleepy-thanks',
  'surprise-planet-postcard',
  'surprise-bubble-heart',
  'surprise-moon-bloom',
  'surprise-puppet-show',
  'surprise-prism-rainbow',
  'surprise-backwards-concert',
  'surprise-precious-repair',
  'surprise-tiny-museum',
]);

/** Props drawn on BB-8 follow the crib. Room-wide banners and the porthole stay where they are. */
export function surpriseFollowsDroid(id: string): boolean {
  return DROID_SURPRISES.has(id);
}

export function restackPlacement(layout: NurseryLayout, id: RoomItemId, direction: 'forward' | 'back'): NurseryLayout {
  const family = isCribNested(id) ? CRIB_NESTED_IDS : ROOM_ITEM_IDS.filter(item => !isCribNested(item));
  const siblings = family.map(item => layoutItem(layout, item)).sort((a, b) => a.z - b.z || (a.id < b.id ? -1 : 1));
  const index = siblings.findIndex(item => item.id === id);
  const swapIndex = direction === 'forward' ? index + 1 : index - 1;
  if (index < 0 || swapIndex < 0 || swapIndex >= siblings.length) return layout;
  const current = siblings[index];
  const other = siblings[swapIndex];
  if (current.z === other.z) {
    const z = direction === 'forward' ? current.z + 1 : current.z - 1;
    return replacePlacement(layout, { ...current, z });
  }
  return replacePlacement(replacePlacement(layout, { ...current, z: other.z }), { ...other, z: current.z });
}
