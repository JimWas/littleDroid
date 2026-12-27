import './BB8RepairActivities.css';

function RepairTag({ x, y, text, className }: { x: number; y: number; text: string; className?: string }) {
  const width = Math.max(48, text.length * 8.4 + 24);
  return <g className={className} transform={`translate(${x} ${y})`}>
    <rect x={-width / 2} y="-18" width={width} height="32" rx="14" fill="#f6edd4" stroke="#c4b48a" strokeWidth="2"/>
    <text y="4" textAnchor="middle" fill="#3d5248" fontSize="14">{text}</text>
  </g>;
}

export function RepairActivityProps({ id }: { id: string }) {
  if (id === 'tiny-solder') return <g className="bb8-repair-props" aria-label="A tiny soldering iron making a neat joint">
    <g transform="translate(606 410)">
      <ellipse cy="26" rx="47" ry="8" fill="#1c2824" opacity=".14"/>
      <rect x="-42" y="-18" width="84" height="48" rx="7" fill="#5a8875" stroke="#e1ddbc" strokeWidth="3"/>
      <path d="M-26-5h16v15h18M-26 14h34" fill="none" stroke="#c6d9a7" strokeWidth="2"/>
      <circle cx="-28" cy="-10" r="2.5" fill="#e1c487"/>
      <circle cx="24" cy="20" r="3" fill="#e1c487"/>
      <circle cx="-18" cy="22" r="2.2" fill="#b8ceb2"/>
      <g className="bb8-solder-iron">
        <rect x="-7" y="-72" width="14" height="36" rx="5" fill="#cf7e65" stroke="#f6ebc8" strokeWidth="2"/>
        <path d="M0-36v22" stroke="#c7c9bd" strokeWidth="4"/>
        <path d="M0-14l-3 11h6z" fill="#e0ded4"/>
      </g>
      <g className="bb8-solder-glow"><circle r="6" fill="#f7e6aa"/></g>
      <path className="bb8-solder-smoke" d="M12-12q8-10 0-20q-8-10 2-20" fill="none" stroke="#e5e7d2" strokeWidth="2" strokeLinecap="round"/>
      <text x="32" y="-34" fill="#f1dcaf" fontFamily="system-ui" fontSize="13">3… neat!</text>
    </g>
  </g>;
  if (id === 'laptop-checkup') return <g className="bb8-repair-props" aria-label="A toy laptop opened for a fan checkup">
    <g transform="translate(606 388)">
      <rect x="-52" y="-55" width="104" height="57" rx="6" fill="#d5d6c5" stroke="#f6ebc8" strokeWidth="3"/>
      <rect x="-43" y="-46" width="86" height="39" rx="3" fill="#263c35"/>
      <path d="M-35-35h30m-30 8h22m-30 8h35" stroke="#8eb59d" strokeWidth="2"/>
      <path d="M-58 2h116l18 49h-152z" fill="#cfd0bf" stroke="#f6ebc8" strokeWidth="3"/>
      <path d="M-44 13h42M-44 22h34" stroke="#a6a991" strokeWidth="3"/>
      <g transform="translate(27 25)">
        <circle r="15" fill="#354942" stroke="#eee0bb" strokeWidth="2"/>
        <g className="bb8-laptop-fan">
          <path d="M0-11q10 4 0 11q-10-4 0-11z" fill="#b9c8b9"/>
          <path d="M0-11q10 4 0 11q-10-4 0-11z" fill="#b9c8b9" transform="rotate(120)"/>
          <path d="M0-11q10 4 0 11q-10-4 0-11z" fill="#b9c8b9" transform="rotate(240)"/>
        </g>
        <circle r="3" fill="#e1cf9e"/>
      </g>
      <g className="bb8-laptop-screw" transform="translate(57 42)">
        <circle r="7" fill="#c9c4b2" stroke="#f6ebc8" strokeWidth="2"/>
        <path d="M-5 0h10M0-5v10" stroke="#7f8b7e" strokeWidth="2"/>
      </g>
      <g className="bb8-laptop-driver">
        <path d="M56 16 72-8" stroke="#b7ab8d" strokeWidth="5" strokeLinecap="round"/>
        <path d="M72-8 80-20" stroke="#c7c9bd" strokeWidth="3" strokeLinecap="round"/>
      </g>
      <RepairTag className="bb8-laptop-tag" x={30} y={-70} text="fan OK"/>
    </g>
  </g>;
  if (id === 'battery-sort') return <g className="bb8-repair-props" aria-label="Testing and sorting a handful of batteries">
    <g transform="translate(596 404)">
      <ellipse cy="38" rx="75" ry="9" fill="#1c2824" opacity=".13"/>
      <rect x="-64" y="-28" width="62" height="58" rx="8" fill="#c8b996" stroke="#f6ebc8" strokeWidth="3"/>
      <g className="bb8-battery-row">
        <rect x="-55" y="-18" width="36" height="14" rx="4" fill="#7fae8c" stroke="#f6ebc8" strokeWidth="2"/>
        <rect x="-19" y="-15" width="4" height="8" rx="1" fill="#e7dab5"/>
        <rect x="-55" y="-2" width="36" height="14" rx="4" fill="#cf9f70" stroke="#f6ebc8" strokeWidth="2"/>
        <rect x="-19" y="1" width="4" height="8" rx="1" fill="#e7dab5"/>
        <rect x="-55" y="14" width="36" height="14" rx="4" fill="#d9c28a" stroke="#f6ebc8" strokeWidth="2"/>
        <rect x="-19" y="17" width="4" height="8" rx="1" fill="#e7dab5"/>
      </g>
      <g className="bb8-battery-tester">
        <rect x="6" y="-30" width="62" height="52" rx="8" fill="#b6c5bc" stroke="#f6ebc8" strokeWidth="3"/>
        <rect x="15" y="-22" width="44" height="15" rx="3" fill="#294139"/>
        <text x="37" y="-11" textAnchor="middle" fill="#c4e9b9" fontFamily="monospace" fontSize="11">1.5V</text>
        <circle cx="37" cy="8" r="9" fill="#e3d5ae" stroke="#7e917c" strokeWidth="2"/>
        <path d="M37 8l5-5" stroke="#536e58" strokeWidth="2"/>
      </g>
      <path className="bb8-battery-pulse" d="M-12-6h14m-2-4 4 4-4 4" fill="none" stroke="#f0d48a" strokeWidth="2" strokeLinecap="round"/>
    </g>
  </g>;
  if (id === 'loose-wire') return <g className="bb8-repair-props" aria-label="Fixing a loose lamp wire one careful connection at a time">
    <g transform="translate(590 384)">
      <g className="bb8-wire-lamp">
        <path d="M-26-50h50l20 32h-90z" fill="#e7c58b" stroke="#f6ebc8" strokeWidth="3"/>
        <path d="M0-18v34" stroke="#c9b990" strokeWidth="4"/>
        <ellipse cy="18" rx="26" ry="6" fill="#c9b990" stroke="#f6ebc8" strokeWidth="2"/>
      </g>
      <circle className="bb8-wire-glow" cx="0" cy="-12" r="26" fill="#f8e6a1"/>
      <path d="M26 24q24 10 40 1" fill="none" stroke="#d8c9a5" strokeWidth="3"/>
      <g className="bb8-wire-plug">
        <rect x="58" y="20" width="15" height="10" rx="2" fill="#cbb491" stroke="#f6ebc8" strokeWidth="2"/>
        <path d="M73 25h8" stroke="#c7b58f" strokeWidth="2"/>
      </g>
      <rect x="83" y="17" width="18" height="16" rx="3" fill="#7e978d" stroke="#f6ebc8" strokeWidth="2"/>
      <path className="bb8-wire-spark" d="m96 6 5 8-7-1 5 9" fill="none" stroke="#f6df9d" strokeWidth="2"/>
      <RepairTag className="bb8-wire-tag" x={-38} y={-72} text="click!"/>
    </g>
  </g>;
  if (id === 'led-board') return <g className="bb8-repair-props" aria-label="A tiny LED board lighting up one pad at a time">
    <g transform="translate(602 406)">
      <ellipse cy="36" rx="69" ry="8" fill="#1c2824" opacity=".13"/>
      <rect x="-66" y="-20" width="132" height="46" rx="8" fill="#4c7d6d" stroke="#e9e1c3" strokeWidth="3"/>
      <path d="M-56 4h112M-44-13v17m40-17v17m40-17v17" fill="none" stroke="#bcd3a4" strokeWidth="2"/>
      {['#e6ab6d', '#93b9ae', '#d79b93', '#e4c787', '#a9b985'].map((fill, index) => <g key={fill}>
        <circle className="bb8-board-led" cx={-44 + index * 22} cy="-3" r="5.5" fill={fill} style={{ animationDelay: `${index * 0.5}s` }}/>
        <circle cx={-44 + index * 22} cy="-3" r="7.5" fill="none" stroke="#e9e1c3" strokeWidth="1.5"/>
      </g>)}
      <path className="bb8-board-probe" d="M76-46 34-10" stroke="#d7c297" strokeWidth="5" strokeLinecap="round"/>
      <circle cx="34" cy="-10" r="4" fill="#f0d48a"/>
      <RepairTag className="bb8-board-tag" x={28} y={-62} text="all lit!"/>
    </g>
  </g>;
  if (id === 'keyboard-key') return <g className="bb8-repair-props" aria-label="A missing keyboard B key found and clicked back into place">
    <g transform="translate(604 402)">
      <ellipse cy="35" rx="73" ry="8" fill="#1c2824" opacity=".13"/>
      <rect x="-62" y="-28" width="124" height="54" rx="8" fill="#d7d4c4" stroke="#f6ebc8" strokeWidth="3"/>
      {[0, 1, 2].map(row => Array.from({ length: 8 }, (_, col) => row === 1 && col === 4 ? null : <rect key={`${row}-${col}`} x={-54 + col * 13} y={-20 + row * 15} width="10" height="11" rx="2" fill="#ece5cd" stroke="#a89f86" strokeWidth="1"/>))}
      <g transform="translate(5 -4)">
        <g className="bb8-keycap">
          <rect x="-5" y="-6" width="10" height="11" rx="2" fill="#f0c56e" stroke="#8d7a55" strokeWidth="1.5"/>
          <text x="0" y="3" textAnchor="middle" fill="#3d5248" fontSize="9" fontWeight="700">B</text>
        </g>
      </g>
      <text className="bb8-keyboard-letter" x="70" y="-40" fill="#f1dcaf" fontFamily="system-ui" fontSize="17" fontWeight="700">B!</text>
    </g>
  </g>;
  return null;
}
