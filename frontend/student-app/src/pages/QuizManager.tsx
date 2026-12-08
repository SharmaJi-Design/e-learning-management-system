import { useQuery, useMutation } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import api from '../api'

function QuizManager() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['quizzes'],
    queryFn: async () => {
      const response = await api.get('/api/quizzes')
      return response.data
    }
  })

  const deleteMutation = useMutation({
    mutationFn: async (quizId: string) => {
      await api.delete(`/api/quizzes/${quizId}`)
      return quizId
    },
    onSuccess: () => {
      refetch()
    }
  })

  return (
    <section className="space-y-6">
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold">Manage Quizzes</h1>
        <p className="mt-2 text-slate-600">Review and delete quizzes created for your courses.</p>
      </div>

      {isLoading && (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
          Loading quizzes...
        </div>
      )}

      {error && (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
          Unable to load quizzes.
        </div>
      )}

      {!isLoading && !error && data && (
        <div className="space-y-4">
          {data.length === 0 ? (
            <div className="rounded-3xl bg-white p-8 text-center text-slate-600 shadow-sm">
              No quizzes are available to manage yet.
            </div>
          ) : (
            <div className="grid gap-4">
              {data.map((quiz: any) => (
                <article key={quiz.id} className="rounded-3xl bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-semibold">{quiz.title}</h2>
                      <p className="mt-2 text-slate-600">{quiz.description}</p>
                      <div className="mt-3 text-sm text-slate-500">
                        <p>Course: {quiz.course_id}</p>
                        <p>Questions: {quiz.question_count}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Link to={`/quizzes/manage/${quiz.id}/edit`} className="rounded-2xl border px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-100">Edit</Link>
                      <button
                        type="button"
                        onClick={() => deleteMutation.mutate(quiz.id)}
                        disabled={deleteMutation.isPending}
                        className="rounded-2xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {deleteMutation.isError && (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Unable to delete quiz. Please try again.
        </div>
      )}
    </section>
  )
}

export default QuizManager
