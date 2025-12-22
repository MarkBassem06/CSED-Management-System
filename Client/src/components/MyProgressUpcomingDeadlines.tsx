import { CheckCircle2, Loader2, Info } from 'lucide-react'; // Added Info icon

interface TaskProps {
    task: any;
    onComplete: (taskId: string) => void;
    onViewDetails: (task: any) => void; // New Prop
    isCompleting: boolean;
}

export default function MyProgressUpcomingDeadlines({ task, onComplete, onViewDetails, isCompleting }: TaskProps) {
    
    const rawTitle = task.taskData?.title || task.title || "";

    const subject = rawTitle.split('-')[0]?.trim();
    const assignment = rawTitle.split('-')[1]?.trim() || rawTitle || "General Task";

    const deadline = task.taskData?.deadline || task.deadline;
    const d = new Date(deadline);
    const dueDate = d.toLocaleDateString('en-GB', { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    const isUrgent = new Date(deadline).getTime() - Date.now() < 24 * 60 * 60 * 1000;

    // Extract task URL from task description
    const taskUrl = task.taskData?.description || task.description || "";

    const handleCardClick = () => {
        if (taskUrl && taskUrl.trim()) {
            const newWindow = window.open(taskUrl, '_blank', 'noopener,noreferrer');
            if (newWindow) newWindow.opener = null;
        }
    };

    return (
        <div 
            onClick={handleCardClick}
            className={`flex justify-between items-center py-2 border-2 rounded-lg p-4 my-4 transition-all duration-300 cursor-pointer ${
                isCompleting 
                    ? 'border-green-500 bg-green-500/10 scale-95 opacity-50' 
                    : 'border-border-dark bg-surface-dark hover:border-accent-dark'
            }`}
        >
            <div className="flex-1">
                <h4 className="font-semibold text-text-dark text-sm">{subject}</h4>
                <p className="text-xs text-text-muted-dark">{assignment}</p>
            </div>

            <div className="flex items-center gap-3">
                <span className={`text-xs font-medium px-2 py-1 rounded hidden md:inline-block ${
                    isUrgent 
                        ? 'text-red-400 bg-red-500/10' 
                        : 'text-yellow-400 bg-yellow-500/10'
                }`}>
                    {dueDate}
                </span>
                
                {/* --- NEW DETAILS BUTTON --- */}
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onViewDetails(task);
                    }}
                    className="p-1.5 rounded-lg text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 transition-colors"
                    title="Task Details"
                >
                    <Info size={16} />
                </button>

                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onComplete(task.id);
                    }}
                    disabled={isCompleting}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                        isCompleting
                            ? 'bg-green-500/20 text-green-400 cursor-not-allowed'
                            : 'bg-green-500/10 text-green-400 hover:bg-green-500/20 hover:scale-105 active:scale-95'
                    }`}
                    title="Mark as complete"
                >
                    {isCompleting ? (
                        <>
                            <Loader2 size={14} className="animate-spin" />
                            <span className="hidden sm:inline">Completing...</span>
                        </>
                    ) : (
                        <>
                            <CheckCircle2 size={14} />
                            <span className="hidden sm:inline">Complete</span>
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}