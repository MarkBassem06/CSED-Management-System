import React from 'react';
import { Link } from 'react-router-dom';

interface CoursCardProps {
  id: string;
  title: string;
  description: string;
  code: string;
  level: number;
  progressPercentage: number;
  isCompleted: boolean;
  totalMaterials: number;
  isAdmin?: boolean;
  isEnrolled?: boolean; // New prop to explicitly check enrollment
  onAddTask?: (id: string) => void;
  onEnroll?: (id: string) => void; // New prop for enrollment
}

export default function CoursCard(props: CoursCardProps) {
  
  // Handler for the Add Task button
  const handleAddTaskClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (props.onAddTask) {
      props.onAddTask(props.id);
    }
  };

  // Handler for the Enroll button
  const handleEnrollClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (props.onEnroll) {
      props.onEnroll(props.id);
    }
  };

  // Determine enrollment status:
  // If explicitly passed (props.isEnrolled), use it.
  // Otherwise, assume enrolled if they have progress > 0 or are completed.
  const isEnrolled = props.isEnrolled ?? (props.progressPercentage > 0 || props.isCompleted);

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
        {/* Header: Icon and (Badge OR Admin/Enroll Button) */}
        <div className="flex justify-between items-start w-full mb-4">
            {/* Book Icon */}
            <div className="w-12 h-12 bg-[#2A2A3C] border border-[#3A3A55] rounded-xl flex items-center justify-center group-hover:bg-violet-900/20 transition-colors">
                <i className="fa-solid fa-book-open text-xl text-[#A78BFA]"></i>
            </div>

            {/* Right Side: Action Buttons or Status */}
            <div className="flex flex-col items-end z-10">
              
              {/* CASE 1: ADMIN */}
              {props.isAdmin ? (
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
                  "
                >
                  <i className="fa-solid fa-plus"></i>
                  <span>Add Task</span>
                </button>
              ) : (
                /* CASE 2: STUDENT */
                <>
                  {isEnrolled ? (
                     /* STATUS BADGES (Already Enrolled) */
                     <>
                       {props.isCompleted ? (
                           <span className="h-fit px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold rounded-lg">
                             Completed
                           </span>
                       ) : (
                           <span className="h-fit px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-semibold rounded-lg">
                             In Progress
                           </span>
                       )}
                     </>
                  ) : (
                    /* ENROLL BUTTON (Not Enrolled) */
                    <button 
                      onClick={handleEnrollClick}
                      className="
                        flex items-center gap-2 px-4 py-1.5 
                        bg-white text-black hover:bg-gray-200
                        text-xs font-bold uppercase tracking-wide
                        rounded-lg transition-all 
                        shadow-lg shadow-white/10
                        hover:scale-105 active:scale-95
                      "
                    >
                      <i className="fa-solid fa-user-plus"></i>
                      <span>Enroll</span>
                    </button>
                  )}
                </>
              )}
            </div>
        </div>

        {/* LINK TO DETAILS PAGE */}
        <Link to={`/courses/${props.id}`} className="hover:underline decoration-[var(--primary-dark)] decoration-2 underline-offset-4 block w-full">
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

        {/* Footer: Progress Bar (Only show if enrolled) */}
        {isEnrolled ? (
          <div className="w-full mt-auto pt-4 border-t border-[var(--border-dark)]"> 
              <div className="flex justify-between text-xs font-medium text-[var(--text-muted-dark)] mb-2">
                  <span>Progress</span>
                  <span className="text-[var(--text-dark)]">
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
        ) : (
          /* Footer: Placeholder if not enrolled */
          <div className="w-full mt-auto pt-4 border-t border-[var(--border-dark)] opacity-50">
               <div className="text-xs text-[var(--text-muted-dark)] italic flex items-center gap-2">
                 <i className="fa-solid fa-lock text-xs"></i>
                 Enroll to track progress
               </div>
           </div>
        )}
    </div>
  )
}