import { useCallback, useEffect, useRef, useState } from 'react';

const melody = [
  { frequency: 493.88, beats: 0.5 },
  { frequency: 493.88, beats: 0.5 },
  { frequency: 493.88, beats: 1 },
  { frequency: 493.88, beats: 0.5 },
  { frequency: 493.88, beats: 0.5 },
  { frequency: 493.88, beats: 1 },
  { frequency: 493.88, beats: 0.5 },
  { frequency: 587.33, beats: 0.5 },
  { frequency: 392, beats: 0.75 },
  { frequency: 440, beats: 0.25 },
  { frequency: 493.88, beats: 2 },
  { frequency: 523.25, beats: 0.5 },
  { frequency: 523.25, beats: 0.5 },
  { frequency: 523.25, beats: 1 },
  { frequency: 523.25, beats: 0.5 },
  { frequency: 523.25, beats: 0.5 },
  { frequency: 493.88, beats: 0.5 },
  { frequency: 493.88, beats: 0.5 },
  { frequency: 493.88, beats: 1 },
  { frequency: 493.88, beats: 0.5 },
  { frequency: 440, beats: 0.5 },
  { frequency: 440, beats: 0.5 },
  { frequency: 493.88, beats: 0.5 },
  { frequency: 440, beats: 1 },
  { frequency: 587.33, beats: 1 },
];

const chords = [
  [196, 246.94, 293.66, 392],
  [130.81, 196, 261.63, 329.63],
  [146.83, 220, 293.66, 369.99],
  [196, 246.94, 293.66, 392],
];

const BEAT_DURATION = 0.46;

function playTone(context, destination, frequency, startAt, volume, duration, type = 'sine') {
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startAt);
  envelope.gain.setValueAtTime(0.0001, startAt);
  envelope.gain.exponentialRampToValueAtTime(volume, startAt + 0.025);
  envelope.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  oscillator.connect(envelope);
  envelope.connect(destination);
  oscillator.onended = () => {
    oscillator.disconnect();
    envelope.disconnect();
  };
  oscillator.start(startAt);
  oscillator.stop(startAt + duration + 0.04);
}

function playBell(context, destination, frequency, startAt, duration) {
  playTone(context, destination, frequency, startAt, 0.11, duration);
  playTone(context, destination, frequency * 2, startAt, 0.022, duration * 0.65);
}

function createMusic(context) {
  const master = context.createGain();
  master.gain.value = 0.34;
  master.connect(context.destination);

  const delay = context.createDelay(1);
  delay.delayTime.value = 0.32;
  const feedback = context.createGain();
  feedback.gain.value = 0.16;
  const wet = context.createGain();
  wet.gain.value = 0.2;
  delay.connect(feedback);
  feedback.connect(delay);
  delay.connect(wet);
  wet.connect(master);

  const instrument = context.createGain();
  instrument.gain.value = 1;
  instrument.connect(master);
  instrument.connect(delay);

  let step = 0;
  let beatsElapsed = 0;
  let nextNoteAt = context.currentTime + 0.1;
  const schedule = () => {
    while (nextNoteAt < context.currentTime + 0.4) {
      if (beatsElapsed % 4 === 0) {
        const chord = chords[(beatsElapsed / 4) % chords.length];
        chord.forEach((frequency) => {
          playTone(context, instrument, frequency, nextNoteAt, 0.018, BEAT_DURATION * 3.8, 'sine');
        });
      }

      const note = melody[step % melody.length];
      const noteDuration = note.beats * BEAT_DURATION;
      playBell(context, instrument, note.frequency, nextNoteAt, noteDuration * 0.88);
      step += 1;
      beatsElapsed += note.beats;
      nextNoteAt += noteDuration;
    }
  };

  schedule();
  const scheduler = window.setInterval(schedule, 100);
  return { master, scheduler };
}

export default function ChristmasSound() {
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState('');
  const sessionRef = useRef(null);

  const start = useCallback(async () => {
    if (sessionRef.current) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      setError('Christmas music is not supported by this browser.');
      return;
    }

    let context;
    try {
      setError('');
      context = new AudioContextClass();
      await context.resume();
      if (context.state !== 'running') {
        throw new Error('Audio context did not enter the running state.');
      }

      const music = createMusic(context);
      sessionRef.current = { context, ...music, releaseTimer: null };
      setPlaying(true);
    } catch (startError) {
      console.error('Could not start Christmas music.', startError);
      setError('Could not start Christmas music. Check your browser audio settings and try again.');
      if (context && context.state !== 'closed') {
        context.close().catch((closeError) => {
          console.error('Could not close the Christmas music audio context.', closeError);
        });
      }
    }
  }, []);

  const stop = useCallback(() => {
    const session = sessionRef.current;
    if (!session) return;

    window.clearInterval(session.scheduler);
    session.master.gain.cancelScheduledValues(session.context.currentTime);
    session.master.gain.setTargetAtTime(0, session.context.currentTime, 0.04);
    session.releaseTimer = window.setTimeout(() => {
      session.context.close().catch((closeError) => {
        console.error('Could not close the Christmas music audio context.', closeError);
      });
    }, 220);
    sessionRef.current = null;
    setPlaying(false);
  }, []);

  useEffect(() => () => {
    const session = sessionRef.current;
    if (!session) return;
    window.clearInterval(session.scheduler);
    window.clearTimeout(session.releaseTimer);
    session.context.close().catch((closeError) => {
      console.error('Could not close the Christmas music audio context.', closeError);
    });
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={playing ? stop : start}
        aria-label={playing ? 'Mute Jingle Bells instrumental' : 'Play Jingle Bells instrumental'}
        aria-pressed={playing}
        className="fixed bottom-4 right-4 z-[60] min-h-10 rounded-full bg-black/80 backdrop-blur-xl px-4 text-[9px] font-bold uppercase tracking-[0.16em] text-white/70 border border-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#85ffff]"
      >
        Music {playing ? 'On' : 'Off'}
      </button>
      {error && (
        <p
          role="alert"
          className="fixed bottom-16 right-4 z-[60] max-w-xs rounded-lg bg-black/90 px-4 py-3 text-xs text-white shadow-lg"
        >
          {error}
        </p>
      )}
    </>
  );
}
