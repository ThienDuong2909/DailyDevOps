import * as React from "react";
import { cn } from "@/lib/utils";

export interface DividerProps extends React.HTMLAttributes<HTMLHRElement> {
  orientation?: "horizontal" | "vertical";
}

export function Divider({
  orientation = "horizontal",
  className,
  ...props
}: DividerProps) {
  if (orientation === "vertical") {
    return (
      <span
        role="separator"
        aria-orientation="vertical"
        className={cn("inline-block h-5 w-px shrink-0 bg-border", className)}
      />
    );
  }

  return (
    <hr
      className={cn("w-full border-0 border-t border-border", className)}
      {...props}
    />
  );
}
