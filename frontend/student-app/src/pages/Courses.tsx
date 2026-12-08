import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import api from '../api'

function Courses() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['courses'],
    queryFn: async () => {
      const response = await api.get('/api/courses')
      return response.data
    }
  })

  return (
    <section className="space-y-6">
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold">Course Catalog</h1>
        <p className="mt-2 text-slate-600">Browse available courses, enroll, and start learning.</p>
      </div>

      {isLoading && (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
          Loading courses...
        </div>
      )}

      {error && (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
          Unable to load course catalog.
        </div>
      )}

      {!isLoading && !error && data && (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((course: any) => (
            <article key={course.id} className="rounded-3xl bg-white p-6 shadow-sm">
              <h2 className="text-xl font-semibold">{course.title}</h2>
              <p className="mt-2 text-slate-600">{course.description}</p>
              <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
                <span>{course.level}</span>
                <span>{course.duration}</span>
              </div>
              <div className="mt-4 flex items-center justify-between gap-4">
                <div className="text-lg font-semibold text-slate-900">
                  {course.price === 0 ? 'Free' : `$${course.price}`}
                </div>
                <Link
                  to={`/courses/${course.id}`}
                  className="rounded-2xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700"
                >
                  View details
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default Courses
