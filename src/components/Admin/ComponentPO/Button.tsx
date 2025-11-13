"use client";

export default function MenuButton({ onClick }: { onClick?: () => void }) {
  return (
    <div className="relative main-menu bg-[#fafafa]">
      <button
        onClick={onClick}
        aria-label="Toggle sidebar"
        className="px-1.5 py-1 flex items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700"
      >
        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
          <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
        </svg>
      </button>
    </div>
  );
}

export function FilterButton({ children }: { children: React.ReactNode }) {
  return (
    <>
      <button className="px-2 py-0.5 gap-1 bg-[#F7AC25] hover:bg-[#E8993F] border border-[#F7AC25] text-white font-medium rounded-[3px] flex items-center text-xs">
        {children}
        <span className="bg-white text-[8px] text-[#F7AC25] w-2.5 h-2.5 flex items-center justify-center rounded">
          +
        </span>
      </button>
    </>
  );
}
