export default function ReadinessRing({ score }: { score: number }) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative h-24 w-24 shrink-0 flex items-center justify-center">
      <svg
        className="h-24 w-24 -rotate-90"
        viewBox="0 0 96 96"
        aria-hidden="true"
      >
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="7"
          className="text-muted/60"
        />
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="text-primary transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-heading text-xl font-semibold text-foreground leading-none">
          {clamped}%
        </span>
        <span className="text-[10px] font-medium text-muted-foreground mt-1">
          Ready
        </span>
      </div>
    </div>
  );
}
