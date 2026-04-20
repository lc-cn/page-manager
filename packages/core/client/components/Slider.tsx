import * as React from "react";
import { cn } from "../utils/cn";

export type SliderProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> & {
  onValueChange?: (value: number) => void;
};

export const Slider = React.forwardRef<HTMLInputElement, SliderProps>(function Slider(
  { className, min = 0, max = 100, step = 1, onValueChange, onChange, ...props },
  ref
) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(e);
    onValueChange?.(Number(e.target.value));
  };

  return (
    <input
      type="range"
      ref={ref}
      min={min}
      max={max}
      step={step}
      className={cn(
        "h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      onChange={handleChange}
      {...props}
    />
  );
});
