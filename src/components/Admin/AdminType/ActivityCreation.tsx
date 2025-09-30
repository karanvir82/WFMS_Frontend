"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

// TypeScript interfaces
interface TypeItem {
  id: string;
  name: string;
}

interface ActivityItem {
  id: string;
  name: string;
}

interface TaskCard {
  id: string;
  type: string; // type name
  typeId?: string; // type id (optional)
  activities: Activity[];
}

interface Activity {
  id: string;
  name: string;
}

const TypeActivityCreation: React.FC = () => {
  const router = useRouter();
  const BASE_URL =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://69.62.85.16:8000";
  const { data: session } = useSession();
  const [typeItems, setTypeItems] = useState<Activity[]>([]);
  const [activityItems, setActivityItems] = useState<Activity[]>([]);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [taskCards, setTaskCards] = useState<TaskCard[]>([]);
  const [dropdownStates, setDropdownStates] = useState<{
    [key: string]: boolean;
  }>({
    type: true, // Open by default
    activity: true, // Open by default
  });
  const [searchValues, setSearchValues] = useState<{ [key: string]: string }>({
    type: "",
    activity: "",
  });
  const [newItemValues, setNewItemValues] = useState<{ [key: string]: string }>(
    {
      type: "",
      activity: "",
    }
  );
  const [showNewInput, setShowNewInput] = useState<{ [key: string]: boolean }>({
    type: false,
    activity: false,
  });
  // For the Type/Activity dropdown

  const [isTypeDropdownOpen, setIsTypeDropdownOpen] = useState(false);

  // Refs for managing clicks outside dropdowns
  const typeDropdownRef = useRef<HTMLDivElement>(null);
  const activityDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const returnToPOForm = sessionStorage.getItem("returnToPOForm");
    if (returnToPOForm) {
      const savedTypeActivities = sessionStorage.getItem("selectedTypeActivities");
      if (savedTypeActivities) {
        try {
          const parsed = JSON.parse(savedTypeActivities);
          const cards: TaskCard[] = Object.entries(parsed).map(
            ([typeName, payload]: [string, any]) => ({
              id: `card-${typeName}`,
              type: typeName,
              typeId: payload?.typeId || undefined,
              activities: Array.isArray(payload?.activities)
                ? payload.activities.map((a: any) => ({
                    id: String(a.id),
                    name: String(a.name),
                  }))
                : [],
            })
          );
          setTaskCards(cards);
        } catch (e) {
          console.error("Failed to parse savedTypeActivities", e);
        }
      }
    }
  }, []);

  const handleSubmit = () => {
    if (taskCards.length === 0) return;

    const typeActivities: {
      [key: string]: {
        typeId?: string;
        activities: { id: string; name: string }[];
      };
    } = {};

    taskCards.forEach((card) => {
      typeActivities[card.type] = {
        typeId: card.typeId,

        activities: card.activities.map((a) => ({ id: a.id, name: a.name })),
      };
    });
    console.log("Saving typeActivities:", typeActivities);

    sessionStorage.setItem(
      "selectedTypeActivities",
      JSON.stringify(typeActivities)
    );
    router.push("/admin/po/PoForm");
  };

  const handleCancel = () => {
    sessionStorage.removeItem("selectedTypeActivities");
    sessionStorage.removeItem("preserveTypeActivities");
    sessionStorage.removeItem("returnToPOForm");
    setTaskCards([]);
    setSelectedType(null);
    router.push("/admin/po/PoForm");
  };

  // Handle clicks outside dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        typeDropdownRef.current &&
        !typeDropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownStates((prev) => ({ ...prev, type: false })); // Close dropdown
      }
      if (
        activityDropdownRef.current &&
        !activityDropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownStates((prev) => ({ ...prev, activity: false })); // Close dropdown
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const token = session?.accessToken;

  useEffect(() => {
    if (token) fetchTypes();
  }, [token]);

  const fetchTypes = async () => {
    try {
      const response = await fetch(`${BASE_URL}/type/all`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();
      // Store both id and name
      const types = (result?.data?.types || []).map((t: any) => ({
        id: String(t.id),
        name: String(t.name),
      }));
      setTypeItems(types);
    } catch (error) {
      console.error("Error fetching types:", error);
    }
  };

  useEffect(() => {
    if (token && selectedType) fetchActivities();
  }, [token, selectedType]);

  const fetchActivities = async () => {
    try {
      const response = await fetch(`${BASE_URL}/activity/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();
      const activities = (result?.data?.activities || []).map((a: any) => ({
        id: String(a.id),
        name: String(a.name),
      }));
      setActivityItems(activities);
    } catch (error) {
      console.error("Error fetching activities:", error);
    }
  };

  // Dropdown Logic
  const toggleDropdown = (section: "type" | "activity") => {
    setDropdownStates((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
    setShowNewInput((prev) => ({ ...prev, [section]: false }));
  };

  const filterList = (section: "type" | "activity", value: string) => {
    setSearchValues((prev) => ({ ...prev, [section]: value }));
    const items = section === "type" ? typeItems : activityItems;
    const filtered = items.filter((item) =>
      item.name.toLowerCase().includes(value.toLowerCase())
    );
    setShowNewInput((prev) => ({
      ...prev,
      [section]: filtered.length === 0 && value.length > 0,
    }));
  };

  const getFilteredItems = (section: "type" | "activity") => {
    const items = section === "type" ? typeItems : activityItems;
    const searchValue = searchValues[section];
    if (!searchValue) return items;
    return items.filter((item) =>
      item.name.toLowerCase().includes(searchValue.toLowerCase())
    );
  };

  const handleAdd = (section: "type" | "activity", item: any) => {
    if (section === "activity") {
      if (!selectedType) {
        alert("⚠ Please select a task card first.");
        return;
      }
      // item may be Activity object or string
      const activityObj: Activity =
        typeof item === "string"
          ? { id: String(Date.now()), name: item }
          : { id: String(item.id), name: String(item.name) };
      appendActivityToCard(selectedType, activityObj);
    } else {
      // adding type
      const typeObj: Activity =
        typeof item === "string"
          ? { id: String(Date.now()), name: item }
          : { id: String(item.id), name: String(item.name) };
      addItemFromList("type", typeObj);
    }
  };

  const addItemFromList = (section: "type" | "activity", item: Activity) => {
    if (section === "type") {
      if (!typeItems.find((t) => t.id === item.id)) {
        setTypeItems((prev) => [...prev, item]);
      }
      renderTaskCard(item as TypeItem);
    } else {
      if (!selectedType) {
        alert("⚠ Please select a task card first.");
        return;
      }
      if (!activityItems.find((a) => a.id === item.id)) {
        setActivityItems((prev) => [...prev, item]);
      }
      appendActivityToCard(selectedType, item as ActivityItem);
    }
  };

  const addNewItem = (section: "type" | "activity") => {
    const value = newItemValues[section].trim();
    if (!value) return;

    const generated: Activity = { id: String(Date.now()), name: value };

    if (section === "type") {
      if (!typeItems.find((t) => t.name === value)) {
        setTypeItems((prev) => [...prev, generated]);
      }
      renderTaskCard(generated);
    } else {
      if (!activityItems.find((a) => a.name === value)) {
        setActivityItems((prev) => [...prev, generated]);
      }
      if (selectedType) {
        appendActivityToCard(selectedType, generated);
      } else {
        alert("⚠ Please select a task card first.");
      }
    }

    setNewItemValues((prev) => ({ ...prev, [section]: "" }));
    setShowNewInput((prev) => ({ ...prev, [section]: false }));
  };

  const showInputBar = (section: "type" | "activity") => {
    setShowNewInput((prev) => ({ ...prev, [section]: true }));
  };

  // Task Card Logic
  const renderTaskCard = (type: Activity | string) => {
    const typeName = typeof type === "string" ? type : type.name;
    const typeId = typeof type === "string" ? undefined : type.id;
    const existingCard = taskCards.find((card) => card.type === typeName);
    if (existingCard) {
      if (selectedType !== typeName) {
        toggleCardSelection(typeName);
      }
      return;
    }
    const newCard: TaskCard = {
      id: `card-${typeName}`,
      type: typeName,
      typeId,
      activities: [],
    };
    setTaskCards((prev) => [...prev, newCard]);
    toggleCardSelection(typeName);
  };

  const toggleCardSelection = (type: TypeItem) => {
    if (selectedType && selectedType.id === type.id) {
      setSelectedType(null);
    } else {
      setSelectedType(type);
    }
  };

  const appendActivityToCard = (type: string, activity: Activity) => {
    setTaskCards((prev) =>
      prev.map((card) => {
        if (card.type === type) {
          if (!card.activities.find((a) => a.id === activity.id)) {
            return { ...card, activities: [...card.activities, activity] };
          }
        }
        return card;
      })
    );
  };

  const removeCard = (typeId: string) => {
    setTaskCards((prev) => prev.filter((card) => card.type.id !== typeId));
    if (selectedType && selectedType.id === typeId) {
      setSelectedType(null);
    }
  };

  const removeActivityFromCard = (
    type: string,
    activity: Activity | string
  ) => {
    const activityId = typeof activity === "string" ? undefined : activity.id;
    setTaskCards((prev) =>
      prev.map((card) => {
        if (card.type.id === typeId) {
          return {
            ...card,
            activities: card.activities.filter((act) =>
              activityId ? act.id !== activityId : act.name !== activity
            ),
          };
        }
        return card;
      })
    );
  };

  // Drag and Drop handlers
  const handleDragStart = (
    e: React.DragEvent,
    item: any,
    section: "type" | "activity"
  ) => {
    // store both id and name so drop handlers can reconstruct
    e.dataTransfer.setData("text/plain", JSON.stringify(item));
    e.dataTransfer.setData("section", section);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const itemStr = e.dataTransfer.getData("text/plain");
    let item: any = itemStr;
    try {
      item = JSON.parse(itemStr);
    } catch (err) {
      // keep as string
    }
    const section = e.dataTransfer.getData("section") as "type" | "activity";
    const item = JSON.parse(itemStr);

    if (section === "type") {
      renderTaskCard(item);
    } else if (section === "activity") {
      if (!selectedType) {
        let base = "New Type",
          i = 1,
          name = base;
        while (taskCards.some((card) => card.type.name === name)) {
          name = `${base} ${i++}`;
        }
        setTypeItems((prev) => [...prev, { id: String(Date.now()), name }]);
        renderTaskCard(name);
      }
      if (selectedType) {
        // item may be string or Activity object
        const activityObj: Activity =
          typeof item === "string"
            ? { id: String(Date.now()), name: item }
            : { id: String(item.id), name: String(item.name) };
        appendActivityToCard(selectedType, activityObj);
      }
    }
  };

  const handleCardDrop = (e: React.DragEvent, cardTypeId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const itemStr = e.dataTransfer.getData("text/plain");
    let item: any = itemStr;
    try {
      item = JSON.parse(itemStr);
    } catch (err) {
      // leave as string
    }
    const section = e.dataTransfer.getData("section") as "type" | "activity";
    const item = JSON.parse(itemStr);
    const cardType = typeItems.find((t) => t.id === cardTypeId);
    if (!cardType) return;

    if (section === "type") {
      renderTaskCard(item);
    } else if (section === "activity") {
      setSelectedType(cardType);
      const activityObj: Activity =
        typeof item === "string"
          ? { id: String(Date.now()), name: item }
          : { id: String(item.id), name: String(item.name) };
      appendActivityToCard(cardType, activityObj);
    }
  };

  const moveToTaskCart = () => {
    console.log("Move to task cart clicked");
  };

  // CSS styles as objects
  const styles = {
    container: {
      margin: 0,
      padding: 0,
      boxSizing: "border-box" as const,
      lineHeight: "100%",
      letterSpacing: "0%",
      display: "flex",
      justifyContent: "center",
      backgroundColor: "white",
      fontFamily: "Inter, sans-serif",
    },
    pageContent: {
      position: "relative" as const,
    },
    header: {
      width: "1424.92px",
      height: "36px",
      position: "relative" as const,
      display: "flex",
      justifyContent: "space-between" as const,
    },
    titleSelect: {
      width: "284px",
      height: "29px",
      marginTop: "5px",
      fontFamily: "Inter",
      fontWeight: 500,
      fontSize: "24px",
      border: "none",
      outline: "none",
      cursor: "pointer",
      color: "#000000",
    },
    actions: {
      display: "flex",
      gap: "6px",
    },
    btn: {
      fontFamily: "Inter",
      fontWeight: 500,
      fontSize: "15px",
      borderRadius: "6px",
      height: "35px",
      outline: "none",
      cursor: "pointer",
    },
    btnPrimary: {
      width: "88px",
      background: "rgba(247, 172, 37, 1)",
      color: "white",
      border: "none",
    },
    btnSecondary: {
      width: "130px",
      border: "1px solid #e5e5e5",
      color: "#5c5c5c",
      backgroundColor: "white",
    },
    btnDots: {
      width: "36.62px",
      color: "rgba(92, 92, 92, 1)",
      border: "none",
      backgroundColor: "white",
    },
    containerHeader: {
      width: "1424px",
      height: "1014px",
      marginTop: "11px",
    },
    formHeader: {
      display: "flex",
      marginTop: "27px",
      marginLeft: "26px",
      gap: "9px",
    },
    formField: {
      width: "417px",
      height: "73px",
      fontFamily: "Inter",
      fontWeight: 400,
      fontSize: "16px",
      display: "flex",
      flexDirection: "column" as const,
    },
    formSelect: {
      width: "100%",
      height: "45px",
      border: "1px solid rgba(227, 227, 227, 1)",
      color: "rgba(177, 177, 177, 1)",
      padding: "8px",
      outline: "none",
    },
    mainContainer: {
      display: "flex",
      marginLeft: "26px",
      marginTop: "23px",
      flexWrap: "wrap" as const,
      gap: "9px",
    },
    section: {
      position: "relative" as const,
      display: "flex",
      flexDirection: "column" as const,
      border: "1px solid rgba(231, 231, 231, 1)",
      boxShadow: "0px 4px 8px 3px rgba(159, 159, 159, 0.25)",
      width: "417px",
      height: "856px",
      borderRadius: "8px",
      backgroundColor: "white",
    },
    sectionTitle: {
      fontFamily: "Inter",
      fontWeight: 500,
      fontSize: "18px",
      marginLeft: "20px",
      marginTop: "20px",
      color: "#1d4ed8",
    },
    divider: {
      height: "1px",
      marginTop: "10px",
      borderBottom: "1px solid rgba(231, 231, 231, 1)",
    },
    dropdownLabel: {
      fontFamily: "Inter",
      fontWeight: 400,
      marginTop: "18px",
      marginLeft: "18px",
      color: "black",
      fontSize: "16px",
    },
    dropdownToggle: {
      width: "381px",
      height: "45px",
      marginTop: "11px",
      marginLeft: "18px",
      fontFamily: "Inter",
      fontWeight: 400,
      background: "white",
      fontSize: "16px",
      color: "rgba(177, 177, 177, 1)",
      border: "1px solid rgba(227, 227, 227, 1)",
      display: "flex",
      alignItems: "center",
      padding: "8px 12px",
      cursor: "pointer",
    },
    dropdownInput: {
      fontFamily: "Inter",
      fontWeight: 400,
      fontSize: "16px",
      color: "rgba(177, 177, 177, 1)",
      cursor: "pointer",
      border: "none",
      outline: "none",
      background: "transparent",
      flex: 1,
    },
    searchBar: {
      display: "flex",
      alignItems: "center",
      width: "381px",
      height: "45px",
      padding: "0 10px",
      marginTop: "7px",
      marginLeft: "18px",
      gap: "8px",
      background: "transparent",
      border: "1px solid rgba(227, 227, 227, 1)",
    },
    searchInput: {
      flex: 1,
      border: "none",
      outline: "none",
      fontSize: "12px",
      background: "transparent",
    },
    newInputWrapper: {
      width: "391px",
      height: "35px",
      marginLeft: "18px",
      marginTop: "5px",
      display: "flex",
      justifyContent: "center",
      padding: "6px 0",
    },
    newInput: {
      marginLeft: "-5px",
      width: "341px",
      height: "35px",
      padding: "8px",
      fontSize: "12px",
      border: "1px solid rgba(227, 227, 227, 1)",
      background: "white",
      outline: "none",
    },
    submitBtn: {
      width: "40px",
      height: "35px",
      backgroundColor: "#3c6cf0",
      color: "white",
      border: "none",
      padding: "2px",
      fontSize: "14px",
      cursor: "pointer",
      whiteSpace: "nowrap" as const,
    },
    listItem: {
      width: "381px",
      height: "35px",
      marginTop: "7px",
      marginLeft: "18px",
      color: "rgba(0, 0, 0, 1)",
      padding: "10px 8px",
      fontSize: "13px",
      display: "flex",
      alignItems: "center",
      fontFamily: "Inter",
      fontWeight: 300,
      gap: "8px",
      cursor: "pointer",
      position: "relative" as const,
      transition: "background 0.2s ease-in-out",
    },
    listAddBtn: {
      display: "none",
      background: "none",
      border: "none",
      color: "rgba(14, 58, 122, 1)",
      cursor: "pointer",
      fontSize: "20px",
      transition: "color 0.2s",
    },
    bottomBox: {
      width: "100%",
      position: "absolute" as const,
      background: "rgba(243, 243, 243, 1)",
      height: "85px",
      borderRadius: "8px",
      display: "flex",
      top: "771px",
    },
    arrowContainer: {
      height: "856px",
      width: "60px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    },
    arrowButton: {
      height: "60px",
      width: "100%",
      borderRadius: "50%",
      boxShadow: "0px 4px 4px 0px rgba(115, 115, 115, 0.25)",
      background: "rgba(244, 249, 255, 1)",
      color: "rgba(23, 99, 208, 1)",
      display: "flex",
      fontWeight: 600,
      fontFamily: "Inter",
      fontSize: "24px",
      textAlign: "center" as const,
      justifyContent: "center",
      alignItems: "center",
      marginLeft: "4px",
      marginRight: "4px",
      cursor: "pointer",
      border: "none",
    },
    siteSection: {
      position: "relative" as const,
      display: "flex",
      flexDirection: "column" as const,
      border: "1px solid rgba(231, 231, 231, 1)",
      boxShadow: "0px 4px 8px 3px rgba(159, 159, 159, 0.25)",
      width: "468px",
      height: "856px",
      borderRadius: "8px",
      background: "rgba(244, 249, 255, 1)",
    },
    taskCard: {
      backgroundColor: "white",
      minHeight: "120px",
      marginRight: "20px",
      marginLeft: "20px",
      marginTop: "10px",
      marginBottom: "14px",
      borderRadius: "4px",
      width: "420px",
      cursor: "pointer",
      transition: "all 0.2s ease-in-out",
    },
    taskCardHeader: {
      height: "45px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      paddingTop: "10px",
      paddingLeft: "10px",
      paddingRight: "10px",
      borderBottom: "1px solid rgba(227, 227, 227, 1)",
    },
    taskTypeTitle: {
      fontFamily: "Inter",
      fontWeight: 600,
      fontSize: "15px",
      color: "#1d4ed8",
    },
    removeBtn: {
      background: "none",
      border: "none",
      color: "black",
      fontSize: "16px",
      cursor: "pointer",
      padding: "4px",
      lineHeight: 1,
    },
    taskCardBody: {
      padding: "10px",
      minHeight: "60px",
      display: "flex",
      flexWrap: "wrap" as const,
      alignContent: "flex-start" as const,
    },
    activityChip: {
      marginLeft: "3px",
      display: "inline-flex",
      alignItems: "center",
      backgroundColor: "#f1f5f9",
      color: "black",
      padding: "6px 12px",
      margin: "1px",
      borderRadius: "20px",
      fontSize: "10px",
      fontWeight: 300,
      position: "relative" as const,
      border: "1px solid rgba(227, 227, 227, 1)",
      fontFamily: "Inter",
    },
    removeChip: {
      background: "none",
      border: "none",
      color: "black",
      marginLeft: "8px",
      cursor: "pointer",
      fontSize: "10px",
      padding: "0",
      lineHeight: 1,
    },
    buttonsContainer: {
      width: "190px",
      marginTop: "25px",
      marginLeft: "228px",
      gap: "10px",
      display: "flex",
    },
    cancelBtn: {
      width: "100px",
      fontFamily: "Inter",
      fontWeight: 500,
      fontSize: "15px",
      height: "36px",
      padding: "9.99px 6px 9.99px 6px",
      background: "rgba(23, 99, 208, 1)",
      color: "white",
      border: "none",
      borderRadius: "4px",
      cursor: "pointer",
    },
    submitBtnFinal: {
      width: "100px",
      fontFamily: "Inter",
      fontWeight: 500,
      fontSize: "15px",
      height: "36px",
      padding: "9.99px 6px 9.99px 6px",
      background: "rgba(247, 172, 37, 1)",
      color: "white",
      border: "none",
      borderRadius: "4px",
      cursor: "pointer",
      opacity: taskCards.length === 0 ? 0.6 : 1,
      pointerEvents: (taskCards.length === 0
        ? "none"
        : "auto") as React.CSSProperties["pointerEvents"],
    },
  };
  const [selectedtypeActivity, setSelectedTypeActivity] = useState(
    "Type/Activity Creation"
  );
  return (
    <>
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
      />
      <div className="container mx-auto bg-white dark:bg-gray-900 min-h-screen">
        <div className="flex justify-between items-center mb-1 mt-[-6px]">
          {/* Header */}
          <div className="flex items-center space-x-2">
            <div className="relative type-dropdown">
              <button
                onClick={() => setIsTypeDropdownOpen(!isTypeDropdownOpen)}
                className="flex items-center space-x-2 text-xl font-medium text-black dark:text-gray-100 hover:text-gray-700 dark:hover:text-gray-300"
              >
                <span>{selectedtypeActivity}</span>
                <svg
                  className={`w-4 h-4 text-gray-600 transform transition-transform ${
                    isTypeDropdownOpen ? "rotate-180" : ""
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

              {isTypeDropdownOpen && (
                <div className="absolute left-0 mt-[4px] w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-[#e3e3e3] dark:border-[#e5e5e5] z-50">
                  <div className="py-1">
                    {["Type/Activity Creation", "Task"].map((option) => (
                      <button
                        key={option}
                        onClick={() => {
                          setSelectedTypeActivity(option);
                          setIsTypeDropdownOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${
                          selectedtypeActivity === option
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
            <button className="pl-2 pr-1.5 py-0.5 border bg-[#fafafa]  border-[#E5E5E5] dark:border-[#E5E5E5] rounded-[3px] text-[#5C5C5C] dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center text-xs gap-1">
              <span>Add Filter</span>
              <span className="bg-white text-[#5C5C5C] dark:bg-gray-600 text-[10px] w-3 h-3 flex items-center justify-center rounded-sm">
                +
              </span>
            </button>

            <button className="px-2 py-0.5 gap-1 bg-[#F7AC25] hover:bg-[#E8993F] border border-[#F7AC25] text-white font-medium rounded-[3px] flex items-center text-xs">
              <span>New</span>
              <span className="bg-white text-[8px] text-[#F7AC25] w-2.5 h-2.5 flex items-center justify-center rounded">
                +
              </span>
            </button>

            <button className="px-1.5 py-1 flex items-center bg-[#fafafa] justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </button>
          </div>
        </div>
        <div>
          {/* Container Header */}
          <div className="w-full max-w-full h-auto min-h-screen  mx-2 ">
            {/* Form Header */}
            <div className="grid [grid-template-columns:9fr_9fr_1fr_9fr] gap-2 mt-2 mr-2 ">
              <div className="flex flex-col font-normal text-sm sm:text-[14px] w-full text-black relative">
                <label>Client Name</label>
                <input
                  type="text"
                  placeholder="xyz"
                  style={styles.formSelect}
                  value={
                    JSON.parse(sessionStorage.getItem("poFormData") || "{}")
                      .client || ""
                  }
                  className="`w-full min-h-[34px] sm:min-h-[38px] border border-[#e3e3e3] outline-none appearance-none px-1 placeholder-[#b1b1b1]"
                  readOnly
                />
              </div>
              <div className="flex flex-col font-normal text-sm sm:text-[14px] w-full text-black relative">
                <label>Project</label>
                <input
                  type="text"
                  placeholder="select project"
                  style={styles.formSelect}
                  value={
                    JSON.parse(sessionStorage.getItem("poFormData") || "{}")
                      .project || ""
                  }
                  className="`w-full min-h-[34px] sm:min-h-[38px] border border-[#e3e3e3] outline-none appearance-none px-1 placeholder-[#b1b1b1]"
                  readOnly
                />
              </div>
            </div>

            {/* Main Container */}
            <div className="grid md:[grid-template-columns:9fr_9fr_1fr_9fr] grid-cols-4 mt-4 gap-2 mr-2">
              {/* Create Type Section */}
              <div className="relative  border border-[#E7E7E7] shadow-md  bg-white h-[90vh]">
                <div className="font-medium text-sm ml-2 mt-3 text-[#1763D0] relative w-fit">
                  <div className=" text-sm font-medium text-[#1763D0] border-none bg-transparent outline-none  cursor-pointer  ml-1.5">
                    Create Type
                  </div>
                </div>
                <div className="w-full mt-2.5 border-b border-[#E7E7E7]"></div>

                <div
                  style={{ display: "flex", flexDirection: "column" }}
                  ref={typeDropdownRef}
                >
                  <label className="text-black text-sm mt-1 pl-3.5 font-normal">
                    Type
                  </label>
                  <div
                    onClick={() => toggleDropdown("type")}
                    className="
    w-90%    mx-3 mt-2  font-normal bg-white text-sm text-[#B1B1B1] border border-[#E3E3E3]  flex  items-center  pr-3 pl-2 py-2 cursor-pointer
  "
                  >
                    <input
                      type="text"
                      placeholder="List Type"
                      readOnly
                      className=" w-90% border-0 outline-none bg-transparent flex-1 text-[14px] cursor-pointer  font-normal text-[#B1B1B1]"
                    />
                    <svg
                      className="w-3 h-3 text-[#B1B1B1] pointer-events-none"
                      viewBox="0 0 10 6"
                      fill="currentColor"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <polygon points="0,0 10,0 5,6" />
                    </svg>
                  </div>

                  {dropdownStates.type && (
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
                        </svg>{" "}
                        <input
                          type="text"
                          placeholder="Search Type"
                          value={searchValues.type}
                          onChange={(e) => filterList("type", e.target.value)}
                          className="flex-1 border-none outline-none text-[12px] text-black font-normal bg-transparent placeholder-[#1763D0]"
                        />
                        <span
                          className="text-[#1763D0] font-normal cursor-pointer text-[18px]"
                          title="Add to site task"
                          onClick={(e) => {
                            e.stopPropagation();
                            showInputBar("activity");
                          }}
                        >
                          +
                        </span>
                      </div>

                      {showNewInput.type && (
                        <div className="w-full     flex justify-center px-3 ">
                          <input
                            type="text"
                            placeholder="New Type"
                            value={newItemValues.type}
                            onChange={(e) =>
                              setNewItemValues((prev) => ({
                                ...prev,
                                type: e.target.value,
                              }))
                            }
                            className=" w-full py-2  px-3 text-sm border border-[#E7E7E7] bg-white outline-none"
                            onKeyPress={(e) => {
                              if (e.key === "Enter") addNewItem("type");
                            }}
                          />
                          <button
                            onClick={() => addNewItem("type")}
                            className=" bg-[#1763D0] text-white border-none p-2 text-[14px] cursor-pointer whitespace-nowrap"
                          >
                            Add
                          </button>
                        </div>
                      )}
                      <div className="mx-3">
                        <ul className="list-none p-1 m-0 max-h-[300px] overflow-y-auto border border-[#e7e7e7]  ">
                          {getFilteredItems("type").map((item, index) => (
                            <li
                              key={index}
                              draggable
                              onDragStart={(e) =>
                                handleDragStart(e, item, "type")
                              }
                              className="w-full px-3 py-1 text-black text-[8px] flex items-center  font-light gap-2 cursor-pointer relative transition-colors duration-200 ease-in-out"
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor =
                                  "#f9fafb";
                                const btn = e.currentTarget.querySelector(
                                  ".list-add-btn"
                                ) as HTMLElement;
                                if (btn) btn.style.display = "inline";
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor =
                                  "transparent";
                                const btn = e.currentTarget.querySelector(
                                  ".list-add-btn"
                                ) as HTMLElement;
                                if (btn) btn.style.display = "none";
                              }}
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
                              <span className="flex-1 text-[12px] font-light text-black">
                                {item.name}
                              </span>
                              <button
                                className="list-add-btn"
                                onClick={() => handleAdd("type", item)}
                                style={styles.listAddBtn}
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

              {/* Create Activity Section */}
              <div className="relative  border border-[#E7E7E7] shadow-md  bg-white h-[90vh]">
                <div className="font-medium text-sm ml-2 mt-3 text-[#1763D0] relative w-fit">
                  <div className=" text-sm font-medium text-[#1763D0] border-none bg-transparent outline-none  cursor-pointer  ml-1.5">
                    Create Activity
                  </div>
                </div>
                <div className="w-full mt-2.5 border-b border-[#E7E7E7]"></div>

                <div
                  style={{ display: "flex", flexDirection: "column" }}
                  ref={activityDropdownRef}
                >
                  <label className="text-black text-sm mt-1 pl-3.5 font-normal">
                    Activity
                  </label>
                  <div
                    style={{
                      cursor: selectedType ? "pointer" : "not-allowed",
                      opacity: selectedType ? 1 : 0.6,
                    }}
                    className="
    w-90%   mx-3 mt-2   font-normal bg-white text-sm text-[#B1B1B1] border border-[#E3E3E3]  flex  items-center  pr-3 pl-2 py-2 cursor-pointer
  "
                    onClick={() => selectedType && toggleDropdown("activity")}
                  >
                    <input
                      type="text"
                      placeholder="Create Activity"
                      readOnly
                      disabled={!selectedType}
                      style={{
                        cursor: selectedType ? "pointer" : "not-allowed",
                      }}
                      className=" w-90% border-0 outline-none bg-transparent flex-1 text-[14px] cursor-pointer  font-normal text-[#B1B1B1]"
                    />
                    <svg
                      className="w-3 h-3 text-[#B1B1B1] pointer-events-none"
                      viewBox="0 0 10 6"
                      fill="currentColor"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <polygon points="0,0 10,0 5,6" />
                    </svg>
                  </div>

                  {dropdownStates.activity && selectedType && (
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
                          placeholder="Search"
                          value={searchValues.activity}
                          onChange={(e) =>
                            filterList("activity", e.target.value)
                          }
                          className="flex-1 border-none outline-none text-[12px] text-black font-normal bg-transparent placeholder-[#1763D0]"
                        />
                        <span
                          className="text-[#1763D0] font-normal cursor-pointer text-[18px]"
                          title="Add to site task"
                          onClick={(e) => {
                            e.stopPropagation();
                            showInputBar("activity");
                          }}
                        >
                          +
                        </span>
                      </div>

                      {showNewInput.activity && (
                        <div className="w-full flex justify-center px-3 ">
                          <input
                            type="text"
                            placeholder="New Activity"
                            value={newItemValues.activity}
                            onChange={(e) =>
                              setNewItemValues((prev) => ({
                                ...prev,
                                activity: e.target.value,
                              }))
                            }
                            className=" w-full py-2  px-3 text-sm border border-[#E7E7E7] bg-white outline-none"
                            onKeyPress={(e) => {
                              if (e.key === "Enter") addNewItem("activity");
                            }}
                          />
                          <button
                            onClick={() => addNewItem("activity")}
                            className=" bg-[#1763D0] text-white border-none p-2 text-[14px] cursor-pointer whitespace-nowrap"
                          >
                            Add
                          </button>
                        </div>
                      )}

                      <div className="mx-3">
                        <ul className="list-none p-1 m-0 max-h-[300px] overflow-y-auto border border-[#e7e7e7]  ">
                          {getFilteredItems("activity").map((item, index) => (
                            <li
                              key={index}
                              draggable
                              onDragStart={(e) =>
                                handleDragStart(e, item, "activity")
                              }
                              className="w-full px-3 py-1 text-black text-[8px] flex items-center  font-light gap-2 cursor-pointer relative transition-colors duration-200 ease-in-out"
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor =
                                  "#f9fafb";
                                const btn = e.currentTarget.querySelector(
                                  ".list-add-btn"
                                ) as HTMLElement;
                                if (btn) btn.style.display = "inline";
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor =
                                  "transparent";
                                const btn = e.currentTarget.querySelector(
                                  ".list-add-btn"
                                ) as HTMLElement;
                                if (btn) btn.style.display = "none";
                              }}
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
                              <span className="flex-1 text-[12px] font-light text-black">
                                {item.name}
                              </span>
                              <button
                                className="list-add-btn"
                                onClick={() => handleAdd("activity", item)}
                                style={styles.listAddBtn}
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

              {/* Arrow Container */}
              <div className=" h-[90vh] flex items-center justify-center">
                <div
                  // onClick={moveToTaskCart}
                  className="h-8 w-8 rounded-full  shadow-[0px_4px_4px_0px_rgba(115,115,115,0.25)]
               bg-[#f4f9ff] text-[#1763d0] flex  font-semibold text-[12px]
               text-center justify-center items-center  cursor-pointer"
                >
                  &gt;&gt;
                </div>
              </div>

              {/* Site Task Cart */}
              <div className=" relative   border border-[#e7e7e7] shadow-md  h-[90vh] bg-[#F4F9FF]">
                <div className=" font-medium text-sm ml-2 mt-3 text-blue-700 ">
                  <div className=" text-sm font-medium text-[#1763D0] border-none bg-transparent outline-none  ml-[3px] cursor-pointer">
                    Site Task Cart
                  </div>
                </div>
                <div className="w-full mt-2.5 border-b border-[#E7E7E7]"></div>

                <div
                  className="p-0 overflow-y-auto max-h-[650px]  w-90% mx-3 my-1"
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                >
                  {taskCards.length === 0 ? (
                    <div className="text-center text-[14px] text-[#b1b1b1] p-5  font-thin">
                      Drag items here to create task cards
                    </div>
                  ) : (
                    taskCards.map((card) => (
                      <div
                        key={card.id}
                        style={{
                          border:
                            selectedType === card.type
                              ? "2px solid #1d4ed8"
                              : "1px solid rgba(227, 227, 227, 1)",
                          boxShadow:
                            selectedType === card.type
                              ? "0 0 6px rgba(29, 78, 216, 0.4)"
                              : "none",
                        }}
                        onClick={() => toggleCardSelection(card.type)}
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleCardDrop(e, card.type.id)}
                        onMouseEnter={(e) => {
                          if (selectedType !== card.type) {
                            e.currentTarget.style.backgroundColor = "#f9fafb";
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (selectedType !== card.type) {
                            e.currentTarget.style.backgroundColor = "white";
                          }
                        }}
                        className="h-[120px] mb-[8px]  w-95% cursor-pointer"
                      >
                        <div className="flex justify-between items-center px-2  border-b border-[#E3E3E3]">
                          <div className="text-[12px] text-[#1763D0] font-semibold">
                            {card.type.name}
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeCard(card.type.id);
                            }}
                            className="bg-none border-none text-[#0E3A7A] text-[12px] cursor-pointer  ml-3 font-bold p-1"
                          >
                            ✕
                          </button>
                        </div>

                        <div style={styles.taskCardBody}>
                          {card.activities.length === 0 ? (
                            <div className="text-center text-[14px] text-[#999] pl-[10px]  font-thin mt-[10px]">
                              No activities added yet
                            </div>
                          ) : (
                            card.activities.map((activity) => (
                              <span
                                key={activity.id}
                                className="ml-[3px] inline-flex items-center bg-slate-100 text-black px-2 mx-[1px] rounded-full text-[9px] font-normal relative border border-[#e3e3e3]"
                              >
                                {activity.name}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    removeActivityFromCard(card.type.id, activity.id);
                                  }}
                                  style={styles.removeChip}
                                >
                                  ×
                                </button>
                              </span>
                            ))
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="absolute bottom-0 w-full bg-[#f3f3f3] h-[50px] rounded-sm flex justify-end">
                  <div className="flex justify-end gap-[10px] align-center items-center mr-2">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={handleSubmit}
                        className="px-4 py-1 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1458B8] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        {" "}
                        Submit
                      </button>
                      <button
                        onClick={handleCancel}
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
      </div>
    </>
  );
};

export default TypeActivityCreation;
