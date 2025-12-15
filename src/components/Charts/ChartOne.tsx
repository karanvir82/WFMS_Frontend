// ChartWithRange.tsx
import React, { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";

type RangeOption = "1M" | "3M" | "6M" | "1Y";

const chartData: Record<
  RangeOption,
  { name: string; a: number; b: number; c: number }[]
> = {
  "1M": [
    { name: "1", a: 30, b: 40, c: 37 },
    { name: "2", a: 58, b: 55, c: 45 },
    { name: "3", a: 25, b: 20, c: 35 },
    { name: "4", a: 60, b: 53, c: 40 },
  ],
  "3M": [
    { name: "Jan", a: 40, b: 45, c: 39 },
    { name: "Feb", a: 70, b: 60, c: 44 },
    { name: "Mar", a: 30, b: 28, c: 34 },
  ],
  "6M": [
    { name: "Nov", a: 33, b: 38, c: 36 },
    { name: "Dec", a: 65, b: 58, c: 48 },
    { name: "Jan", a: 42, b: 51, c: 44 },
    { name: "Feb", a: 20, b: 30, c: 31 },
    { name: "Mar", a: 61, b: 55, c: 42 },
    { name: "Apr", a: 58, b: 52, c: 39 },
  ],
  "1Y": [
    { name: "Q1", a: 35, b: 42, c: 38 },
    { name: "Q2", a: 50, b: 55, c: 41 },
    { name: "Q3", a: 25, b: 30, c: 35 },
    { name: "Q4", a: 65, b: 60, c: 48 },
  ],
};

const ChartOne: React.FC = () => {
  const [range, setRange] = useState<RangeOption>("1M");

  const labelMap: Record<string, string> = {
    a: "Target",
    b: "Achieve",
    c: "Cost",
  };

  const colors = {
    a: "#F8BDBC", // red
    b: "#B9DAA5", // green
    c: "#9FD3FD", // yellow
  };

  return (
    <div className="w-full pr-6 bg-white">
      {/* Range Selector */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="relative text-md text-[#071C50] font-semibold dark:text-gray-100 pb-2 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-[35px] after:h-[2px] after:bg-[#F7AC25] after:rounded-[2px]">
          Progress Graph
        </h2>
        <div className="flex justify-end gap-3 ">
          {(["1M", "3M", "6M", "1Y"] as RangeOption[]).map((opt) => (
            <button
              key={opt}
              onClick={() => setRange(opt)}
              className={`px-5 py-1 rounded-md border font-norma text-md ${
                range === opt
                  ? "bg-[#167BE3] text-white border-[#167BE3] "
                  : "bg-white text-[#7A7A7A] border-[#7A7A7A]"
              } transition`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={400}>
        <LineChart
          data={chartData[range]}
          margin={{ left: -20, top: 5, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend
            verticalAlign="bottom"
            align="right"
            formatter={(value: string) => labelMap[value] || value}
          />

          <Line
            type="monotone"
            dataKey="a"
            stroke={colors.a}
            strokeWidth={2}
            dot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="b"
            stroke={colors.b}
            strokeWidth={2}
            dot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="c"
            stroke={colors.c}
            strokeWidth={2}
            dot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ChartOne;
