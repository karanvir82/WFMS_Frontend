export interface NumberFilterValue {
  operator: string;
  value?: number;
  valueTo?: number;
}

export type ColumnFilterValue =
  | (string | number)[]
  | NumberFilterValue
  | undefined;
