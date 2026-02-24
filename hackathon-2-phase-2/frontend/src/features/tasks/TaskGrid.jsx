import React from 'react';
import TaskCard from './TaskCard';

const TaskGrid = ({ tasks, loading, error, onUpdate, onDelete, onRefresh }) => {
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

  if (tasks.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl py-12 text-center">
        <p className="text-gray-500 text-sm">No tasks found. Create your first task to get started!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tasks.map(taskItem => (
          <TaskCard
            key={taskItem.id}
            task={taskItem}
            onUpdate={onUpdate}
            onDelete={onDelete}
          />
        ))}
      </div>

      <div className="pt-4 flex justify-center">
        <button
          onClick={onRefresh}
          className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 px-6 rounded-lg transition-colors text-sm"
        >
          Refresh Tasks
        </button>
      </div>
    </div>
  );
};

export default TaskGrid;
