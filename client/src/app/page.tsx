'use client';

import React from 'react';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const { user } = useAuth();
  const router = useRouter();

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Floating orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      {/* Top bar */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <span className="text-xl font-bold text-white">
            Quiz<span className="text-purple-400">Arena</span>
          </span>
        </div>

        {user ? (
          <Button onClick={() => router.push('/dashboard')} variant="secondary" size="sm">
            Dashboard
          </Button>
        ) : (
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Link href="/register">
              <Button variant="primary" size="sm">
                Get Started
              </Button>
            </Link>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 flex flex-col items-center justify-center px-6 pt-16 sm:pt-24 pb-20 max-w-5xl mx-auto text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 bg-purple-500/10 border border-purple-500/20 rounded-full text-sm text-purple-300 animate-fade-in">
          <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
          Real-time multiplayer quizzes
        </div>

        {/* Heading */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold leading-tight mb-6 animate-slide-up">
          <span className="text-white">Make Learning</span>
          <br />
          <span className="gradient-text">Unforgettable</span>
        </h1>

        {/* Subtext */}
        <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mb-10 animate-slide-up animate-delay-100">
          Create engaging quizzes, host live sessions, and compete with friends in real-time. 
          The ultimate platform for interactive learning and fun.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-4 mb-16 animate-slide-up animate-delay-200">
          <Link href={user ? '/dashboard' : '/register'}>
            <Button size="lg" className="min-w-[200px]">
              🎯 Start as Organizer
            </Button>
          </Link>
          <Link href="/play/join">
            <Button variant="secondary" size="lg" className="min-w-[200px]">
              🎮 Join as Player
            </Button>
          </Link>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 w-full max-w-3xl animate-slide-up animate-delay-300">
          {[
            {
              icon: '⚡',
              title: 'Real-Time',
              desc: 'Live synchronization across all players with instant feedback',
            },
            {
              icon: '🏆',
              title: 'Competitive',
              desc: 'Live leaderboards, scoring, and rankings for every quiz',
            },
            {
              icon: '✨',
              title: 'Easy to Use',
              desc: 'Create quizzes in minutes, join with a simple room code',
            },
          ].map((feature, index) => (
            <div
              key={index}
              className="glass-card p-6 text-center hover:bg-white/[0.06] transition-all duration-300 hover:-translate-y-1 group"
            >
              <div className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-200">
                {feature.icon}
              </div>
              <h3 className="text-white font-semibold mb-1.5">{feature.title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </main>

      {/* Bottom gradient fade */}
      <div className="fixed bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-gray-950 to-transparent pointer-events-none z-10" />
    </div>
  );
}
