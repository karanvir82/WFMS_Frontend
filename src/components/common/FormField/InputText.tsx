import React from "react";

export const TextInput = ({
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input
    {...props}
    className={`
      w-full border border-gray-8
      px-3 py-1.5 text-sm text-black
      placeholder:text-gray-9
      bg-white
      focus:outline-none focus:ring-0
      ${className}
    `}
  />
);
