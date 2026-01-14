"use client";

import { ButtonHTMLAttributes, ReactNode } from "react";

interface ActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  className?: string;
}

export const ActionButton = ({
  children,
  className = "",
  ...props
}: ActionButtonProps) => {
  return (
    <button
      {...props}
      className={`flex items-center justify-center gap-1 text-xs ${className}`}
    >
      {children}
    </button>
  );
};
