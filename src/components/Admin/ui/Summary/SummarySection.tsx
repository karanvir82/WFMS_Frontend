import { cn } from "@/utils/classMerge";
import SummaryCard from "./SummaryCard";

const SummarySection: React.FC<SummarySectionProps> = ({
  heading,
  items,
  className,
}) => {
  return (
    <div className="bg-gray-15 rounded-lg border border-gray-200 p-3 mb-2 ">
      <h3 className="text-sm text-gray-13 mb-3 font-normal">{heading}</h3>
    <div
  className={cn(
    "flex justify-between items-start",
   
  )}
>
        {items.map((item, index) => (
          <SummaryCard key={index} {...item} />
        ))}
      </div>
    </div>
  );
};
export default SummarySection;
