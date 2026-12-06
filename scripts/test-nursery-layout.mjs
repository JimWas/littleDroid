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
  itemHitShapes,
  itemWorldMatrix,
  itemsFrontToBack,
  layoutForVisit,
  layoutItem,
  layoutsEqual,
  mergeLayoutDrafts,
  movePlacement,
  openLayoutStorage,
  paintsBeforeCribQuilt,
  parseLayoutDraft,
  placementMatrix,
  parseNurseryLayout,
  placementTransform,
  readRoomEditor,
  visibleNurseryLayout,
  withRoomEditorParam,
  replacePlacement,
  resizeFromCorner,
  restackPlacement,
  serializeLayoutDraft,
  serializeNurseryLayout,
  surpriseFollowsDroid,
  writeLayoutDraft,
} from '../src/nurseryRoomLayout.ts';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';
import { readFileSync, unlinkSync, writeFileSync } from 'node:fs';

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

test('visitors ignore an edit draft, and an old draft cannot replace a newer committed room', () => {
  const committed = defaultNurseryLayout();
  const edited = replacePlacement(committed, { ...defaultPlacement('crib'), x: 40, y: 15 });
  const draft = serializeLayoutDraft(edited, committed, { crib: 1 });
  assert.equal(readRoomEditor(''), false);
  assert.equal(readRoomEditor('?edit=0'), false);
  assert.equal(readRoomEditor('?night=1'), false);
  assert.equal(readRoomEditor('?edit=1'), true);
  assert.equal(readRoomEditor('edit=true'), true);
  assert.equal(withRoomEditorParam('?night=1', true), '?night=1&edit=1');
  assert.equal(withRoomEditorParam('?edit=1&night=1', false), '?night=1');
  assert.equal(withRoomEditorParam('?edit=1', false), '');
  const moved = replacePlacement(committed, { ...defaultPlacement('lamp'), x: 18 });
  assert.equal(layoutsEqual(visibleNurseryLayout(false, moved, committed), committed), true);
  assert.equal(layoutItem(visibleNurseryLayout(true, moved, committed), 'lamp').x, 18);
  const visitor = layoutForVisit('', draft, committed);
  const editing = layoutForVisit('?edit=1', draft, committed);
  assert.equal(layoutItem(visitor, 'crib').x, 0);
  assert.equal(layoutItem(editing, 'crib').x, 40);
  assert.equal(layoutItem(layoutForVisit('?edit=1', '{bad', committed), 'crib').x, 0);
  assert.equal(layoutItem(layoutForVisit('?edit=1', JSON.stringify({ version: 0, items: [{ id: 'crib', x: 80 }] }), committed), 'crib').x, 0);
  assert.equal(layoutItem(layoutForVisit('?edit=1', serializeNurseryLayout(edited), committed), 'crib').x, 0);
  const newer = replacePlacement(committed, { ...defaultPlacement('lamp'), x: 8 });
  assert.equal(layoutItem(layoutForVisit('?edit=1', draft, newer), 'crib').x, 0);
  assert.equal(layoutItem(parseNurseryLayout({ version: 2, items: [{ id: 'lamp', x: 40 }] }), 'lamp').x, 0);
});

test('a draft is stored against the committed layout and keeps both tabs’ edits', () => {
  const saved = new Map();
  const storage = {
    getItem: key => saved.get(key) ?? null,
    setItem: (key, value) => saved.set(key, value),
    removeItem: key => saved.delete(key),
  };
  const committed = defaultNurseryLayout();
  const layout = replacePlacement(committed, { ...defaultPlacement('mobile'), x: 5 });
  const wrote = writeLayoutDraft(storage, layout, committed, { mobile: 2 });
  assert.equal(wrote.saved, true);
  assert.equal(saved.has(NURSERY_LAYOUT_DRAFT_KEY), true);
  assert.equal(layoutItem(parseLayoutDraft(saved.get(NURSERY_LAYOUT_DRAFT_KEY), committed).layout, 'mobile').x, 5);
  const other = replacePlacement(committed, { ...defaultPlacement('lamp'), x: 14 });
  const merged = mergeLayoutDrafts({ layout, updated: { mobile: 2 } }, { layout: other, updated: { lamp: 4 } });
  assert.equal(layoutItem(merged.layout, 'mobile').x, 5);
  assert.equal(layoutItem(merged.layout, 'lamp').x, 14);
  const blocked = { getItem() { return null; }, setItem() { throw new Error('quota'); }, removeItem() {} };
  assert.equal(writeLayoutDraft(blocked, layout, committed, {}).saved, false);
  assert.equal(openLayoutStorage(() => { throw new Error('blocked'); }), null);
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
  const opposite = { x: anchor.cx - anchor.width / 2, y: anchor.cy - anchor.height / 2 };
  const dragged = { x: anchor.cx + anchor.width / 2, y: anchor.cy + anchor.height / 2 };
  const pointer = { x: opposite.x + (dragged.x - opposite.x) * 1.4, y: opposite.y + (dragged.y - opposite.y) * 1.4 };
  const resized = resizeFromCorner(origin, 2, pointer);
  const draggedWorld = applyMatrix(placementMatrix(anchor, resized), dragged.x, dragged.y);
  assert.ok(Math.abs(draggedWorld.x - pointer.x) < 0.01);
  assert.ok(Math.abs(draggedWorld.y - pointer.y) < 0.01);
  const oppositeWorld = applyMatrix(placementMatrix(anchor, resized), opposite.x, opposite.y);
  assert.ok(Math.abs(oppositeWorld.x - opposite.x) < 0.001);
  assert.ok(Math.abs(oppositeWorld.y - opposite.y) < 0.001);

  let layout = defaultNurseryLayout();
  const before = layoutItem(layout, 'lamp').z;
  layout = restackPlacement(layout, 'lamp', 'back');
  assert.equal(layoutItem(layout, 'lamp').z, layoutItem(defaultNurseryLayout(), 'crib').z);
  assert.equal(layoutItem(layout, 'crib').z, before);
  assert.equal(restackPlacement(layout, 'porthole', 'back'), layout);
  const beforeFoot = layoutItem(defaultNurseryLayout(), 'plush-foot').z;
  const beforeFrame = layoutItem(defaultNurseryLayout(), 'crib-frame').z;
  layout = restackPlacement(defaultNurseryLayout(), 'plush-foot', 'forward');
  assert.equal(layoutItem(layout, 'plush-foot').z, beforeFrame);
  assert.equal(layoutItem(layout, 'crib-frame').z, beforeFoot);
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
  assert.equal(itemHitShapes(defaultNurseryLayout(), 'crib').length, 2);
  assert.equal(surpriseFollowsDroid('surprise-costume-mixup'), true);
  assert.equal(surpriseFollowsDroid('surprise-welcome-home'), false);
  assert.equal(surpriseFollowsDroid('surprise-night-garden'), false);
  assert.equal(layoutsEqual(defaultNurseryLayout(), defaultNurseryLayout()), true);
});

test('RoomItem renders the placement transform the nursery uses', async () => {
  const source = readFileSync(new URL('../src/RoomPlacement.tsx', import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText
    .replace("from './nurseryRoomLayout'", `from '${new URL('../src/nurseryRoomLayout.ts', import.meta.url).href}'`);
  const file = new URL('./.room-item-render.mjs', import.meta.url);
  writeFileSync(file, compiled);
  try {
    const { RoomItem } = await import(file.href);
    const moved = replacePlacement(defaultNurseryLayout(), { ...defaultPlacement('porthole'), x: -30, y: 12 });
    const html = renderToStaticMarkup(createElement(RoomItem, { id: 'porthole', layout: moved }, createElement('circle', { cx: 727, cy: 177, r: 1 })));
    const transform = placementTransform(ROOM_ANCHORS.porthole, layoutItem(moved, 'porthole'));
    assert.match(html, new RegExp(`transform="${transform.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
    const identity = renderToStaticMarkup(createElement(RoomItem, { id: 'lamp', layout: defaultNurseryLayout() }, createElement('circle', { cx: 80, cy: 310, r: 1 })));
    assert.equal(identity.includes('transform='), false);
    assert.match(identity, /data-room-item="lamp"/);
  } finally {
    unlinkSync(file);
  }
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
