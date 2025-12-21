import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { PlayCircle, FileText, Download, Clock, CheckCircle } from "lucide-react";
import apiRequest from "../apiRequest/apiRequest";

export default function CourseDetails() {
  const { courseId } = useParams(); // Gets ID from URL
  const [course, setCourse] = useState<any>(null);
  const [userEnrollment, setUserEnrollment] = useState<any>(null);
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

        // Fetch course details with lectures, labs, and tasks
        const courseRes = await apiRequest.get(`/courses/${courseId}`);
        const courseData = courseRes.data.course;
        
        // Fetch user data to get enrollment info
        const userRes = await apiRequest.get(`/users/dashboard/${userId}`);
        const userData = userRes.data.user;
        
        // Find user enrollment for this course
        const enrollment = userData.userCourses?.find((uc: any) => uc.courseId === courseId);
        
        setCourse(courseData);
        setUserEnrollment(enrollment);

      } catch (error) {
        console.error("Error fetching course details", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, [courseId]);

  if (isLoading) return <div className="min-h-screen bg-background-dark p-8 text-white">Loading...</div>;
  if (!course) return <div className="min-h-screen bg-background-dark p-8 text-white">Course not found</div>;

  return (
    <div className="min-h-screen bg-background-dark p-8 font-sans text-text-dark">
      
      {/* Back Link */}
      <Link to="/courses" className="text-text-muted-dark hover:text-primary-dark flex items-center gap-2 mb-6 transition-colors">
        ← Back to Courses
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: Content */}
        <div className="lg:col-span-2 space-y-8">
            
            {/* Title Section */}
            <div>
                <div className="flex gap-2 mb-4">
                    <span className="bg-purple-500/10 text-purple-400 border border-purple-500/20 px-3 py-1 rounded-full text-xs font-semibold">
                        Level {course.level}
                    </span>
                    <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-3 py-1 rounded-full text-xs font-semibold">
                        {course.credits} Credits
                    </span>
                </div>
                <h1 className="text-4xl font-bold mb-2">{course.title}</h1>
                <p className="text-text-muted-dark text-lg mb-4">{course.description}</p>
                <div className="flex items-center gap-2 text-sm text-text-muted-dark">
                    <span className="font-semibold text-text-dark">Instructor:</span> {course.instructor} • <span className="opacity-70">{course.code}</span>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex gap-2 border-b border-border-dark overflow-x-auto">
                {['lectures', 'labs', 'sheets', 'assignments'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`
                            px-6 py-3 text-sm font-medium transition-all relative capitalize
                            ${activeTab === tab 
                                ? 'text-primary-dark' 
                                : 'text-text-muted-dark hover:text-text-dark'}
                        `}
                    >
                        {tab === 'sheets' ? 'Problem Sheets' : tab}
                        {activeTab === tab && (
                            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-dark rounded-t-full"></span>
                        )}
                    </button>
                ))}
            </div>

            {/* Tab Content List */}
            <div className="space-y-4">
                
                {/* LECTURES */}
                {activeTab === 'lectures' && (
                    <>
                        <h3 className="text-lg font-semibold mb-4">Lecture Materials</h3>
                        {course.lectures?.length > 0 ? course.lectures.map((item: any) => (
                            <div key={item.id} className="bg-surface-dark border border-border-dark rounded-xl p-4 flex items-center justify-between hover:border-primary-dark transition-colors group">
                                <div className="flex items-center gap-4">
                                    <div className={`p-3 rounded-lg ${item.status === 'completed' ? 'bg-green-500/10 text-green-500' : 'bg-[#2A2A3C] text-text-muted-dark'}`}>
                                        {item.status === 'completed' ? <CheckCircle size={20} /> : <PlayCircle size={20} />}
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-text-dark group-hover:text-primary-dark transition-colors">{item.title}</h4>
                                        <p className="text-xs text-text-muted-dark">Week {item.week} • {item.duration} min</p>
                                    </div>
                                </div>
                                <button className="p-2 hover:bg-[#2A2A3C] rounded-lg text-text-muted-dark hover:text-white transition-colors">
                                    <Download size={20} />
                                </button>
                            </div>
                        )) : <p className="text-text-muted-dark italic">No lectures available.</p>}
                    </>
                )}

                {/* LABS */}
                {activeTab === 'labs' && (
                    <>
                        <h3 className="text-lg font-semibold mb-4">Lab Materials</h3>
                        {course.labs?.length > 0 ? course.labs.map((item: any) => (
                            <div key={item.id} className="bg-surface-dark border border-border-dark rounded-xl p-4 flex items-center justify-between hover:border-primary-dark transition-colors group">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-lg bg-[#2A2A3C] text-text-muted-dark group-hover:text-blue-400 group-hover:bg-blue-500/10 transition-colors">
                                        <FileText size={20} />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-text-dark group-hover:text-blue-400 transition-colors">{item.title}</h4>
                                        <p className="text-xs text-text-muted-dark">PDF Document</p>
                                    </div>
                                </div>
                                <a href={item.labUrl} className="p-2 hover:bg-[#2A2A3C] rounded-lg text-text-muted-dark hover:text-white transition-colors">
                                    <Download size={20} />
                                </a>
                            </div>
                        )) : <p className="text-text-muted-dark italic">No labs available.</p>}
                    </>
                )}

                {/* SHEETS */}
                {activeTab === 'sheets' && (
                    <>
                        <h3 className="text-lg font-semibold mb-4">Problem Sheets</h3>
                        {course.sheets?.length > 0 ? course.sheets.map((item: any) => (
                            <div key={item.id} className="bg-surface-dark border border-border-dark rounded-xl p-4 flex items-center justify-between hover:border-primary-dark transition-colors group">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-lg bg-[#2A2A3C] text-text-muted-dark group-hover:text-orange-400 group-hover:bg-orange-500/10 transition-colors">
                                        <FileText size={20} />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-text-dark group-hover:text-orange-400 transition-colors">{item.title}</h4>
                                        <p className="text-xs text-text-muted-dark">Practice Problems</p>
                                    </div>
                                </div>
                                <a href={item.sheetUrl} className="p-2 hover:bg-[#2A2A3C] rounded-lg text-text-muted-dark hover:text-white transition-colors">
                                    <Download size={20} />
                                </a>
                            </div>
                        )) : <p className="text-text-muted-dark italic">No problem sheets available.</p>}
                    </>
                )}

                {/* ASSIGNMENTS */}
                {activeTab === 'assignments' && (
                    <>
                        <h3 className="text-lg font-semibold mb-4">Assignments & Tasks</h3>
                        {course.tasks?.length > 0 ? course.tasks.map((item: any) => (
                            <div key={item.id} className="bg-surface-dark border border-border-dark rounded-xl p-4 flex items-center justify-between hover:border-primary-dark transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className={`p-3 rounded-lg ${item.isCompleted ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                                        <Clock size={20} />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-text-dark">{item.title}</h4>
                                        <p className="text-xs text-text-muted-dark">
                                            Deadline: {new Date(item.deadline).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                                        item.priority === 'high' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                                        item.priority === 'medium' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                                        'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                    }`}>
                                        {item.priority}
                                    </span>
                                </div>
                            </div>
                        )) : <p className="text-text-muted-dark italic">No assignments currently active.</p>}
                    </>
                )}

            </div>
        </div>

        {/* RIGHT COLUMN: Progress Card */}
        <div>
            <div className="bg-surface-dark border border-border-dark rounded-2xl p-6 sticky top-6">
                <h3 className="text-lg font-semibold mb-6">Course Progress</h3>
                
                <div className="mb-2 flex justify-between text-sm">
                    <span className="text-text-muted-dark">Overall Completion</span>
                    <span className="font-bold">{userEnrollment?.progress || 0}%</span>
                </div>
                
                <div className="w-full bg-[#2A2A3C] rounded-full h-2 mb-6">
                    <div 
                        className="bg-linear-to-r from-violet-600 to-fuchsia-500 h-2 rounded-full" 
                        style={{ width: `${userEnrollment?.progress || 0}%` }}
                    ></div>
                </div>

                <div className="flex justify-between text-sm mb-8 text-text-muted-dark">
                    <span>Materials Completed</span>
                    {/* Calculation logic */}
                    <span>{Math.round(((userEnrollment?.progress || 0) / 100) * course.totalMaterials)} / {course.totalMaterials}</span>
                </div>

                <button className="w-full py-3 rounded-xl bg-linear-to-r from-violet-600 to-fuchsia-500 text-white font-semibold hover:opacity-90 transition-opacity shadow-lg shadow-purple-500/20">
                    Continue Learning
                </button>
            </div>
        </div>

      </div>
    </div>
  );
}