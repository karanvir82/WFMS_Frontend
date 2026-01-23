export interface Option {
  label: string;
  value: string | number;
}
export const LOCAL_TRAVEL_MODES = [
  "Auto/Local Taxi",
  "Bus",
  "Bike (Auto Fetch KM)",
  "Cab (App Based)",
  "Car",
];

export const OUTSTATION_TRAVEL_MODES = [
  "Auto/Local Taxi",
  "Bus",
  "Bike (Auto Fetch KM)",
  "Cab (App Based)",
  "Car",
  "Train",
  "Air",
];

export type ExpenseItem = {
  amount: number;
  image?: string | null;

  // travel specific
  from?: string;
  to?: string;
  travelWith?: string;
  mode?: string;
  typeName?: string;
};

 export interface CreateClaimFormProps {
  expenseType: "LOCAL" | "OUTSTATION" | null;
  setExpenseType: React.Dispatch<
    React.SetStateAction<"LOCAL" | "OUTSTATION" | null>
  >;
  onReset?: () => void; // Add reset handler
  onCancel?: () => void;
  onSubmit?: () => void;
}


export type SiteMode = "SINGLE" | "MULTIPLE";

 export type ExpenseSection = "TRAVEL" | "HOTEL" | "DA" | "OTHER" | null;
export type ExpenseType = "LOCAL" | "OUTSTATION" | null;

  export const purposeOptions: Option[] = [
    { label: "MRN", value: "MRN" },
    { label: "MIN", value: "MIN" },
    { label: "Billing", value: "Billing" },
  ];