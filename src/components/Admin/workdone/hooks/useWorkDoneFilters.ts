import { useMemo, useState } from "react";
import { ColumnFilterValue, NumberFilterValue } from "@/types/filters";
import { useCircle } from "@/hooks/useCircle";
import { useSite } from "@/hooks/useSite";
import { useProject } from "@/hooks/useProject";
import { usePurchaseOrders } from "@/hooks/usePO";
import { useReportedTo } from "@/hooks/useUser";
import {
  NUMBER_FILTER_PARAM_MAP,
  serializeNumberFilterValue,
} from "../constants/workdone.constant";
import { NumberFilterParamKey } from "../types/workdone.types";

interface UseWorkDoneFiltersOptions {
  sessionStatus?: string;
}

export function useWorkDoneFilters({
  sessionStatus,
}: UseWorkDoneFiltersOptions) {
  const [columnFilters, setColumnFilters] = useState<
    Record<string, ColumnFilterValue>
  >({});
  const [siteFilterSearch, setSiteFilterSearch] = useState("");
  const [circleFilterSearch, setCircleFilterSearch] = useState("");
  const [projectFilterSearch, setProjectFilterSearch] = useState("");
  const [poFilterSearch, setPoFilterSearch] = useState("");
  const [reportedToFilterSearch, setReportedToFilterSearch] = useState("");

  const { data: circlesData } = useCircle({
    is_all: true,
    search: circleFilterSearch || undefined,
  });

  const { data: sitesData } = useSite({
    is_all: true,
    search: siteFilterSearch || undefined,
  });

  const { data: projectData } = useProject({
    is_all: true,
    search: projectFilterSearch || undefined,
  });

  const { data: poData } = usePurchaseOrders({
    is_all: true,
    enabled: true,
    search: poFilterSearch || undefined,
  });

  const { data: reportedData } = useReportedTo(
    sessionStatus === "authenticated",reportedToFilterSearch || undefined
  );

  const circles = circlesData?.data?.circles;
  const sites = sitesData?.data?.sites;
  const projects = projectData?.data?.projects;
  const purchaseOrders = poData?.data?.purchase_orders;

  const circleFilterOptions = useMemo(() => {
    return (
      circles?.map((circle: any) => ({
        label: String(circle.code),
        value: String(circle.id),
      })) || []
    );
  }, [circles]);

  const siteFilterOptions = useMemo(() => {
    return (
      sites?.map((site: any) => ({
        label: site.site_id,
        value: String(site.id),
      })) || []
    );
  }, [sites]);

  const projectFilterOptions = useMemo(() => {
    return (
      projects?.map((project: any) => ({
        label: project.name,
        value: String(project.id),
      })) || []
    );
  }, [projects]);

  const poFilterOptions = useMemo(() => {
    return (
      purchaseOrders?.map((po: any) => ({
        label: po.po_number,
        value: String(po.id),
      })) || []
    );
  }, [purchaseOrders]);

  const reportedToOptions = useMemo(() => {
    if (!reportedData?.data) return [];
    return reportedData.data.map((employee: any) => ({
      value: employee.id.toString(),
      label: `${employee.name}`,
    }));
  }, [reportedData]);

  const numberFilterParams = useMemo(() => {
    const params: Partial<Record<NumberFilterParamKey, string>> = {};

    (Object.keys(NUMBER_FILTER_PARAM_MAP) as Array<
      keyof typeof NUMBER_FILTER_PARAM_MAP
    >).forEach((columnKey) => {
      const filterKey = NUMBER_FILTER_PARAM_MAP[columnKey];
      const rawValue = columnFilters[columnKey];

      if (rawValue && !Array.isArray(rawValue)) {
        const serialized = serializeNumberFilterValue(
          rawValue as NumberFilterValue,
        );

        if (serialized) {
          params[filterKey] = serialized;
        }
      }
    });

    return params;
  }, [columnFilters]);

  const dateFilterParams = useMemo(() => {
    const params: Record<string, string | undefined> = {
      start_date: undefined,
      end_date: undefined,
    };

    const startDateFilter = columnFilters.start_date;
    if (
      startDateFilter &&
      !Array.isArray(startDateFilter) &&
      "date" in startDateFilter
    ) {
      params.start_date = startDateFilter.date;
    }

    const endDateFilter = columnFilters.end_date;
    if (
      endDateFilter &&
      !Array.isArray(endDateFilter) &&
      "date" in endDateFilter
    ) {
      params.end_date = endDateFilter.date;
    }

    return params;
  }, [columnFilters]);

  return {
    columnFilters,
    setColumnFilters,
    numberFilterParams,
    dateFilterParams,
    filterOptions: {
      circle: circleFilterOptions,
      site: siteFilterOptions,
      project: projectFilterOptions,
      po: poFilterOptions,
      reportedTo: reportedToOptions,
    },
    filterSearchHandlers: {
      circle: setCircleFilterSearch,
      site: setSiteFilterSearch,
      project: setProjectFilterSearch,
      po: setPoFilterSearch,
      reportedTo: setReportedToFilterSearch,
    },
  };
}
