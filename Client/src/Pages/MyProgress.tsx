import { useState, useEffect } from "react"
import { TrendingUp, CheckCircle2, CalendarDays, Clock } from "lucide-react"
import MyProgressHeading from "../components/MyProgressHeading"
import MyProgressCourse from "../components/MyProgressCourses"
import MyProgressUpcomingDeadlines from "../components/MyProgressUpcomingDeadlines"
import TaskDetailsModal from "../components/TaskDetailsModal" // Import Modal
import apiRequest from "../apiRequest/apiRequest"

export default function MyProgress() {
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [completingTasks, setCompletingTasks] = useState<Set<string>>(new Set());
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // --- NEW STATE FOR DETAILS MODAL ---
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const fetchData = async () => {
    // ... (Your existing fetch logic remains exactly the same)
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
      // ... (Your existing completion logic remains exactly the same)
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
        setCompletingTasks(prev => {
            const newSet = new Set(prev);
            newSet.delete(taskId);
            return newSet;
        });
    }
  };

  // --- NEW HANDLER FOR OPENING MODAL ---
  const handleViewDetails = (task: any) => {
    setSelectedTask(task);
    setIsDetailsOpen(true);
  };

  if (isLoading) return <div className="p-8 text-white">Loading progress...</div>;
  if (!user) return <div className="p-8 text-white">User not found</div>;

  const userTasks = user.MyTasks || [];
  const tasksCompleted = userTasks.filter((task: any) => task.isCompleted).length;
  const level = user.level || 0;
  const courses = user.userCourses || [];

  return (
    <div className="leading-10 font-sans relative">
      {/* ... (Success Toast remains the same) ... */}
      {showSuccessToast && (
        <div className="fixed top-4 right-4 z-50 animate-slide-in-right">
          <div className="bg-green-500/90 backdrop-blur-sm text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-3 border border-green-400">
            <CheckCircle2 size={20} className="animate-bounce" />
            <div>
              <p className="font-semibold text-sm">Task Completed!</p>
              <p className="text-xs opacity-90">Great job! Keep up the momentum 🎉</p>
            </div>
          </div>
        </div>
      )}
      
      {/* ... (Headings grid remains the same) ... */}
      <h1 className="font-bold text-2xl text-text-dark">My Progress</h1>
      <h3 className="text-text-muted-dark">Track your academic performance and achievements</h3>

      <div className="grid grid-cols-4 gap-2 my-6 h-auto">
         {/* ... (Your stat boxes code is fine here) ... */}
         <MyProgressHeading title="Overall Progress" subtitle={`${(level / 4) * 100}%`} description={`level ${level} completion`} icon={<div className="bg-purple-500/20 p-2 rounded-lg text-purple-400"><TrendingUp size={20} /></div>} />
         <MyProgressHeading title="Tasks Completed" subtitle={`${tasksCompleted}/${userTasks.length}`} description="This semester" icon={<div className="bg-green-500/20 p-2 rounded-lg text-green-400"><CheckCircle2 size={20} /></div>} />
         <MyProgressHeading title="Study Streak" subtitle={`${user.streak} days`} description="Keep it up!🔥" icon={<div className="bg-orange-500/20 p-2 rounded-lg text-orange-400"><CalendarDays size={20} /></div>} />
         <MyProgressHeading title="Pending Tasks" subtitle={`${userTasks.length - tasksCompleted} tasks`} description="Due soon" icon={<div className="bg-red-500/20 p-2 rounded-lg text-red-400"><Clock size={20} /></div>} />
      </div>

      <div className="flex flex-row gap-4">
        <div className="bg-surface-dark rounded-xl border-2 border-border-dark p-6 flex-3 h-3/5">
          <h2 className="font-semibold text-xl text-text-dark">Course Progress</h2>
          <h4 className="text-text-muted-dark">Your progress in each active course</h4>
          <div>
            {courses.map((course: any, index: number) => (
              <MyProgressCourse key={index} course={course} />
            ))}
          </div>
        </div>
        
        <div className="bg-surface-dark rounded-xl border-2 border-border-dark p-6 flex-2 h-3/5">
          <div className="flex flex-row justify-start gap-2 items-center">
            <Clock size={20} />
            <h2 className="font-semibold text-xl text-text-dark">Upcoming Deadlines</h2>
          </div>
          <div>
            {userTasks.filter((task: any) => task.isCompleted === false).length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <CheckCircle2 size={48} className="text-green-400 mb-4 opacity-50" />
                <p className="text-text-muted-dark text-sm">All tasks completed! 🎉</p>
                <p className="text-text-muted-dark text-xs mt-1">Great job staying on top of your work!</p>
              </div>
            ) : (
              userTasks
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
                    onViewDetails={handleViewDetails} // Pass the handler
                    isCompleting={completingTasks.has(task.id)}
                  />
                ))
            )}
          </div>
        </div>
      </div>

      {/* --- RENDER DETAILS MODAL --- */}
      <TaskDetailsModal 
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        task={selectedTask}
      />
    </div>
  )
}