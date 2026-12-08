import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import api from '../api'

function Assignments() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['assignments'],
    queryFn: async () => {
      const response = await api.get('/api/assignments')
      return response.data
    }
  })

  return (
    <section className="space-y-6">
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold">Assignments</h1>
        <p className="mt-2 text-slate-600">Submit your work and keep track of deadlines.</p>
      </div>

      {isLoading && (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
          Loading assignments...
        </div>
      )}

      {error && (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
          Unable to load assignments.
        </div>
      )}

      {!isLoading && !error && data && (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((assignment: any) => (
            <article key={assignment.id} className="rounded-3xl bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold">{assignment.title}</h2>
                  <p className="mt-2 text-slate-600">{assignment.description}</p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">
                  {assignment.points} pts
                </span>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                <span>Course: {assignment.course_id}</span>
                <span>Due: {new Date(assignment.due_date).toLocaleDateString()}</span>
              </div>
              <Link
                to={`/assignments/${assignment.id}`}
                className="mt-6 inline-flex rounded-2xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700"
              >
                Submit Work
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default Assignments
