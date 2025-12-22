import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { PlayCircle, FileText, Download, Clock, CheckCircle, ChevronLeft, User, BookOpen } from "lucide-react";
import apiRequest from "../apiRequest/apiRequest";

export default function CourseDetails() {
  const { courseId } = useParams(); // Gets ID from URL
  const [course, setCourse] = useState<any>(null);
  const [userEnrollment, setUserEnrollment] = useState<any>(null);
  const [courseTasks, setCourseTasks] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState("lectures"); 
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const userId = localStorage.getItem("user");
        if (!userId || !courseId) {
          setIsLoading(false);
          return;
        }

        // Fetch course details with lectures, labs, sheets, etc.
        const courseRes = await apiRequest.get(`/courses/${courseId}`);
        const courseData = courseRes.data.course;
        
        // Fetch user data to get enrollment info
        const userRes = await apiRequest.get(`/users/dashboard/${userId}`);
        const userData = userRes.data.user;
        
        // Find user enrollment for this course
        const enrollment = userData.userCourses?.find((uc: any) => uc.courseId === courseId);
        
        // Fetch tasks with completion status
        const tasksRes = await apiRequest.get(`/courses/${courseId}/tasks`);
        const tasksData = tasksRes.data.tasks;
        
        setCourse(courseData);
        setUserEnrollment(enrollment);
        setCourseTasks(tasksData);

      } catch (error) {
        console.error("Error fetching course details", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, [courseId]);

  // --- LOADING STATE ---
  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background-dark)]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-violet-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-400 animate-pulse">Loading course content...</p>
      </div>
    </div>
  );

  // --- ERROR STATE ---
  if (!course) return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background-dark)]">
        <div className="text-center">
            <h2 className="text-2xl font-bold text-white mb-2">Course Not Found</h2>
            <Link to="/courses" className="text-violet-400 hover:underline">Return to Courses</Link>
        </div>
    </div>
  );

  return (
    <div className="relative min-h-screen bg-[var(--background-dark)] text-text-dark font-sans overflow-hidden">
      
      {/* 1. Ambient Background Effects */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-violet-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-40 left-[-100px] w-[400px] h-[400px] bg-blue-600/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto p-6 md:p-8">
      
        {/* Back Link */}
        <Link 
            to="/courses" 
            className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors group"
        >
            <div className="p-1.5 rounded-lg bg-white/5 group-hover:bg-white/10 transition-colors">
                <ChevronLeft size={18} />
            </div>
            <span className="text-sm font-medium">Back to Courses</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT COLUMN: Content */}
          <div className="lg:col-span-2 space-y-8">
              
              {/* Title Section */}
              <div>
                  <div className="flex flex-wrap gap-2 mb-4">
                      <span className="bg-violet-500/10 text-violet-300 border border-violet-500/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                          Level {course.level}
                      </span>
                      <span className="bg-blue-500/10 text-blue-300 border border-blue-500/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                          {course.credits} Credits
                      </span>
                      <span className="bg-white/5 text-gray-400 border border-white/10 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                          {course.code}
                      </span>
                  </div>
                  
                  <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-4 leading-tight tracking-tight">
                    {course.title}
                  </h1>
                  
                  <p className="text-gray-400 text-lg leading-relaxed mb-6 border-l-2 border-violet-500/30 pl-4">
                    {course.description}
                  </p>
                  
                  <div className="flex items-center gap-3 text-sm text-gray-400 bg-white/5 w-fit px-4 py-2 rounded-xl border border-white/5">
                      <User size={16} className="text-violet-400"/>
                      <span>Instructor: <span className="text-white font-medium">{course.instructor}</span></span>
                  </div>
              </div>

              {/* Tab Navigation */}
              <div className="sticky top-4 z-20 bg-[var(--background-dark)]/80 backdrop-blur-xl border border-white/5 rounded-2xl p-1.5 shadow-lg">
                  <div className="flex gap-1 overflow-x-auto scrollbar-hide">
                      {['lectures', 'labs', 'sheets', 'assignments', 'exams', 'references'].map((tab) => (
                          <button
                              key={tab}
                              onClick={() => setActiveTab(tab)}
                              className={`
                                  relative px-4 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap flex-1 text-center
                                  ${activeTab === tab 
                                      ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/20' 
                                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                                  }
                              `}
                          >
                              {tab === 'sheets' ? 'Problem Sheets' : tab.charAt(0).toUpperCase() + tab.slice(1)}
                          </button>
                      ))}
                  </div>
              </div>

              {/* Tab Content List */}
              <div className="min-h-[400px] animate-fade-in">
                  
                  {/* LECTURES */}
                  {activeTab === 'lectures' && (
                      <div className="space-y-4">
                          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <PlayCircle className="text-violet-400" /> Lecture Materials
                          </h3>
                          {course.lectures?.length > 0 ? course.lectures.map((item: any) => (
                              <a 
                                  key={item.id} 
                                  href={item.slidesUrl} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="group flex items-center justify-between p-4 rounded-2xl bg-[#1e1e2e]/40 border border-white/5 hover:border-violet-500/30 hover:bg-[#1e1e2e]/80 transition-all duration-200"
                              >
                                  <div className="flex items-center gap-5">
                                      <div className={`
                                        w-12 h-12 rounded-xl flex items-center justify-center transition-colors
                                        ${item.status === 'completed' 
                                            ? 'bg-emerald-500/10 text-emerald-400' 
                                            : 'bg-white/5 text-gray-400 group-hover:text-violet-400 group-hover:bg-violet-500/10'
                                        }
                                      `}>
                                          {item.status === 'completed' ? <CheckCircle size={22} /> : <PlayCircle size={22} />}
                                      </div>
                                      <div>
                                          <h4 className="font-bold text-gray-200 group-hover:text-white text-lg transition-colors">{item.title}</h4>
                                          <p className="text-xs text-gray-500 font-mono mt-1">Week {item.week} • {item.duration} min</p>
                                      </div>
                                  </div>
                                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-gray-500 group-hover:text-white group-hover:bg-white/10 transition-all">
                                      <Download size={20} />
                                  </div>
                              </a>
                          )) : <div className="text-center py-10 text-gray-500 italic bg-white/5 rounded-2xl">No lectures available.</div>}
                      </div>
                  )}

                  {/* LABS */}
                  {activeTab === 'labs' && (
                      <div className="space-y-4">
                          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <FileText className="text-blue-400" /> Lab Materials
                          </h3>
                          {course.labs?.length > 0 ? course.labs.map((item: any) => (
                              <a 
                                  key={item.id} 
                                  href={item.labUrl} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="group flex items-center justify-between p-4 rounded-2xl bg-[#1e1e2e]/40 border border-white/5 hover:border-blue-500/30 hover:bg-[#1e1e2e]/80 transition-all duration-200"
                              >
                                  <div className="flex items-center gap-5">
                                      <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
                                          <FileText size={22} />
                                      </div>
                                      <div>
                                          <h4 className="font-bold text-gray-200 group-hover:text-white text-lg transition-colors">{item.title}</h4>
                                          <p className="text-xs text-gray-500 mt-1">PDF Document</p>
                                      </div>
                                  </div>
                                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-gray-500 group-hover:text-white group-hover:bg-white/10 transition-all">
                                      <Download size={20} />
                                  </div>
                              </a>
                          )) : <div className="text-center py-10 text-gray-500 italic bg-white/5 rounded-2xl">No labs available.</div>}
                      </div>
                  )}

                  {/* SHEETS */}
                  {activeTab === 'sheets' && (
                      <div className="space-y-4">
                          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <BookOpen className="text-orange-400" /> Problem Sheets
                          </h3>
                          {course.sheets?.length > 0 ? course.sheets.map((item: any) => (
                              <a 
                                  key={item.id} 
                                  href={item.sheetUrl} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="group flex items-center justify-between p-4 rounded-2xl bg-[#1e1e2e]/40 border border-white/5 hover:border-orange-500/30 hover:bg-[#1e1e2e]/80 transition-all duration-200"
                              >
                                  <div className="flex items-center gap-5">
                                      <div className="w-12 h-12 rounded-xl bg-orange-500/10 text-orange-400 flex items-center justify-center">
                                          <FileText size={22} />
                                      </div>
                                      <div>
                                          <h4 className="font-bold text-gray-200 group-hover:text-white text-lg transition-colors">{item.title}</h4>
                                          <p className="text-xs text-gray-500 mt-1">Practice Problems</p>
                                      </div>
                                  </div>
                                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-gray-500 group-hover:text-white group-hover:bg-white/10 transition-all">
                                      <Download size={20} />
                                  </div>
                              </a>
                          )) : <div className="text-center py-10 text-gray-500 italic bg-white/5 rounded-2xl">No problem sheets available.</div>}
                      </div>
                  )}

                  {/* ASSIGNMENTS */}
                  {activeTab === 'assignments' && (
                      <div className="space-y-4">
                          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <Clock className="text-pink-400" /> Assignments
                          </h3>
                          {courseTasks?.length > 0 ? courseTasks.map((item: any) => (
                              <a 
                                  key={item.id} 
                                  href={item.description} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className={`group flex items-center justify-between p-4 rounded-2xl border transition-all duration-200
                                    ${item.isCompleted 
                                        ? 'bg-emerald-900/10 border-emerald-500/20 opacity-70' 
                                        : 'bg-[#1e1e2e]/40 border-white/5 hover:border-pink-500/30 hover:bg-[#1e1e2e]/80'
                                    }
                                  `}
                              >
                                  <div className="flex items-center gap-5">
                                      <div className={`
                                        w-12 h-12 rounded-xl flex items-center justify-center
                                        ${item.isCompleted ? 'bg-emerald-500/10 text-emerald-400' : 'bg-pink-500/10 text-pink-400'}
                                      `}>
                                          {item.isCompleted ? <CheckCircle size={22} /> : <Clock size={22} />}
                                      </div>
                                      <div>
                                          <h4 className={`font-bold text-lg transition-colors ${item.isCompleted ? 'text-gray-400 line-through' : 'text-gray-200 group-hover:text-white'}`}>
                                              {item.title}
                                          </h4>
                                          
                                          <div className="flex items-center gap-3 mt-1">
                                              <span className="text-xs text-gray-500 font-mono">
                                                  Deadline: {new Date(item.deadline).toLocaleDateString('en-GB')}
                                              </span>
                                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                                                  item.priority === 'high' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                                                  item.priority === 'medium' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                                                  'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                              }`}>
                                                  {item.priority}
                                              </span>
                                          </div>
                                      </div>
                                  </div>
                                  {item.isCompleted && (
                                      <span className="hidden md:inline-flex items-center gap-1 text-xs font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                                          <CheckCircle size={12} /> Completed
                                      </span>
                                  )}
                              </a>
                          )) : <div className="text-center py-10 text-gray-500 italic bg-white/5 rounded-2xl">No assignments active.</div>}
                      </div>
                  )}

                  {/* EXAMS */}
                  {activeTab === 'exams' && (
                      <div className="space-y-4">
                          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <Clock className="text-red-400" /> Exams
                          </h3>
                          {course.exams?.length > 0 ? course.exams.map((item: any) => (
                              <a 
                                  key={item.id} 
                                  href={item.examUrl} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="group flex items-center justify-between p-4 rounded-2xl bg-[#1e1e2e]/40 border border-white/5 hover:border-red-500/30 hover:bg-[#1e1e2e]/80 transition-all duration-200"
                              >
                                  <div className="flex items-center gap-5">
                                      <div className="w-12 h-12 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center">
                                          <FileText size={22} />
                                      </div>
                                      <div>
                                          <h4 className="font-bold text-gray-200 group-hover:text-white text-lg transition-colors">{item.title}</h4>
                                          <p className="text-xs text-gray-500 mt-1">
                                              {new Date(item.date).toLocaleDateString('en-GB', {
                                                  weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'
                                              })}
                                          </p>
                                      </div>
                                  </div>
                                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-gray-500 group-hover:text-white group-hover:bg-white/10 transition-all">
                                      <Download size={20} />
                                  </div>
                              </a>
                          )) : <div className="text-center py-10 text-gray-500 italic bg-white/5 rounded-2xl">No exams scheduled.</div>}
                      </div>
                  )}

                  {/* REFERENCES */}
                  {activeTab === 'references' && (
                      <div className="space-y-4">
                          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <BookOpen className="text-purple-400" /> References
                          </h3>
                          {course.references?.length > 0 ? course.references.map((item: any) => (
                              <div key={item.id} className="group flex items-center justify-between p-4 rounded-2xl bg-[#1e1e2e]/40 border border-white/5 hover:border-purple-500/30 hover:bg-[#1e1e2e]/80 transition-all duration-200">
                                  <div className="flex items-center gap-5">
                                      <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
                                          <FileText size={22} />
                                      </div>
                                      <div>
                                          <h4 className="font-bold text-gray-200 group-hover:text-white text-lg transition-colors">{item.title}</h4>
                                          <p className="text-xs text-gray-500 mt-1">{item.description}</p>
                                      </div>
                                  </div>
                                  {item.referenceurl && (
                                      <a href={item.referenceurl} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full flex items-center justify-center text-gray-500 group-hover:text-white group-hover:bg-white/10 transition-all">
                                          <Download size={20} />
                                      </a>
                                  )}
                              </div>
                          )) : <div className="text-center py-10 text-gray-500 italic bg-white/5 rounded-2xl">No references available.</div>}
                      </div>
                  )}

              </div>
          </div>

          {/* RIGHT COLUMN: Progress Card */}
          <div>
              <div className="sticky top-8 bg-[#1e1e2e]/60 backdrop-blur-xl border border-white/5 rounded-3xl p-6 shadow-2xl shadow-black/50">
                  <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                      <span className="w-1.5 h-6 bg-gradient-to-b from-violet-500 to-fuchsia-500 rounded-full"></span>
                      Course Progress
                  </h3>
                  
                  <div className="mb-2 flex justify-between text-sm">
                      <span className="text-gray-400 font-medium">Completion Rate</span>
                      <span className="font-bold text-white">{userEnrollment?.progress || 0}%</span>
                  </div>
                  
                  {/* Modern Progress Bar */}
                  <div className="w-full bg-gray-800/50 rounded-full h-3 mb-6 overflow-hidden">
                      <div 
                          className="bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-500 h-full rounded-full shadow-[0_0_15px_rgba(167,139,250,0.5)] transition-all duration-1000" 
                          style={{ width: `${userEnrollment?.progress || 0}%` }}
                      ></div>
                  </div>

                  <div className="flex justify-between items-center bg-white/5 rounded-xl p-4 mb-8 border border-white/5">
                      <div className="flex items-center gap-3">
                          <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
                              <CheckCircle size={20} />
                          </div>
                          <div>
                              <span className="block text-xs text-gray-500 uppercase font-bold tracking-wider">Tasks Done</span>
                              <span className="text-white font-mono font-bold text-lg">
                                  {courseTasks.filter(task => task.isCompleted).length} <span className="text-gray-600">/ {courseTasks.length}</span>
                              </span>
                          </div>
                      </div>
                  </div>

                  <button className="w-full py-3.5 rounded-xl bg-white text-black font-bold hover:bg-gray-200 transition-colors shadow-lg shadow-white/10 flex items-center justify-center gap-2 group">
                      Continue Learning
                      <PlayCircle size={18} className="group-hover:translate-x-1 transition-transform" />
                  </button>
              </div>
          </div>

        </div>
      </div>
    </div>
  );
}