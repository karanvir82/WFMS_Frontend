// components/form/MultiDatePicker.tsx
"use client";
import { useState } from "react";
import { Chip } from "./Chip";

export const MultiDatePicker = () => {
  const [dates, setDates] = useState<string[]>([]);

  const addDate = (date: string) => {
    if (!date || dates.includes(date)) return;
    setDates([...dates, date]);
  };

  const removeDate = (date: string) => {
    setDates(dates.filter((d) => d !== date));
  };

  return (
    <div className="space-y-1">
      <input
        type="date"
        onChange={(e) => addDate(e.target.value)}
        className="w-full border border-[#E3E3E3] text-[#b1b1b1] font-normal  px-3 py-1.5 text-sm "
      />

      <div className="flex flex-wrap gap-2">
        {dates.map((date) => (
          <Chip key={date} label={date} onRemove={() => removeDate(date)} />
        ))}
      </div>
    </div>
  );
};
