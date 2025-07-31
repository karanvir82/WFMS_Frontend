'use client'

import React, { useState } from 'react';
import {
  Grid,
  List,
  MoreVertical,
  ChevronDown
} from 'lucide-react';

// Types
interface TaskCard {
  id: string;
  siteId: string;
  survey: string;
  description: string;
  date: string;
  priority: 'High' | 'Medium' | 'Low';
  avatars: string[];
}

interface OpenTask {
  id: string;
  startDate: string;
  project: string;
  siteId: string;
  type: string;
  status: 'WIP' | 'Completed' | 'Pending';
}

const TaskDashboard: React.FC = () => {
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

  // Sample data
  const taskCards: TaskCard[] = [
    {
      id: '1',
      siteId: 'SiteID I-HP-KNGR-ENT-0057',
      survey: 'Survey:',
      description: 'Line of Sight (LOS) survey RF (Radio Frequency) survey',
      date: '08/07/2025',
      priority: 'High',
      avatars: ['/api/placeholder/24/24', '/api/placeholder/24/24', '/api/placeholder/24/24']
    },
    {
      id: '2',
      siteId: 'SiteID I-HP-KNGR-ENT-0057',
      survey: 'Survey:',
      description: 'Line of Sight (LOS) survey RF (Radio Frequency) survey',
      date: '08/07/2025',
      priority: 'High',
      avatars: ['/api/placeholder/24/24', '/api/placeholder/24/24', '/api/placeholder/24/24']
    },
    {
      id: '3',
      siteId: 'SiteID I-HP-KNGR-ENT-0057',
      survey: 'Survey:',
      description: 'Line of Sight (LOS) survey RF (Radio Frequency) survey',
      date: '08/07/2025',
      priority: 'High',
      avatars: ['/api/placeholder/24/24', '/api/placeholder/24/24', '/api/placeholder/24/24']
    },
    {
      id: '4',
      siteId: 'SiteID I-HP-KNGR-ENT-0057',
      survey: 'Survey:',
      description: 'Line of Sight (LOS) survey RF (Radio Frequency) survey',
      date: '08/07/2025',
      priority: 'High',
      avatars: ['/api/placeholder/24/24', '/api/placeholder/24/24', '/api/placeholder/24/24']
    }
  ];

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

  const handleAccept = (taskId: string) => {
    console.log('Accept task:', taskId);
  };

  const handleReject = (taskId: string) => {
    console.log('Reject task:', taskId);
  };

  const TaskCardComponent: React.FC<{ task: TaskCard }> = ({ task }) => (
    <div className="w-80 h-42 border border-gray-300 rounded-lg p-3 bg-white">
      <div className="flex justify-between items-start mb-2">
        <h4 className="text-sm font-medium text-gray-900 flex-1 mr-2">{task.siteId}</h4>
        <button className="text-gray-400 hover:text-gray-600">
          <MoreVertical size={14} />
        </button>
      </div>

      <div className="mb-3">
        <span className="text-xs text-blue-600 font-normal">{task.survey}</span>
        <p className="text-xs text-gray-600 mt-1 leading-tight">{task.description}</p>
      </div>

      <div className="flex items-center gap-1 mb-3">
        <span className="inline-flex items-center px-2 py-1 text-xs border border-gray-400 rounded-lg text-gray-600">
          Date: {task.date}
        </span>
        <span className="inline-flex items-center px-2 py-1 text-xs border border-gray-300 rounded-lg text-orange-600">
          {task.priority}
        </span>
      </div>

      <div className="flex justify-between items-center">
        <div className="flex -space-x-1">
          {task.avatars.map((avatar, index) => (
            <img
              key={index}
              src={avatar}
              alt={`Avatar ${index + 1}`}
              className="w-5 h-5 rounded-full border border-white"
            />
          ))}
        </div>

        <div className="flex gap-1">
          <button
            onClick={() => handleAccept(task.id)}
            className="px-3 py-1 text-xs border border-green-600 rounded-lg text-green-600 hover:bg-green-50 transition-colors"
          >
            Accept
          </button>
          <button
            onClick={() => handleReject(task.id)}
            className="px-3 py-1 text-xs border border-red-500 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
          >
            Reject
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 font-['Poppins',_sans-serif]">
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
                    <List size={15} />
                  </button>
                </div>
              </div>

              {/* Task Cards */}
              <div className="grid grid-cols-2 gap-4">
                {taskCards.map((task) => (
                  <TaskCardComponent key={task.id} task={task} />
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
      {/* </div> */}
    </div>
  );
};

export default TaskDashboard;