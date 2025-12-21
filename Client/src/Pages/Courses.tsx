import React, { useState, useEffect } from "react";
import CoursCard from "../components/CoursCard";
import AddTaskModal from "../components/AddTaskModal"; // Import the modal

export default function Courses() {
  const [allCourses, setAllCourses] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // --- NEW STATE FOR MODAL ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        // ... Existing fetch logic ...
        const mockDB = await import("../lib/user-data.json");
        
        // Ensure you test with a user that has isAdmin: true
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

  // --- HANDLERS ---
  const handleOpenAddTask = (courseId: string) => {
    setSelectedCourseId(courseId);
    setIsModalOpen(true);
  };

  const handleCreateTask = async (taskData: any) => {
    console.log("Creating task for course:", selectedCourseId);
    console.log("Payload:", taskData);

    // Here you would make your API call:
    // await fetch(`/api/courses/${selectedCourseId}/tasks`, { method: 'POST', body: ... })
    
    alert(`Task "${taskData.title}" added successfully!`);
  };

  // Helper to get title for modal
  const getSelectedCourseTitle = () => {
    return allCourses.find(c => c.id === selectedCourseId)?.title || "Course";
  };

  if (isLoading) return <div className="min-h-screen bg-[var(--background-dark)] p-8 text-white">Loading courses...</div>;

  return (
    <div className="min-h-screen bg-[var(--background-dark)] p-8">
      
      {/* Header */}
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-dark)] mb-2">All Courses</h1>
          <p className="text-[var(--text-muted-dark)]">Browse and manage your courses across all levels</p>
        </div>
        {currentUser?.isAdmin && (
           <span className="px-3 py-1 bg-amber-500/10 text-amber-500 border border-amber-500/50 rounded-full text-xs font-mono">
             ADMIN MODE
           </span>
        )}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        
        {allCourses.map((course) => {
          
          const enrollment = currentUser?.enrolledCourses?.find(
            (e: any) => e.courseCode === course.code
          );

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
              // --- PASS NEW PROPS ---
              isAdmin={currentUser?.isAdmin}
              onAddTask={handleOpenAddTask}
            />
          );
        })}

      </div>

      {/* --- RENDER MODAL --- */}
      <AddTaskModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateTask}
        courseTitle={getSelectedCourseTitle()}
      />
    </div>
  );
}