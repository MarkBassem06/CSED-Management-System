import React from 'react';

// Define types for the props to ensure type safety
export interface CourseItem {
  code: string;
  name: string;
  isCompleted: boolean;
  isLocked: boolean;
  isActive?: boolean;
}

interface LevelCardProps {
  levelNumber: number;
  title: string;
  description: string;
  status: 'completed' | 'in-progress' | 'locked';
  progress: number;
  totalCourses: number;
  completedCoursesCount: number;
  credits: number;
  courses: CourseItem[];
}

const LevelCard: React.FC<LevelCardProps> = ({
  levelNumber,
  title,
  description,
  status,
  progress,
  totalCourses,
  completedCoursesCount,
  credits,
  courses
}) => {
  
  // Dynamic Styles Configuration based on Status
  const styles = {
    completed: {
      borderColor: 'border-emerald-500/20',
      iconBg: 'bg-emerald-500',
      iconColor: 'text-white',
      badgeBg: 'bg-emerald-500/10',
      badgeText: 'text-emerald-400',
      badgeLabel: 'Completed',
      progressBarColor: 'bg-emerald-500',
      courseIcon: 'fa-solid fa-circle-check',
      courseIconColor: 'text-emerald-400',
      activeBorder: ''
    },
    'in-progress': {
      borderColor: 'border-purple-500/20',
      iconBg: 'bg-purple-600',
      iconColor: 'text-white',
      badgeBg: 'bg-purple-500/10',
      badgeText: 'text-purple-400',
      badgeLabel: 'In Progress',
      progressBarColor: 'bg-purple-600',
      courseIcon: 'fa-regular fa-circle', // Default for active, specific logic inside
      courseIconColor: 'text-purple-400',
      activeBorder: 'border-purple-500/30 shadow-[0_0_15px_rgba(168,85,247,0.15)]' // Glow effect for active card
    },
    locked: {
      borderColor: 'border-white/5',
      iconBg: 'bg-white/5',
      iconColor: 'text-text-muted-dark',
      badgeBg: 'bg-white/5',
      badgeText: 'text-text-muted-dark',
      badgeLabel: 'Locked',
      progressBarColor: 'bg-white/10',
      courseIcon: 'fa-solid fa-lock',
      courseIconColor: 'text-white/20',
      activeBorder: ''
    }
  };

  const currentStyle = styles[status];

  return (
    <div className={`bg-surface-dark border rounded-2xl p-6 transition-all duration-300 ${currentStyle.borderColor} ${status === 'in-progress' ? currentStyle.activeBorder : ''}`}>
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-6">
        <div className="flex gap-4">
          {/* Level Number Icon */}
          <div className="relative">
             <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl shadow-lg ${currentStyle.iconBg} ${currentStyle.iconColor}`}>
                {status === 'completed' ? <i className="fa-solid fa-check"></i> : 
                 status === 'locked' ? <i className="fa-solid fa-lock"></i> : 
                 <i className="fa-solid fa-chart-line"></i>}
             </div>
             {status === 'in-progress' && <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-0.5 h-6 bg-purple-500/20"></div>}
          </div>

          <div>
            <div className="flex items-center gap-3 mb-1">
              <h3 className="text-xl font-bold text-white">Level {levelNumber}</h3>
              <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${currentStyle.badgeBg} ${currentStyle.badgeText}`}>
                {currentStyle.badgeLabel}
              </span>
            </div>
            <h4 className="text-base text-gray-200 font-medium">{title}</h4>
            <p className="text-sm text-text-muted-dark mt-1">{description}</p>
          </div>
        </div>

        <div className="text-right hidden md:block">
          <div className="text-2xl font-bold text-white mb-1">
            {completedCoursesCount} <span className="text-base font-normal text-text-muted-dark">/ {totalCourses}</span>
          </div>
          <p className="text-xs text-text-muted-dark">courses completed</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between text-xs text-text-muted-dark mb-2">
          <span>Level Progress</span>
          <span className="text-white">{progress}%</span>
        </div>
        <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-500 ${currentStyle.progressBarColor}`} 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        {courses.map((course, idx) => {
          // Determine icon logic for individual courses within the level
          let iconClass = currentStyle.courseIcon;
          let colorClass = currentStyle.courseIconColor;
          let borderClass = "border-white/5";

          if (status === 'in-progress') {
             if (course.isCompleted) {
                iconClass = "fa-solid fa-circle-check";
                colorClass = "text-purple-400";
                borderClass = "border-purple-500/20";
             } else if (course.isLocked) {
                iconClass = "fa-solid fa-lock";
                colorClass = "text-white/20";
             } else {
                iconClass = "fa-regular fa-circle"; // Active/Current
                colorClass = "text-white";
                borderClass = "border-white/20 bg-white/5";
             }
          }

          return (
            <div key={idx} className={`p-3 rounded-lg border ${borderClass} bg-black/20 flex items-center gap-3`}>
              <i className={`${iconClass} ${colorClass} text-lg shrink-0`}></i>
              <div className="overflow-hidden">
                <h5 className={`text-sm font-medium truncate ${course.isLocked ? 'text-text-muted-dark' : 'text-white'}`}>
                  {course.name}
                </h5>
                <p className="text-[11px] text-text-muted-dark font-mono">{course.code}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Info */}
      <div className="flex justify-between items-center pt-4 border-t border-white/5 text-xs text-text-muted-dark">
         <div className="flex gap-4">
            <span><i className="fa-solid fa-book-open mr-1"></i> {totalCourses} Courses</span>
            <span><i className="fa-solid fa-graduation-cap mr-1"></i> {credits} Credits</span>
         </div>
         {status === 'completed' && <div className="text-emerald-400 flex items-center gap-1"><i className="fa-solid fa-check-circle"></i> Completed</div>}
         {status === 'in-progress' && <div className="text-purple-400 font-medium">Currently Active</div>}
      </div>

    </div>
  );
};

export default LevelCard;