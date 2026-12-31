import { useEffect, useRef, useState } from 'react';
import { DroidAvatar } from './DroidAvatar';
import { BB9EDefs } from './BB9EModel';
import { droidProfiles, type DroidId } from './DroidProfiles';
import {
  violinFingerLabel,
  violinLocation,
  violinLocations,
  violinNoteNames,
  violinRows,
  violinSpots,
  violinStrings,
  type ViolinSpot,
} from './ViolinNotes';
import './ViolinLesson.css';

type Stage = 'strings' | 'map' | 'hunt';
type ViolinVoice = { stop: () => void };

function startViolinTone(context: AudioContext, frequency: number, duration: number): ViolinVoice {
  const now = context.currentTime;
  const out = context.createGain();
  out.gain.setValueAtTime(0.0001, now);
  out.gain.exponentialRampToValueAtTime(0.18, now + 0.06);
  out.gain.linearRampToValueAtTime(0.14, now + 0.25);
  out.gain.linearRampToValueAtTime(0.12, now + Math.max(0.35, duration - 0.15));
  out.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  out.connect(context.destination);

  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = Math.min(4600, frequency * 5.5);
  filter.Q.value = 0.7;
  filter.connect(out);

  const saw = context.createOscillator();
  saw.type = 'sawtooth';
  saw.frequency.value = frequency;
  const sawGain = context.createGain();
  sawGain.gain.value = 0.5;
  saw.connect(sawGain).connect(filter);

  const tri = context.createOscillator();
  tri.type = 'triangle';
  tri.frequency.value = frequency;
  tri.detune.value = 5;
  const triGain = context.createGain();
  triGain.gain.value = 0.42;
  tri.connect(triGain).connect(filter);

  const upper = context.createOscillator();
  upper.type = 'sine';
  upper.frequency.value = frequency * 2;
  const upperGain = context.createGain();
  upperGain.gain.value = 0.06;
  upper.connect(upperGain).connect(filter);

  const vibrato = context.createOscillator();
  vibrato.type = 'sine';
  vibrato.frequency.value = 5.3;
  const vibratoDepth = context.createGain();
  vibratoDepth.gain.value = Math.min(5, frequency * 0.009);
  vibrato.connect(vibratoDepth);
  vibratoDepth.connect(saw.frequency);
  vibratoDepth.connect(tri.frequency);

  const nodes = [saw, tri, upper, vibrato];
  nodes.forEach((node) => {
    node.start(now);
    node.stop(now + duration + 0.06);
  });

  let stopped = false;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    try {
      out.gain.cancelScheduledValues(context.currentTime);
      out.gain.setTargetAtTime(0.00001, context.currentTime, 0.015);
      nodes.forEach((node) => {
        try { node.stop(context.currentTime + 0.08); } catch { /* The scheduled stop may already have fired. */ }
      });
    } catch { /* Closing audio mid-note is harmless. */ }
  };

  saw.onended = () => {
    stopped = true;
    try { out.disconnect(); } catch { /* already disconnected */ }
  };

  return { stop };
}

function ViolinBoard({ heard, activeSpot, wrongSpot, hunt, revealed, onSpot }: {
  heard: Set<string>;
  activeSpot: string | null;
  wrongSpot: string | null;
  hunt: boolean;
  revealed?: Set<string>;
  onSpot: (spot: ViolinSpot) => void;
}) {
  return <div className="violin-board" role="group" aria-label="Violin first-position fingerboard">
    <div className="violin-board-head" aria-hidden="true">
      <span>String</span><span>Open</span><span>1</span><span>2</span><span>3</span><span>4</span>
    </div>
    {violinRows.map((row) => <div className="violin-board-row" key={row.string}>
      <div className={`violin-row-label violin-tone-${row.string}`}>
        <b>{row.string}</b><small>string</small>
      </div>
      {row.spots.map((spot) => {
        const showNote = !hunt || !!revealed?.has(spot.note);
        const known = hunt ? showNote : heard.has(spot.id);
        const label = showNote
          ? `${spot.note}, ${violinLocation(spot)}`
          : `${spot.string} string, ${violinFingerLabel(spot.finger)}`;
        return <button
          key={spot.id}
          type="button"
          className={`violin-spot violin-tone-${spot.string}${known ? ' is-heard' : ''}${activeSpot === spot.id ? ' is-active' : ''}${wrongSpot === spot.id ? ' is-wrong' : ''}${showNote ? '' : ' is-masked'}`}
          aria-label={label}
          onClick={() => onSpot(spot)}
        >
          <span className="violin-spot-note">{showNote ? spot.note : '?'}</span>
          {known ? <span className="violin-spot-check" aria-hidden="true">✓</span> : null}
        </button>;
      })}
    </div>)}
  </div>;
}

function ViolinTeacher({ resident }: { resident: DroidId }) {
  return <svg className="violin-teacher-art" viewBox="313 120 330 365" role="img" aria-label={`${droidProfiles[resident].name}, your violin teacher`}>
    <defs>
      <radialGradient id="bb8-ball" cx=".34" cy=".24" r=".75">
        <stop stopColor="#fffcf0"/><stop offset=".65" stopColor="#e1e1d6"/><stop offset="1" stopColor="#969f9c"/>
      </radialGradient>
      <BB9EDefs/>
    </defs>
    <ellipse cx="478" cy="462" rx="112" ry="18" fill="#0b100d" opacity=".25"/>
    <DroidAvatar resident={resident} activity="up" mood="hello"/>
  </svg>;
}

export default function ViolinLesson({ resident }: { resident: DroidId }) {
  const droidName = droidProfiles[resident].name;
  const other: DroidId = resident === 'bb8' ? 'bb9e' : 'bb8';
  const nurseryPath = resident === 'bb9e' ? '/bb9' : '/bb8';
  const otherPath = other === 'bb9e' ? '/bb9' : '/bb8';

  const [stage, setStage] = useState<Stage>('strings');
  const [heard, setHeard] = useState<Set<string>>(() => new Set());
  const [activeSpot, setActiveSpot] = useState<string | null>(null);
  const [message, setMessage] = useState(`Hello! I’m ${droidName}. Four strings, twenty little stops. Let’s learn every note of the violin — start with the open strings.`);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizFound, setQuizFound] = useState<Set<string>>(() => new Set());
  const [wrongSpot, setWrongSpot] = useState<string | null>(null);
  const [audioProblem, setAudioProblem] = useState(false);

  const audioRef = useRef<AudioContext | null>(null);
  const voiceRef = useRef<ViolinVoice | null>(null);
  const activeTimer = useRef<number | null>(null);
  const sequenceTimers = useRef<number[]>([]);
  const wrongTimer = useRef<number | null>(null);

  function clearSequence() {
    sequenceTimers.current.forEach((timer) => window.clearTimeout(timer));
    sequenceTimers.current = [];
  }

  function stopVoice() {
    voiceRef.current?.stop();
    voiceRef.current = null;
  }

  function clearActiveTimer() {
    if (activeTimer.current !== null) window.clearTimeout(activeTimer.current);
    activeTimer.current = null;
  }

  function playSpot(spot: ViolinSpot, duration = 1.05) {
    try {
      let context = audioRef.current;
      if (!context) {
        const AudioCtor = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtor) throw new Error('Audio is unavailable');
        context = new AudioCtor();
        audioRef.current = context;
      }
      if (context.state === 'suspended') {
        void context.resume().catch(() => setAudioProblem(true));
      }
      voiceRef.current?.stop();
      voiceRef.current = startViolinTone(context, spot.frequency, duration);
      setAudioProblem(false);
    } catch {
      setAudioProblem(true);
    }

    setActiveSpot(spot.id);
    clearActiveTimer();
    activeTimer.current = window.setTimeout(() => setActiveSpot(null), Math.round(duration * 1000) + 80);
  }

  function addHeard(spot: ViolinSpot) {
    setHeard((previous) => {
      if (previous.has(spot.id)) return previous;
      const next = new Set(previous);
      next.add(spot.id);
      return next;
    });
  }

  const stringsDone = violinStrings.every(({ openSpot }) => heard.has(openSpot.id));
  const heardCount = violinSpots.filter((spot) => heard.has(spot.id)).length;
  const mapDone = heardCount === violinSpots.length;
  const quizDone = quizIndex >= violinNoteNames.length;
  const targetNote = quizDone ? null : violinNoteNames[quizIndex];
  const targetSpot = targetNote ? violinSpots.find((spot) => spot.note === targetNote) ?? null : null;

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `Violin notes with ${droidName} · Little Droid`;
    return () => { document.title = previousTitle; };
  }, [droidName]);

  useEffect(() => () => {
    sequenceTimers.current.forEach((timer) => window.clearTimeout(timer));
    if (activeTimer.current !== null) window.clearTimeout(activeTimer.current);
    if (wrongTimer.current !== null) window.clearTimeout(wrongTimer.current);
    voiceRef.current?.stop();
    const context = audioRef.current;
    audioRef.current = null;
    if (context && context.state !== 'closed') void context.close();
  }, []);

  function goStage(next: Stage) {
    clearSequence();
    clearActiveTimer();
    stopVoice();
    setWrongSpot(null);
    setStage(next);
    if (next === 'strings') {
      setMessage(stringsDone
        ? 'You know all four open strings: G, D, A, and E. Tap any of them for another listen.'
        : 'Tap each string to hear it sing all by itself. Start with the low G and work up to the bright E.');
    } else if (next === 'map') {
      setMessage(mapDone
        ? 'You have heard all twenty first-position stops. Tap any note to hear it again, or start the note hunt.'
        : 'This is the whole first-position fingerboard. Each row is a string. The columns are the open string and fingers one through four.');
    } else if (quizDone) {
      setMessage('Encore! You found all seventeen notes. Bravissimo, little violinist.');
    } else {
      setMessage(`Your turn: find ${violinNoteNames[quizIndex]}. Tap where it lives on the fingerboard.`);
    }
  }

  function hearSpot(spot: ViolinSpot) {
    clearSequence();
    playSpot(spot);
    addHeard(spot);
    setMessage(`That’s ${spot.note} — ${violinLocation(spot)}. ${spot.finger === 0 ? 'A big, open sound.' : 'A lovely little note.'}`);
  }

  function playSequence(spots: ViolinSpot[]) {
    clearSequence();
    stopVoice();
    setWrongSpot(null);
    setMessage(spots.length === violinSpots.length
      ? 'Listen all the way up the first position: low G to the top of the E string.'
      : 'Listen to the four open strings, from low G to bright E.');
    spots.forEach((spot, index) => {
      const timer = window.setTimeout(() => {
        playSpot(spot, 0.8);
        addHeard(spot);
      }, index * 480);
      sequenceTimers.current.push(timer);
    });
  }

  function pickInHunt(spot: ViolinSpot) {
    if (!targetNote) return;
    clearSequence();
    if (spot.note === targetNote) {
      playSpot(spot);
      addHeard(spot);
      setQuizFound((previous) => new Set(previous).add(targetNote));
      setWrongSpot(null);
      const nextIndex = quizIndex + 1;
      setQuizIndex(nextIndex);
      if (nextIndex >= violinNoteNames.length) {
        setMessage('You found all seventeen notes. Bravissimo, little violinist!');
      } else {
        setMessage(`Yes! That’s ${spot.note} — ${violinLocation(spot)}. Now find ${violinNoteNames[nextIndex]}.`);
      }
    } else {
      playSpot(spot, 0.5);
      setWrongSpot(spot.id);
      if (wrongTimer.current !== null) window.clearTimeout(wrongTimer.current);
      wrongTimer.current = window.setTimeout(() => setWrongSpot(null), 700);
      setMessage(`Not quite — that’s ${spot.note}. To find ${targetNote}, use ${violinLocations(targetNote).join(' or ')}.`);
    }
  }

  function restartHunt() {
    clearSequence();
    stopVoice();
    setQuizIndex(0);
    setQuizFound(new Set());
    setWrongSpot(null);
    setStage('hunt');
    setMessage(`Let’s play again! Find ${violinNoteNames[0]}.`);
  }

  const steps = [
    { id: 'strings' as const, number: '01', label: 'Open strings', hint: 'Hear G · D · A · E', done: stringsDone },
    { id: 'map' as const, number: '02', label: 'First position', hint: '20 spots · 17 pitches', done: mapDone },
    { id: 'hunt' as const, number: '03', label: 'Note hunt', hint: 'Find all 17', done: quizDone },
  ];

  return <main className={`violin-lesson violin-lesson-${resident}`}>
    <header className="violin-topbar">
      <a href={nurseryPath}>← Back to the nursery</a>
      <span>little droid · violin lesson</span>
      <a href={`${otherPath}?violin-lesson=1`}>Learn with {droidProfiles[other].name} →</a>
    </header>

    <section className="violin-hero">
      <div className="violin-hero-copy">
        <p className="violin-kicker">♩ LITTLE DROID MUSIC SCHOOL</p>
        <h1>Every note on the violin,</h1>
        <p className="violin-hero-sub">one little string at a time.</p>
        <p className="violin-lede">A first-position lesson with {droidName}. Four open strings, twenty finger spots, seventeen different notes — and a violin you can hear at every step.</p>
        <p className="violin-fact">No violin handy? No problem. This is a listening and note-finding lesson.</p>
      </div>
      <div className="violin-teacher">
        <ViolinTeacher resident={resident}/>
        <div className="violin-speech" role="status" aria-live="polite">{message}</div>
      </div>
    </section>

    <nav className="violin-steps" aria-label="Violin lesson steps">
      {steps.map((step) => <button
        key={step.id}
        type="button"
        className={`violin-step${stage === step.id ? ' is-current' : ''}${step.done ? ' is-done' : ''}`}
        aria-pressed={stage === step.id}
        onClick={() => goStage(step.id)}
      >
        <span className="violin-step-number">{step.done ? '✓' : step.number}</span>
        <span className="violin-step-copy"><b>{step.label}</b><small>{step.hint}</small></span>
      </button>)}
    </nav>

    {stage === 'strings' && <section className="violin-panel" aria-labelledby="violin-strings-title">
      <div className="violin-panel-head">
        <div><p className="violin-eyebrow">STEP 01 · LISTEN</p><h2 id="violin-strings-title">The four open strings</h2></div>
        <span className="violin-pill">{heardCount ? violinStrings.filter(({ openSpot }) => heard.has(openSpot.id)).length : 0} / 4 heard</span>
      </div>
      <p className="violin-copy">Before a finger touches anything, a string can sing all by itself. That is an open string. Start low and work your way up to the bright E.</p>
      <div className="violin-string-list">
        {violinStrings.map(({ id, openSpot: spot }) => {
          const isHeard = heard.has(spot.id);
          return <button
            key={id}
            type="button"
            className={`violin-string-card violin-tone-${id}${isHeard ? ' is-heard' : ''}${activeSpot === spot.id ? ' is-active' : ''}`}
            aria-label={`Hear the ${id} string: ${spot.note}${isHeard ? ', already heard' : ''}`}
            onClick={() => hearSpot(spot)}
          >
            <span className="violin-string-letter">{id}</span>
            <span className="violin-string-info"><b>{spot.note}</b><small>open string · {Math.round(spot.frequency)} Hz</small></span>
            <span className="violin-string-state">{isHeard ? '✓' : '♪'}</span>
          </button>;
        })}
      </div>
      <div className="violin-panel-foot">
        <button type="button" className="violin-button violin-button-quiet" onClick={() => playSequence(violinStrings.map(({ openSpot }) => openSpot))}>▶ Hear all four</button>
        <div className="violin-next-wrap">
          <span>{stringsDone ? 'You know all four open strings.' : 'Hear all four to finish this step.'}</span>
          <button type="button" className="violin-button violin-button-main" disabled={!stringsDone} onClick={() => goStage('map')}>Open the fingerboard →</button>
        </div>
      </div>
    </section>}

    {stage === 'map' && <section className="violin-panel" aria-labelledby="violin-map-title">
      <div className="violin-panel-head">
        <div><p className="violin-eyebrow">STEP 02 · SEE &amp; HEAR</p><h2 id="violin-map-title">The whole first position</h2></div>
        <span className="violin-pill">{heardCount} / 20 heard</span>
      </div>
      <p className="violin-copy">Each row is one string. The columns are the open string and the four fingers. Tap any note to hear it — the E string sits at the top, the G string at the bottom.</p>
      <ViolinBoard heard={heard} activeSpot={activeSpot} wrongSpot={null} hunt={false} onSpot={hearSpot}/>
      <p className="violin-board-note">Some notes have two homes on the violin: D4, A4, and E5 can each be played on two neighboring strings. They sound the same!</p>
      <div className="violin-panel-foot">
        <button type="button" className="violin-button violin-button-quiet" onClick={() => playSequence(violinSpots)}>▶ Hear all 20 stops</button>
        <div className="violin-next-wrap">
          <span>{mapDone ? 'All twenty stops heard. Now find them by name.' : 'Ready when you are.'}</span>
          <button type="button" className="violin-button violin-button-main" onClick={() => goStage('hunt')}>Start the note hunt →</button>
        </div>
      </div>
    </section>}

    {stage === 'hunt' && !quizDone && <section className="violin-panel violin-hunt-panel" aria-labelledby="violin-hunt-title">
      <div className="violin-panel-head">
        <div><p className="violin-eyebrow">STEP 03 · YOUR TURN</p><h2 id="violin-hunt-title">The note hunt</h2></div>
        <span className="violin-pill">{quizIndex} / {violinNoteNames.length} found</span>
      </div>
      <div className="violin-hunt-target">
        <div><p className="violin-eyebrow">Find note {quizIndex + 1} of {violinNoteNames.length}</p><h3>{targetNote}</h3></div>
        <button type="button" className="violin-button violin-button-quiet" onClick={() => { if (targetSpot) { clearSequence(); playSpot(targetSpot); setMessage(`Listen: ${targetNote}. Now find it on the fingerboard.`); } }}>♪ Hear it</button>
      </div>
      <div className="violin-hunt-progress" aria-hidden="true">
        {violinNoteNames.map((note, index) => <span key={note} className={index < quizIndex ? 'is-done' : index === quizIndex ? 'is-current' : ''}/>)}
      </div>
      <p className="violin-copy">The names are hidden this time. Tap where you think {targetNote} lives. A wrong tap is just another clue.</p>
      <ViolinBoard heard={heard} activeSpot={activeSpot} wrongSpot={wrongSpot} hunt revealed={quizFound} onSpot={pickInHunt}/>
      <div className="violin-panel-foot violin-panel-foot-simple">
        <span>Need a reminder? The fingerboard is always one tab away.</span>
        <button type="button" className="violin-button violin-button-quiet" onClick={() => goStage('map')}>Show me the map</button>
      </div>
    </section>}

    {stage === 'hunt' && quizDone && <section className="violin-panel violin-win" aria-labelledby="violin-win-title">
      <div className="violin-win-stars" aria-hidden="true">✦ ✧ ✦</div>
      <p className="violin-eyebrow">YOU FOUND THEM ALL</p>
      <h2 id="violin-win-title">All seventeen notes. One happy violin.</h2>
      <p className="violin-copy">You can now find every note in first position on all four strings, from G3 all the way up to B5. That is every note on the map.</p>
      <div className="violin-note-list" aria-label="All seventeen first-position notes, low to high">
        {violinNoteNames.map((note) => <span key={note}>{note}</span>)}
      </div>
      <div className="violin-panel-foot">
        <button type="button" className="violin-button violin-button-main" onClick={() => playSequence(violinSpots)}>▶ Play the whole map</button>
        <button type="button" className="violin-button violin-button-quiet" onClick={restartHunt}>Try the note hunt again</button>
        <button type="button" className="violin-button violin-button-quiet" onClick={() => goStage('map')}>Look at the fingerboard</button>
      </div>
    </section>}

    {audioProblem && <p className="violin-audio-warning" role="status">The violin sound could not start in this browser. The note names and lesson still work!</p>}
    <footer className="violin-footer"><p>A first-position note map for a standard four-string violin tuned G–D–A–E. The violin can play higher up the fingerboard, but this is the whole home base where every violinist starts.</p><a href={nurseryPath}>Take me back to {droidName}’s nursery →</a></footer>
  </main>;
}
