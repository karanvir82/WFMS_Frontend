// components/form/FormField.tsx
interface Props {
  label: string;
  children: React.ReactNode;
  required?: boolean;
}

export const FormField = ({ label, children, required = false }: Props) => {
  return (
    <div className="space-y-1">
      <label className="text-sm font-regular text-black">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {children}
    </div>
  );
};