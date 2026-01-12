"use client";

import { FormField } from "@/components/common/FormField/FormField";
import { TextInput } from "@/components/common/FormField/InputText";
import { MultiDatePicker } from "@/components/common/FormField/MultiDatePicker";
import { MultiSelectDropdown } from "@/components/common/FormField/MultiSelectDropdown";

const siteOptions = [
  { label: "Site-101", value: "Site-101" },
  { label: "Site-102", value: "Site-102" },
  { label: "Site-103", value: "Site-103" },
  { label: "Site-104", value: "Site-104" },
];

const CreateClaimForm = () => {
  return (
    <div className="space-y-2">
      <FormField label="Date">
        <MultiDatePicker />
      </FormField>

      <FormField label="Site ID">
        <MultiSelectDropdown
          options={siteOptions}
          placeholder="Select Site ID"
        />
      </FormField>

      <FormField label="Project">
        <TextInput value="NOKIA-PB-JIO-RF" disabled />
      </FormField>
    </div>
  );
};

export default CreateClaimForm;
