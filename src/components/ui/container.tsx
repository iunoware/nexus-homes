import type { ReactNode } from "react";

type ContainerProps = {
  children: ReactNode;
  className?: string;
};

export function Container({ children, className }: ContainerProps) {
  return (
    <div className={`w-full mx-auto max-w-site px-gutter ${className ?? ""}`}>
      {children}
    </div>
  );
}
