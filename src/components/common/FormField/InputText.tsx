// components/form/TextInput.tsx
export const TextInput = (
  props: React.InputHTMLAttributes<HTMLInputElement>
) => (
  <input
    {...props}
    className="w-full border border-gray-light-8 px-3 py-1.5 text-sm text-black placeholder:text-gray-light-9 "
  />
);
