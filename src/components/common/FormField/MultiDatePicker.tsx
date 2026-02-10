"use client";

import { Chip } from "./Chip";
import { TextInput } from "./InputText";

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
    <TextInput
  type="date"
  onChange={(e) => addDate(e.target.value)}
  onKeyDown={(e) => e.preventDefault()}
  className="cursor-pointer"
/>




      <div className="flex flex-wrap gap-2">
        {value.map((date) => (
          <Chip key={date} label={date} onRemove={() => removeDate(date)} />
        ))}
      </div>
    </div>
  );
};
