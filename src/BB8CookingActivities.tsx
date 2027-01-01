import './BB8CookingActivities.css';

function CookTag({ x, y, text, className }: { x: number; y: number; text: string; className?: string }) {
  const width = Math.max(48, text.length * 8.4 + 24);
  return <g className={className} transform={`translate(${x} ${y})`}>
    <rect x={-width / 2} y="-18" width={width} height="32" rx="14" fill="#f6edd4" stroke="#c4b48a" strokeWidth="2"/>
    <text y="4" textAnchor="middle" fill="#3d5248" fontSize="14">{text}</text>
  </g>;
}

export function CookingActivityProps({ id }: { id: string }) {
  if (id === 'pancake-flip') return <g className="bb8-cooking-props" aria-label="A folded pancake, then a second pancake that lands flat">
    <g transform="translate(608 408)">
      <ellipse cy="36" rx="62" ry="9" fill="#1c2824" opacity=".16"/>
      <ellipse cy="14" rx="54" ry="16" fill="#c4a06e" stroke="#f6ebc8" strokeWidth="3"/>
      <ellipse cy="10" rx="44" ry="11" fill="#d8b888"/>
      <path d="M50 12h38" stroke="#8d7351" strokeWidth="7" strokeLinecap="round"/>
      <g className="bb8-pancake-folded">
        <path d="M-30 2q22-22 46-6q-4 18-30 22q-24-2-16-16" fill="#e2a84a" stroke="#8d6230" strokeWidth="2.5"/>
        <path d="M-8-8q10 6 4 16" fill="none" stroke="#f6e0a8" strokeWidth="2"/>
      </g>
      <g className="bb8-pancake-flat">
        <ellipse cy="2" rx="32" ry="12" fill="#f0c056" stroke="#8d6230" strokeWidth="2.5"/>
        <circle cx="-10" cy="0" r="2.4" fill="#c4893a"/>
        <circle cx="9" cy="4" r="2" fill="#c4893a"/>
      </g>
      <g className="bb8-pancake-spatula">
        <path d="M-4-28h42" stroke="#e4d2a4" strokeWidth="5" strokeLinecap="round"/>
        <rect x="-26" y="-36" width="30" height="16" rx="3" fill="#7ea39c" stroke="#f6ebc8" strokeWidth="2"/>
      </g>
      <CookTag className="bb8-pancake-tag" x={6} y={-72} text="saved!"/>
    </g>
  </g>;
  if (id === 'jam-toast') return <g className="bb8-cooking-props" aria-label="Jam spread a little too far, then smoothed back to the edges">
    <g transform="translate(604 404)">
      <ellipse cy="40" rx="58" ry="8" fill="#1c2824" opacity=".14"/>
      <path d="M-40-20q0-24 40-24t40 24v40q0 18-40 18t-40-18z" fill="#e2b86a" stroke="#8d6230" strokeWidth="3"/>
      <path d="M-28-16q0-14 28-14t28 14v28q0 12-28 12t-28-12z" fill="#f6e2b4"/>
      <g className="bb8-jam-spread">
        <path d="M-34-2q20-18 52-6q18 16-6 30q-34 12-52-8q-8-12 6-16" fill="#c44758"/>
      </g>
      <g className="bb8-jam-tidy">
        <path d="M-24-10q0-10 24-10t24 10v20q0 10-24 10t-24-10z" fill="#d45362"/>
      </g>
      <g className="bb8-jam-knife">
        <path d="M20-30 46 10" stroke="#d7c297" strokeWidth="5" strokeLinecap="round"/>
        <path d="M14-36q12-4 18 8l-18 8z" fill="#eef4ee" stroke="#8d7351" strokeWidth="2"/>
      </g>
      <rect x="50" y="-6" width="24" height="30" rx="4" fill="#c44758" stroke="#f6ebc8" strokeWidth="2"/>
      <rect x="52" y="-16" width="20" height="12" rx="2" fill="#e7d3a4" stroke="#8d7351" strokeWidth="1.5"/>
      <CookTag className="bb8-jam-tag" x={-4} y={-78} text="for you"/>
    </g>
  </g>;
  if (id === 'measuring-cups') return <g className="bb8-cooking-props" aria-label="One cup of pretend flour, then half a cup">
    <g transform="translate(600 392)">
      <ellipse cy="56" rx="74" ry="8" fill="#1c2824" opacity=".14"/>
      <g className="bb8-measure-full">
        <path d="M-66 4h48l-5 42h-38z" fill="#f4efe2" stroke="#6f8f86" strokeWidth="3"/>
        <path d="M-18 16q16 2 14 18" fill="none" stroke="#6f8f86" strokeWidth="3.5"/>
        <rect className="bb8-measure-flour" x="-62" y="12" width="40" height="30" fill="#f7f3e4"/>
        <path d="M-62 14h40" stroke="#c4a56a" strokeWidth="2.5"/>
        <text x="-42" y="60" textAnchor="middle" fill="#3d5248" fontSize="13" fontWeight="700">1</text>
      </g>
      <g transform="translate(46 12)">
        <path d="M-26 2h36l-4 32h-28z" fill="#f4efe2" stroke="#6f8f86" strokeWidth="3"/>
        <path d="M10 12q14 2 12 16" fill="none" stroke="#6f8f86" strokeWidth="3"/>
        <rect className="bb8-measure-half" x="-22" y="16" width="28" height="14" fill="#f7f3e4"/>
        <path className="bb8-measure-line" d="M-22 16h28" stroke="#c4a56a" strokeWidth="2.5"/>
        <text x="-8" y="50" textAnchor="middle" fill="#3d5248" fontSize="13" fontWeight="700">½</text>
      </g>
      <g className="bb8-measure-check">
        <path d="M6-22 22 2" stroke="#8d7351" strokeWidth="3" strokeLinecap="round"/>
        <circle cx="4" cy="-26" r="6" fill="#e7d3a4" stroke="#8d7351" strokeWidth="1.5"/>
      </g>
      <CookTag className="bb8-measure-tag" x={2} y={-70} text="twice"/>
    </g>
  </g>;
  if (id === 'veggie-soup') return <g className="bb8-cooking-props" aria-label="A carrot, a pea, and a star noodle going into soup">
    <g transform="translate(608 398)">
      <ellipse cy="50" rx="62" ry="8" fill="#1c2824" opacity=".14"/>
      <path d="M-46-4h92q-4 50-46 50t-46-50" fill="#d08a55" stroke="#f6ebc8" strokeWidth="3"/>
      <ellipse cy="-4" rx="46" ry="11" fill="#f0c98a" stroke="#a47651" strokeWidth="2"/>
      <g className="bb8-soup-carrot">
        <path d="M-30-52q10 2 8 22l-12 4q-6-18 4-26" fill="#e07a3a" stroke="#8d4e28" strokeWidth="1.5"/>
        <path d="M-28-54q-8-12 4-14" stroke="#5f8a52" strokeWidth="2.5" fill="none"/>
      </g>
      <circle className="bb8-soup-pea" cx="6" cy="-48" r="7" fill="#7fb85f" stroke="#3f6a38" strokeWidth="1.5"/>
      <g className="bb8-soup-star">
        <path d="m28-58 4 9 10 1-8 6 2 10-8-5-8 5 2-10-8-6 10-1z" fill="#f0c45a" stroke="#8d6230" strokeWidth="1.5"/>
      </g>
      <g className="bb8-soup-spoon">
        <path d="M-4 6 14-40" stroke="#c4a57a" strokeWidth="5" strokeLinecap="round"/>
        <ellipse cx="18" cy="-46" rx="9" ry="7" fill="#f0e0b4" stroke="#8d7351" strokeWidth="2"/>
      </g>
      <path className="bb8-soup-steam" d="M-14-16q-8-14 0-26m22 26q-8-14 0-26" fill="none" stroke="#eee2c2" strokeWidth="2.5"/>
      <CookTag className="bb8-soup-tag" x={8} y={-92} text="stands!"/>
    </g>
  </g>;
  if (id === 'cookie-cutters') return <g className="bb8-cooking-props" aria-label="A star cutter, a moon cutter, and a kept blob that was meant to be a heart">
    <g transform="translate(604 404)">
      <ellipse cy="42" rx="82" ry="8" fill="#1c2824" opacity=".14"/>
      <ellipse cy="10" rx="76" ry="30" fill="#efd7a4" stroke="#c4a36a" strokeWidth="3"/>
      <g transform="translate(-40 -2)">
        <g className="bb8-cutter-star">
          <path d="m0-18 5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z" fill="#f4c56a" stroke="#8d6230" strokeWidth="3"/>
        </g>
      </g>
      <g transform="translate(0 0)">
        <g className="bb8-cutter-moon">
          <path d="M10-16a16 16 0 1 0 0 32a12 16 0 1 1 0-32" fill="#f0d48a" stroke="#8d6230" strokeWidth="3"/>
        </g>
      </g>
      <g transform="translate(42 4)">
        <g className="bb8-cutter-blob">
          <path d="M-14 2c-2-12 8-18 16-12c8-10 22-4 18 8c8 8-2 16-12 14c-10 6-24 2-22-10z" fill="#e0a14a" stroke="#8d6230" strokeWidth="2.5"/>
        </g>
      </g>
      <CookTag className="bb8-cutter-tag" x={34} y={-64} text="keep it"/>
    </g>
  </g>;
  if (id === 'lemonade-stand') return <g className="bb8-cooking-props" aria-label="A squeezed lemon, a stir, and one tiny cup of lemonade">
    <g transform="translate(604 394)">
      <ellipse cy="56" rx="74" ry="8" fill="#1c2824" opacity=".13"/>
      <rect x="-64" y="22" width="128" height="30" rx="4" fill="#c9a36a" stroke="#8d6230" strokeWidth="3"/>
      <path d="M-42 22v-20h84v20" fill="#efd39a" stroke="#8d6230" strokeWidth="2"/>
      <g className="bb8-lemon-squeeze">
        <ellipse cx="-30" cy="6" rx="17" ry="13" fill="#f0d045" stroke="#c4a024" strokeWidth="2"/>
        <path d="M-30-8v-7" stroke="#5f8a52" strokeWidth="2.5"/>
      </g>
      <g className="bb8-lemon-pitcher">
        <path d="M-10-30h40l-5 46h-30z" fill="#fff4c4" stroke="#c4a024" strokeWidth="3"/>
        <path d="M30-20q14 4 8 20" fill="none" stroke="#c4a024" strokeWidth="3"/>
        <path d="M-6-8h32v18h-32z" fill="#f0d045" opacity=".85"/>
        <g className="bb8-lemon-stir"><path d="M10-24v28" stroke="#8d7351" strokeWidth="3"/></g>
      </g>
      <g className="bb8-lemon-cup">
        <path d="M44 10h24l-3 24h-18z" fill="#fff8e4" stroke="#c4a024" strokeWidth="2"/>
        <path d="M46 16h20v12h-20z" fill="#f0d045"/>
      </g>
      <CookTag className="bb8-lemon-tag" x={44} y={-54} text="beep?"/>
    </g>
  </g>;
  if (id === 'pizza-night') return <g className="bb8-cooking-props" aria-label="Pizza dough with three toppings and one plain corner">
    <g transform="translate(606 406)">
      <ellipse cy="40" rx="64" ry="8" fill="#1c2824" opacity=".13"/>
      <g className="bb8-pizza-dough">
        <circle cy="-2" r="42" fill="#e8c98a" stroke="#8d6230" strokeWidth="3"/>
      </g>
      <circle cy="-2" r="32" fill="#d45345"/>
      <g className="bb8-pizza-topping"><circle cx="-14" cy="-12" r="6" fill="#f0d38a" stroke="#8d6230" strokeWidth="1.5"/></g>
      <g className="bb8-pizza-topping"><circle cx="10" cy="-16" r="6" fill="#7fb85f" stroke="#3f6a38" strokeWidth="1.5"/></g>
      <g className="bb8-pizza-topping"><circle cx="-2" cy="8" r="6" fill="#e07a3a" stroke="#8d4e28" strokeWidth="1.5"/></g>
      <g className="bb8-pizza-plain">
        <path d="M6 2A30 30 0 0 1 34 16L10 28z" fill="#f3ddb0" stroke="#8d6230" strokeWidth="2"/>
      </g>
      <CookTag className="bb8-pizza-tag" x={6} y={-74} text="plain ok"/>
    </g>
  </g>;
  if (id === 'birthday-cake') return <g className="bb8-cooking-props" aria-label="Two little cake layers, one candle, and a saved first slice">
    <g transform="translate(604 396)">
      <ellipse cy="54" rx="68" ry="8" fill="#1c2824" opacity=".14"/>
      <g className="bb8-cake-bottom">
        <ellipse cy="32" rx="42" ry="11" fill="#e7a978" stroke="#8d6230" strokeWidth="2"/>
        <rect x="-42" y="6" width="84" height="26" fill="#e7a978" stroke="#8d6230" strokeWidth="2"/>
        <ellipse cy="6" rx="42" ry="11" fill="#f6d2ae" stroke="#8d6230" strokeWidth="2"/>
      </g>
      <g className="bb8-cake-top">
        <ellipse cy="-10" rx="30" ry="9" fill="#f0c49c" stroke="#8d6230" strokeWidth="2"/>
        <rect x="-30" y="-30" width="60" height="20" fill="#f0c49c" stroke="#8d6230" strokeWidth="2"/>
        <ellipse cy="-30" rx="30" ry="9" fill="#fbe3cc" stroke="#8d6230" strokeWidth="2"/>
      </g>
      <g className="bb8-cake-candle">
        <rect x="-4" y="-56" width="8" height="24" rx="2" fill="#fff4c8" stroke="#8d6230" strokeWidth="1.5"/>
        <path className="bb8-cake-flame" d="M0-58q7 9 0 16q-7-7 0-16" fill="#f0c056" stroke="#c4842a" strokeWidth="1"/>
      </g>
      <g className="bb8-cake-slice">
        <path d="M48 20 84 8 76 40z" fill="#e7a978" stroke="#8d6230" strokeWidth="2"/>
        <path d="M52 18 76 10" stroke="#f6d2ae" strokeWidth="4"/>
      </g>
      <CookTag className="bb8-cake-tag" x={4} y={-88} text="for you"/>
    </g>
  </g>;
  if (id === 'washing-berries') return <g className="bb8-cooking-props" aria-label="Three pretend berries rinsed, dried, and lined up from biggest to smallest">
    <g transform="translate(600 402)">
      <ellipse cy="44" rx="76" ry="8" fill="#1c2824" opacity=".13"/>
      <path d="M-66-6h56l-5 38h-46z" fill="#7ea39c" stroke="#f6ebc8" strokeWidth="3"/>
      <ellipse cx="-38" cy="-6" rx="28" ry="8" fill="#d5ece6"/>
      <g className="bb8-berry-rinse">
        <circle cx="-50" cy="4" r="8" fill="#c44758" stroke="#8d2f3c" strokeWidth="1.5"/>
        <circle cx="-34" cy="8" r="6.5" fill="#d45362" stroke="#8d2f3c" strokeWidth="1.5"/>
        <circle cx="-22" cy="2" r="5" fill="#b43d4c" stroke="#8d2f3c" strokeWidth="1.5"/>
      </g>
      <path className="bb8-berry-drop" d="M-38-30q7 9 0 16q-7-7 0-16" fill="#d5ece6" stroke="#7ea39c" strokeWidth="1.5"/>
      <rect className="bb8-berry-towel" x="6" y="12" width="62" height="24" rx="4" fill="#f6edd4" stroke="#c4b48a" strokeWidth="2"/>
      <g className="bb8-berry-line">
        <circle cx="22" cy="8" r="9" fill="#c44758" stroke="#8d2f3c" strokeWidth="1.5"/>
        <circle cx="42" cy="10" r="7" fill="#d45362" stroke="#8d2f3c" strokeWidth="1.5"/>
        <circle cx="58" cy="12" r="5.5" fill="#b43d4c" stroke="#8d2f3c" strokeWidth="1.5"/>
      </g>
      <CookTag className="bb8-berry-tag" x={16} y={-64} text="lined up"/>
    </g>
  </g>;
  if (id === 'recipe-card') return <g className="bb8-cooking-props" aria-label="A recipe card followed one step at a time, then finished">
    <g transform="translate(606 388)">
      <ellipse cy="62" rx="50" ry="8" fill="#1c2824" opacity=".12"/>
      <g className="bb8-recipe-card">
        <rect x="-38" y="-54" width="76" height="102" rx="6" fill="#f6edd4" stroke="#8d7351" strokeWidth="3"/>
        <path d="M-24-36h48" stroke="#c4b48a" strokeWidth="3"/>
        <path d="M-24-20h42" stroke="#b7ab8d" strokeWidth="2.5"/>
        <path d="M-24-6h38" stroke="#b7ab8d" strokeWidth="2.5"/>
        <path d="M-24 8h44" stroke="#b7ab8d" strokeWidth="2.5"/>
        <path d="M-24 22h30" stroke="#b7ab8d" strokeWidth="2.5"/>
        <circle className="bb8-recipe-place" cx="-28" cy="-6" r="5.5" fill="#d45362"/>
        <path className="bb8-recipe-last" d="M-18 22h22" stroke="#5f8a52" strokeWidth="3"/>
      </g>
      <CookTag className="bb8-recipe-tag" x={6} y={-80} text="found it"/>
    </g>
  </g>;
  return null;
}
