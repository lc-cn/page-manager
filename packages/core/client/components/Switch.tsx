import * as React from "react";
import { cn } from "../utils/cn";

export type SwitchProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> & {
  onCheckedChange?: (checked: boolean) => void;
};

export const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { className, onCheckedChange, onChange, checked, defaultChecked, disabled, ...props },
  ref
) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(e);
    onCheckedChange?.(e.target.checked);
  };

  return (
    <label
      className={cn(
        "inline-flex cursor-pointer items-center gap-2",
        disabled && "cursor-not-allowed opacity-50",
        className
      )}
    >
      <input
        type="checkbox"
        role="switch"
        className="peer sr-only"
        ref={ref}
        checked={checked}
        defaultChecked={defaultChecked}
        disabled={disabled}
        onChange={handleChange}
        {...props}
      />
      <span
        className={cn(
          "relative h-5 w-9 shrink-0 rounded-full border border-slate-200 bg-slate-200 transition-colors",
          "peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-slate-400 peer-focus-visible:ring-offset-2",
          "peer-checked:border-slate-900 peer-checked:bg-slate-900",
          "peer-checked:[&>span]:translate-x-4"
        )}
        aria-hidden
      >
        <span className="pointer-events-none absolute left-0.5 top-0.5 block h-4 w-4 rounded-full bg-white shadow transition-transform" />
      </span>
    </label>
  );
});
