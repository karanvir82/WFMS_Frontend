import { TypeResponse } from "@/types/type";
import httpClient from "./httpClient";

export async function getType(): Promise<TypeResponse> {
  const response = await httpClient.get<TypeResponse>("/type/all");
  return response.data;
}
export async function createType(name: string): Promise<TypeResponse> {
  const response = await httpClient.post<TypeResponse>("/type/create", {
    name,
  });
  return response.data;
}
