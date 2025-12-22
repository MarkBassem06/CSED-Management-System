import { useState, useEffect } from 'react';
import { X, Calendar, AlertCircle } from 'lucide-react';
import apiRequest from '../apiRequest/apiRequest';

interface EditTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: any;
  onSuccess: () => void;
}

export default function EditTaskModal({ isOpen, onClose, task, onSuccess }: EditTaskModalProps) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    deadline: '',
    priority: 'medium'
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (task && isOpen) {
      // Convert deadline to datetime-local format
      const deadlineDate = new Date(task.deadline);
      const localDateTime = new Date(deadlineDate.getTime() - deadlineDate.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);

      setFormData({
        title: task.title || '',
        description: task.description || '',
        deadline: localDateTime,
        priority: task.priority || 'medium'
      });
    }
  }, [task, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Convert deadline to ISO-8601 format
      const deadlineISO = new Date(formData.deadline).toISOString();

      await apiRequest.put(`/courses/tasks/${task.id}`, {
        title: formData.title,
        description: formData.description,
        deadline: deadlineISO,
        priority: formData.priority,
      });

      alert('Task updated successfully!');
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error updating task:', error);
      alert(error.response?.data?.error || 'Failed to update task');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this task? This action cannot be undone.')) {
      return;
    }

    setIsLoading(true);
    try {
      await apiRequest.delete(`/courses/tasks/${task.id}`);
      alert('Task deleted successfully!');
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error deleting task:', error);
      alert(error.response?.data?.error || 'Failed to delete task');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-[#1e293b] border border-gray-700 rounded-xl shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700 bg-[#0f172a]">
          <h2 className="text-xl font-bold text-white">Edit Task</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Title */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Task Title</label>
            <input
              required
              type="text"
              placeholder="e.g. Lab 4 Submission"
              className="w-full px-4 py-2 bg-[#334155] border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Description / Link</label>
            <textarea
              required
              rows={3}
              placeholder="Task description or resource link"
              className="w-full px-4 py-2 bg-[#334155] border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500 resize-none"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          {/* Row: Deadline & Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                <Calendar size={16} /> Deadline
              </label>
              <input
                required
                type="datetime-local"
                className="w-full px-4 py-2 bg-[#334155] border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500 [color-scheme:dark]"
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                <AlertCircle size={16} /> Priority
              </label>
              <select
                className="w-full px-4 py-2 bg-[#334155] border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={handleDelete}
              disabled={isLoading}
              className="flex-1 px-4 py-2 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors disabled:opacity-50"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
