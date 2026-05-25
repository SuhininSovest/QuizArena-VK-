'use client';

import React, { useState } from 'react';
import Button from '@/components/ui/Button';

interface LobbyProps {
  roomCode: string;
  playerCount: number;
  players: string[];
  isOrganizer: boolean;
  quizTitle?: string;
  onStart: () => void;
}

export default function Lobby({
  roomCode,
  playerCount,
  players,
  isOrganizer,
  quizTitle,
  onStart,
}: LobbyProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const textArea = document.createElement('textarea');
      textArea.value = roomCode;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] animate-fade-in">
      {/* Quiz Title */}
      {quizTitle && (
        <h2 className="text-xl sm:text-2xl font-bold text-white mb-8 text-center">{quizTitle}</h2>
      )}

      {/* Room Code */}
      <div className="mb-8">
        <p className="text-sm text-gray-400 text-center mb-3 uppercase tracking-wider font-medium">Room Code</p>
        <div
          onClick={handleCopy}
          className="relative flex items-center gap-3 px-8 py-4 bg-white/5 border-2 border-dashed border-purple-500/30 rounded-2xl cursor-pointer hover:border-purple-500/60 hover:bg-white/10 transition-all duration-300 group"
        >
          <span className="text-4xl sm:text-5xl font-mono font-bold text-white tracking-[0.3em]">
            {roomCode}
          </span>
          <div className="text-gray-400 group-hover:text-purple-400 transition-colors">
            {copied ? (
              <svg className="w-6 h-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
            )}
          </div>
          {copied && (
            <span className="absolute -top-8 left-1/2 -translate-x-1/2 text-sm text-emerald-400 animate-slide-up">
              Copied!
            </span>
          )}
        </div>
      </div>

      {/* Player Count */}
      <div className="mb-6 flex items-center gap-2">
        <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-gray-300">
          <span className="text-white font-semibold">{playerCount}</span> player{playerCount !== 1 ? 's' : ''} connected
        </span>
      </div>

      {/* Player List */}
      {players.length > 0 && (
        <div className="w-full max-w-sm mb-8">
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4">
            <h3 className="text-sm font-medium text-gray-400 mb-3 uppercase tracking-wider">Players</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
              {players.map((player, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 px-3 py-2 bg-white/5 rounded-lg animate-slide-up"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white text-sm font-semibold">
                    {player.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-white text-sm">{player}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Action */}
      {isOrganizer ? (
        <Button onClick={onStart} size="lg" disabled={playerCount < 1}>
          🚀 Start Quiz
        </Button>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
            <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" style={{ animationDelay: '0.2s' }} />
            <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" style={{ animationDelay: '0.4s' }} />
          </div>
          <p className="text-gray-400 text-sm">Waiting for host to start the quiz...</p>
        </div>
      )}
    </div>
  );
}
