import { X, Calendar, AlertCircle } from 'lucide-react';

interface ManageTasksModalProps {
  isOpen: boolean;
  onClose: () => void;
  courseTasks: any[];
  courseTitle: string;
  onSelectTask: (task: any) => void;
}

export default function ManageTasksModal({ 
  isOpen, 
  onClose, 
  courseTasks, 
  courseTitle,
  onSelectTask 
}: ManageTasksModalProps) {
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-2xl bg-[#1e293b] border border-gray-700 rounded-xl shadow-2xl overflow-hidden max-h-[80vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700 bg-[#0f172a]">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <i className="fa-solid fa-tasks text-violet-400"></i>
              Manage Tasks
            </h2>
            <p className="text-sm text-gray-400 mt-1">{courseTitle}</p>
          </div>
          <button 
            onClick={onClose} 
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {courseTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <AlertCircle size={48} className="text-gray-500 mb-4 opacity-50" />
              <p className="text-gray-400 text-sm">No tasks found for this course</p>
              <p className="text-gray-500 text-xs mt-1">Add a task to get started</p>
            </div>
          ) : (
            <div className="space-y-3">
              {courseTasks.map((task: any) => {
                const deadline = new Date(task.deadline);
                const isOverdue = deadline < new Date() && !task.isCompleted;
                
                return (
                  <div 
                    key={task.id}
                    onClick={() => {
                      onSelectTask(task);
                    }}
                    className="flex items-center justify-between p-4 bg-[#334155] border border-gray-700 rounded-lg hover:border-violet-500 hover:bg-[#334155]/80 transition-all cursor-pointer group"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-semibold text-white group-hover:text-violet-400 transition-colors">
                          {task.title}
                        </h4>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border capitalize ${
                          task.priority === 'high' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                          task.priority === 'low' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                          'bg-blue-500/10 text-blue-400 border-blue-500/20'
                        }`}>
                          {task.priority}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-gray-400">
                        <span className="flex items-center gap-1">
                          <Calendar size={12} />
                          {deadline.toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </span>
                        {isOverdue && (
                          <span className="text-red-400 font-semibold">⚠ Overdue</span>
                        )}
                      </div>
                    </div>
                    <div className="text-xs text-gray-500 group-hover:text-violet-400 transition-colors flex items-center gap-2">
                      <span>Click to edit</span>
                      <i className="fa-solid fa-arrow-right"></i>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-700 bg-[#0f172a] flex justify-between items-center">
          <p className="text-xs text-gray-400">
            {courseTasks.length} {courseTasks.length === 1 ? 'task' : 'tasks'} total
          </p>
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
