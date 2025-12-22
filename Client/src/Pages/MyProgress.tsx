import { useState, useEffect } from "react"
import { CheckCircle2, CalendarDays, Clock, Trophy } from "lucide-react"
import MyProgressCourse from "../components/MyProgressCourses"
import MyProgressUpcomingDeadlines from "../components/MyProgressUpcomingDeadlines"
import TaskDetailsModal from "../components/TaskDetailsModal" 
import apiRequest from "../apiRequest/apiRequest"

export default function MyProgress() {
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [completingTasks, setCompletingTasks] = useState<Set<string>>(new Set());
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // State for Modal
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const fetchData = async () => {
    try {
      const userId = localStorage.getItem("user");
      if (!userId) {
        setIsLoading(false);
        return;
      }
      const response = await apiRequest.get(`/users/dashboard/${userId}`);
      setUser(response.data.user);
    } catch (error) {
      console.error("Failed to fetch user data", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCompleteTask = async (taskId: string) => {
    try {
      setCompletingTasks(prev => new Set(prev).add(taskId));
      await apiRequest.patch(`/tasks/${taskId}/complete`);
      
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
      
      setTimeout(async () => {
          await fetchData();
          setCompletingTasks(prev => {
          const newSet = new Set(prev);
          newSet.delete(taskId);
          return newSet;
          });
      }, 600);
    } catch (error: any) {
      console.error("Failed to complete task", error);
      setCompletingTasks(prev => {
          const newSet = new Set(prev);
          newSet.delete(taskId);
          return newSet;
      });
    }
  };

  const handleViewDetails = (task: any) => {
    setSelectedTaskId(task.id); 
    setIsDetailsOpen(true);
  };

  // --- LOADING STATE ---
  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background-dark)]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-4 border-violet-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-400 font-medium animate-pulse">Analyzing progress...</p>
      </div>
    </div>
  );

  if (!user) return <div className="p-8 text-white">User not found</div>;

  const userTasks = user.MyTasks || [];
  const tasksCompleted = userTasks.filter((task: any) => task.isCompleted).length;
  const pendingTasksCount = userTasks.length - tasksCompleted;
  const courses = user.userCourses || [];

  return (
    <div className="relative min-h-screen bg-[var(--background-dark)] pb-12 overflow-hidden font-sans">
      
      {/* 1. Ambient Background Effects */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-emerald-600/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-violet-600/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Success Toast */}
      {showSuccessToast && (
        <div className="fixed top-6 right-6 z-50 animate-slide-in-right">
          <div className="bg-[#1e1e2e] border border-green-500/30 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-4 relative overflow-hidden">
            <div className="absolute inset-0 bg-green-500/10 z-0"></div>
            <div className="relative z-10 bg-green-500/20 p-2 rounded-full text-green-400">
                <CheckCircle2 size={24} />
            </div>
            <div className="relative z-10">
              <p className="font-bold text-base">Task Completed!</p>
              <p className="text-xs text-gray-300">Great job! Keep up the momentum 🎉</p>
            </div>
          </div>
        </div>
      )}

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pt-8">

        {/* 2. Header */}
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
            My Progress
          </h1>
          <p className="text-gray-400 text-base max-w-2xl">
            Track your academic performance, deadlines, and achievements across Level {user.level}.
          </p>
        </div>

        {/* 3. Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           
           {/* Card 1: Tasks Completed */}
           <div className="group relative overflow-hidden bg-[#1e1e2e]/60 backdrop-blur-md border border-white/5 rounded-2xl p-6 hover:border-emerald-500/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-500/10">
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl -mr-10 -mt-10 transition-opacity group-hover:opacity-100 opacity-50"></div>
              
              <div className="flex items-start justify-between mb-4 relative z-10">
                 <div>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Tasks Completed</p>
                    <h3 className="text-3xl font-bold text-white">
                        {tasksCompleted} <span className="text-lg text-gray-500 font-medium">/ {userTasks.length}</span>
                    </h3>
                 </div>
                 <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                    <CheckCircle2 size={20} />
                 </div>
              </div>
              <div className="w-full h-1.5 bg-gray-700/50 rounded-full overflow-hidden">
                 <div className="h-full bg-emerald-500 rounded-full transition-all duration-1000" style={{ width: `${(tasksCompleted / userTasks.length) * 100 || 0}%` }}></div>
              </div>
           </div>

           {/* Card 2: Study Streak */}
           <div className="group relative overflow-hidden bg-[#1e1e2e]/60 backdrop-blur-md border border-white/5 rounded-2xl p-6 hover:border-orange-500/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-orange-500/10">
              <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/10 rounded-full blur-2xl -mr-10 -mt-10 transition-opacity group-hover:opacity-100 opacity-50"></div>
              
              <div className="flex items-start justify-between mb-2 relative z-10">
                 <div>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Study Streak</p>
                    <div className="flex items-baseline gap-2">
                        <h3 className="text-3xl font-bold text-white">{user.streak}</h3>
                        <span className="text-sm text-gray-400">days</span>
                    </div>
                 </div>
                 <div className="w-10 h-10 rounded-lg bg-orange-500/10 text-orange-400 flex items-center justify-center border border-orange-500/20">
                    <CalendarDays size={20} />
                 </div>
              </div>
              <p className="text-xs text-orange-300/80 mt-2 flex items-center gap-1">
                 <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse"></span>
                 Keep the fire burning!
              </p>
           </div>

           {/* Card 3: Pending Tasks */}
           <div className="group relative overflow-hidden bg-[#1e1e2e]/60 backdrop-blur-md border border-white/5 rounded-2xl p-6 hover:border-red-500/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-red-500/10">
              <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/10 rounded-full blur-2xl -mr-10 -mt-10 transition-opacity group-hover:opacity-100 opacity-50"></div>
              
              <div className="flex items-start justify-between mb-2 relative z-10">
                 <div>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Pending</p>
                    <div className="flex items-baseline gap-2">
                        <h3 className="text-3xl font-bold text-white">{pendingTasksCount}</h3>
                        <span className="text-sm text-gray-400">tasks</span>
                    </div>
                 </div>
                 <div className="w-10 h-10 rounded-lg bg-red-500/10 text-red-400 flex items-center justify-center border border-red-500/20">
                    <Clock size={20} />
                 </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                 Upcoming deadlines requiring attention.
              </p>
           </div>
        </div>

        {/* 4. Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
          
          {/* Left: Course Progress (Takes 2 columns) */}
          <div className="lg:col-span-2 flex flex-col gap-4">
             <div className="flex items-center gap-2 mb-1">
                <h2 className="text-xl font-bold text-white">Course Progress</h2>
                <span className="text-xs text-gray-500 bg-white/5 px-2 py-0.5 rounded-full">{courses.length} Active</span>
             </div>
             
             {/* Note: Added max-h and custom-scrollbar here too just in case courses list is long */}
             <div className="bg-[#1e1e2e]/40 border border-white/5 rounded-3xl p-6 space-y-4 backdrop-blur-sm max-h-[600px] overflow-y-auto custom-scrollbar">
                {courses.length > 0 ? (
                    courses.map((course: any, index: number) => (
                      <div key={index} className="transition-transform hover:scale-[1.01] duration-200">
                        <MyProgressCourse course={course} />
                      </div>
                    ))
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center py-12 opacity-50">
                        <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mb-4">
                            <i className="fa-solid fa-book-open text-gray-600 text-2xl"></i>
                        </div>
                        <p className="text-gray-400">No active courses found.</p>
                    </div>
                )}
             </div>
          </div>
          
          {/* Right: Upcoming Deadlines (Takes 1 column) */}
          <div className="flex flex-col gap-4">
             <div className="flex items-center gap-2 mb-1">
                <h2 className="text-xl font-bold text-white">Upcoming Deadlines</h2>
             </div>

             {/* SCROLLABLE CONTAINER: Fixed height (h-[600px]) allows scrolling "down and up" */}
             <div className="bg-[#1e1e2e]/40 border border-white/5 rounded-3xl p-6 backdrop-blur-sm h-[600px] overflow-y-auto custom-scrollbar">
                {userTasks.filter((task: any) => task.isCompleted === false).length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full py-16 text-center">
                    <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mb-4 border border-green-500/20">
                         <Trophy size={32} className="text-green-400" />
                    </div>
                    <h3 className="text-white font-bold text-lg mb-1">All Caught Up!</h3>
                    <p className="text-gray-500 text-sm px-4">You have no pending tasks. Enjoy your free time!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {userTasks
                      .filter((task: any) => task.isCompleted === false)
                      .sort((a: any, b: any) => {
                        const dateA = new Date(a.taskData?.deadline || a.deadline).getTime();
                        const dateB = new Date(b.taskData?.deadline || b.deadline).getTime();
                        return dateA - dateB;
                      })
                      .map((task: any, index: number) => (
                        <MyProgressUpcomingDeadlines 
                          key={task.id || index} 
                          task={task} 
                          onComplete={handleCompleteTask}
                          onViewDetails={handleViewDetails}
                          isCompleting={completingTasks.has(task.id)}
                        />
                      ))
                    }
                  </div>
                )}
             </div>
          </div>

        </div>
      </div>

      {/* --- RENDER DETAILS MODAL --- */}
      <TaskDetailsModal 
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        taskId={selectedTaskId}
      />
    </div>
  )
}