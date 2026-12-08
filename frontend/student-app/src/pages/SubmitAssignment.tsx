import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../api'

function SubmitAssignment() {
  const { assignmentId } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [submissionText, setSubmissionText] = useState('')
  const [fileUrl, setFileUrl] = useState('')

  const { data: assignment, isLoading, error } = useQuery({
    queryKey: ['assignment', assignmentId],
    queryFn: async () => {
      const response = await api.get(`/api/assignments/${assignmentId}`)
      return response.data
    },
    enabled: Boolean(assignmentId)
  })

  const mutation = useMutation({
    mutationFn: async () => {
      const response = await api.post('/api/submissions', {
        assignment_id: assignmentId,
        submission_text: submissionText,
        file_url: fileUrl || null
      })
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] })
      navigate('/assignments')
    }
  })

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    mutation.mutate()
  }

  return (
    <section className="space-y-6">
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold">Submit Assignment</h1>
        <p className="mt-2 text-slate-600">Upload your submission for review.</p>
      </div>

      {isLoading && (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
          Loading assignment details...
        </div>
      )}

      {error && (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
          Unable to load assignment details.
        </div>
      )}

      {assignment && (
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-semibold">{assignment.title}</h2>
          <p className="mt-3 text-slate-600">{assignment.description}</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
            <span>Course: {assignment.course_id}</span>
            <span>Due: {new Date(assignment.due_date).toLocaleDateString()}</span>
            <span>{assignment.points} points</span>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700">Submission Notes</label>
              <textarea
                value={submissionText}
                onChange={(event) => setSubmissionText(event.target.value)}
                rows={6}
                className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                placeholder="Describe your approach or paste code snippets..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">File URL (optional)</label>
              <input
                value={fileUrl}
                onChange={(event) => setFileUrl(event.target.value)}
                className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                placeholder="https://example.com/submission-link"
              />
            </div>

            <button
              type="submit"
              disabled={mutation.isPending}
              className="inline-flex rounded-3xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {mutation.isPending ? 'Submitting...' : 'Submit Assignment'}
            </button>
            {mutation.isError && (
              <p className="text-sm text-red-600">Unable to submit assignment. Please try again.</p>
            )}
          </form>
        </div>
      )}
    </section>
  )
}

export default SubmitAssignment
