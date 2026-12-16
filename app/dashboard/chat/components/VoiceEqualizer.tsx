"use client";

export default function VoiceEqualizer() {
  const bars = [
    { delay: "0ms", height: "h-2.5" },
    { delay: "120ms", height: "h-3.5" },
    { delay: "240ms", height: "h-2" },
    { delay: "80ms", height: "h-3" },
  ];

  return (
    <span
      className="inline-flex items-end gap-0.5 h-3.5 px-1"
      aria-hidden="true"
    >
      {bars.map((bar, idx) => (
        <span
          key={idx}
          style={{ animationDelay: bar.delay }}
          className={`w-0.5 rounded-full bg-primary ${bar.height} animate-pulse motion-reduce:animate-none`}
        />
      ))}
    </span>
  );
}
