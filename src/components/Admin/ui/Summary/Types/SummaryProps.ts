interface SummaryItem {
  title: string;
  count: number|string;
  bg?: string;
  icon?: React.ReactNode; // optional
}

interface SummarySectionProps {
  heading: string;
  items: SummaryItem[];
  className?: string;
}
