import { ArrowRight, BookOpen, Users } from 'lucide-react';
import { Course } from '../../types';

interface CourseCardProps {
  course: Course;
  subtitle: string;
  assignmentCount: number;
  studentCount: number;
  footerExtra?: string;
  onSelect: (course: Course) => void;
}

const ACCENT_MAP: Record<Course['accentColor'], string> = {
  indigo: 'from-indigo-600 to-violet-600',
  emerald: 'from-emerald-600 to-teal-600',
  amber: 'from-amber-500 to-orange-600',
  rose: 'from-rose-600 to-pink-600',
  sky: 'from-sky-600 to-cyan-600',
};

export function CourseCard({
  course,
  subtitle,
  assignmentCount,
  studentCount,
  footerExtra,
  onSelect,
}: CourseCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(course)}
      className="group animate-fade-slide flex w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
    >
      <div className={`h-2 w-full bg-gradient-to-r ${ACCENT_MAP[course.accentColor]}`} />
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold tracking-wide text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              {course.code}
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {course.semester}
            </span>
          </div>

          <h3 className="mt-3 text-lg font-bold text-slate-900 transition-colors group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
            {course.title}
          </h3>
          <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            {subtitle}
          </p>
          <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {course.description}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs dark:border-slate-800">
          <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1 font-medium">
              <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
              {assignmentCount} {assignmentCount === 1 ? 'Assignment' : 'Assignments'}
            </span>
            <span className="inline-flex items-center gap-1 font-medium">
              <Users className="h-3.5 w-3.5 text-slate-400" />
              {studentCount}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 font-semibold text-indigo-600 transition-transform group-hover:translate-x-0.5 dark:text-indigo-400">
            {footerExtra ?? 'Open'}
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </button>
  );
}
