"use client";

import { poTabelHref, poTabelLabel } from "@/utils/breadCrumbsConstant";

import Header from "../ComponentPO/Header";
import PoTable from "../ComponentPO/PoTableHeader";
import { usePermissions, PermissionAction } from "@/hooks/usePermissions";
import {
  approve,
  PO,
  create,
  Delete,
  edit,
  full_access,
  view,
} from "@/utils/routerConstant ";

export default function POTable() {
  const { hasPermission } = usePermissions();

  const canView = hasPermission(PO, view);
  const canCreate = hasPermission(PO, create);
  const canEdit = hasPermission(PO, edit);
  const canDelete = hasPermission(PO, Delete);
  const canApprove = hasPermission(PO, approve);
  const hasFullAccess = hasPermission(PO, full_access);

  return (
    <>
      <div className="container bg-white dark:bg-gray-900 pb-1.5">
        <Header
          title={poTabelLabel}
          showButton={canCreate || hasFullAccess}
          buttonLabel="Add PO"
          buttonLink="/admin/po/PoForm"
          breadcrumbHref={poTabelHref}
        />
      
        <PoTable />
      </div>
    </>
  );
}
