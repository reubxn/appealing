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
  rawMark?: number;
  rawMarksNeeded?: number;
  targetThreshold?: number;
  marksAwayFinal?: number;
}

// 2025 fitted constants for PMA calculation
const A = 10.34;
const B = 0.0716;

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

function finalFromRaw(total: number, raw: number) {
  const pma = A * (total / 100) - B * raw;
  const adj = Math.round(pma);
  return Math.min(raw + adj, total);
}

function minRawForFinalAtLeast(total: number, threshold: number) {
  for (let m = 0; m <= total; m++) {
    if (finalFromRaw(total, m) >= threshold) return m;
  }
  return total;
}

// PMA-adjusted threshold: returns the raw mark needed to achieve a grade
function pmaAdjustedThreshold(total: number, code: GradeCode) {
  const finalThreshold = thresholdForGrade(total, code);
  return minRawForFinalAtLeast(total, finalThreshold);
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

function getGradeBorderColor(grade: GradeCode): string {
  const colors: Record<GradeCode, string> = {
    '1': 'border-emerald-500',
    '2': 'border-green-500',
    '3': 'border-lime-500',
    '4': 'border-yellow-500',
    '5': 'border-orange-500',
    '6': 'border-red-500',
    '7': 'border-red-600',
    '8': 'border-slate-500',
  };
  return colors[grade];
}

function getProgressColor(currentGrade: GradeCode, targetGrade: GradeCode, rawMark: number, total: number): string {
  // If no target or already at target, use current grade color
  if (!targetGrade || currentGrade === targetGrade) {
    return getGradeColor(currentGrade);
  }

  const currentRawThreshold = pmaAdjustedThreshold(total, currentGrade);
  const targetRawThreshold = pmaAdjustedThreshold(total, targetGrade);
  const progressRange = targetRawThreshold - currentRawThreshold;
  const currentProgress = rawMark - currentRawThreshold;
  
  // Calculate progress percentage toward target (0-100%)
  const progressPercent = progressRange > 0 ? Math.max(0, Math.min(100, (currentProgress / progressRange) * 100)) : 0;
  
  // Color based on progress toward target
  if (progressPercent >= 80) {
    return 'text-emerald-400 bg-emerald-950/30 border-emerald-800/30'; // Very close to target
  } else if (progressPercent >= 60) {
    return 'text-green-400 bg-green-950/30 border-green-800/30'; // Good progress
  } else if (progressPercent >= 40) {
    return 'text-yellow-400 bg-yellow-950/30 border-yellow-800/30'; // Moderate progress
  } else if (progressPercent >= 20) {
    return 'text-orange-400 bg-orange-950/30 border-orange-800/30'; // Some progress
  } else {
    return 'text-red-400 bg-red-950/30 border-red-800/30'; // Little progress toward target
  }
}

export function GradeDisplay({ 
  currentGrade, 
  level, 
  finalMark, 
  total, 
  targetGrade,
  showProgression = false,
  className,
  rawMark,
  rawMarksNeeded,
  targetThreshold,
  marksAwayFinal
}: GradeDisplayProps) {
  const currentLabel = gradeLabel(level, currentGrade);
  
  // Use progress-based coloring when there's a target grade, otherwise use current grade color
  const displayColors = targetGrade && showProgression && rawMark !== undefined
    ? getProgressColor(currentGrade, targetGrade, rawMark, total)
    : getGradeColor(currentGrade);

  // If there's a target grade, focus on progress toward it
  if (targetGrade && showProgression && targetGrade !== currentGrade) {
    const targetRawThreshold = pmaAdjustedThreshold(total, targetGrade);
    const targetFinalThreshold = thresholdForGrade(total, targetGrade);
    
    // Use rawMarksNeeded if available (appeals context), otherwise calculate from raw marks
    const marksNeeded = rawMarksNeeded !== undefined 
      ? rawMarksNeeded 
      : rawMark !== undefined 
        ? Math.max(0, targetRawThreshold - rawMark)
        : Math.max(0, targetFinalThreshold - finalMark);
    
    // Progress calculation based on raw marks when available
    const progressPercent = rawMark !== undefined 
      ? Math.min(100, (rawMark / targetRawThreshold) * 100)
      : Math.min(100, (finalMark / targetFinalThreshold) * 100);
    
    // Check if target has already been achieved
    const targetAchieved = rawMark !== undefined 
      ? rawMark >= targetRawThreshold
      : finalMark >= targetFinalThreshold;
    
    // Use green colors when target is achieved, otherwise use progress colors
    const achievedColors = 'text-emerald-400 bg-emerald-950/30 border-emerald-800/30';
    const finalDisplayColors = targetAchieved ? achievedColors : displayColors;
    
    return (
      <div className={cn("rounded-xl border p-6", finalDisplayColors, className)}>
        {/* Target Progress - Main Focus */}
        <div className="text-center mb-6">
          <div className="text-sm opacity-80 mb-2">
            {targetAchieved ? "Target Achieved!" : "Progress to Target Grade"}
          </div>
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="text-center">
              <div className="text-lg font-bold">{currentLabel}</div>
              <div className="text-xs opacity-70">Current</div>
            </div>
            <div className="flex-1 max-w-32">
              <div className="w-full bg-slate-800/50 rounded-full h-2 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-current to-indigo-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, progressPercent)}%` }}
                />
              </div>
            </div>
            <div className="text-center">
              <div className={cn("text-lg font-bold", getGradeBorderColor(targetGrade))}>
                {gradeLabel(level, targetGrade)}
              </div>
              <div className="text-xs opacity-70">Target</div>
            </div>
          </div>
          
          {/* Key Information */}
          {targetAchieved ? (
            <>
              <div className="text-2xl font-bold mb-1 text-emerald-400">
                🎉 Congratulations!
              </div>
              <div className="text-sm opacity-80">
                You've already achieved {gradeLabel(level, targetGrade)} with {finalMark} marks!
                {targetGrade !== '1' && " Consider aiming for an even higher grade."}
              </div>
            </>
          ) : (
            <>
              <div className="text-2xl font-bold mb-1">
                {marksNeeded} {rawMarksNeeded !== undefined ? 'raw marks' : 'marks'} needed
              </div>
              <div className="text-sm opacity-80 mb-3">
                {rawMarksNeeded !== undefined 
                  ? `Find ${marksNeeded} additional raw marks through appeals to reach ${gradeLabel(level, targetGrade)}`
                  : rawMark !== undefined
                    ? `You have ${rawMark} out of ${targetRawThreshold} raw marks required for ${gradeLabel(level, targetGrade)}`
                    : `You have ${finalMark} out of ${targetFinalThreshold} marks required for ${gradeLabel(level, targetGrade)}`
                }
              </div>
              
              {/* Target Formula Visualization */}
              {rawMarksNeeded !== undefined && rawMark !== undefined && (
                <div className="text-xs bg-slate-800/30 border border-slate-700/50 rounded-lg p-3">
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-2 text-sm font-mono mb-1">
                      <span className="text-slate-300">{rawMark}</span>
                      <span className="text-slate-400">+</span>
                      <span className="font-bold text-indigo-400">+{marksNeeded}</span>
                      <span className="text-slate-400">+</span>
                      <span className="font-bold text-green-400">
                        {(() => {
                          const targetRaw = rawMark + marksNeeded;
                          const pma = A * (total / 100) - B * targetRaw;
                          const rounded = Math.round(pma);
                          return rounded > 0 ? `+${rounded}` : rounded;
                        })()}
                      </span>
                      <span className="text-slate-400">=</span>
                      <span className="font-bold text-emerald-400">{targetFinalThreshold}</span>
                    </div>
                    <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
                      <span>Current</span>
                      <span>+</span>
                      <span>Appeals</span>
                      <span>+</span>
                      <span>PMA</span>
                      <span>=</span>
                      <span>Target</span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  // Default display for current grade without target
  const nextGrade = currentGrade === '1' ? '1' : (String(Number(currentGrade) - 1) as GradeCode);
  const nextRawThreshold = currentGrade === '1' ? total : pmaAdjustedThreshold(total, nextGrade);
  const nextFinalThreshold = currentGrade === '1' ? total : thresholdForGrade(total, nextGrade);
  
  // Use raw marks when available, otherwise use final marks
  const marksToNext = rawMark !== undefined 
    ? Math.max(0, nextRawThreshold - rawMark)
    : Math.max(0, nextFinalThreshold - finalMark);
  
  const currentMark = rawMark !== undefined ? rawMark : finalMark;
  const thresholdToUse = rawMark !== undefined ? nextRawThreshold : nextFinalThreshold;

  return (
    <div className={cn("rounded-xl border p-6", displayColors, className)}>
      {/* Current Grade - Simplified */}
      <div className="text-center mb-4">
        <div className="text-sm opacity-80 mb-2">Your Current Grade</div>
        <div className="text-4xl font-bold mb-2">{currentLabel}</div>
        <div className="text-lg opacity-90">
          {rawMark !== undefined ? `${rawMark} raw marks` : `${finalMark} final marks`} out of {total}
        </div>
      </div>

      {/* Next Grade Progress */}
      {currentGrade !== '1' && (
        <div className="text-center">
          <div className="text-sm opacity-80 mb-2">Next Grade Progress</div>
          <div className="text-xl font-bold mb-1">
            {marksToNext} {rawMark !== undefined ? 'raw marks' : 'marks'} to {gradeLabel(level, nextGrade)}
          </div>
          <div className="w-full bg-slate-800/30 rounded-full h-2 overflow-hidden">
            <div 
              className="h-full bg-indigo-500 rounded-full transition-all duration-300"
              style={{ 
                width: `${Math.min(100, (currentMark / thresholdToUse) * 100)}%` 
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}