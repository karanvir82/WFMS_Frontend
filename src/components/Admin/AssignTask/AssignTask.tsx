'use client'

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Grid,
  List,
  MoreVertical,
  ChevronDown,
  TrendingDown,
  FileText,
  Clock,
  Hourglass,
  CheckCircle
} from 'lucide-react';

// Types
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
  const [openTaskTab, setOpenTaskTab] = useState('open');

  // Extended sample data with more entries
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
    },
    {
      id: '6',
      startDate: '05-07-2025',
      project: 'ERIC-KL-AIRTEL-4G',
      siteId: 'I-KL-KOCH-ENB-1234',
      type: 'Metro Junction Tower',
      status: 'Completed'
    },
    {
      id: '7',
      startDate: '06-07-2025',
      project: 'NOKIA-DL-JIO-5G',
      siteId: 'I-DL-DWRK-ENB-5678',
      type: 'Business Park Complex',
      status: 'Pending'
    },
    {
      id: '8',
      startDate: '07-07-2025',
      project: 'ERIC-UP-VODAIDEA-4G',
      siteId: 'I-UP-AGRA-ENB-9012',
      type: 'Heritage Mall Site',
      status: 'WIP'
    },
    {
      id: '9',
      startDate: '08-07-2025',
      project: 'NOKIA-RJ-BSNL-FIBER',
      siteId: 'I-RJ-JPUR-FSA-3456',
      type: 'City Center Plaza',
      status: 'WIP'
    },
    {
      id: '10',
      startDate: '09-07-2025',
      project: 'ERIC-TN-AIRTEL-5G',
      siteId: 'I-TN-CHEN-ENB-7890',
      type: 'IT Corridor Tower',
      status: 'Completed'
    },
    {
      id: '11',
      startDate: '10-07-2025',
      project: 'NOKIA-GJ-JIO-GPON',
      siteId: 'I-GJ-AHMD-FSA-2468',
      type: 'Satellite Town Hub',
      status: 'WIP'
    },
    {
      id: '12',
      startDate: '11-07-2025',
      project: 'ERIC-MH-VODAIDEA-4G',
      siteId: 'I-MH-PUNE-ENB-1357',
      type: 'Industrial Estate',
      status: 'Pending'
    },
    {
      id: '13',
      startDate: '12-07-2025',
      project: 'NOKIA-KA-BSNL-FIBER',
      siteId: 'I-KA-BANG-FSA-8024',
      type: 'Tech Park Gateway',
      status: 'WIP'
    },
    {
      id: '14',
      startDate: '13-07-2025',
      project: 'ERIC-WB-AIRTEL-5G',
      siteId: 'I-WB-KOLK-ENB-4680',
      type: 'Commercial District',
      status: 'Completed'
    },
    {
      id: '15',
      startDate: '14-07-2025',
      project: 'NOKIA-HR-JIO-GPON',
      siteId: 'I-HR-GURG-FSA-1591',
      type: 'Cyber City Complex',
      status: 'WIP'
    },
    {
      id: '16',
      startDate: '15-07-2025',
      project: 'ERIC-AP-VODAIDEA-4G',
      siteId: 'I-AP-HYD-ENB-3715',
      type: 'Financial District',
      status: 'Pending'
    },
    {
      id: '17',
      startDate: '16-07-2025',
      project: 'NOKIA-TG-BSNL-FIBER',
      siteId: 'I-TG-HYD-FSA-9371',
      type: 'Knowledge City Hub',
      status: 'WIP'
    },
    {
      id: '18',
      startDate: '17-07-2025',
      project: 'ERIC-OR-AIRTEL-5G',
      siteId: 'I-OR-BBSR-ENB-5193',
      type: 'Temple City Tower',
      status: 'Completed'
    }
  ];

  // Calculate task statistics
  const totalTasks = openTasks.length;
  const pendingTasks = openTasks.filter(task => task.status === 'Pending').length;
  const wipTasks = openTasks.filter(task => task.status === 'WIP').length;
  const completedTasks = openTasks.filter(task => task.status === 'Completed').length;

  return (
    <>
      <div className="min-h-screen bg-gray-50 font-['Poppins',_sans-serif] p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="relative">
            <select
              value={selectedPage}
              onChange={(e) => setSelectedPage(e.target.value)}
              className="text-xl font-medium bg-transparent border-none outline-none cursor-pointer text-black pr-8 appearance-none"
            >
              <option>Assign Task</option>
              <option>Attendance</option>
              <option>Tasks</option>
            </select>
            <ChevronDown className="absolute right-0 top-1/2 transform -translate-y-1/2 w-5 h-5 pointer-events-none text-black" />
          </div>

          <div className="flex items-center gap-3">
            <Link href="/admin/assigntask/add">
              <button className="px-4 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600 transition-colors flex items-center gap-2">
                Add Tasks
                <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center">
                  <span className="text-orange-500 text-xs font-bold">+</span>
                </div>
              </button>
            </Link>
            <button className="text-gray-600 hover:text-gray-800 transition-colors">
              <MoreVertical size={20} />
            </button>
          </div>
        </div>

        {/* Task Summary Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-normal text-gray-600 mb-6">TASK SUMMARY</h2>

          <div className="grid grid-cols-4 gap-8">
            {/* Total Tasks */}
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <FileText className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Total Tasks</div>
                <div className="text-2xl font-semibold text-black">{totalTasks}</div>
              </div>
            </div>

            {/* Pending */}
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Pending</div>
                <div className="text-2xl font-semibold text-black">{pendingTasks}</div>
              </div>
            </div>

            {/* In Progress */}
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center">
                <Hourglass className="w-6 h-6 text-pink-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">In Progress</div>
                <div className="text-2xl font-semibold text-black">{wipTasks}</div>
              </div>
            </div>

            {/* Completed */}
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Completed</div>
                <div className="text-2xl font-semibold text-black">{completedTasks}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Task List Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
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
                  Open Task ({wipTasks + pendingTasks})
                </button>
                <button
                  onClick={() => setOpenTaskTab('all')}
                  className={`px-4 py-1 text-sm rounded-lg border transition-colors ${openTaskTab === 'all'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                    }`}
                >
                  All Task ({totalTasks})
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
            <div className="overflow-x-auto max-h-96 overflow-y-auto">
              <table className="w-full">
                <thead className="sticky top-0 bg-gray-50">
                  <tr className="border-b border-gray-200">
                    <th className="text-left p-4 text-sm font-normal text-gray-600">Start Date</th>
                    <th className="text-left p-4 text-sm font-normal text-gray-600">Projects</th>
                    <th className="text-left p-4 text-sm font-normal text-gray-600">Site ID</th>
                    <th className="text-left p-4 text-sm font-normal text-gray-600">Type</th>
                    <th className="text-left p-4 text-sm font-normal text-gray-600">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {openTasks
                    .filter(task => openTaskTab === 'all' || (openTaskTab === 'open' && task.status !== 'Completed'))
                    .map((task) => (
                      <tr key={task.id} className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="p-4 text-sm text-gray-600">{task.startDate}</td>
                        <td className="p-4 text-sm text-gray-600">{task.project}</td>
                        <td className="p-4 text-sm text-gray-600">{task.siteId}</td>
                        <td className="p-4 text-sm text-gray-600">{task.type}</td>
                        <td className="p-4">
                          <span className={`inline-flex items-center px-3 py-1 text-xs border rounded-lg ${task.status === 'WIP' ? 'border-orange-400 text-orange-400' :
                            task.status === 'Completed' ? 'border-green-400 text-green-400' :
                              'border-gray-400 text-gray-400'
                            }`}>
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
    </>
  );
};

export default TaskDashboard;