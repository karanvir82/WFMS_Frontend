"use client";
import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useType } from "@/hooks/useType";
import { useCreateType } from "@/hooks/useType";
import { useActivity, useCreateActivity } from "@/hooks/useActivity";
import { useAuthSession } from "@/hooks/useAuthSession";
import { toast } from "sonner";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumb";
import {
  poFormHref,
  poFormLabel,
  poTabelHref,
  poTabelLabel,
  projectCreationHref,
  projectCreationLabel,
} from "@/utils/breadCrumbsConstant";

// TypeScript interfaces
interface TaskCard {
  id: string;
  type: string; // type name
  typeId?: string; // type id (optional)
  activities: Activity[];
}

interface Activity {
  id: string;
  name: string;
  amount?: number;
}

const TypeActivityCreation: React.FC = () => {
  const router = useRouter();
  const { token, userInfo, status: sessionStatus } = useAuthSession();

  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [taskCards, setTaskCards] = useState<TaskCard[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [selectedActivityForModal, setSelectedActivityForModal] =
    useState<Activity | null>(null);
  const [activityAmount, setActivityAmount] = useState<string>("");

  // Refs for managing clicks outside dropdowns
  const typeDropdownRef = useRef<HTMLDivElement>(null);
  const activityDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // const returnToProject = sessionStorage.getItem("returnToProject");
    const returnToPOForm = sessionStorage.getItem("returnToPOForm");

    if (returnToPOForm) {
      // Load any existing type activities
      const savedTypeActivities = sessionStorage.getItem(
        "selectedTypeActivities"
      );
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
                    amount: a.amount ? Number(a.amount) : undefined,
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

  const handleSubmit = async () => {
    if (taskCards.length === 0) return;
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 300));

    const typeActivities: {
      [key: string]: {
        typeId?: string;
        activities: { id: string; name: string; amount?: number }[];
        totalAmount: number;
      };
    } = {};

    taskCards.forEach((card) => {
      // Calculate total amount for this card
      const totalAmount = card.activities.reduce(
        (sum, a) => sum + (a.amount || 0),
        0
      );

      typeActivities[card.type] = {
        typeId: card.typeId,
        activities: card.activities.map((a) => ({
          id: a.id,
          name: a.name,
          amount: a.amount,
        })),
        totalAmount, //
      };
    });

    console.log("Saving typeActivities:", typeActivities);

    sessionStorage.setItem(
      "selectedTypeActivities",
      JSON.stringify(typeActivities)
    );

    router.push("/admin/po/PoForm");
    setIsSubmitting(false);
  };

  // Add this useEffect after your existing useEffects
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowNewInput({
          type: false,
          activity: false,
        });
      }
    };

    document.addEventListener("keydown", handleEscapeKey);

    return () => {
      document.removeEventListener("keydown", handleEscapeKey);
    };
  }, []);

  const handleCancel = (e?: React.MouseEvent) => {
    if (isDirty) {
      if (e) e.preventDefault();
      setShowConfirmModal(true);
    } else {
      sessionStorage.removeItem("selectedTypeActivities");
      sessionStorage.removeItem("preserveTypeActivities");
      sessionStorage.removeItem("returnToPOForm");
      setTaskCards([]);
      setSelectedType(null);
      router.push("/admin/po/PoTable");
    }
  };

  const handleConfirmLeave = () => {
    setShowConfirmModal(false);
    sessionStorage.removeItem("selectedTypeActivities");
    sessionStorage.removeItem("preserveTypeActivities");
    sessionStorage.removeItem("returnToPOForm");
    setTaskCards([]);
    setSelectedType(null);
    router.push("/admin/po/PoTable");
  };

  const handleCancelLeave = () => {
    setShowConfirmModal(false);
  };

  const { data: typedata } = useType(sessionStatus === "authenticated");

  const typeItems = Array.isArray(typedata?.data?.types)
    ? typedata.data.types.map((t) => ({
        id: String(t.id),
        name: t.name,
      }))
    : [];

  const { data: activityData } = useActivity(sessionStatus === "authenticated");

  const activityItems = Array.isArray(activityData?.data?.activities)
    ? activityData.data.activities.map((a) => ({
        id: String(a.id),
        name: a.name,
      }))
    : [];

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
        toast.info("Please select a task card first.");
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
    // Removed setDropdownStates to keep dropdowns open
  };
  const { mutate: createTypeMutation } = useCreateType({});
  const { mutate: createActivityMutation } = useCreateActivity({});
  const addItemFromList = (section: "type" | "activity", item: Activity) => {
    if (section === "type") {
      renderTaskCard(item); // Use the clicked type to create/show its card
    } else {
      if (!selectedType) {
        toast.info("Please select a task card first.");
        return;
      }
      appendActivityToCard(selectedType, item); // Use clicked activity inside the card
    }
  };

  const addNewItem = (section: "type" | "activity") => {
    const value = newItemValues[section].trim();
    if (!value) return;

    if (section === "type") {
      if (typeItems.some((t) => t.name.toLowerCase() === value.toLowerCase())) {
        toast.info("This type already exists.");
        return;
      }

      //  Call API to create type — no auto-add to task cart
      createTypeMutation(value, {
        onSuccess: () => {
          setNewItemValues((prev) => ({ ...prev, type: "" }));
          setShowNewInput((prev) => ({ ...prev, type: false }));
        },
        onError: (err: any) => {
          toast.error(err.message || "Failed to create type");
        },
      });
    } else {
      if (!selectedType) {
        toast.info(
          "Please select a task card first before creating an activity."
        );
        return;
      }

      if (
        activityItems.some((a) => a.name.toLowerCase() === value.toLowerCase())
      ) {
        toast.info("This activity already exists.");
        return;
      }

      // Call API to create activity — no auto-add to task cart
      createActivityMutation(value, {
        onSuccess: () => {
          setNewItemValues((prev) => ({ ...prev, activity: "" }));
          setShowNewInput((prev) => ({ ...prev, activity: false }));
          toast.success("Activity created successfully");
        },
        onError: (err: any) => {
          toast.error(err.message || "Failed to create activity");
        },
      });
    }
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

  const toggleCardSelection = (type: string) => {
    if (selectedType === type) {
      setSelectedType(null);
    } else {
      setSelectedType(type);
    }
  };

  const appendActivityToCard = (type: string, activity: Activity) => {
    setTaskCards((prev) =>
      prev.map((card) => {
        if (card.type === type) {
          // Check if activity already exists in this card
          const isDuplicate = card.activities.some(
            (existingActivity) =>
              existingActivity.name.toLowerCase() ===
              activity.name.toLowerCase()
          );

          if (isDuplicate) {
            toast.info(
              ` Activity "${activity.name}" is already added to this task card.`
            );
            return card;
          }

          return { ...card, activities: [...card.activities, activity] };
        }
        return card;
      })
    );
  };

  const removeCard = (type: string) => {
    setTaskCards((prev) => prev.filter((card) => card.type !== type));
    if (selectedType === type) {
      setSelectedType(null);
      setShowActivityModal(false);
    }
  };

  const removeActivityFromCard = (
    type: string,
    activity: Activity | string
  ) => {
    const activityId = typeof activity === "string" ? undefined : activity.id;
    setTaskCards((prev) =>
      prev.map((card) => {
        if (card.type === type) {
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

  const [selectedtypeActivity, setSelectedTypeActivity] =
    useState("Project Creation");
  return (
    <>
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
      />
      <div className="container mx-auto bg-white dark:bg-gray-900 pb-1.5 ">
        <div className="flex justify-between items-center mb-1 mt-[-10px]">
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
                    {["Project Creation", "Task"].map((option) => (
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
            <Breadcrumbs
              items={[
                { label: poTabelLabel, href: poTabelHref },
                { label: poFormLabel, href: poFormHref },
                { label: projectCreationLabel, href: projectCreationHref },
              ]}
            />

            {/* <button className="px-1.5 py-1 flex items-center bg-[#fafafa] justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </button> */}
          </div>
        </div>
        <div>
          {/* Container Header */}
          <div className="w-full max-w-full h-auto   mx-2 ">
            {/* Form Header */}
            <div className="grid grid-cols-3 gap-2 mt-2 mr-2 ">
              <div className="flex flex-col font-normal text-sm sm:text-[14px] w-full text-black relative">
                <label>Client Name</label>
                <input
                  type="text"
                  placeholder="xyz"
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
                  value={
                    JSON.parse(sessionStorage.getItem("poFormData") || "{}")
                      .project || ""
                  }
                  className="`w-full min-h-[34px] sm:min-h-[38px] border border-[#e3e3e3] outline-none appearance-none px-1 placeholder-[#b1b1b1]"
                  readOnly
                />
              </div>

              <div className="flex flex-col font-normal text-sm sm:text-[14px] w-full text-black relative">
                <label>Circle</label>
                <input
                  type="text"
                  placeholder="select circle"
                  value={
                    JSON.parse(sessionStorage.getItem("poFormData") || "{}")
                      .circle || ""
                  }
                  className="`w-full min-h-[34px] sm:min-h-[38px] border border-[#e3e3e3] outline-none appearance-none px-1 placeholder-[#b1b1b1]"
                  readOnly
                />
              </div>
            </div>

            {/* Main Container */}
            <div className="grid md:[grid-template-columns:9fr_9fr_1fr_9fr] grid-cols-4 mt-4 gap-2 mr-2">
              {/* Create Type Section */}
              <div className="relative  border border-[#E7E7E7] shadow-md  bg-white h-[75vh]">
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
                  {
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
                            showInputBar("type");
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
                              <span
                                className="flex-1 text-[12px] font-light text-black"
                                onClick={() => handleAdd("type", item)}
                              >
                                {item.name}
                              </span>
                              <button
                                className="list-add-btn hidden bg-transparent border-none text-[20px] text-[#0e3a7a] cursor-pointer transition-colors duration-200 hover:text-[#1a4fa0]"
                                onClick={() => handleAdd("type", item)}
                              >
                                +
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  }
                </div>
              </div>

              {/* Create Activity Section */}
              <div className="relative  border border-[#E7E7E7] shadow-md  bg-white h-[75vh]">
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
                  {selectedType && (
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

                      {showActivityModal && selectedActivityForModal && (
                        <div className="mx-3 my-0.5 p-1 border border-[#e3e3e3]  bg-white animate-fadeIn">
                          <div className="flex flex-col space-y-1">
                            <label className="text-xs font-medium text-gray-700">
                              Activity
                            </label>
                            <input
                              type="text"
                              value={selectedActivityForModal.name}
                              readOnly
                              className="w-full border border-[#e3e3e3] px-1 py-1 text-xs "
                            />

                            <label className="text-xs font-medium text-gray-700">
                              Price
                            </label>
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                placeholder="Enter Activity Amount"
                                value={activityAmount}
                                onChange={(e) =>
                                  setActivityAmount(e.target.value)
                                }
                                className="flex-1 border border-[#e3e3e3]  px-1 py-1 text-xs outline-none"
                              />
                              <button
                                onClick={() => {
                                  if (!activityAmount) {
                                    toast.info("Please enter an amount");
                                    return;
                                  }

                                  appendActivityToCard(selectedType!, {
                                    id: selectedActivityForModal.id,
                                    name: selectedActivityForModal.name,
                                    amount: Number(activityAmount),
                                  });

                                  setShowActivityModal(false);
                                }}
                                className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                              >
                                Submit
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="mx-3">
                        <ul className="list-none p-1 m-0 max-h-[300px] overflow-y-auto border border-[#e7e7e7]  ">
                          {getFilteredItems("activity").map((item, index) => (
                            <li
                              key={index}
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
                              <span
                                className="flex-1 text-[12px] font-light text-black"
                                onClick={(e) => {
                                  e.stopPropagation();

                                  // Ensure a type card is selected
                                  if (!selectedType) {
                                    toast.info(
                                      "Please select a task card first."
                                    );
                                    return;
                                  }

                                  // Find the selected type card
                                  const selectedCard = taskCards.find(
                                    (card) => card.type === selectedType
                                  );

                                  // Check if the activity already exists in that card
                                  const alreadyExists =
                                    selectedCard?.activities.some(
                                      (a) =>
                                        a.name.split(" (₹")[0].toLowerCase() ===
                                        item.name.toLowerCase()
                                    );

                                  if (alreadyExists) {
                                    toast.info(
                                      `Activity "${item.name}" is already added to "${selectedType}".`
                                    );
                                    return; // Prevent opening modal
                                  }

                                  //  If not added, open modal to enter price
                                  setSelectedActivityForModal(item);
                                  setActivityAmount("");
                                  setShowActivityModal(true);
                                }}
                              >
                                {item.name}
                              </span>
                              <button
                                className="list-add-btn hidden bg-transparent border-none text-[20px] text-[#0e3a7a] cursor-pointer transition-colors duration-200 hover:text-[#1a4fa0]"
                                onClick={(e) => {
                                  e.stopPropagation();

                                  // Ensure a type card is selected
                                  if (!selectedType) {
                                    toast.info(
                                      "Please select a task card first."
                                    );
                                    return;
                                  }

                                  // Find the selected type card
                                  const selectedCard = taskCards.find(
                                    (card) => card.type === selectedType
                                  );

                                  // Check if the activity already exists in that card
                                  const alreadyExists =
                                    selectedCard?.activities.some(
                                      (a) =>
                                        a.name.split(" (₹")[0].toLowerCase() ===
                                        item.name.toLowerCase()
                                    );

                                  if (alreadyExists) {
                                    toast.info(
                                      ` Activity "${item.name}" is already added to "${selectedType}".`
                                    );
                                    return;
                                  }

                                  setSelectedActivityForModal(item);
                                  setActivityAmount("");
                                  setShowActivityModal(true);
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

              {/* Arrow Container */}
              <div className=" h-[75vh] flex items-center justify-center">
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
              {/* Site Task Cart */}
              <div className="relative border border-[#e7e7e7] shadow-md h-[75vh] bg-[#F4F9FF] flex flex-col">
                <div className="font-medium text-sm ml-2 mt-3 text-blue-700">
                  <div className="text-sm font-medium text-[#1763D0] border-none bg-transparent outline-none ml-[3px] cursor-pointer">
                    Site Task Cart
                  </div>
                </div>
                <div className="w-full mt-2.5 border-b border-[#E7E7E7]"></div>

                {/* Scrollable content area */}
                <div className="flex-1 overflow-y-auto px-3 my-1 pb-16">
                  {" "}
                  {/* Added pb-16 for button space */}
                  {taskCards.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-500">
                      <svg
                        className="w-12 h-12 mb-2 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0H4"
                        />
                      </svg>
                      <p className="text-sm">No task cards added yet</p>
                      <p className="text-xs mt-1">
                        Select types from the left panel to get started
                      </p>
                    </div>
                  ) : (
                    taskCards.map((card) => {
                      const totalAmount = card.activities.reduce(
                        (sum, a) => sum + (a.amount || 0),
                        0
                      );

                      return (
                        <div
                          key={card.id}
                          onClick={() => toggleCardSelection(card.type)}
                          className={`w-full mb-2 cursor-pointer rounded-md border transition-all duration-200 bg-white
              ${
                selectedType === card.type
                  ? "border-blue-600 shadow-md shadow-blue-200"
                  : "border-gray-200 hover:bg-gray-50"
              }`}
                        >
                          {/* Header */}
                          <div className="flex justify-between items-center px-2 py-1 border-b border-[#e3e3e3]">
                            <div className="text-[13px] font-semibold text-[#0E3A7A]">
                              {card.type}
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeCard(card.type);
                              }}
                              className="text-[#0E3A7A] text-[13px] font-bold hover:text-red-600 transition-colors"
                            >
                              ✕
                            </button>
                          </div>

                          {/* Activities List */}
                          <div className="px-2 min-h-[60px] ">
                            {card.activities.length === 0 ? (
                              <div className="text-[13px] text-gray-400 font-light mt-1 pl-2">
                                No activities added yet
                              </div>
                            ) : (
                              <div className="">
                                {card.activities.map((activity, index) => (
                                  <div
                                    key={index}
                                    className="flex justify-between items-center text-[12px] text-black "
                                  >
                                    <span className="truncate flex-1 mr-2">
                                      {activity.name}
                                    </span>
                                    <div className="flex items-center gap-2">
                                      <span className="text-gray-700 font-medium whitespace-nowrap">
                                        ₹{" "}
                                        {activity.amount?.toLocaleString() || 0}
                                      </span>
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          removeActivityFromCard(
                                            card.type,
                                            activity
                                          );
                                        }}
                                        className="text-sm font-normal text-black hover:text-red-600 transition-colors"
                                      >
                                        ×
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Total Amount Section */}
                          <div className="flex justify-between items-center border-t border-gray-200 px-2 py-1 text-[12px] font-semibold text-[#0E3A7A]  rounded-b-md">
                            <span>Total Amount</span>
                            <span>₹ {totalAmount.toLocaleString()}</span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Fixed button container - now properly positioned */}
                <div className="absolute bottom-0 left-0 right-0 bg-[#f3f3f3] border-t border-[#e3e3e3] py-2 px-3">
                  <div className="flex justify-end gap-3">
                    <button
                      onClick={handleSubmit}
                      disabled={taskCards.length === 0 || isSubmitting}
                      className={`px-4 py-1.5 text-sm font-medium text-white bg-[#1763D0] border border-transparent rounded-md hover:bg-[#1458B8] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors ${
                        taskCards.length === 0 || isSubmitting
                          ? "opacity-50 cursor-not-allowed"
                          : ""
                      }`}
                    >
                      {isSubmitting ? "SUBMITTING..." : "SUBMIT"}
                    </button>
                    <button
                      onClick={handleCancel}
                      className="px-4 py-1.5 text-sm font-medium text-black dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-offset-2 focus:ring-black transition-colors"
                    >
                      CANCEL
                    </button>
                        <ConfirmModal
                          open={showConfirmModal}
                          onConfirm={handleConfirmLeave}
                          onCancel={handleCancelLeave}
                          message="You have unsaved changes. Are you sure you want to leave?"
                        />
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


const ConfirmModal = ({ open, onConfirm, onCancel, message }: { open: boolean, onConfirm: () => void, onCancel: () => void, message: string }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
      <div className="bg-white rounded-lg shadow-lg p-6 w-90">
       <h2 className="text-xl text-black font-medium">Unsaved Changes</h2>
         <div className="mb-4 mt-3 text-gray-900 text-base">{message}</div>
        <div className="flex justify-end gap-2">
          <button onClick={onCancel} className="px-4 py-1 rounded bg-gray-200 text-gray-700">No</button>
          <button onClick={onConfirm} className="px-4 py-1 rounded bg-red-600 text-white">Yes</button>
        </div>
      </div>
    </div>
  );
}; 