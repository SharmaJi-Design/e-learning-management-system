import { useQuery } from '@tanstack/react-query'
import api from '../api'

function MySubmissions() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['mySubmissions'],
    queryFn: async () => {
      const response = await api.get('/api/submissions/my')
      return response.data
    }
  })

  return (
    <section className="space-y-6">
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold">My Submissions</h1>
        <p className="mt-2 text-slate-600">Review your submitted work, grade status, and feedback.</p>
      </div>

      {isLoading && (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
          Loading your submissions...
        </div>
      )}

      {error && (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
          Unable to load submissions.
        </div>
      )}

      {!isLoading && !error && data && (
        <div className="space-y-4">
          {data.length === 0 ? (
            <div className="rounded-3xl bg-white p-8 text-center text-slate-600 shadow-sm">
              No submissions found yet. Submit an assignment from the assignments list.
            </div>
          ) : (
            <div className="grid gap-4">
              {data.map((submission: any) => (
                <div key={submission.id} className="rounded-3xl bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-semibold">{submission.assignment_id}</h2>
                      <p className="mt-2 text-slate-600">{submission.submission_text}</p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">
                      {submission.graded ? 'Graded' : 'Pending'}
                    </span>
                  </div>
                  <div className="mt-4 grid gap-2 text-sm text-slate-500 sm:grid-cols-2">
                    <div>Submitted: {new Date(submission.submitted_at).toLocaleString()}</div>
                    <div>File URL: {submission.file_url || 'None'}</div>
                    <div>Grade: {submission.grade ?? 'N/A'}</div>
                    <div>Feedback: {submission.feedback || 'No feedback yet'}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export default MySubmissions
