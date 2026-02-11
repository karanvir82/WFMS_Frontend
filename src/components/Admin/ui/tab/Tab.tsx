import { TabsProps } from "./Types/Tab";


const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeTab,
  onChange,
  className,
}) => {
  return (
    <div className={`flex justify-between items-center p-2 border-b border-gray-200 ${className || ""}`}>
      <div className="flex gap-2 flex-wrap">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className={`px-4 py-0.5 text-sm rounded-lg border transition-colors ${
                isActive
                  ? "border-blue-600 text-blue-600 bg-blue-50/50"
                  : "border-gray-300 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {tab.label}
              {typeof tab.count !== "undefined" && (
                <span className="ml-1">({tab.count})</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Tabs;
