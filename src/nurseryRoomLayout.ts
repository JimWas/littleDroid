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
  const record = source && typeof source === 'object' ? source as { items?: unknown } : {};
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

function parseDraft(draft: string): NurseryLayout | null {
  try {
    const value = JSON.parse(draft) as { version?: unknown };
    if (!value || typeof value !== 'object' || value.version !== NURSERY_LAYOUT_VERSION) return null;
    return parseNurseryLayout(value);
  } catch {
    return null;
  }
}

/** Visitors always get the committed file. A draft is only consulted in edit mode. */
export function layoutForVisit(search: string, draft: string | null, committed: unknown): NurseryLayout {
  const base = parseNurseryLayout(committed);
  if (!readRoomEditor(search) || draft === null) return base;
  return parseDraft(draft) ?? base;
}

export function readLayoutDraft(storage: DraftStorage): string | null {
  try { return storage.getItem(NURSERY_LAYOUT_DRAFT_KEY); } catch { return null; }
}

export function writeLayoutDraft(storage: DraftStorage, layout: NurseryLayout): void {
  try { storage.setItem(NURSERY_LAYOUT_DRAFT_KEY, serializeNurseryLayout(layout)); } catch { /* The draft is only a convenience while editing. */ }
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

export function hitsItem(layout: NurseryLayout, id: RoomItemId, point: RoomPoint): boolean {
  if (pointInCorners(point, itemHandleCorners(layout, id))) return true;
  const matrix = itemWorldMatrix(layout, id);
  return (ROOM_ANCHORS[id].extra ?? []).some(extra => pointInCorners(point, boxCorners(extra.x, extra.y, extra.width, extra.height, matrix)));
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
  const oppositeWorld = applyMatrix(placementMatrix(anchor, start), opposite.x, opposite.y);
  const spanX = dragged.x - opposite.x;
  const spanY = dragged.y - opposite.y;
  if (spanX === 0 || spanY === 0) return start;
  const rawX = (pointer.x - oppositeWorld.x) / spanX;
  const rawY = (pointer.y - oppositeWorld.y) / spanY;
  const scale = clampScale((Math.abs(rawX) + Math.abs(rawY)) / 2);
  const signed = start.flip ? -scale : scale;
  return {
    ...start,
    scale,
    x: oppositeWorld.x - signed * (opposite.x - anchor.cx) - anchor.cx,
    y: oppositeWorld.y - scale * (opposite.y - anchor.cy) - anchor.cy,
  };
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
