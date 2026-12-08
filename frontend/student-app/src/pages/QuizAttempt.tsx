import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import api from '../api'

function QuizAttempt() {
  const { quizId } = useParams()
  const navigate = useNavigate()
  const [answers, setAnswers] = useState<Record<number, number>>({})

  const { data: quiz, isLoading, error } = useQuery({
    queryKey: ['quiz', quizId],
    queryFn: async () => {
      const response = await api.get(`/api/quizzes/${quizId}`)
      return response.data
    },
    enabled: Boolean(quizId)
  })

  const mutation = useMutation({
    mutationFn: async () => {
      const answerPayload = {
        answers: Object.entries(answers).map(([question_index, selected_choice]) => ({
          question_index: Number(question_index),
          selected_choice
        }))
      }
      const response = await api.post(`/api/quizzes/${quizId}/submissions`, answerPayload)
      return response.data
    },
    onSuccess: (result) => {
      navigate('/quizzes/results')
      alert(`Quiz submitted successfully! Score: ${result.score.toFixed(1)}%`)
    }
  })

  function handleSelect(questionIndex: number, choiceIndex: number) {
    setAnswers((current) => ({ ...current, [questionIndex]: choiceIndex }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    mutation.mutate()
  }

  return (
    <section className="space-y-6">
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold">Take Quiz</h1>
        <p className="mt-2 text-slate-600">Complete the quiz and submit your answers.</p>
      </div>

      {isLoading && (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
          Loading quiz...
        </div>
      )}

      {error && (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
          Unable to load this quiz.
        </div>
      )}

      {quiz && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-semibold">{quiz.title}</h2>
            <p className="mt-3 text-slate-600">{quiz.description}</p>
            <p className="mt-3 text-sm text-slate-500">Question count: {quiz.questions.length}</p>
          </div>

          <div className="space-y-6">
            {quiz.questions.map((question: any, index: number) => (
              <div key={index} className="rounded-3xl bg-white p-6 shadow-sm">
                <div className="mb-4 text-lg font-semibold text-slate-900">{index + 1}. {question.prompt}</div>
                <div className="grid gap-3">
                  {question.choices.map((choice: string, choiceIndex: number) => (
                    <label key={choiceIndex} className="flex cursor-pointer items-center gap-3 rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 transition hover:border-slate-300">
                      <input
                        type="radio"
                        name={`question-${index}`}
                        checked={answers[index] === choiceIndex}
                        onChange={() => handleSelect(index, choiceIndex)}
                        className="h-4 w-4 text-sky-600"
                      />
                      <span className="text-sm text-slate-700">{choice}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={mutation.isPending}
            className="inline-flex rounded-3xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {mutation.isPending ? 'Submitting...' : 'Submit Quiz'}
          </button>

          {mutation.isError && (
            <p className="text-sm text-red-600">Unable to submit quiz. Please try again.</p>
          )}
        </form>
      )}
    </section>
  )
}

export default QuizAttempt
