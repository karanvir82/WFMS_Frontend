"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

// TypeScript interfaces
interface TaskCard {
    id: string;
    type: string;
    activities: string[];
}

const TypeActivityCreation: React.FC = () => {
    const router = useRouter();
    const BASE_URL =
        process.env.NEXT_PUBLIC_API_BASE_URL || "http://69.62.85.16:8000";
    const { data: session } = useSession();
    const [typeItems, setTypeItems] = useState<string[]>([]);
    const [activityItems, setActivityItems] = useState<string[]>([]);

    const [selectedType, setSelectedType] = useState<string | null>(null);
    const [taskCards, setTaskCards] = useState<TaskCard[]>([]);
    const [dropdownStates, setDropdownStates] = useState<{
        [key: string]: boolean;
    }>({
        type: false,
        activity: false,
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

    // Refs for managing clicks outside dropdowns
    const typeDropdownRef = useRef<HTMLDivElement>(null);
    const activityDropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const returnToProject = sessionStorage.getItem("returnToProject");
        if (returnToProject) {
            // Load any existing type activities
            const savedTypeActivities = sessionStorage.getItem(
                "selectedTypeActivities"
            );
            if (savedTypeActivities) {
                const parsed = JSON.parse(savedTypeActivities);
                const cards: TaskCard[] = Object.entries(parsed).map(
                    ([type, activities]) => ({
                        id: `card-${type}`,
                        type,
                        activities: activities as string[],
                    })
                );
                setTaskCards(cards);
            }
        }
    }, []);

    const handleSubmit = () => {
        console.log("Submit clicked with task cards:", taskCards);

        const typeActivities: { [key: string]: string[] } = {};
        taskCards.forEach((card) => {
            typeActivities[card.type] = card.activities;
        });

        sessionStorage.setItem(
            "selectedTypeActivities",
            JSON.stringify(typeActivities)
        );
        sessionStorage.setItem("preserveTypeActivities", "true");

        sessionStorage.removeItem("returnToProject");

        router.push("/admin/project");
    };

    // Handle clicks outside dropdowns
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                typeDropdownRef.current &&
                !typeDropdownRef.current.contains(event.target as Node)
            ) {
                setDropdownStates((prev) => ({ ...prev, type: false }));
            }
            if (
                activityDropdownRef.current &&
                !activityDropdownRef.current.contains(event.target as Node)
            ) {
                setDropdownStates((prev) => ({ ...prev, activity: false }));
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
            const response = await fetch("http://69.62.85.16:8000/type/all", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const result = await response.json();
            const types = result.data.types.map((t: any) => t.name);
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
            const response = await fetch("http://69.62.85.16:8000/activity/all", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const result = await response.json();
            const activities = result.data.activities.map((a: any) => a.name);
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
            item.toLowerCase().includes(value.toLowerCase())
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
            item.toLowerCase().includes(searchValue.toLowerCase())
        );
    };

    const handleAdd = (section: "type" | "activity", item: string) => {
        if (section === "activity") {
            if (!selectedType) {
                alert("⚠ Please select a task card first.");
                return;
            }
            appendActivityToCard(selectedType, item);
        } else {
            addItemFromList("type", item);
        }
        setDropdownStates((prev) => ({ ...prev, [section]: false }));
    };

    const addItemFromList = (section: "type" | "activity", item: string) => {
        if (section === "type") {
            if (!typeItems.includes(item)) {
                setTypeItems((prev) => [...prev, item]);
            }
            renderTaskCard(item);
        } else {
            if (!selectedType) {
                alert("⚠ Please select a task card first.");
                return;
            }
            if (!activityItems.includes(item)) {
                setActivityItems((prev) => [...prev, item]);
            }
            appendActivityToCard(selectedType, item);
        }
    };

    const addNewItem = (section: "type" | "activity") => {
        const value = newItemValues[section].trim();
        if (!value) return;

        if (section === "type") {
            if (!typeItems.includes(value)) {
                setTypeItems((prev) => [...prev, value]);
            }
            renderTaskCard(value);
        } else {
            if (!activityItems.includes(value)) {
                setActivityItems((prev) => [...prev, value]);
            }
            if (selectedType) {
                appendActivityToCard(selectedType, value);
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
    const renderTaskCard = (type: string) => {
        const existingCard = taskCards.find((card) => card.type === type);
        if (existingCard) {
            if (selectedType !== type) {
                toggleCardSelection(type);
            }
            return;
        }

        const newCard: TaskCard = {
            id: `card-${type}`,
            type,
            activities: [],
        };

        setTaskCards((prev) => [...prev, newCard]);
        toggleCardSelection(type);
    };

    const toggleCardSelection = (type: string) => {
        if (selectedType === type) {
            setSelectedType(null);
        } else {
            setSelectedType(type);
        }
    };

    const appendActivityToCard = (type: string, activity: string) => {
        setTaskCards((prev) =>
            prev.map((card) => {
                if (card.type === type) {
                    if (!card.activities.includes(activity)) {
                        return { ...card, activities: [...card.activities, activity] };
                    }
                }
                return card;
            })
        );
    };

    const removeCard = (type: string) => {
        setTaskCards((prev) => prev.filter((card) => card.type !== type));
        if (selectedType === type) {
            setSelectedType(null);
        }
    };

    const removeActivityFromCard = (type: string, activity: string) => {
        setTaskCards((prev) =>
            prev.map((card) => {
                if (card.type === type) {
                    return {
                        ...card,
                        activities: card.activities.filter((act) => act !== activity),
                    };
                }
                return card;
            })
        );
    };

    // Drag and Drop handlers
    const handleDragStart = (
        e: React.DragEvent,
        item: string,
        section: "type" | "activity"
    ) => {
        e.dataTransfer.setData("text/plain", item);
        e.dataTransfer.setData("section", section);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const item = e.dataTransfer.getData("text/plain");
        const section = e.dataTransfer.getData("section") as "type" | "activity";

        if (section === "type") {
            renderTaskCard(item);
        } else if (section === "activity") {
            if (!selectedType) {
                let base = "New Type",
                    i = 1,
                    name = base;
                while (taskCards.some((card) => card.type === name)) {
                    name = `${base} ${i++}`;
                }
                setTypeItems((prev) => [...prev, name]);
                renderTaskCard(name);
            }
            if (selectedType) {
                appendActivityToCard(selectedType, item);
            }
        }
    };

    const handleCardDrop = (e: React.DragEvent, cardType: string) => {
        e.preventDefault();
        e.stopPropagation();
        const item = e.dataTransfer.getData("text/plain");
        const section = e.dataTransfer.getData("section") as "type" | "activity";

        if (section === "type") {
            renderTaskCard(item);
        } else if (section === "activity") {
            setSelectedType(cardType);
            appendActivityToCard(cardType, item);
        }
    };

    const moveToTaskCart = () => {
        console.log("Move to task cart clicked");
    };

    const handleCancel = () => {
        sessionStorage.removeItem("selectedTypeActivities");
        sessionStorage.removeItem("preserveTypeActivities");

        setTaskCards([]);
        setSelectedType(null);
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
            // top: '74px',
            // left: '272px',
            // width: '1424px',
            // height: '1032px'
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
            margin: "4px 8px 4px 0",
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
            width: "210px",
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
        },
    };

    return (
        <div style={styles.container}>
            <div style={styles.pageContent}>
                {/* Header */}
                <div style={styles.header}>
                    <div>
                        <select style={styles.titleSelect}>
                            <option>Type/Activity Creation</option>
                            <option>Attendance</option>
                        </select>
                    </div>
                    <div style={styles.actions}>
                        <button style={{ ...styles.btn, ...styles.btnSecondary }}>
                            Add Filter +
                        </button>
                        <button style={{ ...styles.btn, ...styles.btnPrimary }}>New</button>
                        <button style={{ ...styles.btn, ...styles.btnDots }}>...</button>
                    </div>
                </div>

                {/* Container Header */}
                <div style={styles.containerHeader}>
                    {/* Form Header */}
                    <div style={styles.formHeader}>
                        <div style={styles.formField}>
                            <label style={{ marginBottom: "8px" }}>Client Name</label>
                            <input
                                type="text"
                                style={styles.formSelect}
                                value={
                                    JSON.parse(sessionStorage.getItem("projectFormData") || "{}")
                                        .client_name || ""
                                }
                                readOnly
                            />
                        </div>
                        <div style={styles.formField}>
                            <label style={{ marginBottom: "8px" }}>Project</label>
                            <input
                                type="text"
                                style={styles.formSelect}
                                value={
                                    JSON.parse(sessionStorage.getItem("projectFormData") || "{}")
                                        .project_name || ""
                                }
                                readOnly
                            />
                        </div>
                    </div>


                    {/* Main Container */}
                    <div style={styles.mainContainer}>
                        {/* Create Type Section */}
                        <div style={styles.section}>
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                }}
                            >
                                <h3 style={styles.sectionTitle}>Create Type</h3>
                                <div style={{ flex: 1 }}></div>
                            </div>
                            <div style={styles.divider}></div>

                            <div
                                style={{ display: "flex", flexDirection: "column" }}
                                ref={typeDropdownRef}
                            >
                                <label style={styles.dropdownLabel}>Type</label>

                                <div
                                    style={styles.dropdownToggle}
                                    onClick={() => toggleDropdown("type")}
                                >
                                    <input
                                        type="text"
                                        placeholder="List Type"
                                        readOnly
                                        style={styles.dropdownInput}
                                    />
                                    <i style={{ fontSize: "12px" }}>▼</i>
                                </div>

                                {dropdownStates.type && (
                                    <div
                                        style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            background: "transparent",
                                            margin: 0,
                                        }}
                                    >
                                        <div style={styles.searchBar}>
                                            <i
                                                style={{
                                                    color: "rgba(14, 58, 122, 1)",
                                                    cursor: "pointer",
                                                    width: "12.83px",
                                                    height: "12.96px",
                                                }}
                                            >
                                                🔍
                                            </i>
                                            <input
                                                type="text"
                                                placeholder="Search"
                                                value={searchValues.type}
                                                onChange={(e) => filterList("type", e.target.value)}
                                                style={styles.searchInput}
                                            />
                                            <i
                                                style={{
                                                    color: "rgba(14, 58, 122, 1)",
                                                    cursor: "pointer",
                                                    fontSize: "16px",
                                                }}
                                                title="Add to site task"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    showInputBar("type");
                                                }}
                                            >
                                                +
                                            </i>
                                        </div>

                                        {showNewInput.type && (
                                            <div style={styles.newInputWrapper}>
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
                                                    style={styles.newInput}
                                                    onKeyPress={(e) => {
                                                        if (e.key === "Enter") addNewItem("type");
                                                    }}
                                                />
                                                <button
                                                    onClick={() => addNewItem("type")}
                                                    style={styles.submitBtn}
                                                >
                                                    Add
                                                </button>
                                            </div>
                                        )}

                                        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                                            {getFilteredItems("type").map((item, index) => (
                                                <li
                                                    key={index}
                                                    draggable
                                                    onDragStart={(e) => handleDragStart(e, item, "type")}
                                                    style={styles.listItem}
                                                    onMouseEnter={(e) => {
                                                        e.currentTarget.style.backgroundColor = "#f9fafb";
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
                                                    <span
                                                        style={{
                                                            marginRight: "8px",
                                                            fontSize: "12px",
                                                            fontWeight: 300,
                                                        }}
                                                    >
                                                        &gt;&gt;
                                                    </span>
                                                    <span
                                                        style={{
                                                            flex: 1,
                                                            fontWeight: 300,
                                                            fontSize: "12px",
                                                            fontFamily: "Inter",
                                                        }}
                                                    >
                                                        {item}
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
                                )}
                            </div>

                            <div style={styles.bottomBox}></div>
                        </div>

                        {/* Create Activity Section */}
                        <div style={styles.section}>
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                }}
                            >
                                <h3 style={styles.sectionTitle}>Create Activity</h3>
                                <div style={{ flex: 1 }}></div>
                            </div>
                            <div style={styles.divider}></div>

                            <div
                                style={{ display: "flex", flexDirection: "column" }}
                                ref={activityDropdownRef}
                            >
                                <label style={styles.dropdownLabel}>Activity</label>

                                <div
                                    style={{
                                        ...styles.dropdownToggle,
                                        cursor: selectedType ? "pointer" : "not-allowed",
                                        opacity: selectedType ? 1 : 0.6,
                                    }}
                                    onClick={() => selectedType && toggleDropdown("activity")}
                                >
                                    <input
                                        type="text"
                                        placeholder="Create Activity"
                                        readOnly
                                        disabled={!selectedType}
                                        style={{
                                            ...styles.dropdownInput,
                                            cursor: selectedType ? "pointer" : "not-allowed",
                                        }}
                                    />
                                    <i style={{ fontSize: "12px" }}>▼</i>
                                </div>

                                {dropdownStates.activity && selectedType && (
                                    <div
                                        style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            background: "transparent",
                                            margin: 0,
                                        }}
                                    >
                                        <div style={styles.searchBar}>
                                            <i
                                                style={{
                                                    color: "rgba(14, 58, 122, 1)",
                                                    cursor: "pointer",
                                                    width: "12.83px",
                                                    height: "12.96px",
                                                }}
                                            >
                                                🔍
                                            </i>
                                            <input
                                                type="text"
                                                placeholder="Search"
                                                value={searchValues.activity}
                                                onChange={(e) => filterList("activity", e.target.value)}
                                                style={styles.searchInput}
                                            />
                                            <i
                                                style={{
                                                    color: "rgba(14, 58, 122, 1)",
                                                    cursor: "pointer",
                                                    fontSize: "16px",
                                                }}
                                                title="Add to site task"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    showInputBar("activity");
                                                }}
                                            >
                                                +
                                            </i>
                                        </div>

                                        {showNewInput.activity && (
                                            <div style={styles.newInputWrapper}>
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
                                                    style={styles.newInput}
                                                    onKeyPress={(e) => {
                                                        if (e.key === "Enter") addNewItem("activity");
                                                    }}
                                                />
                                                <button
                                                    onClick={() => addNewItem("activity")}
                                                    style={styles.submitBtn}
                                                >
                                                    Add
                                                </button>
                                            </div>
                                        )}

                                        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                                            {getFilteredItems("activity").map((item, index) => (
                                                <li
                                                    key={index}
                                                    draggable
                                                    onDragStart={(e) =>
                                                        handleDragStart(e, item, "activity")
                                                    }
                                                    style={styles.listItem}
                                                    onMouseEnter={(e) => {
                                                        e.currentTarget.style.backgroundColor = "#f9fafb";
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
                                                    <span
                                                        style={{
                                                            marginRight: "8px",
                                                            fontSize: "12px",
                                                            fontWeight: 300,
                                                        }}
                                                    >
                                                        &gt;&gt;
                                                    </span>
                                                    <span
                                                        style={{
                                                            flex: 1,
                                                            fontWeight: 300,
                                                            fontSize: "12px",
                                                            fontFamily: "Inter",
                                                        }}
                                                    >
                                                        {item}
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
                                )}
                            </div>

                            <div style={styles.bottomBox}></div>
                        </div>

                        {/* Arrow Container */}
                        <div style={styles.arrowContainer}>
                            <button style={styles.arrowButton} onClick={moveToTaskCart}>
                                &gt;&gt;
                            </button>
                        </div>

                        {/* Site Task Cart */}
                        <div style={styles.siteSection}>
                            <h3 style={styles.sectionTitle}>Site Task Cart</h3>
                            <div style={styles.divider}></div>

                            <div
                                style={{
                                    flex: 1,
                                    padding: "10px 0",
                                    overflow: "auto",
                                    maxHeight: "650px",
                                }}
                                onDragOver={handleDragOver}
                                onDrop={handleDrop}
                            >
                                {taskCards.length === 0 ? (
                                    <div
                                        style={{
                                            display: "flex",
                                            justifyContent: "center",
                                            alignItems: "center",
                                            height: "200px",
                                            color: "rgba(177, 177, 177, 1)",
                                            fontSize: "16px",
                                            fontFamily: "Inter",
                                        }}
                                    >
                                        Drag items here to create task cards
                                    </div>
                                ) : (
                                    taskCards.map((card) => (
                                        <div
                                            key={card.id}
                                            style={{
                                                ...styles.taskCard,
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
                                            onDrop={(e) => handleCardDrop(e, card.type)}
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
                                        >
                                            <div style={styles.taskCardHeader}>
                                                <span style={styles.taskTypeTitle}>{card.type}</span>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        removeCard(card.type);
                                                    }}
                                                    style={styles.removeBtn}
                                                >
                                                    ✕
                                                </button>
                                            </div>

                                            <div style={styles.taskCardBody}>
                                                {card.activities.length === 0 ? (
                                                    <div
                                                        style={{
                                                            color: "rgba(177, 177, 177, 1)",
                                                            fontSize: "12px",
                                                            fontFamily: "Inter",
                                                            fontStyle: "italic",
                                                        }}
                                                    >
                                                        No activities added yet
                                                    </div>
                                                ) : (
                                                    card.activities.map((activity, index) => (
                                                        <span key={index} style={styles.activityChip}>
                                                            {activity}
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    removeActivityFromCard(card.type, activity);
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

                            <div
                                style={{
                                    width: "100%",
                                    position: "absolute",
                                    background: "rgba(243, 243, 243, 1)",
                                    height: "85px",
                                    borderRadius: "8px",
                                    display: "flex",
                                    bottom: "0px",
                                }}
                            >
                                <div style={styles.buttonsContainer}>
                                    <button onClick={handleCancel} style={styles.cancelBtn}>
                                        Cancel
                                    </button>
                                    <button onClick={handleSubmit} style={styles.submitBtnFinal}>
                                        Submit
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TypeActivityCreation;