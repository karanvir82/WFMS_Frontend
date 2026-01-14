"use client";

import { Chip } from "./Chip";

interface Props {
  value: string[];
  onChange: (dates: string[]) => void;
}

export const MultiDatePicker = ({ value, onChange }: Props) => {
  const addDate = (date: string) => {
    if (!date || value.includes(date)) return;
    onChange([...value, date]);
  };

  const removeDate = (date: string) => {
    onChange(value.filter((d) => d !== date));
  };

  return (
    <div className="space-y-1">
      <input
        type="date"
        onChange={(e) => addDate(e.target.value)}
        className="w-full border px-3 py-1.5 text-sm"
      />

      <div className="flex flex-wrap gap-2">
        {value.map((date) => (
          <Chip key={date} label={date} onRemove={() => removeDate(date)} />
        ))}
      </div>
    </div>
  );
};
