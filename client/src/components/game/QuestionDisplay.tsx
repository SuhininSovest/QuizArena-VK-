'use client';

import React from 'react';
import { GameQuestion } from '@/types';

interface QuestionDisplayProps {
  question: GameQuestion;
  questionIndex: number;
  totalQuestions: number;
}

export default function QuestionDisplay({
  question,
  questionIndex,
  totalQuestions,
}: QuestionDisplayProps) {
  return (
    <div className="animate-slide-up">
      {/* Question header */}
      <div className="flex items-center justify-between mb-4">
        <span className="px-3 py-1 bg-white/10 rounded-full text-sm text-gray-300 font-medium">
          Question {questionIndex + 1} of {totalQuestions}
        </span>
        <span className="px-3 py-1 bg-purple-500/20 rounded-full text-sm text-purple-300 font-medium border border-purple-500/30">
          {question.points} {question.points === 1 ? 'point' : 'points'}
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full h-1.5 bg-white/10 rounded-full mb-6 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full transition-all duration-500"
          style={{ width: `${((questionIndex + 1) / totalQuestions) * 100}%` }}
        />
      </div>

      {/* Question text */}
      <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-4 leading-tight">
        {question.text}
      </h2>

      {/* Question image */}
      {question.type === 'IMAGE' && question.imageUrl && (
        <div className="mb-6 rounded-xl overflow-hidden border border-white/10">
          <img
            src={question.imageUrl}
            alt="Question"
            className="w-full max-h-72 object-cover"
          />
        </div>
      )}

      {/* Answer type hint */}
      <p className="text-sm text-gray-400 mb-2">
        {question.answerType === 'MULTIPLE' ? '✨ Select all correct answers' : '👆 Select one answer'}
      </p>
    </div>
  );
}
