import { X, Calendar, Link as LinkIcon, FileText } from 'lucide-react';

interface TaskDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: any;
}

export default function TaskDetailsModal({ isOpen, onClose, task }: TaskDetailsModalProps) {
  if (!isOpen || !task) return null;

  // Handle data structure variations (taskData vs direct properties)
  const title = task.taskData?.title || task.title || "Untitled Task";
  const link = (task.taskData?.description || task.description || task.taskData?.link || task.link || "").trim(); // Based on AddTaskModal logic, link is stored in description
  const deadline = task.taskData?.deadline || task.deadline;
  const priority = task.taskData?.priority || task.priority || "medium";

  // Format Date
  const d = new Date(deadline);
  const formattedDate = d.toLocaleDateString('en-GB', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const formattedTime = d.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-md bg-[#1e293b] border border-gray-700 rounded-xl shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700 bg-[#0f172a]">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FileText size={20} className="text-blue-400" />
            Task Details
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          
          {/* Title & Priority */}
          <div>
            <div className="flex justify-between items-start mb-2">
                <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Task Title</label>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border capitalize ${
                    priority === 'high' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                    priority === 'low' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                    'bg-blue-500/10 text-blue-400 border-blue-500/20'
                }`}>
                    {priority} Priority
                </span>
            </div>
            <p className="text-white text-lg font-medium">{title}</p>
          </div>

          {/* Deadline */}
          <div className="bg-[#334155]/50 p-4 rounded-lg border border-gray-700">
             <label className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                <Calendar size={14} /> Deadline
             </label>
             <div className="text-white">
                <div className="font-semibold">{formattedDate}</div>
                <div className="text-sm text-gray-400">at {formattedTime}</div>
             </div>
          </div>

          {/* Link */}
          <div>
             <label className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                <LinkIcon size={14} /> Resource Link
             </label>
             {link ? (
                 <a 
                    href={link} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="flex items-center justify-between p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg text-blue-400 hover:bg-blue-500/20 transition-all group"
                 >
                    <span className="truncate pr-4">{link}</span>
                    <i className="fa-solid fa-arrow-up-right-from-square text-xs group-hover:translate-x-1 transition-transform"></i>
                 </a>
             ) : (
                 <p className="text-gray-500 italic text-sm">No link provided</p>
             )}
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-700 bg-[#0f172a] flex justify-end">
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