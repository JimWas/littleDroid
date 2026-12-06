import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  CRIB_NESTED_IDS,
  CRIB_QUILT_Z,
  FIXED_LAYER_Z,
  NURSERY_LAYOUT_DRAFT_KEY,
  NURSERY_LAYOUT_PATH,
  ROOM_ANCHORS,
  ROOM_ITEM_IDS,
  applyMatrix,
  defaultNurseryLayout,
  defaultPlacement,
  isIdentityPlacement,
  itemAtPoint,
  itemWorldMatrix,
  itemsFrontToBack,
  layoutForVisit,
  layoutItem,
  movePlacement,
  paintsBeforeCribQuilt,
  parseNurseryLayout,
  placementTransform,
  readRoomEditor,
  replacePlacement,
  resizeFromCorner,
  restackPlacement,
  serializeNurseryLayout,
  writeLayoutDraft,
} from '../src/nurseryRoomLayout.ts';

const fileUrl = new URL(`../${NURSERY_LAYOUT_PATH}`, import.meta.url);

test('the committed layout file is the original room and round-trips through export', async () => {
  const raw = await readFile(fileUrl, 'utf8');
  const parsed = parseNurseryLayout(raw);
  assert.equal(serializeNurseryLayout(parsed), raw);
  assert.equal(serializeNurseryLayout(parsed), serializeNurseryLayout(defaultNurseryLayout()));
  assert.equal(parsed.version, 1);
  assert.deepEqual(parsed.items.map(item => item.id), [...ROOM_ITEM_IDS]);
  for (const item of parsed.items) {
    assert.equal(isIdentityPlacement(item), true, item.id);
    assert.equal(placementTransform(ROOM_ANCHORS[item.id], item), undefined);
    assert.ok(ROOM_ANCHORS[item.id].width > 0 && ROOM_ANCHORS[item.id].height > 0);
  }
});

test('export JSON parses back to the same arrangement', () => {
  const moved = replacePlacement(defaultNurseryLayout(), { ...defaultPlacement('lamp'), x: 24, y: -8, scale: 1.25, flip: true, z: 4 });
  const text = serializeNurseryLayout(moved);
  const again = parseNurseryLayout(text);
  assert.equal(serializeNurseryLayout(again), text);
  const lamp = layoutItem(again, 'lamp');
  assert.deepEqual(lamp, { id: 'lamp', x: 24, y: -8, scale: 1.25, flip: true, z: 4 });
  assert.match(text, /"id": "lamp"/);
  assert.equal(text.endsWith('\n'), true);
});

test('malformed layout data falls back to the original room', () => {
  const parsed = parseNurseryLayout('{bad');
  assert.equal(serializeNurseryLayout(parsed), serializeNurseryLayout(defaultNurseryLayout()));
  const partial = parseNurseryLayout({ version: 1, items: [{ id: 'nope', x: 9 }, { id: 'porthole', x: 12, scale: 9, flip: 'yes', z: 'high' }, null] });
  assert.equal(layoutItem(partial, 'porthole').x, 12);
  assert.equal(layoutItem(partial, 'porthole').scale, 2.75);
  assert.equal(layoutItem(partial, 'porthole').flip, false);
  assert.equal(layoutItem(partial, 'crib').x, 0);
  assert.equal(layoutItem(parseNurseryLayout({ items: [{ id: 'lamp', scale: 0.01 }] }), 'lamp').scale, 0.35);
});

test('visitors ignore an edit draft, and edit mode can restore it', () => {
  const committed = defaultNurseryLayout();
  const draft = serializeNurseryLayout(replacePlacement(committed, { ...defaultPlacement('crib'), x: 40, y: 15 }));
  assert.equal(readRoomEditor(''), false);
  assert.equal(readRoomEditor('?edit=0'), false);
  assert.equal(readRoomEditor('?night=1'), false);
  assert.equal(readRoomEditor('?edit=1'), true);
  assert.equal(readRoomEditor('edit=true'), true);
  const visitor = layoutForVisit('', draft, committed);
  const editing = layoutForVisit('?edit=1', draft, committed);
  assert.equal(layoutItem(visitor, 'crib').x, 0);
  assert.equal(layoutItem(editing, 'crib').x, 40);
  assert.equal(layoutItem(layoutForVisit('?edit=1', '{bad', committed), 'crib').x, 0);
  assert.equal(layoutItem(layoutForVisit('?edit=1', JSON.stringify({ version: 0, items: [{ id: 'crib', x: 80 }] }), committed), 'crib').x, 0);
});

test('a draft is stored only through the editor storage helpers', () => {
  const saved = new Map();
  const storage = {
    getItem: key => saved.get(key) ?? null,
    setItem: (key, value) => saved.set(key, value),
    removeItem: key => saved.delete(key),
  };
  const layout = replacePlacement(defaultNurseryLayout(), { ...defaultPlacement('mobile'), x: 5 });
  writeLayoutDraft(storage, layout);
  assert.equal(saved.has(NURSERY_LAYOUT_DRAFT_KEY), true);
  assert.equal(layoutItem(parseNurseryLayout(saved.get(NURSERY_LAYOUT_DRAFT_KEY)), 'mobile').x, 5);
  storage.removeItem(NURSERY_LAYOUT_DRAFT_KEY);
  assert.equal(saved.has(NURSERY_LAYOUT_DRAFT_KEY), false);
});

test('moving, resizing, and restacking keep anchors and quilt order sensible', () => {
  const origin = defaultPlacement('crib');
  const moved = movePlacement(origin, 33, -12, false);
  assert.equal(moved.x, 33);
  assert.equal(moved.y, -12);
  const snapped = movePlacement(origin, 14, 6, true);
  assert.deepEqual([snapped.x, snapped.y], [10, 10]);
  const anchor = ROOM_ANCHORS.crib;
  const resized = resizeFromCorner(origin, 2, { x: anchor.cx + anchor.width / 2 + 36, y: anchor.cy + anchor.height / 2 + 18 });
  assert.ok(resized.scale > 1);
  const opposite = { x: anchor.cx - anchor.width / 2, y: anchor.cy - anchor.height / 2 };
  const world = applyMatrix(itemWorldMatrix({ version: 1, items: ROOM_ITEM_IDS.map(id => id === 'crib' ? resized : defaultPlacement(id)) }, 'crib'), opposite.x, opposite.y);
  assert.ok(Math.abs(world.x - opposite.x) < 0.001);
  assert.ok(Math.abs(world.y - opposite.y) < 0.001);

  let layout = defaultNurseryLayout();
  const before = layoutItem(layout, 'lamp').z;
  layout = restackPlacement(layout, 'lamp', 'back');
  assert.equal(layoutItem(layout, 'lamp').z, layoutItem(defaultNurseryLayout(), 'crib').z);
  assert.equal(layoutItem(layout, 'crib').z, before);
  assert.equal(restackPlacement(layout, 'porthole', 'back'), layout);
  layout = restackPlacement(defaultNurseryLayout(), 'plush-foot', 'forward');
  assert.ok(layoutItem(layout, 'plush-foot').z > layoutItem(layout, 'plush-left').z);
  assert.equal(paintsBeforeCribQuilt(defaultPlacement('plush-left')), true);
  assert.equal(paintsBeforeCribQuilt(defaultPlacement('crib-frame')), false);
  assert.ok(defaultPlacement('crib-frame').z > CRIB_QUILT_Z);
});

test('crib, porthole, and lamp scenes follow their item', () => {
  const layout = replacePlacement(replacePlacement(replacePlacement(defaultNurseryLayout(), { ...defaultPlacement('crib'), x: 20, y: -10 }), { ...defaultPlacement('porthole'), x: -30 }), { ...defaultPlacement('lamp'), y: 15, flip: true });
  const droid = applyMatrix(itemWorldMatrix(layout, 'crib'), 478, 340);
  assert.deepEqual([droid.x, droid.y], [498, 330]);
  const plush = applyMatrix(itemWorldMatrix(layout, 'plush-right'), ROOM_ANCHORS['plush-right'].cx, ROOM_ANCHORS['plush-right'].cy);
  assert.deepEqual([plush.x, plush.y], [ROOM_ANCHORS['plush-right'].cx + 20, ROOM_ANCHORS['plush-right'].cy - 10]);
  const windowPoint = applyMatrix(itemWorldMatrix(layout, 'porthole'), 727, 177);
  assert.deepEqual([windowPoint.x, windowPoint.y], [697, 177]);
  const lampAnchor = ROOM_ANCHORS.lamp;
  const lampEdge = applyMatrix(itemWorldMatrix(layout, 'lamp'), lampAnchor.cx + 10, lampAnchor.cy);
  assert.ok(lampEdge.x < lampAnchor.cx);
  assert.equal(lampEdge.y, lampAnchor.cy + 15);
  assert.equal(itemAtPoint(defaultNurseryLayout(), { x: 80, y: 310 }), 'lamp');
  assert.equal(itemAtPoint(defaultNurseryLayout(), { x: 765, y: 355 }), 'plush-right');
  assert.equal(itemAtPoint(defaultNurseryLayout(), { x: 478, y: 200 }), 'crib');
  assert.equal(itemAtPoint(defaultNurseryLayout(), { x: 727, y: 177 }), 'porthole');
  assert.equal(itemAtPoint(defaultNurseryLayout(), { x: 4, y: 4 }), null);
});

test('default stacking still paints the window behind the crib and the lamp in front', () => {
  const layout = defaultNurseryLayout();
  const order = [
    ['shell', FIXED_LAYER_Z.shell],
    ['porthole', layoutItem(layout, 'porthole').z],
    ['wall-frame', layoutItem(layout, 'wall-frame').z],
    ['memory-shelf', layoutItem(layout, 'memory-shelf').z],
    ['surprise-back', FIXED_LAYER_Z.surpriseBack],
    ['glow', FIXED_LAYER_Z.ambientGlow],
    ['mobile', layoutItem(layout, 'mobile').z],
    ['crib', layoutItem(layout, 'crib').z],
    ['lamp', layoutItem(layout, 'lamp').z],
    ['visitors', FIXED_LAYER_Z.visitors],
    ['camera', FIXED_LAYER_Z.camera],
    ['surprise-front', FIXED_LAYER_Z.surpriseFront],
    ['shade', FIXED_LAYER_Z.shade],
  ];
  const sorted = [...order].sort((a, b) => a[1] - b[1]);
  assert.deepEqual(sorted.map(entry => entry[0]), order.map(entry => entry[0]));
  for (const id of CRIB_NESTED_IDS) assert.ok(itemsFrontToBack(layout).includes(id));
});
