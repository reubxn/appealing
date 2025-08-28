import React from 'react';
import { Info } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export function RawMarkHelp() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-slate-700 hover:bg-slate-600 transition-colors cursor-help"
          aria-label="Help finding your raw mark"
        >
          <Info className="h-3 w-3 text-slate-300" />
        </button>
      </PopoverTrigger>
      <PopoverContent 
        className="w-80 p-4 bg-slate-900 border border-slate-800 text-slate-100 rounded-xl shadow-2xl"
        side="top"
        align="start"
      >
        <div className="space-y-3">
          <div>
            <h4 className="font-medium text-slate-200 mb-2">Finding Your Raw Mark</h4>
            <p className="text-sm text-slate-300 leading-relaxed">
              Your raw mark is the "Total Marks" shown on your results. You can find this on:
            </p>
          </div>
          
          <div className="space-y-2 text-sm text-slate-300">
            <div className="flex items-start gap-2">
              <span className="text-indigo-400 mt-0.5">•</span>
              <div>
                <span>The </span>
                <a 
                  href="https://cssp.examinations.ie/dashboard" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-indigo-400 hover:text-indigo-300 underline"
                >
                  CSSP dashboard
                </a>
              </div>
            </div>
          </div>

          {/* Screenshot */}
          <div className="border border-slate-700 rounded-lg overflow-hidden">
            <img 
              src="/Screenshot 2025-08-28 at 13.40.20.png"
              alt="Screenshot showing where to find raw marks on CSSP dashboard"
              className="w-full h-auto"
              onError={(e) => {
                // Hide image if it fails to load
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>

          <div className="text-xs text-slate-400 bg-slate-950/50 p-2 rounded border border-slate-800">
            <strong>Note:</strong> This is your raw mark before PMA (Predicted Mark Adjustment) is applied. 
            The appeals planner will calculate your final mark automatically.
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}