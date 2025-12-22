import React, { useEffect, useState } from 'react';
import { X, Calendar, Link as LinkIcon, FileText, BookOpen, User, GraduationCap, Loader2 } from 'lucide-react';
import apiRequest from '../apiRequest/apiRequest';

interface TaskDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  taskId: string | null; // Changed to accept ID
}

// Define interface based on your provided structure
interface TaskDetailData {
  id: string;
  isCompleted: boolean;
  taskData: {
    title: string;
    description: string;
    deadline: string; // Date comes as string from JSON
    priority: string;
    createdAt: string;
    course: {
      title: string;
      id: string;
      code: string;
      instructor: string;
      credits: number;
    };
  };
}

export default function TaskDetailsModal({ isOpen, onClose, taskId }: TaskDetailsModalProps) {
  const [task, setTask] = useState<TaskDetailData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Handle data structure variations (taskData vs direct properties)
  const title = task.taskData?.title || task.title || "Untitled Task";
  const link = (task.taskData?.description || task.description || task.taskData?.link || task.link || "").trim(); // Based on AddTaskModal logic, link is stored in description
  const deadline = task.taskData?.deadline || task.deadline;
  const priority = task.taskData?.priority || task.priority || "medium";

  useEffect(() => {
    if (isOpen && taskId) {
      const fetchTaskDetails = async () => {
        setLoading(true);
        setError(null);
        try {
          // CALLING THE ENDPOINT YOU REQUESTED
          const response = await apiRequest.get(`/tasks/${taskId}`);
          setTask(response.data.task); 
        } catch (err) {
          console.error("Failed to fetch task details", err);
          setError("Failed to load task details.");
        } finally {
          setLoading(false);
        }
      };
      fetchTaskDetails();
    } else {
      // Reset state when closed
      setTask(null);
    }
  }, [isOpen, taskId]);

  if (!isOpen) return null;

  // Formatting helpers
  const formatDate = (dateString: string) => {
    if (!dateString) return "No date";
    const d = new Date(dateString);
    return {
      date: d.toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
      time: d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    };
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-lg bg-[#1e293b] border border-gray-700 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700 bg-[#0f172a] shrink-0">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FileText size={20} className="text-blue-400" />
            Task Details
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content Body (Scrollable) */}
        <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
          
          {loading ? (
            <div className="flex flex-col items-center justify-center h-40 space-y-3">
              <Loader2 size={32} className="animate-spin text-blue-500" />
              <p className="text-gray-400 text-sm">Loading details...</p>
            </div>
          ) : error ? (
            <div className="text-red-400 text-center p-4 bg-red-500/10 rounded-lg border border-red-500/20">
              {error}
            </div>
          ) : task ? (
            <div className="space-y-6">
              
              {/* 1. Title & Priority */}
              <div>
                <div className="flex justify-between items-start mb-2">
                    <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Title</label>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border capitalize ${
                        task.taskData.priority === 'high' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                        task.taskData.priority === 'low' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                        'bg-blue-500/10 text-blue-400 border-blue-500/20'
                    }`}>
                        {task.taskData.priority} Priority
                    </span>
                </div>
                <h3 className="text-white text-xl font-semibold leading-tight">{task.taskData.title}</h3>
              </div>

              {/* 2. Course Info Card (Data from specific endpoint) */}
              {task.taskData.course && (
                <div className="bg-[#0f172a] border border-gray-700/50 rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-2 text-purple-400 mb-1">
                    <BookOpen size={16} />
                    <span className="text-xs font-bold uppercase tracking-wider">Course Details</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-gray-500 text-xs block">Course</span>
                      <div className="text-white font-medium">{task.taskData.course.title}</div>
                      <div className="text-xs text-gray-400">{task.taskData.course.code}</div>
                    </div>
                    
                    <div className="space-y-2">
                       <div>
                         <span className="text-gray-500 text-xs block flex items-center gap-1"><User size={10}/> Instructor</span>
                         <div className="text-gray-200 text-sm">{task.taskData.course.instructor}</div>
                       </div>
                       <div>
                         <span className="text-gray-500 text-xs block flex items-center gap-1"><GraduationCap size={10}/> Credits</span>
                         <div className="text-gray-200 text-sm">{task.taskData.course.credits} hrs</div>
                       </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 3. Deadline */}
              <div className="bg-[#334155]/30 p-4 rounded-lg border border-gray-700">
                 <label className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2 block flex items-center gap-2">
                    <Calendar size={14} /> Due Date
                 </label>
                 <div className="text-white">
                    <div className="font-semibold">{formatDate(task.taskData.deadline).date}</div>
                    <div className="text-sm text-gray-400">at {formatDate(task.taskData.deadline).time}</div>
                 </div>
              </div>

              {/* 4. Description / Link */}
              <div>
                 <label className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2 block flex items-center gap-2">
                    <LinkIcon size={14} /> Description / Link
                 </label>
                 {task.taskData.description && task.taskData.description.startsWith('http') ? (
                     <a 
                        href={task.taskData.description} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="flex items-center justify-between p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg text-blue-400 hover:bg-blue-500/20 transition-all group"
                     >
                        <span className="truncate pr-4 underline decoration-blue-500/50 underline-offset-4">{task.taskData.description}</span>
                        <i className="fa-solid fa-arrow-up-right-from-square text-xs group-hover:translate-x-1 transition-transform"></i>
                     </a>
                 ) : (
                     <p className="text-gray-300 bg-[#334155]/20 p-3 rounded-lg border border-white/5">
                        {task.taskData.description || "No description provided."}
                     </p>
                 )}
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-700 bg-[#0f172a] flex justify-end shrink-0">
             <button 
                onClick={onClose}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-sm font-medium rounded-lg transition-colors"
             >
                Close
             </button>
        </div>
      </div>
    </div>
  );
}