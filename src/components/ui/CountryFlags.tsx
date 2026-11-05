import React from "react";

export function IndiaFlag({ className = "w-7 h-5" }: { className?: string }) {
  return (
    <svg className={`${className} rounded shadow-sm shrink-0 border border-black/10`} viewBox="0 0 640 480">
      <path fill="#FF9933" d="M0 0h640v160H0z" />
      <path fill="#FFFFFF" d="M0 160h640v160H0z" />
      <path fill="#128807" d="M0 320h640v160H0z" />
      <circle cx="320" cy="240" r="60" fill="none" stroke="#000080" strokeWidth="12" />
      <circle cx="320" cy="240" r="12" fill="#000080" />
      {Array.from({ length: 24 }).map((_, i) => (
        <line
          key={i}
          x1="320"
          y1="240"
          x2={320 + 58 * Math.cos((i * 15 * Math.PI) / 180)}
          y2={240 + 58 * Math.sin((i * 15 * Math.PI) / 180)}
          stroke="#000080"
          strokeWidth="3.5"
        />
      ))}
    </svg>
  );
}

export function NigeriaFlag({ className = "w-7 h-5" }: { className?: string }) {
  return (
    <svg className={`${className} rounded shadow-sm shrink-0 border border-black/10`} viewBox="0 0 640 480">
      <path fill="#008751" d="M0 0h213.3v480H0z" />
      <path fill="#FFFFFF" d="M213.3 0h213.4v480H213.3z" />
      <path fill="#008751" d="M426.7 0H640v480H426.7z" />
    </svg>
  );
}

