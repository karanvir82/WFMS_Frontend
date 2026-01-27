import { TextInput } from "@/components/common/FormField/InputText";

interface Props {
  dates: string[];
  className?: string;
}

export const DateSummaryInput = ({ dates, className }: Props) => {
  if (dates.length <= 3) {
    return <TextInput readOnly value={dates.join(", ")} className={className} />;
  }

  const display = [dates[0], dates[1], "...", dates[dates.length - 1]].join(
    ", "
  );

  return (
    <div className="relative group">
      <TextInput readOnly value={display} />

      <div className={`absolute hidden group-hover:block bg-black text-white text-xs p-2 rounded z-10 max-w-xs ${className}`}>
        {dates.join(", ")}
      </div>
    </div>
  );
};
