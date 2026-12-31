import { useState } from 'react';

interface AvatarEntry {
  initials: string;
  name: string;
  role: string;
  toneClass: string;
}

const BUILD_CONTRIBUTORS: AvatarEntry[] = [
  {
    initials: 'SA',
    name: 'S A Sanush',
    role: 'Product & Frontend',
    toneClass: 'bg-action-upi text-action-ink',
  },
  {
    initials: 'SK',
    name: 'Studio Concept',
    role: 'Blender & CAD Spec',
    toneClass: 'bg-surface text-ink-primary border border-border-strong',
  },
];

/**
 * Colored-initials avatar stack with pointer-gated fan-out and neighbor lift
 * (Reel 4 #10 Initials fallback, Reel 9 #5 Avatar fan-out, Reel 10 #8 Neighbor lift).
 */
export function InitialsAvatar() {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="flex items-center gap-3"
      onMouseEnter={() => {
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
          setHovered(true);
        }
      }}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="flex items-center" aria-label="Concept build contributors">
        {BUILD_CONTRIBUTORS.map((person, index) => (
          <div
            key={person.initials}
            title={`${person.name} — ${person.role}`}
            style={{
              transform: hovered
                ? `translateX(${index * 8}px) translateY(${index === 0 ? -2 : -3}px)`
                : `translateX(${index * -6}px)`,
              transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ring-2 ring-canvas ${person.toneClass}`}
          >
            {person.initials}
          </div>
        ))}
      </div>
      <div className="text-sm leading-snug">
        <p className="font-medium text-ink-primary">Semb Build Notes</p>
        <p className="text-ink-muted">Concept hardware by S A Sanush</p>
      </div>
    </div>
  );
}
