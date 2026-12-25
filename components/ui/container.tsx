import * as React from "react";
import { cn } from "@/lib/utils";

type ContainerSize = "page" | "wide" | "article";
type ContainerElement = "div" | "section" | "main" | "header" | "footer";

const sizeClasses: Record<ContainerSize, string> = {
  page: "max-w-page",
  wide: "max-w-wide",
  article: "max-w-article",
};

export interface ContainerProps extends React.HTMLAttributes<HTMLElement> {
  as?: ContainerElement;
  size?: ContainerSize;
}

export function Container({
  as: Component = "div",
  size = "page",
  className,
  children,
  ...props
}: ContainerProps) {
  return (
    <Component
      className={cn(
        "mx-auto w-full px-5 md:px-8",
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
