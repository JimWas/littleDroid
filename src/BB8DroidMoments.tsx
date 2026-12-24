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
  if (id === 'bb8-name') return <g transform={shift} aria-label="A name tag with a backwards 8">
    <g className="bb8-name-card" transform="translate(604 368)">
      <rect x="-36" y="-28" width="78" height="52" rx="8" fill="#f7edd4" stroke="#c4b48a" strokeWidth="3"/>
      <text x="-4" y="8" textAnchor="middle" fill="#3d5248" fontSize="22">BB-</text>
      <g className="bb8-name-eight" transform="translate(26 2)">
        <circle cx="0" cy="-8" r="5" fill="none" stroke="#3d5248" strokeWidth="2.5"/>
        <circle cx="0" cy="7" r="8" fill="none" stroke="#3d5248" strokeWidth="2.5"/>
      </g>
    </g>
  </g>;
  if (id === 'bb8-yarn') return <g transform={shift} aria-label="A yarn ball and a gentle tangle">
    <circle cx="378" cy="412" r="26" fill="#e0a878" stroke="#f6ebc8" strokeWidth="3"/>
    <path d="M366 404q12-10 24 2" fill="none" stroke="#f6ebc8" strokeWidth="2"/>
    <path className="bb8-yarn-trail" d="M402 408q48-28 86 6 22 20-8 36-46 22-18-16" fill="none" stroke="#f0c56e" strokeWidth="6"/>
    <path className="bb8-yarn-loop" d="M430 368q42 10 28 52" fill="none" stroke="#f6dfa0" strokeWidth="5"/>
  </g>;
  if (id === 'bb8-shades') return <g transform={shift} aria-label="Sunglasses worn indoors">
    <g className="bb8-shades-wear" transform="translate(478 248)">
      <rect x="-34" y="-12" width="28" height="22" rx="8" fill="#2f433b" stroke="#f0d9a0" strokeWidth="3"/>
      <rect x="6" y="-12" width="28" height="22" rx="8" fill="#2f433b" stroke="#f0d9a0" strokeWidth="3"/>
      <path d="M-6 -2h12" stroke="#f0d9a0" strokeWidth="3"/>
    </g>
  </g>;
  if (id === 'bb9e-labels') return <g transform={shift} aria-label="Three labeled toys, the last label straightened twice">
    {[0,1,2].map(i => <g key={i} transform={`translate(${372 + i * 36} 0)`}>
      <rect x="-14" y="392" width="28" height="24" rx="6" fill={['#8fb39a','#e0a878','#8eb8c4'][i]} stroke="#f6ebc8" strokeWidth="2"/>
      <g className={i === 2 ? 'bb9e-label-last' : undefined}>
        <rect x="-16" y="368" width="32" height="16" rx="4" fill="#f7edd4" stroke="#c4b48a" strokeWidth="2"/>
      </g>
    </g>)}
  </g>;
  if (id === 'bb9e-crumb') return <g transform={shift} aria-label="One cookie crumb saved for later">
    <ellipse cx="392" cy="428" rx="34" ry="9" fill="#5f6a62" opacity=".3"/>
    <ellipse cx="392" cy="416" rx="32" ry="12" fill="#efe4c4" stroke="#c4b48a" strokeWidth="3"/>
    <circle className="bb9e-crumb-check" cx="392" cy="406" r="8" fill="#c48462" stroke="#f6ebc8" strokeWidth="2"/>
    <g className="bb9e-crumb-later"><rect x="418" y="352" width="62" height="26" rx="10" fill="#3d5248"/><text x="449" y="370" textAnchor="middle" fill="#f6ebc8" fontSize="14">later</text></g>
  </g>;
  if (id === 'bb9e-notes') return <g transform={shift} aria-label="A notebook note about one star">
    <circle className="bb9e-notes-star" cx="548" cy="132" r="11" fill="#f6e7b0" stroke="#fff6d8" strokeWidth="3"/>
    <g transform="translate(392 392)">
      <rect x="-32" y="-26" width="64" height="50" rx="5" fill="#f7edd4" stroke="#c4b48a" strokeWidth="3"/>
      <path d="M-18 -10h36M-18 2h28M-18 14h20" stroke="#8d7a55" strokeWidth="2"/>
      <path className="bb9e-notes-mark" d="M8 10l7 7 14-16" fill="none" stroke="#5d6d64" strokeWidth="3"/>
    </g>
  </g>;
  if (id === 'bb8-mitten') return <g transform={shift} aria-label="A tiny mitten worn as a hat">
    <g className="bb8-mitten-wear" transform="translate(478 214)">
      <path d="M-22 16q-8-28 8-36 18-8 28 8 8 12 2 28z" fill="#d98972" stroke="#f6ebc8" strokeWidth="3"/>
      <path className="bb8-mitten-thumb" d="M16 8q22 4 18 22-12 8-22-2" fill="#d98972" stroke="#f6ebc8" strokeWidth="3"/>
      <path d="M-16 14h28" stroke="#f6ebc8" strokeWidth="3"/>
    </g>
  </g>;
  if (id === 'bb8-ball') return <g transform={shift} aria-label="A soft ball that rolls away and comes back">
    <ellipse cx="430" cy="428" rx="70" ry="8" fill="#5f6a62" opacity=".22"/>
    <g className="bb8-ball-roll">
      <circle cx="392" cy="406" r="18" fill="#e0a878" stroke="#f6ebc8" strokeWidth="3"/>
      <path d="M382 400q10 8 20 0" fill="none" stroke="#f6ebc8" strokeWidth="2"/>
    </g>
    <g className="bb8-ball-look"><rect x="548" y="248" width="78" height="28" rx="12" fill="#3d5248"/><text x="587" y="267" textAnchor="middle" fill="#f6ebc8" fontSize="14">behind?</text></g>
  </g>;
  if (id === 'bb8-whisper') return <g transform={shift} aria-label="A careful whisper for the camera">
    <Bubble className="bb8-camera-soft" x={392} y={268} text="psst"/>
    <Bubble className="bb8-camera-loud" x={400} y={228} text="PSST"/>
    <Bubble className="bb8-camera-again" x={392} y={268} text="psst"/>
  </g>;
  if (id === 'bb8-planet') return <g transform={shift} aria-label="A wobbly circle that becomes Saturn">
    <g className="bb8-planet-card" transform="translate(612 372)">
      <rect x="-40" y="-36" width="80" height="72" rx="8" fill="#f7edd4" stroke="#c4b48a" strokeWidth="3"/>
      <circle cx="0" cy="-2" r="16" fill="none" stroke="#c48462" strokeWidth="3"/>
      <ellipse className="bb8-planet-ring" cx="0" cy="-2" rx="28" ry="8" fill="none" stroke="#d7a06d" strokeWidth="3"/>
    </g>
    <g className="bb8-planet-name"><rect x="548" y="292" width="78" height="28" rx="12" fill="#3d5248"/><text x="587" y="311" textAnchor="middle" fill="#f6ebc8" fontSize="14">Saturn</text></g>
  </g>;
  if (id === 'bb9e-button') return <g transform={shift} aria-label="A missing cardigan button, found and lined up">
    <g transform="translate(348 404)">
      <path d="M-38 -16h76v54h-76z" fill="#8eb8c4" stroke="#f6ebc8" strokeWidth="3"/>
      <path d="M-38 -16q38 20 76 0" fill="#6f9eac"/>
      <circle cx="-16" cy="12" r="7" fill="#f7edd4" stroke="#3d5248" strokeWidth="2"/>
      <circle cx="16" cy="12" r="7" fill="#f7edd4" stroke="#3d5248" strokeWidth="2"/>
      <circle cx="0" cy="30" r="7" fill="none" stroke="#3d5248" strokeWidth="2.5" strokeDasharray="4 3"/>
    </g>
    <g className="bb8-button-found">
      <circle cx="404" cy="430" r="9" fill="#f0c56e" stroke="#f6ebc8" strokeWidth="2"/>
    </g>
    <g className="bb9e-button-done"><rect x="300" y="348" width="70" height="26" rx="10" fill="#3d5248"/><text x="335" y="366" textAnchor="middle" fill="#f6ebc8" fontSize="14">found</text></g>
  </g>;
  if (id === 'bb9e-bookmark') return <g transform={shift} aria-label="A storybook with a ribbon checked twice">
    <g transform="translate(346 396)">
      <path d="M-46 -14q46-20 92 0v68q-46-16-92 0z" fill="#f7edd4" stroke="#c4b48a" strokeWidth="3"/>
      <path d="M0 -12v64" stroke="#c4b48a" strokeWidth="2"/>
      <path d="M-28 8h20M-28 22h16M16 8h20M16 22h14" stroke="#8d7a55" strokeWidth="2"/>
      <path className="bb9e-bookmark-ribbon" d="M24 -30v48l10-8 10 8v-48z" fill="#d06b62" stroke="#f6ebc8" strokeWidth="2"/>
    </g>
    <g className="bb9e-bookmark-again"><rect x="292" y="332" width="62" height="26" rx="10" fill="#3d5248"/><text x="323" y="350" textAnchor="middle" fill="#f6ebc8" fontSize="14">twice</text></g>
  </g>;
  if (id === 'bb9e-smudge') return <g transform={shift} aria-label="One smudge wiped from the porthole">
    <circle className="bb9e-smudge-spot" cx="548" cy="148" r="10" fill="#d7c49a" stroke="#f6ebc8" strokeWidth="2"/>
    <g className="bb9e-smudge-cloth" transform="translate(500 168)">
      <rect x="-16" y="-10" width="32" height="22" rx="6" fill="#efe4c4" stroke="#c4b48a" strokeWidth="3"/>
    </g>
    <circle className="bb9e-smudge-clear" cx="548" cy="148" r="6" fill="#fff6d8"/>
    <g className="bb9e-smudge-nod"><rect x="500" y="228" width="64" height="28" rx="12" fill="#3d5248"/><text x="532" y="247" textAnchor="middle" fill="#f6ebc8" fontSize="14">clear</text></g>
  </g>;
  if (id === 'one-crayon') return <g transform={shift} aria-label="One crayon drawing the same moon, then a star">
    <g className="bb8-crayon-page" transform="translate(348 368)">
      <rect x="-48" y="-40" width="96" height="80" rx="6" fill="#f7edd4" stroke="#c4b48a" strokeWidth="3"/>
      <path d="M-16 -6a18 18 0 1 0 10 28 14 14 0 1 1 -10 -28" fill="#f0d48a" stroke="#b8893e" strokeWidth="2.5"/>
      <path className="bb8-crayon-star" d="M22 6l4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1z" fill="#f0c56e" stroke="#a87432" strokeWidth="2"/>
    </g>
    <g className="bb8-crayon-stick" transform="translate(418 408)">
      <rect x="-7" y="-34" width="14" height="44" rx="4" fill="#d98972" stroke="#f6ebc8" strokeWidth="2"/>
      <path d="M-7 -34l7 -12 7 12" fill="#f7edd4" stroke="#c4b48a" strokeWidth="2"/>
    </g>
  </g>;
  if (id === 'runaway-bubble') return <g transform={shift} aria-label="A bubble that drifts off and gets caught">
    <g className="bb8-bubble-drift">
      <circle cx="352" cy="248" r="24" fill="#c5e7ef" stroke="#f7fbff" strokeWidth="4"/>
      <circle cx="342" cy="238" r="6" fill="#ffffff"/>
    </g>
    <g className="bb8-bubble-caught"><rect x="318" y="292" width="72" height="26" rx="10" fill="#3d5248"/><text x="354" y="310" textAnchor="middle" fill="#f6ebc8" fontSize="14">caught</text></g>
  </g>;
  if (id === 'passing-teddy') return <g transform={shift} aria-label="Teddy taking one turn, then another">
    <g className="bb8-teddy-pass" transform="translate(348 404)">
      <circle cx="-16" cy="-28" r="9" fill="#c49258" stroke="#f6ebc8" strokeWidth="2"/>
      <circle cx="16" cy="-28" r="9" fill="#c49258" stroke="#f6ebc8" strokeWidth="2"/>
      <circle cy="-16" r="20" fill="#d7b57d" stroke="#f6ebc8" strokeWidth="3"/>
      <ellipse cy="16" rx="24" ry="20" fill="#c9a56e" stroke="#f6ebc8" strokeWidth="3"/>
      <circle cx="-7" cy="-18" r="2.5" fill="#3d5248"/>
      <circle cx="7" cy="-18" r="2.5" fill="#3d5248"/>
      <ellipse cy="-10" rx="5" ry="3.5" fill="#8a6238"/>
    </g>
    <g className="bb8-teddy-turn"><rect x="300" y="328" width="78" height="26" rx="10" fill="#3d5248"/><text x="339" y="346" textAnchor="middle" fill="#f6ebc8" fontSize="14">your turn</text></g>
  </g>;
  if (id === 'matching-mittens') return <g transform={shift} aria-label="Two mittens set side by side">
    <g className="bb8-mitten-left" transform="translate(332 404)">
      <path d="M-18 18q-8-30 10-38 20-8 28 12 6 14-2 28z" fill="#d98972" stroke="#f6ebc8" strokeWidth="3"/>
      <path d="M16 8q20 4 14 20-12 8-20-2" fill="#d98972" stroke="#f6ebc8" strokeWidth="3"/>
      <path d="M-12 16h28" stroke="#f6ebc8" strokeWidth="3"/>
    </g>
    <g className="bb8-mitten-right" transform="translate(392 404)">
      <path d="M18 18q8-30-10-38-20-8-28 12-6 14 2 28z" fill="#e0a878" stroke="#f6ebc8" strokeWidth="3"/>
      <path d="M-16 8q-20 4-14 20 12 8 20-2" fill="#e0a878" stroke="#f6ebc8" strokeWidth="3"/>
      <path d="M-16 16h28" stroke="#f6ebc8" strokeWidth="3"/>
    </g>
    <g className="bb8-mitten-pair"><rect x="318" y="328" width="62" height="26" rx="10" fill="#3d5248"/><text x="349" y="346" textAnchor="middle" fill="#f6ebc8" fontSize="14">a pair</text></g>
  </g>;
  if (id === 'two-note-lullaby') return <g transform={shift} aria-label="Two notes, then a quieter lullaby">
    <g className="bb8-note-first" transform="translate(338 250)">
      <rect x="-28" y="-16" width="56" height="32" rx="14" fill="#f6edd4" stroke="#c4b48a" strokeWidth="2"/>
      <text y="5" textAnchor="middle" fill="#3d5248" fontSize="16">beep</text>
    </g>
    <g className="bb8-note-second" transform="translate(392 214)">
      <rect x="-28" y="-16" width="56" height="32" rx="14" fill="#f6edd4" stroke="#c4b48a" strokeWidth="2"/>
      <text y="5" textAnchor="middle" fill="#3d5248" fontSize="16">boop</text>
    </g>
    <g className="bb8-note-quiet" transform="translate(356 286)">
      <rect x="-28" y="-14" width="56" height="28" rx="12" fill="#f6edd4" stroke="#c4b48a" strokeWidth="2"/>
      <text y="5" textAnchor="middle" fill="#3d5248" fontSize="14">shh</text>
    </g>
  </g>;
  if (id === 'crooked-boat') return <g transform={shift} aria-label="A paper boat that sails too fast and floats again">
    <ellipse cx="356" cy="432" rx="62" ry="9" fill="#8eb8c4" opacity=".55"/>
    <g className="bb8-boat-sail" transform="translate(356 404)">
      <path d="M-36 10 L0 -28 L36 10 Z" fill="#f7edd4" stroke="#8d7a55" strokeWidth="3"/>
      <path className="bb8-boat-corner" d="M0 -28 L14 -8 L0 10" fill="#efe0b8" stroke="#8d7a55" strokeWidth="2"/>
      <path d="M-42 10h84l-10 14h-64z" fill="#e0c48a" stroke="#8d7a55" strokeWidth="2"/>
    </g>
    <g className="bb8-boat-fixed"><rect x="304" y="328" width="70" height="26" rx="10" fill="#3d5248"/><text x="339" y="346" textAnchor="middle" fill="#f6ebc8" fontSize="14">afloat</text></g>
  </g>;
  if (id === 'bb9e-crayons') return <g transform={shift} aria-label="Crayons lined up from shortest to longest">
    {[0,1,2,3].map(i => <g key={i} className={i === 3 ? 'bb9e-crayon-last' : undefined} transform={`translate(${332 + i * 26} 0)`}>
      <rect x="-8" y={422 - (24 + i * 10)} width="16" height={24 + i * 10} rx="3" fill={['#d98972','#e0a878','#8eb8c4','#8fb39a'][i]} stroke="#f6ebc8" strokeWidth="2"/>
      <path d={`M-8 ${422 - (24 + i * 10)} l8 -9 8 9`} fill="#f7edd4" stroke="#c4b48a" strokeWidth="2"/>
    </g>)}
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
  if (id === 'playdate-tent') return <g aria-label="A blanket tent that folds and gets raised again">
    <path className="bb8-tent-roof" d="M400 408 480 292 560 408" fill="#8eae9a" stroke="#e4edd4" strokeWidth="4"/>
    <path d="M424 408h112" stroke="#f6ebc8" strokeWidth="4"/>
  </g>;
  if (id === 'playdate-cookie') return <g aria-label="One cookie broken in half, then kept">
    <g className="bb8-cookie-left"><circle cx="456" cy="392" r="22" fill="#d7a06d" stroke="#f6ebc8" strokeWidth="3"/><circle cx="450" cy="386" r="3" fill="#8d5a3e"/><circle cx="462" cy="398" r="2.5" fill="#8d5a3e"/></g>
    <g className="bb8-cookie-right"><circle cx="508" cy="392" r="22" fill="#d7a06d" stroke="#f6ebc8" strokeWidth="3"/><circle cx="502" cy="386" r="3" fill="#8d5a3e"/><circle cx="514" cy="398" r="2.5" fill="#8d5a3e"/></g>
    <Bubble className="bb8-cookie-keep" x={480} y={338} text="keep"/>
  </g>;
  if (id === 'playdate-echo') return <g aria-label="A beep, then a quieter answer">
    <Bubble className="bb8-echo-first" x={392} y={268} text="beep"/>
    <Bubble className="bb8-echo-reply" x={548} y={248} text="beep"/>
  </g>;
  if (id === 'playdate-picture') return <g aria-label="An open book that settles on the star page">
    <path d="M424 352q56-18 112 0v58q-56-16-112 0z" fill="#f7edd4" stroke="#c4b48a" strokeWidth="3"/>
    <path d="M480 354v54" stroke="#c4b48a" strokeWidth="2"/>
    <path className="bb8-picture-star" d="M512 368l6 12 13 2-10 9 3 13-12-7-12 7 3-13-10-9 13-2z" fill="#e0a23a" stroke="#fff4d2" strokeWidth="2"/>
  </g>;
  if (id === 'playdate-map') return <g aria-label="A careful path with a heart in the middle">
    <rect x="430" y="348" width="100" height="72" rx="6" fill="#f7edd4" stroke="#c4b48a" strokeWidth="3"/>
    <path d="M444 404q18-28 28-8 12 22 36-18" fill="none" stroke="#7d8d78" strokeWidth="3"/>
    <path className="bb8-map-heart" d="M480 376q-16-14-10-22 8-6 10 6 2-12 10-6 6 8-10 22" fill="#d06b62" stroke="#f6ebc8" strokeWidth="2"/>
  </g>;
  if (id === 'playdate-pillow') return <g aria-label="A pillow with one sideways corner">
    <g className="bb8-pillow-square">
      <rect x="438" y="372" width="84" height="48" rx="14" fill="#d2bdd0" stroke="#f6ebc8" strokeWidth="3"/>
    </g>
    <Bubble className="bb8-pillow-perfect" x={480} y={338} text="perfect"/>
  </g>;
  if (id === 'playdate-oil') return <g aria-label="An oil can passed from BB-9E to BB-8 and back">
    <g className="bb8-oil-can">
      <rect x="462" y="372" width="36" height="42" rx="8" fill="#c4b49a" stroke="#5c635c" strokeWidth="3"/>
      <path d="M498 384h16l8-10" fill="none" stroke="#5c635c" strokeWidth="4"/>
      <rect x="470" y="360" width="20" height="14" rx="4" fill="#8d7a55"/>
    </g>
    <Bubble className="bb8-oil-sip" x={430} y={338} text="sip"/>
    <Bubble className="bb8-oil-back" x={548} y={338} text="back"/>
  </g>;
  if (id === 'playdate-string') return <g aria-label="A tangled string that leads to a paper star">
    <path d="M400 416q70-16 140 0v22q-70 12-140 0z" fill="#8eae9a" stroke="#e4edd4" strokeWidth="3"/>
    <path className="bb8-string-line" d="M418 408q36-28 62 4 18 22 46-8 16-18 40 6" fill="none" stroke="#f0c56e" strokeWidth="5"/>
    <path className="bb8-string-star" d="M548 368l6 12 13 2-10 9 3 13-12-7-12 7 3-13-10-9 13-2z" fill="#e0a23a" stroke="#fff4d2" strokeWidth="2"/>
    <Bubble className="bb8-string-found" x={480} y={332} text="star"/>
  </g>;
  if (id === 'playdate-flashlight') return <g aria-label="One flashlight traded between the storybook and the room">
    <path d="M424 360q56-18 112 0v52q-56-14-112 0z" fill="#f7edd4" stroke="#8d7a55" strokeWidth="4"/>
    <path d="M480 362v48" stroke="#c4b48a" strokeWidth="2"/>
    <path className="bb8-flash-beam" d="M462 292 430 360h100L498 292z" fill="#f6e7b0" opacity=".55"/>
    <g className="bb8-flash-light" transform="translate(480 292)">
      <rect x="-22" y="-8" width="44" height="18" rx="6" fill="#e0c48a" stroke="#8d7a55" strokeWidth="3"/>
      <circle cx="16" cy="1" r="5" fill="#fff4c8"/>
    </g>
    <Bubble className="bb8-flash-turn" x={548} y={332} text="your turn"/>
  </g>;
  if (id === 'playdate-socks') return <g aria-label="Two socks that make a pair">
    <g className="bb8-sock-left" transform="translate(418 396)">
      <path d="M-10 -28h22v34q20 5 20 20h-42q0-20 0-34z" fill="#d98972" stroke="#f6ebc8" strokeWidth="3"/>
      <path d="M-10 -10h22" stroke="#f6ebc8" strokeWidth="3"/>
    </g>
    <g className="bb8-sock-right" transform="translate(542 396)">
      <path d="M-10 -28h22v34q20 5 20 20h-42q0-20 0-34z" fill="#f0c56e" stroke="#f6ebc8" strokeWidth="3"/>
      <path d="M-10 -10h22" stroke="#8d7a55" strokeWidth="3"/>
    </g>
    <Bubble className="bb8-sock-pair" x={480} y={332} text="pair"/>
  </g>;
  return null;
}
