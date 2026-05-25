'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Quiz, Session } from '@/types';
import api from '@/lib/api';
import Navbar from '@/components/layout/Navbar';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import { getSocket } from '@/lib/socket';

export default function DashboardPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [roomCode, setRoomCode] = useState('');
  const [joinError, setJoinError] = useState('');
  const [joinLoading, setJoinLoading] = useState(false);
  const [deleteModal, setDeleteModal] = useState<string | null>(null);
  const [launchLoading, setLaunchLoading] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [quizRes, sessionRes] = await Promise.all([
        api.get('/quizzes').catch(() => ({ data: { quizzes: [] } })),
        api.get('/sessions').catch(() => ({ data: { sessions: [] } })),
      ]);
      setQuizzes(quizRes.data.quizzes || quizRes.data || []);
      setSessions(sessionRes.data.sessions || sessionRes.data || []);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/quizzes/${id}`);
      setQuizzes((prev) => prev.filter((q) => q.id !== id));
      setDeleteModal(null);
    } catch (err) {
      console.error('Failed to delete quiz:', err);
    }
  };

  const handleLaunch = async (quizId: string) => {
    setLaunchLoading(quizId);
    try {
      const socket = getSocket();
      socket.emit('create-room', { quizId });

      socket.once('room-created', ({ roomCode }: { roomCode: string }) => {
        setLaunchLoading(null);
        router.push(`/play/${roomCode}`);
      });

      socket.once('error', ({ message }: { message: string }) => {
        setLaunchLoading(null);
        alert(message);
      });
    } catch (err) {
      setLaunchLoading(null);
      console.error('Failed to launch quiz:', err);
    }
  };

  const handleJoin = async () => {
    if (!roomCode.trim()) return;
    setJoinError('');
    setJoinLoading(true);

    try {
      const socket = getSocket();
      socket.emit('join-room', { roomCode: roomCode.toUpperCase() });

      socket.once('joined', () => {
        setJoinLoading(false);
        router.push(`/play/${roomCode.toUpperCase()}`);
      });

      socket.once('error', ({ message }: { message: string }) => {
        setJoinLoading(false);
        setJoinError(message);
      });
    } catch (err) {
      setJoinLoading(false);
      setJoinError('Failed to join room');
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const isOrganizer = user.role === 'ORGANIZER';

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome section */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
            Welcome back, <span className="gradient-text">{user.name}</span>
          </h1>
          <p className="text-gray-400">
            {isOrganizer ? 'Manage your quizzes and host live sessions.' : 'Join a quiz or view your history.'}
          </p>
        </div>

        {isOrganizer ? (
          /* ========== ORGANIZER VIEW ========== */
          <div className="space-y-8 animate-slide-up">
            {/* Actions */}
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => router.push('/quiz/create')}>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Create Quiz
              </Button>
            </div>

            {/* Quiz List */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <span>📝</span> Your Quizzes
                <span className="text-sm font-normal text-gray-500">({quizzes.length})</span>
              </h2>

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="glass-card p-6 animate-pulse">
                      <div className="h-5 bg-white/10 rounded w-3/4 mb-3" />
                      <div className="h-4 bg-white/5 rounded w-1/2 mb-4" />
                      <div className="h-8 bg-white/5 rounded w-full" />
                    </div>
                  ))}
                </div>
              ) : quizzes.length === 0 ? (
                <Card className="text-center py-12">
                  <p className="text-gray-400 mb-4">You haven&apos;t created any quizzes yet</p>
                  <Button onClick={() => router.push('/quiz/create')} size="sm">
                    Create Your First Quiz
                  </Button>
                </Card>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {quizzes.map((quiz) => (
                    <Card key={quiz.id} hover className="flex flex-col">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-white text-lg leading-tight">{quiz.title}</h3>
                          {quiz.category && (
                            <span className="inline-block mt-1 px-2 py-0.5 text-xs bg-purple-500/15 text-purple-300 rounded-full border border-purple-500/20">
                              {quiz.category}
                            </span>
                          )}
                        </div>
                        {quiz.isPublished && (
                          <span className="px-2 py-0.5 text-xs bg-emerald-500/15 text-emerald-400 rounded-full border border-emerald-500/20">
                            Published
                          </span>
                        )}
                      </div>

                      {quiz.description && (
                        <p className="text-sm text-gray-400 mb-3 line-clamp-2">{quiz.description}</p>
                      )}

                      <div className="flex items-center gap-3 text-xs text-gray-500 mb-4">
                        <span>{quiz.questions?.length || 0} questions</span>
                        <span>•</span>
                        <span>{quiz.timeLimit}s per question</span>
                      </div>

                      <div className="mt-auto flex items-center gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleLaunch(quiz.id)}
                          isLoading={launchLoading === quiz.id}
                        >
                          🚀 Launch
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => router.push(`/quiz/${quiz.id}/edit`)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteModal(quiz.id)}
                        >
                          <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Session History */}
            {sessions.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <span>📊</span> Session History
                </h2>
                <div className="space-y-3">
                  {sessions.slice(0, 10).map((session) => (
                    <Card key={session.id} hover padding="sm" onClick={() => router.push(`/play/${session.roomCode}`)}>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-white font-medium">{session.quiz?.title || 'Quiz Session'}</p>
                          <p className="text-sm text-gray-400">
                            Room: {session.roomCode} • {session.players?.length || 0} players
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-1 text-xs rounded-full font-medium ${
                            session.status === 'FINISHED'
                              ? 'bg-gray-500/15 text-gray-400'
                              : session.status === 'ACTIVE'
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : 'bg-amber-500/15 text-amber-400'
                          }`}
                        >
                          {session.status}
                        </span>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* ========== PARTICIPANT VIEW ========== */
          <div className="space-y-8 animate-slide-up">
            {/* Join Section */}
            <Card padding="lg">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <span>🎮</span> Join a Quiz
              </h2>
              <div className="flex gap-3">
                <Input
                  placeholder="Enter room code"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  inputSize="lg"
                  className="font-mono text-lg tracking-widest"
                  maxLength={6}
                  error={joinError}
                />
                <Button size="lg" onClick={handleJoin} isLoading={joinLoading} disabled={!roomCode.trim()}>
                  Join
                </Button>
              </div>
            </Card>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[
                { label: 'Quizzes Played', value: sessions.length, icon: '📊' },
                {
                  label: 'Avg Score',
                  value: sessions.length > 0 ? Math.round(sessions.reduce((a, s) => a + (s.players?.[0]?.score || 0), 0) / sessions.length) : 0,
                  icon: '⭐',
                },
                { label: 'Total Sessions', value: sessions.length, icon: '🎯' },
              ].map((stat, i) => (
                <Card key={i} className="text-center">
                  <span className="text-2xl mb-2 block">{stat.icon}</span>
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                  <p className="text-xs text-gray-400 mt-1">{stat.label}</p>
                </Card>
              ))}
            </div>

            {/* History */}
            {sessions.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <span>📜</span> Quiz History
                </h2>
                <div className="space-y-3">
                  {sessions.map((session) => (
                    <Card key={session.id} hover padding="sm">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-white font-medium">{session.quiz?.title || 'Quiz Session'}</p>
                          <p className="text-sm text-gray-400">
                            {session.createdAt
                              ? new Date(session.createdAt).toLocaleDateString()
                              : 'Recent'}
                          </p>
                        </div>
                        <span className="text-sm text-gray-400">
                          Score: <span className="text-white font-semibold">{session.players?.[0]?.score || 0}</span>
                        </span>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={!!deleteModal} onClose={() => setDeleteModal(null)} title="Delete Quiz">
        <p className="text-gray-300 mb-6">
          Are you sure you want to delete this quiz? This action cannot be undone.
        </p>
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => setDeleteModal(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => deleteModal && handleDelete(deleteModal)}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}
