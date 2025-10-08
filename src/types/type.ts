import { Activity } from "@/types/activity";

export interface Type {
  id: number;
  name: string;
  activities?: Activity[]; // optional array of related activities
}

export interface TypeResponse {
  code: number;
  message: string;
  success: boolean;
  data: Type;
}
