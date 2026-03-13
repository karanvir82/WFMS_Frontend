export interface NumberFilterValue {
  operator: string;
  value?: number;
  valueTo?: number;
}

export interface DateFilterValue {
  date: string; // ISO date format: YYYY-MM-DD
}

export type ColumnFilterValue =
  | (string | number)[]
  | NumberFilterValue
  | DateFilterValue
  | undefined;
