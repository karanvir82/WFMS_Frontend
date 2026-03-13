
import SummaryCardWithPopup from "./SummaryCardWithPopUp";
import { SummaryItem } from "./Types/SummaryProps";

const SummaryCard = (props: SummaryItem) => {
  // If the item has breakdown, use the popup version
  if (props.breakdown) {
    return <SummaryCardWithPopup {...props} />;
  }
  
  // Otherwise use the regular card
  return (
    <div className="flex items-center gap-4">
      {props.icon && (
        <div
          className={`w-12 h-12 ${props.bg || "bg-gray-100"} rounded-full flex items-center justify-center`}
        >
          {props.icon}
        </div>
      )}

      <div>
        <div className="text-base text-gray-13 mb-1 whitespace-nowrap">
          {props.title}
        </div>
        <div className="text-base font-normal text-black">{props.count}</div>
      </div>
    </div>
  );
};

export default SummaryCard;