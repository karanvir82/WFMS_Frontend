import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const SidebarDropdown = ({ item }: any) => {
  const pathname = usePathname();

  return (
    <>
      <ul className=" flex flex-col text-[15px] mt-1 pl-7 ">
        {item.map((item: any, index: number) => (
          <li key={index}>
            <Link
              href={item.route}
              className={`!no-underline hover:!no-underline active:!no-underline relative flex rounded-[5px] px-2 py-1  font-normal duration-300 ease-in-out ${
                pathname === item.route
                  ? "bg-[#0763D0] text-white dark:bg-white/10 dark:text-white hover:text-white"
                  : "text-[#0E3A7A] hover:bg-gray-2 hover:text-dark dark:text-gray-5 dark:hover:bg-white/10 dark:hover:text-white"
              }`}
              style={{ textDecoration: "none !important" }}
            >
              {item.label}
              {item.pro && (
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-md bg-primary px-1.5 py-px text-[10px] font-medium leading-[100%] text-white">
                  Pro
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
};

export default SidebarDropdown;
