// components/form/FormField.tsx
interface Props {
  label: string;
  children: React.ReactNode;
}

export const FormField = ({ label, children }: Props) => {
  return (
    <div className="space-y-1">
      <label className="text-sm font-regular text-black">{label}</label>
      {children}
    </div>
  );
};
