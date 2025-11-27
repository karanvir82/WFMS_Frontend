"use client";
import React, { useState, useEffect } from "react";
import { useClient } from "@/hooks/useClient";
import { useProjectsByClient } from "@/hooks/useProject";
import { useCirclesByProject } from "@/hooks/useCircle";
import { useSitesByProject } from "@/hooks/useSite";
import { useCreateWorkAssignment, useTypesByPO } from "@/hooks/useType";
import { useActivitiesByPoType } from "@/hooks/useActivity";
import { usePurchaseOrdersByProjectId } from "@/hooks/usePO";
import { useEmployeesByCircle } from "@/hooks/useUser";
import { useRouter } from "next/navigation";
import { useAuthSession } from "@/hooks/useAuthSession";
import { toast } from "sonner";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import {
  addTaskHref,
  addTaskLabel,
  assignTaskHref,
  assignTaskLabel,
} from "@/utils/breadCrumbsConstant";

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

const TypeActivityCreation: React.FC = () => {
  const { token, userInfo, status: sessionStatus } = useAuthSession();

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
  // Add these state variables
  const [selectedTypeByCard, setSelectedTypeByCard] = useState<{
    [cardId: string]: number[];
  }>({});
  const [selectedActivitiesByCard, setSelectedActivitiesByCard] = useState<{
    [cardId: string]: { [typeId: number]: number[] };
  }>({});
  const [cardSelections, setCardSelections] = useState<{
    [cardId: string]: {
      types: number[];
      activities: { [typeId: number]: number[] };
    };
  }>({});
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
  // const [selectedTypes, setSelectedTypes] = useState<number[]>([]);

  // New states for Type/Activity dropdown
  const [expandedTypeId, setExpandedTypeId] = useState<number | null>(null);
  // const [selectedActivities, setSelectedActivities] = useState<{
  //   [typeId: number]: number[];
  // }>({});
  // per-employee selections
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null
  );

  type EmployeeSelection = {
    types: number[]; // selected typeIds for employee
    activities: { [typeId: number]: number[] }; // selected activityIds per type for employee
  };

  const [employeeSelections, setEmployeeSelections] = useState<
    Record<number, EmployeeSelection>
  >({});

  // local working states for current UI (reflects selectedEmployee's selections)
  const [currentTypes, setCurrentTypes] = useState<number[]>([]);
  const [currentActivitiesByType, setCurrentActivitiesByType] = useState<{
    [typeId: number]: number[];
  }>({});

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const [apiError, setApiError] = useState<string | null>(null);

  const { data: clientData, isLoading: isLoadingClients } = useClient(!!token);
  const clients: Client[] = clientData?.data?.clients ?? [];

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
  const [masterTypes, setMasterTypes] = useState<Type[]>([]);
  const [masterActivitiesByType, setMasterActivitiesByType] = useState<{
    [key: number]: Activity[];
  }>({});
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
  useEffect(() => {
    fetchMasterData();
  }, []);

  async function fetchMasterData() {
    setMasterTypes(types);
    setMasterActivitiesByType(activitiesByType); // Use activitiesByType instead of activities
  }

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

    // COMPLETE RESET of all type/activity related state
    setMasterTypes([]);
    setMasterActivitiesByType({});
    setActivitiesByType({});
    setCurrentTypes([]);
    setCurrentActivitiesByType({});
    setExpandedTypeId(null);
    setSelectedTypeId(null);
    setLoadedTypes([]);

    // Reset card selections
    setCardSelections({});

    // Reset task cards
    setTaskCards([]);

    // Reset employee selections
    if (selectedEmployee?.id) {
      setEmployeeSelections((prev) => ({
        ...prev,
        [selectedEmployee.id]: { types: [], activities: {} },
      }));
    }

    // Reset local UI state
    setCurrentTypes([]);
    setCurrentActivitiesByType({});
    setExpandedTypeId(null);
  };

  // Add this effect to properly handle types when they load
  useEffect(() => {
    if (selectedPOId && types.length > 0) {
      console.log("New types loaded for PO:", types.length);

      // Reset all type-related state first
      setMasterTypes(types);
      setActivitiesByType({});
      setLoadedTypes([]);

      // Initialize with empty selections
      const allTypeIds = types.map((type) => type.id);
      const initialActivities: { [typeId: number]: number[] } = {};

      types.forEach((type) => {
        initialActivities[type.id] = [];
      });

      setCurrentTypes(allTypeIds);
      setCurrentActivitiesByType(initialActivities);

      console.log("Reset and ready to load new activities");
    }
  }, [types, selectedPOId]); // Only trigger when types array actually changes

  // Improved activity loading effect
  useEffect(() => {
    if (expandedTypeId && activities.length > 0 && selectedPOId) {
      console.log(
        `Storing activities for type ${expandedTypeId}:`,
        activities.length
      );

      // Only store if we have a valid PO selected (avoid storing previous PO data)
      setActivitiesByType((prev) => ({
        ...prev,
        [expandedTypeId]: activities,
      }));

      setMasterActivitiesByType((prev) => ({
        ...prev,
        [expandedTypeId]: activities,
      }));

      // Auto-select all activities for current type
      const allActivityIds = activities.map((activity) => activity.id);

      setCurrentActivitiesByType((prev) => ({
        ...prev,
        [expandedTypeId]: allActivityIds,
      }));

      // Mark as loaded and move to next
      if (!loadedTypes.includes(expandedTypeId)) {
        const newLoadedTypes = [...loadedTypes, expandedTypeId];
        setLoadedTypes(newLoadedTypes);

        console.log(
          `Type ${expandedTypeId} loaded. Progress: ${newLoadedTypes.length}/${currentTypes.length}`
        );

        // Find next unloaded type
        const nextUnloadedType = currentTypes.find(
          (typeId) =>
            !newLoadedTypes.includes(typeId) && typeId !== expandedTypeId
        );

        if (nextUnloadedType) {
          console.log(`Moving to next type: ${nextUnloadedType}`);
          setTimeout(() => {
            setExpandedTypeId(nextUnloadedType);
            setSelectedTypeId(nextUnloadedType);
          }, 300);
        } else {
          console.log("All types loaded successfully!");
          setExpandedTypeId(null);
          setIsLoadingAllActivities(false);
        }
      }
    }
  }, [activities, expandedTypeId, currentTypes, loadedTypes, selectedPOId]);

  // Add this effect to trigger activity loading when types change
  useEffect(() => {
    if (currentTypes.length > 0 && selectedPOId) {
      console.log("Triggering activity loading for types:", currentTypes);
      loadActivitiesForAllTypes();
    }
  }, [currentTypes, selectedPOId]);

  // Update your loadActivitiesForAllTypes function
  const loadActivitiesForAllTypes = () => {
    if (currentTypes.length === 0 || !selectedPOId) return;

    console.log("Starting to load activities for all types:", currentTypes);

    setIsLoadingAllActivities(true);
    setLoadedTypes([]);

    // Don't reset activitiesByType here as we want to accumulate them

    // Start with the first type
    if (currentTypes.length > 0) {
      const firstTypeId = currentTypes[0];
      setTimeout(() => {
        setExpandedTypeId(firstTypeId);
        setSelectedTypeId(firstTypeId);
        console.log(`Loading first type: ${firstTypeId}`);
      }, 100);
    }
  };
  // Auto-select all types when PO loads and types are available
  // Auto-select all types when PO loads and types are available
  // Trigger when PO is selected and types are loaded

  useEffect(() => {
    if (currentTypes.length > 0 && !expandedTypeId) {
      const firstTypeId = currentTypes[0];
      setExpandedTypeId(firstTypeId);
      setSelectedTypeId(firstTypeId);
    }
  }, [currentTypes]);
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
  const handleActivitySelection = (
    cardId: string,
    typeId: number,
    activityId: number
  ) => {
    setCardSelections((prev) => {
      const cardSelection = prev[cardId] || { types: [], activities: {} };
      const prevList = cardSelection.activities[typeId] || [];
      const isSelected = prevList.includes(activityId);
      const updatedList = isSelected
        ? prevList.filter((id) => id !== activityId)
        : [...prevList, activityId];

      return {
        ...prev,
        [cardId]: {
          ...cardSelection,
          activities: {
            ...cardSelection.activities,
            [typeId]: updatedList,
          },
        },
      };
    });

    // Update the actual task card - we need to determine isSelected here
    const currentCardSelection = cardSelections[cardId] || {
      types: [],
      activities: {},
    };
    const currentActivityList = currentCardSelection.activities[typeId] || [];
    const isActivitySelected = currentActivityList.includes(activityId);

    setTaskCards((prevCards) =>
      prevCards.map((card) => {
        if (card.id === cardId) {
          const updatedTypes = card.types
            .map((type) => {
              if (type.typeId === typeId) {
                const updatedActivities = isActivitySelected
                  ? type.activities.filter((act) => act.id !== activityId)
                  : [
                      ...type.activities,
                      {
                        id: activityId,
                        name:
                          masterActivitiesByType[typeId]?.find(
                            (a) => a.id === activityId
                          )?.name || "Unknown Activity",
                      },
                    ];

                return {
                  ...type,
                  activities: updatedActivities,
                };
              }
              return type;
            })
            .filter((type) => type.activities.length > 0);

          return {
            ...card,
            types: updatedTypes,
          };
        }
        return card;
      })
    );
  };
  const addSiteToSelectedCard = (siteName: string) => {
    const selectedCard = taskCards.find((card) => card.isSelected);
    if (!selectedCard) {
      toast.info("Please select a task card first.");
      return;
    }

    if (selectedCard.sites.includes(siteName)) {
      toast.info(`Site "${siteName}" is already added to this card.`);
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
  };
  // Load master types when types are available
  useEffect(() => {
    if (types.length > 0) {
      setMasterTypes(types);
    }
  }, [types]);

  // Load master activities when activities are loaded
  useEffect(() => {
    if (expandedTypeId && activities.length > 0) {
      setMasterActivitiesByType((prev) => ({
        ...prev,
        [expandedTypeId]: activities,
      }));
    }
  }, [activities, expandedTypeId]);
  // //// Add this useEffect to sync task cards with selected types and activities
  // // Add this useEffect to sync task cards with selected types and activities
  // useEffect(() => {
  //   if (taskCards.length > 0 && currentTypes.length > 0) {
  //     const updatedTaskCards = taskCards.map((card) => {
  //       // Update types and activities for each card based on current selections
  //       const updatedTypes = currentTypes
  //         .map((typeId) => {
  //           const type = types.find((t) => t.id === typeId);
  //           const activityIds = currentActivitiesByType[typeId] || [];
  //           const typeSpecificActivities = activitiesByType[typeId] || [];

  //           const typeActivities = typeSpecificActivities
  //             .filter((activity) => activityIds.includes(activity.id))
  //             .map((activity) => ({
  //               id: activity.id,
  //               name: activity.name,
  //             }));

  //           // Only include types that have activities
  //           if (typeActivities.length === 0) return null;

  //           return {
  //             typeId: typeId,
  //             typeName: type?.name || "Unknown Type",
  //             activities: typeActivities,
  //           };
  //         })
  //         .filter(
  //           (
  //             type
  //           ): type is {
  //             typeId: number;
  //             typeName: string;
  //             activities: ActivityObject[];
  //           } => type !== null
  //         ); // Properly filter out null values

  //       return {
  //         ...card,
  //         types: updatedTypes,
  //       };
  //     });

  //     setTaskCards(updatedTaskCards);
  //   }
  // }, [currentTypes, currentActivitiesByType, activitiesByType, types]);

  const { mutate: createWorkAssign, isPending } = useCreateWorkAssignment();

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      setApiError(null);

      // Validation checks
      if (!selectedClient || !selectedProject || !selectedCircle) {
        toast.error("Please select Client, Project, and Circle");
        setIsSubmitting(false); // Reset submitting state
        return; // Return early without clearing state
      }

      if (taskCards.length === 0) {
        toast.error("Please create at least one task card");
        setIsSubmitting(false); // Reset submitting state
        return; // Return early without clearing state
      }

      // Check if all task cards have at least one site
      const cardsWithoutSites = taskCards.filter(
        (card) => card.sites.length === 0
      );
      if (cardsWithoutSites.length > 0) {
        toast.error("Please assign at least one site to each task card");
        setIsSubmitting(false); // Reset submitting state
        return; // Return early without clearing state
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
        toast.error("Invalid Client, Project, or Circle selection");
        setIsSubmitting(false); // Reset submitting state
        return; // Return early without clearing state
      }

      // Validate that all sites exist
      for (const card of taskCards) {
        for (const siteName of card.sites) {
          const siteObj = sites.find(
            (s) => `${s.site_id} - ${s.name}` === siteName
          );
          if (!siteObj) {
            toast.error(`Site "${siteName}" not found`);
            setIsSubmitting(false); // Reset submitting state
            return; // Return early without clearing state
          }
        }
      }

      const employeePayload = taskCards.map((card) => {
        const siteIds = card.sites.map((siteName) => {
          const siteObj = sites.find(
            (s) => `${s.site_id} - ${s.name}` === siteName
          );
          // We already validated above, so this should always find a site
          return { id: siteObj!.id };
        });

        const typePayload = card.types.map((type) => ({
          id: type.typeId,
          activity: type.activities.map((activity) => ({ id: activity.id })),
        }));

        return {
          id: card.employeeId,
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

      createWorkAssign(payload, {
        onSuccess: async (data) => {
          // ONLY clear state on successful submission
          if (data?.code === 400) {
            toast.error(data.message);
            // Don't clear state on API error
          } else {
            toast.success("Work assignment created successfully");
            // Clear state only on success
            setSelectedClient("");
            setSelectedProject("");
            setSelectedPO("");
            setSelectedCircle("");
            setSelectedTypeActivity("");
            setTaskCards([]);
            setSiteActivityMap({});
            setCurrentActivitiesByType({});
            router.push("/admin/assigntask");
          }
        },
        onError: (error) => {
          toast.error("Failed to create work assignment");
          console.error("Submit error:", error);
          // Don't clear state on error
        },
      });
    } catch (error) {
      toast.error("Failed to create work assignment");
      console.error("Submit error:", error);
      // Don't clear state on unexpected error
    } finally {
      setIsSubmitting(false);
    }
  };

  const createTaskCardForEmployee = (employee: Employee) => {
    // Check if there are any types available
    if (masterTypes.length === 0) {
      toast.error(
        "No types available for the selected PO. Please select a PO with types first."
      );
      return;
    }

    // Check if any type has activities
    const hasActivities = masterTypes.some((type) => {
      const typeActivities = masterActivitiesByType[type.id] || [];
      return typeActivities.length > 0;
    });

    if (!hasActivities) {
      toast.error(
        "No activities available for the selected types. Cannot create task card."
      );
      return;
    }

    const existingCard = taskCards.find(
      (card) => card.employeeId === employee.id
    );
    if (existingCard) {
      toast.info(`Task card for employee "${employee.name}" already exists.`);
      return;
    }

    // Use CURRENT masterTypes and masterActivitiesByType (which should be reset when PO changes)
    const initialTypes = masterTypes.map((type) => type.id);
    const initialActivities: { [typeId: number]: number[] } = {};

    masterTypes.forEach((type) => {
      const typeActivities = masterActivitiesByType[type.id] || [];
      initialActivities[type.id] = typeActivities.map(
        (activity) => activity.id
      );
    });

    const employeeTypes = masterTypes.map((typeObj) => {
      const allActivitiesForType = masterActivitiesByType[typeObj.id] || [];
      const typeActivities = allActivitiesForType.map((act) => ({
        id: act.id,
        name: act.name,
      }));
      return {
        typeId: typeObj.id,
        typeName: typeObj.name,
        activities: typeActivities,
      };
    });

    const newCard = {
      id: `card-${employee.id}-${Date.now()}`,
      employeeName: employee.name,
      employeeCode: employee.code,
      employeeId: employee.id,
      types: employeeTypes,
      sites: [],
      isSelected: true,
    };

    // Initialize selections for this card
    setCardSelections((prev) => ({
      ...prev,
      [newCard.id]: {
        types: initialTypes,
        activities: initialActivities,
      },
    }));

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
    // Use functional updates to ensure we're working with the latest state
    setTaskCards((prevCards) => {
      const card = prevCards.find((card) => card.id === cardId);
      if (!card) return prevCards;

      const type = card.types.find((t) => t.typeName === typeName);
      if (!type) return prevCards;

      const activity = type.activities.find((a) => a.name === activityName);
      if (!activity) return prevCards;

      const typeId = type.typeId;
      const activityId = activity.id;

      // Update cardSelections with the latest state
      setCardSelections((prevSelections) => {
        const cardSelection = prevSelections[cardId] || {
          types: [],
          activities: {},
        };
        const currentActivities = cardSelection.activities[typeId] || [];

        const updatedActivities = currentActivities.filter(
          (id) => id !== activityId
        );

        return {
          ...prevSelections,
          [cardId]: {
            ...cardSelection,
            activities: {
              ...cardSelection.activities,
              [typeId]: updatedActivities,
            },
          },
        };
      });

      // Return updated task cards
      return prevCards.map((card) => {
        if (card.id === cardId) {
          const updatedTypes = card.types
            .map((type) => {
              if (type.typeName === typeName) {
                const updatedActivities = type.activities.filter(
                  (activity) => activity.name !== activityName
                );
                return {
                  ...type,
                  activities: updatedActivities,
                };
              }
              return type;
            })
            .filter((type) => type.activities.length > 0);

          return {
            ...card,
            types: updatedTypes,
          };
        }
        return card;
      });
    });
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

      setCurrentActivitiesByType((prev) => ({
        ...prev,
        [expandedTypeId]: allActivityIds,
      }));

      // Mark this type as loaded and move to next type in queue
      if (!loadedTypes.includes(expandedTypeId)) {
        const newLoadedTypes = [...loadedTypes, expandedTypeId];
        setLoadedTypes(newLoadedTypes);

        console.log(
          `Type ${expandedTypeId} loaded. Progress: ${newLoadedTypes.length}/${currentTypes.length}`
        );

        // Find next unloaded type
        const nextUnloadedType = currentTypes.find(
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
  }, [activities, expandedTypeId, currentTypes, loadedTypes]);

  // Function to trigger activity loading for all types
  // const loadActivitiesForAllTypes = () => {
  //   if (currentTypes.length === 0) return;

  //   console.log("🔄 Starting to load activities for all types:", currentTypes);

  //   setIsLoadingAllActivities(true);
  //   setLoadedTypes([]);
  //   setActivitiesByType({});

  //   // Start with the first type
  //   if (currentTypes.length > 0) {
  //     const firstTypeId = currentTypes[0];
  //     setTimeout(() => {
  //       setExpandedTypeId(firstTypeId);
  //       setSelectedTypeId(firstTypeId);
  //       console.log(`📥 Loading first type: ${firstTypeId}`);
  //     }, 100);
  //   }
  // };
  const getFilteredTypes = () => {
    const filtered = types.filter(
      (type) =>
        !typeActivitySearch ||
        type.name.toLowerCase().includes(typeActivitySearch.toLowerCase())
    );
    console.log("Filtered types:", filtered);
    return filtered;
  };

  if (typeof window !== "undefined" && token === undefined) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>{" "}
      </div>
    );
  }
  if (!token) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <p className="text-gray-600">Please log in to access this page.</p>
      </div>
    );
  }
  const handleTypeSelection = (
    cardId: string,
    typeId: number,
    e?: React.ChangeEvent<HTMLInputElement>
  ) => {
    e?.stopPropagation();

    setCardSelections((prev) => {
      const cardSelection = prev[cardId] || { types: [], activities: {} };
      const isTypeSelected = cardSelection.types.includes(typeId); // Fixed: define isTypeSelected here

      const newTypes = isTypeSelected
        ? cardSelection.types.filter((id) => id !== typeId)
        : [...cardSelection.types, typeId];

      const newActivities = { ...cardSelection.activities };

      if (isTypeSelected) {
        // Remove activities for this type
        delete newActivities[typeId];
      } else {
        // Add all activities for this type
        const loadedActivities = masterActivitiesByType[typeId] || [];
        newActivities[typeId] = loadedActivities.map((a) => a.id);
      }

      return {
        ...prev,
        [cardId]: {
          types: newTypes,
          activities: newActivities,
        },
      };
    });

    // Update the actual task card
    setTaskCards((prevCards) =>
      prevCards.map((card) => {
        if (card.id === cardId) {
          const cardSelection = cardSelections[cardId] || {
            types: [],
            activities: {},
          };
          const isTypeSelected = cardSelection.types.includes(typeId); // Fixed: define isTypeSelected here

          if (isTypeSelected) {
            // Remove type from card
            const updatedTypes = card.types.filter((t) => t.typeId !== typeId);
            return { ...card, types: updatedTypes };
          } else {
            // Add type to card with all activities
            const typeExists = card.types.some((t) => t.typeId === typeId);
            if (!typeExists) {
              const type = masterTypes.find((t) => t.id === typeId);
              const typeActivities = masterActivitiesByType[typeId] || [];
              return {
                ...card,
                types: [
                  ...card.types,
                  {
                    typeId,
                    typeName: type?.name || "Unknown Type",
                    activities: typeActivities.map((activity) => ({
                      id: activity.id,
                      name: activity.name,
                    })),
                  },
                ],
              };
            }
          }
        }
        return card;
      })
    );

    const cardSelection = cardSelections[cardId] || {
      types: [],
      activities: {},
    };
    const isTypeSelected = cardSelection.types.includes(typeId); // Fixed: define isTypeSelected here

    if (!isTypeSelected) {
      setExpandedTypeId(typeId);
    }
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

      <div className="container mx-auto bg-white dark:bg-gray-900 pb-1.5">
        <div className="flex justify-between items-center mb-1 mt-[-2px] ">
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
            <Breadcrumbs
              items={[
                { label: assignTaskLabel, href: assignTaskHref },
                { label: addTaskLabel, href: addTaskHref },
              ]}
            />
            <button className="pl-2 pr-1.5 py-0.5 border border-[#E5E5E5] bg-[#fafafa] dark:border-[#E5E5E5] rounded-[3px] text-[#5C5C5C] dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center text-sm gap-1">
              <span>Add Filter</span>
              <span className=" bg-[#fafafa] text-[#5C5C5C] dark:bg-gray-600 text-[10px] w-3 h-3 flex items-center justify-center rounded-sm">
                +
              </span>
            </button>

            <button className="px-1.5 py-1 flex items-center bg-[#fafafa] justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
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

        <div className="w-full max-w-full h-auto   ">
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
                      {getFilteredTypes().map((type) => {
                        const selectedCard = taskCards.find(
                          (card) => card.isSelected
                        );
                        const currentCardSelections = selectedCard
                          ? cardSelections[selectedCard.id]
                          : null;
                        const isTypeSelected =
                          currentCardSelections?.types.includes(type.id) ||
                          false;
                        const currentActivities =
                          currentCardSelections?.activities[type.id] || [];

                        return (
                          <div
                            key={type.id}
                            className="relative group mb-1 text-[#555]"
                          >
                            <div
                              onClick={(e) => toggleTypeExpansion(type.id, e)}
                              onMouseEnter={(e) =>
                                toggleTypeExpansion(type.id, e, true)
                              }
                              className={`flex font-normal items-center justify-between px-1 py-0.5 rounded cursor-pointer text-[13px] text-black`}
                            >
                              <div className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={isTypeSelected}
                                  onChange={(e) => {
                                    if (selectedCard) {
                                      handleTypeSelection(
                                        selectedCard.id,
                                        type.id,
                                        e
                                      );
                                    }
                                  }}
                                  className="cursor-pointer"
                                />
                                <span className="font-normal text-[12px] text-[#555]">
                                  {type.name || "Unnamed Type"}
                                </span>
                              </div>
                            </div>

                            {expandedTypeId === type.id && (
                              <div
                                className="absolute top-0 left-full w-[260px] bg-white border border-gray-200 rounded shadow-lg z-[2000] p-2"
                                style={{
                                  top: submenuPosition.top,
                                  left: submenuPosition.left,
                                  position: "fixed",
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
                                        checked={currentActivities.includes(
                                          activity.id
                                        )}
                                        onChange={() => {
                                          if (selectedCard) {
                                            handleActivitySelection(
                                              selectedCard.id,
                                              type.id,
                                              activity.id
                                            );
                                          }
                                        }}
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
                              </div>
                            )}
                          </div>
                        );
                      })}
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
                    </div>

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
                            <button
                              className="text-[#1763D0] font-bold text-lg hover:text-[#1458B8]"
                              onClick={(e) => {
                                e.stopPropagation();
                                addSiteToSelectedCard(
                                  `${site.site_id} - ${site.name}`
                                );
                              }}
                            >
                              +
                            </button>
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
            <div className="relative border border-[#e7e7e7] shadow-md h-[77vh] bg-[#F4F9FF] flex flex-col">
              <div className="font-medium text-sm ml-2 mt-3 text-blue-700">
                <div className="text-sm font-medium text-[1763D0] border-none bg-transparent outline-none ml-[3px] cursor-pointer">
                  Site Task Cart
                </div>
              </div>
              <div className="w-full mt-2.5 border-b border-[#e7e7e7]"></div>

              {/* Scrollable content area */}
              <div className="flex-1 overflow-y-auto px-3 my-1 pb-16">
                {" "}
                {/* Added pb-16 for button space */}
                {taskCards.length === 0 ? (
                  <div className="text-center text-[14px] text-[#b1b1b1] p-5 font-thin">
                    No task cards created yet
                  </div>
                ) : (
                  taskCards.map((card) => (
                    <div
                      key={card.id}
                      className={`w-[93%] min-h-[100px] m-[10px] px-[10px] py-2 cursor-pointer transition-all duration-200 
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

                      <div className="border-b border-[#e7e7e7]">
                        <span className="font-normal text-xs text-[#848484] mt-[-4px] gap-1">
                          <span> Site :</span>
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
                            <span className="text-[#0E3A7A] text-xs font-normal">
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

              {/* Fixed button container */}
              <div className="absolute bottom-0 left-0 right-0 bg-[#f3f3f3] border-t border-[#e3e3e3] py-2 px-3">
                <div className="flex justify-end gap-[10px] align-center items-center mr-2">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleSubmit}
                      disabled={isSubmitting}
                      className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1458B8] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {isSubmitting ? "Submitting..." : "SUBMIT"}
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
                        router.push("/admin/assigntask");
                      }}
                      className={`px-4 py-1 text-sm font-medium text-black dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors`}
                    >
                      CANCEL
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
