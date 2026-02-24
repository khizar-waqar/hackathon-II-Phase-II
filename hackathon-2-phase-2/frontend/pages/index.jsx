import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/router';
import Sidebar from '../src/components/layout/Sidebar';
import Modal from '../src/components/ui/Modal';
import CreateTaskModal from '../src/features/tasks/CreateTaskModal';
import TaskGrid from '../src/features/tasks/TaskGrid';
import TaskStats from '../src/features/tasks/TaskStats';

const HomePage = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [tasksError, setTasksError] = useState(null);
  const taskListRef = useRef(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('access_token');
      const userId = localStorage.getItem('user_id');
      const username = localStorage.getItem('username');

      if (!token) {
        setLoading(false);
        router.push('/login');
      } else {
        setUser({
          id: userId,
          name: username,
          email: username
        });
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchTasks();
    }
  }, [user]);

  const fetchTasks = async () => {
    setTasksLoading(true);
    setTasksError(null);
    try {
      const response = await fetch('http://localhost:8000/api/tasks', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      } else {
        setTasksError('Failed to load tasks');
      }
    } catch (error) {
      setTasksError('Failed to load tasks');
    } finally {
      setTasksLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_id');
    localStorage.removeItem('username');
    router.push('/login');
  };

  const handleTaskCreated = (newTaskItem) => {
    console.log('Task created:', newTaskItem);
    setTasks(prev => [...prev, newTaskItem]);
    setIsModalOpen(false);
  };

  const handleTaskUpdate = (taskId, updatedTask) => {
    setTasks(prev => prev.map(t => t.id === taskId ? updatedTask : t));
  };

  const handleTaskDelete = (taskId) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-3 text-gray-600 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar user={user} onLogout={handleLogout} />

      <div className="flex-1 ml-64">
        <div className="p-8">
          <div className="mb-8 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Task Dashboard</h1>
              <p className="text-gray-600">Manage and track your tasks efficiently</p>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors shadow-sm"
            >
              + New Task
            </button>
          </div>

          <TaskStats tasks={tasks} />

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">All Tasks</h2>
            <TaskGrid
              tasks={tasks}
              loading={tasksLoading}
              error={tasksError}
              onUpdate={handleTaskUpdate}
              onDelete={handleTaskDelete}
              onRefresh={fetchTasks}
            />
          </div>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create New Task"
      >
        <CreateTaskModal onTaskCreated={handleTaskCreated} />
      </Modal>
    </div>
  );
};

export default HomePage;
