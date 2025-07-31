'use client'

import React, { useState, useEffect } from 'react';

import { useSession } from "next-auth/react";
import {
  Grid,
  List,
  MoreVertical,
  ChevronDown,
  X
} from 'lucide-react';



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
  status: 'WIP' | 'Completed' | 'Pending';
}

// End Work Modal Component
const EndWorkModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (statusCode: number, remarks: string) => void;
  taskName: string;
}> = ({ isOpen, onClose, onSubmit, taskName }) => {
  const [statusCode, setStatusCode] = useState<number>(5); // Default to COMPLETED
  const [remarks, setRemarks] = useState('');

  const statusOptions = [
    { code: 3, name: "WIP" },
    { code: 4, name: "ACCESS ISSUE" },
    { code: 5, name: "COMPLETED" },
    { code: 6, name: "REVISIT" },
    { code: 7, name: "REJECTED" }
  ];

  const handleSubmit = () => {
    onSubmit(statusCode, remarks);
    onClose();
    setRemarks('');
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
  const [endWorkModal, setEndWorkModal] = useState<{
    isOpen: boolean;
    taskId: number | null;
    taskName: string;
  }>({
    isOpen: false,
    taskId: null,
    taskName: ''
  });


const updateTaskStatus = (taskId: number, newStatus: string) => {
  setAssignedTasks(prevTasks =>
    prevTasks.map(task =>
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

  const res = await fetch(`http://69.62.85.16:8000${url}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${session?.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ work_id: taskId }),
  });

  if (res.ok) {
    setAssignedTasks(prev =>
      prev.map(task =>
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
    const res = await fetch('http://69.62.85.16:8000/work/all', {
      headers: {
        'Authorization': `Bearer ${session.accessToken}`,
        'Content-Type': 'application/json',
      },
    });
    const json = await res.json();
    setAssignedTasks(json.data.records || []);
  } catch (error) {
    console.error('Failed to fetch assigned tasks:', error);
  } finally {
    setLoading(false);
  }
};


// useEffect(() => {
//   fetchAssignedTasks();
// }, []);
useEffect(() => {
  if (session?.accessToken) {
    fetchAssignedTasks();
  }
}, [session]);
// Action Handlers
const handleAcceptTask = async (taskId: number) => {
  if (!session?.accessToken) return;

  try {
    const res = await fetch(`http://69.62.85.16:8000/work/accept/${taskId}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
      },
    });

    if (res.ok) {
      updateTaskStatus(taskId, 'ACCEPTED');
    }
  } catch (err) {
    console.error(err);
  }
};


const getCurrentLocation = (): Promise<{ latitude: string; longitude: string }> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
    } else {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          resolve({ latitude: latitude.toString(), longitude: longitude.toString() });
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

    formData.append('work_id', taskId.toString());
    formData.append('latitude', latitude);
    formData.append('longitude', longitude);
    formData.append('photo', new Blob(['dummy'], { type: 'image/jpeg' }), 'dummy.jpg');

    const res = await fetch('http://69.62.85.16:8000/work/start', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
      },
      body: formData,
    });

    if (res.ok) {
      updateTaskStatus(taskId, 'WIP');
    }
  } catch (err) {
    console.error('Start work error:', err);
  }
};

// Updated handleEndWork function
const handleEndWork = async (taskId: number, statusCode: number, remarks: string) => {
  if (!session?.accessToken) return;

  try {
    const { latitude, longitude } = await getCurrentLocation();

    const payload = {
      work_id: taskId,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      status: statusCode,
      remarks: remarks || 'Task completed',
    };

    const res = await fetch('http://69.62.85.16:8000/work/end', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      // Map status code to status name for UI
      const statusMapping: { [key: number]: string } = {
        3: 'WIP',
        4: 'ACCESS ISSUE',
        5: 'COMPLETED',
        6: 'REVISIT',
        7: 'REJECTED'
      };
      updateTaskStatus(taskId, statusMapping[statusCode] || 'COMPLETED');
    }
  } catch (err) {
    console.error('End work error:', err);
  }
};

// Function to open the modal
const openEndWorkModal = (taskId: number, taskName: string) => {
  setEndWorkModal({
    isOpen: true,
    taskId: taskId,
    taskName: taskName
  });
};

// Function to handle modal submission
const handleEndWorkSubmit = (statusCode: number, remarks: string) => {
  if (endWorkModal.taskId) {
    handleEndWork(endWorkModal.taskId, statusCode, remarks);
  }
};

  
  const [selectedPage, setSelectedPage] = useState('Assign Task');
  const [activeTab, setActiveTab] = useState('upcoming');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [openTaskTab, setOpenTaskTab] = useState('open');

  // Form states
  const [formData, setFormData] = useState({
    project: '',
    type: '',
    siteId: '',
    activity: '',
    remark: ''
  });

  const openTasks: OpenTask[] = [
    {
      id: '1',
      startDate: '02-07-2025',
      project: 'NOKIA-MH-RJIO-GPON',
      siteId: 'I-MUM-MUMB-FSA-0958',
      type: 'BEVERLY ROYAL',
      status: 'WIP'
    },
    {
      id: '2',
      startDate: '03-07-2025',
      project: 'ERIC-HP-AIR-5G',
      siteId: 'I-HP-NCHR-ENB-9016',
      type: 'Babha Nagar Kinnour',
      status: 'WIP'
    },
    {
      id: '3',
      startDate: '14-06-2025',
      project: 'NOKIA-MH-RJIO-GPON',
      siteId: 'I-MU-MUMB-FSA-0404',
      type: 'Kalpataru Residency B',
      status: 'WIP'
    },
    {
      id: '4',
      startDate: '03-07-2025',
      project: 'NOKIA-MH-RJIO-GPON',
      siteId: 'I-MU-MUMB-ENB-2938',
      type: 'Mahalaxmi Ind Estate',
      status: 'WIP'
    },
    {
      id: '5',
      startDate: '03-07-2025',
      project: 'NOKIA-MH-RJIO-GPON',
      siteId: 'I-MU-MUMB-ENB-2938',
      type: 'Mahalaxmi Ind Estate',
      status: 'WIP'
    }
  ];

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

// Memoized TaskCardComponent to prevent unnecessary re-renders
const TaskCardComponent: React.FC<Props> = React.memo(({
  task,
  handleAcceptTask,
  handleStartTask,
  handleEndWork,
}) => {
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
});


  return (
    <div className="min-h-screen bg-gray-50 font-['Poppins',_sans-serif]">
      {/* End Work Modal */}
      <EndWorkModal
        isOpen={endWorkModal.isOpen}
        onClose={() => setEndWorkModal({ isOpen: false, taskId: null, taskName: '' })}
        onSubmit={handleEndWorkSubmit}
        taskName={endWorkModal.taskName}
      />

      {/* <div className="max-w-7xl mx-auto"> */}
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="relative">
          <select
            value={selectedPage}
            onChange={(e) => setSelectedPage(e.target.value)}
            className="text-2xl font-medium bg-transparent border-none outline-none cursor-pointer text-black pr-8 appearance-none"
          >
            <option>Assign Task</option>
            <option>Attendance</option>
          </select>
          <ChevronDown className="absolute right-0 top-1/2 transform -translate-y-1/2 w-5 h-5 pointer-events-none" />
        </div>

        <div className="flex gap-3">
          <button className="px-4 py-2 border border-gray-300 rounded-md text-gray-600 hover:bg-gray-50 transition-colors">
            Sample File
          </button>
          <button className="px-4 py-2 bg-[#F7AC25] text-white rounded-md hover:bg-[#E8993F] transition-colors">
            Bulk Upload
          </button>
          <button className="px-3 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors">
            ...
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex gap-6 mb-8">
          {/* Assigned Tasks Section */}
           <div className="flex-1">
            <h3 className="text-lg font-semibold text-black mb-3">Assigned Task</h3>

            <div className="border border-gray-300 rounded-lg p-4 h-96 overflow-y-auto">
              {/* Task Tabs */}
              <div className="flex justify-between items-center mb-4">
                <div className="flex gap-1">
                  <button
                    onClick={() => setActiveTab('upcoming')}
                    className={`px-4 py-1 text-sm rounded-lg border transition-colors ${activeTab === 'upcoming'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                      }`}
                  >
                    Upcoming (6)
                  </button>
                  <button
                    onClick={() => setActiveTab('overdue')}
                    className={`px-4 py-1 text-sm rounded-lg border transition-colors ${activeTab === 'overdue'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                      }`}
                  >
                    Overdue (2)
                  </button>
                  <button
                    onClick={() => setActiveTab('completed')}
                    className={`px-4 py-1 text-sm rounded-lg border transition-colors ${activeTab === 'completed'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                      }`}
                  >
                    Completed (5)
                  </button>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-1 rounded ${viewMode === 'grid' ? 'text-blue-600' : 'text-gray-400'
                      }`}
                  >
                    <Grid size={15} />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-1 rounded ${viewMode === 'list' ? 'text-blue-600' : 'text-gray-400'
                      }`}
                  >
                    <List size={15}
                     />
                  </button>
                </div>
              </div>

              {/* Task Cards */}
              <div className="grid grid-cols-2 gap-4">
               {assignedTasks.map((task) => (
  <TaskCardComponent
    key={task.id}
    task={task}
    handleAcceptTask={handleAcceptTask}
    handleStartTask={handleStartTask}
    handleEndWork={(taskId, statusCode, remarks) => handleEndWork(taskId, statusCode, remarks)}
  />
))}
              </div>
            </div>
          </div>
          {/* Self Assign Section */}
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-black mb-3">Self Assign</h3>

            <div className="border border-gray-300 rounded-lg p-4 h-96">
              <a href="#" className="text-blue-600 text-base hover:underline mb-4 inline-block">
                Add Task
              </a>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-base text-black mb-1">Project</label>
                    <input
                      type="text"
                      placeholder="Select Project"
                      value={formData.project}
                      onChange={(e) => handleInputChange('project', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-base text-black mb-1">Type</label>
                    <input
                      type="text"
                      placeholder="Type"
                      value={formData.type}
                      onChange={(e) => handleInputChange('type', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-base text-black mb-1">Site ID</label>
                    <input
                      type="text"
                      placeholder="Site"
                      value={formData.siteId}
                      onChange={(e) => handleInputChange('siteId', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-base text-black mb-1">Activity</label>
                    <input
                      type="text"
                      placeholder="Activity"
                      value={formData.activity}
                      onChange={(e) => handleInputChange('activity', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-base text-black mb-1">Remark (if any)</label>
                  <textarea
                    placeholder="Enter Remark"
                    value={formData.remark}
                    onChange={(e) => handleInputChange('remark', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded h-20 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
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
                  onClick={() => setOpenTaskTab('open')}
                  className={`px-4 py-1 text-sm rounded-lg border transition-colors ${openTaskTab === 'open'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                    }`}
                >
                  Open Task (6)
                </button>
                <button
                  onClick={() => setOpenTaskTab('all')}
                  className={`px-4 py-1 text-sm rounded-lg border transition-colors ${openTaskTab === 'all'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                    }`}
                >
                  All Task (20)
                </button>
              </div>

              <div className="flex items-center gap-2">
                <Grid size={12} className="text-gray-600" />
                <span className="text-sm text-gray-600">Customize Columns</span>
                <div className="w-6 h-6 bg-pink-100 rounded-full flex items-center justify-center text-xs text-gray-600">
                  6
                </div>
              </div>
            </div>

            {/* Task Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="text-left p-4 text-sm font-normal text-gray-600">Start Date</th>
                    <th className="text-left p-4 text-sm font-normal text-gray-600">Projects</th>
                    <th className="text-left p-4 text-sm font-normal text-gray-600">Site ID</th>
                    <th className="text-left p-4 text-sm font-normal text-gray-600">Type</th>
                    <th className="text-left p-4 text-sm font-normal text-gray-600">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {openTasks.map((task) => (
                    <tr key={task.id} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="p-4 text-sm text-gray-600">{task.startDate}</td>
                      <td className="p-4 text-sm text-gray-600">{task.project}</td>
                      <td className="p-4 text-sm text-gray-600">{task.siteId}</td>
                      <td className="p-4 text-sm text-gray-600">{task.type}</td>
                      <td className="p-4">
                        <span className="inline-flex items-center px-3 py-1 text-xs border border-orange-400 rounded-lg text-orange-400">
                          {task.status}
                        </span>
                      </td>
                    </tr>
                  ))}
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