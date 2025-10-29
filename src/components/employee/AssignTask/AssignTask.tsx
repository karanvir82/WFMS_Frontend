"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Grid, List, MoreVertical, ChevronDown, X } from "lucide-react";

// Types
interface Task {
  id: number;
  site: {
    name: string;
  };
  project: {
    name: string;
  };
  circle?: {
    name: string;
  };
  type: {
    id: number;
    name: string;
    activity: { name: string }[];
  }[];
  status: string;
}

interface Props {
  task: Task;
  handleAcceptTask: (taskId: number) => void;
  handleStartTask: (taskId: number) => void;
  handleEndWork: (taskId: number, statusCode: number, remarks: string) => void;
}

interface OpenTask {
  id: string;
  startDate: string;
  project: string;
  siteId: string;
  type: string;
  status: "WIP" | "Completed" | "Pending";
}

interface PO {
  id: number;
  po_number: string;
}

interface Client {
  id: number;
  company_name: string;
  display_name: string;
}

interface Project {
  id: number;
  name: string;
  client_id: number;
}

interface Circle {
  id: number;
  name: string;
  code: string;
}

interface Site {
  id: number;
  name: string;
}

interface Type {
  id: number;
  name: string;
}

interface Activity {
  id: number;
  name: string;
  type_id: number;
}

interface FormData {
  po: string;
  client: string;
  project: string;
  circle: string;
  siteId: string;
  type: string;
  activity: string;
  remark: string;
}

// End Work Modal Component
const EndWorkModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (statusCode: number, remarks: string) => void;
  taskName: string;
}> = ({ isOpen, onClose, onSubmit, taskName }) => {
  const [statusCode, setStatusCode] = useState<number>(5); // Default to COMPLETED
  const [remarks, setRemarks] = useState("");

  const statusOptions = [
    { code: 3, name: "WIP" },
    { code: 4, name: "ACCESS ISSUE" },
    { code: 5, name: "COMPLETED" },
    { code: 6, name: "REVISIT" },
    { code: 7, name: "REJECTED" },
  ];

  const handleSubmit = () => {
    onSubmit(statusCode, remarks);
    onClose();
    setRemarks("");
    setStatusCode(5);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">End Work</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-4">
            Task: <span className="font-medium">{taskName}</span>
          </p>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              value={statusCode}
              onChange={(e) => setStatusCode(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {statusOptions.map((option) => (
                <option key={option.code} value={option.code}>
                  {option.name}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Remarks
            </label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Enter your remarks..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md h-24 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm border border-gray-300 rounded-md text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
};

const TaskDashboard: React.FC = () => {
  const [assignedTasks, setAssignedTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { data: session } = useSession();
  const BASE_URL =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://31.97.62.78:8000/";

  const [endWorkModal, setEndWorkModal] = useState<{
    isOpen: boolean;
    taskId: number | null;
    taskName: string;
  }>({
    isOpen: false,
    taskId: null,
    taskName: "",
  });

  // Self Assign Form States
  const [formData, setFormData] = useState<FormData>({
    po: "",
    client: "",
    project: "",
    circle: "",
    siteId: "",
    type: "",
    activity: "",
    remark: "",
  });

  // Selected IDs state (for API calls and submission)
  const [selectedIds, setSelectedIds] = useState({
    poId: null as number | null,
    clientId: null as number | null,
    projectId: null as number | null,
    circleId: null as number | null,
    siteId: null as number | null,
    typeId: null as number | null,
    activityId: null as number | null,
  });

  // Dropdown options state
  const [options, setOptions] = useState({
    pos: [] as PO[],
    clients: [] as Client[],
    projects: [] as Project[],
    circles: [] as Circle[],
    sites: [] as Site[],
    types: [] as Type[],
    activities: [] as Activity[],
  });

  // Loading states
  const [apiLoading, setApiLoading] = useState({
    pos: false,
    clients: false,
    projects: false,
    circles: false,
    sites: false,
    types: false,
    activities: false,
    submitting: false,
  });

  const [selectedPage, setSelectedPage] = useState("Assign Task");
  const [activeTab, setActiveTab] = useState("upcoming");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [openTaskTab, setOpenTaskTab] = useState("open");

  const openTasks: OpenTask[] = [
    {
      id: "1",
      startDate: "02-07-2025",
      project: "NOKIA-MH-RJIO-GPON",
      siteId: "I-MUM-MUMB-FSA-0958",
      type: "BEVERLY ROYAL",
      status: "WIP",
    },
    {
      id: "2",
      startDate: "03-07-2025",
      project: "ERIC-HP-AIR-5G",
      siteId: "I-HP-NCHR-ENB-9016",
      type: "Babha Nagar Kinnour",
      status: "WIP",
    },
    {
      id: "3",
      startDate: "14-06-2025",
      project: "NOKIA-MH-RJIO-GPON",
      siteId: "I-MU-MUMB-FSA-0404",
      type: "Kalpataru Residency B",
      status: "WIP",
    },
    {
      id: "4",
      startDate: "03-07-2025",
      project: "NOKIA-MH-RJIO-GPON",
      siteId: "I-MU-MUMB-ENB-2938",
      type: "Mahalaxmi Ind Estate",
      status: "WIP",
    },
    {
      id: "5",
      startDate: "03-07-2025",
      project: "NOKIA-MH-RJIO-GPON",
      siteId: "I-MU-MUMB-ENB-2938",
      type: "Mahalaxmi Ind Estate",
      status: "WIP",
    },
  ];

  // API helper function
  const apiCall = async (endpoint: string, options: RequestInit = {}) => {
    try {
      const token = session?.accessToken;
      if (!token) throw new Error("No access token available");

      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      };

      const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("API Error:", error);
      throw error;
    }
  };

  // Fetch functions for Self Assign form
  const fetchPOs = async (projectId: number) => {
    setApiLoading((prev) => ({ ...prev, pos: true }));
    try {
      const response = await apiCall(`/po/rec/${projectId}`);
      setOptions((prev) => ({ ...prev, pos: response.data || [] }));
    } catch (error) {
      console.error("Error fetching POs:", error);
    } finally {
      setApiLoading((prev) => ({ ...prev, pos: false }));
    }
  };

  const fetchClients = async () => {
    setApiLoading((prev) => ({ ...prev, clients: true }));
    try {
      const response = await apiCall("/client/all");
      setOptions((prev) => ({
        ...prev,
        clients: response.data?.clients || [],
      }));
    } catch (error) {
      console.error("Error fetching clients:", error);
    } finally {
      setApiLoading((prev) => ({ ...prev, clients: false }));
    }
  };

  const fetchProjects = async (clientId: number) => {
    setApiLoading((prev) => ({ ...prev, projects: true }));
    try {
      const response = await apiCall(`/project/client/${clientId}`);
      setOptions((prev) => ({ ...prev, projects: response.data || [] }));
    } catch (error) {
      console.error("Error fetching projects:", error);
      setOptions((prev) => ({ ...prev, projects: [] }));
    } finally {
      setApiLoading((prev) => ({ ...prev, projects: false }));
    }
  };

  const fetchCircles = async (projectId: number) => {
    setApiLoading((prev) => ({ ...prev, circles: true }));
    try {
      const response = await apiCall(`/project/circle/${projectId}`);
      setOptions((prev) => ({ ...prev, circles: response.data || [] }));
    } catch (error) {
      console.error("Error fetching circles:", error);
      setOptions((prev) => ({ ...prev, circles: [] }));
    } finally {
      setApiLoading((prev) => ({ ...prev, circles: false }));
    }
  };

  const fetchSites = async (projectId: number) => {
    setApiLoading((prev) => ({ ...prev, sites: true }));
    try {
      const response = await apiCall(`/site/project/${projectId}`);
      setOptions((prev) => ({ ...prev, sites: response.data || [] }));
    } catch (error) {
      console.error("Error fetching sites:", error);
      setOptions((prev) => ({ ...prev, sites: [] }));
    } finally {
      setApiLoading((prev) => ({ ...prev, sites: false }));
    }
  };

  const fetchTypes = async (projectId: number) => {
    setApiLoading((prev) => ({ ...prev, types: true }));
    try {
      const response = await apiCall(`/type/project/${projectId}`);
      setOptions((prev) => ({ ...prev, types: response.data || [] }));
    } catch (error) {
      console.error("Error fetching types:", error);
      setOptions((prev) => ({ ...prev, types: [] }));
    } finally {
      setApiLoading((prev) => ({ ...prev, types: false }));
    }
  };

  const fetchActivities = async (projectId: number, typeId: number) => {
    setApiLoading((prev) => ({ ...prev, activities: true }));
    try {
      const response = await apiCall(
        `/activity/project-type?project_id=${projectId}&type_id=${typeId}`
      );
      setOptions((prev) => ({ ...prev, activities: response.data || [] }));
    } catch (error) {
      console.error("Error fetching activities:", error);
      setOptions((prev) => ({ ...prev, activities: [] }));
    } finally {
      setApiLoading((prev) => ({ ...prev, activities: false }));
    }
  };

  // Load initial data
  useEffect(() => {
    if (session?.accessToken) {
      fetchAssignedTasks();
      fetchClients();
    }
  }, [session?.accessToken]);

  const updateTaskStatus = (taskId: number, newStatus: string) => {
    setAssignedTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === taskId ? { ...task, status: newStatus } : task
      )
    );
  };

  const handleTaskAction = async (taskId: number, nextStatus: number) => {
    const url =
      nextStatus === 1
        ? "/work/accept"
        : nextStatus === 2
          ? "/work/start"
          : "/work/end";

    const res = await fetch(`${BASE_URL}${url}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session?.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ work_id: taskId }),
    });

    if (res.ok) {
      setAssignedTasks((prev) =>
        prev.map((task) =>
          task.id === taskId ? { ...task, status: nextStatus } : task
        )
      );
    }
  };

  // Fetch Assigned Work from API
  const fetchAssignedTasks = async () => {
    if (!session?.accessToken) return;

    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/work/all`, {
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
          "Content-Type": "application/json",
        },
      });
      const json = await res.json();
      setAssignedTasks(json.data.records || []);
    } catch (error) {
      console.error("Failed to fetch assigned tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  // Action Handlers
  const handleAcceptTask = async (taskId: number) => {
    if (!session?.accessToken) return;

    try {
      const res = await fetch(`${BASE_URL}/work/accept/${taskId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
      });

      if (res.ok) {
        updateTaskStatus(taskId, "ACCEPTED");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getCurrentLocation = (): Promise<{
    latitude: string;
    longitude: string;
  }> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation not supported"));
      } else {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            resolve({
              latitude: latitude.toString(),
              longitude: longitude.toString(),
            });
          },
          (err) => reject(err)
        );
      }
    });
  };

  const handleStartTask = async (taskId: number) => {
    if (!session?.accessToken) return;

    try {
      const { latitude, longitude } = await getCurrentLocation();
      const formData = new FormData();

      formData.append("work_id", taskId.toString());
      formData.append("latitude", latitude);
      formData.append("longitude", longitude);
      formData.append(
        "photo",
        new Blob(["dummy"], { type: "image/jpeg" }),
        "dummy.jpg"
      );

      const res = await fetch(`${BASE_URL}/work/start`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: formData,
      });

      if (res.ok) {
        updateTaskStatus(taskId, "WIP");
      }
    } catch (err) {
      console.error("Start work error:", err);
    }
  };

  // Updated handleEndWork function
  const handleEndWork = async (
    taskId: number,
    statusCode: number,
    remarks: string
  ) => {
    if (!session?.accessToken) return;

    try {
      const { latitude, longitude } = await getCurrentLocation();

      const payload = {
        work_id: taskId,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        status: statusCode,
        remarks: remarks || "Task completed",
      };

      const res = await fetch(`${BASE_URL}/work/end`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        // Map status code to status name for UI
        const statusMapping: { [key: number]: string } = {
          3: "WIP",
          4: "ACCESS ISSUE",
          5: "COMPLETED",
          6: "REVISIT",
          7: "REJECTED",
        };
        updateTaskStatus(taskId, statusMapping[statusCode] || "COMPLETED");
      }
    } catch (err) {
      console.error("End work error:", err);
    }
  };

  // Function to open the modal
  const openEndWorkModal = (taskId: number, taskName: string) => {
    setEndWorkModal({
      isOpen: true,
      taskId: taskId,
      taskName: taskName,
    });
  };

  // Function to handle modal submission
  const handleEndWorkSubmit = (statusCode: number, remarks: string) => {
    if (endWorkModal.taskId) {
      handleEndWork(endWorkModal.taskId, statusCode, remarks);
    }
  };

  // Handle input changes with cascading effects for Self Assign form
  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Handle cascading dropdown effects
    switch (field) {
      case "po":
        const selectedPO = options.pos.find((po) => po.po_number === value);
        setSelectedIds((prev) => ({ ...prev, poId: selectedPO?.id || null }));
        break;

      case "client":
        const selectedClient = options.clients.find(
          (client) => client.company_name === value
        );
        if (selectedClient) {
          setSelectedIds((prev) => ({
            ...prev,
            clientId: selectedClient?.id || null,
          }));
          setFormData((prev) => ({ ...prev, project: "" }));
          setSelectedIds((prev) => ({
            ...prev,
            projectId: null,
          }));
          setOptions((prev) => ({
            ...prev,
            projects: [],
          }));
          // Fetch dependent data
          fetchProjects(selectedClient.id);
        }
        break;

      case "project":
        const selectedProject = options.projects.find(
          (project) => project.name === value
        );
        if (selectedProject) {
          setSelectedIds((prev) => ({
            ...prev,
            projectId: selectedProject.id,
          }));
          // Reset dependent fields
          setFormData((prev) => ({
            ...prev,
            po: "",
            circle: "",
            siteId: "",
            type: "",
            activity: "",
          }));
          setSelectedIds((prev) => ({
            ...prev,
            poId: null,
            circleId: null,
            siteId: null,
            typeId: null,
            activityId: null,
          }));
          setOptions((prev) => ({
            ...prev,
            pos: [],
            circles: [],
            sites: [],
            types: [],
            activities: [],
          }));
          // Fetch dependent data
          fetchPOs(selectedProject.id);
          fetchSites(selectedProject.id);
          fetchCircles(selectedProject.id);
          fetchTypes(selectedProject.id);
        }
        break;

      case "circle":
        const selectedCircle = options.circles.find(
          (circle) => circle.name === value
        );
        setSelectedIds((prev) => ({
          ...prev,
          circleId: selectedCircle?.id || null,
        }));
        break;

      case "siteId":
        const selectedSite = options.sites.find((site) => site.name === value);
        setSelectedIds((prev) => ({
          ...prev,
          siteId: selectedSite?.id || null,
        }));
        break;

      case "type":
        const selectedType = options.types.find((type) => type.name === value);
        if (selectedType && selectedIds.projectId) {
          setSelectedIds((prev) => ({ ...prev, typeId: selectedType.id }));
          // Reset activity
          setFormData((prev) => ({ ...prev, activity: "" }));
          setSelectedIds((prev) => ({ ...prev, activityId: null }));
          setOptions((prev) => ({ ...prev, activities: [] }));
          // Fetch activities
          fetchActivities(selectedIds.projectId, selectedType.id);
        }
        break;

      case "activity":
        const selectedActivity = options.activities.find(
          (activity) => activity.name === value
        );
        setSelectedIds((prev) => ({
          ...prev,
          activityId: selectedActivity?.id || null,
        }));
        break;
    }
  };

  // Handle Self Assign form submission
  const handleSelfAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate required fields
    if (
      !selectedIds.poId ||
      !selectedIds.clientId ||
      !selectedIds.projectId ||
      !selectedIds.circleId ||
      !selectedIds.siteId ||
      !selectedIds.typeId ||
      !selectedIds.activityId
    ) {
      alert("Please fill in all required fields");
      return;
    }

    setApiLoading((prev) => ({ ...prev, submitting: true }));

    try {
      const requestBody = {
        po_id: selectedIds.poId,
        client_id: selectedIds.clientId,
        project_id: selectedIds.projectId,
        circle_id: selectedIds.circleId,
        site: [{ id: selectedIds.siteId }],
        type: [
          {
            id: selectedIds.typeId,
            activity: [{ id: selectedIds.activityId }],
          },
        ],
        remark: formData.remark || null,
      };

      const response = await apiCall("/work/self-assign", {
        method: "POST",
        body: JSON.stringify(requestBody),
      });

      if (response.success) {
        alert(response.message || "Task assigned successfully!");
        // Reset form
        setFormData({
          po: "",
          client: "",
          project: "",
          circle: "",
          siteId: "",
          type: "",
          activity: "",
          remark: "",
        });
        setSelectedIds({
          poId: null,
          clientId: null,
          projectId: null,
          circleId: null,
          siteId: null,
          typeId: null,
          activityId: null,
        });
        setOptions((prev) => ({
          ...prev,
          circles: [],
          sites: [],
          types: [],
          activities: [],
        }));
        // Refresh assigned tasks
        fetchAssignedTasks();
      } else {
        throw new Error(response.message || "Failed to assign task");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      alert(
        "Error assigning task: " +
          (error instanceof Error ? error.message : "Unknown error")
      );
    } finally {
      setApiLoading((prev) => ({ ...prev, submitting: false }));
    }
  };

  // Memoized TaskCardComponent to prevent unnecessary re-renders
  const TaskCardComponent: React.FC<Props> = React.memo(
    ({ task, handleAcceptTask, handleStartTask, handleEndWork }) => {
      return (
        <div className="w-full border border-gray-200 rounded-lg p-3 bg-white shadow-sm">
          <div className="flex justify-between items-start mb-1">
            <h4 className="text-sm font-medium text-gray-900 flex-1 mr-2">
              {task.site.name}
            </h4>
            <button className="text-gray-400 hover:text-gray-600">
              <MoreVertical size={14} />
            </button>
          </div>

          <p className="text-xs text-gray-600 mb-1">
            Project: <strong>{task.project.name}</strong>
          </p>
          <p className="text-xs text-gray-500 mb-1">
            Circle: {task.circle?.name || "N/A"}
          </p>

          <div className="mb-1">
            {task.type.map((type) => (
              <div key={type.id} className="text-xs text-gray-600">
                Type: {type.name} | Activities:{" "}
                {type.activity.map((a) => a.name).join(", ")}
              </div>
            ))}
          </div>

          <p className="text-xs mb-2">
            Status:{" "}
            <span className="text-blue-600 font-semibold">{task.status}</span>
          </p>

          <div className="flex gap-2 mt-2">
            {task.status === "OPEN" && (
              <button
                onClick={() => handleAcceptTask(task.id)}
                className="px-2 py-1 text-xs text-green-600 border border-green-600 rounded hover:bg-green-50 transition"
              >
                Accept
              </button>
            )}

            {task.status === "ACCEPTED" && (
              <button
                onClick={() => handleStartTask(task.id)}
                className="px-2 py-1 text-xs text-blue-600 border border-blue-600 rounded hover:bg-blue-50 transition"
              >
                Start Work
              </button>
            )}

            {task.status === "WIP" && (
              <button
                onClick={() => openEndWorkModal(task.id, task.site.name)}
                className="px-2 py-1 text-xs text-orange-600 border border-orange-600 rounded hover:bg-orange-50 transition"
              >
                End Work
              </button>
            )}
          </div>
        </div>
      );
    }
  );

  return (
    <div className="min-h-screen bg-gray-50 font-['Poppins',_sans-serif]">
      {/* End Work Modal */}
      <EndWorkModal
        isOpen={endWorkModal.isOpen}
        onClose={() =>
          setEndWorkModal({ isOpen: false, taskId: null, taskName: "" })
        }
        onSubmit={handleEndWorkSubmit}
        taskName={endWorkModal.taskName}
      />

      {/* Main Content */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex gap-6 mb-8">
          {/* Assigned Tasks Section */}
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-black mb-3">
              Assigned Task
            </h3>

            <div className="border border-gray-300 rounded-lg p-4 h-96 overflow-y-auto">
              {/* Task Tabs */}
              <div className="flex justify-between items-center mb-4">
                <div className="flex gap-1">
                  <button
                    onClick={() => setActiveTab("upcoming")}
                    className={`px-4 py-1 text-sm rounded-lg border transition-colors ${
                      activeTab === "upcoming"
                        ? "border-blue-600 text-blue-600"
                        : "border-gray-300 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    Upcoming (
                    {
                      assignedTasks.filter(
                        (task) =>
                          task.status === "OPEN" || task.status === "ACCEPTED"
                      ).length
                    }
                    )
                  </button>
                  <button
                    onClick={() => setActiveTab("overdue")}
                    className={`px-4 py-1 text-sm rounded-lg border transition-colors ${
                      activeTab === "overdue"
                        ? "border-blue-600 text-blue-600"
                        : "border-gray-300 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    Overdue (
                    {
                      assignedTasks.filter((task) => task.status === "OVERDUE")
                        .length
                    }
                    )
                  </button>
                  <button
                    onClick={() => setActiveTab("completed")}
                    className={`px-4 py-1 text-sm rounded-lg border transition-colors ${
                      activeTab === "completed"
                        ? "border-blue-600 text-blue-600"
                        : "border-gray-300 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    Completed (
                    {
                      assignedTasks.filter(
                        (task) => task.status === "COMPLETED"
                      ).length
                    }
                    )
                  </button>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-1 rounded ${
                      viewMode === "grid" ? "text-blue-600" : "text-gray-400"
                    }`}
                  >
                    <Grid size={15} />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`p-1 rounded ${
                      viewMode === "list" ? "text-blue-600" : "text-gray-400"
                    }`}
                  >
                    <List size={15} />
                  </button>
                </div>
              </div>

              {/* Task Cards */}
              {loading ? (
                <div className="flex justify-center items-center h-32">
                  <div className="text-gray-500">Loading tasks...</div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {assignedTasks
                    .filter((task) => {
                      if (activeTab === "upcoming")
                        return (
                          task.status === "OPEN" ||
                          task.status === "ACCEPTED" ||
                          task.status === "WIP"
                        );
                      if (activeTab === "overdue")
                        return task.status === "OVERDUE";
                      if (activeTab === "completed")
                        return task.status === "COMPLETED";
                      return true;
                    })
                    .map((task) => (
                      <TaskCardComponent
                        key={task.id}
                        task={task}
                        handleAcceptTask={handleAcceptTask}
                        handleStartTask={handleStartTask}
                        handleEndWork={(taskId, statusCode, remarks) =>
                          handleEndWork(taskId, statusCode, remarks)
                        }
                      />
                    ))}
                  {assignedTasks.filter((task) => {
                    if (activeTab === "upcoming")
                      return (
                        task.status === "OPEN" ||
                        task.status === "ACCEPTED" ||
                        task.status === "WIP"
                      );
                    if (activeTab === "overdue")
                      return task.status === "OVERDUE";
                    if (activeTab === "completed")
                      return task.status === "COMPLETED";
                    return true;
                  }).length === 0 && (
                    <div className="col-span-2 text-center text-gray-500 py-8">
                      No tasks found for this category
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Self Assign Section */}
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-black mb-3">
              Self Assign
            </h3>

            <div className="border border-gray-300 rounded-lg p-4 h-96 overflow-y-auto">
              <form onSubmit={handleSelfAssignSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-base text-black mb-1">
                      Client
                    </label>
                    <select
                      value={formData.client}
                      onChange={(e) =>
                        handleInputChange("client", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                      disabled={apiLoading.clients}
                    >
                      <option value="">Select Client</option>
                      {options.clients.map((client) => (
                        <option key={client.id} value={client.company_name}>
                          {client.company_name}
                        </option>
                      ))}
                    </select>
                    {apiLoading.clients && (
                      <span className="text-xs text-gray-500">
                        Loading clients...
                      </span>
                    )}
                  </div>

                  <div>
                    <label className="block text-base text-black mb-1">
                      Project
                    </label>
                    <select
                      value={formData.project}
                      onChange={(e) =>
                        handleInputChange("project", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                      disabled={apiLoading.projects || !selectedIds.clientId}
                    >
                      <option value="">Select Project</option>
                      {options.projects.map((project) => (
                        <option key={project.id} value={project.name}>
                          {project.name}
                        </option>
                      ))}
                    </select>
                    {apiLoading.projects && (
                      <span className="text-xs text-gray-500">
                        Loading projects...
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-base text-black mb-1">
                      PO
                    </label>
                    <select
                      value={formData.po}
                      onChange={(e) => handleInputChange("po", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                      disabled={apiLoading.pos || !selectedIds.projectId}
                    >
                      <option value="">Select PO</option>
                      {options.pos.map((po) => (
                        <option key={po.id} value={po.po_number}>
                          {po.po_number}
                        </option>
                      ))}
                    </select>
                    {apiLoading.pos && (
                      <span className="text-xs text-gray-500">
                        Loading POs...
                      </span>
                    )}
                  </div>

                  <div>
                    <label className="block text-base text-black mb-1">
                      Circle
                    </label>
                    <select
                      value={formData.circle}
                      onChange={(e) =>
                        handleInputChange("circle", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                      disabled={apiLoading.circles || !selectedIds.projectId}
                    >
                      <option value="">Select Circle</option>
                      {options.circles.map((circle) => (
                        <option key={circle.id} value={circle.name}>
                          {circle.name}
                        </option>
                      ))}
                    </select>
                    {apiLoading.circles && (
                      <span className="text-xs text-gray-500">
                        Loading circles...
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-base text-black mb-1">
                      Site
                    </label>
                    <select
                      value={formData.siteId}
                      onChange={(e) =>
                        handleInputChange("siteId", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                      disabled={apiLoading.sites || !selectedIds.circleId}
                    >
                      <option value="">Select Site</option>
                      {options.sites.map((site) => (
                        <option key={site.id} value={site.name}>
                          {site.name}
                        </option>
                      ))}
                    </select>
                    {apiLoading.sites && (
                      <span className="text-xs text-gray-500">
                        Loading sites...
                      </span>
                    )}
                  </div>

                  <div>
                    <label className="block text-base text-black mb-1">
                      Type
                    </label>
                    <select
                      value={formData.type}
                      onChange={(e) =>
                        handleInputChange("type", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                      disabled={apiLoading.types || !selectedIds.projectId}
                    >
                      <option value="">Select Type</option>
                      {options.types.map((type) => (
                        <option key={type.id} value={type.name}>
                          {type.name}
                        </option>
                      ))}
                    </select>
                    {apiLoading.types && (
                      <span className="text-xs text-gray-500">
                        Loading types...
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-base text-black mb-1">
                    Activity
                  </label>
                  <select
                    value={formData.activity}
                    onChange={(e) =>
                      handleInputChange("activity", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                    disabled={apiLoading.activities || !selectedIds.typeId}
                  >
                    <option value="">Select Activity</option>
                    {options.activities.map((activity) => (
                      <option key={activity.id} value={activity.name}>
                        {activity.name}
                      </option>
                    ))}
                  </select>
                  {apiLoading.activities && (
                    <span className="text-xs text-gray-500">
                      Loading activities...
                    </span>
                  )}
                </div>

                <div>
                  <label className="block text-base text-black mb-1">
                    Remark (if any)
                  </label>
                  <textarea
                    placeholder="Enter Remark"
                    value={formData.remark}
                    onChange={(e) =>
                      handleInputChange("remark", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded h-20 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setFormData({
                        po: "",
                        client: "",
                        project: "",
                        circle: "",
                        siteId: "",
                        type: "",
                        activity: "",
                        remark: "",
                      });
                      setSelectedIds({
                        poId: null,
                        clientId: null,
                        projectId: null,
                        circleId: null,
                        siteId: null,
                        typeId: null,
                        activityId: null,
                      });
                      setOptions((prev) => ({
                        ...prev,
                        circles: [],
                        sites: [],
                        types: [],
                        activities: [],
                      }));
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={apiLoading.submitting}
                  >
                    Reset
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={apiLoading.submitting}
                  >
                    {apiLoading.submitting ? "Submitting..." : "Assign Task"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Task List Section */}
        <div>
          <h3 className="text-lg font-medium text-black mb-4">Task List</h3>

          <div className="border border-gray-200 rounded-lg overflow-hidden">
            {/* Task List Header */}
            <div className="flex justify-between items-center p-4 border-b border-gray-200 bg-gray-50">
              <div className="flex gap-1">
                <button
                  onClick={() => setOpenTaskTab("open")}
                  className={`px-4 py-1 text-sm rounded-lg border transition-colors ${
                    openTaskTab === "open"
                      ? "border-blue-600 text-blue-600"
                      : "border-gray-300 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  Open Task (
                  {
                    assignedTasks.filter(
                      (task) => task.status === "OPEN" || task.status === "WIP"
                    ).length
                  }
                  )
                </button>
                <button
                  onClick={() => setOpenTaskTab("all")}
                  className={`px-4 py-1 text-sm rounded-lg border transition-colors ${
                    openTaskTab === "all"
                      ? "border-blue-600 text-blue-600"
                      : "border-gray-300 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  All Task ({assignedTasks.length})
                </button>
              </div>

              <div className="flex items-center gap-2">
                <Grid size={12} className="text-gray-600" />
                <span className="text-sm text-gray-600">Customize Columns</span>
                <div className="w-6 h-6 bg-pink-100 rounded-full flex items-center justify-center text-xs text-gray-600">
                  {assignedTasks.length}
                </div>
              </div>
            </div>

            {/* Task Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="text-left p-4 text-sm font-normal text-gray-600">
                      Start Date
                    </th>
                    <th className="text-left p-4 text-sm font-normal text-gray-600">
                      Projects
                    </th>
                    <th className="text-left p-4 text-sm font-normal text-gray-600">
                      Site ID
                    </th>
                    <th className="text-left p-4 text-sm font-normal text-gray-600">
                      Type
                    </th>
                    <th className="text-left p-4 text-sm font-normal text-gray-600">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(openTaskTab === "open"
                    ? assignedTasks.filter(
                        (task) =>
                          task.status === "OPEN" ||
                          task.status === "WIP" ||
                          task.status === "ACCEPTED"
                      )
                    : assignedTasks
                  ).map((task) => (
                    <tr
                      key={task.id}
                      className="border-b border-gray-200 hover:bg-gray-50"
                    >
                      <td className="p-4 text-sm text-gray-600">
                        {task.created_at
                          ? new Date(task.created_at).toLocaleDateString()
                          : "N/A"}
                      </td>
                      <td className="p-4 text-sm text-gray-600">
                        {task.project?.name || "N/A"}
                      </td>
                      <td className="p-4 text-sm text-gray-600">
                        {task.site?.name || "N/A"}
                      </td>
                      <td className="p-4 text-sm text-gray-600">
                        {task.type
                          ?.map(
                            (t: {
                              id: number;
                              name: string;
                              activity: { name: string }[];
                            }) => t.name
                          )
                          .join(", ") || "N/A"}
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-flex items-center px-3 py-1 text-xs border rounded-lg ${
                            task.status === "COMPLETED"
                              ? "border-green-400 text-green-400"
                              : task.status === "WIP"
                                ? "border-orange-400 text-orange-400"
                                : task.status === "OPEN"
                                  ? "border-blue-400 text-blue-400"
                                  : task.status === "ACCEPTED"
                                    ? "border-purple-400 text-purple-400"
                                    : "border-gray-400 text-gray-400"
                          }`}
                        >
                          {task.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {(openTaskTab === "open"
                    ? assignedTasks.filter(
                        (task) =>
                          task.status === "OPEN" ||
                          task.status === "WIP" ||
                          task.status === "ACCEPTED"
                      )
                    : assignedTasks
                  ).length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-gray-500">
                        No tasks found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDashboard;
