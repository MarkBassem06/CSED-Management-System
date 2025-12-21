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

  if (loading) return <div className="text-white p-10">Loading academic path...</div>;
  if (error || !user) return <div className="text-red-400 p-10">Error: {error}</div>;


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
            <div className="text-2xl font-bold text-white">{user.totalCreditsEarned || 0} <span className="text-base text-text-muted-dark font-normal">/ 108</span></div>
         </div>

         <div className="md:border-r border-white/5 pr-4">
            <span className="text-xs text-text-muted-dark uppercase tracking-wider block mb-1">Courses Completed</span>
            <div className="text-2xl font-bold text-white">
              {user.userCourses?.filter((c: any) => c.isCompleted).length || 0} 
              <span className="text-base text-text-muted-dark font-normal"> / {levels.reduce((acc, l) => acc + l.courses.length, 0)}</span>
            </div>
         </div>

         <div className="w-full">
            <div className="flex justify-between text-xs text-text-muted-dark mb-2">
               <span>Overall Progress</span>
               <span className="text-white">{user.overallProgress}%</span>
            </div>
            <div className="w-full h-2 bg-black/40 rounded-full overflow-hidden">
               <div 
                 className="h-full bg-linear-to-r from-violet-600 to-fuchsia-600 rounded-full transition-all duration-1000" 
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