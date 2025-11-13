"use client";
import { useEffect, useState } from "react"; 

export const useUserPermissions = () => {
  const [permissions, setPermissions] = useState<string[]>([]);

  useEffect(() => {
    const storedData = sessionStorage.getItem("USER_INFO");
    if (storedData) {
      const userInfo = JSON.parse(storedData);
      const perms = userInfo?.permissions?.map((p: any) => p.feature_name) || [];
      setPermissions(perms);
    }
  }, []);

  return permissions;
};
