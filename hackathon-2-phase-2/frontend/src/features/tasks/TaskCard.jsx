import React, { useState } from 'react';
import { taskAPI } from '../../services/api';

const TaskCard = ({ task: taskItem, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    title: taskItem.title,
    description: taskItem.description || '',
    status: taskItem.status,
    due_date: taskItem.due_date ? new Date(taskItem.due_date).toISOString().split('T')[0] : ''
  });

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
    setEditData({
      title: taskItem.title,
      description: taskItem.description || '',
      status: taskItem.status,
      due_date: taskItem.due_date ? new Date(taskItem.due_date).toISOString().split('T')[0] : ''
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    try {
      const updatePayload = {
        ...editData
      };

      if (updatePayload.due_date) {
        updatePayload.due_date = new Date(updatePayload.due_date).toISOString();
      }

      await taskAPI.update(taskItem.id, updatePayload);
      onUpdate(taskItem.id, { ...taskItem, ...editData });
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating task:', error);
      alert('Failed to update task. Please try again.');
    }
  };

  const handleRemoveTask = async () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await taskAPI.delete(taskItem.id);
        onDelete(taskItem.id);
      } catch (error) {
        console.error('Error deleting task:', error);
        alert('Failed to delete task. Please try again.');
      }
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      await taskAPI.update(taskItem.id, { status: newStatus });
      onUpdate(taskItem.id, { ...taskItem, status: newStatus });
    } catch (error) {
      console.error('Error updating task status:', error);
      alert('Failed to update task status. Please try again.');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in-progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'pending':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow h-full flex flex-col">
      {isEditing ? (
        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input
              type="text"
              name="title"
              value={editData.title}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              name="description"
              value={editData.description}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm resize-none"
              rows="2"
              placeholder="Add description..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                name="status"
                value={editData.status}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
              <input
                type="date"
                name="due_date"
                value={editData.due_date}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
            >
              Save
            </button>
            <button
              type="button"
              onClick={handleEditToggle}
              className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors font-medium text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-3">
          <div className="flex justify-between items-start gap-3">
            <h3 className="font-medium text-gray-900 text-base flex-1">{taskItem.title}</h3>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={handleEditToggle}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                Edit
              </button>
              <button
                onClick={handleRemoveTask}
                className="text-red-600 hover:text-red-700 text-sm font-medium"
              >
                Delete
              </button>
            </div>
          </div>

          {taskItem.description && (
            <p className="text-gray-600 text-sm leading-relaxed">{taskItem.description}</p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <span className={`px-2 py-1 rounded-md text-xs font-medium ${getStatusClass(taskItem.status)}`}>
              {taskItem.status.replace('-', ' ')}
            </span>

            {taskItem.due_date && (
              <span className="text-xs text-gray-500">
                Due: {formatDate(taskItem.due_date)}
              </span>
            )}

            <span className="text-xs text-gray-500">
              Created: {formatDate(taskItem.created_at)}
            </span>
          </div>

          <div className="pt-2 border-t border-gray-100">
            <div className="flex flex-wrap gap-2">
              {['pending', 'in-progress', 'completed'].map((status) => (
                <button
                  key={status}
                  onClick={() => handleStatusChange(status)}
                  disabled={taskItem.status === status}
                  className={`text-xs px-3 py-1 rounded-md font-medium transition-colors ${
                    taskItem.status === status
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {status.replace('-', ' ')}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskCard;
