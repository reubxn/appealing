import React from 'react';
import { cn } from '@/lib/utils';

type GradeCode = '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8';

interface GradeDisplayProps {
  currentGrade: GradeCode;
  level: 'HL' | 'OL';
  finalMark: number;
  total: number;
  targetGrade?: GradeCode;
  showProgression?: boolean;
  className?: string;
}

// Grade boundaries as percentages
const GRADE_PCTS: Record<GradeCode, number> = {
  '1': 0.90,
  '2': 0.80,
  '3': 0.70,
  '4': 0.60,
  '5': 0.50,
  '6': 0.40,
  '7': 0.30,
  '8': 0.00,
};

function gradeLabel(level: 'HL' | 'OL', code: GradeCode) { 
  return (level === 'HL' ? 'H' : 'O') + code; 
}

function thresholdForGrade(total: number, code: GradeCode) { 
  return Math.ceil(total * GRADE_PCTS[code]); 
}

function getGradeColor(grade: GradeCode): string {
  const colors: Record<GradeCode, string> = {
    '1': 'text-emerald-400 bg-emerald-950/30 border-emerald-800/30',
    '2': 'text-green-400 bg-green-950/30 border-green-800/30',
    '3': 'text-lime-400 bg-lime-950/30 border-lime-800/30',
    '4': 'text-yellow-400 bg-yellow-950/30 border-yellow-800/30',
    '5': 'text-orange-400 bg-orange-950/30 border-orange-800/30',
    '6': 'text-red-400 bg-red-950/30 border-red-800/30',
    '7': 'text-red-500 bg-red-950/40 border-red-800/40',
    '8': 'text-slate-400 bg-slate-950/40 border-slate-800/40',
  };
  return colors[grade];
}

export function GradeDisplay({ 
  currentGrade, 
  level, 
  finalMark, 
  total, 
  targetGrade,
  showProgression = false,
  className 
}: GradeDisplayProps) {
  const currentThreshold = thresholdForGrade(total, currentGrade);
  const currentLabel = gradeLabel(level, currentGrade);
  const currentColors = getGradeColor(currentGrade);

  return (
    <div className={cn("rounded-xl border p-4", currentColors, className)}>
      {/* Current Grade Display */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="text-sm opacity-80">Current Grade</div>
          <div className="text-2xl font-bold">{currentLabel}</div>
        </div>
        <div className="text-right">
          <div className="text-sm opacity-80">Final Mark</div>
          <div className="text-xl font-semibold">{finalMark} / {total}</div>
        </div>
      </div>

      {/* Grade Boundary Indicator */}
      <div className="mb-3">
        <div className="flex justify-between text-xs opacity-80 mb-1">
          <span>Grade boundary</span>
          <span>{currentThreshold} marks</span>
        </div>
        <div className="w-full bg-slate-800/50 rounded-full h-2 overflow-hidden">
          <div 
            className="h-full bg-current rounded-full transition-all duration-300"
            style={{ 
              width: `${Math.min(100, (finalMark / currentThreshold) * 100)}%` 
            }}
          />
        </div>
      </div>

      {/* Progression Visualization */}
      {showProgression && targetGrade && targetGrade !== currentGrade && (
        <div className="pt-3 border-t border-current/20">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <span className="opacity-80">Progress to</span>
              <span className="font-semibold">{gradeLabel(level, targetGrade)}</span>
            </div>
            <div className="text-xs opacity-70">
              {thresholdForGrade(total, targetGrade)} marks needed
            </div>
          </div>
          <div className="mt-2 w-full bg-slate-800/30 rounded-full h-1.5 overflow-hidden">
            <div 
              className="h-full bg-indigo-500 rounded-full transition-all duration-300"
              style={{ 
                width: `${Math.min(100, (finalMark / thresholdForGrade(total, targetGrade)) * 100)}%` 
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}