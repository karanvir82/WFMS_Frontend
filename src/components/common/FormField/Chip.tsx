// components/form/Chip.tsx
interface ChipProps {
  label: string;
  onRemove?: () => void;
}

export const Chip = ({ label, onRemove }: ChipProps) => {
  return (
    <div className="flex items-center gap-1 px-2 py-0.5 text-xs border border-gray-light-8 text-blue-light-6">
      <span>{label}</span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="text-blue-light-6 hover:text-blue-light-7 ml-2 text-sm "
        >
          ×
        </button>
      )}
    </div>
  );
};
