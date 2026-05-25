'use client';

import React from 'react';

interface AnswerOptionsProps {
  options: { id: string; text: string }[];
  selectedIds: string[];
  correctIds?: string[];
  answerType: 'SINGLE' | 'MULTIPLE';
  disabled: boolean;
  showResults: boolean;
  onToggle: (optionId: string) => void;
}

const optionColors = [
  { bg: 'from-rose-600/20 to-pink-600/20', border: 'border-rose-500/30', hover: 'hover:border-rose-500/60 hover:bg-rose-500/10', selected: 'border-rose-400 bg-rose-500/20' },
  { bg: 'from-blue-600/20 to-cyan-600/20', border: 'border-blue-500/30', hover: 'hover:border-blue-500/60 hover:bg-blue-500/10', selected: 'border-blue-400 bg-blue-500/20' },
  { bg: 'from-amber-600/20 to-yellow-600/20', border: 'border-amber-500/30', hover: 'hover:border-amber-500/60 hover:bg-amber-500/10', selected: 'border-amber-400 bg-amber-500/20' },
  { bg: 'from-emerald-600/20 to-teal-600/20', border: 'border-emerald-500/30', hover: 'hover:border-emerald-500/60 hover:bg-emerald-500/10', selected: 'border-emerald-400 bg-emerald-500/20' },
  { bg: 'from-violet-600/20 to-purple-600/20', border: 'border-violet-500/30', hover: 'hover:border-violet-500/60 hover:bg-violet-500/10', selected: 'border-violet-400 bg-violet-500/20' },
  { bg: 'from-orange-600/20 to-red-600/20', border: 'border-orange-500/30', hover: 'hover:border-orange-500/60 hover:bg-orange-500/10', selected: 'border-orange-400 bg-orange-500/20' },
];

export default function AnswerOptions({
  options,
  selectedIds,
  correctIds,
  answerType,
  disabled,
  showResults,
  onToggle,
}: AnswerOptionsProps) {
  const getOptionStyle = (optionId: string, index: number) => {
    const colors = optionColors[index % optionColors.length];
    const isSelected = selectedIds.includes(optionId);
    const isCorrect = correctIds?.includes(optionId);

    if (showResults) {
      if (isCorrect) {
        return 'border-emerald-400 bg-emerald-500/20 ring-2 ring-emerald-500/30';
      }
      if (isSelected && !isCorrect) {
        return 'border-red-400 bg-red-500/20 ring-2 ring-red-500/30';
      }
      return `${colors.border} bg-white/5 opacity-50`;
    }

    if (isSelected) {
      return `${colors.selected} ring-2 ring-white/20 scale-[1.02]`;
    }

    return `${colors.border} bg-gradient-to-br ${colors.bg} ${disabled ? 'opacity-50' : colors.hover}`;
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
      {options.map((option, index) => {
        const isSelected = selectedIds.includes(option.id);
        const isCorrect = showResults && correctIds?.includes(option.id);
        const isWrong = showResults && isSelected && !correctIds?.includes(option.id);

        return (
          <button
            key={option.id}
            onClick={() => !disabled && onToggle(option.id)}
            disabled={disabled}
            className={`relative flex items-center gap-4 p-4 sm:p-5 rounded-xl border-2 text-left transition-all duration-200 ${getOptionStyle(option.id, index)} ${
              disabled ? 'cursor-not-allowed' : 'cursor-pointer active:scale-[0.98]'
            }`}
          >
            {/* Selection indicator */}
            <div
              className={`flex-shrink-0 w-6 h-6 rounded-${answerType === 'SINGLE' ? 'full' : 'md'} border-2 flex items-center justify-center transition-all duration-200 ${
                isSelected
                  ? 'border-white bg-white'
                  : 'border-gray-500'
              }`}
            >
              {isSelected && (
                <svg className="w-4 h-4 text-gray-900" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>

            {/* Option text */}
            <span className="text-white font-medium text-sm sm:text-base flex-1">{option.text}</span>

            {/* Result icons */}
            {showResults && isCorrect && (
              <span className="text-emerald-400 text-xl animate-bounce-in">✓</span>
            )}
            {showResults && isWrong && (
              <span className="text-red-400 text-xl animate-bounce-in">✗</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
