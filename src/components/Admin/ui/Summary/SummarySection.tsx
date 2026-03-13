import { cn } from "@/utils/classMerge";
import SummaryCard from "./SummaryCard";
import { SummarySectionProps } from "./Types/SummaryProps";

const SummarySection: React.FC<SummarySectionProps> = ({
  heading,
  items,
  className,
}) => {
  return (
    <div className="bg-gray-15 rounded-lg  p-4 mb-2 border border-[#e5e5e5] ">
      <h3 className="text-sm text-gray-13 mb-3 font-normal">{heading}</h3>
    <div
  className={cn(
    "flex justify-between items-start",
    className
   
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
