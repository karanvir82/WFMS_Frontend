'use client'

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import {
  Grid,
  MoreVertical,
  ChevronDown,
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
  status: 'WIP' | 'COMPLETED' | 'OPEN';
}

interface ApiResponse {
  code: number;
  message: string;
  data: {
    page: number;
    page_size: number;
    total_count: number;
    total_records: number;
    total_pages: number;
    records: {
      id: number;
      employee: { id: number; name: string };
      project: { id: number; client: number; name: string };
      site: { id: number; name: string };
      type: { id: number; name: string; activity: { id: number; name: string }[] }[];
      circle: { id: number; name: string };
      status: 'WIP' | 'COMPLETED' | 'OPEN';
      assigned_by: { id: number; name: string };
      started_at: string;
      completed_at: string;
      created_at: string;
      updated_at: string;
    }[];
  };
  success: boolean;
}

const TaskDashboard: React.FC = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [selectedPage, setSelectedPage] = useState('Assign Task');
  const [openTaskTab, setOpenTaskTab] = useState('open');
  const [tasks, setTasks] = useState<OpenTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Redirect unauthenticated users to login
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  // Fetch tasks from API when authenticated
  useEffect(() => {
    if (status !== 'authenticated') return;

    const fetchTasks = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://69.62.85.16:8000/work/all', {
          headers: {
            Authorization: `Bearer ${session?.accessToken}`,
          },
        });
        if (!response.ok) {
          throw new Error('Failed to fetch tasks');
        }
        const data: ApiResponse = await response.json();

        // Map API data to OpenTask format
        const mappedTasks: OpenTask[] = data.data.records.map(task => ({
          id: task.id.toString(),
          startDate: task.started_at
            ? new Date(task.started_at).toLocaleDateString('en-GB', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric'
            }).split('/').join('-')
            : 'N/A',
          project: task.project.name,
          siteId: task.site.id.toString(),
          type: task.type[0]?.name || 'N/A',
          status: task.status
        }));

        setTasks(mappedTasks);
        setError(null);
      } catch (err) {
        setError('Error fetching tasks. Please try again later.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, [status, session?.accessToken]);

  // Show loading state while checking session
  if (status === 'loading') {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  // Show nothing if unauthenticated (redirect handled by useEffect)
  if (status === 'unauthenticated') {
    return null;
  }

  // Calculate task statistics
  const totalTasks = tasks.length;
  const pendingTasks = tasks.filter(task => task.status === 'OPEN').length;
  const wipTasks = tasks.filter(task => task.status === 'WIP').length;
  const completedTasks = tasks.filter(task => task.status === 'COMPLETED').length;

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

          {loading && <div className="text-center py-4">Loading tasks...</div>}
          {error && <div className="text-center py-4 text-red-600">{error}</div>}

          {!loading && !error && (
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
                    {tasks
                      .filter(task => openTaskTab === 'all' || (openTaskTab === 'open' && task.status !== 'COMPLETED'))
                      .map((task) => (
                        <tr key={task.id} className="border-b border-gray-200 hover:bg-gray-50">
                          <td className="p-4 text-sm text-gray-600">{task.startDate}</td>
                          <td className="p-4 text-sm text-gray-600">{task.project}</td>
                          <td className="p-4 text-sm text-gray-600">{task.siteId}</td>
                          <td className="p-4 text-sm text-gray-600">{task.type}</td>
                          <td className="p-4">
                            <span className={`inline-flex items-center px-3 py-1 text-xs border rounded-lg ${task.status === 'WIP' ? 'border-orange-400 text-orange-400' :
                              task.status === 'COMPLETED' ? 'border-green-400 text-green-600' :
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
          )}
        </div>
      </div>
    </>
  );
};

export default TaskDashboard;