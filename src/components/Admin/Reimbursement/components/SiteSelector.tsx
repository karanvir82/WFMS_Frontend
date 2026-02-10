"use client";
import React from "react";
import { Option, SiteMode } from "@/types/travelMode";
import { CustomSelect } from "@/components/common/FormField/CustomSelect";
import { MultiSelectDropdown } from "@/components/common/FormField/MultiSelectDropdown";
import { Chip } from "@/components/common/FormField/Chip";
import { TextInput } from "@/components/common/FormField/InputText";
import { purposeOptions } from "@/types/travelMode";
import { DateSummaryInput } from "@/components/common/dataSummaryInputField";
import { FormField } from "@/components/common/FormField/FormField";

interface Props {
  expenseType: "LOCAL" | "OUTSTATION" | null;
  siteMode: SiteMode;
  setSiteMode: (m: SiteMode) => void;
  siteSummary?: string[];

  selectedSite: string;
  setSelectedSite: (s: string) => void;

  selectedSites: (string | number)[];
  setSelectedSites: React.Dispatch<React.SetStateAction<(string | number)[]>>;

  selectedPurpose: string;
  setSelectedPurpose: (p: string) => void;
  selectedProjectId?: string | number;
  siteOptions: Option[];
  isLoadingSite: boolean;
  setSelectedProjectId: (id:  number|null) => void;
  siteLabelMap: Record<string | number, string>;

  selectedDates?: string; // 👈 for SINGLE disable logic
}

const SiteSelector: React.FC<Props> = ({
  expenseType,
  siteMode,
  setSiteMode,
  selectedSite,
  selectedProjectId,
  siteSummary,
  setSelectedSite,
  selectedSites,
  setSelectedSites,
  selectedPurpose,
  setSelectedPurpose,
  siteOptions,
  setSelectedProjectId,
  isLoadingSite,
  siteLabelMap,
  selectedDates,
}) => {
  return (
    <>
      {/* Mode toggle */}

  
      {!expenseType ? (
      <div className="flex items-center gap-2">
        <span
          role="button"
          tabIndex={0}
          onClick={() => {
            if (expenseType) return;
            setSiteMode("SINGLE");
            setSelectedSites([]);
            setSelectedPurpose("");
            setSelectedProjectId(null);
            
          }}
          className={`text-sm ${
            siteMode === "SINGLE" ? "text-black" : "text-gray-400"
          } `}
        >
          Site
        </span>

        {!expenseType && <span>|</span>}

        {!expenseType && (
          <span
            role="button"
            tabIndex={0}
            onClick={() => {
              if (expenseType) return;
              setSiteMode("MULTIPLE");
              setSelectedSite("");
            }}
            className={`text-sm ${
              siteMode === "MULTIPLE" ? "text-black" : "text-gray-400"
            } ${expenseType ? "cursor-not-allowed" : "cursor-pointer"}`}
          >
            Multiple Site
          </span>
        )}
        <span className="text-red-500 ">*</span>
      </div>):(
        <FormField label="Site " required>{""}</FormField>
      )}
    
      {!expenseType ? (
        <>
          {siteMode === "SINGLE" && (
            <CustomSelect
              placeholder={selectedDates ? "Select Site" : "Select date first"}
              value={selectedSite}
              options={siteOptions}
              onChange={(val) => setSelectedSite(val as string)}
              className="w-1/3 -mt-1"
              isLoading={isLoadingSite}
              disabled={!selectedDates}
            />
          )}

          {siteMode === "MULTIPLE" && (
            <div className="flex gap-2 ">
              <div className="w-1/2 -mt-1 ">
                <CustomSelect
                  placeholder={
                    selectedProjectId
                      ? "Select Purpose"
                      : "Select project first"
                  }
                  value={selectedPurpose}
                  options={purposeOptions}
                  onChange={(val) => setSelectedPurpose(val as string)}
                  className="w-1/2"
                  disabled={!selectedProjectId}
                />
              </div>
              <div className="w-1/2 -mt-1">
                <MultiSelectDropdown
                  options={siteOptions}
                  value={selectedSites}
                  onChange={setSelectedSites}
                  placeholder={
                    selectedPurpose ? "Select Sites" : "Select purpose first"
                  }
                  disabled={!selectedPurpose}
                  isLoading={isLoadingSite}
                  renderChips={false}
                />
              </div>
            </div>
          )}

          {siteMode === "MULTIPLE" &&
            selectedSites.length > 0 &&
            selectedPurpose && (
              <div className="flex gap-2 -mt-2">
                {selectedSites.map((site) => (
                  <Chip
                    key={site}
                    label={siteLabelMap[site]}
                    onRemove={() =>
                      setSelectedSites((prev) => prev.filter((s) => s !== site))
                    }
                  />
                ))}
              </div>
            )}
        </>
      ) : (
        <>
         
            <div className="">
                      {siteMode === "SINGLE" ? (
                        <TextInput
                          value={siteLabelMap[selectedSite] || selectedSite || ""}
                          disabled
                          className="-mt-1"
                        />
                      ) : (
                        <DateSummaryInput  dates={siteSummary || []}  className="-mt-1" />
                      )}
                    </div>
          
        </>
      )}
    </>
  );
};

export default SiteSelector;
