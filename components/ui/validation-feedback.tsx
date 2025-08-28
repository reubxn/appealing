import * as React from "react";
import { cn } from "@/lib/utils";
import { AlertCircle, CheckCircle, Info } from "lucide-react";

export interface ValidationFeedbackProps {
  isValid: boolean;
  message?: string;
  type: 'error' | 'warning' | 'info';
  className?: string;
}

const ValidationFeedback = React.forwardRef<
  HTMLDivElement,
  ValidationFeedbackProps
>(({ isValid, message, type, className, ...props }, ref) => {
  if (!message) return null;

  const getIcon = () => {
    switch (type) {
      case 'error':
        return <AlertCircle className="h-4 w-4" />;
      case 'warning':
        return <AlertCircle className="h-4 w-4" />;
      case 'info':
        return <Info className="h-4 w-4" />;
      default:
        return <Info className="h-4 w-4" />;
    }
  };

  const getStyles = () => {
    switch (type) {
      case 'error':
        return "text-red-400 border-red-400/20 bg-red-400/10";
      case 'warning':
        return "text-yellow-400 border-yellow-400/20 bg-yellow-400/10";
      case 'info':
        return "text-blue-400 border-blue-400/20 bg-blue-400/10";
      default:
        return "text-slate-400 border-slate-400/20 bg-slate-400/10";
    }
  };

  return (
    <div
      ref={ref}
      className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-lg border text-sm",
        getStyles(),
        className
      )}
      {...props}
    >
      {getIcon()}
      <span>{message}</span>
    </div>
  );
});

ValidationFeedback.displayName = "ValidationFeedback";

export { ValidationFeedback };