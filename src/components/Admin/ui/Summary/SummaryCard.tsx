const SummaryCard = ({
  icon,
  bg = "bg-gray-100",
  title,
  count,
}: SummaryItem) => (
  <div className="flex items-center gap-4">
    {icon && (
      <div
        className={`w-12 h-12 ${bg} rounded-full flex items-center justify-center`}
      >
        {icon}
      </div>
    )}

    <div>
      <div className="text-base text-gray-13 mb-1 whitespace-nowrap">
        {title}
      </div>
      <div className="text-base font-normal text-black">{count}</div>
    </div>
  </div>
);
export default SummaryCard;
