import React from "react";
import Link from "next/link";
import SidebarDropdown from "@/components/Sidebar/SidebarDropdown";

const expandableMenus = ["Roles", "Create"];

const SidebarItem = ({
  item,
  pageName,
  setPageName,
  isCollapsed,
  setIsCollapsed,
}: any) => {
  const handleClick = () => {
    const newPage = item.label.toLowerCase();

    // CASE 1: Sidebar is collapsed
    if (isCollapsed) {
      if (expandableMenus.includes(item.label)) {
        // Expand only for "Roles" and "Create"
        setIsCollapsed(false);
        setPageName(newPage);
      } else {
        // Do NOT expand, just navigate
        setPageName(newPage);
      }
      return;
    }

    // CASE 2: Sidebar is expanded
    if (expandableMenus.includes(item.label)) {
      // Expandable item: toggle dropdown
      setPageName(pageName === newPage ? "" : newPage);
    } else {
      // Normal item: open the page, sidebar should NOT collapse
      setPageName(newPage);
    }
  };

  return (
    <>
      <li>
        <Link
          href={item.route}
          onClick={handleClick}
          className={`${
            pageName === item.label.toLowerCase()
              ? "!no-underline hover:!no-underline active:!no-underline bg-[#0763D0] text-white dark:bg-white/10 dark:text-white hover:bg-[#0763D0] hover:text-white"
              : "text-[#0E3A7A] hover:bg-gray-200 hover:text-dark dark:text-gray-5 dark:hover:bg-white/10 dark:hover:text-white"
          } group relative flex items-center gap-3 rounded-[7px] ${isCollapsed ? "px-1 py-1 my-1" : "px-2 py-2"} duration-300 ease-in-out`}
          style={{ textDecoration: "none !important" }}
        >
          <span
            className={`flex items-center transition-colors duration-200 ${
              pageName === item.label.toLowerCase()
                ? "text-white fill-white"
                : "text-[#0E3A7A] dark:text-gray-200"
            }`}
          >
            {React.isValidElement(item.icon)
              ? React.cloneElement(item.icon, {
                  className: `${item.icon.props.className || ""} ${
                    pageName === item.label.toLowerCase()
                      ? "text-white fill-white"
                      : "text-[#0E3A7A] hover:text-black dark:text-gray-200 dark:hover:text-white"
                  }`.trim(),
                })
              : item.icon}
          </span>
          {!isCollapsed && item.label}
          {item.message && (
            <span className="absolute right-11.5 top-1/2 -translate-y-1/2 rounded-full bg-red-light-6 px-1.5 py-px  leading-[100%] text-red">
              {item.message}
            </span>
          )}
          {item.pro && (
            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-md bg-primary px-1.5 py-2 font-medium leading-[100%] text-white">
              Pro
            </span>
          )}
          {item.children && !isCollapsed && (
            <svg
              className={`absolute right-3.5 top-1/2 -translate-y-1/2 fill-current ${
                pageName !== item.label.toLowerCase() && "rotate-180"
              }`}
              width="14"
              height="14"
              viewBox="0 0 22 22"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M10.5525 7.72801C10.81 7.50733 11.1899 7.50733 11.4474 7.72801L17.864 13.228C18.1523 13.4751 18.1857 13.9091 17.9386 14.1974C17.6915 14.4857 17.2575 14.5191 16.9692 14.272L10.9999 9.15549L5.03068 14.272C4.7424 14.5191 4.30838 14.4857 4.06128 14.1974C3.81417 13.9091 3.84756 13.4751 4.13585 13.228L10.5525 7.72801Z"
              />
            </svg>
          )}
        </Link>

        {item.children && (
          <div
            className={`translate transform overflow-hidden ${
              pageName !== item.label.toLowerCase() && "hidden"
            }`}
          >
            <SidebarDropdown item={item.children} />
          </div>
        )}
      </li>
    </>
  );
};

export default SidebarItem;
