import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import apiRequest from '../apiRequest/apiRequest';

interface Task {
  id: string;
  isCompleted: boolean;
  taskData: {
    title: string;
    deadline: string;
    priority: string;
    course: {
      code: string;
    };
  };
}

interface UserCourse {
  id: string;
  courseId: string;
  progress: number;
  isCompleted: boolean;
  course: {
    title: string;
    code: string;
  };
}

const Home = () => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  
  useEffect(() => {
    const fetchUserDashboard = async () => {
      try {
        const userId = localStorage.getItem("user");
        if (!userId) {
          setError("User ID not found");
          setLoading(false);
          return;
        }
        
        const response = await apiRequest.get(`/users/dashboard/${userId}`);
        setUser(response.data.user);
        setLoading(false);
      } catch (err) {
        console.error("Problem at api endpoint:", err);
        setError("Failed to fetch dashboard data");
        setLoading(false);
      }
    };
    
    fetchUserDashboard();
  }, []);
  
  if (loading) {
    return <div className="text-white">Loading...</div>;
  }
  
  if (error || !user) {
    return <div className="text-red-500">{error || "User data not available"}</div>;
  }
  
  // Calculate active courses (not completed)
  const activeCourses = user.userCourses?.filter((course: UserCourse) => !course.isCompleted) || [];
  
  // Calculate total tasks count
  const totalUserTasks = user.MyTasks?.length || 0; 
  const completedTasksCount = user.completedTasksCount || 0;
  const completedRate = totalUserTasks > 0 ? Math.round((completedTasksCount / totalUserTasks) * 100) : 0;

  // Get upcoming tasks (incomplete tasks sorted by deadline)
  const upcomingTasks = (user.MyTasks || [])
    .filter((task: Task) => !task.isCompleted)
    .sort((a: Task, b: Task) => new Date(a.taskData.deadline).getTime() - new Date(b.taskData.deadline).getTime())
    .slice(0, 3); // Show top 3

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      {/* 1. Header Section */}
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-3">
          Welcome Back, {user.username.split('_')[0].charAt(0).toUpperCase() + user.username.split('_')[0].slice(1)}! 
          <span className="text-2xl animate-wave">👋</span>
        </h2>
        <p className="text-text-muted-dark text-sm md:text-base">
          Here's your academic overview for Level {user.level}
        </p>
      </div>

      {/* 2. Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        
        {/* Stat Card 1: Current Level */}
        <div className="bg-surface-dark border border-white/5 rounded-2xl p-5 flex flex-col justify-between h-40 relative overflow-hidden group hover:border-violet-500/30 transition-all">
          <div className="flex justify-between items-start mb-2">
            <span className="text-text-muted-dark text-sm font-medium">Current Level</span>
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center">
              <i className="fa-solid fa-graduation-cap"></i>
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white mb-1">Level {user.level}</h3>
            <p className="text-xs text-text-muted-dark">{user.currentLevelName}</p>
          </div>
          {/* Decorative glow */}
          <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-violet-500/10 rounded-full blur-2xl group-hover:bg-violet-500/20 transition-all"></div>
        </div>

        {/* Stat Card 2: Active Courses */}
        <div className="bg-surface-dark border border-white/5 rounded-2xl p-5 flex flex-col justify-between h-40 relative overflow-hidden group hover:border-blue-500/30 transition-all">
          <div className="flex justify-between items-start mb-2">
            <span className="text-text-muted-dark text-sm font-medium">Active Courses</span>
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <i className="fa-solid fa-book-open"></i>
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white mb-1">{activeCourses.length} Courses</h3>
            <p className="text-xs text-text-muted-dark">This semester</p>
          </div>
          <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/20 transition-all"></div>
        </div>

        {/* Stat Card 3: Completed Tasks */}
        <div className="bg-surface-dark border border-white/5 rounded-2xl p-5 flex flex-col justify-between h-40 relative overflow-hidden group hover:border-emerald-500/30 transition-all">
          <div className="flex justify-between items-start mb-2">
            <span className="text-text-muted-dark text-sm font-medium">Completed Tasks</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <i className="fa-regular fa-circle-check"></i>
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white mb-1">{completedTasksCount} / {totalUserTasks}</h3>
            <p className="text-xs text-emerald-400/80">{completedRate}% completion rate</p>
          </div>
          <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all"></div>
        </div>

        {/* Stat Card 4: Overall Progress */}
        <div className="bg-surface-dark border border-white/5 rounded-2xl p-5 flex flex-col justify-between h-40 relative overflow-hidden group hover:border-fuchsia-500/30 transition-all">
          <div className="flex justify-between items-start mb-2">
            <span className="text-text-muted-dark text-sm font-medium">Overall Progress</span>
            <div className="w-10 h-10 rounded-xl bg-fuchsia-500/10 text-fuchsia-400 flex items-center justify-center">
              <i className="fa-solid fa-chart-line"></i>
            </div>
          </div>
          <div className="w-full">
            <h3 className="text-2xl font-bold text-white mb-3">{user.overallProgress}%</h3>
            <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
              <div 
                className="h-full bg-linear-to-r from-fuchsia-600 to-pink-600 rounded-full" 
                style={{ width: `${user.overallProgress}%` }}
              ></div>
            </div>
          </div>
          <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-fuchsia-500/10 rounded-full blur-2xl group-hover:bg-fuchsia-500/20 transition-all"></div>
        </div>

      </div>

      {/* 3. Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Current Courses (Takes 2 columns on large screens) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">Current Courses</h3>
              <p className="text-xs text-text-muted-dark">Your active courses this semester</p>
            </div>
            <Link to="/courses" className="text-sm text-primary-dark hover:text-white transition-colors">View All</Link>
          </div>

          <div className="flex flex-col gap-4">
            {activeCourses.map((course: UserCourse) => (
              <div 
                key={course.courseId} 
                onClick={() => navigate(`/courses/${course.courseId}`)}
                className="bg-surface-dark border border-white/5 rounded-xl p-5 hover:border-white/10 transition-all group cursor-pointer"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="text-white font-medium text-lg">{course.course.title}</h4>
                    <span className="text-xs text-text-muted-dark bg-white/5 px-2 py-1 rounded mt-1 inline-block">
                      {course.course.code}
                    </span>
                  </div>
                  <span className={`text-xs font-bold px-2 py-1 rounded-lg ${
                    course.progress > 70 ? 'bg-emerald-500/10 text-emerald-400' :
                    course.progress > 40 ? 'bg-violet-500/10 text-violet-400' :
                    'bg-amber-500/10 text-amber-400'
                  }`}>
                    {course.progress}%
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="w-full h-2 bg-black/40 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-linear-to-r from-violet-600 to-indigo-600 rounded-full transition-all duration-500" 
                      style={{ width: `${course.progress}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between items-center text-xs mt-3">
                    <span className="text-text-muted-dark">29 / 45 materials completed</span>
                    <button className="text-white group-hover:translate-x-1 transition-transform flex items-center gap-1 hover:text-primary-dark">
                      Continue <i className="fa-solid fa-arrow-right"></i>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Upcoming Tasks (Takes 1 column) */}
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <i className="fa-regular fa-clock text-sm"></i> Upcoming Tasks
            </h3>
            <p className="text-xs text-text-muted-dark">Deadlines and assignments</p>
          </div>

          <div className="flex flex-col gap-3">
            {upcomingTasks.length > 0 ? (
              upcomingTasks.map((task: Task) => {
                const isHighPriority = task.taskData.priority === 'high';
                const dueDate = new Date(task.taskData.deadline).toLocaleDateString('en-CA');
                
                return (
                  <a 
                    key={task.id} 
                    href={task.taskData.description}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col ${
                      isHighPriority 
                        ? 'bg-red-500/5 border-red-500/20 hover:border-red-500/40' 
                        : 'bg-surface-dark border-white/5 hover:border-white/10'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="text-white text-sm font-medium line-clamp-1">{task.taskData.title}</h4>
                      {isHighPriority && (
                        <i className="fa-solid fa-circle-exclamation text-red-500 text-xs" title="High Priority"></i>
                      )}
                    </div>
                    
                    <div className="flex justify-between items-end mt-2">
                      <span className="text-xs text-text-muted-dark">{task.taskData.course.code}</span>
                      <span className={`text-xs font-medium ${isHighPriority ? 'text-red-400' : 'text-blue-400'}`}>
                        Due {dueDate}
                      </span>
                    </div>
                  </a>
                );
              })
            ) : (
              <div className="bg-surface-dark border border-white/5 rounded-xl p-8 text-center text-text-muted-dark">
                <i className="fa-solid fa-mug-hot text-2xl mb-2"></i>
                <p className="text-sm">No upcoming tasks!</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Home;