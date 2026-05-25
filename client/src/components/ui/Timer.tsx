'use client';

import React, { useEffect, useState } from 'react';

interface TimerProps {
  timeRemaining: number;
  totalTime: number;
  size?: number;
}

export default function Timer({ timeRemaining, totalTime, size = 120 }: TimerProps) {
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (timeRemaining <= 5 && timeRemaining > 0) {
      setPulse(true);
      const timeout = setTimeout(() => setPulse(false), 300);
      return () => clearTimeout(timeout);
    }
  }, [timeRemaining]);

  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = totalTime > 0 ? timeRemaining / totalTime : 0;
  const strokeDashoffset = circumference * (1 - progress);

  // Color based on time remaining
  const getColor = () => {
    const ratio = totalTime > 0 ? timeRemaining / totalTime : 0;
    if (ratio > 0.5) return { stroke: '#10b981', glow: 'rgba(16, 185, 129, 0.3)' }; // emerald
    if (ratio > 0.25) return { stroke: '#f59e0b', glow: 'rgba(245, 158, 11, 0.3)' }; // amber
    return { stroke: '#ef4444', glow: 'rgba(239, 68, 68, 0.4)' }; // red
  };

  const color = getColor();

  return (
    <div
      className={`relative inline-flex items-center justify-center ${
        pulse ? 'animate-bounce-in' : ''
      }`}
      style={{ width: size, height: size }}
    >
      {/* Glow effect */}
      <div
        className="absolute inset-0 rounded-full blur-xl transition-all duration-500"
        style={{ backgroundColor: color.glow, opacity: timeRemaining <= 5 ? 0.6 : 0.2 }}
      />

      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="transform -rotate-90"
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="6"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color.stroke}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-1000 ease-linear"
          style={{
            filter: `drop-shadow(0 0 8px ${color.glow})`,
          }}
        />
      </svg>

      {/* Time display */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span
          className={`font-bold tabular-nums transition-colors duration-500 ${
            timeRemaining <= 5 ? 'text-red-400' : timeRemaining <= 10 ? 'text-amber-400' : 'text-white'
          }`}
          style={{ fontSize: size * 0.3 }}
        >
          {timeRemaining}
        </span>
      </div>
    </div>
  );
}
