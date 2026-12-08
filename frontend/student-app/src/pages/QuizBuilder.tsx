import axios from 'axios'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import api from '../api'
import { useAuth } from '../auth'

function getQuizErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as any
    if (data?.detail) {
      if (Array.isArray(data.detail)) {
        return data.detail.map((item: any) => item?.msg || JSON.stringify(item)).join(' ')
      }
      return String(data.detail)
    }
    return error.message
  }
  if (error instanceof Error) {
    return error.message
  }
  return 'Unable to create quiz. Please try again.'
}

function QuizBuilder() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [title, setTitle] = useState('')
  const [courseId, setCourseId] = useState('')
  const [description, setDescription] = useState('')
  const [questions, setQuestions] = useState([
    { prompt: '', choices: ['', ''], correctChoice: 0 }
  ])
  const [errorMessage, setErrorMessage] = useState('')

  const mutation = useMutation({
    mutationFn: async () => {
      const response = await api.post('/api/quizzes', {
        title,
        course_id: courseId,
        description,
        questions: questions.map((question) => ({
          prompt: question.prompt,
          choices: question.choices,
          correct_choice: question.correctChoice
        }))
      })
      return response.data
    },
    onSuccess: () => {
      navigate('/quizzes')
    },
    onError: (error) => {
      setErrorMessage(getQuizErrorMessage(error))
    }
  })

  const updateQuestion = (index: number, field: string, value: any) => {
    setQuestions((current) =>
      current.map((question, questionIndex) =>
        questionIndex === index ? { ...question, [field]: value } : question
      )
    )
  }

  const updateChoice = (questionIndex: number, choiceIndex: number, value: string) => {
    setQuestions((current) =>
      current.map((question, idx) => {
        if (idx !== questionIndex) return question
        return {
          ...question,
          choices: question.choices.map((choice, i) => (i === choiceIndex ? value : choice))
        }
      })
    )
  }

  const addQuestion = () => {
    setQuestions((current) => [...current, { prompt: '', choices: ['', ''], correctChoice: 0 }])
  }

  const removeQuestion = (index: number) => {
    setQuestions((current) => current.filter((_, i) => i !== index))
  }

  const addChoice = (questionIndex: number) => {
    setQuestions((current) =>
      current.map((question, idx) =>
        idx !== questionIndex
          ? question
          : { ...question, choices: [...question.choices, ''] }
      )
    )
  }

  if (!user?.roles.includes('instructor') && !user?.roles.includes('admin')) {
    return (
      <section className="space-y-6 rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold">Create New Quiz</h1>
        <p className="mt-2 text-slate-600">Only instructors and admins can create quizzes.</p>
      </section>
    )
  }

  return (
    <section className="space-y-6">
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold">Create New Quiz</h1>
        <p className="mt-2 text-slate-600">Build a quiz for students and assign correct answers.</p>
      </div>

      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <div className="grid gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700">Quiz Title</label>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Course ID</label>
            <input
              value={courseId}
              onChange={(event) => setCourseId(event.target.value)}
              className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
              placeholder="e.g. react-frontend"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Description</label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
              required
            />
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {questions.map((question, index) => (
          <div key={index} className="rounded-3xl bg-white p-8 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold">Question {index + 1}</h2>
              {questions.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeQuestion(index)}
                  className="rounded-2xl border border-red-200 px-4 py-2 text-sm text-red-700 transition hover:bg-red-50"
                >
                  Remove
                </button>
              )}
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Prompt</label>
                <input
                  value={question.prompt}
                  onChange={(event) => updateQuestion(index, 'prompt', event.target.value)}
                  className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-4">
                {question.choices.map((choice, choiceIndex) => (
                  <div key={choiceIndex} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                    <label className="block text-sm font-medium text-slate-700">Choice {choiceIndex + 1}</label>
                    <input
                      value={choice}
                      onChange={(event) => updateChoice(index, choiceIndex, event.target.value)}
                      className="mt-2 w-full rounded-3xl border border-slate-300 bg-white p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                      required
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Correct Choice</label>
                <select
                  value={question.correctChoice}
                  onChange={(event) => updateQuestion(index, 'correctChoice', Number(event.target.value))}
                  className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                >
                  {question.choices.map((choice, choiceIndex) => (
                    <option key={choiceIndex} value={choiceIndex}>
                      Choice {choiceIndex + 1}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => addChoice(index)}
                className="rounded-3xl bg-slate-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-900"
              >
                Add Choice
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-4">
        <button
          type="button"
          onClick={addQuestion}
          className="rounded-3xl bg-slate-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Add Question
        </button>
        <button
          type="button"
          onClick={() => mutation.mutate()}
          disabled={mutation.isPending}
          className="rounded-3xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {mutation.isPending ? 'Saving...' : 'Save Quiz'}
        </button>
      </div>

      {errorMessage && (
        <p className="text-sm text-red-600">{errorMessage}</p>
      )}
    </section>
  )
}

export default QuizBuilder
