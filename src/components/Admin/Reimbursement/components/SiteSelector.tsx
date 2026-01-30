"use client";
import React from "react";
import { Option, SiteMode } from "@/types/travelMode";
import { CustomSelect } from "@/components/common/FormField/CustomSelect";
import { MultiSelectDropdown } from "@/components/common/FormField/MultiSelectDropdown";
import { Chip } from "@/components/common/FormField/Chip";
import { TextInput } from "@/components/common/FormField/InputText";
import { purposeOptions } from "@/types/travelMode";

interface Props {
  expenseType: "LOCAL" | "OUTSTATION" | null;
  siteMode: SiteMode;
  setSiteMode: (m: SiteMode) => void;

  selectedSite: string;
  setSelectedSite: (s: string) => void;

  selectedSites: (string | number)[];
  setSelectedSites: React.Dispatch<React.SetStateAction<(string | number)[]>>;


  selectedPurpose: string;
  setSelectedPurpose: (p: string) => void;
selectedProjectId?: string | number;
  siteOptions: Option[];
  isLoadingSite: boolean;

  siteLabelMap: Record<string | number, string>;

  selectedDates?: string; // 👈 for SINGLE disable logic
}

const SiteSelector: React.FC<Props> = ({
  expenseType,
  siteMode,
  setSiteMode,
  selectedSite,
  selectedProjectId,
  setSelectedSite,
  selectedSites,
  setSelectedSites,
  selectedPurpose,
  setSelectedPurpose,
  siteOptions,
  isLoadingSite,
  siteLabelMap,
  selectedDates,
}) => {
  return (
    <>
      {/* Mode toggle */}
      <div className="flex items-center gap-2">
        <span
          role="button"
          tabIndex={0}
          onClick={() => {
            if (expenseType) return;
            setSiteMode("SINGLE");
            setSelectedSites([]);
            setSelectedPurpose("");
          }}
          className={`text-sm ${
            siteMode === "SINGLE" ? "text-black" : "text-gray-400"
          } ${expenseType ? "cursor-not-allowed" : "cursor-pointer"}`}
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
      </div>

      {!expenseType ? (
        <>
          {siteMode === "SINGLE" && (
            <CustomSelect
              placeholder={selectedDates ? "Select Site" : "Select date first"}
              value={selectedSite}
              options={siteOptions}
              onChange={(val) => setSelectedSite(val as string)}
              className="w-1/3 -mt-2"
              isLoading={isLoadingSite}
              disabled={!selectedDates}
            />
          )}

          {siteMode === "MULTIPLE" && (
            <div className="flex gap-2 ">
                <div className="w-1/2 -mt-2">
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
 <div className="w-1/2 -mt-2">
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
                      setSelectedSites((prev) =>
                        prev.filter((s) => s !== site)
                      )
                    }
                  />
                ))}
              </div>
            )}
        </>
      ) : (
        <>
          {siteMode === "SINGLE" && (
            <TextInput
              value={siteLabelMap[selectedSite] || selectedSite || ""}
              disabled
              className="-mt-2"
            />
          )}
        </>
      )}
    </>
  );
};

export default SiteSelector;
