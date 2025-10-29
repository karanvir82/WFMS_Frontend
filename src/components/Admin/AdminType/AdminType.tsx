"use client";
import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useClient } from "@/hooks/useClient";
import { useProjectsByClient } from "@/hooks/useProject";
import { useCirclesByProject } from "@/hooks/useCircle";
import { useSitesByProject } from "@/hooks/useSite";
import { useTypesByPO } from "@/hooks/useType";
import { useActivitiesByPoType } from "@/hooks/useActivity";
import { usePurchaseOrdersByProjectId } from "@/hooks/usePO";
import { useEmployeesByCircle } from "@/hooks/useUser";
import { useRouter } from "next/navigation";

interface ActivityObject {
  id: number;
  name: string;
}

interface TaskCard {
  id: string;
  employeeName: string;
  employeeCode: string;
  employeeId: number;
  types: {
    typeId: number;
    typeName: string;
    activities: ActivityObject[];
  }[];
  sites: string[];
  isSelected: boolean;
}
interface SiteActivityMap {
  [key: string]: string[];
}

interface Client {
  id: number;
  company_name: string;
  display_name: string;
  gst_number: string;
  state: string;
  address: string;
  alternate_address: string | null;
  is_active: number;
}

interface Type {
  id: number;
  name: string;
  created_by?: {
    id: number;
    name: string;
  };
  created_at?: string;
}

interface Activity {
  id: number;
  name: string;
  is_active?: number;
  created_by?: {
    id: number;
    name: string;
  };
  created_at?: string;
}

interface Site {
  id: number;
  site_id: string;
  name: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  circle?: {
    id: number;
    code: string;
    name: string;
  };
  project?: {
    id: number;
    name: string;
  } | null;
  created_at?: string;
}

interface Employee {
  id: number;
  code: string;
  name: string;
  email: string;
}

interface PurchaseOrder {
  id: number;
  po_number: string;
  po_date?: string;
  client_id?: number;
  project_id?: number;
  quantity?: number;
  valid_from?: string;
  valid_to?: string;
  location?: string;
  created_at?: string;
  updated_at?: string;
}

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://31.97.62.78:8000/";

const TypeActivityCreation: React.FC = () => {
  const { data: session, status: sessionStatus } = useSession();

  // Original states
  const [activityItems, setActivityItems] = useState<string[]>([]);
  const [activityItemsTwo] = useState<string[]>([
    "Vend 1",
    "Vend 2",
    "Vend 3",
    "Vend 4",
    "Vend 5",
    "Vend 6",
    "Vend 7",
    "Vend 8",
    "Vend 9",
  ]);

  const [currentActivityList, setCurrentActivityList] =
    useState<string[]>(activityItems);
  const [selectedCriteria, setSelectedCriteria] = useState<string>("Employee");
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [taskCards, setTaskCards] = useState<TaskCard[]>([]);
  const [siteActivityMap, setSiteActivityMap] = useState<SiteActivityMap>({});
  const [selectedTypeId, setSelectedTypeId] = useState<number | null>(null);

  // Dropdown states
  const [activityDropdownOpen, setActivityDropdownOpen] =
    useState<boolean>(false);
  const [siteDropdownOpen, setSiteDropdownOpen] = useState<boolean>(false);
  const [typeActivityDropdownOpen, setTypeActivityDropdownOpen] =
    useState<boolean>(false);

  // Search inputs
  const [activitySearch, setActivitySearch] = useState<string>("");
  const [siteSearch, setSiteSearch] = useState<string>("");
  const [typeActivitySearch, setTypeActivitySearch] = useState<string>("");

  // New item inputs
  const [activityNewInput, setActivityNewInput] = useState<string>("");
  const [siteNewInput, setSiteNewInput] = useState<string>("");

  // Show new input wrappers
  const [showActivityNewWrapper, setShowActivityNewWrapper] =
    useState<boolean>(false);
  const [showSiteNewWrapper, setShowSiteNewWrapper] = useState<boolean>(false);

  // Suggestion states
  const [activitySuggestion, setActivitySuggestion] = useState<string>("");
  const [siteSuggestion, setSiteSuggestion] = useState<string>("");

  // Form states
  const [selectedClient, setSelectedClient] = useState<string>("");
  const [selectedProject, setSelectedProject] = useState<string>("");
  const [selectedPO, setSelectedPO] = useState<string>("");
  const [selectedCircle, setSelectedCircle] = useState<string>("");
  const [selectedTypeActivity, setSelectedTypeActivity] = useState<string>("");
  const [selectedTypes, setSelectedTypes] = useState<number[]>([]);

  // New states for Type/Activity dropdown
  const [expandedTypeId, setExpandedTypeId] = useState<number | null>(null);
  const [selectedActivities, setSelectedActivities] = useState<{
    [typeId: number]: number[];
  }>({});

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const [apiError, setApiError] = useState<string | null>(null);

  // API Helper Functions
  const getAuthHeaders = () => {
    const token = session?.accessToken;
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  const apiCall = async (endpoint: string, options: RequestInit = {}) => {
    try {
      const token = session?.accessToken;
      if (!token) throw new Error("No access token available");

      const headers = { ...getAuthHeaders(), ...options.headers };
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "API request failed");
      }

      return data;
    } catch (error) {
      console.error("API Error:", error);
      throw error;
    }
  };

  // Fetch functions

  const { data: clientData, isLoading: isLoadingClients } = useClient(
    sessionStatus === "authenticated"
  );
  const clients: Client[] = clientData?.data?.clients || [];

  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(
    null
  );

  // Track loading progress
  const [loadedTypes, setLoadedTypes] = useState<number[]>([]);
  const [isLoadingAllActivities, setIsLoadingAllActivities] = useState(false);
  // Store activities by type
  const [activitiesByType, setActivitiesByType] = useState<{
    [typeId: number]: Activity[];
  }>({});
  const [selectedCircleId, setSelectedCircleId] = useState<number | null>(null);
  const router = useRouter();

  const { data: projectResponse, isLoading: isLoadingProjects } =
    useProjectsByClient(selectedClientId ?? undefined);

  const projects = projectResponse?.data?.projects ?? [];

  const { data: circleResponse, isLoading: isLoadingCircles } =
    useCirclesByProject(selectedProjectId ?? undefined);

  const circles = circleResponse?.data?.circles ?? [];

  const {
    data: employeesResponse,
    isLoading: isLoadingEmployees,
    error: employeeError,
  } = useEmployeesByCircle(selectedCircle ?? undefined, !!selectedCircle);

  const employees = employeesResponse?.data?.employees ?? [];

  const [selectedPOId, setSelectedPOId] = useState<number | null>(null);
  const { data: typeResponse, isLoading: isLoadingTypes } = useTypesByPO(
    selectedPOId ?? undefined
  );

  const types = typeResponse?.data?.types ?? [];

  const { data: activityResponse, isLoading: isLoadingActivities } =
    useActivitiesByPoType(
      selectedPOId ?? undefined,
      expandedTypeId ?? undefined,
      !!selectedPOId && !!expandedTypeId
    );

  const activities = activityResponse?.data?.activities ?? [];

  const { data: siteResponse } = useSitesByProject(
    selectedProjectId || undefined
  );

  const sites = siteResponse?.data?.sites || [];

  const {
    data: poData,
    isLoading: isLoadingPOs,
    error: poError,
  } = usePurchaseOrdersByProjectId(selectedProjectId || undefined);
  const purchaseOrders = poData?.data || [];

  // Handle form changes
  const handleClientChange = (clientName: string) => {
    setSelectedClient(clientName);
    setSelectedProject("");
    setSelectedPO("");
    setSelectedCircle("");
    setTaskCards([]);

    // setActivities([]);
    setSelectedClientId(null);
    const client = clients.find((c) => c.company_name === clientName);
    if (client) {
      setSelectedClientId(client.id);
    }
  };

  const handleProjectChange = (projectName: string) => {
    setSelectedProject(projectName);
    setSelectedPO("");

    // setActivities([]);
    setSelectedProjectId(null);
    setTaskCards([]);

    const project = projects.find((p) => p.name === projectName);
    if (project) {
      setSelectedProjectId(project.id);
    }
  };

  const handlePOChange = (poNumber: string, poId: number) => {
    setSelectedPO(poNumber);
    setSelectedPOId(poId);

    // Clear types when PO changes
    setSelectedTypes([]);
    setSelectedActivities({});
    setExpandedTypeId(null);
    setTaskCards([]);
  };

  // Auto-select all types when PO loads and types are available
  // Auto-select all types when PO loads and types are available
  useEffect(() => {
    if (selectedPOId && types.length > 0) {
      console.log("Auto-selecting all types:", types.length);

      // Select all type IDs
      const allTypeIds = types.map((type) => type.id);
      setSelectedTypes(allTypeIds);

      // Initialize selected activities with empty arrays for each type
      const initialActivities: { [typeId: number]: number[] } = {};
      types.forEach((type) => {
        initialActivities[type.id] = [];
      });
      setSelectedActivities(initialActivities);

      console.log("Selected types:", allTypeIds);

      // Trigger activity loading for all types
      setTimeout(() => {
        loadActivitiesForAllTypes();
      }, 500);
    }
  }, [selectedPOId, types]); // Trigger when PO is selected and types are loaded

  // Auto-select all activities when they are loaded for any selected type
  // Auto-expand first type to trigger activity loading
  useEffect(() => {
    if (selectedTypes.length > 0 && !expandedTypeId) {
      const firstTypeId = selectedTypes[0];
      setExpandedTypeId(firstTypeId);
      setSelectedTypeId(firstTypeId);
    }
  }, [selectedTypes]);
  const handleCircleChange = (circleCode: string) => {
    setSelectedCircle(circleCode);
    setTaskCards([]);
  };

  // Type/Activity dropdown functions
  const toggleTypeActivityDropdown = () => {
    if (!selectedProject) return; // Prevent opening if no project is selected
    setTypeActivityDropdownOpen(!typeActivityDropdownOpen);
    setActivityDropdownOpen(false);
    setSiteDropdownOpen(false);
  };
  const [submenuPosition, setSubmenuPosition] = useState<{
    top: number;
    left: number;
  }>({ top: 0, left: 0 });

  const toggleTypeExpansion = (
    typeId: number,
    e: React.MouseEvent,
    isHover: boolean = false
  ) => {
    // if already open and it's a click → toggle close
    if (expandedTypeId === typeId && !isHover) {
      setExpandedTypeId(null);
      return;
    }

    setExpandedTypeId(typeId);

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    const menuWidth = 300;
    const menuHeight = 400;

    const openToRight = windowWidth - rect.right > menuWidth;
    const fitsBelow = windowHeight - rect.top > menuHeight;

    setSubmenuPosition({
      top: fitsBelow ? rect.top : Math.max(10, windowHeight - menuHeight - 10),
      left: openToRight ? rect.right - 30 : rect.left - menuWidth + 30,
    });

    // Set the selected type ID - this will trigger the useActivitiesByPOType hook
    setSelectedTypeId(typeId);
  };
  const handleActivitySelection = (typeId: number, activityId: number) => {
    setSelectedActivities((prev) => {
      const typeActivities = prev[typeId] || [];
      const isSelected = typeActivities.includes(activityId);

      if (isSelected) {
        return {
          ...prev,
          [typeId]: typeActivities.filter((id) => id !== activityId),
        };
      } else {
        return {
          ...prev,
          [typeId]: [...typeActivities, activityId],
        };
      }
    });
  };

  // const addTypeWithActivities = () => {
  //   if (!expandedTypeId || !selectedActivities[expandedTypeId]?.length) {
  //     alert("Please select a type and at least one activity");
  //     return;
  //   }

  //   const type = types.find((t) => t.id === expandedTypeId);
  //   const selectedActivityIds = selectedActivities[expandedTypeId];

  //   // Store activity IDs instead of names
  //   const selectedActivityObjects = activities
  //     .filter((a) => selectedActivityIds.includes(a.id))
  //     .map((a) => ({ id: a.id, name: a.name }));

  //   if (type) {
  //     const newCard: TaskCard = {
  //       id: `card-${type.id}-${Date.now()}`,
  //       type: type.name,
  //       typeId: type.id, // Store type ID as well
  //       activities: selectedActivityObjects, // Store objects with id and name
  //       sites: [],
  //       employees: [],
  //       isSelected: true,
  //     };

  //     setTaskCards((prev) =>
  //       prev.map((card) => ({ ...card, isSelected: false }))
  //     );
  //     setTaskCards((prev) => [...prev, newCard]);
  //     setSelectedType(type.name);
  //     setTypeActivityDropdownOpen(false);
  //     setExpandedTypeId(null);

  //     setSelectedActivities((prev) => ({
  //       ...prev,
  //       [expandedTypeId]: [],
  //     }));
  //   }
  // };

  // Employee/Vendor functions
  // const addEmployeeToCard = (employeeName: string) => {
  //   if (!selectedType) {
  //     alert("⚠ Please select a task card first.");
  //     return;
  //   }

  //   const selectedCard = taskCards.find((card) => card.isSelected);
  //   if (!selectedCard) return;

  //   if (selectedCard.employees.includes(employeeName)) {
  //     alert(`⚠ Employee "${employeeName}" is already added to this card.`);
  //     return;
  //   }

  //   setTaskCards((prev) =>
  //     prev.map((card) =>
  //       card.id === selectedCard.id
  //         ? { ...card, employees: [...card.employees, employeeName] }
  //         : card
  //     )
  //   );

  //   setActivityDropdownOpen(false);
  // };

  // STEP 3: Add site to selected task card
  const addSiteToSelectedCard = (siteName: string) => {
    const selectedCard = taskCards.find((card) => card.isSelected);
    if (!selectedCard) {
      alert("⚠ Please select a task card first.");
      return;
    }

    if (selectedCard.sites.includes(siteName)) {
      alert(`⚠ Site "${siteName}" is already added to this card.`);
      return;
    }

    setTaskCards((prev) =>
      prev.map((card) =>
        card.id === selectedCard.id
          ? { ...card, sites: [...card.sites, siteName] }
          : card
      )
    );

    setSiteDropdownOpen(false);
    setSiteSearch(""); // Clear search after selection
  };

  // Dropdown functions
  const toggleDropdown = (section: "activity" | "site") => {
    if (section === "activity") {
      setActivityDropdownOpen(!activityDropdownOpen);
      setSiteDropdownOpen(false);
      setTypeActivityDropdownOpen(false);
    } else {
      setSiteDropdownOpen(!siteDropdownOpen);
      setActivityDropdownOpen(false);
      setTypeActivityDropdownOpen(false);
    }

    setShowActivityNewWrapper(false);
    setShowSiteNewWrapper(false);
    setActivitySuggestion("");
    setSiteSuggestion("");
  };

  // Filter and suggestion functions
  const filterList = (section: "activity" | "site", value: string) => {
    if (section === "activity" && selectedCriteria === "Employee") {
      // For employees, we filter in the render method above
      setActivitySearch(value);
    } else {
      // Original logic for vendors and sites
      const items =
        section === "activity"
          ? currentActivityList
          : sites.map((s) => `${s.site_id} - ${s.name}`);

      if (section === "activity") {
        setActivitySearch(value);
      } else {
        setSiteSearch(value);
      }

      const matchesPrefix = items.some((item) =>
        item.toLowerCase().startsWith(value.toLowerCase())
      );

      if (!matchesPrefix && value.trim()) {
        if (section === "activity") {
          setActivitySuggestion(value);
          setShowActivityNewWrapper(false);
        } else {
          setSiteSuggestion(value);
          setShowSiteNewWrapper(false);
        }
      } else {
        if (section === "activity") {
          setActivitySuggestion("");
          setShowActivityNewWrapper(false);
        } else {
          setSiteSuggestion("");
          setShowSiteNewWrapper(false);
        }
      }
    }
  };

  const handleYes = (section: "activity" | "site", value: string) => {
    if (section === "activity") {
      setActivitySuggestion("");
      setShowActivityNewWrapper(true);
      setActivityNewInput(value);
    } else {
      setSiteSuggestion("");
      setShowSiteNewWrapper(true);
      setSiteNewInput(value);
    }
  };

  const cancelAddSuggestion = (section: "activity" | "site") => {
    if (section === "activity") {
      setActivitySuggestion("");
      setShowActivityNewWrapper(false);
    } else {
      setSiteSuggestion("");
      setShowSiteNewWrapper(false);
    }
  };

  const addNewItem = (section: "activity" | "site") => {
    const value =
      section === "activity" ? activityNewInput.trim() : siteNewInput.trim();
    if (!value) return;

    if (section === "activity") {
      if (!currentActivityList.includes(value)) {
        setCurrentActivityList([...currentActivityList, value]);
      }
      // createTaskCardForEmployee(value);
      setActivityNewInput("");
      setShowActivityNewWrapper(false);
    } else {
      setSiteNewInput("");
      setShowSiteNewWrapper(false);
    }
  };

  // Original component functions
  useEffect(() => {
    if (selectedCriteria === "Vendor") {
      setCurrentActivityList(activityItemsTwo);
    } else {
      setCurrentActivityList(activityItems);
    }
  }, [selectedCriteria, activityItems, activityItemsTwo]);

  const handleCriteriaChange = (criteria: string) => {
    setSelectedCriteria(criteria);
  };

  const toggleCardSelection = (cardId: string) => {
    setTaskCards((prev) =>
      prev.map((card) => ({
        ...card,
        isSelected: card.id === cardId ? !card.isSelected : false,
      }))
    );
  };
  const removeCard = (cardId: string) => {
    setTaskCards((prev) => prev.filter((card) => card.id !== cardId));
    // Remove the reference to selectedType since it no longer exists
  };

  const removeSiteFromCard = (cardId: string, siteToRemove: string) => {
    setTaskCards((prev) =>
      prev.map((card) =>
        card.id === cardId
          ? {
              ...card,
              sites: card.sites.filter((site) => site !== siteToRemove),
            }
          : card
      )
    );
  };

  // const removeEmployeeFromCard = (cardId: string, employeeToRemove: string) => {
  //   setTaskCards((prev) =>
  //     prev.map((card) =>
  //       card.id === cardId
  //         ? {
  //             ...card,
  //             employees: card.employees.filter(
  //               (emp) => emp !== employeeToRemove
  //             ),
  //           }
  //         : card
  //     )
  //   );
  // };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      setApiError(null);

      if (!selectedClient || !selectedProject || !selectedCircle) {
        setApiError("Please select Client, Project, and Circle");
        return;
      }

      if (taskCards.length === 0) {
        setApiError("Please create at least one task card");
        return;
      }

      const selectedClientObj = clients.find(
        (c) => c.company_name === selectedClient
      );
      const selectedProjectObj = projects.find(
        (p) => p.name === selectedProject
      );
      const selectedCircleObj = circles.find((c) => c.code === selectedCircle);
      const selectedPOObj = purchaseOrders.find(
        (po) => po.po_number === selectedPO
      );

      if (!selectedClientObj || !selectedProjectObj || !selectedCircleObj) {
        setApiError("Invalid Client, Project, or Circle selection");
        return;
      }

      const employeePayload = taskCards.map((card) => {
        const siteIds = card.sites.map((siteName) => {
          const siteObj = sites.find(
            (s) => `${s.site_id} - ${s.name}` === siteName
          );
          if (!siteObj) {
            throw new Error(`Site ${siteName} not found`);
          }
          return { id: siteObj.id };
        });

        // Create type payload from the new structure
        const typePayload = card.types.map((type) => ({
          id: type.typeId,
          activity: type.activities.map((activity) => ({ id: activity.id })),
        }));

        return {
          id: card.employeeId, // Use the stored employeeId
          site: siteIds,
          type: typePayload,
        };
      });

      const payload = {
        po_id: selectedPOObj?.id || null,
        client_id: selectedClientObj.id,
        project_id: selectedProjectObj.id,
        circle_id: selectedCircleObj.id,
        employee: employeePayload,
      };

      console.log("Submitting payload:", payload);

      const response = await apiCall("/work/assign", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (response.success) {
        setTimeout(() => {
          alert(response.message || "Work assignment created successfully!");
        }, 2000);

        setSelectedClient("");
        setSelectedProject("");
        setSelectedPO("");
        setSelectedCircle("");
        setSelectedTypeActivity("");
        setTaskCards([]);
        setSiteActivityMap({});
        setSelectedActivities({});
        router.push("/admin/assigntask");
      } else {
        throw new Error(response.message || "Failed to create work assignment");
      }
    } catch (error) {
      setApiError(
        "Error creating work assignment: " +
          (error instanceof Error ? error.message : "Unknown error")
      );
      console.error("Submit error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // STEP 2: Create task card when employee is selected
  // STEP 2: Create task card when employee is selected
  const createTaskCardForEmployee = (employee: Employee) => {
    if (selectedTypes.length === 0) {
      alert("⚠ Please select at least one type first.");
      return;
    }

    // Check if employee already has a task card
    const existingCard = taskCards.find(
      (card) => card.employeeId === employee.id
    );
    if (existingCard) {
      alert(`⚠ Task card for employee "${employee.name}" already exists.`);
      return;
    }

    // Create types with activities for this employee
    const employeeTypes = selectedTypes.map((typeId) => {
      const type = types.find((t) => t.id === typeId);
      const activityIds = selectedActivities[typeId] || [];

      // Get activities specific to this type from activitiesByType
      const typeSpecificActivities = activitiesByType[typeId] || [];
      const typeActivities = typeSpecificActivities
        .filter((activity) => activityIds.includes(activity.id))
        .map((activity) => ({
          id: activity.id,
          name: activity.name,
        }));

      return {
        typeId: typeId,
        typeName: type?.name || "Unknown Type",
        activities: typeActivities,
      };
    });

    const newCard: TaskCard = {
      id: `card-${employee.id}-${Date.now()}`,
      employeeName: employee.name,
      employeeCode: employee.code,
      employeeId: employee.id,
      types: employeeTypes,
      sites: [],
      isSelected: true,
    };

    setTaskCards((prev) =>
      prev.map((card) => ({ ...card, isSelected: false }))
    );
    setTaskCards((prev) => [...prev, newCard]);

    setActivityDropdownOpen(false);
    setActivitySearch("");
  };

  // Get filtered functions
  const getFilteredCircles = () => {
    console.log("Filtered circles:", circles);
    return circles;
  };

  const getFilteredSites = () => {
    const filtered = sites.filter(
      (site) =>
        !siteSearch ||
        site.site_id.toLowerCase().includes(siteSearch.toLowerCase()) ||
        site.name.toLowerCase().includes(siteSearch.toLowerCase())
    );
    console.log("Filtered sites:", filtered);
    return filtered;
  };

  const removeActivity = (
    cardId: string,
    typeName: string,
    activityName: string
  ) => {
    setTaskCards((prev) =>
      prev.map((card) => {
        if (card.id === cardId) {
          // Find the type in the card
          const updatedTypes = card.types.map((type) => {
            if (type.typeName === typeName) {
              // Filter out the activity to remove
              const updatedActivities = type.activities.filter(
                (activity) => activity.name !== activityName
              );

              // Return the type with updated activities
              return {
                ...type,
                activities: updatedActivities,
              };
            }
            return type;
          });

          // Filter out types that have no activities left (optional)
          const filteredTypes = updatedTypes.filter(
            (type) => type.activities.length > 0
          );

          return {
            ...card,
            types: filteredTypes,
          };
        }
        return card;
      })
    );
  };

  const getFilteredItems = (section: "activity" | "site") => {
    const filtered =
      section === "activity"
        ? currentActivityList.filter(
            (item) =>
              !activitySearch ||
              item.toLowerCase().includes(activitySearch.toLowerCase())
          )
        : getFilteredSites().map((s) => `${s.site_id} - ${s.name}`);
    console.log(`Filtered ${section}:`, filtered);
    return filtered;
  };
  // Auto-select all activities when they are loaded for any selected type
  // Auto-select all activities when they are loaded for any selected type
  // Store activities when they load for each type with progress tracking
  useEffect(() => {
    if (expandedTypeId && activities.length > 0) {
      console.log(
        `Storing activities for type ${expandedTypeId}:`,
        activities.length,
        "activities"
      );

      // Store activities for this specific type
      setActivitiesByType((prev) => ({
        ...prev,
        [expandedTypeId]: activities,
      }));

      // Auto-select all activities for this specific type
      const allActivityIds = activities.map((activity) => activity.id);

      setSelectedActivities((prev) => ({
        ...prev,
        [expandedTypeId]: allActivityIds,
      }));

      // Mark this type as loaded and move to next type in queue
      if (!loadedTypes.includes(expandedTypeId)) {
        const newLoadedTypes = [...loadedTypes, expandedTypeId];
        setLoadedTypes(newLoadedTypes);

        console.log(
          `✅ Type ${expandedTypeId} loaded. Progress: ${newLoadedTypes.length}/${selectedTypes.length}`
        );

        // Find next unloaded type
        const nextUnloadedType = selectedTypes.find(
          (typeId) =>
            !newLoadedTypes.includes(typeId) && typeId !== expandedTypeId
        );

        if (nextUnloadedType) {
          console.log(`🔄 Moving to next type: ${nextUnloadedType}`);
          setTimeout(() => {
            setExpandedTypeId(nextUnloadedType);
            setSelectedTypeId(nextUnloadedType);
          }, 300);
        } else {
          // All types loaded
          console.log("🎉 All types loaded successfully!");
          setExpandedTypeId(null);
          setIsLoadingAllActivities(false);
        }
      }
    }
  }, [activities, expandedTypeId, selectedTypes, loadedTypes]);

  // Function to trigger activity loading for all types
  // Function to trigger activity loading for all types
  const loadActivitiesForAllTypes = () => {
    if (selectedTypes.length === 0) return;

    console.log("🔄 Starting to load activities for all types:", selectedTypes);

    setIsLoadingAllActivities(true);
    setLoadedTypes([]);
    setActivitiesByType({});

    // Start with the first type
    if (selectedTypes.length > 0) {
      const firstTypeId = selectedTypes[0];
      setTimeout(() => {
        setExpandedTypeId(firstTypeId);
        setSelectedTypeId(firstTypeId);
        console.log(`📥 Loading first type: ${firstTypeId}`);
      }, 100);
    }
  };
  const getFilteredTypes = () => {
    const filtered = types.filter(
      (type) =>
        !typeActivitySearch ||
        type.name.toLowerCase().includes(typeActivitySearch.toLowerCase())
    );
    console.log("Filtered types:", filtered);
    return filtered;
  };

  if (sessionStatus === "loading") {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (sessionStatus === "unauthenticated") {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <p className="text-gray-600">Please log in to access this page.</p>
      </div>
    );
  }
  // Track selected types

  // const handleTypeSelection = (typeId: number) => {
  //   setSelectedTypes(
  //     (prev) =>
  //       prev.includes(typeId)
  //         ? prev.filter((id) => id !== typeId) // uncheck
  //         : [...prev, typeId] // check
  //   );
  // };
  const handleTypeSelection = (
    typeId: number,
    e?: React.ChangeEvent<HTMLInputElement>
  ) => {
    e?.stopPropagation();

    setSelectedTypes((prev) => {
      if (prev.includes(typeId)) {
        // 🔹 Uncheck → remove type & clear its activities
        setSelectedActivities((prevActs) => {
          const updated = { ...prevActs };
          delete updated[typeId];
          return updated;
        });

        // ❌ Don't collapse menu on uncheck
        return prev.filter((id) => id !== typeId);
      } else {
        // 🔹 Check → add type & select ALL activities
        setSelectedActivities((prevActs) => ({
          ...prevActs,
          [typeId]: activities.map((a) => a.id),
        }));

        // ✅ Open activity menu on select
        setExpandedTypeId(typeId);

        return [...prev, typeId];
      }
    });
  };
  const [isTaskDropdownOpen, setIsTaskDropdownOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState("Assign Task");
  const [isClientDropdownOpen, setIsClientDropdownOpen] = useState(false);
  const [isProjectDropdownOpen, setIsProjectDropdownOpen] = useState(false);
  const [isPODropdownOpen, setIsPODropdownOpen] = useState(false);
  const [isCircleDropdownOpen, setIsCircleDropdownOpen] = useState(false);

  return (
    <>
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
      />

      <div className="container mx-auto bg-white dark:bg-gray-900 min-h-screen">
        <div className="flex justify-between items-center mb-1 mt-[-6px]">
          {/* Dropdown */}
          <div className="flex items-center space-x-2">
            <div className="relative task-dropdown">
              <button
                onClick={() => setIsTaskDropdownOpen(!isTaskDropdownOpen)}
                className="flex items-center space-x-2 text-xl font-medium text-black dark:text-gray-100 hover:text-gray-700 dark:hover:text-gray-300"
              >
                <span>{selectedTask}</span>
                <svg
                  className={`w-4 h-4 text-gray-600 transform transition-transform ${
                    isTaskDropdownOpen ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {isTaskDropdownOpen && (
                <div className="absolute left-0 mt-[4px] w-30 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-[#e3e3e3] dark:border-[#e5e5e5] z-50">
                  <div className="py-1">
                    {["Assign Task", "Attendance", "Tasks"].map((option) => (
                      <button
                        key={option}
                        onClick={() => {
                          setSelectedTask(option);
                          setIsTaskDropdownOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${
                          selectedTask === option
                            ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                            : "text-gray-700 dark:text-gray-300"
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-1">
            <button className="pl-2 pr-1.5 py-0.5 border border-[#E5E5E5] dark:border-[#E5E5E5] rounded-[3px] text-[#5C5C5C] dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center text-xs gap-1">
              <span>Add Filter</span>
              <span className=" bg-[#fafafa] text-[#5C5C5C] dark:bg-gray-600 text-[10px] w-3 h-3 flex items-center justify-center rounded-sm">
                +
              </span>
            </button>

            <button className="px-2 py-0.5 gap-1 bg-[#F7AC25] hover:bg-[#E8993F] border border-[#F7AC25] text-white font-medium rounded-[3px] flex items-center text-xs">
              <span>New</span>
              <span className="bg-white text-[8px] text-[#F7AC25] w-2.5 h-2.5 flex items-center justify-center rounded">
                +
              </span>
            </button>

            <button className="px-1.5 py-1 flex items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </button>
          </div>
        </div>

        {apiError && (
          <div
            style={{
              width: "1424px",
              padding: "10px",
              marginTop: "10px",
              backgroundColor: "#fee2e2",
              border: "1px solid #fecaca",
              borderRadius: "6px",
              color: "#dc2626",
              fontSize: "14px",
            }}
          >
            {apiError}
          </div>
        )}

        <div className="w-full max-w-full h-auto min-h-screen   ">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 mt-2  ">
            {/* Client Dropdown */}
            <div className="flex flex-col font-normal text-sm sm:text-[14px] w-full text-black relative">
              <label>Client Name</label>
              <div className="relative">
                <button
                  type="button"
                  disabled={isLoadingClients}
                  onClick={() => setIsClientDropdownOpen(!isClientDropdownOpen)}
                  className={`flex items-center justify-between w-full min-h-[34px] sm:min-h-[38px] border border-[#e3e3e3] rounded px-2 text-[13px] font-normal 
        ${selectedClient ? "text-black" : "text-[#b1b1b1]"}
        ${isLoadingClients ? "cursor-not-allowed" : "cursor-pointer"}
      `}
                >
                  <span>
                    {isLoadingClients
                      ? "Loading..."
                      : selectedClient || "Select Client"}
                  </span>
                  <svg
                    className={`w-3 h-3 text-[#B1B1B1] transform transition-transform ${
                      isClientDropdownOpen ? "rotate-180" : ""
                    }`}
                    viewBox="0 0 10 6"
                    fill="currentColor"
                  >
                    <polygon points="0,0 10,0 5,6" />
                  </svg>
                </button>

                {isClientDropdownOpen && !isLoadingClients && (
                  <div className="absolute left-0 mt-[4px] w-full bg-white rounded-md shadow-lg border border-[#e3e3e3] z-50">
                    <div className="py-1 max-h-56 overflow-y-auto">
                      {clients.map((client) => (
                        <button
                          key={client.id}
                          onClick={() => {
                            handleClientChange(client.company_name);
                            setIsClientDropdownOpen(false);
                          }}
                          className={`w-full text-left px-4 py-1 text-sm hover:bg-gray-100 ${
                            selectedClient === client.company_name
                              ? "bg-blue-50 text-blue-700"
                              : "text-gray-700"
                          }`}
                        >
                          {client.company_name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Project Dropdown */}
            <div className="flex flex-col font-normal text-sm sm:text-[14px] w-full text-black relative">
              <label>Project</label>
              <div className="relative">
                <button
                  type="button"
                  disabled={isLoadingProjects || !selectedClient}
                  onClick={() =>
                    setIsProjectDropdownOpen(!isProjectDropdownOpen)
                  }
                  className={`flex items-center justify-between w-full min-h-[34px] sm:min-h-[38px] border border-[#e3e3e3] rounded px-2 text-[13px] font-normal 
        ${selectedProject ? "text-black" : "text-[#b1b1b1]"}
        ${isLoadingProjects || !selectedClient ? "cursor-not-allowed" : "cursor-pointer"}
      `}
                >
                  <span>
                    {!selectedClient
                      ? "Select Client First"
                      : isLoadingProjects
                        ? "Loading..."
                        : selectedProject || "Select Project"}
                  </span>
                  <svg
                    className={`w-3 h-3 text-[#B1B1B1] ${isProjectDropdownOpen ? "rotate-180" : ""}`}
                    viewBox="0 0 10 6"
                    fill="currentColor"
                  >
                    <polygon points="0,0 10,0 5,6" />
                  </svg>
                </button>

                {isProjectDropdownOpen &&
                  !isLoadingProjects &&
                  selectedClient && (
                    <div className="absolute left-0 mt-[4px] w-full bg-white rounded-md shadow-lg border border-[#e3e3e3] z-50">
                      <div className="py-1 max-h-56 overflow-y-auto">
                        {projects.length === 0 ? (
                          <div className="px-4 py-1 text-sm text-gray-500">
                            No Projects Available
                          </div>
                        ) : (
                          projects.map((project) => (
                            <button
                              key={project.id}
                              onClick={() => {
                                handleProjectChange(project.name);
                                setIsProjectDropdownOpen(false);
                              }}
                              className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${
                                selectedProject === project.name
                                  ? "bg-blue-50 text-blue-700"
                                  : "text-gray-700"
                              }`}
                            >
                              {project.name}
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
              </div>
            </div>

            {/* PO Dropdown */}
            <div className="flex flex-col font-normal text-sm sm:text-[14px] w-full text-black relative">
              <label>PO Number</label>
              <div className="relative">
                <button
                  type="button"
                  disabled={isLoadingPOs || !selectedProject}
                  onClick={() => setIsPODropdownOpen(!isPODropdownOpen)}
                  className={`flex items-center justify-between w-full min-h-[34px] sm:min-h-[38px] border border-[#e3e3e3] rounded px-2 text-[13px] font-normal 
        ${selectedPO ? "text-black" : "text-[#b1b1b1]"}
        ${isLoadingPOs || !selectedProject ? "cursor-not-allowed" : "cursor-pointer"}
      `}
                >
                  <span>
                    {!selectedProject
                      ? "Select Project First"
                      : isLoadingPOs
                        ? "Loading..."
                        : selectedPO || "Select PO"}
                  </span>
                  <svg
                    className={`w-3 h-3 text-[#B1B1B1] ${isPODropdownOpen ? "rotate-180" : ""}`}
                    viewBox="0 0 10 6"
                    fill="currentColor"
                  >
                    <polygon points="0,0 10,0 5,6" />
                  </svg>
                </button>

                {isPODropdownOpen && !isLoadingPOs && selectedProject && (
                  <div className="absolute left-0 mt-[4px] w-full bg-white rounded-md shadow-lg border border-[#e3e3e3] z-50">
                    <div className="py-1 max-h-56 overflow-y-auto">
                      {purchaseOrders.length === 0 ? (
                        <div className="px-4 py-2 text-black text-[13px]">
                          No POs Available
                        </div>
                      ) : (
                        purchaseOrders.map((po) => (
                          <button
                            key={po.id}
                            onClick={() => {
                              handlePOChange(po.po_number, po.id); // Pass both PO number and ID
                              setIsPODropdownOpen(false);
                            }}
                            className={`w-full text-left px-4 py-1 text-sm hover:bg-gray-100 ${
                              selectedPO === po.po_number
                                ? "bg-blue-50 text-blue-700"
                                : "text-gray-700"
                            }`}
                          >
                            {po.po_number}
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Circle Dropdown */}
            <div className="flex flex-col font-normal text-sm sm:text-[14px] w-full text-black relative">
              <label>Circle</label>
              <div className="relative">
                <button
                  type="button"
                  disabled={isLoadingCircles}
                  onClick={() => setIsCircleDropdownOpen(!isCircleDropdownOpen)}
                  className={`flex items-center justify-between w-full min-h-[34px] sm:min-h-[38px] border border-[#e3e3e3] rounded px-2 text-[13px font-normal 
        ${selectedCircle ? "text-black" : "text-[#b1b1b1]"}
        ${isLoadingCircles ? "cursor-not-allowed" : "cursor-pointer"}
      `}
                >
                  <span>
                    {isLoadingCircles
                      ? "Loading..."
                      : selectedCircle || "Select Circle"}
                  </span>
                  <svg
                    className={`w-3 h-3 text-[#B1B1B1] ${isCircleDropdownOpen ? "rotate-180" : ""}`}
                    viewBox="0 0 10 6"
                    fill="currentColor"
                  >
                    <polygon points="0,0 10,0 5,6" />
                  </svg>
                </button>

                {isCircleDropdownOpen && !isLoadingCircles && (
                  <div className="absolute left-0 mt-[4px] w-full bg-white rounded-md shadow-lg border border-[#e3e3e3] z-50">
                    <div className="py-2 max-h-56 overflow-y-auto">
                      {getFilteredCircles().map((circle) => (
                        <button
                          key={circle.id}
                          onClick={() => {
                            handleCircleChange(circle.code);
                            setIsCircleDropdownOpen(false);
                          }}
                          className={`w-full text-left px-4 py-1 text-sm hover:bg-gray-100 ${
                            selectedCircle === circle.code
                              ? "bg-blue-50 text-blue-700"
                              : "text-gray-700"
                          }`}
                        >
                          {circle.code} - {circle.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col font-normal text-sm sm:text-[14px] w-full text-black relative">
              <label>Type / Activity</label>
              <div
                onClick={toggleTypeActivityDropdown}
                className={`w-full min-h-[34px] sm:min-h-[38px] border relative border-[#e3e3e3] outline-none flex items-center px-1 appearance-none
    ${selectedPO ? "cursor-pointer " : "cursor-not-allowed "} 
    ${selectedTypeActivity ? "text-black" : "text-[#b1b1b1] px-1"}`}
              >
                <span style={{ flex: 1 }}>
                  {!selectedPO
                    ? "Select PO First"
                    : isLoadingTypes || isLoadingActivities
                      ? "Loading..."
                      : "Select Type & Activities"}
                </span>
                <svg
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-[#B1B1B1] pointer-events-none"
                  viewBox="0 0 10 6"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <polygon points="0,0 10,0 5,6" />
                </svg>
              </div>

              {typeActivityDropdownOpen && (
                <div className="absolute top-[58px] left-0 w-full bg-white border border-gray-200 border-t-0 z-[1000] shadow-md">
                  <div className=" p-1 border-b border-[#E3E3E3]">
                    <input
                      type="text"
                      placeholder="Search Types..."
                      value={typeActivitySearch}
                      onChange={(e) => setTypeActivitySearch(e.target.value)}
                      className="w-full p-2 border border-[#E3E3E3] rounded outline-none text-[14px]"
                    />
                  </div>
                  <div style={{ padding: "4px" }}>
                    <>
                      {getFilteredTypes().map((type) => (
                        <div
                          key={type.id}
                          className="relative group mb-1 text-[#555]"
                        >
                          <div
                            onClick={(e) => toggleTypeExpansion(type.id, e)}
                            onMouseEnter={(e) =>
                              toggleTypeExpansion(type.id, e, true)
                            } // open on hover
                            className={`flex  font-normal items-center justify-between px-1 py-0.5 
             rounded cursor-pointer text-[13px] text-black
 
             `}
                          >
                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={!!selectedTypes?.includes(type.id)}
                                onChange={(e) =>
                                  handleTypeSelection(type.id, e)
                                }
                                className="cursor-pointer"
                              />

                              <span className="font-normal text-[12px] text-[#555]">
                                {type.name || "Unnamed Type"}
                              </span>
                            </div>
                          </div>

                          {expandedTypeId === type.id && (
                            <div
                              className="absolute top-0 left-full  w-[260px] bg-white border border-gray-200 rounded shadow-lg z-[2000] p-2"
                              style={{
                                top: submenuPosition.top,
                                left: submenuPosition.left,
                                position: "fixed", // important for viewport alignment
                              }}
                            >
                              <div className="text-[12px] font-semibold text-gray-600 mb-2 border-b pb-1">
                                Select Activities (Multiple):
                              </div>
                              {isLoadingActivities ? (
                                <div
                                  style={{
                                    fontSize: "12px",
                                    color: "#999",
                                    textAlign: "center",
                                  }}
                                >
                                  Loading activities...
                                </div>
                              ) : activities.length === 0 ? (
                                <div
                                  style={{
                                    fontSize: "12px",
                                    color: "#999",
                                    textAlign: "center",
                                  }}
                                >
                                  No activities available
                                </div>
                              ) : (
                                activities.map((activity) => (
                                  <div
                                    key={activity.id}
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      padding: "4px 0",
                                      cursor: "pointer",
                                    }}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={
                                        selectedActivities[type.id]?.includes(
                                          activity.id
                                        ) || false
                                      }
                                      onChange={() =>
                                        handleActivitySelection(
                                          type.id,
                                          activity.id
                                        )
                                      }
                                      style={{ marginRight: "8px" }}
                                    />
                                    <span
                                      style={{
                                        fontSize: "13px",
                                        color: "black",
                                      }}
                                    >
                                      {activity.name || "Unnamed Activity"}
                                    </span>
                                  </div>
                                ))
                              )}
                              {/* <div
                                style={{
                                  marginTop: "10px",
                                  paddingTop: "10px",
                                  borderTop: "1px solid #f0f0f0",
                                  display: "flex",
                                  justifyContent: "flex-end",
                                }}
                              >
                                <button
                                  onClick={addTypeWithActivities}
                                  disabled={
                                    !selectedActivities[type.id]?.length
                                  }
                                  style={{
                                    padding: "6px 12px",
                                    backgroundColor: selectedActivities[type.id]
                                      ?.length
                                      ? "#1d4ed8"
                                      : "#ccc",
                                    color: "white",
                                    border: "none",
                                    borderRadius: "4px",
                                    fontSize: "12px",
                                    cursor: selectedActivities[type.id]?.length
                                      ? "pointer"
                                      : "not-allowed",
                                  }}
                                >
                                  Add to Cart
                                </button>
                              </div> */}
                            </div>
                          )}
                        </div>
                      ))}
                      {/* <div className=" flex justify-end">
                        <button
                          onClick={addTypeWithActivities}
                          disabled={
                            !selectedTypes || selectedTypes.length === 0
                          }
                          className={`px-3 py-1.5 text-white text-[12px] rounded 
      ${
        selectedTypes && selectedTypes.length > 0
          ? "bg-blue-600 hover:bg-blue-700 cursor-pointer"
          : "bg-gray-300 cursor-not-allowed"
      }`}
                        >
                          Add to Cart
                        </button>
                      </div> */}
                    </>

                    {getFilteredTypes().length === 0 && (
                      <div
                        style={{
                          fontSize: "12px",
                          color: "#999",
                          textAlign: "center",
                          padding: "10px",
                        }}
                      >
                        No types available
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Container */}
          <div className="grid md:[grid-template-columns:9fr_9fr_1fr_11fr] grid-cols-4 mt-4 gap-2 ">
            {/* Employee/Vendor Section */}
            <div className="relative border border-[#E7E7E7] shadow-md bg-white h-[77vh]">
              <div className="font-medium text-sm ml-2 mt-3 text-[#1763D0] relative w-fit">
                <select
                  value={selectedCriteria}
                  onChange={(e) => handleCriteriaChange(e.target.value)}
                  className="appearance-none text-sm font-medium text-[#1763D0] border-none bg-transparent outline-none cursor-pointer pr-7 pl-1"
                >
                  <option value="Employee">Employee</option>
                  <option value="Vendor">Vendor</option>
                </select>

                {/* Arrow inside select */}
                <svg
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-3 h-3 text-[#1763D0] pointer-events-none"
                  viewBox="0 0 10 6"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <polygon points="0,0 10,0 5,6" />
                </svg>
              </div>

              <div className="w-full mt-2.5 border-b border-[#E7E7E7]"></div>

              <div style={{ display: "flex", flexDirection: "column" }}>
                {/* <div
                  onClick={() => {
                    if (!selectedCircle) {
                      alert("⚠ Please select a Circle first.");
                      return;
                    }
                    toggleDropdown("activity");
                  }}
                  className="w-90% mx-3 mt-2 font-normal bg-white text-sm text-[#B1B1B1] border border-[#E3E3E3] flex items-center px-3 py-2 cursor-pointer"
                >
                  <input
                    type="text"
                    placeholder={
                      !selectedCircle
                        ? "Select Circle First"
                        : selectedCriteria === "Vendor"
                          ? "Select Vendor"
                          : "Select Employee"
                    }
                    readOnly
                    className="border-0 outline-none bg-transparent flex-1 text-[14px] cursor-pointer font-normal text-[#B1B1B1]"
                  />
                  <svg
                    className="w-3 h-3 text-[#B1B1B1] pointer-events-none"
                    viewBox="0 0 10 6"
                    fill="currentColor"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <polygon points="0,0 10,0 5,6" />
                  </svg>
                </div> */}

                {selectedCircle && (
                  <div className="flex flex-col bg-transparent m-0">
                    <div className="flex items-center w-90% mx-3 my-1 px-3 py-2 gap-2 bg-transparent border border-[#E3E3E3]">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-3 h-3 text-[#1763d0]"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z"
                        />
                      </svg>

                      <input
                        type="text"
                        placeholder="Search employees..."
                        value={activitySearch}
                        onChange={(e) => filterList("activity", e.target.value)}
                        className="flex-1 border-none text-black outline-none font-normal text-[12px] placeholder-[#1763D0] bg-transparent"
                      />
                    </div>

                    {isLoadingEmployees && (
                      <div className="mx-3 p-2 text-center text-[12px] text-gray-500">
                        Loading employees...
                      </div>
                    )}

                    {employeeError && (
                      <div className="mx-3 p-2 text-center text-[12px] text-red-500">
                        Error loading employees: {employeeError.message}
                      </div>
                    )}

                    <div className="mx-3">
                      <ul className="list-none p-1 m-0 max-h-[300px] overflow-y-auto border border-[#e7e7e7]">
                        {selectedCriteria === "Employee"
                          ? // Show actual employees from API
                            employees
                              .filter(
                                (employee) =>
                                  !activitySearch ||
                                  employee.name
                                    .toLowerCase()
                                    .includes(activitySearch.toLowerCase()) ||
                                  employee.code
                                    .toLowerCase()
                                    .includes(activitySearch.toLowerCase())
                              )
                              .map((employee) => (
                                <li
                                  key={employee.id}
                                  className="w-full px-3 py-2 text-black text-[12px] flex items-center font-light gap-2 cursor-pointer hover:bg-gray-50 transition-colors duration-200"
                                  onClick={() =>
                                    createTaskCardForEmployee(employee)
                                  }
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="w-3 h-3 text-black"
                                  >
                                    <path d="M5 5l5 7-5 7" />
                                    <path d="M14 5l5 7-5 7" />
                                  </svg>
                                  <div className="flex-1">
                                    <div className="font-medium text-[#1d4ed8]">
                                      {employee.name}
                                    </div>
                                    <div className="text-[10px] text-gray-600">
                                      Code: {employee.code}
                                    </div>
                                    <div className="text-[10px] text-gray-500">
                                      {employee.email}
                                    </div>
                                  </div>
                                  <button
                                    className="text-[#1763D0] font-bold text-lg hover:text-[#1458B8]"
                                    // onClick={(e) => {
                                    //   e.stopPropagation();
                                    //   addEmployeeToCard(
                                    //     `${employee.name} (${employee.code})`
                                    //   );
                                    // }}
                                    // To:
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      createTaskCardForEmployee(employee);
                                    }}
                                  >
                                    +
                                  </button>
                                </li>
                              ))
                          : // Show vendors (your existing hardcoded list)
                            getFilteredItems("activity").map((item, index) => (
                              <li
                                key={index}
                                className="w-full px-3 py-1 text-black text-[12px] flex items-center font-light gap-2 cursor-pointer hover:bg-gray-50 transition-colors duration-200"
                                // onClick={() =>   createTaskCardForEmployee(item)}
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="w-3 h-3 text-black"
                                >
                                  <path d="M5 5l5 7-5 7" />
                                  <path d="M14 5l5 7-5 7" />
                                </svg>
                                <span className="flex-1 text-[12px] font-light text-black">
                                  {item}
                                </span>
                                <button
                                  className="text-[#1763D0] font-bold text-lg hover:text-[#1458B8]"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    // addEmployeeToCard(item);
                                  }}
                                >
                                  +
                                </button>
                              </li>
                            ))}
                      </ul>

                      {selectedCriteria === "Employee" &&
                        employees.length === 0 &&
                        !isLoadingEmployees && (
                          <div className="text-center text-[12px] text-gray-500 p-3">
                            No employees found for this circle
                          </div>
                        )}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="relative  border border-[#E7E7E7] shadow-md  bg-white h-[77vh]">
              <div className=" font-medium text-sm ml-2 mt-3 text-[#1763D0] ">
                <div className=" text-sm font-medium text-[#1763D0] border-none bg-transparent outline-none  cursor-pointer  ml-1.5">
                  Site ID
                </div>
              </div>
              <div className="w-full mt-2.5 border-b border-[#E7E7E7]"></div>
              {/* Dropdown */}
              <div style={{ display: "flex", flexDirection: "column" }}>
                {/* <div
                  onClick={() => toggleDropdown("site")}
                  className="
    w-90%  mx-3 mt-2   font-normal bg-white text-sm text-[#B1B1B1] border border-[#E3E3E3]  flex  items-center  px-3 py-2 cursor-pointer
  "
                >
                  <input
                    type="text"
                    placeholder="Select Sites"
                    readOnly
                    className="border-0 outline-none bg-transparent flex-1 text-[14px] cursor-pointer  font-normal text-[#B1B1B1]"
                  />
                  <svg
                    className="w-3 h-3 text-[#B1B1B1] pointer-events-none"
                    viewBox="0 0 10 6"
                    fill="currentColor"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <polygon points="0,0 10,0 5,6" />
                  </svg>
                </div> */}
                {selectedProject && (
                  <div className="flex flex-col bg-transparent m-0">
                    <div className="flex items-center w-90% mx-3 my-1 px-3 py-2 gap-2 bg-transparent border border-[#E3E3E3]">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-3 h-3 text-[#1763d0]"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z"
                        />
                      </svg>
                      <input
                        type="text"
                        placeholder="Search Sites"
                        value={siteSearch}
                        onChange={(e) => filterList("site", e.target.value)}
                        className="flex-1 border-none outline-none text-[12px] text-black font-normal bg-transparent placeholder-[#1763D0]"
                      />
                      <span
                        className="text-[#1763D0] text-lg font-normal cursor-pointer"
                        onClick={() => setShowSiteNewWrapper(true)}
                      >
                        +
                      </span>
                    </div>
                    {siteSuggestion && (
                      <div className="flex  mx-3  pl-3  justify-between items-center bg-white  w-90%  border border-[#E7E7E7]   font-[inter] overflow-x-auto">
                        <span className="   text-[14px] cursor-pointer  font-normal text-[#B1B1B1]">
                          Not found. Add item
                        </span>
                        <div className="flex gap-[2px] ml-3">
                          <button
                            onClick={() => handleYes("site", siteSuggestion)}
                            className="  rounded-sm text-xs px-2.5 py-3 bg-[#1763D0] text-white border-none cursor-pointer"
                          >
                            Yes
                          </button>
                          <button
                            onClick={() => cancelAddSuggestion("site")}
                            className="  rounded-sm text-xs px-2.5 py-3 bg-[#1763D0] text-white border-none cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      </div>
                    )}
                    {showSiteNewWrapper && (
                      <div className="w-full     flex justify-center px-3 ">
                        <input
                          type="text"
                          placeholder="New Site"
                          value={siteNewInput}
                          onChange={(e) => setSiteNewInput(e.target.value)}
                          className=" w-full py-2  px-3 text-sm border border-[#E7E7E7] bg-white outline-none"
                        />
                        <button
                          onClick={() => addNewItem("site")}
                          className=" bg-[#1763D0] text-white border-none p-2 text-[14px] cursor-pointer whitespace-nowrap"
                        >
                          Add
                        </button>
                      </div>
                    )}
                    <div className="mx-3">
                      <ul className="list-none p-1 m-0 max-h-[300px] overflow-y-auto border border-[#e7e7e7]  ">
                        {getFilteredSites().map((site) => (
                          <li
                            key={site.id}
                            className="w-full px-3 py-1 text-black text-[8px] flex items-center  font-light gap-2 cursor-pointer relative transition-colors duration-200 ease-in-out"
                            onClick={() =>
                              addSiteToSelectedCard(
                                `${site.site_id} - ${site.name}`
                              )
                            }
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="w-3 h-3 text-black"
                            >
                              {/* First chevron */}
                              <path d="M5 5l5 7-5 7" />
                              {/* Second chevron with bigger horizontal offset */}
                              <path d="M14 5l5 7-5 7" />
                            </svg>
                            <div
                              style={{
                                flex: 1,
                                fontWeight: 300,
                                fontSize: "13px",
                                fontFamily: "Inter",
                              }}
                            >
                              <div
                                style={{ fontWeight: "500", color: "#1d4ed8" }}
                              >
                                {site.site_id}
                              </div>
                              <div style={{ fontSize: "11px", color: "#666" }}>
                                {site.name}
                              </div>
                              <div style={{ fontSize: "10px", color: "#999" }}>
                                {site.address || "No address"}
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className=" h-[77h] flex items-center justify-center">
              <div
                // onClick={moveToTaskCart}
                className="h-8 w-8 rounded-full  shadow-[0px_4px_4px_0px_rgba(115,115,115,0.25)]
               bg-[#f4f9ff] text-[#1763d0] flex  font-semibold text-[12px]
               text-center justify-center items-center  cursor-pointer"
              >
                &gt;&gt;
              </div>
            </div>
            <div className=" relative   border border-[#e7e7e7] shadow-md  h-[77vh] bg-[#F4F9FF]">
              <div className=" font-medium text-sm ml-2 mt-3 text-blue-700 ">
                <div className=" text-sm font-medium text-[1763D0] border-none bg-transparent outline-none  ml-[3px] cursor-pointer">
                  Site Task Cart
                </div>
              </div>
              <div className="w-full mt-2.5 border-b border-[#e7e7e7]"></div>
              <div className="p-0 overflow-y-auto max-h-[650px]  w-90% mx-3 my-1">
                {taskCards.length === 0 ? (
                  <div className="text-center text-[14px] text-[#b1b1b1] p-5  font-thin">
                    No task cards created yet
                  </div>
                ) : (
                  taskCards.map((card) => (
                    <div
                      key={card.id}
                      className={`w-[93%] min-h-[100px]  m-[10px] px-[10px] py-2 cursor-pointer transition-all duration-200 
    ${card.isSelected ? "border border-blue-700 bg-[#f0f8ff]" : "border border-[#e7e7e7] bg-white"}`}
                      onClick={() => toggleCardSelection(card.id)}
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-normal text-xs text-[#0E3A7A]">
                          {card.employeeName} ({card.employeeCode})
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeCard(card.id);
                          }}
                          className="bg-none border-none font-normal text-[#0E3A7A] text-xs cursor-pointer"
                        >
                          x
                        </button>
                      </div>

                      <div className=" border-b border-[#e7e7e7]">
                        <span className="font-normal text-xs text-[#848484] mt-[-4px] gap-1">
                          {card.sites.length > 0
                            ? card.sites.map((site, index) => (
                                <span key={index}>
                                  {site}

                                  {index < card.sites.length - 1 && ", "}
                                </span>
                              ))
                            : "None"}
                        </span>
                      </div>

                      {card.types.map((type, typeIndex) => (
                        <div key={typeIndex}>
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            {/* Type Tag */}
                            <span className="text-[#0E3A7A] text-xs font-normal ">
                              {type.typeName}
                            </span>

                            {/* Activities */}
                            {type.activities.map((activity, actIndex) => (
                              <div
                                key={actIndex}
                                className="flex items-center border border-[#e3e3e3] text-black text-[10px] px-2 rounded-full"
                              >
                                {activity.name}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    removeActivity(
                                      card.id,
                                      type.typeName,
                                      activity.name
                                    );
                                  }}
                                  className="ml-1 text-black"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ))
                )}
              </div>
              <div className="absolute bottom-0 w-full bg-[#f3f3f3] h-[50px] rounded-sm flex justify-end">
                <div className="flex justify-end gap-[10px] align-center items-center mr-2">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleSubmit}
                      disabled={isSubmitting}
                      className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1458B8] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {isSubmitting ? "Submitting..." : "Submit"}
                    </button>

                    <button
                      onClick={() => {
                        setSelectedClient("");
                        setSelectedProject("");
                        setSelectedPO("");
                        setSelectedCircle("");
                        setSelectedTypeActivity("");
                        setTaskCards([]);
                        setSiteActivityMap({});

                        setApiError(null);
                      }}
                      className={`px-4 py-1 text-sm font-medium text-black dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors`}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TypeActivityCreation;
