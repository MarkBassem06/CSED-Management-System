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
  isEnrolled?: boolean; 
  onAddTask?: (id: string) => void;
  onEditTasks?: (id: string) => void;
  onEnroll?: (id: string) => void; 
}

export default function CoursCard(props: CoursCardProps) {
  
  const handleAddTaskClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (props.onAddTask) props.onAddTask(props.id);
  };

  const handleEditTasksClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (props.onEditTasks) props.onEditTasks(props.id);
  };

  const handleEnrollClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (props.onEnroll) props.onEnroll(props.id);
  };

  // Student logic: check if enrolled
  const isEnrolled = props.isEnrolled ?? (props.progressPercentage > 0 || props.isCompleted);

  return (
    <div 
      className="
        group relative flex flex-col w-full h-full
        bg-[#1e1e2e] /* Deep dark background */
        border border-white/5 
        rounded-2xl overflow-hidden
        transition-all duration-300 ease-out
        hover:-translate-y-1 
        hover:shadow-2xl hover:shadow-violet-500/10
        hover:border-violet-500/30
      "
    >
      {/* BACKGROUND DECORATION (Subtle Gradient Blob) */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-violet-600/5 rounded-full blur-3xl -z-10 transition-opacity group-hover:opacity-100 opacity-0"></div>

      <div className="p-6 flex flex-col h-full z-10">
        
        {/* --- HEADER: Icon & Actions --- */}
        <div className="flex justify-between items-start mb-5">
            
            {/* Icon Box */}
            <div className="
              w-12 h-12 rounded-xl 
              bg-gradient-to-br from-gray-800 to-gray-900 
              border border-white/10
              flex items-center justify-center 
              text-violet-400 text-lg shadow-inner
              group-hover:from-violet-600 group-hover:to-fuchsia-600 group-hover:text-white group-hover:border-transparent
              transition-all duration-300
            ">
                <i className="fa-solid fa-graduation-cap"></i>
            </div>

            {/* Actions (Admin or Enroll) */}
            <div className="flex items-center gap-2">
              {props.isAdmin ? (
                <>
                  <button 
                    onClick={handleEditTasksClick}
                    className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white flex items-center justify-center transition-colors border border-white/5"
                    title="Edit Tasks"
                  >
                    <i className="fa-solid fa-pen text-xs"></i>
                  </button>
                  <button 
                    onClick={handleAddTaskClick}
                    className="w-8 h-8 rounded-lg bg-violet-600 hover:bg-violet-500 text-white flex items-center justify-center transition-colors shadow-lg shadow-violet-900/20"
                    title="Add New Task"
                  >
                    <i className="fa-solid fa-plus text-xs"></i>
                  </button>
                </>
              ) : (
                !isEnrolled && (
                  <button 
                    onClick={handleEnrollClick}
                    className="
                      px-3 py-1.5 rounded-lg 
                      bg-white text-black 
                      text-[11px] font-bold uppercase tracking-wide
                      hover:bg-gray-200 transition-colors
                      shadow-lg shadow-white/5
                    "
                  >
                    Enroll
                  </button>
                )
              )}
            </div>
        </div>

        {/* --- CONTENT --- */}
        <div className="flex-1">
          {/* Badges Row */}
          <div className="flex items-center gap-2 mb-3">
             <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-white/5 text-gray-400 border border-white/5">
               {props.code}
             </span>
             <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-violet-500/10 text-violet-300 border border-violet-500/20">
               Lvl {props.level}
             </span>
          </div>

          {/* Title */}
          <Link to={`/courses/${props.id}`} className="block group/title">
            <h3 className="text-xl font-bold text-white mb-2 leading-tight group-hover/title:text-violet-400 transition-colors">
                {props.title}
            </h3>
          </Link>

          {/* Description */}
          <p className="text-sm text-gray-400 line-clamp-2 leading-relaxed mb-4">
              {props.description}
          </p>
        </div>

        {/* --- FOOTER (Progress or Status) --- */}
        <div className="mt-auto pt-4 border-t border-white/5">
           
           {!props.isAdmin && isEnrolled ? (
             <div className="space-y-2">
                <div className="flex justify-between items-end">
                   <div className="flex items-center gap-2">
                      {props.isCompleted ? (
                        <span className="text-emerald-400 text-xs font-bold flex items-center gap-1">
                           <i className="fa-solid fa-check-circle"></i> Completed
                        </span>
                      ) : (
                        <span className="text-amber-400 text-xs font-bold flex items-center gap-1">
                           <i className="fa-solid fa-clock"></i> In Progress
                        </span>
                      )}
                   </div>
                   <span className="text-[10px] font-medium text-gray-500">
                      {Math.round((props.progressPercentage / 100) * props.totalMaterials)}/{props.totalMaterials}
                   </span>
                </div>
                
                {/* Progress Bar */}
                <div className="w-full h-1.5 bg-gray-700/50 rounded-full overflow-hidden">
                   <div 
                      className={`h-full rounded-full transition-all duration-500 ${props.isCompleted ? 'bg-emerald-500' : 'bg-violet-500'}`}
                      style={{ width: `${props.progressPercentage}%` }}
                   ></div>
                </div>
             </div>
           ) : (
             <div className="flex items-center justify-between text-xs text-gray-500 h-8">
                {props.isAdmin ? (
                   <span>Admin Mode</span>
                ) : (
                   <span className="flex items-center gap-1.5 opacity-60">
                     <i className="fa-solid fa-lock text-[10px]"></i> Not Enrolled
                   </span>
                )}
             </div>
           )}

        </div>
      </div>
    </div>
  )
}