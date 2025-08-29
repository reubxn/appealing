import React, { useMemo, useState, useEffect, useRef, useCallback } from "react";
import { ChevronsUpDown, Check, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";

import { GradeDisplay } from "@/components/ui/grade-display";
import { RawMarkHelp } from "@/components/ui/raw-mark-help";

// 2025 fitted constants
const A = 10.34;
const B = 0.0716;

type SubjectItem = { label: string; hl: number; ol: number };
type SubjectGroup = { group: string; items: SubjectItem[] };

// Full subject set grouped for nicer UI
const SUBJECT_GROUPS: SubjectGroup[] = [
  {
    group: "Core",
    items: [
      { label: "Irish", hl: 600, ol: 600 },
      { label: "English", hl: 400, ol: 400 },
      { label: "Mathematics", hl: 600, ol: 400 },
    ],
  },
  {
    group: "Sciences",
    items: [
      { label: "Applied Mathematics", hl: 500, ol: 500 },
      { label: "Physics", hl: 400, ol: 400 },
      { label: "Chemistry", hl: 400, ol: 400 },
      { label: "Biology", hl: 400, ol: 400 },
      { label: "Agricultural Science", hl: 400, ol: 400 },
      { label: "Computer Science", hl: 400, ol: 400 },
    ],
  },
  {
    group: "Business",
    items: [
      { label: "Accounting", hl: 400, ol: 400 },
      { label: "Business", hl: 400, ol: 400 },
      { label: "Economics", hl: 400, ol: 400 },
    ],
  },
  {
    group: "Humanities",
    items: [
      { label: "History", hl: 400, ol: 400 },
      { label: "Geography", hl: 500, ol: 500 },
      { label: "Classical Studies", hl: 400, ol: 400 },
      { label: "Religious Education", hl: 400, ol: 400 },
      { label: "Politics & Society", hl: 400, ol: 400 },
    ],
  },
  {
    group: "Languages",
    items: [
      { label: "French", hl: 400, ol: 400 },
      { label: "German", hl: 400, ol: 400 },
      { label: "Spanish", hl: 400, ol: 400 },
      { label: "Italian", hl: 400, ol: 400 },
      { label: "Polish", hl: 400, ol: 400 },
      { label: "Mandarin Chinese", hl: 400, ol: 400 },
      { label: "Japanese", hl: 400, ol: 400 },
      { label: "Russian", hl: 400, ol: 400 },
      { label: "Arabic", hl: 400, ol: 400 },
      { label: "Latin", hl: 400, ol: 400 },
      { label: "Ancient Greek", hl: 400, ol: 400 },
    ],
  },
  {
    group: "Practical / Technical / Arts",
    items: [
      { label: "Art", hl: 400, ol: 400 },
      { label: "Music", hl: 400, ol: 400 },
      { label: "Design & Communication Graphics", hl: 400, ol: 400 },
      { label: "Engineering", hl: 400, ol: 400 },
      { label: "Construction Studies", hl: 400, ol: 400 },
      { label: "Home Economics", hl: 400, ol: 400 },
      { label: "Physical Education", hl: 500, ol: 500 },
    ],
  },
];

const SUBJECTS: SubjectItem[] = SUBJECT_GROUPS.flatMap((g) => g.items);

// Grade bands and thresholds
type GradeCode = '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8';
const GRADE_BANDS: GradeCode[] = ['1', '2', '3', '4', '5', '6', '7', '8'];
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

function gradeLabel(level: 'HL' | 'OL', code: GradeCode) { return (level === 'HL' ? 'H' : 'O') + code; }
function thresholdForGrade(total: number, code: GradeCode) { return Math.ceil(total * GRADE_PCTS[code]); }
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

function currentGradeFromFinal(total: number, finalMark: number): GradeCode {
  for (const code of GRADE_BANDS) {
    if (finalMark >= thresholdForGrade(total, code)) return code as GradeCode;
  }
  return '8';
}
function nextBetterGrade(code: GradeCode): GradeCode {
  return code === '1' ? '1' : (String(Number(code) - 1) as GradeCode);
}

function calcPMA(total: number, mark: number) {
  const pma = A * (total / 100) - B * mark;
  const rounded = Math.round(pma);
  const final = mark + rounded;
  const capped = Math.min(final, total);
  return { pma, rounded, final, capped };
}

// Small helper
function cn(...classes: (string | undefined | false)[]) {
  return classes.filter(Boolean).join(" ");
}

function clamp(n: number, min: number, max: number) { return Math.min(max, Math.max(min, n)); }

type SubjectEntry = {
  id: string;
  subjectIndex: number;
  level: "HL" | "OL";
  mark: number;
  targetGrade: GradeCode;
  touchedTarget: boolean;
};

export default function App() {
  const [subjects, setSubjects] = useState<SubjectEntry[]>([]);
  const [activeSubjectId, setActiveSubjectId] = useState<string | null>(null);
  const [showAddSubject, setShowAddSubject] = useState(false);

  // Load subjects from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('appeals-subjects');
      if (saved) {
        const parsed = JSON.parse(saved);
        setSubjects(parsed);
        // Set active subject to the first one if any exist
        if (parsed.length > 0) {
          setActiveSubjectId(parsed[0].id);
        }
      }
    } catch (error) {
      console.warn('Failed to load subjects from localStorage:', error);
    }
  }, []);

  // Save subjects to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('appeals-subjects', JSON.stringify(subjects));
    } catch (error) {
      console.warn('Failed to save subjects to localStorage:', error);
    }
  }, [subjects]);

  // Form state for adding new subjects
  const [newSubjectIndex, setNewSubjectIndex] = useState(0);
  const [newLevel, setNewLevel] = useState<"HL" | "OL">("HL");
  const [newMark, setNewMark] = useState<number>(0);
  const [newTargetGrade, setNewTargetGrade] = useState<GradeCode>('1');
  const [newTouchedTarget, setNewTouchedTarget] = useState(false);

  // Add a new subject
  const addSubject = () => {
    const newSubject: SubjectEntry = {
      id: Date.now().toString(),
      subjectIndex: newSubjectIndex,
      level: newLevel,
      mark: newMark,
      targetGrade: newTargetGrade,
      touchedTarget: newTouchedTarget,
    };
    setSubjects(prev => [...prev, newSubject]);
    setActiveSubjectId(newSubject.id);
    setShowAddSubject(false);
    // Reset form
    setNewSubjectIndex(0);
    setNewLevel("HL");
    setNewMark(0);
    setNewTargetGrade('1');
    setNewTouchedTarget(false);
  };

  // Remove a subject
  const removeSubject = (id: string) => {
    setSubjects(prev => prev.filter(s => s.id !== id));
    if (activeSubjectId === id) {
      const remaining = subjects.filter(s => s.id !== id);
      setActiveSubjectId(remaining.length > 0 ? remaining[0].id : null);
    }
  };

  // Update a subject
  const updateSubject = (id: string, updates: Partial<SubjectEntry>) => {
    setSubjects(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  // Get active subject or use form state for new subject
  const activeSubject = activeSubjectId ? subjects.find(s => s.id === activeSubjectId) : null;
  const isAddingNew = showAddSubject || (!activeSubject && subjects.length === 0);

  // Current working values (either from active subject or new subject form)
  const currentSubjectIndex = isAddingNew ? newSubjectIndex : (activeSubject?.subjectIndex ?? 0);
  const currentLevel = isAddingNew ? newLevel : (activeSubject?.level ?? "HL");
  const currentMark = isAddingNew ? newMark : (activeSubject?.mark ?? 0);
  const currentTargetGrade = isAddingNew ? newTargetGrade : (activeSubject?.targetGrade ?? '1');
  const currentTouchedTarget = isAddingNew ? newTouchedTarget : (activeSubject?.touchedTarget ?? false);

  const subject = SUBJECTS[currentSubjectIndex];
  const total = currentLevel === "HL" ? subject.hl : subject.ol;

  // Keep mark within the new total whenever subject/level changes
  useEffect(() => {
    const clampedMark = clamp(Math.round(currentMark), 0, total);
    if (isAddingNew) {
      setNewMark(clampedMark);
    } else if (activeSubject && clampedMark !== currentMark) {
      updateSubject(activeSubject.id, { mark: clampedMark });
    }
  }, [total, currentMark, isAddingNew, activeSubject]);

  const { rounded, capped } = useMemo(() => {
    // Ensure calculations are consistent between server and client
    if (typeof currentMark !== 'number' || typeof total !== 'number') {
      return { pma: 0, rounded: 0, final: 0, capped: 0 };
    }
    return calcPMA(total, currentMark);
  }, [total, currentMark]);

  // Appeals planner calculations
  const currentGrade = useMemo(() => currentGradeFromFinal(total, capped), [total, capped]);
  const activeTarget = currentTouchedTarget ? currentTargetGrade : nextBetterGrade(currentGrade);
  const threshold = useMemo(() => thresholdForGrade(total, activeTarget), [total, activeTarget]);
  const marksAwayFinal = Math.max(0, threshold - capped);
  const minRaw = useMemo(() => minRawForFinalAtLeast(total, threshold), [total, threshold]);
  const rawNeeded = Math.max(0, minRaw - currentMark);

  // Auto-default target to the next grade up from current final, unless user has chosen manually
  useEffect(() => {
    if (!currentTouchedTarget) {
      const current = currentGradeFromFinal(total, capped);
      const nextGrade = nextBetterGrade(current);
      if (isAddingNew) {
        setNewTargetGrade(nextGrade);
      } else if (activeSubject) {
        updateSubject(activeSubject.id, { targetGrade: nextGrade });
      }
    }
  }, [total, capped, currentLevel, currentSubjectIndex, currentTouchedTarget, isAddingNew, activeSubject]);

  // Update functions that work with both new subject form and existing subjects
  const updateCurrentSubjectIndex = (index: number) => {
    if (isAddingNew) {
      setNewSubjectIndex(index);
    } else if (activeSubject) {
      updateSubject(activeSubject.id, { subjectIndex: index });
    }
  };

  const updateCurrentLevel = (level: "HL" | "OL") => {
    if (isAddingNew) {
      setNewLevel(level);
    } else if (activeSubject) {
      updateSubject(activeSubject.id, { level });
    }
  };

  const updateCurrentMark = (mark: number) => {
    if (isAddingNew) {
      setNewMark(mark);
    } else if (activeSubject) {
      updateSubject(activeSubject.id, { mark });
    }
  };

  const updateCurrentTargetGrade = (targetGrade: GradeCode, touchedTarget: boolean) => {
    if (isAddingNew) {
      setNewTargetGrade(targetGrade);
      setNewTouchedTarget(touchedTarget);
    } else if (activeSubject) {
      updateSubject(activeSubject.id, { targetGrade, touchedTarget });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-start justify-center p-6">
      <div className="w-full max-w-4xl">
        <header className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold">Appealing - LC appeals planner</h1>
          <p className="text-slate-300 mt-1 text-sm">Add your subjects and enter your <span className="font-medium">raw marks</span> (the "Total Marks" on your SEC portal). We'll tell you how many <span className="font-medium">raw marks to find</span> to reach the next grade boundary for each subject, accounting for PMA.</p>
        </header>

        <div className="grid gap-6">
          {/* Subjects Overview */}
          {subjects.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Your Subjects ({subjects.length})</h2>
                <Button
                  onClick={() => setShowAddSubject(true)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-4 py-2 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Subject
                </Button>
              </div>
              <div className="grid gap-3">
                {subjects.map((subj) => {
                  const subjData = SUBJECTS[subj.subjectIndex];
                  const subjTotal = subj.level === "HL" ? subjData.hl : subjData.ol;
                  const { capped: subjCapped } = calcPMA(subjTotal, subj.mark);
                  const subjCurrentGrade = currentGradeFromFinal(subjTotal, subjCapped);
                  const subjActiveTarget = subj.touchedTarget ? subj.targetGrade : nextBetterGrade(subjCurrentGrade);
                  const subjThreshold = thresholdForGrade(subjTotal, subjActiveTarget);
                  const subjMinRaw = minRawForFinalAtLeast(subjTotal, subjThreshold);
                  const subjRawNeeded = Math.max(0, subjMinRaw - subj.mark);

                  return (
                    <div
                      key={subj.id}
                      className={cn(
                        "p-3 rounded-xl border cursor-pointer transition-all",
                        activeSubjectId === subj.id
                          ? "bg-indigo-600/20 border-indigo-500"
                          : "bg-slate-800 border-slate-700 hover:bg-slate-750"
                      )}
                      onClick={() => {
                        setActiveSubjectId(subj.id);
                        setShowAddSubject(false);
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">{subjData.label} ({subj.level})</div>
                          <div className="text-sm text-slate-400">
                            Current: {gradeLabel(subj.level, subjCurrentGrade)} → Target: {gradeLabel(subj.level, subjActiveTarget)}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium">
                            {subjRawNeeded > 0 ? `+${subjRawNeeded} marks needed` : "Target achieved"}
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeSubject(subj.id);
                            }}
                            className="text-xs text-slate-400 hover:text-red-400 mt-1 flex items-center gap-1"
                          >
                            <X className="w-3 h-3" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Add Subject Button (when no subjects) */}
          {subjects.length === 0 && !showAddSubject && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center">
              <h2 className="text-lg font-semibold mb-2">Get Started</h2>
              <p className="text-slate-400 mb-4">Add your first subject to start planning your appeals</p>
              <Button
                onClick={() => setShowAddSubject(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-6 py-3 flex items-center gap-2 mx-auto"
              >
                <Plus className="w-4 h-4" />
                Add Your First Subject
              </Button>
            </div>
          )}

          {/* Input Section - Show when adding new subject or editing existing */}
          {(showAddSubject || activeSubject) && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow grid gap-5">
              <div className="grid gap-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-slate-100">
                    {isAddingNew ? "Add New Subject" : `Edit ${SUBJECTS[currentSubjectIndex].label}`}
                  </h2>
                  <div className="flex gap-2">
                    {isAddingNew && (
                      <Button
                        onClick={addSubject}
                        disabled={currentMark === 0}
                        className="bg-green-600 hover:bg-green-700 text-white rounded-xl px-4 py-2"
                      >
                        Add Subject
                      </Button>
                    )}
                    {showAddSubject && subjects.length > 0 && (
                      <Button
                        onClick={() => setShowAddSubject(false)}
                        variant="secondary"
                        className="text-sm"
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="text-sm text-slate-300">Subject</span>
                  <SubjectPicker value={currentSubjectIndex} onChange={updateCurrentSubjectIndex} />
                </label>

                <div className="grid gap-2">
                  <span className="text-sm text-slate-300">Level</span>
                  <div className="flex gap-3">
                    <Button
                      variant={currentLevel === "HL" ? "default" : "secondary"}
                      className={cn("flex-1 rounded-xl border transition focus:outline-none focus:ring-2 focus:ring-indigo-500", currentLevel === "HL" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-100 border-slate-700 hover:bg-slate-700")}
                      onClick={() => updateCurrentLevel("HL")}
                    >
                      Higher Level
                    </Button>
                    <Button
                      variant={currentLevel === "OL" ? "default" : "secondary"}
                      className={cn("flex-1 rounded-xl border transition focus:outline-none focus:ring-2 focus:ring-indigo-500", currentLevel === "OL" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-100 border-slate-700 hover:bg-slate-700")}
                      onClick={() => updateCurrentLevel("OL")}
                    >
                      Ordinary Level
                    </Button>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-300">Your <span className="font-bold text-indigo-400">raw</span> mark (out of {total}, before PMA)</span>
                    <RawMarkHelp />
                  </div>
                  <MarkInput total={total} mark={currentMark} onChange={updateCurrentMark} />
                </div>
              </div>
            </div>
          )}

          {/* Target Grade Selector - Right after raw mark input */}
          {(showAddSubject || activeSubject) && currentMark > 0 && (
            <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 grid gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-100">Target Grade</h3>
                  <p className="text-sm text-slate-400 mt-1">Choose the grade you want to appeal for</p>
                </div>
                <div className="text-right">
                  <div className="text-sm text-slate-300">Current (after PMA): {gradeLabel(currentLevel, currentGrade)}</div>
                  <div className="text-lg font-bold text-indigo-400">Target: {gradeLabel(currentLevel, activeTarget)}</div>
                </div>
              </div>

              <div className="grid gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-300">Select your target grade:</span>
                  {currentTouchedTarget && (
                    <button
                      type="button"
                      className="text-xs text-slate-400 hover:text-slate-300 underline"
                      onClick={() => updateCurrentTargetGrade(nextBetterGrade(currentGrade), false)}
                    >
                      Reset to next grade
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {GRADE_BANDS.map((code) => {
                    const selected = activeTarget === code;
                    const isCurrent = currentGrade === code;
                    const isWorse = Number(code) > Number(currentGrade);
                    const gradeThreshold = thresholdForGrade(total, code);
                    const marksNeeded = Math.max(0, minRawForFinalAtLeast(total, gradeThreshold) - currentMark);

                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => updateCurrentTargetGrade(code, true)}
                        disabled={isWorse}
                        className={cn(
                          "p-3 rounded-lg text-sm border transition-all relative",
                          selected && !isCurrent ? "bg-indigo-600 text-white border-indigo-500 ring-2 ring-indigo-400/50" :
                            isCurrent ? "bg-green-600/20 text-green-400 border-green-500/50" :
                              isWorse ? "bg-slate-800/50 text-slate-500 border-slate-700/50 cursor-not-allowed opacity-50" :
                                "bg-slate-800 text-slate-100 border-slate-700 hover:bg-slate-700 hover:border-slate-600"
                        )}
                        title={
                          isCurrent ? "Your current grade" :
                            isWorse ? "Below your current grade" :
                              `Need ${marksNeeded} more raw marks`
                        }
                      >
                        <div className="font-bold">{gradeLabel(currentLevel, code)}</div>
                        <div className="text-xs opacity-75 mt-1">
                          {isCurrent ? "Current" :
                            isWorse ? "—" :
                              `+${marksNeeded}`}
                        </div>
                        {selected && !isCurrent && (
                          <div className="absolute -top-1 -right-1 w-3 h-3 bg-indigo-400 rounded-full"></div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Results Section */}
          {(showAddSubject || activeSubject) && currentMark > 0 && (
            <div className="grid gap-4">
              {/* Current Grade Display */}
              <GradeDisplay
                currentGrade={currentGrade}
                level={currentLevel}
                finalMark={capped}
                total={total}
                targetGrade={activeTarget}
                showProgression={activeTarget !== currentGrade}
                rawMark={currentMark}
                rawMarksNeeded={rawNeeded}
                targetThreshold={threshold}
                marksAwayFinal={marksAwayFinal}
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-12 pt-6 border-t border-slate-800 text-center">
          <p className="text-slate-400 text-sm">
            Made by{" "}
            <a
              href="https://github.com/reubxn"
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              reubxn
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}

function SubjectPicker({ value, onChange }: { value: number; onChange: (i: number) => void }) {
  const [open, setOpen] = useState(false);

  const flatIndexToItem = (i: number) => SUBJECTS[i];

  // Precompute index mapping per group
  const groupOffsets = SUBJECT_GROUPS.reduce((acc, _g, idx) => {
    const prev = acc[idx - 1] ?? 0;
    const offset = idx === 0 ? 0 : prev + SUBJECT_GROUPS[idx - 1].items.length;
    acc.push(offset);
    return acc;
  }, [] as number[]);

  const selected = flatIndexToItem(value)?.label ?? "Select subject";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between rounded-xl bg-slate-900 border border-slate-800 text-left font-normal text-slate-100 hover:bg-slate-800 hover:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <span className="truncate">{selected}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[min(28rem,90vw)] p-0 bg-slate-900 border border-slate-800 text-slate-100 rounded-xl shadow-2xl">
        <Command className="bg-slate-900 text-slate-100">
          <CommandInput placeholder="Search subjects…" className="h-10 bg-slate-900 text-slate-100 placeholder:text-slate-400 border-b border-slate-800 focus:outline-none" />
          <CommandList>
            <CommandEmpty className="px-3 py-2 text-slate-400">No subjects found.</CommandEmpty>
            {SUBJECT_GROUPS.map((grp, gi) => (
              <CommandGroup key={grp.group} heading={grp.group} className="[&_[cmdk-group-heading]]:text-slate-400">
                {grp.items.map((item, i) => {
                  const flatIndex = groupOffsets[gi] + i;
                  const isSelected = value === flatIndex;
                  return (
                    <CommandItem
                      key={`${grp.group}-${item.label}`}
                      value={item.label}
                      onSelect={() => {
                        onChange(flatIndex);
                        setOpen(false);
                      }}
                      className="cursor-pointer text-slate-100 hover:bg-slate-800 hover:text-slate-100 focus:bg-slate-800 focus:text-slate-100 data-[selected=true]:bg-indigo-600/20 data-[selected=true]:text-slate-100 aria-selected:bg-indigo-600/20 aria-selected:text-slate-100"
                    >
                      <Check className={cn("mr-2 h-4 w-4", isSelected ? "opacity-100" : "opacity-0")} />
                      {item.label}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

// Fancy number input: stepper + slider + quick % chips
type MarkInputProps = { total: number; mark: number; onChange: (n: number) => void };
function MarkInput({ total, mark, onChange }: MarkInputProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const repeatRef = useRef<number | null>(null);

  const setClamped = useCallback((n: number) => {
    onChange(clamp(Math.round(n), 0, total));
  }, [onChange, total]);

  const step = useCallback((d: number) => setClamped(mark + d), [mark, setClamped]);

  const startRepeat = (d: number) => {
    step(d);
    if (repeatRef.current) window.clearInterval(repeatRef.current);
    repeatRef.current = window.setInterval(() => step(d), 60);
  };
  const stopRepeat = () => {
    if (repeatRef.current) {
      window.clearInterval(repeatRef.current);
      repeatRef.current = null;
    }
  };

  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") { e.preventDefault(); setClamped(mark + 1); }
    if (e.key === "ArrowDown") { e.preventDefault(); setClamped(mark - 1); }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Decrease mark"
          onMouseDown={() => startRepeat(-1)}
          onMouseUp={stopRepeat}
          onMouseLeave={stopRepeat}
          onTouchStart={() => startRepeat(-1)}
          onTouchEnd={stopRepeat}
          className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700"
        >
          −
        </button>
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          aria-label={`Your raw mark (before PMA) out of ${total}`}
          value={mark}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            const v = e.target.value.replace(/[^0-9]/g, "");
            const num = v === "" ? 0 : parseInt(v, 10);
            setClamped(num);
          }}
          onKeyDown={handleKey}
          className="flex-1 text-center px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="button"
          aria-label="Increase mark"
          onMouseDown={() => startRepeat(1)}
          onMouseUp={stopRepeat}
          onMouseLeave={stopRepeat}
          onTouchStart={() => startRepeat(1)}
          onTouchEnd={stopRepeat}
          className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700"
        >
          +
        </button>
      </div>

      <input
        type="range"
        min={0}
        max={total}
        step={1}
        value={mark}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setClamped(parseInt(e.target.value, 10))}
        className="w-full accent-indigo-600"
      />
    </div>
  );
}