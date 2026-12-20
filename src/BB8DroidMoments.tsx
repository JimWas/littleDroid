import type { DroidId } from './DroidProfiles';
import './BB8DroidMoments.css';

export function DroidSoloMomentProps({ id, resident }: { id: string; resident: DroidId }) {
  const shift = resident === 'bb9e' ? 'translate(158 6)' : undefined;
  if (id === 'bb8-antenna') return <g transform={shift} className="bb8-moment-antenna" aria-label="A slow circle until the mobile lines up with the window">
    <path className="bb8-antenna-circle" d="M430 168a78 78 0 0 1 96 0" fill="none" stroke="#f0d9a0" strokeWidth="4" strokeDasharray="8 7"/>
    <g className="bb8-antenna-align">
      <circle cx="548" cy="148" r="12" fill="#f0c56e" stroke="#fff4d2" strokeWidth="3"/>
      <path d="M548 160v28" stroke="#f6e7b8" strokeWidth="4"/>
    </g>
  </g>;
  if (id === 'bb8-rocks') return <g transform={shift} aria-label="One favorite pebble, shown again">
    <ellipse cx="612" cy="424" rx="34" ry="9" fill="#5f6a62" opacity=".35"/>
    <g className="bb8-rock-show">
      <ellipse cx="604" cy="404" rx="22" ry="16" fill="#c4b49a" stroke="#f3e6c4" strokeWidth="3"/>
      <path d="M592 400q10-8 20 0" fill="none" stroke="#efe2c4" strokeWidth="2"/>
    </g>
    <g className="bb8-rock-again"><rect x="628" y="352" width="62" height="26" rx="10" fill="#3d5248"/><text x="659" y="370" textAnchor="middle" fill="#f6ebc8" fontSize="14">again</text></g>
  </g>;
  if (id === 'bb8-bow') return <g transform={shift} aria-label="A proud bow that needs one more try">
    <path className="bb8-bow-ribbon" d="M418 318q60 42 120 0" fill="none" stroke="#f0c56e" strokeWidth="6"/>
    <path d="M468 338l10 16 10-16" fill="#f0c56e"/>
    <g className="bb8-bow-retry"><rect x="548" y="248" width="78" height="28" rx="12" fill="#3d5248"/><text x="587" y="267" textAnchor="middle" fill="#f6ebc8" fontSize="14">again</text></g>
  </g>;
  if (id === 'bb9e-watch') return <g transform={shift} aria-label="A quiet corner watch, then one small nod">
    <g transform="translate(368 392)">
      <rect x="-8" y="8" width="16" height="28" rx="4" fill="#d7c49a"/>
      <circle className="bb9e-watch-glow" cx="0" cy="0" r="16" fill="#f0d48a" stroke="#fff1c8" strokeWidth="2"/>
      <circle cx="0" cy="0" r="6" fill="#fff6d8"/>
    </g>
    <g className="bb9e-watch-nod"><rect x="548" y="228" width="64" height="28" rx="12" fill="#3d5248"/><text x="580" y="247" textAnchor="middle" fill="#f6ebc8" fontSize="14">safe</text></g>
  </g>;
  if (id === 'bb9e-stack') return <g transform={shift} aria-label="Three even blocks, straightened twice">
    {[0,1,2].map(i => <g key={i} className={i === 2 ? 'bb9e-stack-top' : undefined}>
      <rect x="392" y={400 - i * 30} width="42" height="28" rx="5" fill={['#8fb39a','#e0a878','#8eb8c4'][i]} stroke="#f6ebc8" strokeWidth="3"/>
    </g>)}
  </g>;
  if (id === 'bb9e-hello') return <g transform={shift} aria-label="A peek, a hide, and a small hello">
    <g className="bb9e-hello-peek">
      <path d="M318 420q10-78 74-70 16 36 6 74z" fill="#7fa58c" stroke="#e7f0d8" strokeWidth="4"/>
      <circle cx="356" cy="372" r="7" fill="#2f433b"/>
    </g>
    <g className="bb9e-hello-word"><rect x="548" y="236" width="70" height="28" rx="12" fill="#3d5248"/><text x="583" y="255" textAnchor="middle" fill="#f6ebc8" fontSize="14">hello</text></g>
  </g>;
  return null;
}

function Bubble({ x, y, text, className }: { x: number; y: number; text: string; className?: string }) {
  const width = Math.max(46, text.length * 12 + 22);
  return <g className={className} transform={`translate(${x} ${y})`}>
    <rect x={-width / 2} y="-18" width={width} height="32" rx="14" fill="#f6edd4" stroke="#c4b48a" strokeWidth="2"/>
    <text y="4" textAnchor="middle" fill="#3d5248" fontSize="16">{text}</text>
  </g>;
}

export function DroidSharedMomentProps({ id }: { id: string }) {
  if (id === 'playdate-mirror') return <g aria-label="BB-9E holds a pose and BB-8 copies it">
    <g transform="translate(480 318)">
      <rect x="-78" y="-46" width="70" height="78" rx="10" fill="#efe4c4" stroke="#c4b48a" strokeWidth="3"/>
      <circle cx="-43" cy="-22" r="10" fill="#7d8d78"/>
      <path d="M-43 -8v28m-16-12h32" stroke="#5d6d64" strokeWidth="4"/>
      <rect className="bb8-mirror-copy" x="8" y="-40" width="70" height="78" rx="10" fill="#f7e2cc" stroke="#d7a27d" strokeWidth="3"/>
      <circle cx="43" cy="-16" r="10" fill="#c48462"/>
      <path d="M43 -2v24m-18 4 36-10" stroke="#8d5a3e" strokeWidth="4"/>
    </g>
    <Bubble className="bb8-mirror-oops" x={480} y={268} text="almost"/>
  </g>;
  if (id === 'playdate-still') return <g aria-label="BB-9E holds still while BB-8 lasts three seconds">
    <circle cx="480" cy="292" r="32" fill="#f6edd4" stroke="#c4b48a" strokeWidth="4"/>
    <path d="M480 272v22l14 8" fill="none" stroke="#4d5c54" strokeWidth="4"/>
    <Bubble className="bb8-still-proud" x={430} y={338} text="3 sec!"/>
  </g>;
  if (id === 'playdate-bolt') return <g aria-label="A bolt found under the quilt, then lost again">
    <path d="M418 400q62-22 124 0v28q-62 16-124 0z" fill="#8eae9a" stroke="#e4edd4" strokeWidth="3"/>
    <g className="bb8-bolt-roll">
      <circle cx="480" cy="404" r="14" fill="#d5d0c2" stroke="#5c635c" strokeWidth="3"/>
      <path d="M480 394v20m-10-10h20" stroke="#5c635c" strokeWidth="3"/>
    </g>
  </g>;
  if (id === 'playdate-whisper') return <g aria-label="A loud try, then a quieter beep">
    <Bubble className="bb8-whisper-loud" x={400} y={286} text="BEEP"/>
    <Bubble className="bb8-whisper-soft" x={520} y={268} text="shh"/>
  </g>;
  if (id === 'playdate-race') return <g aria-label="A slow roll race where stopping first wins">
    <path d="M390 422h180" stroke="#f0e2b8" strokeWidth="5" strokeDasharray="10 8"/>
    <path d="M552 398v36" stroke="#f0c56e" strokeWidth="6"/>
    <Bubble className="bb8-race-stop" x={500} y={352} text="stop"/>
    <Bubble className="bb8-race-again" x={400} y={352} text="again?"/>
  </g>;
  if (id === 'playdate-ceiling') return <g aria-label="A flashlight and a paper moon on the ceiling">
    <circle className="bb8-ceiling-moon" cx="480" cy="156" r="28" fill="#f6e7b0" stroke="#fff6d8" strokeWidth="3"/>
    <circle cx="490" cy="148" r="8" fill="#e7d7a4"/>
    <path className="bb8-ceiling-beam" d="M466 300 452 188h56l-14 112z" fill="#f6e7b0" opacity=".34"/>
    <rect x="458" y="300" width="44" height="18" rx="6" fill="#e0c48a" stroke="#8d7a55" strokeWidth="3"/>
    <circle cx="492" cy="309" r="5" fill="#fff4c8"/>
    <Bubble className="bb8-ceiling-sound" x={548} y={248} text="♪"/>
  </g>;
  if (id === 'playdate-lineup') return <g aria-label="A careful plush lineup with one extra friend">
    {[0,1,2,3].map(i => <g key={i} transform={`translate(${432 + i * 24} 0)`}><g className={i === 3 ? 'bb8-lineup-extra' : undefined}>
      <ellipse cx="0" cy="392" rx="14" ry="11" fill={['#e0b48c','#b7cbb0','#d2bdd0','#efd08a'][i]} stroke="#f6ebc8" strokeWidth="2"/>
      <circle cx="0" cy="374" r="10" fill={['#ebc29c','#c9d8c2','#e0ccdc','#f6dfa0'][i]} stroke="#f6ebc8" strokeWidth="2"/>
      <circle cx="-3.5" cy="372" r="1.5" fill="#4d5c54"/><circle cx="3.5" cy="372" r="1.5" fill="#4d5c54"/>
    </g></g>)}
  </g>;
  return null;
}
