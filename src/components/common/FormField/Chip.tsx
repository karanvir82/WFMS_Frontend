// components/form/Chip.tsx
interface ChipProps {
  label: string;
  onRemove?: () => void;
}

export const Chip = ({ label, onRemove }: ChipProps) => {
  return (
    <div className="flex items-center gap-1 px-2 py-0.5 text-sm border border-[#E3E3E3] text-[#0E3A7A]  ">
      <span>{label}</span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="text-[#0E3A7A] hover:text-[#1763D0] ml-2 "
        >
          ×
        </button>
      )}
    </div>
  );
};
