"use client";

import { useRouter } from "next/navigation";
import MenuButton, { FilterButton } from "./Button";
import { useState, type Dispatch, type SetStateAction } from "react";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import { poTabelHref, poTabelLabel } from "@/utils/breadCrumbsConstant";
import Link from "next/link";

type HeaderProps = {
  title: string;
  showButton?: boolean;
  buttonLabel?: string;
  buttonLink?: string;
  setSidebarOpen?: Dispatch<SetStateAction<boolean>>;
  breadcrumbHref?: string;
};

export default function Header({
  title,
  showButton,
  buttonLabel,
  buttonLink,
  setSidebarOpen,
  breadcrumbHref,
}: HeaderProps) {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleReplace = (href: string) => {
    router.replace(href);
  };
  const handleImport = () => {
    router.push("/admin/po/POUploadWizard");
    setIsMenuOpen(false);
  };
  const handlePush = (href: string) => {
    router.push(href);
  };
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };
  return (
    <div className="flex justify-between items-center mb-1 mt-[-10px]">
      <div className="flex items-center space-x-2">
        <div className="relative task-dropdown">
          <button className="flex items-center space-x-2 text-xl 2xl:text-2xl font-medium text-black dark:text-gray-100 hover:text-gray-700 dark:hover:text-gray-300">
            <span>{title}</span>
          </button>
        </div>
      </div>

      <div className="flex items-center space-x-1">
        {title === poTabelLabel ? (
          <Breadcrumbs items={[{ label: title, href: breadcrumbHref }]} />
        ) : (
          <Breadcrumbs
            items={[
              { label: poTabelLabel, href: poTabelHref },
              { label: title, href: breadcrumbHref },
            ]}
          />
        )}

        {showButton && (
          <button onClick={() => handlePush(buttonLink!)}>
            <FilterButton>{buttonLabel}</FilterButton>
          </button>
        )}
        <div className="relative bg-[#fafafa] main-menu">
          <button
            onClick={toggleMenu}
            className="px-1.5 py-1 bg-[#FAFAFA] flex items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
            </svg>
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 mt-2 w-30 bg-white dark:bg-gray-800 rounded-md shadow-md border border-gray-200 dark:border-gray-700 z-50">
              <div className="py-1">
                <Link
                  href="/admin/po/POUploadWizard"
                  className="w-full block text-left px-4 py-1 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <div className="flex gap-2">
                    <div>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-3.5 h-3.5 font-normal mt-1 text-blue-600"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h5a2 2 0 012 2v1"
                        />
                      </svg>
                    </div>
                    <div>Import</div>
                  </div>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
