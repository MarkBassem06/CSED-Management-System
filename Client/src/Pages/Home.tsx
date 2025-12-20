import React from 'react';
import { Link } from 'react-router-dom';
import userData from "../lib/user-data.json";
const Home = () => {
  // We'll use the first user (Ahmed) as seen in the screenshot
  const user = userData.users[0];
  
  // Calculate active courses (not completed)
  const activeCourses = user.enrolledCourses.filter(course => !course.isCompleted);
  
  // Calculate total tasks count (completed + pending based on the tasks array)
  // The JSON metadata says 62 assignments, but for this specific user's view, we count their task list.
  const totalUserTasks = user.tasks.length; 
  // In the screenshot it's a specific number, we'll calculate logic based on provided data:
  const completedRate = Math.round((user.completedTasksCount / totalUserTasks) * 100);

  // Get upcoming tasks (incomplete tasks sorted by deadline)
  const upcomingTasks = user.tasks
    .filter(task => !task.isCompleted)
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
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
            <h3 className="text-2xl font-bold text-white mb-1">{user.completedTasksCount} / {totalUserTasks}</h3>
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
                className="h-full bg-gradient-to-r from-fuchsia-600 to-pink-600 rounded-full" 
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
            {activeCourses.map((course) => (
              <div key={course.courseId} className="bg-surface-dark border border-white/5 rounded-xl p-5 hover:border-white/10 transition-all group">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="text-white font-medium text-lg">{course.courseName}</h4>
                    <span className="text-xs text-text-muted-dark bg-white/5 px-2 py-1 rounded mt-1 inline-block">
                      {course.courseCode}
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
                      className="h-full bg-gradient-to-r from-violet-600 to-indigo-600 rounded-full transition-all duration-500" 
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
              upcomingTasks.map((task) => {
                const isHighPriority = task.priority === 'high';
                const dueDate = new Date(task.deadline).toLocaleDateString('en-CA');
                
                return (
                  <div 
                    key={task.taskMapId} 
                    className={`p-4 rounded-xl border transition-all cursor-pointer ${
                      isHighPriority 
                        ? 'bg-red-500/5 border-red-500/20 hover:border-red-500/40' 
                        : 'bg-surface-dark border-white/5 hover:border-white/10'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="text-white text-sm font-medium line-clamp-1">{task.taskTitle}</h4>
                      {isHighPriority && (
                        <i className="fa-solid fa-circle-exclamation text-red-500 text-xs" title="High Priority"></i>
                      )}
                    </div>
                    
                    <div className="flex justify-between items-end mt-2">
                      <span className="text-xs text-text-muted-dark">{task.courseCode}</span>
                      <span className={`text-xs font-medium ${isHighPriority ? 'text-red-400' : 'text-blue-400'}`}>
                        Due {dueDate}
                      </span>
                    </div>
                  </div>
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