import * as React from "react";
import { cn } from "../utils/cn";

export type TooltipProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "title"> & {
  /** 浏览器原生提示；复杂定位请自接 Radix Tooltip */
  content: string;
};

/**
 * 轻量封装 `title`，无浮层定位逻辑；与设计系统配色一致的包裹样式可选。
 */
export function Tooltip({ className, content, children, ...props }: TooltipProps) {
  return (
    <span className={cn("inline-flex", className)} title={content} {...props}>
      {children}
    </span>
  );
}
