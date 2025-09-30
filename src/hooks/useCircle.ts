import { useQuery } from "@tanstack/react-query";
import { CircleResponse } from "@/types/circle";
import { getCircle } from "@/lib/api/po/circleApi";

export function useCircle() {
  return useQuery<CircleResponse, Error>({
    queryKey: ["circles"],
    queryFn: getCircle,
  });
}
