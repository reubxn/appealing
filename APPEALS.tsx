import React, { useMemo, useState, useEffect, useRef, useCallback } from "react";
import { ChevronsUpDown, Check, Info, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { InfoTooltip } from "@/components/ui/info-tooltip";
import { GradeDisplay } from "@/components/ui/grade-display";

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
      { label: "Geography", hl: 400, ol: 400 },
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
      { label: "Physical Education", hl: 400, ol: 400 },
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

function getPMAImpact(pmaValue: number): { type: 'positive' | 'negative' | 'neutral'; description: string } {
  if (pmaValue > 0) {
    return {
      type: 'positive',
      description: `PMA adds ${pmaValue} marks to your raw score, improving your final grade.`
    };
  } else if (pmaValue < 0) {
    return {
      type: 'negative', 
      description: `PMA subtracts ${Math.abs(pmaValue)} marks from your raw score, lowering your final grade.`
    };
  } else {
    return {
      type: 'neutral',
      description: 'PMA has no effect on your raw score.'
    };
  }
}

function getGradeEstimateForPercentage(percentage: number): string {
  // Map percentages to typical grade boundaries
  if (percentage >= 0.95) return 'H1/O1';
  if (percentage >= 0.9) return 'H1/O1';
  if (percentage >= 0.8) return 'H2/O2';
  if (percentage >= 0.7) return 'H3/O3';
  if (percentage >= 0.6) return 'H4/O4';
  if (percentage >= 0.5) return 'H5/O5';
  return 'H6+/O6+';
}

// Small helper
function cn(...classes: (string | undefined | false)[]) {
  return classes.filter(Boolean).join(" ");
}

function clamp(n: number, min: number, max: number) { return Math.min(max, Math.max(min, n)); }

export default function App() {
  const [subjectIndex, setSubjectIndex] = useState(0);
  const [level, setLevel] = useState<"HL" | "OL">("HL");
  const [mark, setMark] = useState<number>(0);
  const [targetGrade, setTargetGrade] = useState<GradeCode>('1');
  const [touchedTarget, setTouchedTarget] = useState(false);
  const [showPMADetails, setShowPMADetails] = useState(false);

  const subject = SUBJECTS[subjectIndex];
  const total = level === "HL" ? subject.hl : subject.ol;

  // Keep mark within the new total whenever subject/level changes
  useEffect(() => {
    setMark((m: number) => clamp(Math.round(m), 0, total));
  }, [total]);

  const { rounded, capped } = useMemo(() => calcPMA(total, mark), [total, mark]);

  // Appeals planner calculations
  const currentGrade = useMemo(() => currentGradeFromFinal(total, capped), [total, capped]);
  const activeTarget = touchedTarget ? targetGrade : nextBetterGrade(currentGrade);
  const threshold = useMemo(() => thresholdForGrade(total, activeTarget), [total, activeTarget]);
  const marksAwayFinal = Math.max(0, threshold - capped);
  const minRaw = useMemo(() => minRawForFinalAtLeast(total, threshold), [total, threshold]);
  const rawNeeded = Math.max(0, minRaw - mark);

  // Auto-default target to the next grade up from current final, unless user has chosen manually
  useEffect(() => {
    if (!touchedTarget) {
      const current = currentGradeFromFinal(total, capped);
      setTargetGrade(nextBetterGrade(current));
    }
  }, [total, capped, level, subjectIndex, touchedTarget]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-start justify-center p-6">
      <div className="w-full max-w-xl">
        <header className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold">LC Appeals Planner</h1>
          <p className="text-slate-300 mt-1 text-sm">Select subject + level and enter your <span className="font-medium">raw mark</span> (the “Total Marks” on your SEC portal). We’ll tell you how many <span className="font-medium">raw marks to find</span> to reach the next grade boundary.</p>
        </header>

        <div className="bg-slate-900/60 rounded-2xl p-4 shadow grid gap-5">
          <label className="flex flex-col gap-1">
            <span className="text-sm text-slate-300">Subject</span>
            <SubjectPicker value={subjectIndex} onChange={setSubjectIndex} />
          </label>

          <div className="flex gap-3">
            <Button
              variant={level === "HL" ? undefined : "secondary"}
              className={cn("flex-1 rounded-xl border transition focus:outline-none focus:ring-2 focus:ring-indigo-500", level === "HL" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-100 border-slate-700 hover:bg-slate-700")}
              onClick={() => setLevel("HL")}
            >
              Higher Level
            </Button>
            <Button
              variant={level === "OL" ? undefined : "secondary"}
              className={cn("flex-1 rounded-xl border transition focus:outline-none focus:ring-2 focus:ring-indigo-500", level === "OL" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-100 border-slate-700 hover:bg-slate-700")}
              onClick={() => setLevel("OL")}
            >
              Ordinary Level
            </Button>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-sm text-slate-300">Your raw mark (out of {total}, before PMA)</span>
            <MarkInput total={total} mark={mark} onChange={setMark} />
          </div>

          <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 grid gap-3">
            <div className="flex justify-between items-center text-base">
              <div className="flex items-center gap-2">
                <InfoTooltip 
                  content="PMA stands for Predicted Mark Adjustment. It's a statistical adjustment applied to your raw marks to account for variations in exam difficulty between years."
                  position="top"
                >
                  <span className="font-medium flex items-center gap-1 cursor-help">
                    PMA
                    <Info className="h-4 w-4 text-slate-400" />
                  </span>
                </InfoTooltip>
              </div>
              <span className={cn(
                "text-xl font-bold",
                rounded > 0 ? "text-green-400" : rounded < 0 ? "text-red-400" : "text-slate-100"
              )}>
                {Number.isFinite(rounded) ? (rounded > 0 ? `+${rounded}` : rounded) : 0}
              </span>
            </div>
            
            <div className="flex justify-between text-base">
              <span className="font-medium">Final mark</span>
              <span className="text-xl font-bold">{capped}</span>
            </div>

            {/* PMA Impact Information */}
            {mark > 0 && (
              <div className={cn(
                "text-xs p-2 rounded-lg border",
                rounded > 0 ? "bg-green-950/30 border-green-800/30 text-green-300" :
                rounded < 0 ? "bg-red-950/30 border-red-800/30 text-red-300" :
                "bg-slate-800/30 border-slate-700/30 text-slate-300"
              )}>
                {getPMAImpact(rounded).description}
              </div>
            )}

            {/* Expandable PMA Calculation Details */}
            <button
              type="button"
              onClick={() => setShowPMADetails(!showPMADetails)}
              className="flex items-center justify-between text-sm text-slate-400 hover:text-slate-300 transition-colors"
            >
              <span>How is PMA calculated?</span>
              {showPMADetails ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>

            {showPMADetails && (
              <div className="text-sm text-slate-300 bg-slate-950/40 border border-slate-800 rounded-lg p-3 grid gap-2">
                <div className="font-medium text-slate-200">PMA Calculation Formula:</div>
                <div className="font-mono text-xs bg-slate-900 p-2 rounded border border-slate-800">
                  PMA = {A} × (total marks ÷ 100) - {B} × raw mark
                </div>
                <div className="grid gap-1 text-xs">
                  <div>• <span className="font-medium">Your calculation:</span> {A} × ({total} ÷ 100) - {B} × {mark}</div>
                  <div>• <span className="font-medium">Raw PMA:</span> {Number.isFinite(calcPMA(total, mark).pma) ? calcPMA(total, mark).pma.toFixed(2) : '0.00'}</div>
                  <div>• <span className="font-medium">Rounded PMA:</span> {Number.isFinite(rounded) ? rounded : 0}</div>
                  <div>• <span className="font-medium">Final mark:</span> {mark} + {Number.isFinite(rounded) ? rounded : 0} = {capped} (capped at {total})</div>
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  PMA helps standardize marks across different exam years by adjusting for difficulty variations.
                </div>
              </div>
            )}
          </div>

          {/* Current Grade Display */}
          {mark > 0 && (
            <GradeDisplay
              currentGrade={currentGrade}
              level={level}
              finalMark={capped}
              total={total}
              targetGrade={activeTarget}
              showProgression={activeTarget !== currentGrade}
            />
          )}

          {/* Appeals planner */}
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 grid gap-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-slate-300">Target grade</div>
                <div className="text-lg font-semibold">{gradeLabel(level, activeTarget)}</div>
              </div>
              {!touchedTarget ? (
                <button
                  type="button"
                  className="text-sm text-indigo-400 hover:text-indigo-300 underline"
                  onClick={() => { setTouchedTarget(true); setTargetGrade(activeTarget); }}
                >
                  Aim higher
                </button>
              ) : (
                <button
                  type="button"
                  className="text-sm text-slate-400 hover:text-slate-300 underline"
                  onClick={() => { setTouchedTarget(false); }}
                >
                  Reset to next boundary
                </button>
              )}
            </div>

            {/* Big primary stat */}
            <div className="rounded-xl bg-slate-950/40 border border-slate-800 p-4">
              <div className="text-sm text-slate-300">Raw marks to find</div>
              <div className="text-3xl font-bold">{rawNeeded}</div>
            </div>

            {/* Details */}
            <div className="rounded-xl bg-slate-950/40 border border-slate-800 p-3 grid gap-2 text-sm">
              <div className="flex justify-between"><span>Boundary for {gradeLabel(level, activeTarget)}</span><span className="font-medium">{threshold} / {total}</span></div>
              <div className="flex justify-between"><span>Marks away (final)</span><span className="font-medium">{marksAwayFinal}</span></div>
            </div>

            {/* Optional picker when aiming higher */}
            {touchedTarget && (
              <div className="flex flex-wrap gap-2 pt-1">
                {GRADE_BANDS.map((code) => {
                  const selected = activeTarget === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => { setTargetGrade(code); }}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-sm border transition",
                        selected ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-100 border-slate-700 hover:bg-slate-700"
                      )}
                      aria-pressed={selected}
                    >
                      {gradeLabel(level, code)}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

        </div>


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

  const chips = [0.5, 0.6, 0.7, 0.8, 0.9, 0.95];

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

      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Grade boundary estimates:</span>
          <InfoTooltip 
            content="These percentages represent typical grade boundaries. Click any chip to quickly set your mark to that percentage of the total marks."
            position="top"
          >
            <Info className="h-3 w-3 text-slate-400 cursor-help" />
          </InfoTooltip>
        </div>
        <div className="flex flex-wrap gap-2">
          {chips.map((p) => {
            const target = Math.round(total * p);
            const gradeEstimate = getGradeEstimateForPercentage(p);
            return (
              <InfoTooltip
                key={p}
                content={`${Math.round(p * 100)}% typically represents a ${gradeEstimate} grade boundary. Click to set your mark to ${target}.`}
                position="top"
              >
                <button
                  type="button"
                  onClick={() => setClamped(target)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs transition-colors"
                >
                  {Math.round(p * 100)}% ({target})
                </button>
              </InfoTooltip>
            );
          })}
        </div>
      </div>
    </div>
  );
}
