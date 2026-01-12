// components/form/TextInput.tsx
export const TextInput = (
  props: React.InputHTMLAttributes<HTMLInputElement>
) => (
  <input
    {...props}
    className="w-full border border-[#E3E3E3] px-3 py-1.5 text-sm "
  />
);
