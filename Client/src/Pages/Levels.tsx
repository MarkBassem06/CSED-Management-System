import React, { useState, useEffect } from 'react';

// ------------------------------------------------------------------
// 🚧 DEMO MODE IMPORT: Delete this line when connecting to Backend
import userData from '../lib/user-data.json';
import type { CourseItem } from '../components/LevelCard';
import LevelCard from '../components/LevelCard';
// ------------------------------------------------------------------

// Define TypeScript interfaces for your data
interface EnrolledCourse {
  courseCode: string;
  isCompleted: boolean;
}

interface UserProfile {
  level: number;
  totalCreditsEarned: number;
  overallProgress: number;
  enrolledCourses: EnrolledCourse[];
}

interface AcademicLevel {
  level: number;
  title: string;
  description: string;
  totalCredits: number;
  courses: { code: string; name: string }[];
}

const Levels = () => {
  // ------------------------------------------------------------------
  // 🚧 BACKEND INTEGRATION STATE 🚧
  // Uncomment these lines when you are ready to fetch real data
  // ------------------------------------------------------------------
  /*
  const [user, setUser] = useState<UserProfile | null>(null);
  const [curriculum, setCurriculum] = useState<AcademicLevel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Fetch User Profile (Dynamic Data)
        // const userRes = await fetch('/api/student/profile');
        // const userData = await userRes.json();
        
        // 2. Fetch Curriculum (Static Data)
        // const currRes = await fetch('/api/academic-levels');
        // const currData = await currRes.json();

        // setUser(userData);
        // setCurriculum(currData);
      } catch (err) {
        console.error("Failed to load levels data:", err);
        setError("Could not load academic data.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <div className="text-white p-10">Loading academic path...</div>;
  if (error || !user) return <div className="text-red-400 p-10">Error: {error}</div>;
  */

  // ------------------------------------------------------------------
  // 🚧 DEMO DATA MAPPING 🚧
  // Comment out/Delete this block when Backend is active
  // ------------------------------------------------------------------
  const user = userData.users[0]; // Simulating the logged-in user
  const curriculum = userData.academicLevels; // Simulating the curriculum API
  // ------------------------------------------------------------------


  // ==================================================================
  //  CORE LOGIC (Works for both Demo and Real Backend)
  //  This merges the "Curriculum Plan" with the "User's Progress"
  // ==================================================================
  const levelsData = curriculum.map((level) => {
    
    // Map the static courses to the user's actual progress
    const mergedCourses: CourseItem[] = level.courses.map((staticCourse) => {
      // Check if user is enrolled in this specific course
      const enrolled = user.enrolledCourses.find((c: any) => c.courseCode === staticCourse.code);
      
      let isCompleted = false;
      let isLocked = true;

      // Status Logic
      if (user.level > level.level) {
        // Past levels are fully unlocked/completed
        isCompleted = true;
        isLocked = false;
      } else if (user.level === level.level) {
        // Current level: check individual enrollment
        if (enrolled) {
           isCompleted = enrolled.isCompleted;
           isLocked = false;
        } else {
           isLocked = true; // Not enrolled yet
        }
      } else {
        // Future levels are locked
        isLocked = true;
      }

      return {
        code: staticCourse.code,
        name: staticCourse.name,
        isCompleted,
        isLocked,
        isActive: !isLocked && !isCompleted
      };
    });

    // Calculate Level Stats
    const completedCount = mergedCourses.filter(c => c.isCompleted).length;
    const progress = Math.round((completedCount / mergedCourses.length) * 100);
    
    // Determine Card Status
    let status: 'completed' | 'in-progress' | 'locked' = 'locked';
    if (progress === 100) status = 'completed';
    else if (user.level === level.level) status = 'in-progress';
    else if (user.level > level.level) status = 'completed';

    return {
      ...level,
      status,
      progress,
      completedCount,
      courses: mergedCourses
    };
  });

  return (
    <div className="space-y-8 pb-12 animate-fade-in">
      
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h2 className="text-3xl font-bold text-white">Academic Levels</h2>
        <p className="text-text-muted-dark">Track your journey through the Computer and Systems Engineering program</p>
      </div>

      {/* Stats Bar */}
      <div className="bg-surface-dark border border-white/5 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-4 gap-6 items-center shadow-lg">
         
         <div className="md:border-r border-white/5 pr-4">
            <span className="text-xs text-text-muted-dark uppercase tracking-wider block mb-1">Current Level</span>
            <div className="text-2xl font-bold text-white">Level {user.level}</div>
         </div>

         <div className="md:border-r border-white/5 pr-4">
            <span className="text-xs text-text-muted-dark uppercase tracking-wider block mb-1">Total Credits</span>
            <div className="text-2xl font-bold text-white">{user.totalCreditsEarned} <span className="text-base text-text-muted-dark font-normal">/ 108</span></div>
         </div>

         <div className="md:border-r border-white/5 pr-4">
            <span className="text-xs text-text-muted-dark uppercase tracking-wider block mb-1">Courses Completed</span>
            <div className="text-2xl font-bold text-white">
              {user.enrolledCourses.filter((c: any) => c.isCompleted).length} 
              <span className="text-base text-text-muted-dark font-normal"> / {userData.metadata.totalCourses}</span>
            </div>
         </div>

         <div className="w-full">
            <div className="flex justify-between text-xs text-text-muted-dark mb-2">
               <span>Overall Progress</span>
               <span className="text-white">{user.overallProgress}%</span>
            </div>
            <div className="w-full h-2 bg-black/40 rounded-full overflow-hidden">
               <div 
                 className="h-full bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-full transition-all duration-1000" 
                 style={{ width: `${user.overallProgress}%` }}
               ></div>
            </div>
         </div>

      </div>

      {/* Levels List */}
      <div className="flex flex-col gap-6">
        {levelsData.map((level) => (
          <LevelCard
            key={level.level}
            levelNumber={level.level}
            title={level.title}
            description={level.description}
            status={level.status}
            progress={level.progress}
            totalCourses={level.courses.length}
            completedCoursesCount={level.completedCount}
            credits={level.totalCredits}
            courses={level.courses}
          />
        ))}
      </div>

    </div>
  );
};

export default Levels;