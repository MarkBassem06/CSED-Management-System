import React from 'react';
import { Link } from 'react-router-dom';

export default function CoursCard(props: any) {
  
  // Handler for the Add Task button
  const handleAddTaskClick = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent any parent link navigation
    e.stopPropagation(); // Stop event bubbling
    if (props.onAddTask) {
      props.onAddTask(props.id);
    }
  };

  return (
    <div 
      className="
        relative flex flex-col items-start p-6 rounded-2xl border-2 w-full h-full
        bg-[var(--surface-dark)]
        border-[var(--border-dark)] 
        group
        hover:scale-[1.02] 
        hover:border-[var(--primary-dark)] 
        transition-all duration-300 ease-in-out
        hover:shadow-xl hover:shadow-violet-900/10
      "
    >
        {/* Header: Icon and (Badge OR Admin Button) */}
        <div className="flex justify-between items-start w-full mb-4">
            {/* Book Icon */}
            <div className="w-12 h-12 bg-[#2A2A3C] border border-[#3A3A55] rounded-xl flex items-center justify-center group-hover:bg-violet-900/20 transition-colors">
                <i className="fa-solid fa-book-open text-xl text-[#A78BFA]"></i>
            </div>

            {/* Right Side: Admin Button or User Status */}
            <div className="flex flex-col items-end">
              {props.isAdmin ? (
                // --- ADMIN BUTTON ---
                <button 
                  onClick={handleAddTaskClick}
                  className="
                    flex items-center gap-2 px-3 py-1.5 
                    bg-violet-600 hover:bg-violet-500 
                    text-white text-xs font-bold 
                    rounded-lg transition-all 
                    shadow-lg shadow-violet-900/20 
                    border border-violet-500/50 
                    hover:scale-105 active:scale-95
                    z-10
                  "
                >
                  <i className="fa-solid fa-plus"></i>
                  <span>Add Task</span>
                </button>
              ) : (
                // --- STUDENT STATUS BADGES ---
                <>
                  {props.isCompleted ? (
                      <span className="h-fit px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold rounded-lg">
                        Completed
                      </span>
                  ) : props.progressPercentage > 0 ? (
                      <span className="h-fit px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-semibold rounded-lg">
                        In Progress
                      </span>
                  ) : null}
                </>
              )}
            </div>
        </div>

        {/* LINK TO DETAILS PAGE */}
        <Link to={`/courses/${props.id}`} className="hover:underline decoration-[var(--primary-dark)] decoration-2 underline-offset-4">
            <h3 className="text-xl font-bold text-[var(--text-dark)] mb-1 group-hover:text-[var(--primary-dark)] transition-colors">
                {props.title}
            </h3>
        </Link>
        
        <p className="text-sm font-medium text-[var(--primary-dark)] mb-3">
            {props.code} • Level {props.level}
        </p>

        <p className="text-sm text-[var(--text-muted-dark)] mb-6 line-clamp-3 leading-relaxed">
            {props.description}
        </p>

        {/* Footer: Progress Bar */}
        <div className="w-full mt-auto pt-4 border-t border-[var(--border-dark)]"> 
            <div className="flex justify-between text-xs font-medium text-[var(--text-muted-dark)] mb-2">
                <span>Progress</span>
                <span className="text-[var(--text-dark)]">
                    {/* Calculate materials finished based on percentage */}
                    {Math.round((props.progressPercentage / 100) * props.totalMaterials)} / {props.totalMaterials} Materials
                </span>
            </div>
            
            <div className="w-full bg-[#2A2A3C] rounded-full h-2 overflow-hidden">
                <div 
                    className={`h-full rounded-full transition-all duration-700 ease-out ${props.isCompleted ? 'bg-emerald-500' : 'bg-[var(--primary-dark)]'}`}
                    style={{ width: `${props.progressPercentage}%` }}
                ></div>
            </div>
        </div>
    </div>
  )
}