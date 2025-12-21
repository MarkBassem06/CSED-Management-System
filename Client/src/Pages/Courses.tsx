import { useState, useEffect } from "react";
import CoursCard from "../components/CoursCard";
import AddTaskModal from "../components/AddTaskModal";
import apiRequest from "../apiRequest/apiRequest";

export default function Courses() {
  const [allCourses, setAllCourses] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // --- 1. READ ADMIN STATUS FROM LOCAL STORAGE ---
  // This happens instantly, so no loading flicker for buttons
  const isAdmin = localStorage.getItem("isAdmin") === "true";

  // --- NEW STATE FOR MODAL ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const userId = localStorage.getItem("user");
        if (!userId) {
          console.error("User ID not found");
          setIsLoading(false);
          return;
        }

        // Fetch all courses
        const coursesRes = await apiRequest.get('/courses');
        const coursesData = coursesRes.data.courses;

        // Fetch user data (still useful for progress, enrollment, etc.)
        const userRes = await apiRequest.get(`/users/dashboard/${userId}`);
        const userData = userRes.data.user;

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
    try {
      // Validate task data
      if (!taskData.title || !taskData.link || !taskData.deadline || !taskData.priority) {
        alert('Please fill in all required fields');
        return;
      }

      // Convert deadline to ISO-8601 format
      const deadlineISO = taskData.deadline ? new Date(taskData.deadline).toISOString() : new Date().toISOString();
      
      const payload = {
        courseId: selectedCourseId,
        title: taskData.title,
        description: taskData.link, // Use link as description
        deadline: deadlineISO,
        priority: taskData.priority,
      };
      console.log("Sending task data:", payload);
      
      await apiRequest.post('/tasks/admin/tasks', payload);
      
      alert(`Task "${taskData.title}" added successfully!`);
      setIsModalOpen(false);
    } catch (error: any) {
      console.error("Error creating task:", error);
      console.error("Error response:", error.response?.data);
      
      const errorMessage = error.response?.data?.error || 'Failed to create task. Please try again.';
      alert(`Error: ${errorMessage}`);
    }
  };

  const handleEnrollCourse = async (courseId: string) => {
    try {
        const userId = localStorage.getItem("user");
        await apiRequest.post('/course/enrollCourse', { 
            courseId,
            userId: userId 
        }); 
        alert("Successfully enrolled!");
        window.location.reload(); 
    } catch (err: any) {
        console.error("Enrollment failed:", err);
        const errorMessage = err.response?.data?.message || err.response?.data?.error || 'Failed to enroll in course.';
        alert(errorMessage);
    }
  };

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
        
        {/* Check isAdmin variable from Local Storage */}
        {isAdmin && (
           <span className="px-3 py-1 bg-amber-500/10 text-amber-500 border border-amber-500/50 rounded-full text-xs font-mono">
             ADMIN MODE
           </span>
        )}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        
        {allCourses.map((course) => {
          
          const enrollment = currentUser?.userCourses?.find(
            (uc: any) => uc.courseId === course.id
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
              
              // --- PASS LOCAL STORAGE ADMIN STATUS ---
              isAdmin={isAdmin} 
              isEnrolled={!!enrollment}
              
              onAddTask={handleOpenAddTask}
              onEnroll={handleEnrollCourse}
            />
          );
        })}

      </div>

      <AddTaskModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateTask}
        courseTitle={getSelectedCourseTitle()}
      />
    </div>
  );
}