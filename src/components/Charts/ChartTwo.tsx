import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";

const tableData = [
  { customer: "Nokia", circle: "HP", siteStatus: "up", workDone: 40 },
  { customer: "Jio", circle: "HP", siteStatus: "up", workDone: 38 },
  { customer: "Ericsson", circle: "HP", siteStatus: "down", workDone: 18 },
];

// Add color property to barData
const barData = [
  { name: "Nokia", value: 40, color: "#A3D9A5" },
  { name: "Jio", value: 38, color: "#F8B4B4" },
  { name: "Ericsson", value: 18, color: "#A0C4FF" },
];

const pieData = [
  { name: "Done", value: 30, color: "#A3D9A5" },
  { name: "Pending", value: 15, color: "#F8B4B4" },
  { name: "In Queue", value: 43, color: "#A0C4FF" },
];

export default function ProjectStatusOverview() {
  return (
    <div className="space-y-2 ">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center">
        <h2 className="  relative text-md text-[#071C50] font-semibold dark:text-gray-100 pb-2 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-[35px] after:h-[2px] after:bg-[#F7AC25] after:rounded-[2px]">
          Project Status Overview
        </h2>
      </div>

      {/* Main Content */}
      <div className="flex gap-6 flex-col lg:flex-row w-full">
        <div className="flex flex-col w-full lg:w-[75%] border border-[#e7e7e7] bg-white shadow rounded-lg p-4 gap-4">
          {/* Title + Sort */}
          <div className="flex justify-between items-center w-full">
            <div className="font-normal text-base text-[#5f5f5f]">
              Top Performer v/s Missed the mark
            </div>

            <div className="flex gap-2 items-center">
              <div className="text-black text-xs font-normal">Sort by:</div>
              <select className="border border-[E7e7e7] rounded px-2 py-1 text-sm">
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
          </div>

          {/* Table + Bar Row */}
          <div className="flex justify-between w-full">
            {/* Table */}
            <div className="w-[60%] space-y-1">
              <div className="grid grid-cols-4 font-normal text-[#071C50]/50 border-b pb-2">
                <div className="font-semibold text-[#071C50]">Customers</div>
                <div>Circle</div>
                <div>Site Status</div>
                <div>Work Done</div>
              </div>

              {tableData.map((item, i) => (
                <div
                  key={i}
                  className="grid grid-cols-4 py-2 items-center border-b  font-normal text-base text-[#071C50]/50 "
                >
                  <div className="font-semibold text-[#071C50]">
                    {item.customer}
                  </div>
                  <div>{item.circle}</div>

                  {/* Status Icon */}
                  <div>
                    {item.siteStatus === "up" ? (
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 23 23"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M11.5 20.6263C16.581 20.6263 20.7 16.5074 20.7 11.4263C20.7 6.3453 16.581 2.22632 11.5 2.22632C6.41903 2.22632 2.30005 6.3453 2.30005 11.4263C2.30005 16.5074 6.41903 20.6263 11.5 20.6263Z"
                          stroke="#047734"
                          strokeWidth="1.38"
                        />
                        <path
                          d="M7.81995 12.7511L10.4603 9.93603C10.5914 9.7903 10.7518 9.67374 10.9309 9.59397C11.11 9.51421 11.3039 9.4729 11.4999 9.4729C11.696 9.4729 11.8899 9.51421 12.069 9.59397C12.2481 9.67374 12.4084 9.7903 12.5395 9.93603L15.1799 12.7511"
                          stroke="#047734"
                          strokeWidth="1.38"
                        />
                      </svg>
                    ) : (
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 23 23"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M11.5 2.3737C16.581 2.3737 20.7 6.49263 20.7 11.5737C20.7 16.6547 16.581 20.7737 11.5 20.7737C6.41903 20.7737 2.30005 16.6547 2.30005 11.5737C2.30005 6.49263 6.41903 2.3737 11.5 2.3737Z"
                          stroke="#FF4242"
                          strokeWidth="1.38"
                        />
                        <path
                          d="M7.81995 10.2489L10.4603 13.064C10.5914 13.2097 10.7518 13.3263 10.9309 13.406C11.11 13.4858 11.3039 13.5271 11.4999 13.5271C11.696 13.5271 11.8899 13.4858 12.069 13.406C12.2481 13.3263 12.4084 13.2097 12.5395 13.064L15.1799 10.2489"
                          stroke="#FF4242"
                          strokeWidth="1.38"
                        />
                      </svg>
                    )}
                  </div>

                  <div className="font-bold">{item.workDone}%</div>
                </div>
              ))}
            </div>

            {/* Bar Chart */}
            <div className="w-[40%] flex justify-between pl-2">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={barData} barSize={30}>
                  <XAxis dataKey="value" axisLine={false} tickLine={false} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value">
                    {barData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="space-y-2 text-sm ml-4 mt-27">
                {barData.map((item, i) => (
                  <div key={i} className="flex items-center space-x-2">
                    <div
                      className="w-3 h-3 "
                      style={{ backgroundColor: item.color }}
                    />
                    <span>{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="w-full lg:w-[25%] flex flex-col">
          <div className="bg-white border border-[#e7e7e7] rounded-lg p-4 h-full">
            <h2 className="font-normal text-base text-[#5f5f5f] mb-3">
              Billing Pending v/s Done
            </h2>

            <div className="flex items-center justify-between">
              {/* Pie Chart */}
              <ResponsiveContainer width="60%" height={200}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={3}
                    labelLine={false}
                    label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>

              {/* Legend beside chart */}
              <div className="space-y-2 text-sm ml-4 mt-26">
                {pieData.map((item, i) => (
                  <div key={i} className="flex items-center space-x-2">
                    <div
                      className="w-3 h-3 "
                      style={{ backgroundColor: item.color }}
                    />
                    <span>{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
