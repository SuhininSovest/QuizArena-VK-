'use client';

import React from 'react';
import { LeaderboardEntry } from '@/types';

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  currentUserName?: string;
  showPodium?: boolean;
}

const podiumColors = [
  { gradient: 'from-yellow-400 to-amber-500', bg: 'bg-yellow-500/20', border: 'border-yellow-500/40', emoji: '🥇' },
  { gradient: 'from-gray-300 to-gray-400', bg: 'bg-gray-400/20', border: 'border-gray-400/40', emoji: '🥈' },
  { gradient: 'from-orange-400 to-amber-600', bg: 'bg-orange-500/20', border: 'border-orange-500/40', emoji: '🥉' },
];

export default function Leaderboard({ entries, currentUserName, showPodium = false }: LeaderboardProps) {
  const top3 = entries.slice(0, 3);
  const rest = entries.slice(showPodium ? 3 : 0);

  return (
    <div className="animate-fade-in">
      {/* Podium */}
      {showPodium && top3.length > 0 && (
        <div className="flex items-end justify-center gap-3 sm:gap-4 mb-8 pt-4">
          {/* 2nd place */}
          {top3[1] && (
            <div className="flex flex-col items-center animate-slide-up" style={{ animationDelay: '200ms' }}>
              <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full ${podiumColors[1].bg} border-2 ${podiumColors[1].border} flex items-center justify-center mb-2`}>
                <span className="text-2xl">{podiumColors[1].emoji}</span>
              </div>
              <p className={`text-sm font-semibold text-white max-w-[80px] truncate text-center ${
                currentUserName === top3[1].name ? 'text-purple-300' : ''
              }`}>
                {top3[1].name}
              </p>
              <p className="text-xs text-gray-400 font-medium">{top3[1].score} pts</p>
              <div className={`w-20 sm:w-24 h-20 mt-2 rounded-t-xl ${podiumColors[1].bg} border border-b-0 ${podiumColors[1].border} flex items-center justify-center`}>
                <span className="text-2xl font-bold text-gray-300">2</span>
              </div>
            </div>
          )}

          {/* 1st place */}
          {top3[0] && (
            <div className="flex flex-col items-center animate-slide-up" style={{ animationDelay: '100ms' }}>
              <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full ${podiumColors[0].bg} border-2 ${podiumColors[0].border} flex items-center justify-center mb-2 animate-pulse-glow`}>
                <span className="text-3xl">{podiumColors[0].emoji}</span>
              </div>
              <p className={`text-sm font-bold text-white max-w-[80px] truncate text-center ${
                currentUserName === top3[0].name ? 'text-purple-300' : ''
              }`}>
                {top3[0].name}
              </p>
              <p className="text-xs text-gray-400 font-medium">{top3[0].score} pts</p>
              <div className={`w-20 sm:w-24 h-28 mt-2 rounded-t-xl ${podiumColors[0].bg} border border-b-0 ${podiumColors[0].border} flex items-center justify-center`}>
                <span className="text-3xl font-bold text-yellow-400">1</span>
              </div>
            </div>
          )}

          {/* 3rd place */}
          {top3[2] && (
            <div className="flex flex-col items-center animate-slide-up" style={{ animationDelay: '300ms' }}>
              <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full ${podiumColors[2].bg} border-2 ${podiumColors[2].border} flex items-center justify-center mb-2`}>
                <span className="text-2xl">{podiumColors[2].emoji}</span>
              </div>
              <p className={`text-sm font-semibold text-white max-w-[80px] truncate text-center ${
                currentUserName === top3[2].name ? 'text-purple-300' : ''
              }`}>
                {top3[2].name}
              </p>
              <p className="text-xs text-gray-400 font-medium">{top3[2].score} pts</p>
              <div className={`w-20 sm:w-24 h-14 mt-2 rounded-t-xl ${podiumColors[2].bg} border border-b-0 ${podiumColors[2].border} flex items-center justify-center`}>
                <span className="text-2xl font-bold text-orange-400">3</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* List */}
      <div className="space-y-2">
        {(showPodium ? rest : entries).map((entry, index) => {
          const rank = showPodium ? index + 4 : entry.rank || index + 1;
          const isCurrentUser = currentUserName === entry.name;

          return (
            <div
              key={index}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isCurrentUser
                  ? 'bg-purple-500/20 border border-purple-500/30 ring-1 ring-purple-500/20'
                  : 'bg-white/5 border border-white/5 hover:bg-white/10'
              }`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              {/* Rank */}
              <span className={`w-8 text-center font-bold text-sm ${
                isCurrentUser ? 'text-purple-300' : 'text-gray-500'
              }`}>
                #{rank}
              </span>

              {/* Avatar */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold text-white ${
                isCurrentUser
                  ? 'bg-gradient-to-br from-purple-500 to-indigo-600'
                  : 'bg-white/10'
              }`}>
                {entry.name.charAt(0).toUpperCase()}
              </div>

              {/* Name */}
              <span className={`flex-1 font-medium text-sm ${
                isCurrentUser ? 'text-purple-200' : 'text-white'
              }`}>
                {entry.name}
                {isCurrentUser && <span className="ml-2 text-xs text-purple-400">(You)</span>}
              </span>

              {/* Score */}
              <span className={`font-bold text-sm tabular-nums ${
                isCurrentUser ? 'text-purple-300' : 'text-gray-300'
              }`}>
                {entry.score} pts
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
