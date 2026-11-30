"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#F4D76E", "#E6C766", "#C9A45C", "#B8923F", "#F8E7A1"];
const GRAVITY = 1100;
const MAX_FALL_SPEED = 360;
const RAIN_END_MS = 4500;

type Piece = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  spin: number;
  flip: number;
  flipSpeed: number;
  color: string;
  shape: 0 | 1 | 2;
  age: number;
  life: number;
};

type ConfettiProps = {
  /** Délai avant la première salve (ms), pour laisser la scène apparaître. */
  startDelayMs?: number;
};

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function toRadians(degrees: number) {
  return (degrees * Math.PI) / 180;
}

function drawStar(ctx: CanvasRenderingContext2D, radius: number) {
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const r = i % 2 === 0 ? radius : radius * 0.38;
    const angle = (Math.PI / 4) * i - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

export default function Confetti({ startDelayMs = 700 }: ConfettiProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    // Moins de pièces sur les petits écrans, pour rester fluide.
    const density = Math.min(1, Math.max(0.45, width / 900));
    const pieces: Piece[] = [];

    const makePiece = (
      x: number,
      y: number,
      vx: number,
      vy: number,
    ): Piece => ({
      x,
      y,
      vx,
      vy,
      size: randomBetween(7, 13),
      rotation: randomBetween(0, Math.PI * 2),
      spin: randomBetween(-6, 6),
      flip: randomBetween(0, Math.PI * 2),
      flipSpeed: randomBetween(4, 9),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      shape: Math.floor(Math.random() * 3) as 0 | 1 | 2,
      age: 0,
      life: randomBetween(4.5, 7),
    });

    const fireCannon = (fromLeft: boolean, count: number) => {
      for (let i = 0; i < count; i += 1) {
        const angle = toRadians(
          fromLeft ? randomBetween(-82, -52) : randomBetween(-128, -98),
        );
        const speed = randomBetween(0.85, 1.45) * Math.min(height, 900) * 1.05;
        pieces.push(
          makePiece(
            fromLeft ? width * 0.03 : width * 0.97,
            height + 10,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed,
          ),
        );
      }
    };

    const dropOne = () => {
      pieces.push(
        makePiece(
          randomBetween(0, width),
          -12,
          randomBetween(-40, 40),
          randomBetween(40, 160),
        ),
      );
    };

    let frame = 0;
    let last = performance.now();
    let elapsed = -startDelayMs;
    let firedFirst = false;
    let firedSecond = false;
    let rainCarry = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.033);
      last = now;
      elapsed += dt * 1000;

      if (elapsed >= 0 && !firedFirst) {
        firedFirst = true;
        fireCannon(true, Math.round(55 * density));
        fireCannon(false, Math.round(55 * density));
      }
      if (elapsed >= 900 && !firedSecond) {
        firedSecond = true;
        fireCannon(true, Math.round(30 * density));
        fireCannon(false, Math.round(30 * density));
      }
      if (elapsed >= 300 && elapsed <= RAIN_END_MS) {
        rainCarry += dt * 22 * density;
        while (rainCarry >= 1) {
          dropOne();
          rainCarry -= 1;
        }
      }

      context.clearRect(0, 0, width, height);

      for (let i = pieces.length - 1; i >= 0; i -= 1) {
        const piece = pieces[i];

        piece.age += dt;
        piece.vy = Math.min(piece.vy + GRAVITY * dt, MAX_FALL_SPEED);
        piece.vx *= 1 - 0.9 * dt;
        piece.x += (piece.vx + Math.sin(piece.flip) * 30) * dt;
        piece.y += piece.vy * dt;
        piece.rotation += piece.spin * dt;
        piece.flip += piece.flipSpeed * dt;

        if (piece.y > height + 30 || piece.age > piece.life) {
          pieces.splice(i, 1);
          continue;
        }

        context.save();
        context.translate(piece.x, piece.y);
        context.rotate(piece.rotation);
        context.globalAlpha = Math.min(1, (piece.life - piece.age) / 0.8);
        context.fillStyle = piece.color;

        const flip = Math.cos(piece.flip);

        if (piece.shape === 0) {
          context.scale(1, flip);
          context.fillRect(
            -piece.size / 2,
            -piece.size / 4,
            piece.size,
            piece.size / 2,
          );
        } else if (piece.shape === 1) {
          context.beginPath();
          context.arc(0, 0, piece.size / 3, 0, Math.PI * 2);
          context.fill();
        } else {
          context.scale(0.6 + Math.abs(flip) * 0.4, 1);
          drawStar(context, piece.size / 1.6);
        }

        context.restore();
      }

      // Fin : plus de pluie et plus aucune pièce à l'écran.
      if (elapsed > RAIN_END_MS && pieces.length === 0) {
        context.clearRect(0, 0, width, height);
        return;
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [startDelayMs]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 h-full w-full"
    />
  );
}
