import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  className?: string;
}

export function Logo({ size = "md", showText = true, className }: LogoProps) {
  const sizes = {
    sm: { icon: 28, text: "text-base" },
    md: { icon: 36, text: "text-xl" },
    lg: { icon: 48, text: "text-2xl" },
  };

  const s = sizes[size];

  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <svg
        width={s.icon}
        height={s.icon}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
      >
        <rect width="48" height="48" rx="12" fill="url(#logoGrad)" />
        <path
          d="M14 32V16h6c4.4 0 8 3.6 8 8s-3.6 8-8 8h-6v8h-4zm4-12v8h2c2.2 0 4-1.8 4-4s-1.8-4-4-4h-2z"
          fill="#0A0A0B"
        />
        <path
          d="M28 32l8-16h4l-8 16h-4z"
          fill="#0A0A0B"
          opacity="0.85"
        />
        <defs>
          <linearGradient id="logoGrad" x1="0" y1="0" x2="48" y2="48">
            <stop stopColor="#E8D5A3" />
            <stop offset="1" stopColor="#C9A962" />
          </linearGradient>
        </defs>
      </svg>
      {showText && (
        <span className={cn("font-semibold tracking-tight", s.text)}>
          <span className="text-graphite-100">Guerra</span>{" "}
          <span className="text-brand">Finance</span>
        </span>
      )}
    </div>
  );
}
