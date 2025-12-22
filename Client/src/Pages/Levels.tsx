import { useState, useEffect } from 'react';
import type { CourseItem } from '../components/LevelCard';
import LevelCard from '../components/LevelCard';
import apiRequest from '../apiRequest/apiRequest';

// Define TypeScript interfaces for your data
interface UserProfile {
  id: string;
  username: string;
  level: number;
  totalCreditsEarned: number;
  overallProgress: number;
  userCourses: any[];
}

interface AcademicLevel {
  id: string;
  level: number;
  title: string;
  courses: {
    id: string;
    code: string;
    title: string;
    description: string;
    credits: number;
  }[];
}

const Levels = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [levels, setLevels] = useState<AcademicLevel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userId = localStorage.getItem("user");
        if (!userId) {
          setError("User ID not found");
          setLoading(false);
          return;
        }

        // Fetch User Dashboard
        const userRes = await apiRequest.get(`/users/dashboard/${userId}`);
        const userData = userRes.data.user;
        
        // Fetch All Levels with Courses
        const levelsRes = await apiRequest.get('/levels');
        const levelsData = levelsRes.data.levels;

        setUser(userData);
        setLevels(levelsData);
      } catch (err) {
        console.error("Failed to load levels data:", err);
        setError("Could not load academic data.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Loading State
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-4 border-violet-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-400 font-medium animate-pulse">Mapping your academic path...</p>
      </div>
    </div>
  );

  // Error State
  if (error || !user) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-red-500/10 border border-red-500/20 p-6 rounded-2xl text-center">
        <i className="fa-solid fa-triangle-exclamation text-3xl text-red-400 mb-3"></i>
        <h3 className="text-xl font-bold text-white mb-1">Unable to load data</h3>
        <p className="text-red-300">{error}</p>
      </div>
    </div>
  );


  // ==================================================================
  //  CORE LOGIC - Merges Curriculum with User's Progress
  // ==================================================================
  const levelsData = levels.map((level) => {
    
    // Map the courses to the user's actual progress
    const mergedCourses: CourseItem[] = level.courses.map((course) => {
      // Check if user is enrolled in this specific course
      const enrolled = user.userCourses?.find((uc: any) => uc.courseId === course.id);
      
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
        code: course.code,
        name: course.title,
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

    // Calculate total credits for this level
    const totalCredits = level.courses.reduce((acc, c) => acc + (c.credits || 0), 0);

    return {
      level: level.level,
      title: level.title,
      description: `Level ${level.level} courses`,
      status,
      progress,
      completedCount,
      totalCredits,
      courses: mergedCourses
    };
  });

  const totalCoursesCount = levels.reduce((acc, l) => acc + l.courses.length, 0);
  const totalCompletedCourses = user.userCourses?.filter((c: any) => c.isCompleted).length || 0;

  return (
    <div className="relative min-h-screen bg-[var(--background-dark)] pb-12 overflow-hidden">
      
      {/* Ambient Background Glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-fuchsia-600/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto space-y-10">
      
        {/* Header Section */}
        <div className="flex flex-col gap-2 border-b border-white/5 pb-6">
          <h2 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
            Academic Levels
          </h2>
          <p className="text-[var(--text-muted-dark)] text-lg">
            Track your journey through the Computer & Systems Engineering curriculum.
          </p>
        </div>

        {/* Enhanced Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           
           {/* Card 1: Current Level */}
           <div className="relative group overflow-hidden bg-[#1e1e2e]/60 backdrop-blur-md border border-white/5 rounded-2xl p-6 hover:border-violet-500/30 transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-violet-500/10 rounded-full blur-2xl -mr-10 -mt-10 transition-opacity group-hover:opacity-100 opacity-50"></div>
              <div className="flex items-center gap-4 relative z-10">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-violet-500/20">
                    <i className="fa-solid fa-layer-group text-lg"></i>
                </div>
                <div>
                   <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-0.5">Current Status</p>
                   <h3 className="text-2xl font-bold text-white">Level {user.level}</h3>
                </div>
              </div>
           </div>

           {/* Card 2: Credits */}
           <div className="relative group overflow-hidden bg-[#1e1e2e]/60 backdrop-blur-md border border-white/5 rounded-2xl p-6 hover:border-amber-500/30 transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl -mr-10 -mt-10 transition-opacity group-hover:opacity-100 opacity-50"></div>
              <div className="flex items-center gap-4 relative z-10">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-lg shadow-amber-500/20">
                    <i className="fa-solid fa-star text-lg"></i>
                </div>
                <div>
                   <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-0.5">Total Credits</p>
                   <h3 className="text-2xl font-bold text-white">
                      {user.totalCreditsEarned || 0} <span className="text-sm text-gray-500 font-medium">/ 108</span>
                   </h3>
                </div>
              </div>
           </div>

           {/* Card 3: Courses */}
           <div className="relative group overflow-hidden bg-[#1e1e2e]/60 backdrop-blur-md border border-white/5 rounded-2xl p-6 hover:border-emerald-500/30 transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl -mr-10 -mt-10 transition-opacity group-hover:opacity-100 opacity-50"></div>
              <div className="flex items-center gap-4 relative z-10">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
                    <i className="fa-solid fa-book-open text-lg"></i>
                </div>
                <div>
                   <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-0.5">Courses Finished</p>
                   <h3 className="text-2xl font-bold text-white">
                      {totalCompletedCourses} <span className="text-sm text-gray-500 font-medium">/ {totalCoursesCount}</span>
                   </h3>
                </div>
              </div>
           </div>

        </div>

        {/* Levels List */}
        <div className="flex flex-col gap-8 relative z-10">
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
    </div>
  );
};

export default Levels;