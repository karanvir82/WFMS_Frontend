"use client";

import Link from "next/link";
import { Home } from "lucide-react";

interface Crumb {
  label: string;
  href?: string;
}

export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className="flex items-center gap-2 text-sm text-gray-500 px-2">
      {/* Home */}
      <Link
        href="/"
        className="text-gray-500 hover:text-black transition-colors"
      >
        <Home size={16} />
      </Link>

      {items.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          <span className="text-gray-400">›</span>

          {item.href ? (
            <Link
              href={item.href}
              className="text-gray-500 hover:text-black transition-colors"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-gray-700 font-medium">{item.label}</span>
          )}
        </div>
      ))}
    </nav>
  );
}
