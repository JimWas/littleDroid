import type { ReactNode } from 'react';
import { ROOM_ANCHORS, layoutItem, placementTransform, type NurseryLayout, type RoomItemId } from './nurseryRoomLayout';

// An identity placement adds no transform, so the committed layout paints the original room.
// Once an item moves, a nested viewport travels with it. CSS transform-origins in this scene
// are resolved against the nearest SVG viewport, so routines keep their pivots.
export function RoomItem({ id, layout, children }: { id: RoomItemId; layout: NurseryLayout; children: ReactNode }) {
  const transform = placementTransform(ROOM_ANCHORS[id], layoutItem(layout, id));
  if (!transform) return <g data-room-item={id}>{children}</g>;
  return <g data-room-item={id} transform={transform}>
    <svg className="bb8-room-slot" x={0} y={0} width={960} height={650} viewBox="0 0 960 650" overflow="visible">{children}</svg>
  </g>;
}

export function RoomOffset({ id, layout, children }: { id: RoomItemId; layout: NurseryLayout; children: ReactNode }) {
  const transform = placementTransform(ROOM_ANCHORS[id], layoutItem(layout, id));
  return <g data-room-item={id} transform={transform}>{children}</g>;
}

export function RoomStack({ layers }: { layers: { key: string; z: number; node: ReactNode }[] }) {
  return [...layers].sort((a, b) => a.z - b.z || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0)).map(layer => <g key={layer.key}>{layer.node}</g>);
}
