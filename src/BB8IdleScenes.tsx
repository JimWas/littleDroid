import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { DroidId } from './DroidProfiles';
import { IDLE_TIMING, PLANT_STORAGE_KEY, loadIdleWeather, parsePlant, plantProgress, readIdlePreview, seasonLook, waterPlant, type HolidayOutfit, type PlantStage, type SeasonLook, type WeatherLook, type WeatherSnapshot } from './BB8IdleBehaviors';
import './BB8IdleScenes.css';

const IdleSceneContext = createContext<{ look: WeatherLook | null; holiday: HolidayOutfit | null }>({ look: null, holiday: null });

export function IdleSceneProvider({ look, holiday, children }: { look: WeatherLook | null; holiday: HolidayOutfit | null; children: ReactNode }) {
  return <IdleSceneContext.Provider value={{ look, holiday }}>{children}</IdleSceneContext.Provider>;
}

function useIdleScene() { return useContext(IdleSceneContext); }

export function useIdleWeather(): WeatherSnapshot | null {
  const [snapshot, setSnapshot] = useState<WeatherSnapshot | null>(null);
  useEffect(() => {
    let cancelled = false;
    const load = () => { void loadIdleWeather().then(next => { if (!cancelled) setSnapshot(next); }); };
    load();
    const timer = window.setInterval(load, IDLE_TIMING.weatherRefreshMs);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, []);
  return snapshot;
}

function lensOf(resident: DroidId) {
  return resident === 'bb9e' ? { x: 464, y: 235 } : { x: 476, y: 235 };
}
function crownOf(resident: DroidId) {
  return resident === 'bb9e' ? { x: 464, y: 184 } : { x: 478, y: 190 };
}

function Star({ x, y, size = 8, fill = '#f0d7a0' }: { x: number; y: number; size?: number; fill?: string }) {
  return <path transform={`translate(${x} ${y}) scale(${size / 8})`} d="m0-8 2.2 5 5.4.6-4 3.6 1.2 5.4L0 3.4l-4.8 3.2 1.2-5.4-4-3.6 5.4-.6z" fill={fill}/>;
}

export function IdleHeadProps({ id, resident }: { id?: string; resident: DroidId }) {
  const { look, holiday } = useIdleScene();
  const lens = lensOf(resident);
  const crown = crownOf(resident);
  if (id === 'idle-sleepy') return <g className="bb8-idle-face" aria-label="Getting drowsy, dozing, then waking up">
    <g className="bb8-idle-yawn">
      <ellipse cx={lens.x} cy={lens.y} rx="22" ry="18" fill="none" stroke="#d7e3d4" strokeWidth="3"/>
      <text x={lens.x + 28} y={lens.y + 8} fill="#efe0bf" fontFamily="system-ui" fontSize="16">ahh</text>
    </g>
    <g className="bb8-idle-doze-lid">
      <circle cx={lens.x} cy={lens.y} r="20" fill="#586660"/>
      <path d={`M${lens.x - 13} ${lens.y}q13 7 26 0`} fill="none" stroke="#263831" strokeWidth="3" strokeLinecap="round"/>
    </g>
    <text className="bb8-idle-z" x={lens.x + 42} y={lens.y - 42} fill="#efe6cc" fontFamily="system-ui" fontSize="18">z</text>
    <text className="bb8-idle-z bb8-idle-z-2" x={lens.x + 64} y={lens.y - 64} fill="#efe6cc" fontFamily="system-ui" fontSize="26">z</text>
  </g>;
  if (id === 'idle-weather' && look === 'sunglasses') return <g transform={`translate(${lens.x} ${lens.y - 2})`} aria-label="Tiny sunglasses">
    <g className="bb8-idle-shades">
      <rect x="-22" y="-8" width="18" height="12" rx="3" fill="#24312e" stroke="#d5e0cf" strokeWidth="1.5"/>
      <rect x="4" y="-8" width="18" height="12" rx="3" fill="#24312e" stroke="#d5e0cf" strokeWidth="1.5"/>
      <path d="M-4-2h8M-22-2h-8m48 0h8" stroke="#d5e0cf" strokeWidth="2"/>
      <path d="M-18-6l6 2" stroke="#9fd0c4" strokeWidth="1.5"/>
    </g>
  </g>;
  if (id === 'idle-weather' && look === 'scarf') return <g transform={`translate(${lens.x} ${lens.y + 28})`} aria-label="A little warm scarf">
    <g className="bb8-idle-scarf">
      <path d="M-36-2q36 14 72 0 4 10-8 14-28 8-56 0-12-4-8-14z" fill="#d07a62"/>
      <path d="M-28 2h10m8 2h12m8 2h10" stroke="#f3d7c4" strokeWidth="3"/>
      <path d="M18 8q8 22 2 36" fill="none" stroke="#d07a62" strokeWidth="8" strokeLinecap="round"/>
      <path d="M28 10q10 18 4 34" fill="none" stroke="#e7b39a" strokeWidth="5" strokeLinecap="round"/>
    </g>
  </g>;
  if (id === 'idle-holiday' && holiday === 'santa') return <g transform={`translate(${crown.x} ${crown.y})`} aria-label="A Santa hat">
    <g className="bb8-idle-santa">
      <path d="M-34 8 2-34 36 6q-8 10-18 8-16 6-36 0-10 2-18-6z" fill="#c45b4e"/>
      <path d="M-40 6q40 16 80 0v10q-40 12-80 0z" fill="#f4efe2"/>
      <circle cx="8" cy="-36" r="8" fill="#f4efe2"/>
    </g>
  </g>;
  if (id === 'idle-holiday' && holiday === 'pumpkin') return <g transform={`translate(${crown.x - 4} ${crown.y + 8})`} aria-label="A tiny orange bow">
    <path d="M0 0q-16-12-22 2 10 6 22 2m0-4q16-12 22 2-10 6-22 2" fill="#e0923f"/>
    <circle r="4" fill="#f2c98a"/>
  </g>;
  if (id === 'idle-nightlight') return <g aria-label="A soft night-light glow">
    <circle className="bb8-night-glow" cx={lens.x} cy={lens.y} r="18" fill="#9fd4cc"/>
    <circle cx={lens.x - 4} cy={lens.y - 4} r="5" fill="#e8fff8" opacity=".55"/>
  </g>;
  if (id === 'idle-holiday' && holiday === 'party') return <g transform={`translate(${crown.x} ${crown.y})`} aria-label="A birthday party hat">
    <g className="bb8-idle-party">
      <path d="M-28 10 2-36 32 10q-30 8-60 0z" fill="#7ea7c0"/>
      <path d="M-16-2 2-28 20-2" fill="none" stroke="#f3e2b4" strokeWidth="4"/>
      <circle cx="4" cy="-36" r="6" fill="#f0c36e"/>
      <path d="M-34 8q30 12 68 0" fill="none" stroke="#f4efe2" strokeWidth="6"/>
    </g>
  </g>;
  return null;
}

function Umbrella() {
  return <g transform="translate(430 188)" aria-label="A little umbrella"><g className="bb8-idle-umbrella">
    <path d="M-40 8Q0-36 40 8" fill="#7ea8c4" stroke="#e7f1ea" strokeWidth="2"/>
    <path d="M-40 8q13-6 20 0 13-6 20 0 13-6 20 0 13-6 20 0" fill="#f6ead0"/>
    <path d="M0 8v42" stroke="#c6b48c" strokeWidth="3"/>
    <path d="M0 50q12 10 14-4" fill="none" stroke="#c6b48c" strokeWidth="3"/>
    <circle cy="-2" r="3" fill="#f0d7a4"/>
  </g></g>;
}
function Raindrops() {
  return <g aria-label="A few raindrops" fill="none" stroke="#d5ebe4" strokeWidth="2">
    <path d="M468 196l-3 14" opacity=".75"/><path d="M508 172l-3 16" opacity=".6"/>
    {[ [390, 160], [450, 148], [520, 170], [560, 190], [360, 210] ].map(([x, y], i) => <path key={i} className="bb8-idle-drop" d={`M${x} ${y}l-3 12`} style={{ animationDelay: `${i * 0.35}s` }}/>)}
  </g>;
}
function Snowflakes() {
  return <g aria-label="A little snow" fill="#f7f4ea">
    {[ [400, 168], [456, 150], [530, 176], [575, 210], [362, 214] ].map(([x, y], i) => <g key={i} className="bb8-idle-flake" style={{ animationDelay: `${i * 0.4}s` }}><path d={`M${x} ${y - 6}v12M${x - 5} ${y - 3}l10 6M${x - 5} ${y + 3}l10-6`} stroke="#f7f4ea" strokeWidth="1.6"/></g>)}
  </g>;
}
function SunSparkles() {
  return <g aria-label="Warm little sparkles">{[ [400, 176], [548, 168], [590, 230] ].map(([x, y], i) => <g key={i} className="bb8-idle-spark" style={{ animationDelay: `${i * 0.6}s` }}><Star x={x} y={y} size={10} fill="#f6e2ae"/></g>)}</g>;
}
function DustBunny() {
  return <g className="bb8-idle-dust" aria-label="A dust bunny floating by">
    <ellipse cx="430" cy="246" rx="20" ry="13" fill="#e8e1cd"/>
    <circle cx="414" cy="240" r="8" fill="#f3ecda"/>
    <circle cx="444" cy="238" r="7" fill="#f6f1e4"/>
    <circle cx="428" cy="232" r="6" fill="#fbf7ee"/>
    <circle cx="422" cy="246" r="1.5" fill="#6d7f72"/>
    <circle cx="432" cy="245" r="1.5" fill="#6d7f72"/>
    <path d="M420 252q5 4 10 0" stroke="#b5aa90" fill="none" strokeWidth="1.5"/>
    <path d="M408 250q-8 6-6 10M448 248q8 4 6 10" stroke="#ddd4bc" fill="none"/>
  </g>;
}
function Butterfly() {
  return <g className="bb8-idle-butterfly" aria-label="A butterfly">
    <ellipse className="bb8-idle-wing" cx="-16" cy="0" rx="18" ry="12" fill="#f0c3cf" stroke="#e7b7c6"/>
    <ellipse className="bb8-idle-wing bb8-idle-wing-right" cx="16" cy="0" rx="18" ry="12" fill="#d9c6ea" stroke="#cbb6e0"/>
    <ellipse cx="0" cy="1" rx="3" ry="9" fill="#5f7264"/>
    <path d="M-1-8q-5-8 0-11m2 11q5-8 0-11" stroke="#5f7264" fill="none" strokeWidth="1.6"/>
    <circle cx="-8" cy="-1" r="2" fill="#f7e7c2"/>
    <circle cx="8" cy="-1" r="2" fill="#f7e7c2"/>
  </g>;
}
function Ball() {
  return <g className="bb8-idle-ball" aria-label="A bouncing ball">
    <ellipse cy="22" rx="12" ry="3" fill="#5c6b60" opacity=".28"/>
    <circle r="16" fill="#e07a5c" stroke="#f6d8cc" strokeWidth="1.5"/>
    <path d="M-8-7a12 12 0 0 1 10-4" stroke="#fbe4da" fill="none" strokeWidth="2.5"/>
  </g>;
}
function Thought({ kind }: { kind: 'stars' | 'rey' | 'oil' }) {
  const label = kind === 'stars' ? 'A daydream of stars' : kind === 'rey' ? 'A daydream of Rey' : 'A daydream of an oil can';
  return <g className="bb8-idle-bubble" aria-label={label}>
    <ellipse cx="618" cy="186" rx="50" ry="34" fill="#f7f3e6" stroke="#d9d0b6" strokeWidth="2"/>
    <ellipse cx="576" cy="202" rx="20" ry="15" fill="#f7f3e6" stroke="#d9d0b6" strokeWidth="2"/>
    <circle cx="552" cy="226" r="6" fill="#f7f3e6" stroke="#d9d0b6"/>
    <circle cx="540" cy="244" r="3.5" fill="#f7f3e6" stroke="#d9d0b6"/>
    {kind === 'stars' && <g>{[[604, 180, 11], [632, 174, 8], [618, 198, 7]].map(([x, y, size]) => <Star key={`${x}-${y}`} x={x} y={y} size={size}/>)}</g>}
    {kind === 'rey' && <g>
      <path d="M612 168q-16-22 0-30 16 8 0 30" fill="#d8c4a0"/>
      <circle cx="612" cy="158" r="8" fill="#f0d8b8"/>
      <path d="M604 166h16l6 24h-28z" fill="#c9b48c"/>
      <path d="M634 148v40" stroke="#efe3c4" strokeWidth="3"/>
      <circle cx="634" cy="146" r="3" fill="#f2e2b4"/>
    </g>}
    {kind === 'oil' && <g>
      <path d="M604 176h24l5 20h-34z" fill="#d5dacd" stroke="#9aa394" strokeWidth="1.5"/>
      <path d="M628 178h18l3 7h-16" fill="#c5cbbd" stroke="#9aa394"/>
      <rect x="610" y="166" width="12" height="10" rx="2" fill="#efe8d4" stroke="#9aa394"/>
      <path d="M612 188h8" stroke="#8d978c" strokeWidth="2"/>
    </g>}
  </g>;
}
function JackOLantern() {
  return <g transform="translate(600 360)" aria-label="A little jack-o-lantern">
    <ellipse cx="0" cy="28" rx="28" ry="8" fill="#c4b48e" opacity=".45"/>
    <path d="M-24 10c-8-24 8-40 24-40s32 16 24 40c-6 16-42 16-48 0z" fill="#e08a3a" stroke="#f6d7b0" strokeWidth="2"/>
    <path d="M-2-32q8-12 4-18" stroke="#6e8f62" strokeWidth="3" fill="none"/>
    <path d="M-12-2l8 6 8-6M6-2l8 6 8-6" fill="#5c3a28"/>
    <path d="M-4 12h8l-4 8z" fill="#5c3a28"/>
    <path className="bb8-idle-glow" d="M-6 4h12" stroke="#f8e2a8" strokeWidth="2" opacity=".7"/>
  </g>;
}
function Present() {
  return <g transform="translate(602 372)" aria-label="A tiny present">
    <rect x="-16" y="-8" width="32" height="26" rx="3" fill="#c45b4e" stroke="#f3d7cc" strokeWidth="1.5"/>
    <path d="M0-8v26M-16 4h32" stroke="#f3e7c8" strokeWidth="3"/>
    <path d="M-6-8q-10-12 0-6 10-12 0 6z" fill="#f3e7c8"/>
  </g>;
}
function Confetti() {
  const bits = [[560, 160, '#f0c36e'], [640, 150, '#e07a5c'], [600, 130, '#7ea7c0'], [670, 190, '#f3e7c8'], [540, 200, '#d7c6ea']];
  return <g aria-label="A little birthday confetti">{bits.map(([x, y, fill], i) => <rect key={i} className="bb8-idle-confetti" x={Number(x)} y={Number(y)} width="7" height="4" rx="1" fill={String(fill)} transform={`rotate(${i * 18} ${x} ${y})`} style={{ animationDelay: `${i * 0.25}s` }}/>)}</g>;
}

function SeasonWindow({ look }: { look: SeasonLook }) {
  const leaves = ['#d07a4a', '#c45b4e', '#e0a15a', '#a85a3e'];
  return <svg x="607" y="73" width="240" height="208" viewBox="607 73 240 208" aria-label="The season outside the porthole">
    {look === 'leaves' && <>
      <path d="M690 150 q14 8 2 18 q-16-6-2-18" fill="#d07a4a"/><path d="M760 190 q12 8 2 16 q-14-6-2-16" fill="#c45b4e"/><path d="M810 140 q10 6 0 14 q-12-4 0-14" fill="#e0a15a"/>
      {[0, 1, 2, 3, 4, 5].map(i => <path key={i} className="bb8-leaf" d={`M${624 + (i * 32) % 190} 92 q10 6 4 16 q-12-4-4-16`} fill={leaves[i % 4]} style={{ animationDelay: `${i * 0.45}s` }}/>)}
    </>}
    {look === 'snow' && <>
      {[[700, 150], [760, 200], [820, 160]].map(([x, y]) => <g key={`${x}-${y}`} stroke="#f7f4ea" strokeWidth="1.5"><path d={`M${x} ${y - 6}v12 M${x - 5} ${y}h10 M${x - 4} ${y - 4}l8 8 M${x - 4} ${y + 4}l8-8`}/></g>)}
      {[0, 1, 2, 3, 4, 5, 6].map(i => <g key={i} className="bb8-season-snow" style={{ animationDelay: `${i * 0.35}s` }}><path d={`M${630 + (i * 27) % 180} ${110 + (i % 3) * 28} v8 M${626 + (i * 27) % 180} ${114 + (i % 3) * 28} h8`} stroke="#f7f4ea" strokeWidth="1.5"/></g>)}
    </>}
    {look === 'fireflies' && [[650, 140], [700, 180], [760, 130], [720, 220], [800, 190]].map(([x, y], i) => <g key={i} className="bb8-firefly-dot" style={{ animationDelay: `${i * 0.5}s` }}><circle cx={x} cy={y} r="7" fill="#efe6a4" opacity=".25"/><circle cx={x} cy={y} r="2.4" fill="#fff6c8"/></g>)}
    {look === 'blossoms' && <>
      <ellipse cx="700" cy="160" rx="7" ry="4" fill="#f3c3cf"/><ellipse cx="760" cy="200" rx="6" ry="3.5" fill="#f7d5cf"/><ellipse cx="820" cy="150" rx="6" ry="3.5" fill="#f3c3cf"/>
      {[0, 1, 2, 3, 4].map(i => <ellipse key={i} className="bb8-petal" cx={640 + i * 36} cy={100 + (i % 2) * 18} rx="6" ry="3.5" fill="#f3c3cf" style={{ animationDelay: `${i * 0.4}s` }}/>)}
      {[0, 1, 2].map(i => <path key={`r${i}`} className="bb8-spring-rain" d={`M${660 + i * 48} 150 l-3 14`} stroke="#d5ebe6" strokeWidth="2"/>)}
    </>}
    {look === 'breeze' && [0, 1, 2, 3, 4].map(i => <circle key={i} className="bb8-mote" cx={650 + i * 34} cy={130 + (i % 3) * 28} r={i % 2 ? 2.5 : 1.6} fill="#f6e2ae" style={{ animationDelay: `${i * 0.35}s` }}/>)}
  </svg>;
}
function PlantPal({ stage }: { stage: PlantStage }) {
  const height = [16, 30, 46, 62, 76][stage];
  return <g transform="translate(615 392)" aria-label="A potted plant he has been growing">
    <path d="M-20 18h40l-6 26h-28z" fill="#c4a07a" stroke="#efe0c4" strokeWidth="1.5"/>
    <ellipse cy="18" rx="20" ry="6" fill="#6d5340"/>
    <path d={`M0 16 V${14 - height}`} stroke="#6e9a62" strokeWidth="3" fill="none"/>
    {stage >= 1 && <ellipse cx="-9" cy={8 - height * 0.4} rx="8" ry="5" fill="#8fb56e"/>}
    {stage >= 2 && <ellipse cx="10" cy={4 - height * 0.55} rx="9" ry="5" fill="#7eaa62"/>}
    {stage >= 3 && <ellipse cy={-height * 0.82} rx="7" ry="4.5" fill="#9bc47a"/>}
    {stage >= 4 && <circle cx="1" cy={2 - height} r="6" fill="#f0b7c4"/>}
    <g className="bb8-plant-drops" stroke="#b7d7e4" strokeWidth="2" fill="none"><path d="M-30 2 l-3 12"/><path d="M-22 -8 l-3 12"/></g>
  </g>;
}
function useWateredPlant(active: boolean, previewStage: PlantStage | null): PlantStage {
  const [stage, setStage] = useState<PlantStage>(previewStage ?? 1);
  useEffect(() => {
    if (!active) return;
    const now = Date.now();
    let stored: string | null = null;
    try { stored = localStorage.getItem(PLANT_STORAGE_KEY); } catch { /* The plant still drinks without storage. */ }
    const watered = waterPlant(parsePlant(stored, now), now);
    try { localStorage.setItem(PLANT_STORAGE_KEY, JSON.stringify(watered)); } catch { /* Keep this visit in memory. */ }
    setStage(previewStage ?? plantProgress(watered, now).stage);
  }, [active, previewStage]);
  return stage;
}

function RadioHour() {
  return <g aria-label="A faraway radio signal">
    <g className="bb8-idle-radio-waves" fill="none" stroke="#f1dfb3" strokeWidth="3" strokeLinecap="round">
      <path d="M520 154q16-24 32 0"/>
      <path d="M534 126q24-32 48 0"/>
      <path d="M548 96q34-44 68 0"/>
    </g>
    <g className="bb8-idle-radio-notes" fill="#efd293" fontFamily="serif" fontSize="27">
      <text x="604" y="152">♪</text>
      <text x="628" y="200">♫</text>
    </g>
    <g className="bb8-idle-radio-dial" transform="translate(544 414)">
      <rect x="-32" y="-20" width="64" height="40" rx="8" fill="#d3b992" stroke="#8d7351" strokeWidth="3"/>
      <circle cx="-12" cy="0" r="10" fill="#7e968d"/>
      <rect x="5" y="-10" width="16" height="20" rx="2" fill="#f0deab" opacity=".8"/>
      <path d="M-20 24h40" stroke="#d3b992" strokeWidth="4" strokeLinecap="round"/>
    </g>
  </g>;
}

function BubbleWrap() {
  return <g aria-label="A sheet of bubble wrap">
    <rect x="600" y="356" width="142" height="82" rx="8" fill="#c8d8d3" fillOpacity=".25" stroke="#dbe8e2" strokeWidth="2"/>
    {Array.from({ length: 18 }, (_, index) => <circle key={index} className="bb8-idle-wrap-cell" cx={611 + (index % 6) * 23} cy={371 + Math.floor(index / 6) * 23} r="8" fill="#d7ebe6" fillOpacity=".3" stroke="#f0fbf7" strokeWidth="2" style={{ animationDelay: `${1.2 + index * 0.24}s` }}/>)}
    <text className="bb8-idle-wrap-word" x="690" y="336" fill="#f4ead0" fontFamily="system-ui" fontSize="17">pop!</text>
  </g>;
}

function ShadowPuppet() {
  return <g aria-label="A shadow rabbit on the wall">
    <circle cx="298" cy="208" r="118" fill="#f4e5b4" opacity=".1"/>
    <g className="bb8-idle-shadow-rabbit" fill="#25382f" opacity=".55">
      <ellipse cx="298" cy="238" rx="29" ry="39"/>
      <circle cx="298" cy="187" r="21"/>
      <ellipse cx="284" cy="151" rx="8" ry="25" transform="rotate(-12 284 151)"/>
      <ellipse cx="314" cy="151" rx="8" ry="25" transform="rotate(12 314 151)"/>
      <ellipse cx="281" cy="276" rx="15" ry="7"/>
      <ellipse cx="315" cy="276" rx="15" ry="7"/>
      <circle cx="357" cy="244" r="11"/>
    </g>
    <path className="bb8-idle-shadow-star" d="m397 116 4 11 11 4-11 4-4 11-4-11-11-4 11-4z" fill="#f0dca7" opacity=".7"/>
    <text className="bb8-idle-shadow-word" x="398" y="210" fill="#f2e4be" fontFamily="system-ui" fontSize="17">ha!</text>
  </g>;
}

function CloudWatchWindow() {
  return <svg x="607" y="73" width="240" height="208" viewBox="607 73 240 208" aria-label="Clouds drifting past the porthole">
    <g className="bb8-idle-clouds">
      <g className="bb8-idle-cloud bb8-idle-cloud-a" fill="#dfe8dd">
        <ellipse cx="668" cy="134" rx="34" ry="13"/>
        <circle cx="652" cy="126" r="13"/>
        <circle cx="674" cy="123" r="17"/>
        <ellipse cx="646" cy="114" rx="5" ry="12" transform="rotate(-18 646 114)"/>
        <ellipse cx="656" cy="113" rx="5" ry="12" transform="rotate(4 656 113)"/>
      </g>
      <g className="bb8-idle-cloud bb8-idle-cloud-b" fill="#e6ebdf">
        <ellipse cx="752" cy="190" rx="38" ry="15"/>
        <circle cx="738" cy="178" r="16"/>
        <circle cx="764" cy="177" r="19"/>
        <circle cx="744" cy="186" r="2.5" fill="#879380"/>
        <circle cx="754" cy="183" r="2.5" fill="#879380"/>
        <circle cx="764" cy="190" r="2.5" fill="#879380"/>
      </g>
      <g className="bb8-idle-cloud bb8-idle-cloud-c" fill="#dbe5db">
        <ellipse cx="662" cy="236" rx="32" ry="12"/>
        <circle cx="650" cy="228" r="11"/>
        <circle cx="671" cy="227" r="13"/>
        <path d="M642 226q15-20 30 0" fill="none" stroke="#dbe5db" strokeWidth="3"/>
      </g>
      <text className="bb8-idle-cloud-question" x="792" y="132" fill="#f2e7c4" fontFamily="system-ui" fontSize="21">?</text>
    </g>
  </svg>;
}

function RobinWindow() {
  return <svg x="607" y="73" width="240" height="208" viewBox="607 73 240 208" aria-label="A little robin at the porthole">
    <g className="bb8-idle-robin">
      <path d="M650 260q38-14 84-4" fill="none" stroke="#9a8c70" strokeWidth="4" strokeLinecap="round"/>
      <g className="bb8-idle-robin-bird">
        <ellipse cx="712" cy="244" rx="22" ry="14" fill="#c88e6c"/>
        <circle cx="695" cy="226" r="12" fill="#cf9874"/>
        <circle cx="690" cy="224" r="2.1" fill="#28372e"/>
        <path d="m684 230-13 4 13 4z" fill="#e7c46e"/>
        <path className="bb8-idle-robin-wing" d="M726 240q22-18 4-26q-16 1-22 17" fill="#a97556"/>
        <path d="M706 258l-12 8m24-5-6 10" stroke="#b47e5c" strokeWidth="3" strokeLinecap="round" fill="none"/>
      </g>
      <g className="bb8-idle-robin-notes" fill="#f4e8c4" fontFamily="serif" fontSize="19">
        <text x="662" y="210">♪</text>
        <text x="676" y="192">♫</text>
      </g>
    </g>
  </svg>;
}

function SomersaultTrail() {
  return <g aria-label="A somersault trail">
    <path className="bb8-idle-tumble-arc" d="M380 372q-22-86 46-126" fill="none" stroke="#ead4a9" strokeWidth="3" strokeDasharray="3 10" strokeLinecap="round"/>
    <path className="bb8-idle-tumble-arc" d="M594 364q24-82-22-130" fill="none" stroke="#ead4a9" strokeWidth="3" strokeDasharray="3 10" strokeLinecap="round"/>
    <g className="bb8-idle-tumble-stars" fill="#eddaa7">
      <path d="m604 208 4-10 4 10 10 4-10 4-4 10-4-10-10-4z"/>
      <path d="m358 258 3-8 3 8 8 3-8 3-3 8-3-8-8-3z"/>
    </g>
    <text className="bb8-idle-tumble-word" x="545" y="150" fill="#f1dfb5" fontFamily="system-ui" fontSize="18">wheee!</text>
  </g>;
}

function SnailVisit() {
  return <g aria-label="A tiny garden snail">
    <path className="bb8-idle-snail-trail" d="M672 450q-48-8-96 0" stroke="#d6dfc7" strokeWidth="4" strokeDasharray="1 13" strokeLinecap="round" fill="none"/>
    <g className="bb8-idle-snail">
      <ellipse cx="666" cy="440" rx="30" ry="9" fill="#d5ae88"/>
      <path d="M640 440q-12 2-16 8" fill="none" stroke="#d5ae88" strokeWidth="5" strokeLinecap="round"/>
      <path d="M628 434v-14m8 14v-18" stroke="#d5ae88" strokeWidth="2.5" strokeLinecap="round"/>
      <circle cx="628" cy="418" r="2.4" fill="#3d4a3f"/>
      <circle cx="636" cy="414" r="2.4" fill="#3d4a3f"/>
      <circle cx="668" cy="431" r="15" fill="#c69a75" stroke="#8d6a4d" strokeWidth="2.5"/>
      <path d="M668 431q-9-9 2-12q11 0 10 9q-1 9-10 6" fill="none" stroke="#8d6a4d" strokeWidth="2.5"/>
      <path d="M672 443q8 3 15 0" stroke="#c69a75" strokeWidth="4" fill="none" strokeLinecap="round"/>
    </g>
  </g>;
}

function Kite() {
  return <g aria-label="A tiny paper kite">
    <path className="bb8-idle-kite-string" d="M456 158C520 130 560 210 620 216" fill="none" stroke="#d6c8a7" strokeWidth="1.6"/>
    <g className="bb8-idle-kite">
      <path d="M620 170l30 44-30 44-30-44z" fill="#e3b48c" stroke="#f7e6c4" strokeWidth="2.5"/>
      <path d="M620 170v88m-30-44h60" stroke="#f7e6c4" strokeWidth="2"/>
      <path d="M620 258q-14 14 2 22q14 8 0 18" fill="none" stroke="#e9cfa2" strokeWidth="2.5"/>
      <path d="M618 280l-8 6m8-6 8 6M620 300l-8 6m8-6 8 6" stroke="#e6c196" strokeWidth="3"/>
    </g>
  </g>;
}

function JuggleBalls() {
  return <g aria-label="Three soft balls in the air">
    {[['#e6a98e', 552, 0], ['#a9c3b4', 614, 0.35], ['#e6cf8c', 676, 0.7]].map(([color, x, delay], index) => <g key={index} transform={`translate(${x} 300)`}>
      <g className="bb8-idle-juggle-ball" style={{ animationDelay: `${delay}s` }}>
        <circle r="13" fill={color as string} stroke="#f7ecd6" strokeWidth="2"/>
        <path d="M-6-3q6-6 11 0" stroke="#fff8e8" strokeWidth="2" fill="none"/>
      </g>
    </g>)}
    <text className="bb8-idle-juggle-word" x="606" y="132" fill="#f2e2b8" fontFamily="system-ui" fontSize="17">oops!</text>
  </g>;
}

function BookBalance() {
  return <g transform="translate(510 176) rotate(6)" aria-label="A storybook balanced on his dome">
    <g className="bb8-idle-book">
      <path d="M-52-15q26-7 52 2q26-9 52-2v30q-26-6-52 3q-26-9-52-3z" fill="#e9dec1" stroke="#b38660" strokeWidth="3"/>
      <path d="M0-13v30m-34-18q17-4 30 2m40-2q17-4 30 2" stroke="#b1a589" strokeWidth="1.6" fill="none"/>
    </g>
  </g>;
}

function TiptoeMarks() {
  return <g aria-label="Sneaky tiptoe marks">
    <g className="bb8-idle-tiptoe-marks" fill="none" stroke="#e5d3ad" strokeWidth="3" strokeLinecap="round">
      <path d="M372 424q-9 8-18 0"/>
      <path d="M374 402q-9 8-18 0"/>
      <path d="M584 424q9 8 18 0"/>
      <path d="M582 402q9 8 18 0"/>
    </g>
    <text className="bb8-idle-tiptoe-word" x="562" y="202" fill="#f0e1bd" fontFamily="system-ui" fontSize="17">shh…</text>
  </g>;
}

function MarbleRamp() {
  return <g aria-label="A marble rolling down a little ramp">
    <path d="M588 330 690 378" stroke="#c7a274" strokeWidth="10" strokeLinecap="round"/>
    <path d="M602 340v62m76-34v28" stroke="#a48660" strokeWidth="6" strokeLinecap="round"/>
    <path d="M584 402h124" stroke="#b49369" strokeWidth="8" strokeLinecap="round"/>
    <path d="M690 378l6 20" stroke="#c7a274" strokeWidth="5" strokeLinecap="round"/>
    <g className="bb8-idle-marble">
      <circle cx="600" cy="316" r="10" fill="#98b8bf" stroke="#f1ead6" strokeWidth="2"/>
      <path d="M594 312q6-5 11 0" stroke="#e5f0ed" strokeWidth="2" fill="none"/>
    </g>
    <g transform="translate(716 380)">
      <g className="bb8-idle-marble-bell">
        <path d="M-10 5q0-18 10-18t10 18z" fill="#dfc681" stroke="#a88b4d" strokeWidth="2"/>
        <circle cy="8" r="3" fill="#a88b4d"/>
      </g>
    </g>
    <g className="bb8-idle-marble-ring" fill="none" stroke="#e3cf9f" strokeWidth="2">
      <circle cx="716" cy="376" r="12"/>
      <circle cx="716" cy="376" r="19"/>
    </g>
  </g>;
}

function SnowGlobeArt() {
  return <g transform="translate(620 386)" aria-label="A snow globe">
    <ellipse cy="46" rx="36" ry="10" fill="#1c2824" opacity=".12"/>
    <g className="bb8-idle-snowglobe">
      <path d="M-34 34h68l-8 17h-52z" fill="#b8976d" stroke="#8f7352" strokeWidth="2"/>
      <rect x="-10" y="50" width="20" height="8" rx="2" fill="#a48662"/>
      <circle cy="-6" r="38" fill="#c7dedd" fillOpacity=".35" stroke="#e4eee6" strokeWidth="3"/>
      <path d="M-26-14q8-20 27-21" fill="none" stroke="#eff8ee" strokeWidth="3" opacity=".6"/>
      <path d="M-26 20q24 11 50 0" fill="#e6e4d0" opacity=".7"/>
      <circle cx="2" cy="15" r="8" fill="#f4f5ee"/>
      <circle cx="2" cy="3" r="5.5" fill="#f4f5ee"/>
      <circle cx="0" cy="2" r="1" fill="#52645a"/>
      <circle cx="4" cy="2" r="1" fill="#52645a"/>
      {Array.from({ length: 7 }, (_, index) => <circle key={index} className="bb8-idle-globe-flake" cx={-24 + (index * 13) % 46} cy={-26 + (index * 19) % 40} r={index % 2 ? 1.6 : 2.2} fill="#f8fbf4" style={{ animationDelay: `${index * 0.42}s` }}/>)}
    </g>
  </g>;
}

function TickleFeather() {
  return <g aria-label="A floating feather">
    <g className="bb8-idle-feather">
      <path d="M648 230q-36 22-58 30" stroke="#d6c7a1" strokeWidth="3" fill="none" strokeLinecap="round"/>
      <path d="M600 240q-30-34-26-61q31 10 44 42q-6 15-18 19z" fill="#e7d9bd" stroke="#bfad8d" strokeWidth="2"/>
      <path d="M578 189q18 24 24 48m-28-33 24 9m-18-24 20 11" stroke="#b5a17f" strokeWidth="1.6" fill="none"/>
    </g>
    <text className="bb8-idle-tickle-word" x="560" y="170" fill="#f2e6c4" fontFamily="system-ui" fontSize="18">hee-hee!</text>
  </g>;
}

// Seasons, the night-light sky, and porthole weather are drawn with the window so they follow it.
export function IdlePortholeProps({ id }: { id: string }) {
  if (id !== 'idle-season' && id !== 'idle-nightlight' && id !== 'idle-cloudwatch' && id !== 'idle-robin') return null;
  const preview = readIdlePreview(window.location.search);
  const season = preview?.season ?? seasonLook(new Date().getMonth() + 1, new Date().getHours());
  return <g className="bb8-idle-props" strokeLinecap="round" strokeLinejoin="round">
    {id === 'idle-season' && <SeasonWindow look={season}/>}
    {id === 'idle-nightlight' && <svg x="607" y="73" width="240" height="208" viewBox="607 73 240 208" aria-label="Stars and a shooting star">
      {[[660, 130], [710, 170], [760, 120], [800, 200], [690, 220]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 2 ? 1.6 : 1} fill="#f4efe0"/>)}
      <path className="bb8-shooting" d="M640 110 l46 18" stroke="#f7f1d8" strokeWidth="2"/>
    </svg>}
    {id === 'idle-cloudwatch' && <CloudWatchWindow/>}
    {id === 'idle-robin' && <RobinWindow/>}
  </g>;
}

export function IdleBehaviorProps({ id }: { id: string }) {
  const { look, holiday } = useIdleScene();
  const preview = readIdlePreview(window.location.search);
  const [chase] = useState<'butterfly' | 'ball'>(() => preview?.quarry ?? (Math.random() < 0.5 ? 'butterfly' : 'ball'));
  const [dream] = useState<'stars' | 'rey' | 'oil'>(() => preview?.dream ?? (['stars', 'rey', 'oil'] as const)[Math.floor(Math.random() * 3)]);
  const plantStage = useWateredPlant(id === 'idle-plant', preview?.plant ?? null);
  if (!id.startsWith('idle-')) return null;
  return <g className="bb8-idle-props" strokeLinecap="round" strokeLinejoin="round">
    {id === 'idle-sleepy' && <g className="bb8-idle-stretch-marks" aria-hidden="true">
      <path d="M392 300l-14-8m14 20-16 2m196-14 14-8m-14 20 16 2" stroke="#efe3c6" strokeWidth="3"/>
    </g>}
    {id === 'idle-weather' && look === 'umbrella' && <><Umbrella/><Raindrops/></>}
    {id === 'idle-weather' && look === 'scarf' && <Snowflakes/>}
    {id === 'idle-weather' && look === 'sunglasses' && <SunSparkles/>}
    {id === 'idle-weather' && !look && <g aria-label="Waiting on the weather report"><ellipse cx="600" cy="250" rx="26" ry="16" fill="#e7eef0" stroke="#c5d5d4"/><ellipse cx="622" cy="254" rx="16" ry="12" fill="#e7eef0" stroke="#c5d5d4"/></g>}
    {id === 'idle-dance' && <g className="bb8-idle-notes" fill="#f0d7a0" fontFamily="serif" fontSize="28" aria-label="A short little tune">
      <text x="560" y="250">♪</text><text x="600" y="210">♫</text><text x="390" y="230">♪</text>
    </g>}
    {id === 'idle-sneeze' && <><DustBunny/><text className="bb8-idle-achoo" x="348" y="176" fill="#f3e2c0" fontFamily="system-ui" fontSize="18">achoo!</text></>}
    {id === 'idle-chase' && <g className="bb8-idle-quarry">{chase === 'butterfly' ? <Butterfly/> : <Ball/>}</g>}
    {id === 'idle-holiday' && holiday === 'santa' && <Present/>}
    {id === 'idle-holiday' && holiday === 'pumpkin' && <JackOLantern/>}
    {id === 'idle-holiday' && holiday === 'party' && <Confetti/>}
    {id === 'idle-holiday' && !holiday && <g aria-label="No costume on an ordinary day"><rect x="575" y="300" width="46" height="54" rx="4" fill="#f3ead4" stroke="#c6b48e" strokeWidth="2"/><path d="M583 318h30M583 330h22" stroke="#c6b48e" strokeWidth="2"/><text x="598" y="348" textAnchor="middle" fill="#c45b4e" fontSize="16">?</text></g>}
    {id === 'idle-daydream' && <Thought kind={dream}/>}
    {id === 'idle-selfcare' && <g aria-label="Polishing his panels, then admiring a puddle">
      <g className="bb8-idle-cloth"><path d="M520 318h34l8 22-30 10-16-18z" fill="#9db8aa" stroke="#e5f0e4" strokeWidth="2"/><path d="M528 326h16" stroke="#e5f0e4" strokeWidth="2"/></g>
      <g className="bb8-idle-shine"><Star x={500} y={318} size={7}/><Star x={454} y={336} size={6} fill="#fff6dd"/></g>
      <g className="bb8-idle-puddle">
        <ellipse cx="575" cy="430" rx="62" ry="18" fill="#7eafb4" opacity=".7"/>
        <ellipse cx="575" cy="430" rx="36" ry="10" fill="#e7f6f4" opacity=".45"/>
        <circle cx="566" cy="428" r="10" fill="#f7f1e2" opacity=".9"/>
        <circle cx="566" cy="428" r="5" fill="#e09048"/>
        <circle cx="564" cy="426" r="2" fill="#fffaf0"/>
      </g>
    </g>}
    {id === 'idle-hiccups' && <text className="bb8-hic-word" x="360" y="190" fill="#f3e2c0" fontFamily="system-ui" fontSize="18">hic!</text>}
    {id === 'idle-sweep' && <g className="bb8-idle-broom" aria-label="A tiny broom">
      <path d="M600 360 l18 48" stroke="#c6b48e" strokeWidth="4"/>
      <path d="M608 404 l8 16 M616 400 l10 16 M624 404 l8 14" stroke="#d7c48a" strokeWidth="3"/>
      <path className="bb8-dust-puff" d="M560 430 q10-6 20 0" stroke="#e7e0cc" strokeWidth="3" fill="none"/>
    </g>}
    {id === 'idle-bubbles' && <g aria-label="Soap bubbles">
      {[[540, 390, 0], [590, 370, 2], [500, 400, 4]].map(([x, y, delay]) => <g key={x} className="bb8-soap" style={{ animationDelay: `${delay}s` }}><circle cx={x} cy={y} r="11" fill="#d7ecec" fillOpacity=".2" stroke="#e7f4f2" strokeWidth="1.5"/><path d={`M${Number(x) - 4} ${Number(y) - 3} l3-2`} stroke="#fff" strokeWidth="1.5"/></g>)}
      <g className="bb8-soap-pop"><circle cx="470" cy="168" r="9" fill="none" stroke="#e7f4f2" strokeWidth="1.5"/><path d="M462 160 l-6-6 M478 160 l6-6 M462 176 l-6 6 M478 176 l6 6" stroke="#f4efe0" strokeWidth="1.5"/></g>
    </g>}
    {id === 'idle-plant' && <PlantPal stage={plantStage}/>}
    {id === 'idle-doodle' && <g className="bb8-doodle-page" aria-label="A wobbly drawing">
      <rect x="548" y="300" width="70" height="58" rx="4" fill="#f6efd8" stroke="#d5c7a4" strokeWidth="2"/>
      <path className="bb8-doodle-line" d="M562 340c8-24 28-24 30-6 6-16 24-8 18 12-10 8-28 10-40 2" fill="none" stroke="#d07a62" strokeWidth="2.5"/>
    </g>}
    {id === 'idle-echo' && <g aria-label="A beep and its echo">
      <path className="bb8-echo-ring" d="M360 220 q22-16 40 0" fill="none" stroke="#efe3c4" strokeWidth="2"/>
      <path className="bb8-echo-ring bb8-echo-late" d="M376 236 q26-18 48 0" fill="none" stroke="#efe3c4" strokeWidth="2"/>
      <text className="bb8-echo-huh" x="400" y="200" fill="#f3e6c4" fontFamily="system-ui" fontSize="22">?</text>
    </g>}
    {id === 'idle-morning' && <g aria-label="A tiny cup of oil">
      <g className="bb8-oil-cup"><path d="M560 352 h28 l-4 22 h-20z" fill="#6d5340"/><ellipse cx="574" cy="352" rx="14" ry="4" fill="#3d2c22"/><ellipse cx="574" cy="352" rx="8" ry="2.5" fill="#e0a15a"/></g>
      <path className="bb8-morning-stretch" d="M400 300 l-16-10 M560 290 l16-10" stroke="#efe3c6" strokeWidth="3"/>
    </g>}
    {id === 'idle-bored' && <text className="bb8-bored-dots" x="390" y="200" fill="#efe3c6" fontFamily="system-ui" fontSize="22">…</text>}
    {id === 'idle-radio' && <RadioHour/>}
    {id === 'idle-bubblewrap' && <BubbleWrap/>}
    {id === 'idle-shadowpuppet' && <ShadowPuppet/>}
    {id === 'idle-somersault' && <SomersaultTrail/>}
    {id === 'idle-snail' && <SnailVisit/>}
    {id === 'idle-kite' && <Kite/>}
    {id === 'idle-juggle' && <JuggleBalls/>}
    {id === 'idle-bookbalance' && <BookBalance/>}
    {id === 'idle-tiptoe' && <TiptoeMarks/>}
    {id === 'idle-marble' && <MarbleRamp/>}
    {id === 'idle-snowglobe' && <SnowGlobeArt/>}
    {id === 'idle-tickle' && <TickleFeather/>}
  </g>;
}
