"use client";

import { useRouter } from "next/navigation";
import { Home } from "lucide-react";

interface Crumb {
  label: string;
  href?: string;
}

export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  const router = useRouter();

  const handleNav = (href: string) => {
    router.replace(href); // no history entry
  };

  return (
    <div className="flex items-center gap-2 text-sm text-gray-500 px-2">
      {/* Home Icon */}
      <button
        onClick={() => handleNav("/")}
        className="hover:text-black transition-colors"
      >
        <Home size={16} />
      </button>

      {items.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          <span className="text-gray-400">›</span>

          {item.href ? (
            <button
              onClick={() => handleNav(item.href!)}
              className="hover:text-black transition-colors"
            >
              {item.label}
            </button>
          ) : (
            <span className="text-gray-700 font-medium">{item.label}</span>
          )}
        </div>
      ))}
    </div>
  );
}
