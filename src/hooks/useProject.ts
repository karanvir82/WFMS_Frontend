import { useQuery } from "@tanstack/react-query";
import { getProject } from "@/lib/api/project/projectApi";
import { ProjectResponse } from "@/types/project";

export function useProject() {
  return useQuery<ProjectResponse, Error>({
    queryKey: ["projects"],
    queryFn: getProject,
  });
}
