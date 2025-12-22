import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import apiRequest from '../apiRequest/apiRequest';

interface Task {
  id: string;
  isCompleted: boolean;
  taskData: {
    title: string;
    description: string;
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
  
  // --- LOADING STATE ---
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-400 font-medium animate-pulse">Loading Dashboard...</p>
        </div>
      </div>
    );
  }
  
  // --- ERROR STATE ---
  if (error || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-8 text-center max-w-md">
          <i className="fa-solid fa-circle-exclamation text-4xl text-red-400 mb-4"></i>
          <h2 className="text-xl font-bold text-white mb-2">Something went wrong</h2>
          <p className="text-red-300">{error || "User data not available"}</p>
        </div>
      </div>
    );
  }
  
  // --- DATA PROCESSING ---
  const activeCourses = user.userCourses?.filter((course: UserCourse) => !course.isCompleted) || [];
  const totalUserTasks = user.MyTasks?.length || 0; 
  const completedTasksCount = user.completedTasksCount || 0;
  const completedRate = totalUserTasks > 0 ? Math.round((completedTasksCount / totalUserTasks) * 100) : 0;

  const upcomingTasks = (user.MyTasks || [])
    .filter((task: Task) => !task.isCompleted)
    .sort((a: Task, b: Task) => new Date(a.taskData.deadline).getTime() - new Date(b.taskData.deadline).getTime())
    .slice(0, 3);

  const firstName = user.username.split('_')[0].charAt(0).toUpperCase() + user.username.split('_')[0].slice(1);

  return (
    <div className="relative min-h-screen bg-[var(--background-dark)] pb-12 overflow-hidden">
      
      {/* 1. Ambient Background Effects */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 pt-6">

        {/* 2. Header Section */}
        <div className="flex flex-col gap-2">
          <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight flex items-center gap-4">
            Hello, <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400">{firstName}</span>
            <span className="text-3xl md:text-4xl animate-wave origin-bottom-right">👋</span>
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl">
            Welcome to your student portal. You are currently studying at <span className="text-white font-semibold">Level {user.level}</span>.
          </p>
        </div>

        {/* 3. Stats Grid (3 Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: Current Level */}
          <div className="group relative overflow-hidden bg-[#1e1e2e]/60 backdrop-blur-md border border-white/5 rounded-3xl p-6 transition-all duration-300 hover:border-violet-500/30 hover:-translate-y-1 hover:shadow-2xl hover:shadow-violet-500/10">
            <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/10 rounded-full blur-3xl -mr-16 -mt-16 transition-opacity group-hover:opacity-100 opacity-60"></div>
            
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-700 flex items-center justify-center text-white shadow-lg shadow-violet-500/30">
                <i className="fa-solid fa-layer-group text-2xl"></i>
              </div>
              <div>
                <p className="text-sm text-gray-400 font-bold uppercase tracking-wider">Current Level</p>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-3xl font-bold text-white">{user.level}</h3>
                  <span className="text-xs text-violet-300 bg-violet-500/10 px-2 py-0.5 rounded-full border border-violet-500/20">Active</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Active Courses */}
          <div className="group relative overflow-hidden bg-[#1e1e2e]/60 backdrop-blur-md border border-white/5 rounded-3xl p-6 transition-all duration-300 hover:border-blue-500/30 hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-500/10">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -mr-16 -mt-16 transition-opacity group-hover:opacity-100 opacity-60"></div>
            
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                <i className="fa-solid fa-book-open text-xl"></i>
              </div>
              <div>
                <p className="text-sm text-gray-400 font-bold uppercase tracking-wider">Active Courses</p>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-3xl font-bold text-white">{activeCourses.length}</h3>
                  <span className="text-sm text-gray-500">enrolled</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Tasks Stats */}
          <div className="group relative overflow-hidden bg-[#1e1e2e]/60 backdrop-blur-md border border-white/5 rounded-3xl p-6 transition-all duration-300 hover:border-emerald-500/30 hover:-translate-y-1 hover:shadow-2xl hover:shadow-emerald-500/10">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16 transition-opacity group-hover:opacity-100 opacity-60"></div>
            
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-lg shadow-emerald-500/30">
                <i className="fa-solid fa-check-double text-xl"></i>
              </div>
              <div>
                <p className="text-sm text-gray-400 font-bold uppercase tracking-wider">Tasks Done</p>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-3xl font-bold text-white">{completedRate}%</h3>
                  <span className="text-xs text-emerald-400/80">({completedTasksCount}/{totalUserTasks})</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* 4. Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Current Courses (2 Cols) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <span className="w-1.5 h-6 bg-violet-500 rounded-full"></span>
                My Courses
              </h3>
              <Link 
                to="/courses" 
                className="group flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
              >
                View All
                <i className="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform text-xs"></i>
              </Link>
            </div>

            <div className="flex flex-col gap-4">
              {activeCourses.length > 0 ? (
                activeCourses.map((course: UserCourse) => (
                  <div 
                    key={course.courseId} 
                    onClick={() => navigate(`/courses/${course.courseId}`)}
                    className="group relative bg-[#1e1e2e]/40 border border-white/5 hover:border-violet-500/40 rounded-2xl p-6 cursor-pointer transition-all duration-300 hover:bg-[#1e1e2e]/80"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 group-hover:text-white group-hover:border-violet-500/30 transition-colors">
                            <i className="fa-solid fa-code"></i>
                        </div>
                        <div>
                          <h4 className="text-lg font-bold text-white group-hover:text-violet-300 transition-colors">{course.course.title}</h4>
                          <span className="text-xs font-mono text-gray-500">{course.course.code}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                            <span className="text-2xl font-bold text-white">{course.progress}%</span>
                            <span className="text-[10px] text-gray-500 uppercase block tracking-wider">Completed</span>
                        </div>
                        <div className="w-12 h-12 relative flex items-center justify-center">
                            {/* Circular Progress Placeholder or Icon */}
                            <svg className="transform -rotate-90 w-12 h-12">
                                <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-gray-700" />
                                <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="4" fill="transparent" strokeDasharray={125} strokeDashoffset={125 - (125 * course.progress) / 100} className="text-violet-500" />
                            </svg>
                        </div>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-full transition-all duration-700 group-hover:shadow-[0_0_10px_rgba(139,92,246,0.5)]" 
                        style={{ width: `${course.progress}%` }}
                      ></div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-[#1e1e2e]/40 border border-white/5 border-dashed rounded-2xl p-10 text-center">
                    <p className="text-gray-500">You are not enrolled in any courses yet.</p>
                    <Link to="/courses" className="text-violet-400 text-sm font-bold mt-2 inline-block hover:underline">Browse Courses</Link>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Upcoming Tasks Widget */}
          <div className="space-y-6">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <span className="w-1.5 h-6 bg-pink-500 rounded-full"></span>
                Due Soon
              </h3>
            </div>

            <div className="bg-[#1e1e2e]/40 border border-white/5 rounded-3xl p-5 backdrop-blur-sm min-h-[300px] flex flex-col">
              {upcomingTasks.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {upcomingTasks.map((task: Task) => {
                    const isHighPriority = task.taskData.priority === 'high';
                    const deadlineDate = new Date(task.taskData.deadline);
                    const day = deadlineDate.getDate();
                    const month = deadlineDate.toLocaleString('default', { month: 'short' });
                    
                    return (
                      <a 
                        key={task.id} 
                        href={task.taskData.description}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-start gap-4 p-4 rounded-2xl bg-[#2a2a3c]/50 hover:bg-[#2a2a3c] border border-white/5 hover:border-white/10 transition-all duration-200"
                      >
                        {/* Date Box */}
                        <div className={`
                            flex flex-col items-center justify-center w-12 h-14 rounded-xl shrink-0 border
                            ${isHighPriority 
                                ? 'bg-red-500/10 border-red-500/20 text-red-400' 
                                : 'bg-gray-700/30 border-gray-600/30 text-gray-400 group-hover:text-white'
                            }
                        `}>
                            <span className="text-xs font-bold uppercase">{month}</span>
                            <span className="text-lg font-bold leading-none">{day}</span>
                        </div>

                        <div className="flex-1 min-w-0">
                           <div className="flex justify-between items-start">
                              <h4 className="text-white font-medium text-sm truncate pr-2 group-hover:text-pink-300 transition-colors">
                                {task.taskData.title}
                              </h4>
                              {isHighPriority && <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0 mt-1.5"></div>}
                           </div>
                           <p className="text-xs text-gray-500 mt-1">{task.taskData.course.code}</p>
                        </div>
                      </a>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center flex-1 text-center opacity-50 py-10">
                  <i className="fa-solid fa-mug-hot text-4xl mb-3 text-gray-600"></i>
                  <p className="text-sm text-gray-400">No upcoming deadlines.</p>
                  <p className="text-xs text-gray-600">Enjoy your free time!</p>
                </div>
              )}
              
              <div className="mt-auto pt-4 border-t border-white/5">
                <Link to="/myprogress" className="block w-full py-2.5 text-center text-xs font-bold uppercase tracking-wider text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors">
                    View All Tasks
                </Link>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Home;