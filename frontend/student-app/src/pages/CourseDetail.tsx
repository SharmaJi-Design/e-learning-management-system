import axios from 'axios'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient, useQueries } from '@tanstack/react-query'
import api from '../api'

function CourseDetail() {
  const { courseId } = useParams<{ courseId: string }>()
  const queryClient = useQueryClient()

  const courseQuery = useQuery({
    queryKey: ['course', courseId],
    queryFn: async () => {
      const response = await api.get(`/api/courses/${courseId}`)
      return response.data
    },
    enabled: !!courseId
  })

  const lessonsQuery = useQuery({
    queryKey: ['lessons', courseId],
    queryFn: async () => {
      const response = await api.get('/api/content/lessons', { params: { course_id: courseId } })
      return response.data
    },
    enabled: !!courseId
  })

  const enrollmentQuery = useQuery({
    queryKey: ['enrollment', courseId],
    queryFn: async () => {
      try {
        const response = await api.get(`/api/enrollments/course/${courseId}`)
        return response.data
      } catch (error: any) {
        if (error.response?.status === 404) {
          return null
        }
        throw error
      }
    },
    enabled: !!courseId,
    retry: false
  })

  const enrollMutation = useMutation({
    mutationFn: async () => await api.post('/api/enrollments/enroll', { course_id: courseId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['enrollment', courseId] })
      queryClient.invalidateQueries({ queryKey: ['enrollments'] })
    }
  })

  const course = courseQuery.data
  const lessons = lessonsQuery.data
  const enrollment = enrollmentQuery.data

  if (courseQuery.isLoading || lessonsQuery.isLoading || enrollmentQuery.isLoading) {
    return <div className="rounded-3xl bg-white p-8 shadow-sm">Loading course details…</div>
  }

  const enrollmentErrorMessage = axios.isAxiosError(enrollmentQuery.error)
    ? enrollmentQuery.error.response?.data?.detail || 'Unable to load enrollment information.'
    : 'Unable to load enrollment information.'

  if (courseQuery.isError) {
    return <div className="rounded-3xl bg-red-50 p-8 text-red-700">Unable to load course details.</div>
  }

  return (
    <section className="space-y-6">
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold">{course.title}</h1>
            <p className="mt-3 text-slate-600">{course.description}</p>
            <div className="mt-6 flex flex-wrap gap-4 text-sm text-slate-500">
              <span>Level: {course.level}</span>
              <span>Duration: {course.duration}</span>
              <span>Price: {course.price === 0 ? 'Free' : `$${course.price}`}</span>
            </div>
          </div>
          <div className="space-y-3 rounded-3xl border border-slate-200 bg-slate-50 p-6 text-slate-700">
            {enrollmentQuery.isError ? (
              <div className="rounded-3xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {enrollmentErrorMessage}
              </div>
            ) : enrollment ? (
              <>
                <p className="text-sm font-medium text-slate-900">Enrolled</p>
                <p className="text-sm">Progress: {Math.round(enrollment.progress)}%</p>
                <p className="text-sm">Status: {enrollment.completed ? 'Completed' : 'In progress'}</p>
              </>
            ) : (
              <>
                <p className="text-sm font-medium text-slate-900">Not enrolled</p>
                <button
                  onClick={() => enrollMutation.mutate()}
                  disabled={enrollMutation.isPending}
                  className="w-full rounded-2xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:bg-slate-300"
                >
                  {enrollMutation.isPending ? 'Enrolling…' : 'Enroll in course'}
                </button>
                {enrollMutation.isError && (
                  <p className="mt-2 text-sm text-red-600">
                    {axios.isAxiosError(enrollMutation.error)
                      ? enrollMutation.error.response?.data?.detail || 'Could not enroll. Try again later.'
                      : 'Could not enroll. Try again later.'}
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {enrollment ? (
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-semibold">Lessons</h2>
          <div className="mt-6 space-y-4">
            {lessons && lessons.length > 0 ? (
              lessons.map((lesson: any) => (
                <article key={lesson.id} className="rounded-3xl border p-6 shadow-sm hover:shadow-md transition">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-xl font-semibold">{lesson.title}</h3>
                        <span className="inline-block px-2 py-1 text-xs font-semibold rounded-full bg-sky-100 text-sky-700">
                          {lesson.content_type === 'mixed' ? '🎬 Video + 📚 Reading' : lesson.content_type === 'video' ? '🎬 Video' : '📚 Reading'}
                        </span>
                      </div>
                      <p className="mt-2 text-slate-600">{lesson.description}</p>
                    </div>
                    <Link
                      to={`/lessons/${lesson.id}`}
                      className="rounded-2xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700 whitespace-nowrap"
                    >
                      View Lesson
                    </Link>
                  </div>
                  <div className="mt-3 text-sm text-slate-500">⏱️ Duration: {lesson.duration}</div>
                </article>
              ))
            ) : (
              <div className="rounded-3xl border border-dashed border-slate-300 p-8 text-slate-600">
                No lessons found for this course yet.
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-semibold">Enrollment required</h2>
          <p className="mt-3 text-slate-600">Enroll in this course to unlock all lessons and progress tracking.</p>
        </div>
      )}
    </section>
  )
}

export default CourseDetail
