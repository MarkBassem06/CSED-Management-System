import { useState, useEffect } from "react"
import { TrendingUp, CheckCircle2, CalendarDays, Clock } from "lucide-react"
import MyProgressHeading from "../components/MyProgressHeading"
import MyProgressCourse from "../components/MyProgressCourses"
import MyProgressUpcomingDeadlines from "../components/MyProgressUpcomingDeadlines"

export default function MyProgress() {
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        // ---------------------------------------------------------
        // 🔌 ENDPOINT 1: GET User Profile
        // ---------------------------------------------------------
        // URL:      GET /api/users/me (or /api/users/{currentUserId})
        // Headers:  Authorization: Bearer <token>
        // Body:     None
        //
        // RESPONSE (JSON):
        // {
        //   "id": "694600e8...",
        //   "username": "ahmed_student",
        //   "level": 3,
        //   "streak": 12,
        //   "enrolledCourses": [
        //      { "courseCode": "CSE201", "progress": 100, "isCompleted": true, ... },
        //      { "courseCode": "CSE301", "progress": 80, "isCompleted": false, ... }
        //   ],
        //   "tasks": [
        //      { "taskTitle": "CSE201 - Lab 1", "isCompleted": true, "deadline": "...", ... }
        //   ]
        // }
        // ---------------------------------------------------------
        
        // Integration Code:
        // const userId = "694600e8314518c73d213337"; // Get from auth context/session
        // const response = await fetch(`/api/users/${userId}`);
        // const data = await response.json();
        
        // MOCK DATA FALLBACK:
        const data = (await import("../lib/user-data.json")).users[0];
        
        setUser(data);
      } catch (error) {
        console.error("Failed to fetch user data", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  if (isLoading) return <div className="p-8 text-white">Loading progress...</div>;
  if (!user) return <div className="p-8 text-white">User not found</div>;

  // Logic to calculate completed tasks from the response
  const userTasks = user.tasks || [];
  let tasksCompleted = 0;
  for (const task of userTasks) {
    tasksCompleted += task.isCompleted ? 1 : 0;
  }

  const level = user.level || 0;
  const courses = user.enrolledCourses || [];

  return (
    <div className="leading-10 font-sans">
      <h1 className="font-bold text-2xl text-text-dark">My Progress</h1>
      <h3 className="text-text-muted-dark">Track your academic performance and achievements</h3>

      <div className="grid grid-cols-4 gap-2 my-6 h-auto">
        <MyProgressHeading
          title="Overall Progress"
          subtitle={`${(level / 4) * 100}%`}
          description={`level ${level} completion`}
          icon={
            <div className="bg-purple-500/20 p-2 rounded-lg text-purple-400">
              <TrendingUp size={20} />
            </div>
          }
        />
        <MyProgressHeading
          title="Tasks Completed"
          subtitle={`${tasksCompleted}/${userTasks.length}`}
          description="This semester"
          icon={
            <div className="bg-green-500/20 p-2 rounded-lg text-green-400">
              <CheckCircle2 size={20} />
            </div>
          }
        />
        <MyProgressHeading
          title="Study Streak"
          subtitle={`${user.streak} days`}
          description="Keep it up!🔥"
          icon={
            <div className="bg-orange-500/20 p-2 rounded-lg text-orange-400">
              <CalendarDays size={20} />
            </div>
          }
        />
        <MyProgressHeading
          title="Pending Tasks"
          subtitle={`${userTasks.length - tasksCompleted} tasks`}
          description="Due soon"
          icon={
            <div className="bg-red-500/20 p-2 rounded-lg text-red-400">
              <Clock size={20} />
            </div>
          }
        />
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
            {userTasks
              .filter((task: any) => task.isCompleted === false)
              .map((task: any, index: number) => (
                <MyProgressUpcomingDeadlines key={index} task={task} />
              ))}
          </div>
        </div>
      </div>
    </div>
  )
}