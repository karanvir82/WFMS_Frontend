import httpClient from "../httpClient";
import { CircleResponse } from "@/types/circle";

export async function getCircle(): Promise<CircleResponse> {
  const response = await httpClient.get<CircleResponse>("/circle/all");
  return response.data;
}
