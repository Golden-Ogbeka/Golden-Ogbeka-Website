import React, { useRef } from 'react';

const WIDTH = 1200;
const HEIGHT = 360;
const MID = HEIGHT / 2;
const PITCH = 10;
const BAR_WIDTH = 7;
// Horizontal band covered by the numerals; outside it the plain waveform runs.
const NUMERALS_FROM = 310;
const NUMERALS_TO = 890;
// How far the pointer's pull reaches, in viewBox units.
const REACH = 90;

// Deterministic bar heights so server and client render the same waveform.
const BARS = Array.from({ length: WIDTH / PITCH }, (_, i) => {
  const x = i * PITCH;
  const inNumerals = x >= NUMERALS_FROM && x < NUMERALS_TO;
  const distance = Math.max(NUMERALS_FROM - x, x - NUMERALS_TO, 0) / NUMERALS_FROM;
  const wave = Math.abs(Math.sin(i * 0.55) * 0.6 + Math.sin(i * 0.17) * 0.4);
  return { x, inNumerals, height: Math.max(6, Math.round(wave * (0.25 + 0.75 * distance) * 130)) };
});

/**
 * Decorative "404" for the not-found page: the homepage career waveform, with the numerals
 * sliced into gold bars. It ripples slowly and bends around the pointer.
 * The viewBox is sliced at the sides, so small screens keep large numerals and lose only outer bars.
 */
function LostSignal({ className = '' }: { className?: string }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const barRefs = useRef<(SVGGElement | null)[]>([]);

  const onPointerMove = (e: React.PointerEvent) => {
    const matrix = svgRef.current?.getScreenCTM();
    if (!matrix || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const pointerX = (e.clientX - matrix.e) / matrix.a;
    const pointerY = (e.clientY - matrix.f) / matrix.d;
    const direction = pointerY < MID ? 1 : -1;

    BARS.forEach((bar, i) => {
      const el = barRefs.current[i];
      if (!el) return;
      const pull = Math.exp(-(((bar.x + BAR_WIDTH / 2 - pointerX) / REACH) ** 2));
      if (pull < 0.01) el.style.transform = '';
      else if (bar.inNumerals) el.style.transform = `translateY(${(direction * pull * 44).toFixed(1)}px)`;
      else el.style.transform = `scaleY(${(1 + pull * 1.2).toFixed(2)})`;
    });
  };

  const onPointerLeave = () => {
    barRefs.current.forEach((el) => {
      if (el) el.style.transform = '';
    });
  };

  return (
    <div className={className} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave} aria-hidden='true'>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio='xMidYMid slice'
        className='block w-full h-full'
        direction='ltr'
        focusable='false'
      >
        <defs>
          <text
            id='lost-signal-numerals'
            x={WIDTH / 2}
            y={MID + 118}
            textAnchor='middle'
            textLength={NUMERALS_TO - NUMERALS_FROM - 20}
            className='font-display'
            fontSize={340}
          >
            404
          </text>
        </defs>
        {BARS.map((bar, i) => (
          <g
            key={bar.x}
            ref={(el) => {
              barRefs.current[i] = el;
            }}
            className='lost-signal-bar'
          >
            {bar.inNumerals ? (
              <g className='lost-signal-slice' style={{ animationDelay: `${(i * 0.09 - 12).toFixed(2)}s` }}>
                {/* The nested viewport clips the numerals to one bar. */}
                <svg x={bar.x} y={0} width={BAR_WIDTH} height={HEIGHT} viewBox={`${bar.x} 0 ${BAR_WIDTH} ${HEIGHT}`}>
                  <use href='#lost-signal-numerals' className='fill-accent' />
                </svg>
              </g>
            ) : (
              <rect
                x={bar.x}
                y={MID - bar.height / 2}
                width={BAR_WIDTH}
                height={bar.height}
                rx={2}
                className='lost-signal-wave fill-zinc-300 dark:fill-zinc-700'
                style={{ animationDelay: `${(i * 0.03).toFixed(2)}s` }}
              />
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

export default LostSignal;
