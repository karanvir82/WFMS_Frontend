"use client";

import React, { useState, useRef, useEffect, useLayoutEffect } from "react";
import { TabsProps } from "./Types/Tab";
import { cn } from "@/utils/classMerge";

const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeTab,
  onChange,
  className,
}) => {
  const [visibleTabs, setVisibleTabs] = useState<typeof tabs>(tabs);
  const [overflowTabs, setOverflowTabs] = useState<typeof tabs>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState<"left" | "right">("right");

  const containerRef = useRef<HTMLDivElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Function to calculate which tabs fit
  const updateTabs = () => {
    if (!containerRef.current) return;

    const containerWidth = containerRef.current.offsetWidth;
    const moreButtonWidth = 60; // Approximate width of the ">>" button
    let currentWidth = 0;
    const visible: typeof tabs = [];
    const overflow: typeof tabs = [];

    // Create a temporary hidden div to measure tab widths accurately
    const tempContainer = document.createElement("div");
    tempContainer.style.visibility = "hidden";
    tempContainer.style.position = "absolute";
    tempContainer.style.display = "flex";
    tempContainer.style.gap = "8px"; // Same as 'gap-2'
    document.body.appendChild(tempContainer);

    tabs.forEach((tab) => {
      const tabElement = document.createElement("button");
      tabElement.className = "px-4 py-0.5 text-sm rounded-lg border";
      tabElement.innerText =
        tab.label + (tab.count !== undefined ? ` (${tab.count})` : "");
      tempContainer.appendChild(tabElement);

      const tabWidth = tabElement.offsetWidth + 8; // width + gap

      if (currentWidth + tabWidth + moreButtonWidth < containerWidth) {
        visible.push(tab);
        currentWidth += tabWidth;
      } else {
        overflow.push(tab);
      }
    });

    document.body.removeChild(tempContainer);

    // If only 1 tab is overflowing, check if it fits if we remove the ">>" button
    if (overflow.length === 1 && currentWidth + 100 < containerWidth) {
      visible.push(overflow.shift()!);
    }

    setVisibleTabs(visible);
    setOverflowTabs(overflow);
  };

  useLayoutEffect(() => {
    updateTabs();

    const observer = new ResizeObserver(() => updateTabs());
    if (containerRef.current) observer.observe(containerRef.current);

    return () => observer.disconnect();
  }, [tabs]);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isMenuOpen &&
        !moreButtonRef.current?.contains(event.target as Node) &&
        !menuRef.current?.contains(event.target as Node)
      ) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMenuOpen]);

  const renderTab = (tab: any, isDropdown = false) => {
    const isActive = activeTab === tab.id;
    return (
      <button
        key={tab.id}
        onClick={(e) => {
          e.stopPropagation(); // Add this to prevent event bubbling
          onChange(tab.id);
          if (isDropdown) {
            setIsMenuOpen(false);
          }
        }}
        className={cn(
          "px-4 py-0.5 text-sm rounded-lg border transition-colors whitespace-nowrap",
          isDropdown
            ? "w-full text-left border-transparent hover:bg-gray-100"
            : "",
          isActive
            ? "border-blue-light-9 text-blue-light-9 bg-blue-light-10"
            : "border-gray-8 text-black hover:bg-gray-50 font-light",
        )}
      >
        {tab.label}
        {typeof tab.count !== "undefined" && (
          <span className="ml-1">({tab.count})</span>
        )}
      </button>
    );
  };

  return (
    <div
      ref={containerRef}
      className={cn("flex items-center p-2 w-full", className)}
    >
      <div className="flex gap-1.5 items-center flex-1">
        {visibleTabs.map((tab) => renderTab(tab))}

        {overflowTabs.length > 0 && (
          <div className="relative">
      <button
  ref={moreButtonRef}
  onClick={(e) => {
    e.stopPropagation();
    e.preventDefault();

    if (moreButtonRef.current) {
      const rect = moreButtonRef.current.getBoundingClientRect();
      const spaceRight = window.innerWidth - rect.right;
      const spaceLeft = rect.left;
      const menuWidth = 192;

      if (spaceRight < menuWidth && spaceLeft > menuWidth) {
        setMenuPosition("left");
      } else {
        setMenuPosition("right");
      }
    }

    setIsMenuOpen(!isMenuOpen);
  }}
  className={cn(
    "px-2 py-0.5 text-sm rounded-lg border border-gray-8 hover:bg-gray-50 flex items-center justify-center min-w-[32px]",
    overflowTabs.some((t) => t.id === activeTab) &&
      "border-blue-light-9 text-blue-light-9 bg-blue-light-10"
  )}
>
  »
</button>
            {isMenuOpen && (
              <div
                ref={menuRef}
               className={cn(
  "absolute mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-[100] p-1 flex flex-col gap-1",
  menuPosition === "right" ? "left-0" : "right-0"
)}                onClick={(e) => e.stopPropagation()} // Prevent clicks inside menu from bubbling
              >
                {overflowTabs.map((tab) => renderTab(tab, true))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Tabs;