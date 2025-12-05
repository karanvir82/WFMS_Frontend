"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import ClickOutside from "@/components/ClickOutside";
import { useRouter } from "next/navigation";
import { useEmployeeDetails } from "@/hooks/useUser";
import {
  clearUserInfo,
  getToken,
  getUserInfo,
  removeToken,
} from "@/lib/utils/cookies";
import httpClient from "@/lib/api/httpClient";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { PulseLoader } from "react-spinners";
import Loader from "@/components/common/Loader";
const userData = getUserInfo();
interface EmployeeData {
  employee_id: number;
  employee_code: string;
  name: string;
  short_name: string;
  dob: string;
  gender: string | null;
  email: string;
  role: string;
  permissions: Array<{
    feature_id: number;
    feature_name: string;
    access_levels: Array<{
      access_id: number;
      access: string;
    }>;
  }>;
  team: string | null;
}

const DropdownUser = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fullPageLoading, setFullPageLoading] = useState(false);
  const router = useRouter();
  const token = getToken();
  const userInfo = getUserInfo();
  const { data, isLoading, isError } = useEmployeeDetails(!!token);
  const userData = data?.data;
  console.log("userData", userData)

  const handleLogout = async () => {
    try {
      setLoading(true);
      setFullPageLoading(true);

      await httpClient.post("/logout");

      removeToken();
      clearUserInfo();
      localStorage.clear();
      sessionStorage.clear();

      toast.success("Logged out successfully!");

      router.push("/");
    } catch (error: any) {
      const message =
        error?.response?.data?.message || "Logout failed. Please try again.";
      toast.error(message);
    } finally {
      setLoading(false);
      // Don't set fullPageLoading to false here, let it stay until redirect
    }
  };
  const displayName = userInfo?.name || "N/A";
  const displayEmail = userInfo?.email || "N/A";
  return (
    <>
      {fullPageLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white bg-opacity-100">
          <div className="flex flex-col items-center">
            <Loader />
            <span className="mt-4 text-lg font-semibold text-dark">Logging out...</span>
          </div>
        </div>
      )}
      <ClickOutside onClick={() => setDropdownOpen(false)} className="relative">
        <Link
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center gap-4"
          href="#"
        >
          <span className="h-8 w-8 rounded-full">
            <Image
              width={50}
              height={50}
              src="/images/user/user-03.png"
              style={{
                width: "auto",
                height: "auto",
              }}
              alt="User"
              className="overflow-hidden rounded-full"
            />
          </span>

          <span className="flex items-center gap-2 font-medium text-white dark:white">
            <span className="hidden lg:block">{displayName}</span>
            <svg
              className={`fill-current duration-200 ease-in ${dropdownOpen && "rotate-180"}`}
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M3.6921 7.09327C3.91674 6.83119 4.3113 6.80084 4.57338 7.02548L9.99997 11.6768L15.4266 7.02548C15.6886 6.80084 16.0832 6.83119 16.3078 7.09327C16.5325 7.35535 16.5021 7.74991 16.24 7.97455L10.4067 12.9745C10.1727 13.1752 9.82728 13.1752 9.59322 12.9745L3.75989 7.97455C3.49781 7.74991 3.46746 7.35535 3.6921 7.09327Z"
                fill=""
              />
            </svg>
          </span>
        </Link>

        {dropdownOpen && (
          <div className="absolute right-0 mt-7.5 flex w-[280px] flex-col rounded-lg border-[0.5px] border-stroke bg-white shadow-default dark:border-dark-3 dark:bg-gray-dark">
            <div className="flex items-center gap-2.5 px-5 pb-5.5 pt-3.5">
              <span className="relative block h-12 w-12 rounded-full">
                <Image
                  width={112}
                  height={112}
                  src="/images/user/user-03.png"
                  style={{
                    width: "auto",
                    height: "auto",
                  }}
                  alt="User"
                  className="overflow-hidden rounded-full"
                />
                <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green dark:border-gray-dark"></span>
              </span>

              <span className="block">
                <span className="block font-medium text-dark dark:text-white">
                  {displayName}
                </span>
                <span className="block font-medium text-dark-5 dark:text-dark-6">
                  {displayEmail}
                  {/* {error && (
                    <span className="block text-xs text-red-500">
                      Error: {error}
                    </span>
                  )} */}
                </span>
              </span>
            </div>
            <hr />
            <div className="p-1">
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 rounded-[7px] p-2.5 text-sm font-medium text-dark-4 duration-300 ease-in-out hover:bg-gray-2 hover:text-dark dark:text-dark-6 dark:hover:bg-dark-3 dark:hover:text-white lg:text-base"
              >
                <LogOut />
                {
                  loading ? (<>
                    <span className="text-dark">Processing</span>  <PulseLoader size={8} color="#111928" />
                  </>) : ("Logout")
                }
              </button>
            </div>
          </div>
        )}
      </ClickOutside>
    </>
  );
};

export default DropdownUser;
