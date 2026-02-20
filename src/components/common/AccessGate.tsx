"use client";

import React, { useMemo } from "react";

import { useAuthSession } from "@/hooks/useAuthSession";
import { usePermissions, type PermissionAction } from "@/hooks/usePermissions";
import {
  approve,
  create,
  Delete,
  edit,
  full_access,
  view,
} from "@/utils/routerConstant ";

export type AccessGateRenderParams = {
  permissions: Record<PermissionAction, boolean>;
  hasAnyPermission: boolean;
  sessionStatus: ReturnType<typeof useAuthSession>["status"];
  role: string;
  userInfo: ReturnType<typeof useAuthSession>["userInfo"];
};

interface AccessGateProps {
  featureName: string;
  actions?: PermissionAction[];
  children: (params: AccessGateRenderParams) => React.ReactNode;
  deniedContent?: React.ReactNode;
  loadingContent?: React.ReactNode;
  requireAnyPermission?: boolean;
}

const defaultActions: PermissionAction[] = [
  view,
  create,
  edit,
  Delete,
  approve,
  full_access,
];

const AccessGate: React.FC<AccessGateProps> = ({
  featureName,
  actions = defaultActions,
  children,
  deniedContent,
  loadingContent,
  requireAnyPermission = true,
}) => {
  const { userInfo, status: sessionStatus } = useAuthSession();
  const { hasPermission } = usePermissions();

  const permissions = useMemo(() => {
    return actions.reduce<Record<PermissionAction, boolean>>((acc, action) => {
      acc[action] = hasPermission(featureName, action);
      return acc;
    }, {} as Record<PermissionAction, boolean>);
  }, [actions, featureName, hasPermission]);

  const hasAnyPermission = useMemo(() => {
    return Object.values(permissions).some(Boolean);
  }, [permissions]);

  if (sessionStatus === "loading") {
    return (
      loadingContent || <div className="relative w-full h-full bg-white">Loading...</div>
    );
  }

  if (requireAnyPermission && !hasAnyPermission) {
    return deniedContent ? <>{deniedContent}</> : null;
  }

  const role = typeof userInfo?.role === "string" ? userInfo.role : "";

  return (
    <>
      {children({
        permissions,
        hasAnyPermission,
        sessionStatus,
        role,
        userInfo,
      })}
    </>
  );
};

export default AccessGate;
