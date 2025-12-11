"use client";

import { useRouter } from "next/navigation";
import MenuButton, { FilterButton } from "./Button";
import type { Dispatch, SetStateAction } from "react";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import { poTabelHref, poTabelLabel } from "@/utils/breadCrumbsConstant";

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

  const handleReplace = (href: string) => {
    router.replace(href); // no history
  };

  const handlePush = (href: string) => {
    router.push(href); // for button actions (you WANT history here)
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
      </div>
    </div>
  );
}
