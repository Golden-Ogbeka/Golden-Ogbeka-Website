import { Occasion } from '../../../utils/occasion';

const SWAG_WIDTH = 280;
const SWAG_DEPTH = 22;
const SWAG_COUNT = 10;
const PER_SWAG = 7;
const WIDTH = SWAG_WIDTH * SWAG_COUNT;
const HEIGHT = 56;

const FLAG_FILLS = [
  'fill-accent',
  'fill-zinc-200 dark:fill-zinc-700',
  'fill-accent opacity-50',
  'fill-zinc-800 dark:fill-zinc-200',
];
const BULB_FILLS = ['festive-fill-gold', 'festive-fill-red', 'festive-fill-gold', 'festive-fill-cream'];

const round = (n: number) => Math.round(n * 10) / 10;

/** Evenly spaced points on the string, with the angle it hangs at there. */
const pointsPerSwag = (count: number) =>
  Array.from({ length: SWAG_COUNT * count }, (_, i) => {
    const along = ((i % count) + 0.5) / count;
    return {
      x: round((Math.floor(i / count) + along) * SWAG_WIDTH),
      y: round(4 + 4 * along * (1 - along) * SWAG_DEPTH),
      tilt: round((0.5 - along) * 34),
    };
  });

const HANGINGS = pointsPerSwag(PER_SWAG);
const NEEDLES = pointsPerSwag(40)
  .map(({ x, y }, i) => `M${x} ${y}l${i % 2 ? 4 : -3} ${i % 3 ? 6 : -5}`)
  .join('');
const STRING = `M0 4${` q${SWAG_WIDTH / 2} ${SWAG_DEPTH * 2} ${SWAG_WIDTH} 0`.repeat(SWAG_COUNT)}`;

/** Bunting for the birthday, evergreen with string lights for Christmas. Purely decorative. */
export default function Garland({ occasion }: { occasion: Occasion }) {
  const isChristmas = occasion === 'christmas';

  return (
    <div className='overflow-hidden flex justify-center' dir='ltr' aria-hidden='true'>
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className='shrink-0' focusable='false'>
        {isChristmas ? (
          <g fill='none' className='festive-stroke-green' strokeLinecap='round'>
            <path d={STRING} strokeWidth={2.5} />
            <path d={NEEDLES} strokeWidth={1.5} />
          </g>
        ) : (
          <path d={STRING} fill='none' strokeWidth={1.25} className='stroke-zinc-400 dark:stroke-zinc-600' />
        )}
        {HANGINGS.map((point, i) => {
          const style = { animationDelay: `${(-i * 0.37).toFixed(2)}s` };
          return (
            <g key={point.x} transform={`translate(${point.x} ${point.y}) rotate(${isChristmas ? 0 : point.tilt})`}>
              {isChristmas ? (
                <>
                  <rect x={-2} y={3} width={4} height={5} rx={1} className='fill-zinc-500' />
                  <g className={`festive-bulb ${BULB_FILLS[i % BULB_FILLS.length]}`} style={style}>
                    <circle cy={14} r={10} opacity={0.18} />
                    <path d='M0 7.5C4 10 5 13 4 16 3 19 1.5 20 0 22 -1.5 20 -3 19 -4 16 -5 13 -4 10 0 7.5Z' />
                  </g>
                </>
              ) : (
                <path d='M-10 0H10L0 24Z' className={`festive-flag ${FLAG_FILLS[i % FLAG_FILLS.length]}`} style={style} />
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
