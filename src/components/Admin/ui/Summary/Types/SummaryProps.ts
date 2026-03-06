export interface SummaryItem {
  title: string;
  count: number | string;
  bg?: string;
  icon?: React.ReactNode;
  // Optional breakdown for items that have completed/submitted values
  breakdown?: {
    completed?: number | string;
    submitted?: number | string;
    label?: string;
  };
}

export interface SummarySectionProps {
  heading: string;
  items: SummaryItem[];
  className?: string;
}

export interface DPRSummaryItem extends SummaryItem {
  completed?: string | number;
  submitted?: string | number;
}