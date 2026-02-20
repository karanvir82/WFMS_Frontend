"use client";

import React from "react";

import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import { DateIcon, SignInIcon, SignOutIcon } from "@/components/Admin/svg/svg";
import { formatTime } from "@/utils/helper";
import type { EmployeeInfoCardProps } from "@/features/attendance/details/types/AttendanceDetailComponents.types";

const EmployeeInfoCard: React.FC<EmployeeInfoCardProps> = ({
  title,
  breadcrumbs,
  user,
  selectedDate,
  approvalSlot,
}) => {
  const getInitials = (name?: string): string => {
    if (!name) return "";

    const parts = name.trim().split(/\s+/);

    if (parts.length === 1) {
      return parts[0].charAt(0).toUpperCase();
    }

    return (
      parts[0].charAt(0).toUpperCase() +
      parts[parts.length - 1].charAt(0).toUpperCase()
    );
  };

  return (
    <>
      <div className="flex justify-between items-center mb-1 mt-[-10px]">
        <div className="flex items-center space-x-2">
          <button className="flex items-center text-xl 2xl:text2xl font-medium bg-transparent border-none outline-none appearance-none cursor-pointer text-black">
            <span>{title}</span>
          </button>
        </div>
        <div className="flex items-center space-x-1">
          <div>
            <Breadcrumbs items={breadcrumbs} />
          </div>
        </div>
      </div>

      <div className="border border-[#E5EDF9] rounded-[8px] mb-1 ">
        <div className="flex justify-between px-2">
          <div className="flex flex-col py-2">
            <div className="flex items-start gap-3">
              <div className="w-14 h-14 bg-[rgba(100,121,171,0.19)]  rounded-full flex items-center justify-center text-xl font-semibold text-[rgba(7, 28, 80, 0.44)] ">
                {getInitials(user?.name) || ""}
              </div>
              <div>
                <h4 className="text-[18px] font-semibold text-[#000000] mb-1 mt-1">
                  {user?.name || ""}
                </h4>
                <p className="text-[14px] mt-1 leading-[100%] tracking-[0] text-black/50 font-normal">
                  {user?.designation || ""}
                </p>
                <p className="text-[#000000]/50 mt-1 text-[14px] leading-[100%] tracking-[0] ">
                  {user?.phone || ""}
                </p>
              </div>
            </div>
            <div className="flex gap-1 mt-3 pr-[1px]">
              <span className="text-[14px] leading-[100%] tracking-[0] text-[#071c50] font-normal opacity-50">
                Reported to:
              </span>
              <div className="flex items-center gap-1 bg-[#EDEDED] rounded-full h-5 -mt-1 text-[11.68px] ">
                <div className="w-4.5 h-4.5 bg-gray-300 rounded-full overflow-hidden">
                  <img
                    src="/images/icon/profile.jpg"
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-[11.68px] font-semibold pr-1">
                  {user?.reporting_manager?.name}
                </span>
              </div>
              <div className="text-[#7d9be7] leading-[100%]  tracking-[0] font-semibold text-[14px] ml-1">
                {user?.circle?.name}
              </div>
            </div>
          </div>

          <div className="flex flex-col py-1 text-[#071c50] pl-18 border-l border-[#e5edf9] pr-6">
            <div className="">
              <div className="grid grid-cols-[120px_1fr] items-center mb-1">
                <span className="text-[16px] text-[#0E3A7A] font-semibold ">
                  Today Status
                </span>
                <div className="text-[14px] font-normal  flex items-center gap-1">
                  <div>
                    <DateIcon className="w-3.5 h-3.5 text-[rgb(14,58,122)]" />
                  </div>
                  <div>{selectedDate}</div>
                </div>
              </div>

              <div className="grid grid-cols-[120px_1fr] items-center mb-1">
                <div className="text-[14px]  leading-[100%] text-[#071c50] tracking-[0] font-normal opacity-50">
                  Sign In Time
                </div>
                <div className=" flex items-center gap-1 text-[11.68px] mb-0.5 text-[#0E3A7A] font-semibold  bg-[#EDEDED] rounded-full h-4 px-2">
                  <div>
                    <SignInIcon />
                  </div>
                  <div>
                    {user?.signin_time ? formatTime(user?.signin_time) : "N/A"}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-[120px_1fr] items-center ">
                <div className="text-[14px]  leading-[100%] text-[#071c50]  tracking-[0] font-normal opacity-50">
                  Sign Out Time
                </div>
                <div className="flex items-center gap-1 text-[11.68px] mb-0.5  bg-[#EDEDED] rounded-full h-4 px-2 text-[#0E3A7A] font-semibold">
                  <div>
                    <SignOutIcon />
                  </div>
                  <div>
                    {user?.signout_time
                      ? formatTime(user?.signout_time)
                      : "N/A"}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-[120px_1fr] items-center">
                <span className="text-[14px] text-[#071c50]  tracking-[0] font-normal opacity-50">
                  Approval
                </span>

                <div className="flex justify-start mt-1">{approvalSlot}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default EmployeeInfoCard;
