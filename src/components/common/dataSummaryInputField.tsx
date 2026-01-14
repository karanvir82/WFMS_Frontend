import { TextInput } from "@/components/common/FormField/InputText";

interface Props {
  dates: string[];
}

export const DateSummaryInput = ({ dates }: Props) => {
  if (dates.length <= 3) {
    return <TextInput readOnly value={dates.join(", ")} />;
  }

  const display = [dates[0], dates[1], "...", dates[dates.length - 1]].join(
    ", "
  );

  return (
    <div className="relative group">
      <TextInput readOnly value={display} />

      <div className="absolute hidden group-hover:block bg-black text-white text-xs p-2 rounded mt-1 z-10 max-w-xs">
        {dates.join(", ")}
      </div>
    </div>
  );
};
