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
        {/* HEADER SECTION */}
        <div className="flex justify-between items-start w-full mb-4 gap-4">
            
            {/* Left: Book Icon */}
            <div className="w-12 h-12 bg-[#2A2A3C] border border-[#3A3A55] rounded-xl flex items-center justify-center group-hover:bg-violet-900/20 transition-colors shrink-0">
                <i className="fa-solid fa-book-open text-xl text-[#A78BFA]"></i>
            </div>

            {/* Right: Action Buttons Container */}
            <div className="flex flex-col items-end shrink-0 z-10 min-h-[32px]">
              
              {/* ------------------------------------------------------ */}
              {/* LOGIC: MUTUALLY EXCLUSIVE RENDERING                    */}
              {/* ------------------------------------------------------ */}
              
              {props.isAdmin ? (
                // ---------------------------------------------------
                // IF ADMIN: Render "Add Task" and "Edit Tasks" buttons
                // ---------------------------------------------------
                <div className="flex gap-2">
                  <button 
                    onClick={handleEditTasksClick}
                    className="
                      flex items-center gap-2 px-3 py-1.5 
                      bg-blue-600/20 hover:bg-blue-600/30
                      text-blue-400 text-xs font-bold 
                      rounded-lg transition-all 
                      border border-blue-500/50 
                      hover:scale-105 active:scale-95
                    "
                  >
                    <i className="fa-solid fa-edit"></i>
                    <span>Edit</span>
                  </button>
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
                </div>
              ) : (
                // ---------------------------------------------------
                // IF NOT ADMIN (Student): Check Enrollment
                // ---------------------------------------------------
                <>
                  {isEnrolled ? (
                     /* If Student IS Enrolled -> Show Status Badge */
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
                    /* If Student NOT Enrolled -> Show Enroll Button */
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

        {/* FOOTER */}
        {/* Logic: Only show progress bar if Enrolled AND NOT Admin (optional, depending if you want admins to see progress) */}
        {/* Currently: If Admin is NOT enrolled, they see the "Enroll to track" text, but they don't have the button to fix it. */}
        {/* Better UX: Hide footer for admins entirely or show placeholder */}
        
        {!props.isAdmin && isEnrolled ? (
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
        ) : !props.isAdmin ? (
          /* Placeholder for STUDENTS who are not enrolled */
          <div className="w-full mt-auto pt-4 border-t border-[var(--border-dark)] opacity-50">
               <div className="text-xs text-[var(--text-muted-dark)] italic flex items-center gap-2">
                 <i className="fa-solid fa-lock text-xs"></i>
                 Enroll to track progress
               </div>
           </div>
        ) : (
           /* Placeholder for ADMINS (Optional: keep layout consistent) */
           <div className="w-full mt-auto pt-4 border-t border-[var(--border-dark)] opacity-30">
               <div className="text-xs text-[var(--text-muted-dark)] italic">
                 Admin View
               </div>
           </div>
        )}
    </div>
  )
}