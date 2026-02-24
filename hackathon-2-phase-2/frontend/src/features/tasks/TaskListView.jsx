import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import TaskCard from './TaskCard';
import { taskAPI } from '../../services/api';

const TaskListView = forwardRef(({ userId, onTaskUpdate, onTaskDelete }, ref) => {
  const [taskArray, setTaskArray] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTaskArray();
  }, []);

  const fetchTaskArray = async () => {
    try {
      setLoading(true);
      const response = await taskAPI.getAll();
      setTaskArray(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching tasks:', err);
      setError('Failed to load tasks. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useImperativeHandle(ref, () => ({
    refreshTasks: fetchTaskArray
  }));

  const handleTaskUpdate = (taskId, updatedTask) => {
    setTaskArray(prevTaskArray =>
      prevTaskArray.map(taskItem =>
        taskItem.id === taskId ? updatedTask : taskItem
      )
    );
    if (onTaskUpdate) onTaskUpdate(updatedTask);
  };

  const handleRemoveTask = (taskId) => {
    setTaskArray(prevTaskArray =>
      prevTaskArray.filter(taskItem => taskItem.id !== taskId)
    );
    if (onTaskDelete) onTaskDelete(taskId);
  };

  const filterTasksByStatus = (status) => {
    return taskArray.filter(taskItem => taskItem.status === status);
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
        <p className="mt-3 text-gray-600 text-sm">Loading tasks...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm" role="alert">
        <strong className="font-medium">Error: </strong>
        <span>{error}</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="text-sm font-medium text-gray-600 mb-1">Pending</div>
          <div className="text-2xl font-semibold text-gray-900">
            {filterTasksByStatus('pending').length}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="text-sm font-medium text-gray-600 mb-1">In Progress</div>
          <div className="text-2xl font-semibold text-gray-900">
            {filterTasksByStatus('in-progress').length}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="text-sm font-medium text-gray-600 mb-1">Completed</div>
          <div className="text-2xl font-semibold text-gray-900">
            {filterTasksByStatus('completed').length}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-3">Pending Tasks</h3>
          {filterTasksByStatus('pending').length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl py-8 text-center">
              <p className="text-gray-500 text-sm">No pending tasks</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filterTasksByStatus('pending').map(taskItem => (
                <TaskCard
                  key={taskItem.id}
                  task={taskItem}
                  onUpdate={handleTaskUpdate}
                  onDelete={handleRemoveTask}
                />
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-3">In Progress</h3>
          {filterTasksByStatus('in-progress').length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl py-8 text-center">
              <p className="text-gray-500 text-sm">No tasks in progress</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filterTasksByStatus('in-progress').map(taskItem => (
                <TaskCard
                  key={taskItem.id}
                  task={taskItem}
                  onUpdate={handleTaskUpdate}
                  onDelete={handleRemoveTask}
                />
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-3">Completed Tasks</h3>
          {filterTasksByStatus('completed').length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl py-8 text-center">
              <p className="text-gray-500 text-sm">No completed tasks</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filterTasksByStatus('completed').map(taskItem => (
                <TaskCard
                  key={taskItem.id}
                  task={taskItem}
                  onUpdate={handleTaskUpdate}
                  onDelete={handleRemoveTask}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="pt-4 border-t border-gray-200">
        <button
          onClick={fetchTaskArray}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm"
        >
          Refresh Tasks
        </button>
      </div>
    </div>
  );
});

TaskListView.displayName = 'TaskListView';

export default TaskListView;
