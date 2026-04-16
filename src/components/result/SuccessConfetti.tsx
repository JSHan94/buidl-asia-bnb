'use client';

import { useEffect, useState } from 'react';

const COLORS = ['#CCFF00', '#FF5733', '#F3BA2F', '#000000', '#FFFFFF'];
const PARTICLE_COUNT = 40;

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  rotation: number;
  velocityX: number;
  velocityY: number;
  shape: 'square' | 'rect';
}

function createParticles(): Particle[] {
  return Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
    id: i,
    x: 50 + (Math.random() - 0.5) * 20,
    y: 40,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    size: 4 + Math.random() * 8,
    rotation: Math.random() * 360,
    velocityX: (Math.random() - 0.5) * 160,
    velocityY: -(40 + Math.random() * 80),
    shape: Math.random() > 0.5 ? 'square' : 'rect',
  }));
}

export function SuccessConfetti() {
  const [particles] = useState(createParticles);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.shape === 'rect' ? p.size * 1.8 : p.size,
            height: p.size,
            backgroundColor: p.color,
            border: '1.5px solid #000',
            transform: `rotate(${p.rotation}deg)`,
            animation: `confetti-fall ${1.2 + Math.random() * 0.8}s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards`,
            '--vx': `${p.velocityX}px`,
            '--vy': `${p.velocityY}px`,
            '--rot': `${p.rotation + 360 + Math.random() * 360}deg`,
          } as React.CSSProperties}
        />
      ))}
      <style>{`
        @keyframes confetti-fall {
          0% {
            transform: translate(0, 0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translate(var(--vx), calc(var(--vy) + 500px)) rotate(var(--rot));
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
