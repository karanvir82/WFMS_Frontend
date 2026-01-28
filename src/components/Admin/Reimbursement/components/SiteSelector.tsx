// "use client";
// import React from "react";
// import { Option, SiteMode } from "@/types/travelMode";
// import { CustomSelect } from "@/components/common/FormField/CustomSelect";
// import { MultiSelectDropdown } from "@/components/common/FormField/MultiSelectDropdown";
// import { Chip } from "@/components/common/FormField/Chip";

// interface Props {
//   expenseType: "LOCAL" | "OUTSTATION" | null;
//   siteMode: SiteMode;
//   setSiteMode: (m: SiteMode) => void;
//   selectedSite: string;
//   setSelectedSite: (s: string) => void;
//   selectedSites: (string | number)[];
//   setSelectedSites: (s: (string | number)[]) => void;
//   selectedPurpose: string;
//   setSelectedPurpose: (p: string) => void;
//   siteOptions: Option[];
//   isLoadingSite: boolean;
//   siteLabelMap: Record<string | number, string>;
// }

// const SiteSelector: React.FC<Props> = ({
//   expenseType,
//   siteMode,
//   setSiteMode,
//   selectedSite,
//   setSelectedSite,
//   selectedSites,
//   setSelectedSites,
//   selectedPurpose,
//   setSelectedPurpose,
//   siteOptions,
//   isLoadingSite,
//   siteLabelMap,
// }) => {
//   return (
//     <>
//       <div className="flex items-center gap-2">
//         <span
//           role="button"
//           tabIndex={0}
//           onClick={() => {
//             if (expenseType) return;
//             setSiteMode("SINGLE");
//             setSelectedSites([]);
//             setSelectedPurpose("");
//           }}
//           className={`text-sm font-normal  ${
//             siteMode === "SINGLE" ? "text-black" : "text-gray-9"
//           }${expenseType ? "cursor-not-allowed" : "cursor-pointer"}`}
//         >
//           Site
//         </span>

//         {!expenseType && <span className="text-sm text-black">|</span>}

//         {!expenseType && (
//           <span
//             role="button"
//             tabIndex={0}
//             onClick={() => {
//               if (expenseType) return;
//               setSiteMode("MULTIPLE");
//               setSelectedSite("");
//             }}
//             className={`text-sm font-normal  ${
//               siteMode === "MULTIPLE" ? "text-black" : "text-gray-9"
//             } ${expenseType ? "cursor-not-allowed" : "cursor-pointer"}`}
//           >
//             Multiple Site
//           </span>
//         )}
//       </div>

//       {!expenseType ? (
//         <>
//           {siteMode === "SINGLE" && (
//             <CustomSelect
//               placeholder="Select Site"
//               value={selectedSite}
//               options={siteOptions.map((s) => s.label)}
//               onChange={setSelectedSite}
//               className="w-1/3"
//               isLoading={isLoadingSite}
//             />
//           )}

//           {siteMode === "MULTIPLE" && (
//             <div className="flex items-center gap-2 -mt-1">
//               <div className="flex-1 -mt-1">
//                 <CustomSelect
//                   placeholder="Purpose"
//                   value={selectedPurpose}
//                   options={["MRN", "MIN", "Billing"]}
//                   onChange={setSelectedPurpose}
//                   className="w-1/2"
//                 />
//               </div>

//               <div className="flex-1 -mt-1">
//                 <MultiSelectDropdown
//                   options={siteOptions}
//                   value={selectedSites}
//                   onChange={setSelectedSites}
//                   placeholder={selectedPurpose ? "Select Sites" : "Select purpose first"}
//                   disabled={!selectedPurpose}
//                   isLoading={isLoadingSite}
//                   renderChips={false}
//                 />
//               </div>
//             </div>
//           )}

//           {siteMode === "MULTIPLE" && selectedSites.length > 0 && selectedPurpose && (
//             <div className="mt-2 flex flex-wrap gap-2">
//               {selectedSites.map((site) => (
//                 <Chip
//                   key={site}
//                   label={`${selectedPurpose ? selectedPurpose + ' - ' : ''}${siteLabelMap[site]}`}
//                   onRemove={() => setSelectedSites((prev) => prev.filter((s) => s !== site))}
//                 />
//               ))}
//             </div>
//           )}
//         </>
//       ) : (
//         <>
//           {siteMode === "SINGLE" ? (
//             <TextInput value={siteLabelMap[selectedSite] || selectedSite || ""} disabled />
//           ) : (
//             <div />
//           )}
//         </>
//       )}
//     </>
//   );
// };

// export default SiteSelector;
