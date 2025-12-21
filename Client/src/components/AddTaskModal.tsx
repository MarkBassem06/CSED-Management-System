import React, { useState } from 'react';
import { X, Calendar, Link as LinkIcon, AlertCircle } from 'lucide-react'; // Assuming you use lucide-react or similar

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (taskData: any) => void;
  courseTitle: string;
}

export default function AddTaskModal({ isOpen, onClose, onSubmit, courseTitle }: AddTaskModalProps) {
  const [formData, setFormData] = useState({
    title: '',
    link: '',
    deadline: '',
    priority: 'medium'
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    onClose();
    // Reset form
    setFormData({ title: '', link: '', deadline: '', priority: 'medium' });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-[#1e293b] border border-gray-700 rounded-xl shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700 bg-[#0f172a]">
          <h2 className="text-xl font-bold text-white">Add Task</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Context */}
          <div className="text-sm text-blue-400 font-medium mb-4">
            Adding to: {courseTitle}
          </div>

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

          {/* Link */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
              <LinkIcon size={16} /> PDF/Resource Link
            </label>
            <input
              required
              type="url"
              placeholder="https://..."
              className="w-full px-4 py-2 bg-[#334155] border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              value={formData.link}
              onChange={(e) => setFormData({ ...formData, link: e.target.value })}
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

          {/* Actions */}
          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-300 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors"
            >
              Create Task
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}