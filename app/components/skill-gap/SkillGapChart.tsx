"use client";

import { useState } from "react";
import { BarChart3 } from "lucide-react";
import {
  AREA_PATH,
  AREA_STATES,
  CURVE_PATH,
  CURVE_STATES,
  SKILL_GAP_MILESTONES,
} from "./milestones";

export default function SkillGapChart() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <div className="card-premium rounded-2xl p-6 sm:p-10 shadow-sm border border-border/80 bg-card relative overflow-hidden">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center border border-primary/20 shadow-xs">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-heading font-medium text-lg sm:text-xl text-foreground leading-tight">
              Career Growth
            </h3>
            <span className="text-xs text-muted-foreground font-normal">
              (with AI Skills)
            </span>
          </div>
        </div>

        <div className="bg-primary text-primary-foreground px-4 py-2 rounded-xl shadow-md shadow-primary/25 text-right flex flex-col items-end">
          <span className="text-sm sm:text-base font-bold tracking-tight leading-none">
            2–4X
          </span>
          <span className="text-[10px] font-semibold text-primary-foreground/90 uppercase tracking-wider mt-0.5">
            Faster Growth
          </span>
        </div>
      </div>

      <div className="relative pt-4 pb-2">
        <style>{`
          @keyframes curveBeamMovement {
            0% { stroke-dashoffset: 950; }
            100% { stroke-dashoffset: -950; }
          }
          .curve-flowing-beam {
            stroke-dasharray: 140 800;
            animation: curveBeamMovement 4s linear infinite;
          }
        `}</style>

        {hoveredIdx !== null && (
          <div
            className="absolute z-20 -top-6 transform -translate-x-1/2 pointer-events-none transition-all duration-200"
            style={{
              left: `${(SKILL_GAP_MILESTONES[hoveredIdx].x / 800) * 100}%`,
            }}
          >
            <div className="bg-popover text-popover-foreground border border-border shadow-lg rounded-xl px-3.5 py-1.5 text-xs text-center whitespace-nowrap">
              <span className="font-semibold text-primary">
                {SKILL_GAP_MILESTONES[hoveredIdx].year}
              </span>
              :{" "}
              <span className="text-foreground">
                {SKILL_GAP_MILESTONES[hoveredIdx].salary}
              </span>{" "}
              <span className="text-muted-foreground font-mono">
                ({SKILL_GAP_MILESTONES[hoveredIdx].multiplier})
              </span>
            </div>
          </div>
        )}

        <svg
          viewBox="0 0 800 200"
          className="w-full h-auto overflow-visible select-none"
        >
          <defs>
            <linearGradient id="growthAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.32">
                <animate
                  attributeName="stopOpacity"
                  values="0.25;0.38;0.25"
                  dur="4s"
                  repeatCount="indefinite"
                />
              </stop>
              <stop offset="60%" stopColor="var(--color-primary)" stopOpacity="0.08" />
              <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.0" />
            </linearGradient>

            <linearGradient id="beamGlowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </linearGradient>

            <filter id="curveGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow
                dx="0"
                dy="4"
                stdDeviation="6"
                floodColor="var(--color-primary)"
                floodOpacity="0.3"
              />
            </filter>
            <filter id="orbGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="4" />
            </filter>
          </defs>

          <path
            d={AREA_PATH}
            fill="url(#growthAreaGradient)"
            className="transition-all duration-500 ease-out"
          >
            <animate
              attributeName="d"
              dur="6s"
              repeatCount="indefinite"
              values={AREA_STATES.join("; ")}
            />
          </path>

          <path
            d={CURVE_PATH}
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth="3.5"
            strokeLinecap="round"
            filter="url(#curveGlow)"
            className="transition-all duration-500 ease-out"
          >
            <animate
              attributeName="d"
              dur="6s"
              repeatCount="indefinite"
              values={CURVE_STATES.join("; ")}
            />
          </path>

          <path
            d={CURVE_PATH}
            fill="none"
            stroke="url(#beamGlowGradient)"
            strokeWidth="4"
            strokeLinecap="round"
            className="curve-flowing-beam pointer-events-none"
          />

          <g className="pointer-events-none">
            <circle r="11" fill="var(--color-primary)" opacity="0.35">
              <animateMotion path={CURVE_PATH} dur="4s" repeatCount="indefinite" />
            </circle>
            <circle r="4" fill="#ffffff" filter="url(#orbGlow)">
              <animateMotion path={CURVE_PATH} dur="4s" repeatCount="indefinite" />
            </circle>
            <circle r="2.5" fill="#ffffff">
              <animateMotion path={CURVE_PATH} dur="4s" repeatCount="indefinite" />
            </circle>
          </g>

          {SKILL_GAP_MILESTONES.map((pt, idx) => {
            const isLast = idx === SKILL_GAP_MILESTONES.length - 1;
            const isHovered = hoveredIdx === idx;

            return (
              <g key={pt.year} className="cursor-pointer">
                {isLast && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="12"
                    fill="var(--color-primary)"
                    className="animate-ping opacity-30"
                  />
                )}

                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="20"
                  fill="transparent"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />

                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 8 : 6}
                  fill="var(--color-card)"
                  stroke="var(--color-primary)"
                  strokeWidth="3"
                  className="transition-all duration-200"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />

                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 3.5 : 2.5}
                  fill="var(--color-primary)"
                  className="transition-all duration-200"
                  pointerEvents="none"
                />
              </g>
            );
          })}
        </svg>

        <div className="flex justify-between items-center text-xs sm:text-sm font-medium text-muted-foreground pt-3 px-2 sm:px-4">
          {SKILL_GAP_MILESTONES.map((pt, idx) => (
            <span
              key={pt.year}
              className={`transition-colors cursor-pointer ${
                hoveredIdx === idx
                  ? "text-primary font-bold"
                  : "hover:text-foreground"
              }`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              {pt.year}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
