import { useEffect, useRef } from 'react';
import { Occasion, onShower } from '../../../utils/occasion';

const SEEN_KEY = 'festive-fall-seen';
const MAX_PIECES = 390;

type Shape = 'foil' | 'flake' | 'star';

interface Piece {
  shape: Shape;
  x: number;
  y: number;
  size: number;
  speed: number;
  drift: number;
  phase: number;
  spin: number;
  color: string;
}

const random = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

// Light mode needs darker flakes and foil than dark mode to show up on white.
const COLORS = {
  birthday: {
    light: ['#8C6414', '#D4A84A', '#E8CC8A', '#3f3f46'],
    dark: ['#D4A84A', '#F0D48F', '#8C6414', '#f4f4f5'],
  },
  christmas: {
    light: ['#d4d4d8', '#c7ccd6', '#b4bac6'],
    dark: ['#ffffff', '#e4e4e7', '#a1a1aa'],
  },
};

const makePiece = (occasion: Occasion, isDark: boolean): Piece => {
  const x = random(0, window.innerWidth);
  const phase = random(0, Math.PI * 2);
  if (occasion === 'christmas') {
    const isStar = Math.random() < 0.12;
    return {
      shape: isStar ? 'star' : 'flake',
      x,
      y: random(-window.innerHeight, -20),
      size: isStar ? random(5, 8) : random(1.5, 4.5),
      speed: random(60, 130),
      drift: random(14, 46),
      phase,
      spin: random(0.6, 1.8),
      color: isStar ? '#D4A84A' : pick(COLORS.christmas[isDark ? 'dark' : 'light']),
    };
  }
  return {
    shape: 'foil',
    x,
    y: random(-window.innerHeight * 0.7, -20),
    size: random(4, 8),
    speed: random(150, 290),
    drift: random(10, 36),
    phase,
    spin: random(2, 6),
    color: pick(COLORS.birthday[isDark ? 'dark' : 'light']),
  };
};

const drawPiece = (context: CanvasRenderingContext2D, p: Piece) => {
  context.save();
  context.translate(p.x + Math.sin(p.phase * 0.6) * p.drift, p.y);
  context.fillStyle = p.color;
  if (p.shape === 'foil') {
    context.rotate(p.phase * 0.5);
    // Squashing the height reads as a strip of foil turning over as it falls.
    context.scale(1, Math.cos(p.phase));
    context.fillRect(-p.size / 2, -p.size, p.size, p.size * 2);
  } else {
    context.beginPath();
    if (p.shape === 'flake') {
      context.arc(0, 0, p.size, 0, Math.PI * 2);
    } else {
      // Four-pointed star
      context.moveTo(0, -p.size);
      context.quadraticCurveTo(0, 0, p.size, 0);
      context.quadraticCurveTo(0, 0, 0, p.size);
      context.quadraticCurveTo(0, 0, -p.size, 0);
      context.quadraticCurveTo(0, 0, 0, -p.size);
    }
    context.fill();
  }
  context.restore();
};

/** Draws gold confetti or snow over the page. Loaded by FestiveFall on festive days only. */
export default function FallCanvas({ occasion }: { occasion: Occasion }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    let pieces: Piece[] = [];
    let frame = 0;
    let last = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * ratio;
      canvas.height = window.innerHeight * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (now: number) => {
      const elapsed = Math.min((now - last) / 1000, 0.05);
      last = now;
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      pieces = pieces.filter((p) => p.y < window.innerHeight + 20);
      pieces.forEach((p) => {
        p.y += p.speed * elapsed;
        p.phase += p.spin * elapsed;
        drawPiece(context, p);
      });
      frame = pieces.length ? requestAnimationFrame(draw) : 0;
    };

    const shower = () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const isDark = document.documentElement.classList.contains('dark');
      const fresh = Array.from({ length: 130 }, () => makePiece(occasion, isDark));
      pieces = [...pieces, ...fresh].slice(-MAX_PIECES);
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    const stopListening = onShower(shower);

    // Falls by itself once per visit; after that only when someone asks for it.
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === occasion;
      sessionStorage.setItem(SEEN_KEY, occasion);
    } catch {
      // Storage is blocked: celebrating again is fine.
    }
    if (!seen) shower();

    return () => {
      cancelAnimationFrame(frame);
      stopListening();
      window.removeEventListener('resize', resize);
    };
  }, [occasion]);

  return <canvas ref={canvasRef} aria-hidden='true' className='fixed inset-0 z-50 w-full h-full pointer-events-none' />;
}
