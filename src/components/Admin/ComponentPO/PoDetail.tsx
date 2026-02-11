"use client";
import React from "react";
import { useRouter } from "next/navigation";
import { MultiSelectDropdown } from "@/components/common/FormField/MultiSelectInline";

interface POForm {
  client: string;
circle: (string | number)[];
  is_milestone_po?: boolean;

  project: string;
  poDate: string;
  poNumber: string;
  poQuantity: string;
  poValue: string;
  location: string;
  validFrom: string;
  validTo: string;
  siteId: string;
  status: string;
}

interface Client {
  id: number;
  company_name: string;
}

interface Project {
  id: number;
  name: string;
}

interface Circle {
  id: number;
  code: string;
  name: string;
}

interface Props {
  form: POForm;
  clients: Client[];
  projects: Project[];
  filteredProjects: Project[];
  circles: Circle[];
  isLoadingClients: boolean;
  isLoadingProjects: boolean;
  isLoadingCircles: boolean;
  submitMessage: string;
  submitStatus: "success" | "error" | "";
  handleChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  handleCheckboxChange?: (name: string, checked: boolean) => void;
  handleClientChange: (clientName: string) => void;
  handleProjectChange: (projectName: string) => void;
handleCircleChange: (circleCodes: (string | number)[]) => void;
 handleAddTypeActivity: () => void;
  handleSubmit: (e: React.FormEvent) => void;
  isSubmitting?: boolean;
  showTypeActivity?: boolean;
  isViewMode?: boolean; // Add view mode
  isEditMode?: boolean;
  isDuplicateMode?: boolean;
  hasTypeActivities?: boolean;
  onCancel?: (e?: React.MouseEvent) => void;
}

const POFormFields: React.FC<Props> = ({
  form,
  clients,
  projects,
  filteredProjects,
  circles,
  isLoadingClients,
  isLoadingProjects,
  isLoadingCircles,
  submitMessage,
  submitStatus,
  handleChange,
  handleCheckboxChange,
  handleClientChange,
  handleProjectChange,
  handleCircleChange,
  handleAddTypeActivity,
  handleSubmit,
  isSubmitting = false,
  showTypeActivity = false,
  isViewMode = false, // Default to false
  isEditMode = false,
  isDuplicateMode = false,
  hasTypeActivities = false,
  onCancel,
}) => {
  // required fields: client, project, poDate, poNumber, poQuantity
  const isValid = Boolean(
    typeof form.client === "string" &&
      form.client.trim() !== "" &&
      typeof form.project === "string" &&
      form.project.trim() !== "" &&
      typeof form.poDate === "string" &&
      form.poDate.trim() !== "" &&
      typeof form.poNumber === "string" &&
      form.poNumber.trim() !== "" &&
      typeof form.poQuantity === "string" &&
      form.poQuantity.trim() !== ""
  );
  const router = useRouter();
  const _handleCheckboxChange = (name: string, checked: boolean) => {
    if (typeof handleCheckboxChange === "function") {
      handleCheckboxChange(name, checked);
    }
  };
const circleOptions = circles.map((c) => ({
  label: `${c.code} `,
  value: c.code,
}));
const handleCircleMultiChange = (values: (string | number)[]) => {
  handleCircleChange(values);
};


  // If in view mode, show read-only display
  if (isViewMode) {
    return (
      <div className="bg-white overflow-visible py-1 h-auto overflow-y-auto">
        {/* Success/Error Message */}
        {submitMessage && (
          <div
            className={`mb-4 p-3 rounded-sm text-sm ${
              submitStatus === "success"
                ? "bg-green-100 text-green-700 border border-green-300"
                : "bg-red-100 text-red-700 border border-red-300"
            }`}
          >
            {submitMessage}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 bg-white py-2 border-none">
          {/* Client - Read Only */}
          <div>
            <label className="block text-sm font-normal text-black dark:text-gray-400 mb-1">
              Client
            </label>
            <div className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm  text-black dark:text-white text-xs">
              {form.client || "-"}
            </div>
          </div>

          {/* Project - Read Only */}
          <div>
            <label className="block text-sm font-normal text-black dark:text-gray-400 mb-1">
              Project
            </label>
            <div className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm  text-black dark:text-white text-xs">
              {form.project || "-"}
            </div>
          </div>

          {/* Circle - Read Only */}
          <div>
            <label className="block text-sm font-normal text-black dark:text-gray-400 mb-1">
              Circle
            </label>
            <div className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm  text-black dark:text-white text-xs">
              {Array.isArray(form.circle) && form.circle.length > 0 ? form.circle.join(", ") : "-"}
            </div>
          </div>

      {/* Is Milestone - Read Only Checkbox */}

          {/* PO Date - Read Only */}
          <div>
            <label className="block text-sm font-normal text-black dark:text-gray-400 mb-1">
              PO Date
            </label>
            <div className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm  text-black dark:text-white text-xs">
              {form.poDate || "-"}
            </div>
          </div>

          {/* PO Number - Read Only */}
          <div>
            <label className="block text-sm font-normal text-black dark:text-gray-400 mb-1">
              PO Number
            </label>
            <div className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm  text-black dark:text-white text-xs">
              {form.poNumber || "-"}
            </div>
          </div>

          {/* Quantity - Read Only */}
          <div>
            <label className="block text-sm font-normal text-black dark:text-gray-400 mb-1">
              Quantity
            </label>
            <div className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm  text-black dark:text-white text-xs">
              {form.poQuantity || "-"}
            </div>
          </div>

          {/* Location - Read Only */}
          <div>
            <label className="block text-sm font-normal text-black dark:text-gray-400 mb-1">
              Location
            </label>
            <div className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm  text-black dark:text-white text-xs">
              {form.location || "-"}
            </div>
          </div>

          {/* Valid From - Read Only */}
          <div>
            <label className="block text-sm font-normal text-black dark:text-gray-400 mb-1">
              Valid From
            </label>
            <div className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm  text-black dark:text-white text-xs">
              {form.validFrom || "-"}
            </div>
          </div>

          {/* Valid To - Read Only */}
          <div>
            <label className="block text-sm font-normal text-black dark:text-gray-400 mb-1">
              Valid To
            </label>
            <div className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm  text-black dark:text-white text-xs">
              {form.validTo || "-"}
            </div>
          </div>
          <div>
  <label className="block text-sm font-normal text-black dark:text-gray-400 mb-1">
    Is Milestone PO
  </label>
  <div className="flex items-center h-[38px] px-2">
    <input
      type="checkbox"
      checked={!!form.is_milestone_po}
      disabled={true}
      className="w-4 h-4"
      readOnly
    />
   <span className="ml-2 text-sm">Milestone PO</span>
  </div>
</div>


         
        </div>

        {/* Footer button - Only Close in view mode */}
        <div className="fixed bottom-0 right-0 left-[180px] bg-[#f3f3f3] flex justify-end gap-3 border-t border-gray-200 dark:border-gray-600 dark:bg-gray-800 px-4 py-2">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              router.replace("/admin/po/PoTable");
            }}
            className="px-4 py-1 text-sm font-medium text-black dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors"
          >
            CLOSE
          </button>
        </div>
      </div>
    );
  }

  // Original form for edit/create/duplicate modes
  return (
    <div className="bg-white overflow-visible py-1 h-auto overflow-y-auto ">
      {/* Success/Error Message */}
      {submitMessage && (
        <div
          className={`mb-4 p-3 rounded-sm text-sm ${
            submitStatus === "success"
              ? "bg-green-100 text-green-700 border border-green-300"
              : "bg-red-100 text-red-700 border border-red-300"
          }`}
        >
          {submitMessage}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-3 gap-2.5 bg-white py-2 border-none"
      >
        <div>
          <label className="block text-sm font-normal text-black dark:text-gray-400 mb-1">
            Client
          </label>
          <select
            name="client"
            value={form.client}
            onChange={(e) => handleClientChange(e.target.value)}
            required
            disabled={isLoadingClients}
            className={`w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white text-xs
    ${form.client ? "text-black dark:text-white" : "text-[#b1b1b1]"}`}
          >
            <option value="" disabled hidden>
              {isLoadingClients ? "Loading..." : "Select Client"}
            </option>
            {clients.map((client) => (
              <option key={client.id} value={client.company_name}>
                {client.company_name}
              </option>
            ))}
          </select>
        </div>
        {/* Project */}
        <div>
          <label className="block text-sm font-normal text-black dark:text-gray-400 mb-1">
            Project
          </label>
          <select
            name="project"
            value={form.project}
            onChange={(e) => handleProjectChange(e.target.value)}
            required
            disabled={isLoadingProjects || !form.client}
            className={`w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white text-xs
    ${form.project ? "text-black dark:text-white" : "text-[#b1b1b1]"}`}
          >
            <option value="" disabled hidden>
              {!form.client
                ? "Select Client First"
                : isLoadingProjects
                  ? "Loading..."
                  : filteredProjects.length === 0
                    ? "No Projects Available"
                    : "Select Project"}
            </option>
            {filteredProjects.map((project) => (
              <option key={project.id} value={project.name}>
                {project.name}
              </option>
            ))}
          </select>
        </div>
        {/* Circle */}
   <div>
  <label className="block text-sm font-normal text-black dark:text-gray-400 mb-1">
    Circle
  </label>

  <MultiSelectDropdown
    key={form.project} // 🔥 resets when project changes
    options={circleOptions}
    value={form.circle}
    onChange={handleCircleMultiChange}
    placeholder={
      !form.project
        ? "Select Project First"
        : isLoadingCircles
        ? "Loading..."
        : "Select Circle(s)"
    }
    disabled={!form.project || isLoadingCircles}
    isLoading={isLoadingCircles}
  />
</div>

  

        {/* PO Date */}
        <div>
          <label className="block text-sm font-normal text-black dark:text-gray-400 mb-1">
            PO Date
          </label>
          <input
            type="date"
            name="poDate"
            value={form.poDate}
            onChange={handleChange}
            required
            className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
          />
        </div>
        {/* PO Number */}
        <div>
          <label className="block text-sm font-normal text-black dark:text-gray-400 mb-1">
            PO Number {isDuplicateMode && "(Required for duplicate)"}
          </label>
          <input
            type="text"
            name="poNumber"
            placeholder="Enter PO Number"
            value={form.poNumber}
            onChange={handleChange}
            required
            className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
          />
          {isDuplicateMode && !form.poNumber && (
            <p className="text-xs text-red-500 mt-1">
              Please enter a new PO number for the duplicate
            </p>
          )}
        </div>
        {/* PO Quantity */}
        <div>
          <label className="block text-sm font-normal text-black dark:text-gray-400 mb-1">
            Quantity
          </label>
          <input
            type="number"
            name="poQuantity"
            placeholder="Enter Quantity"
            value={form.poQuantity}
            onChange={handleChange}
            required
            min="1"
            className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
          />
        </div>
        {/* PO Value */}
        {/* <div>
          <label className="block text-sm font-normal text-black dark:text-gray-400 mb-1">
            PO Value/Amount
          </label>
          <input
            type="text"
            name="poValue"
            placeholder="200000"
            value={form.poValue}
            onChange={handleChange}
            className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
          />
        </div> */}
        {/* Location */}
        <div>
          <label className="block text-sm font-normal text-black dark:text-gray-400 mb-1">
            Location
          </label>
          <input
            type="text"
            name="location"
            placeholder="Enter Location"
            value={form.location}
            onChange={handleChange}
            required
            className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
          />
        </div>
        {/* Valid From */}
        <div>
          <label className="block text-sm font-normal text-black dark:text-gray-400 mb-1">
            Valid From
          </label>
          <input
            type="date"
            name="validFrom"
            value={form.validFrom}
            onChange={handleChange}
            required
            className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
          />
        </div>
        {/* Valid To */}
        <div>
          <label className="block text-sm font-normal text-black dark:text-gray-400 mb-1">
            Valid To
          </label>
          <input
            type="date"
            name="validTo"
            value={form.validTo}
            onChange={handleChange}
            required
            className="w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white placeholder-[#b1b1b1] text-black text-xs"
          />
        </div>
                {/* Is Milestone PO checkbox */}
          <div>
            <label className="block text-sm font-normal text-black dark:text-gray-400 mb-1">
              Is Milestone PO
            </label>
            <div className="flex items-center">
              <input
                type="checkbox"
                name="is_milestone_po"
                checked={!!form.is_milestone_po}
                onChange={(e) => _handleCheckboxChange(e.target.name, e.target.checked)}
                disabled={isViewMode}
                className="w-4 h-4"
              />
              <span className="ml-2 text-sm">Milestone PO</span>
            </div>
          </div>
      
        {/* Status */}
        {/* <div>
          <label className="block text-sm font-normal text-black dark:text-gray-400 mb-1">
            Status
          </label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className={`w-full px-2 py-2 font-normal border border-[#e3e3e3] dark:border-[#e5e5e5] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1763D0] focus:border-[#1763D0] dark:bg-gray-700 dark:text-white text-xs
    ${form.status ? "text-black dark:text-white" : "text-[#b1b1b1]"}`}
          >
            <option value="" disabled hidden>
              Select Status
            </option>
            <option value="Completed">Completed</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
          </select>
        </div> */}
        {!showTypeActivity && !isViewMode && (
          <div className="flex mt-7.5 gap-2 mb-1 justify-center">
            <button
              className="px-15 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1763D0] focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              type="button"
              onClick={handleAddTypeActivity}
              disabled={!isValid || isSubmitting || isViewMode}
            >
              Add Type/Activity
            </button>
          </div>
        )}
      </form>

      <div className="fixed bottom-0 right-0 left-[180px] bg-[#f3f3f3] flex justify-end gap-3 border-t border-gray-200 dark:border-gray-600 dark:bg-gray-800 px-4 py-2">
        <button
          type="submit"
          onClick={handleSubmit}
          disabled={
            !isValid || isSubmitting || isViewMode || !hasTypeActivities
          }
          className={`px-4 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1458B8] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${!isValid || isSubmitting || isViewMode ? "cursor-not-allowed" : ""}`}
        >
          {isSubmitting
            ? isEditMode
              ? "Updating..."
              : isDuplicateMode
                ? "Creating Duplicate..."
                : "Creating..."
            : isEditMode
              ? "UPDATE PO"
              : isDuplicateMode
                ? "CREATE DUPLICATE PO"
                : "SUBMIT"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-1 text-sm font-medium text-black dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors"
        >
          {isViewMode ? "CLOSE" : "CANCEL"}
        </button>
      </div>
    </div>
  );
};

export default POFormFields;
