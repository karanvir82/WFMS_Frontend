// components/common/ExpenseTypeCard.tsx
"use client";

interface ExpenseTypeCardProps {
  label: string;
  icon: React.ReactNode;
  active?: boolean;
  onClick: () => void;
}

export const ExpenseTypeCard = ({
  label,
  icon,
  active,
  onClick,
}: ExpenseTypeCardProps) => {
  return (
    <div
      onClick={onClick}
      className={`flex flex-col items-center justify-center gap-2 
      w-28 h-24 border-2 border-dashed rounded cursor-pointer
      transition
      ${
        active
          ? "border-blue-500 bg-blue-50"
          : "border-blue-300 hover:bg-blue-50"
      }`}
    >
      {icon}
      <span className="text-xs text-blue-600 text-center">{label}</span>
    </div>
  );
};
