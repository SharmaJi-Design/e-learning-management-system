import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import api from '../api'

function InstructorGrading() {
  const [rating, setRating] = useState('')
  const [feedback, setFeedback] = useState('')
  const [selectedSubmission, setSelectedSubmission] = useState<string | null>(null)

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['submissions'],
    queryFn: async () => {
      const response = await api.get('/api/submissions')
      return response.data
    }
  })

  const mutation = useMutation({
    mutationFn: async ({ submissionId, grade, feedback }: { submissionId: string; grade: number; feedback: string }) => {
      const response = await api.post(`/api/submissions/${submissionId}/grade`, {
        grade,
        feedback
      })
      return response.data
    },
    onSuccess: () => {
      setSelectedSubmission(null)
      setRating('')
      setFeedback('')
      refetch()
    }
  })

  function openGrading(submissionId: string) {
    setSelectedSubmission(submissionId)
    setRating('')
    setFeedback('')
  }

  return (
    <section className="space-y-6">
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold">Instructor Grading</h1>
        <p className="mt-2 text-slate-600">Review pending submissions and assign grades with feedback.</p>
      </div>

      {isLoading && (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
          Loading submissions...
        </div>
      )}

      {error && (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
          Unable to load submissions.
        </div>
      )}

      {!isLoading && !error && data && Array.isArray(data) && (
        <div className="space-y-4">
          {data.length === 0 ? (
            <div className="rounded-3xl bg-white p-8 text-center text-slate-600 shadow-sm">
              No submissions are available for grading.
            </div>
          ) : (
            <div className="grid gap-4">
              {data.map((submission: any) => (
                <div key={submission.id} className="rounded-3xl bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-semibold">{submission.assignment_id}</h2>
                      <p className="mt-2 text-slate-600">{submission.submission_text}</p>
                      <div className="mt-3 text-sm text-slate-500">
                        <p>Email: {submission.email}</p>
                        <p>Submitted: {new Date(submission.submitted_at).toLocaleString()}</p>
                        <p>Status: {submission.graded ? 'Graded' : 'Pending'}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => openGrading(submission.id)}
                      className="rounded-2xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700"
                    >
                      Grade
                    </button>
                  </div>

                  {selectedSubmission === submission.id && (
                    <form
                      onSubmit={(event) => {
                        event.preventDefault()
                        if (!rating) return
                        mutation.mutate({ submissionId: submission.id, grade: Number(rating), feedback })
                      }}
                      className="mt-6 space-y-4"
                    >
                      <div>
                        <label className="block text-sm font-medium text-slate-700">Grade</label>
                        <input
                          value={rating}
                          onChange={(event) => setRating(event.target.value)}
                          type="number"
                          min="0"
                          max="100"
                          className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700">Feedback</label>
                        <textarea
                          value={feedback}
                          onChange={(event) => setFeedback(event.target.value)}
                          rows={4}
                          className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                          placeholder="Add feedback for the student"
                        />
                      </div>
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="submit"
                          disabled={mutation.isPending}
                          className="rounded-3xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {mutation.isPending ? 'Grading...' : 'Submit Grade'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedSubmission(null)}
                          className="rounded-3xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                        >
                          Cancel
                        </button>
                      </div>
                      {mutation.isError && (
                        <p className="text-sm text-red-600">Unable to submit grade. Please try again.</p>
                      )}
                    </form>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export default InstructorGrading
