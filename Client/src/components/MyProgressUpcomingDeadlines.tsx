import { CheckCircle2, Loader2, Info, Clock, ExternalLink } from 'lucide-react';

interface TaskProps {
    task: any;
    onComplete: (taskId: string) => void;
    onViewDetails: (task: any) => void;
    isCompleting: boolean;
}

export default function MyProgressUpcomingDeadlines({ task, onComplete, onViewDetails, isCompleting }: TaskProps) {
    
    const rawTitle = task.taskData?.title || task.title || "";
    const subject = rawTitle.split('-')[0]?.trim() || "Course Task";
    const assignment = rawTitle.split('-')[1]?.trim() || rawTitle || "General Task";

    const deadline = task.taskData?.deadline || task.deadline;
    const d = new Date(deadline);
    const isUrgent = new Date(deadline).getTime() - Date.now() < 24 * 60 * 60 * 1000;
    const taskUrl = task.taskData?.description || task.description || "";

    const handleCardClick = () => {
        if (taskUrl && taskUrl.trim()) {
            const newWindow = window.open(taskUrl, '_blank', 'noopener,noreferrer');
            if (newWindow) newWindow.opener = null;
        }
    };

    const day = d.getDate();
    const month = d.toLocaleString('default', { month: 'short' });
    const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Check if task is already completed (from prop data)
    const isDone = task.isCompleted;

    return (
        <div 
            onClick={handleCardClick}
            className={`
                group relative flex items-center gap-4 p-4 mb-4
                rounded-2xl border transition-all duration-300 cursor-pointer
                ${isDone 
                    ? 'border-emerald-500/30 bg-emerald-900/10 opacity-60 hover:opacity-100' // COMPLETED STYLE
                    : isCompleting 
                        ? 'border-green-500/30 bg-green-500/5 opacity-60 pointer-events-none' // COMPLETING LOADING STYLE
                        : 'bg-[#1e1e2e]/60 backdrop-blur-md border-white/5 hover:border-violet-500/30 hover:bg-[#1e1e2e] hover:-translate-y-1 hover:shadow-lg' // ACTIVE STYLE
                }
            `}
        >
            {/* LEFT: Date Box */}
            <div className={`
                flex flex-col items-center justify-center 
                w-14 h-14 rounded-xl border shrink-0 transition-colors
                ${isDone 
                    ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400' 
                    : isUrgent 
                        ? 'bg-red-500/10 border-red-500/20 text-red-400' 
                        : 'bg-white/5 border-white/10 text-gray-400 group-hover:text-white group-hover:border-violet-500/30'
                }
            `}>
                <span className="text-[10px] font-bold uppercase tracking-wider">{month}</span>
                <span className="text-xl font-bold leading-none">{day}</span>
            </div>

            {/* MIDDLE: Text Content */}
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border truncate max-w-[150px]
                        ${isDone ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-white/5 text-gray-400 border-white/5'}
                    `}>
                        {subject}
                    </span>
                    
                    {!isDone && isUrgent && (
                        <span className="relative flex h-2 w-2" title="Urgent: Due within 24h">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                        </span>
                    )}
                </div>

                <h4 className={`font-medium text-sm truncate pr-2 transition-colors ${isDone ? 'text-gray-400 line-through' : 'text-white group-hover:text-violet-300'}`} title={assignment}>
                    {assignment}
                </h4>

                <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                     <span className="flex items-center gap-1"><Clock size={12}/> {time}</span>
                     {taskUrl && <span className="flex items-center gap-1 text-blue-400/70"><ExternalLink size={12}/> Link</span>}
                </div>
            </div>

            {/* RIGHT: Actions */}
            <div className="flex items-center gap-2 shrink-0">
                {/* Details Button */}
                <button
                    onClick={(e) => { e.stopPropagation(); onViewDetails(task); }}
                    className="p-2 rounded-lg bg-white/5 text-gray-400 hover:text-blue-400 hover:bg-blue-500/10 transition-colors border border-transparent hover:border-blue-500/20"
                    title="View Details"
                >
                    <Info size={18} />
                </button>

                {/* Complete Button */}
                <button
                    onClick={(e) => { 
                        e.stopPropagation(); 
                        if (!isDone) onComplete(task.id); 
                    }}
                    disabled={isCompleting || isDone}
                    className={`
                        flex items-center justify-center w-9 h-9 rounded-lg border transition-all
                        ${isDone 
                            ? 'bg-emerald-500 text-white border-emerald-600 shadow-md shadow-emerald-500/20 cursor-default' // DONE STATE
                            : isCompleting
                                ? 'bg-green-500/20 text-green-400 border-green-500/20' // LOADING STATE
                                : 'bg-white/5 text-gray-400 border-transparent hover:bg-green-500 hover:text-white hover:border-green-400 hover:shadow-[0_0_10px_rgba(34,197,94,0.4)]' // ACTIVE STATE
                        }
                    `}
                    title={isDone ? "Completed" : "Mark as Complete"}
                >
                    {isCompleting ? (
                        <Loader2 size={16} className="animate-spin" />
                    ) : (
                        <CheckCircle2 size={18} />
                    )}
                </button>
            </div>
        </div>
    );
}