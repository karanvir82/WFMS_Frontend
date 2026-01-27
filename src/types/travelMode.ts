export interface Option {
  label: string;
  value: string | number;
}
export const LOCAL_TRAVEL_MODES: Option[] = [
  { label: "Auto / Local Taxi", value: "AUTO_LOCAL_TAXI" },
  { label: "Bus", value: "BUS" },
  { label: "Bike (Auto Fetch KM)", value: "BIKE_AUTO_KM" },
  { label: "Cab (App Based)", value: "CAB_APP" },
  { label: "Car", value: "CAR" },
];

export const OUTSTATION_TRAVEL_MODES: Option[] = [
  { label: "Auto / Local Taxi", value: "AUTO_LOCAL_TAXI" },
  { label: "Bus", value: "BUS" },
  { label: "Bike (Auto Fetch KM)", value: "BIKE_AUTO_KM" },
  { label: "Cab (App Based)", value: "CAB_APP" },
  { label: "Car", value: "CAR" },
  { label: "Train", value: "TRAIN" },
  { label: "Air", value: "AIR" },
];
export interface ExpenseItem {
  amount: number;
  from?: string;
  to?: string;
  travelWith?: string;
  mode?: string;

  image?: string | null;   // preview only
  file?: File;             // real file for API
  fileKey?: string;        // mapping key
  typeName?: string;
}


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