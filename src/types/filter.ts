export interface FilterProps {
  onFilterChange: (filters: {
    date_filter?: string;
    from_date?: string;
    to_date?: string;
    keyword?: string;
  }) => void;

  showKeyword?: boolean;
  showAddFilter?: boolean;
}
