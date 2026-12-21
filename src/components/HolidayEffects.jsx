import { useEffect, useRef, useState } from 'react';

const snowflakes = [
  { left: '2%', delay: '-8s', duration: '22s', size: '20px', color: '#ffffff' },
  { left: '6%', delay: '-17s', duration: '25s', size: '15px', color: '#e6f8ff' },
  { left: '9%', delay: '-3s', duration: '23s', size: '23px', color: '#ffffff' },
  { left: '13%', delay: '-21s', duration: '27s', size: '16px', color: '#e6f8ff' },
  { left: '16%', delay: '-12s', duration: '23s', size: '18px', color: '#ffffff' },
  { left: '20%', delay: '-6s', duration: '24s', size: '14px', color: '#e6f8ff' },
  { left: '23%', delay: '-24s', duration: '28s', size: '22px', color: '#ffffff' },
  { left: '27%', delay: '-14s', duration: '22s', size: '16px', color: '#e6f8ff' },
  { left: '30%', delay: '-4s', duration: '26s', size: '21px', color: '#ffffff' },
  { left: '34%', delay: '-19s', duration: '23s', size: '15px', color: '#e6f8ff' },
  { left: '37%', delay: '-10s', duration: '27s', size: '19px', color: '#ffffff' },
  { left: '41%', delay: '-2s', duration: '24s', size: '14px', color: '#e6f8ff' },
  { left: '44%', delay: '-16s', duration: '22s', size: '22px', color: '#ffffff' },
  { left: '48%', delay: '-7s', duration: '28s', size: '16px', color: '#e6f8ff' },
  { left: '51%', delay: '-22s', duration: '25s', size: '20px', color: '#ffffff' },
  { left: '55%', delay: '-11s', duration: '21s', size: '15px', color: '#e6f8ff' },
  { left: '58%', delay: '-5s', duration: '27s', size: '23px', color: '#ffffff' },
  { left: '62%', delay: '-20s', duration: '23s', size: '16px', color: '#e6f8ff' },
  { left: '65%', delay: '-13s', duration: '26s', size: '21px', color: '#ffffff' },
  { left: '69%', delay: '-1s', duration: '22s', size: '15px', color: '#e6f8ff' },
  { left: '72%', delay: '-9s', duration: '24s', size: '19px', color: '#ffffff' },
  { left: '76%', delay: '-18s', duration: '27s', size: '14px', color: '#e6f8ff' },
  { left: '79%', delay: '-6s', duration: '21s', size: '22px', color: '#ffffff' },
  { left: '83%', delay: '-15s', duration: '25s', size: '16px', color: '#e6f8ff' },
  { left: '86%', delay: '-23s', duration: '28s', size: '20px', color: '#ffffff' },
  { left: '90%', delay: '-4s', duration: '23s', size: '15px', color: '#e6f8ff' },
  { left: '93%', delay: '-12s', duration: '26s', size: '23px', color: '#ffffff' },
  { left: '97%', delay: '-19s', duration: '22s', size: '16px', color: '#e6f8ff' },
];

const sleighFlights = [
  { direction: 'ltr', top: '10vh' },
  { direction: 'rtl', top: '21vh' },
  { direction: 'ltr', top: '30vh' },
  { direction: 'rtl', top: '15vh' },
  { direction: 'ltr', top: '24vh' },
  { direction: 'rtl', top: '34vh' },
];

const FLIGHT_DURATION = 8000;
const INITIAL_FLIGHT_DELAY = 12000;
const FLIGHT_GAP = 5000;

const trailGifts = [
  { box: '#a92e32', ribbon: '#f1d8a6' },
  { box: '#28614f', ribbon: '#f4e8cc' },
  { box: '#d3a548', ribbon: '#fff2d6' },
  { box: '#8b3137', ribbon: '#e8c879' },
];

function GiftBox({ box, ribbon }) {
  return (
    <svg viewBox="0 0 28 30" aria-hidden="true">
      <path d="M4 10h20v17H4z" fill={box} stroke="#fff" strokeOpacity=".7" />
      <path d="M2.5 7h23v5h-23z" fill={box} stroke="#fff" strokeOpacity=".7" />
      <path d="M12.5 7h3v20h-3z" fill={ribbon} />
      <path d="M14 7C8 7 7 3 10 2c2-1 4 2 4 5Zm0 0c0-3 2-6 4-5 3 1 2 5-4 5Z" fill={ribbon} stroke="#fff" strokeWidth=".7" />
    </svg>
  );
}

export default function HolidayEffects() {
  const [motionEnabled, setMotionEnabled] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [flightVisible, setFlightVisible] = useState(false);
  const [flightId, setFlightId] = useState(0);
  const [giftDrops, setGiftDrops] = useState([]);
  const flight = sleighFlights[(flightId - 1 + sleighFlights.length) % sleighFlights.length];
  const sleighRef = useRef(null);
  const giftIdRef = useRef(0);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = (event) => {
      setReducedMotion(event.matches);
      if (event.matches) {
        setFlightVisible(false);
        setGiftDrops([]);
      }
    };
    preference.addEventListener('change', updatePreference);
    return () => preference.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    if (!motionEnabled || reducedMotion) return undefined;
    let active = true;
    let timer;

    const startFlight = () => {
      if (!active) return;
      setFlightId((current) => current + 1);
      setFlightVisible(true);
      timer = window.setTimeout(() => {
        if (!active) return;
        setFlightVisible(false);
        timer = window.setTimeout(startFlight, FLIGHT_GAP);
      }, FLIGHT_DURATION);
    };

    timer = window.setTimeout(startFlight, INITIAL_FLIGHT_DELAY);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [motionEnabled, reducedMotion]);

  useEffect(() => {
    if (!flightVisible || !motionEnabled || reducedMotion || !sleighRef.current) return undefined;
    const sleigh = sleighRef.current;
    const interval = window.setInterval(() => {
      const bounds = sleigh.getBoundingClientRect();
      const movingLeft = flight.direction === 'rtl';
      const left = bounds.left + bounds.width * (movingLeft ? 0.88 : 0.12);
      if (left < -24 || left > window.innerWidth + 24) return;

      const id = giftIdRef.current;
      const gift = trailGifts[id % trailGifts.length];
      giftIdRef.current += 1;
      setGiftDrops((current) => [
        ...current.slice(-10),
        {
          ...gift,
          id,
          left,
          top: bounds.top + bounds.height * 0.68,
          drift: movingLeft ? '28px' : '-28px',
          rotation: `${(id % 2 === 0 ? 1 : -1) * (12 + (id % 3) * 5)}deg`,
        },
      ]);
    }, 650);

    return () => window.clearInterval(interval);
  }, [flight.direction, flightId, flightVisible, motionEnabled, reducedMotion]);

  const toggleMotion = () => {
    if (motionEnabled) {
      setFlightVisible(false);
      setGiftDrops([]);
    }
    setMotionEnabled(!motionEnabled);
  };

  return (
    <>
      <div className={`christmas-snow${motionEnabled ? '' : ' christmas-snow--paused'}`} aria-hidden="true">
        {snowflakes.map((flake, index) => (
          <span
            className="christmas-snowflake"
            key={index}
            style={{
              '--snow-left': flake.left,
              '--snow-delay': flake.delay,
              '--snow-duration': flake.duration,
              '--snow-size': flake.size,
              '--snow-color': flake.color,
            }}
          >
            ❄
          </span>
        ))}
      </div>

      {giftDrops.map((gift) => (
        <div
          className="sleigh-gift-drop"
          key={gift.id}
          style={{
            left: `${gift.left}px`,
            top: `${gift.top}px`,
            '--gift-drift-x': gift.drift,
            '--gift-rotation': gift.rotation,
          }}
          aria-hidden="true"
          onAnimationEnd={() => setGiftDrops((current) => current.filter((drop) => drop.id !== gift.id))}
        >
          <GiftBox box={gift.box} ribbon={gift.ribbon} />
        </div>
      ))}

      {flightVisible && !reducedMotion && (
        <div
          className={`santa-sleigh-flight santa-sleigh-flight--${flight.direction}`}
          key={flightId}
          ref={sleighRef}
          style={{ '--flight-top': flight.top }}
          aria-hidden="true"
        >
          <img src="/images/santa-reindeer-sleigh.png" alt="" draggable="false" />
        </div>
      )}

      {!reducedMotion && (
        <div className="holiday-controls">
          <button
            type="button"
            className="holiday-control holiday-control--pause"
            onClick={toggleMotion}
            aria-label={motionEnabled ? 'Pause holiday animations' : 'Resume holiday animations'}
            aria-pressed={!motionEnabled}
            title={motionEnabled ? 'Pause holiday animations' : 'Resume holiday animations'}
          >
            {motionEnabled ? (
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 5v10M13 5v10" /></svg>
            ) : (
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 5 8 5-8 5Z" /></svg>
            )}
          </button>
        </div>
      )}
    </>
  );
}
