import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '../api'

function QuizResults() {
  const [activeResult, setActiveResult] = useState<any>(null)
  const { data, isLoading, error } = useQuery({
    queryKey: ['quizResults'],
    queryFn: async () => {
      const response = await api.get('/api/quiz-submissions/my')
      return response.data
    }
  })

  return (
    <section className="space-y-6">
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold">Quiz Results</h1>
        <p className="mt-2 text-slate-600">Review your completed quizzes and scores.</p>
      </div>

      {isLoading && (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
          Loading quiz results...
        </div>
      )}

      {error && (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
          Unable to load quiz results.
        </div>
      )}

      {!isLoading && !error && data && (
        <div className="space-y-4">
          {data.length === 0 ? (
            <div className="rounded-3xl bg-white p-8 text-center text-slate-600 shadow-sm">
              You haven't completed any quizzes yet. Start one from the Quizzes page.
            </div>
          ) : (
            <div className="grid gap-4">
              {data.map((submission: any) => (
                <article key={submission.id} className="rounded-3xl bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-semibold">{submission.quiz_title}</h2>
                      <p className="mt-2 text-slate-600">Submitted on {new Date(submission.submitted_at).toLocaleString()}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2 text-right">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">
                        {submission.score.toFixed(1)}%
                      </span>
                      <span className="text-sm text-slate-500">
                        Correct: {submission.correct_count} • Wrong: {submission.incorrect_count}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => setActiveResult(submission)}
                      className="rounded-2xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700"
                    >
                      View details
                    </button>
                    <p className="text-sm text-slate-500">Answers: {submission.answers.join(', ')}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {activeResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-2xl font-semibold">{activeResult.quiz_title}</h2>
                <p className="mt-1 text-slate-600">Submitted on {new Date(activeResult.submitted_at).toLocaleString()}</p>
                <p className="mt-2 text-sm text-slate-500">
                  Score: {activeResult.score.toFixed(1)}% · Correct: {activeResult.correct_count} · Wrong: {activeResult.incorrect_count}
                </p>
              </div>
              <button
                onClick={() => setActiveResult(null)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100"
              >
                ×
              </button>
            </div>

            <div className="mt-6 space-y-3">
              {activeResult.questions.map((question: any, index: number) => (
                <div key={index} className="rounded-3xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
                  <div className="flex items-center justify-between gap-4">
                    <p className="font-semibold text-slate-900">Question {index + 1}</p>
                    <span
                      className={
                        question.is_correct
                          ? 'rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-700'
                          : 'rounded-full bg-rose-100 px-3 py-1 text-sm font-semibold text-rose-700'
                      }
                    >
                      {question.is_correct ? 'Correct' : 'Incorrect'}
                    </span>
                  </div>
                  <p className="mt-3 text-slate-700">{question.prompt}</p>

                  <div className="mt-4 space-y-2">
                    {question.choices.map((choice: string, choiceIndex: number) => {
                      const isSelected = question.selected_choice === choiceIndex
                      const isCorrectChoice = question.correct_choice === choiceIndex
                      return (
                        <div
                          key={choiceIndex}
                          className={
                            'rounded-2xl border p-3 text-sm ' +
                            (isCorrectChoice
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                              : isSelected
                              ? 'border-rose-200 bg-rose-50 text-rose-900'
                              : 'border-slate-200 bg-slate-50 text-slate-700')
                          }
                        >
                          <div className="flex items-center justify-between gap-3">
                            <span>{choice}</span>
                            <div className="flex gap-2">
                              {isSelected && (
                                <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-700">
                                  Selected
                                </span>
                              )}
                              {isCorrectChoice && (
                                <span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                                  Correct
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default QuizResults
