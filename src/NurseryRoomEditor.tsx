import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from 'react';
import './NurseryRoomEditor.css';
import {
  NURSERY_LAYOUT_PATH,
  ROOM_ITEM_IDS,
  ROOM_ITEM_LABELS,
  SCENE_HEIGHT,
  SCENE_WIDTH,
  itemHandleCorners,
  itemHitShapes,
  itemsFrontToBack,
  layoutItem,
  movePlacement,
  pointerInItemSpace,
  replacePlacement,
  resizeFromCorner,
  restackPlacement,
  serializeNurseryLayout,
  type NurseryLayout,
  type ResizeCorner,
  type RoomItemId,
  type RoomPlacement,
  type RoomPoint,
} from './nurseryRoomLayout';

type Drag = {
  pointerId: number;
  kind: 'move' | 'resize';
  id: RoomItemId;
  origin: RoomPlacement;
  snapshot: NurseryLayout;
  start?: RoomPoint;
  corner?: ResizeCorner;
};

function clientToScene(svg: SVGSVGElement, clientX: number, clientY: number): RoomPoint | null {
  const matrix = svg.getScreenCTM();
  if (!matrix) return null;
  const point = svg.createSVGPoint();
  point.x = clientX;
  point.y = clientY;
  const local = point.matrixTransform(matrix.inverse());
  return { x: local.x, y: local.y };
}

export default function NurseryRoomEditor({ layout, committed, sceneRef, feedRef, onLayout, onMessage, onClose }: {
  layout: NurseryLayout;
  committed: NurseryLayout;
  sceneRef: RefObject<SVGSVGElement | null>;
  feedRef: RefObject<HTMLDivElement | null>;
  onLayout: (layout: NurseryLayout) => void;
  onMessage: (text: string) => void;
  onClose: () => void;
}) {
  const [selected, setSelected] = useState<RoomItemId>('crib');
  const [snap, setSnap] = useState(true);
  const [grid, setGrid] = useState(true);
  const [box, setBox] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  const drag = useRef<Drag | null>(null);
  const layoutRef = useRef(layout);
  const snapRef = useRef(snap);
  layoutRef.current = layout;
  snapRef.current = snap;

  useEffect(() => {
    const scene = sceneRef.current;
    const feed = feedRef.current;
    if (!scene || !feed) return;
    const update = () => {
      const matrix = scene.getScreenCTM();
      if (!matrix) return;
      const frame = feed.getBoundingClientRect();
      const origin = scene.createSVGPoint();
      const end = scene.createSVGPoint();
      end.x = SCENE_WIDTH;
      end.y = SCENE_HEIGHT;
      const start = origin.matrixTransform(matrix);
      const finish = end.matrixTransform(matrix);
      setBox({ left: start.x - frame.left, top: start.y - frame.top, width: finish.x - start.x, height: finish.y - start.y });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(scene);
    observer.observe(feed);
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    document.addEventListener('fullscreenchange', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
      document.removeEventListener('fullscreenchange', update);
    };
  }, [sceneRef, feedRef]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement && (target.tagName === 'INPUT' || target.tagName === 'SELECT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const current = layoutRef.current;
      const item = layoutItem(current, selected);
      const step = event.shiftKey ? 10 : 1;
      if (event.key === '[') { onLayout(restackPlacement(current, selected, 'back')); event.preventDefault(); return; }
      if (event.key === ']') { onLayout(restackPlacement(current, selected, 'forward')); event.preventDefault(); return; }
      const next = event.key === 'ArrowLeft' ? { ...item, x: item.x - step }
        : event.key === 'ArrowRight' ? { ...item, x: item.x + step }
          : event.key === 'ArrowUp' ? { ...item, y: item.y - step }
            : event.key === 'ArrowDown' ? { ...item, y: item.y + step }
              : null;
      if (!next) return;
      event.preventDefault();
      onLayout(replacePlacement(current, next));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onLayout, selected]);

  function scenePoint(event: { clientX: number; clientY: number }) {
    const scene = sceneRef.current;
    return scene ? clientToScene(scene, event.clientX, event.clientY) : null;
  }

  function beginMove(event: ReactPointerEvent<SVGPolygonElement>, id: RoomItemId) {
    if (drag.current && drag.current.pointerId !== event.pointerId) return;
    const point = scenePoint(event);
    if (!point) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    setSelected(id);
    drag.current = { pointerId: event.pointerId, kind: 'move', id, origin: layoutItem(layoutRef.current, id), start: point, snapshot: layoutRef.current };
  }

  function beginResize(event: ReactPointerEvent<HTMLButtonElement>, corner: ResizeCorner) {
    if (drag.current && drag.current.pointerId !== event.pointerId) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { pointerId: event.pointerId, kind: 'resize', id: selected, corner, origin: layoutItem(layoutRef.current, selected), snapshot: layoutRef.current };
  }

  function updateDrag(event: ReactPointerEvent<Element>) {
    const active = drag.current;
    const point = scenePoint(event);
    if (!active || active.pointerId !== event.pointerId || !point) return;
    const local = pointerInItemSpace(active.snapshot, active.id, point);
    const next = active.kind === 'move'
      ? movePlacement(active.origin, local.x - pointerInItemSpace(active.snapshot, active.id, active.start ?? point).x, local.y - pointerInItemSpace(active.snapshot, active.id, active.start ?? point).y, snapRef.current)
      : resizeFromCorner(active.origin, active.corner ?? 0, local);
    onLayout(replacePlacement(layoutRef.current, next));
  }

  function endDrag(event: ReactPointerEvent<Element>) {
    if (!drag.current || drag.current.pointerId !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    drag.current = null;
  }

  async function exportLayout() {
    const text = serializeNurseryLayout(layoutRef.current);
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'nurseryRoomLayout.json';
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    try {
      await navigator.clipboard.writeText(text);
      onMessage(`Copied the room layout. Paste it over ${NURSERY_LAYOUT_PATH} and commit it. A copy also downloaded.`);
    } catch {
      onMessage(`Downloaded nurseryRoomLayout.json. Paste it over ${NURSERY_LAYOUT_PATH} and commit it.`);
    }
  }

  const selectedItem = layoutItem(layout, selected);
  const handles = itemHandleCorners(layout, selected);
  const frontToBack = itemsFrontToBack(layout);
  const cursors = ['nwse-resize', 'nesw-resize', 'nwse-resize', 'nesw-resize'];

  return <div className="bb8-room-editor-layer">
    {box && <svg className="bb8-room-editor-scene" viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} style={{ left: box.left, top: box.top, width: box.width, height: box.height }} aria-hidden="true">
      {grid && <g>
        {Array.from({ length: SCENE_WIDTH / 40 + 1 }, (_, index) => <line key={`v${index}`} x1={index * 40} y1={0} x2={index * 40} y2={SCENE_HEIGHT} stroke="#f6f1e2" strokeWidth={1} opacity={.35}/>)}
        {Array.from({ length: Math.floor(SCENE_HEIGHT / 40) + 1 }, (_, index) => <line key={`h${index}`} x1={0} y1={index * 40} x2={SCENE_WIDTH} y2={index * 40} stroke="#f6f1e2" strokeWidth={1} opacity={.35}/>)}
      </g>}
      {[...frontToBack].reverse().flatMap(id => itemHitShapes(layout, id).map((corners, index) => {
        const points = corners.map(corner => `${corner.x},${corner.y}`).join(' ');
        return <polygon key={`${id}-${index}`} className="bb8-room-hit" data-room-hit={id} points={points} fill="rgba(255,255,255,0.001)" onPointerDown={event => beginMove(event, id)} onPointerMove={updateDrag} onPointerUp={endDrag} onPointerCancel={endDrag}/>;
      }))}
      <polygon points={handles.map(corner => `${corner.x},${corner.y}`).join(' ')} fill="none" stroke="#f3e2b4" strokeWidth={2} strokeDasharray="7 5" pointerEvents="none"/>
    </svg>}
    {box && handles.map((corner, index) => <button key={index} type="button" className="bb8-room-handle" style={{ left: box.left + (corner.x / SCENE_WIDTH) * box.width, top: box.top + (corner.y / SCENE_HEIGHT) * box.height, transform: 'translate(-50%, -50%)', cursor: cursors[index] }} aria-label={`Resize ${ROOM_ITEM_LABELS[selected]}`} onPointerDown={event => beginResize(event, index as ResizeCorner)} onPointerMove={updateDrag} onPointerUp={endDrag} onPointerCancel={endDrag}><span/></button>)}
    <div className="bb8-room-editor-bar" role="region" aria-label="Room editor">
      <strong>Room editor</strong>
      <button type="button" onClick={onClose}>Done</button>
      <select aria-label="Furniture" value={selected} onChange={event => setSelected(event.target.value as RoomItemId)}>
        {ROOM_ITEM_IDS.map(id => <option key={id} value={id}>{ROOM_ITEM_LABELS[id]}</option>)}
      </select>
      <button type="button" onClick={() => onLayout(replacePlacement(layout, { ...selectedItem, flip: !selectedItem.flip }))}>Flip</button>
      <button type="button" onClick={() => onLayout(restackPlacement(layout, selected, 'forward'))}>Bring forward</button>
      <button type="button" onClick={() => onLayout(restackPlacement(layout, selected, 'back'))}>Send back</button>
      <button type="button" onClick={() => onLayout(replacePlacement(layout, layoutItem(committed, selected)))}>Reset</button>
      <button type="button" onClick={() => onLayout(committed)}>Reset all</button>
      <button type="button" aria-pressed={snap} onClick={() => setSnap(value => !value)}>Snap</button>
      <button type="button" aria-pressed={grid} onClick={() => setGrid(value => !value)}>Grid</button>
      <button type="button" onClick={() => void exportLayout()}>Export</button>
      <p className="bb8-room-editor-readout">{ROOM_ITEM_LABELS[selected]} · x {Math.round(selectedItem.x)} · y {Math.round(selectedItem.y)} · {Math.round(selectedItem.scale * 100)}%{selectedItem.flip ? ' · flipped' : ''}</p>
      <p className="bb8-room-editor-note">Drag to move, corners to resize. Arrow keys nudge. This draft stays in your browser. Export copies {NURSERY_LAYOUT_PATH} for everyone else.</p>
    </div>
  </div>;
}
