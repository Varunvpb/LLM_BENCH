import { cn } from "@/lib/utils";
import { forwardRef } from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, error, ...props }, ref) => (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full rounded-xl border bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 transition-colors",
        "border-white/10 focus:border-primary/50 focus:ring-2 focus:ring-primary/20",
        error && "border-red-500/50 focus:border-red-500/50 focus:ring-red-500/20",
        className
      )}
      ref={ref}
      {...props}
    />
  )
);
Input.displayName = "Input";

export { Input };
