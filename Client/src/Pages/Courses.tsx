import React from "react";
import CoursCard from "../components/CoursCard";
import userData from "../lib/user-data.json"; // Make sure this path is correct

export default function Courses() {
  // 1. Get the first user (Ahmed)
  const currentUser = userData.users[0];

  return (
    <div className="min-h-screen bg-[var(--background-dark)] p-8">
      
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[var(--text-dark)] mb-2">All Courses</h1>
        <p className="text-[var(--text-muted-dark)]">Browse and manage your courses across all levels</p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        
        {/* 2. Map directly through the courses array from JSON */}
        {userData.courses.map((course) => {
          
          // Logic: Check if the user has this course in their enrolled list
          const enrollment = currentUser.enrolledCourses.find(
            (e) => e.courseCode === course.code
          );

          // Extract data directly (const title = course.title)
          const title = course.title;
          const description = course.description;
          const code = course.code;
          const level = course.level;
          const totalMaterials = course.totalMaterials;
          
          // Determine status based on enrollment check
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
              finishedMaterials={0} // Logic handled by % inside the card
            />
          );
        })}

      </div>
    </div>
  );
}