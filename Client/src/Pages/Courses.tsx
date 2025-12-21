import React, { useState, useEffect } from "react";
import CoursCard from "../components/CoursCard";

export default function Courses() {
  const [allCourses, setAllCourses] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        // =========================================================
        // 🔌 ENDPOINT: GET ALL COURSES
        // =========================================================
        // Request:  GET /api/courses
        // Params:   None
        // Response: Array of course objects (id, title, code, etc.)
        // =========================================================
        
        // =========================================================
        // 🔌 ENDPOINT: GET USER PROFILE (For progress data)
        // =========================================================
        // Request:  GET /api/users/me
        // Params:   None (Header Token)
        // Response: User object with 'enrolledCourses' array
        // =========================================================

        /* // --- UNCOMMENT THIS BLOCK FOR REAL BACKEND ---
        const [coursesRes, userRes] = await Promise.all([
           fetch('/api/courses'),
           fetch('/api/users/me') 
        ]);
        const coursesData = await coursesRes.json();
        const userData = await userRes.json();
        */

        // --- MOCK DATA (DELETE THIS BLOCK AFTER INTEGRATION) ---
        const mockDB = await import("../lib/user-data.json");
        const userData = mockDB.users[0];
        const coursesData = mockDB.courses;
        // -----------------------------------------------------

        setCurrentUser(userData);
        setAllCourses(coursesData);
      } catch (error) {
        console.error("Error fetching data", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  if (isLoading) return <div className="min-h-screen bg-[var(--background-dark)] p-8 text-white">Loading courses...</div>;

  return (
    <div className="min-h-screen bg-[var(--background-dark)] p-8">
      
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[var(--text-dark)] mb-2">All Courses</h1>
        <p className="text-[var(--text-muted-dark)]">Browse and manage your courses across all levels</p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        
        {allCourses.map((course) => {
          
          // Logic: Check if user is enrolled
          const enrollment = currentUser?.enrolledCourses?.find(
            (e: any) => e.courseCode === course.code
          );

          // Status defaults
          const progress = enrollment ? enrollment.progress : 0;
          const isCompleted = enrollment ? enrollment.isCompleted : false;

          return (
            <CoursCard
              key={course.id}
              id={course.id}
              title={course.title}
              description={course.description}
              code={course.code}
              level={course.level}
              progressPercentage={progress}
              isCompleted={isCompleted}
              totalMaterials={course.totalMaterials}
              finishedMaterials={0} 
            />
          );
        })}

      </div>
    </div>
  );
}