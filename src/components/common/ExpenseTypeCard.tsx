// components/common/ExpenseTypeCard.tsx
"use client";

interface ExpenseTypeCardProps {
  label: string;
  icon: React.ReactNode;
  active?: boolean;
  onClick: () => void;
  className?: string;
}

export const ExpenseTypeCard = ({
  label,
  icon,
  active,
  onClick,
  className
}: ExpenseTypeCardProps) => {
  return (
    <div
      onClick={onClick}
      className={`flex flex-col items-center justify-center gap-2 
      w-28 h-24 border-2 border-dashed rounded cursor-pointer
      transition
      ${
        active
          ? " border-blue-light-7 bg-blue-50"
          : "border-blue-light-7 hover:bg-blue-50"
      }${className}`}
    >
      {icon}
      <span className={`text-xs text-blue-light-7 text-center ${className}`}>{label}</span>
    </div>
  );
};
