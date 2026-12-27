import './BB8SpaceActivities.css';

function SpaceTag({ x, y, text, className }: { x: number; y: number; text: string; className?: string }) {
  const width = Math.max(48, text.length * 8.4 + 24);
  return <g className={className} transform={`translate(${x} ${y})`}>
    <rect x={-width / 2} y="-18" width={width} height="32" rx="14" fill="#f6edd4" stroke="#c4b48a" strokeWidth="2"/>
    <text y="4" textAnchor="middle" fill="#3d5248" fontSize="14">{text}</text>
  </g>;
}

export function SpaceActivityProps({ id }: { id: string }) {
  if (id === 'balloon-rocket') return <g className="bb8-space-props" aria-label="A balloon rocket zooming along a string">
    <path d="M250 178Q470 157 722 162" fill="none" stroke="#d8c9a5" strokeWidth="2.5"/>
    <g transform="translate(286 155)">
      <g className="bb8-balloon-rocket">
        <path d="M-58 2h-24m88 12h-22M-60 15h-18" stroke="#f0d59d" strokeWidth="3" strokeLinecap="round" opacity=".8"/>
        <path d="M-34 0q0-20 34-20t34 20q0 20-34 20t-34-20" fill="#da8d73" stroke="#f6e7c4" strokeWidth="3"/>
        <path d="m-34 0-14-8v16z" fill="#da8d73" stroke="#f6e7c4" strokeWidth="2"/>
        <path d="M22-11q8 8 3 19" fill="none" stroke="#f6e7c4" strokeWidth="4" opacity=".5"/>
        <rect x="-8" y="15" width="18" height="10" rx="3" fill="#e5cc95" stroke="#8d7a55" strokeWidth="2"/>
      </g>
    </g>
    <SpaceTag className="bb8-balloon-rocket-tag" x={590} y={124} text="zoom!"/>
  </g>;
  if (id === 'moon-buggy') return <g className="bb8-space-props" aria-label="A tiny moon buggy rolling over a quilt crater">
    <ellipse cx="346" cy="454" rx="64" ry="11" fill="#1c2824" opacity=".18"/>
    <ellipse className="bb8-moon-buggy-crater" cx="410" cy="447" rx="15" ry="4" fill="#25342c" opacity=".35"/>
    <path d="M308 390v-33" stroke="#c8b890" strokeWidth="3"/>
    <path d="M308 357h24l-6 7 6 7h-24z" fill="#d47e65" stroke="#f6ebc8" strokeWidth="2"/>
    <g className="bb8-moon-buggy">
      <rect x="304" y="390" width="86" height="34" rx="10" fill="#c7b58f" stroke="#f6e7c4" strokeWidth="3"/>
      <rect x="324" y="370" width="48" height="20" rx="3" fill="#7c9aa4" stroke="#f6e7c4" strokeWidth="2"/>
      <path d="M340 370v20m16-20v20M324 380h48" stroke="#d7c297" strokeWidth="1.5"/>
      <circle cx="330" cy="432" r="17" fill="#6d7f7a" stroke="#efe0c1" strokeWidth="3"/>
      <circle cx="378" cy="432" r="17" fill="#6d7f7a" stroke="#efe0c1" strokeWidth="3"/>
      <circle cx="330" cy="432" r="6" fill="#d7c297"/>
      <circle cx="378" cy="432" r="6" fill="#d7c297"/>
      <circle cx="367" cy="403" r="3" fill="#d77f66"/>
    </g>
    <g className="bb8-moon-buggy-dust" fill="#f0e4c2"><circle cx="286" cy="448" r="3"/><circle cx="272" cy="441" r="2"/><circle cx="258" cy="449" r="2.5"/></g>
    <SpaceTag className="bb8-moon-buggy-tag" x={392} y={330} text="bump!"/>
  </g>;
  if (id === 'mission-control') return <g className="bb8-space-props" aria-label="A cardboard mission control panel counting down">
    <g transform="translate(302 340)">
      <rect width="102" height="78" rx="10" fill="#c9d4c6" stroke="#f6ebc8" strokeWidth="3"/>
      <rect x="10" y="10" width="46" height="27" rx="5" fill="#263c35"/>
      <text x="33" y="28" textAnchor="middle" fill="#c3edbc" fontFamily="monospace" fontSize="11">3·2·1</text>
      <circle className="bb8-mission-light" cx="70" cy="18" r="5" fill="#e8b16a" style={{ animationDelay: '0s' }}/>
      <circle className="bb8-mission-light" cx="85" cy="18" r="5" fill="#8fb39a" style={{ animationDelay: '.4s' }}/>
      <circle className="bb8-mission-light" cx="70" cy="31" r="5" fill="#d88d7c" style={{ animationDelay: '.8s' }}/>
      <circle className="bb8-mission-light" cx="85" cy="31" r="5" fill="#e0c48a" style={{ animationDelay: '1.2s' }}/>
      <rect x="12" y="48" width="76" height="8" rx="4" fill="#98aa94"/>
      <circle cx="31" cy="52" r="8" fill="#e5d5ae" stroke="#899a84" strokeWidth="2"/>
      <circle cx="51" cy="52" r="8" fill="#e5d5ae" stroke="#899a84" strokeWidth="2"/>
      <rect x="66" y="48" width="20" height="8" rx="3" fill="#778b78"/>
    </g>
    <g className="bb8-mission-signal" fill="none" stroke="#f0d59d" strokeWidth="2" strokeLinecap="round"><path d="M410 354q15-18 0-36"/><path d="M423 359q23-26 0-52"/></g>
    <SpaceTag className="bb8-mission-tag" x={350} y={304} text="liftoff!"/>
  </g>;
  if (id === 'space-snack') return <g className="bb8-space-props" aria-label="A star biscuit floating in zero gravity">
    <g transform="translate(606 296)">
      <ellipse className="bb8-space-snack-orbit" rx="61" ry="19" fill="none" stroke="#e3d2a5" strokeWidth="2" strokeDasharray="3 8" transform="rotate(-18)"/>
      <g className="bb8-space-snack">
        <path d="m0-27 7 17 18 2-14 12 4 18L0 13l-15 9 4-18-14-12 18-2z" fill="#e8c37f" stroke="#f6e8c4" strokeWidth="3"/>
        <circle cx="-5" cy="-6" r="1.7" fill="#b98f55"/>
        <circle cx="7" cy="2" r="1.7" fill="#b98f55"/>
        <circle cx="-1" cy="8" r="1.5" fill="#b98f55"/>
      </g>
    </g>
    <g className="bb8-space-snack-trail" fill="#f0e4c2"><circle cx="528" cy="341" r="2.5"/><circle cx="512" cy="330" r="2"/><circle cx="500" cy="343" r="1.6"/></g>
    <SpaceTag className="bb8-space-snack-tag" x={604} y={378} text="got it!"/>
  </g>;
  if (id === 'moon-boots') return <g className="bb8-space-props" aria-label="Oversized cardboard moon boots taking one giant hop">
    <g transform="translate(310 402)">
      <g className="bb8-moon-boot-left">
        <path d="M-20-36h30v30q0 12 18 18q16 5 14 18h-62q-4-18 0-66z" fill="#e7c991" stroke="#f6ebc8" strokeWidth="3"/>
        <path d="M-20-18h30m-30 12h30" stroke="#c9a76c" strokeWidth="2"/>
        <path d="M-24 28h64" stroke="#8f7c5b" strokeWidth="5"/>
      </g>
    </g>
    <g transform="translate(368 390)">
      <g className="bb8-moon-boot-right">
        <path d="M-20-36h30v30q0 12 18 18q16 5 14 18h-62q-4-18 0-66z" fill="#e0bb84" stroke="#f6ebc8" strokeWidth="3"/>
        <path d="M-20-18h30m-30 12h30" stroke="#c9a76c" strokeWidth="2"/>
        <path d="M-24 28h64" stroke="#8f7c5b" strokeWidth="5"/>
      </g>
    </g>
    <g className="bb8-moon-boot-prints" fill="#d7c8a5">
      <ellipse className="bb8-moon-boot-print" cx="454" cy="447" rx="12" ry="5" style={{ animationDelay: '0s' }}/>
      <ellipse className="bb8-moon-boot-print" cx="513" cy="430" rx="11" ry="4.5" style={{ animationDelay: '.45s' }}/>
      <ellipse className="bb8-moon-boot-print" cx="569" cy="447" rx="12" ry="5" style={{ animationDelay: '.9s' }}/>
    </g>
    <SpaceTag className="bb8-moon-boot-tag" x={562} y={278} text="one giant step"/>
  </g>;
  if (id === 'galaxy-jar') return <g className="bb8-space-props" aria-label="A jar with a tiny swirling galaxy inside">
    <g transform="translate(610 382)">
      <ellipse cy="51" rx="34" ry="8" fill="#1c2824" opacity=".14"/>
      <rect x="-26" y="-54" width="52" height="11" rx="4" fill="#c2a274" stroke="#8d7351" strokeWidth="2"/>
      <rect x="-30" y="-46" width="60" height="84" rx="13" fill="#c8ded8" fillOpacity=".22" stroke="#e4eee6" strokeWidth="3"/>
      <circle cy="6" r="23" fill="#44456f" opacity=".68"/>
      <g className="bb8-galaxy-swirl">
        <path d="M0 6q9-12 18-4q11 12-8 20q-21 10-30-7q-9-22 19-30q30-8 35 18" fill="none" stroke="#cab9e8" strokeWidth="3.5" strokeLinecap="round"/>
        <circle cx="17" cy="-2" r="2" fill="#f8e5a3"/>
        <circle cx="-14" cy="4" r="1.6" fill="#f8e5a3"/>
        <circle cx="2" cy="17" r="1.4" fill="#efd79f"/>
      </g>
      <path d="M-22-22q10-20 28-22" fill="none" stroke="#f4fbf8" strokeWidth="3" opacity=".5"/>
      <path d="M-38 26q8 10-8 8m52-16q12 8 0 16" fill="none" stroke="#d7e8e2" strokeWidth="2" opacity=".45"/>
    </g>
    <SpaceTag className="bb8-galaxy-jar-tag" x={610} y={324} text="wow…"/>
  </g>;
  if (id === 'rocket-launch') return <g className="bb8-space-props" aria-label="A tiny rocket lifting off past the porthole">
    <path className="bb8-rocket-launch-trail" d="M620 262Q655 205 704 152" fill="none" stroke="#f3dfac" strokeWidth="4" strokeDasharray="3 9" strokeLinecap="round"/>
    <g transform="translate(638 246)">
      <g className="bb8-rocket-ship">
        <path d="M0-24q16 15 13 34l-13 8-13-8q-3-19 13-34z" fill="#e8c6a1" stroke="#f6ebc8" strokeWidth="3"/>
        <circle cy="-2" r="4" fill="#8db9b5"/>
        <path d="M-8 16q-10 8-11 14q10-2 12-9M8 16q10 8 11 14q-10-2-12-9" fill="#d78b6e" stroke="#f6ebc8" strokeWidth="2"/>
        <path className="bb8-rocket-flame" d="M0 22q8 15 0 25q-8-10 0-25" fill="#f0c56e"/>
      </g>
    </g>
    <g className="bb8-rocket-sparks" fill="#f6e3b0">
      <circle cx="690" cy="122" r="3"/><circle cx="722" cy="101" r="2"/><circle cx="744" cy="130" r="2.5"/><circle cx="665" cy="104" r="2"/>
    </g>
  </g>;
  return null;
}
