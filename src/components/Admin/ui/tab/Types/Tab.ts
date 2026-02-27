export interface TabItem {
  id: string | number;
  label: string;
  count?: number;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string ;
  onChange: (id: string ) => void;
  className?: string;
}
