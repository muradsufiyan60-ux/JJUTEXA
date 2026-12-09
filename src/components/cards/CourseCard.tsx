import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, GraduationCap, Users } from 'lucide-react';
import type { Course } from '../../types';
import { MediaImage } from '../common/MediaImage';
import { StatusBadge } from '../common/StatusBadge';

interface CourseCardProps {
  course: Course;
  enrolledCount?: number;
}

export const CourseCard: React.FC<CourseCardProps> = ({ course, enrolledCount = 0 }) => {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-card transition duration-300 hover:-translate-y-0.5 hover:border-[#F06427]/40 hover:shadow-card-hover">
      <Link to={`/courses/${course.id}`} className="relative aspect-[16/9] overflow-hidden bg-[#111111]">
        <MediaImage
          src={course.image}
          alt={course.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        <div className="absolute left-3 top-3">
          <StatusBadge status={course.status} />
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-semibold text-white">
          <span className="rounded-md bg-black/60 px-2 py-0.5 backdrop-blur-sm">
            {course.category}
          </span>
          <span className="rounded-md bg-[#F06427] px-2 py-0.5">{course.level}</span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="text-lg font-bold leading-snug text-[#111111] transition group-hover:text-[#F06427]">
            <Link to={`/courses/${course.id}`}>{course.title}</Link>
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#6B7280] line-clamp-2">
            {course.shortDescription}
          </p>

          <dl className="mt-4 space-y-1.5 border-t border-neutral-100 pt-3 text-xs text-[#6B7280]">
            <div className="flex items-center justify-between gap-2">
              <dt className="inline-flex items-center gap-1.5 font-medium">
                <GraduationCap className="h-3.5 w-3.5 text-[#F06427]" />
                Instructor
              </dt>
              <dd className="truncate font-semibold text-[#111111]">{course.instructorName}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="inline-flex items-center gap-1.5 font-medium">
                <Clock className="h-3.5 w-3.5 text-[#F06427]" />
                Duration / Start
              </dt>
              <dd className="truncate text-[#111111]">
                {course.duration} • {course.startDate}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="inline-flex items-center gap-1.5 font-medium">
                <Users className="h-3.5 w-3.5 text-[#F06427]" />
                Enrolled
              </dt>
              <dd className="font-semibold text-[#111111]">
                {enrolledCount} / {course.capacity}
              </dd>
            </div>
          </dl>
        </div>

        <Link
          to={`/courses/${course.id}`}
          className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-[#111111] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#F06427]"
        >
          View Syllabus & Register
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
};
