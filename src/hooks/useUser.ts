// In your React Query hook file
import { useQuery } from "@tanstack/react-query";
import { getUsers } from "@/lib/api/user/userApi";
import { UserResponse } from "@/types/user";

export function useUser(
  page: number = 1,
  pageSize: number = 10,
  isActive: number = 1
) {
  return useQuery<UserResponse, Error>({
    queryKey: ["users", page, pageSize, isActive],
    queryFn: () => getUsers(page, pageSize, isActive),
  });
}
