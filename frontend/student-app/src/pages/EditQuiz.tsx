import axios from 'axios'
import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import api from '../api'

function EditQuiz() {
  const { quizId } = useParams()
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [courseId, setCourseId] = useState('')
  const [description, setDescription] = useState('')
  const [questions, setQuestions] = useState<any[]>([])
  const [message, setMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const { data, isLoading, error } = useQuery({
    queryKey: ['quiz', quizId],
    queryFn: async () => {
      const resp = await api.get(`/api/quizzes/${quizId}/admin`)
      return resp.data
    },
    enabled: Boolean(quizId)
  })

  useEffect(() => {
    if (data) {
      setTitle(data.title)
      setCourseId(data.course_id)
      setDescription(data.description)
      setQuestions(data.questions.map((q: any) => ({ ...q, correct_choice: q.correct_choice ?? 0 })))
    }
  }, [data])

  const mutation = useMutation({
    mutationFn: async () => {
      const payload: any = { title, course_id: courseId, description }
      payload.questions = questions.map((q) => ({ prompt: q.prompt, choices: q.choices, correct_choice: q.correct_choice }))
      const resp = await api.patch(`/api/quizzes/${quizId}`, payload)
      return resp.data
    },
    onSuccess: () => {
      setMessage('Quiz saved successfully.')
      setErrorMessage(null)
      window.setTimeout(() => navigate('/quizzes/manage'), 1400)
    },
    onError: (error) => {
      let text = 'Unable to save quiz. Please try again.'
      if (axios.isAxiosError(error)) {
        text = error.response?.data?.detail ?? error.message
      } else if (error instanceof Error) {
        text = error.message
      }
      setErrorMessage(String(text))
      setMessage(null)
    }
  })

  function updateQuestion(idx: number, field: string, value: any) {
    setQuestions((cur) => cur.map((q, i) => (i === idx ? { ...q, [field]: value } : q)))
  }

  if (isLoading) return <div>Loading quiz…</div>
  if (error) return <div>Unable to load quiz.</div>

  return (
    <section className="space-y-6">
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold">Edit Quiz</h1>
      </div>
      {(message || errorMessage) && (
        <div className="rounded-3xl p-4 shadow-sm"
          style={{
            backgroundColor: message ? '#ecfdf5' : '#fef2f2',
            borderColor: message ? '#22c55e' : '#f87171',
            borderWidth: 1,
            borderStyle: 'solid'
          }}>
          <p className={`text-sm ${message ? 'text-emerald-700' : 'text-red-700'}`}>
            {message || errorMessage}
          </p>
        </div>
      )}

      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <div className="grid gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700">Quiz Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-2 w-full rounded-3xl border p-4" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Course ID</label>
            <input value={courseId} onChange={(e) => setCourseId(e.target.value)} className="mt-2 w-full rounded-3xl border p-4" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="mt-2 w-full rounded-3xl border p-4" />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {questions.map((q, idx) => (
          <div key={idx} className="rounded-3xl bg-white p-6 shadow-sm">
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700">Prompt</label>
              <input value={q.prompt} onChange={(e) => updateQuestion(idx, 'prompt', e.target.value)} className="mt-2 w-full rounded-3xl border p-3" />
            </div>
            <div className="space-y-2">
              {q.choices.map((choice: string, cIdx: number) => (
                <div key={cIdx} className="flex items-center gap-3">
                  <input value={choice} onChange={(e) => updateQuestion(idx, 'choices', q.choices.map((c: string, i: number) => (i === cIdx ? e.target.value : c)))} className="w-full rounded-3xl border p-2" />
                </div>
              ))}
            </div>
            <div className="mt-3">
              <label className="block text-sm font-medium text-slate-700">Correct Choice</label>
              <select value={q.correct_choice} onChange={(e) => updateQuestion(idx, 'correct_choice', Number(e.target.value))} className="mt-2 w-full rounded-3xl border p-3">
                {q.choices.map((_: any, i: number) => (
                  <option key={i} value={i}>Choice {i + 1}</option>
                ))}
              </select>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-4">
        <button onClick={() => mutation.mutate()} disabled={mutation.isPending} className="rounded-3xl bg-sky-600 px-6 py-3 text-white">{mutation.isPending ? 'Saving…' : 'Save Changes'}</button>
        <button onClick={() => navigate('/quizzes/manage')} className="rounded-3xl border px-6 py-3">Cancel</button>
      </div>
    </section>
  )
}

export default EditQuiz
