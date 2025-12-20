import React, { useState, useEffect } from "react";
import CoursCard from "../components/CoursCard";

export default function Courses() {
  const [allCourses, setAllCourses] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        // ---------------------------------------------------------
        // 🔌 ENDPOINT 1: GET All Courses Catalog
        // ---------------------------------------------------------
        // URL:      GET /api/courses
        // Headers:  Authorization: Bearer <token>
        // Body:     None
        //
        // RESPONSE (JSON Array):
        // [
        //   {
        //     "id": "694600e9...",
        //     "code": "CSE101",
        //     "title": "Introduction to Programming",
        //     "description": "...",
        //     "level": 1,
        //     "totalMaterials": 37
        //   },
        //   ...
        // ]
        // ---------------------------------------------------------
        
        // ---------------------------------------------------------
        // 🔌 ENDPOINT 2: GET User Profile (For Enrollment Status)
        // ---------------------------------------------------------
        // URL:      GET /api/users/me
        // Headers:  Authorization: Bearer <token>
        //
        // RESPONSE (JSON):
        // {
        //   "id": "...",
        //   "enrolledCourses": [
        //      { "courseCode": "CSE101", "progress": 100, "isCompleted": true },
        //      ...
        //   ]
        // }
        // ---------------------------------------------------------

        // Integration Code:
        // const [coursesRes, userRes] = await Promise.all([
        //   fetch('/api/courses'),
        //   fetch('/api/users/me') // or fetch(`/api/users/${userId}`)
        // ]);
        // const coursesData = await coursesRes.json();
        // const userData = await userRes.json();

        // MOCK DATA FALLBACK:
        const mockDB = await import("../lib/user-data.json");
        const userData = mockDB.users[0];
        const coursesData = mockDB.courses;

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
          
          // Logic: Match the course code from Catalog with User's Enrollments
          const enrollment = currentUser?.enrolledCourses?.find(
            (e: any) => e.courseCode === course.code
          );

          // Data for the card
          const title = course.title;
          const description = course.description;
          const code = course.code;
          const level = course.level;
          const totalMaterials = course.totalMaterials;
          
          // Status from user profile (default to 0/false if not enrolled)
          const progress = enrollment ? enrollment.progress : 0;
          const isCompleted = enrollment ? enrollment.isCompleted : false;

          return (
            <CoursCard
              key={course.id}
              title={title}
              description={description}
              code={code}
              level={level}
              progressPercentage={progress}
              isCompleted={isCompleted}
              totalMaterials={totalMaterials}
              finishedMaterials={0} 
            />
          );
        })}

      </div>
    </div>
  );
}