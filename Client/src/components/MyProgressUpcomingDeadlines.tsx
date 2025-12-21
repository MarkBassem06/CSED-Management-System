import React from 'react';

export default function MyProgressUpcomingDeadlines({ task }: { task: any }) {
    
    const rawTitle = task.taskData?.title || task.title || "";

    const subject = rawTitle.split('-')[0]?.trim();
    const assignment = rawTitle.split('-')[1]?.trim() || "General Task";

    const deadline = task.taskData?.deadline || task.deadline;
    const d = new Date(deadline);
    const dueDate = d.toLocaleDateString('en-GB', { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    return (
        <div className="flex justify-between items-center py-2 border-2 border-border-dark bg-surface-dark rounded-lg p-4 my-4">
            <div>
                <h4 className="font-semibold text-text-dark text-sm">{subject}</h4>
                <p className="text-xs text-text-muted-dark">{assignment}</p>
            </div>

            <span className="text-xs font-medium text-red-400 bg-red-500/10 px-2 py-1 rounded text-right">
                {dueDate}
            </span>
        </div>
    );
}