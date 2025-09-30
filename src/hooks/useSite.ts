import { useQuery } from "@tanstack/react-query";

import { SiteResponse } from "@/types/site";
import { getSite } from "@/lib/api/Site/siteApi";

export function useSite() {
  return useQuery<SiteResponse, Error>({
    queryKey: ["clients"],
    queryFn: getSite,
  });
}
