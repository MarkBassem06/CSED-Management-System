import { useNavigate } from 'react-router-dom';

export default function MyProgressCourse({ course }: { course: any }) {
    const navigate = useNavigate();
    const progress = course.progress || 0;
    const name = course.course?.title || course.title || "Course";
    const code = course.course?.code || course.code || "N/A";
    const courseId = course.courseId || course.id;
    const isCompleted = course.isCompleted || false;

    const handleClick = () => {
        if (courseId) {
            navigate(`/courses/${courseId}`);
        }
    };

    return (
        <div 
            onClick={handleClick}
            className="border-2 border-border-dark bg-surface-dark rounded-lg p-4 my-4 cursor-pointer hover:border-primary-dark transition-all hover:shadow-lg hover:shadow-primary-dark/10"
        >
            <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold">{name}</h4>
                {isCompleted && (
                    <span className="text-xs bg-green-500/10 text-green-400 px-2 py-1 rounded border border-green-500/20">
                        ✓ Completed
                    </span>
                )}
            </div>
            <div className="flex flex-row justify-between text-text-muted-dark text-sm">
                <p>{code}</p>
                <p>{progress}% completed</p>
            </div>
            <div className="w-full bg-background-dark rounded-full h-2 mt-2 mb-2">
                <div
                    className="bg-accent-dark h-2 rounded-full transition-all duration-500"
                    style={{ width: progress + '%' }}
                ></div>
            </div>
        </div>
    )
}