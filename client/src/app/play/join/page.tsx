'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { getSocket } from '@/lib/socket';

export default function JoinPage() {
  const router = useRouter();
  const [roomCode, setRoomCode] = useState('');
  const [error, setError] = useState('');
  const [isJoining, setIsJoining] = useState(false);

  const handleJoin = () => {
    if (!roomCode.trim() || roomCode.length < 4) {
      setError('Please enter a valid room code');
      return;
    }

    setError('');
    setIsJoining(true);

    const socket = getSocket();
    const code = roomCode.toUpperCase().trim();

    socket.emit('join-room', { roomCode: code });

    socket.once('joined', () => {
      setIsJoining(false);
      router.push(`/play/${code}`);
    });

    socket.once('error', ({ message }: { message: string }) => {
      setIsJoining(false);
      setError(message);
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleJoin();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md animate-slide-up">
        {/* Back button */}
        <div className="mb-8 text-center">
          <button
            onClick={() => router.back()}
            className="text-sm text-gray-500 hover:text-gray-400 transition-colors"
          >
            ← Back
          </button>
        </div>

        <div className="glass-card-strong p-8 sm:p-10">
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
              <span className="text-3xl">🎮</span>
            </div>
          </div>

          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-white mb-2">Join a Quiz</h1>
            <p className="text-gray-400 text-sm">Enter the room code shared by your host</p>
          </div>

          {error && (
            <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm text-center animate-fade-in">
              {error}
            </div>
          )}

          <div className="space-y-6">
            <div>
              <input
                type="text"
                placeholder="ROOM CODE"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                onKeyDown={handleKeyDown}
                maxLength={6}
                className="w-full px-6 py-5 bg-white/5 border-2 border-white/10 rounded-2xl text-white text-center text-3xl font-mono font-bold tracking-[0.4em] placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500/50 transition-all duration-200"
                autoFocus
              />
            </div>

            <Button
              onClick={handleJoin}
              className="w-full"
              size="lg"
              isLoading={isJoining}
              disabled={!roomCode.trim()}
            >
              🚀 Join Game
            </Button>
          </div>

          <div className="mt-6 text-center">
            <p className="text-xs text-gray-500">
              Ask your quiz host for the room code
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
