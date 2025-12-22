import { useState, useEffect } from "react";
import CoursCard from "../components/CoursCard";
import AddTaskModal from "../components/AddTaskModal";
import EditTaskModal from "../components/EditTaskModal";
import ManageTasksModal from "../components/ManageTasksModal";
import apiRequest from "../apiRequest/apiRequest";

export default function Courses() {
  const [allCourses, setAllCourses] = useState<any[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // --- 1. READ ADMIN STATUS FROM LOCAL STORAGE ---
  const isAdmin = localStorage.getItem("isAdmin") === "true";

  // --- STATE FOR MODALS ---
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isManageTasksModalOpen, setIsManageTasksModalOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [courseTasks, setCourseTasks] = useState<any[]>([]);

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
        setFilteredCourses(coursesData);
      } catch (error) {
        console.error("Error fetching data", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  // Search function - triggers on every character typed
  const handleSearch = (query: string) => {
    console.log('handleSearch called with:', query);
    console.log('All courses:', allCourses.length);
    setSearchQuery(query);
    
    // If empty, show all courses
    if (!query.trim()) {
      setFilteredCourses(allCourses);
      console.log('Empty search - showing all courses');
      return;
    }
    
    // Filter courses based on search query
    const lowercaseQuery = query.toLowerCase().trim();
    const filtered = allCourses.filter(course => 
      course.title?.toLowerCase().includes(lowercaseQuery) ||
      course.code?.toLowerCase().includes(lowercaseQuery) ||
      course.description?.toLowerCase().includes(lowercaseQuery) ||
      course.instructor?.toLowerCase().includes(lowercaseQuery)
    );
    
    console.log('Filtered courses:', filtered.length);
    setFilteredCourses(filtered);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setFilteredCourses(allCourses);
  };

  const handleSelectCourse = (courseId: string) => {
    // Scroll to the course card
    const element = document.getElementById(`course-${courseId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      element.classList.add('ring-4', 'ring-primary-dark');
      setTimeout(() => {
        element.classList.remove('ring-4', 'ring-primary-dark');
      }, 2000);
    }
  };

  // --- HANDLERS ---
  const handleOpenAddTask = (courseId: string) => {
    // Check if admin's level matches course level
    const course = allCourses.find(c => c.id === courseId);
    if (course && currentUser && course.level !== currentUser.level) {
      alert(`You can only add tasks for Level ${currentUser.level} courses. This course is Level ${course.level}.`);
      return;
    }
    setSelectedCourseId(courseId);
    setIsAddModalOpen(true);
  };

  const handleOpenEditTasks = async (courseId: string) => {
    // Check if admin's level matches course level
    const course = allCourses.find(c => c.id === courseId);
    if (course && currentUser && course.level !== currentUser.level) {
      alert(`You can only edit tasks for Level ${currentUser.level} courses. This course is Level ${course.level}.`);
      return;
    }
    setSelectedCourseId(courseId);
    try {
      // FIX: Ensure this matches your backend route prefix
      // If your tasks router is mounted at /api/tasks, then:
      const response = await apiRequest.get(`/tasks/course/${courseId}`); 
      setCourseTasks(response.data.tasks);
      setIsManageTasksModalOpen(true);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      alert("Failed to load tasks");
    }
  };

  const handleSelectTaskToEdit = (task: any) => {
    setSelectedTask(task);
    setIsEditModalOpen(true);
  };

 const handleTaskUpdateSuccess = async () => {
    // Refresh the tasks list and close edit modal
    setIsEditModalOpen(false); // Close the specific task edit modal
    // Note: We keep the ManageTasksModal open so the admin can edit other tasks
    
    if (selectedCourseId) {
      try {
        // FIX: Ensure this matches your backend route prefix
        const response = await apiRequest.get(`/tasks/course/${selectedCourseId}`);
        setCourseTasks(response.data.tasks); // Update the list in the Manage Modal
      } catch (error) {
        console.error("Error refreshing tasks:", error);
      }
    }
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
      setIsAddModalOpen(false);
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
      <div className="mb-8">
        <div className="flex justify-between items-end mb-4">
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

        {/* Search Bar */}
        <div className="relative max-w-2xl">
          <div className="relative">
            <input
              type="text"
              placeholder="Search courses by name, code, instructor..."
              value={searchQuery}
              onChange={(e) => {
                console.log('Search input changed:', e.target.value);
                handleSearch(e.target.value);
              }}
              className="w-full px-4 py-3 pl-12 bg-[var(--surface-dark)] border-2 border-[var(--border-dark)] rounded-xl text-[var(--text-dark)] placeholder-[var(--text-muted-dark)] focus:outline-none focus:border-[var(--primary-dark)] transition-colors"
            />
            <i className="fa-solid fa-search absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted-dark)]"></i>
            {searchQuery && (
              <button
                onClick={handleClearSearch}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-muted-dark)] hover:text-[var(--text-dark)] transition-colors"
              >
                <i className="fa-solid fa-times"></i>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Grid */}
      {filteredCourses.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <i className="fa-solid fa-search text-6xl text-[var(--text-muted-dark)] opacity-30 mb-4"></i>
          <p className="text-[var(--text-muted-dark)] text-lg">No courses found</p>
          <p className="text-[var(--text-muted-dark)] text-sm mt-1">
            {searchQuery ? `Try adjusting your search terms` : 'No courses available'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredCourses.map((course) => {
          
          const enrollment = currentUser?.userCourses?.find(
            (uc: any) => uc.courseId === course.id
          );

          const progress = enrollment ? enrollment.progress : 0;
          const isCompleted = enrollment ? enrollment.isCompleted : false;

          return (
            <div key={course.id} id={`course-${course.id}`}>
              <CoursCard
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
              onEditTasks={handleOpenEditTasks}
              onEnroll={handleEnrollCourse}
            />
            </div>
          );
        })}
        </div>
      )}

      {/* Modals */}
      <AddTaskModal 
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleCreateTask}
        courseTitle={getSelectedCourseTitle()}
      />

      <ManageTasksModal
        isOpen={isManageTasksModalOpen}
        onClose={() => setIsManageTasksModalOpen(false)}
        courseTasks={courseTasks}
        courseTitle={getSelectedCourseTitle()}
        onSelectTask={handleSelectTaskToEdit}
      />

      <EditTaskModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        task={selectedTask}
        onSuccess={handleTaskUpdateSuccess}
      />
    </div>
  );
}