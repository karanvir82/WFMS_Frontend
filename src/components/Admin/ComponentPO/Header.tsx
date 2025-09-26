"use client";
import Link from "next/link";
import MenuButton, { FilterButton } from "./Button";

type HeaderProps = {
  title: string;
  showButton?: boolean;
  buttonLabel?: string;
  buttonLink?: string; // 👈 custom link (default "/admin/po/PoForm")
};

export default function Header({
  title,
  showButton = true,
  buttonLabel = "Add PO",
  buttonLink = "/admin/po/PoForm",
}: HeaderProps) {
  return (
    <div className="flex justify-between items-center mb-1 mt-[-6px]">
      <div className="flex items-center space-x-2">
        <div className="relative task-dropdown">
          <button className="flex items-center space-x-2 text-xl font-medium text-black dark:text-gray-100 hover:text-gray-700 dark:hover:text-gray-300">
            <span>{title}</span>
          </button>
        </div>
      </div>

      <div className="flex space-x-1">
        {showButton && (
          <Link href={buttonLink}>
            <FilterButton>{buttonLabel}</FilterButton>
          </Link>
        )}
        <MenuButton />
      </div>
    </div>
  );
}
