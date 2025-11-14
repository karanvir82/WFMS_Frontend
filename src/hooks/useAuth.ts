"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getToken, getUserInfo } from "@/lib/utils/cookies";

export default function useAuth({ redirectTo = "/" } = {}) {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<any | null>(null);
  const router = useRouter();

  useEffect(() => {
    const token = getToken();
    const u = getUserInfo();
    const auth = Boolean(token);
    setIsAuthenticated(auth);
    setUser(u);
    setIsLoading(false);

    if (!auth && redirectTo) {
      router.push(redirectTo);
    }
  }, [redirectTo, router]);

  return { isLoading, isAuthenticated, user };
}