'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Question, Option } from '@/types';
import api from '@/lib/api';
import Navbar from '@/components/layout/Navbar';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';

const emptyOption = (): Option => ({ text: '', isCorrect: false });

const emptyQuestion = (): Question => ({
  text: '',
  type: 'TEXT',
  answerType: 'SINGLE',
  points: 10,
  options: [emptyOption(), emptyOption(), emptyOption(), emptyOption()],
});

export default function CreateQuizPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [timeLimit, setTimeLimit] = useState(30);
  const [questions, setQuestions] = useState<Question[]>([emptyQuestion()]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'ORGANIZER')) {
      router.push('/dashboard');
    }
  }, [user, authLoading, router]);

  const updateQuestion = (index: number, updates: Partial<Question>) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === index ? { ...q, ...updates } : q))
    );
  };

  const updateOption = (qIndex: number, oIndex: number, updates: Partial<Option>) => {
    setQuestions((prev) =>
      prev.map((q, qi) =>
        qi === qIndex
          ? {
              ...q,
              options: q.options.map((o, oi) => {
                if (oi === oIndex) {
                  return { ...o, ...updates };
                }
                // For SINGLE answer type, uncheck others when one is checked
                if (updates.isCorrect && q.answerType === 'SINGLE') {
                  return { ...o, isCorrect: false };
                }
                return o;
              }),
            }
          : q
      )
    );
  };

  const addQuestion = () => {
    setQuestions((prev) => [...prev, emptyQuestion()]);
  };

  const removeQuestion = (index: number) => {
    if (questions.length <= 1) return;
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const addOption = (qIndex: number) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIndex ? { ...q, options: [...q.options, emptyOption()] } : q
      )
    );
  };

  const removeOption = (qIndex: number, oIndex: number) => {
    setQuestions((prev) =>
      prev.map((q, qi) =>
        qi === qIndex && q.options.length > 2
          ? { ...q, options: q.options.filter((_, oi) => oi !== oIndex) }
          : q
      )
    );
  };

  const handleSave = async () => {
    setError('');
    setSaving(true);

    try {
      const payload = {
        title,
        description,
        category,
        timeLimit,
        questions: questions.map((q, index) => ({
          text: q.text,
          type: q.type,
          imageUrl: q.imageUrl,
          answerType: q.answerType,
          points: q.points,
          order: index + 1,
          options: q.options.map((o) => ({
            text: o.text,
            isCorrect: o.isCorrect || false,
          })),
        })),
      };

      await api.post('/quizzes', payload);
      setSuccess(true);
      setTimeout(() => router.push('/dashboard'), 1500);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save quiz');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8 animate-fade-in">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Create Quiz</h1>
            <p className="text-gray-400 text-sm mt-1">Build an engaging quiz for your audience</p>
          </div>
          <Button variant="ghost" onClick={() => router.push('/dashboard')}>
            ← Back
          </Button>
        </div>

        {success && (
          <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-center animate-fade-in">
            ✅ Quiz created successfully! Redirecting...
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-center animate-fade-in">
            {error}
          </div>
        )}

        <div className="space-y-6 animate-slide-up">
          {/* Quiz Details */}
          <Card>
            <h2 className="text-lg font-semibold text-white mb-4">Quiz Details</h2>
            <div className="space-y-4">
              <Input
                label="Title"
                placeholder="e.g., JavaScript Fundamentals"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
              <Input
                label="Description"
                placeholder="Brief description of your quiz"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Category"
                  placeholder="e.g., Programming"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
                <Input
                  label="Time Limit (seconds)"
                  type="number"
                  min="5"
                  max="300"
                  value={timeLimit.toString()}
                  onChange={(e) => setTimeLimit(parseInt(e.target.value) || 30)}
                />
              </div>
            </div>
          </Card>

          {/* Questions */}
          {questions.map((question, qIndex) => (
            <Card key={qIndex} className="relative">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-purple-500/20 flex items-center justify-center text-sm text-purple-300 font-bold">
                    {qIndex + 1}
                  </span>
                  Question
                </h3>
                {questions.length > 1 && (
                  <button
                    onClick={() => removeQuestion(qIndex)}
                    className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all duration-200"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                )}
              </div>

              <div className="space-y-4">
                <Input
                  label="Question Text"
                  placeholder="What is...?"
                  value={question.text}
                  onChange={(e) => updateQuestion(qIndex, { text: e.target.value })}
                  required
                />

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {/* Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Type</label>
                    <select
                      value={question.type}
                      onChange={(e) => updateQuestion(qIndex, { type: e.target.value as 'TEXT' | 'IMAGE' })}
                      className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 transition-all duration-200"
                    >
                      <option value="TEXT">Text</option>
                      <option value="IMAGE">Image</option>
                    </select>
                  </div>

                  {/* Answer Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Answer</label>
                    <select
                      value={question.answerType}
                      onChange={(e) => updateQuestion(qIndex, { answerType: e.target.value as 'SINGLE' | 'MULTIPLE' })}
                      className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 transition-all duration-200"
                    >
                      <option value="SINGLE">Single</option>
                      <option value="MULTIPLE">Multiple</option>
                    </select>
                  </div>

                  {/* Points */}
                  <div>
                    <Input
                      label="Points"
                      type="number"
                      min="1"
                      max="100"
                      value={question.points.toString()}
                      onChange={(e) => updateQuestion(qIndex, { points: parseInt(e.target.value) || 10 })}
                    />
                  </div>

                  {/* Image URL */}
                  {question.type === 'IMAGE' && (
                    <div>
                      <Input
                        label="Image URL"
                        placeholder="https://..."
                        value={question.imageUrl || ''}
                        onChange={(e) => updateQuestion(qIndex, { imageUrl: e.target.value })}
                      />
                    </div>
                  )}
                </div>

                {/* Options */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Options
                    <span className="text-xs text-gray-500 ml-2">
                      (Mark correct {question.answerType === 'SINGLE' ? 'answer' : 'answers'})
                    </span>
                  </label>
                  <div className="space-y-2">
                    {question.options.map((option, oIndex) => (
                      <div key={oIndex} className="flex items-center gap-2">
                        {/* Correct toggle */}
                        <button
                          type="button"
                          onClick={() => updateOption(qIndex, oIndex, { isCorrect: !option.isCorrect })}
                          className={`flex-shrink-0 w-8 h-8 rounded-${
                            question.answerType === 'SINGLE' ? 'full' : 'lg'
                          } border-2 flex items-center justify-center transition-all duration-200 ${
                            option.isCorrect
                              ? 'border-emerald-500 bg-emerald-500/20 text-emerald-400'
                              : 'border-gray-600 hover:border-gray-400'
                          }`}
                        >
                          {option.isCorrect && (
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </button>

                        {/* Option text */}
                        <input
                          placeholder={`Option ${oIndex + 1}`}
                          value={option.text}
                          onChange={(e) => updateOption(qIndex, oIndex, { text: e.target.value })}
                          className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 transition-all duration-200"
                        />

                        {/* Remove option */}
                        {question.options.length > 2 && (
                          <button
                            onClick={() => removeOption(qIndex, oIndex)}
                            className="p-1.5 text-gray-500 hover:text-red-400 rounded-lg transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => addOption(qIndex)}
                    className="mt-2 text-sm text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-1"
                  >
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add option
                  </button>
                </div>
              </div>
            </Card>
          ))}

          {/* Add question */}
          <button
            onClick={addQuestion}
            className="w-full py-4 border-2 border-dashed border-white/10 hover:border-purple-500/30 rounded-2xl text-gray-400 hover:text-purple-400 transition-all duration-200 flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Question
          </button>

          {/* Save */}
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="secondary" onClick={() => router.push('/dashboard')}>
              Cancel
            </Button>
            <Button onClick={handleSave} isLoading={saving} disabled={!title || questions.some((q) => !q.text)}>
              💾 Save Quiz
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
