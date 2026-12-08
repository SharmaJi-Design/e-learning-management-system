import { useMemo, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../api'
import { useAuth } from '../auth'

interface Assignment {
  id: string
  course_id: string
  title: string
  description: string
  due_date: string
  points: number
}

function AssignmentAdmin() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null)
  const [courseId, setCourseId] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [points, setPoints] = useState('100')
  const [message, setMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const { data, isLoading, error } = useQuery<Assignment[]>({
    queryKey: ['assignments'],
    queryFn: async () => {
      const response = await api.get('/api/assignments')
      return response.data
    }
  })

  const createMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post('/api/assignments', {
        course_id: courseId,
        title,
        description,
        due_date: dueDate ? new Date(dueDate).toISOString() : undefined,
        points: Number(points)
      })
      return response.data
    },
    onSuccess: () => {
      setCourseId('')
      setTitle('')
      setDescription('')
      setDueDate('')
      setPoints('100')
      setMessage('Assignment created successfully!')
      setErrorMessage(null)
      queryClient.invalidateQueries({ queryKey: ['assignments'] })
    },
    onError: (error: unknown) => {
      setMessage(null)
      setErrorMessage(error instanceof Error ? error.message : 'Unable to create assignment.')
    }
  })

  const updateMutation = useMutation({
    mutationFn: async () => {
      if (!selectedAssignment) {
        throw new Error('No assignment selected for update')
      }

      const response = await api.patch(`/api/assignments/${selectedAssignment.id}`, {
        course_id: courseId,
        title,
        description,
        due_date: dueDate ? new Date(dueDate).toISOString() : undefined,
        points: Number(points)
      })
      return response.data
    },
    onSuccess: () => {
      setSelectedAssignment(null)
      setCourseId('')
      setTitle('')
      setDescription('')
      setDueDate('')
      setPoints('100')
      setMessage('Assignment updated successfully!')
      setErrorMessage(null)
      queryClient.invalidateQueries({ queryKey: ['assignments'] })
    },
    onError: (error: unknown) => {
      setMessage(null)
      setErrorMessage(error instanceof Error ? error.message : 'Unable to update assignment.')
    }
  })

  const deleteMutation = useMutation({
    mutationFn: async (assignmentId: string) => {
      const response = await api.delete(`/api/assignments/${assignmentId}`)
      return response.data
    },
    onSuccess: () => {
      setSelectedAssignment(null)
      setMessage('Assignment deleted successfully!')
      setErrorMessage(null)
      queryClient.invalidateQueries({ queryKey: ['assignments'] })
    },
    onError: (error: unknown) => {
      setMessage(null)
      setErrorMessage(error instanceof Error ? error.message : 'Unable to delete assignment.')
    }
  })

  const isInstructor = user?.roles.includes('instructor') || user?.roles.includes('admin')

  const isEditing = useMemo(() => Boolean(selectedAssignment), [selectedAssignment])

  function getErrorMessage(error: unknown) {
    if (!error) return 'Unable to load assignments.'
    if (typeof error === 'string') return error
    if (error instanceof Error) return error.message
    if (typeof error === 'object' && error !== null) {
      const anyError = error as any
      if (anyError.response?.data?.detail) return String(anyError.response.data.detail)
      if (anyError.message) return String(anyError.message)
    }
    return 'Unable to load assignments.'
  }

  function selectAssignment(assignment: Assignment) {
    setSelectedAssignment(assignment)
    setCourseId(assignment.course_id)
    setTitle(assignment.title)
    setDescription(assignment.description)
    setDueDate(assignment.due_date.split('T')[0])
    setPoints(String(assignment.points))
    setMessage(null)
    setErrorMessage(null)
  }

  function clearForm() {
    setSelectedAssignment(null)
    setCourseId('')
    setTitle('')
    setDescription('')
    setDueDate('')
    setPoints('100')
    setMessage(null)
    setErrorMessage(null)
  }

  return (
    <section className="space-y-6">
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold">Assignment Administration</h1>
        <p className="mt-2 text-slate-600">Create and manage assignments for your courses.</p>
      </div>

      {!isInstructor ? (
        <div className="rounded-3xl border border-yellow-200 bg-yellow-50 p-8 text-center text-yellow-900">
          You need instructor or admin access to create assignments.
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-semibold">Create Assignment</h2>
            <form
              onSubmit={(event) => {
                event.preventDefault()
                if (isEditing) {
                  updateMutation.mutate()
                } else {
                  createMutation.mutate()
                }
              }}
              className="mt-6 space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-slate-700">Course ID</label>
                <input
                  value={courseId}
                  onChange={(event) => setCourseId(event.target.value)}
                  placeholder="e.g. full-stack-web"
                  className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Title</label>
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Assignment title"
                  className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Description</label>
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={4}
                  placeholder="Describe the assignment requirements"
                  className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  required
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Due Date</label>
                  <input
                    value={dueDate}
                    onChange={(event) => setDueDate(event.target.value)}
                    type="date"
                    className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Points</label>
                  <input
                    value={points}
                    onChange={(event) => setPoints(event.target.value)}
                    type="number"
                    min="0"
                    className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                    required
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  disabled={createMutation.isPending || updateMutation.isPending}
                  type="submit"
                  className="rounded-3xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isEditing
                    ? updateMutation.isPending
                      ? 'Updating...'
                      : 'Update Assignment'
                    : createMutation.isPending
                    ? 'Creating...'
                    : 'Create Assignment'}
                </button>
                <button
                  type="button"
                  onClick={clearForm}
                  className="rounded-3xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Reset
                </button>
                {isEditing && selectedAssignment && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!selectedAssignment) return
                      if (window.confirm('Delete this assignment?')) {
                        deleteMutation.mutate(selectedAssignment.id)
                      }
                    }}
                    className="rounded-3xl border border-red-300 bg-red-50 px-5 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                  >
                    {deleteMutation.isPending ? 'Deleting...' : 'Delete Assignment'}
                  </button>
                )}
              </div>
              {(createMutation.isError || updateMutation.isError || deleteMutation.isError) && (
                <p className="text-sm text-red-600">
                  {errorMessage || 'Unable to save assignment. Please try again.'}
                </p>
              )}
            </form>
          </div>

          <div className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-semibold">Assignment Preview</h2>
            <p className="mt-2 text-slate-600">View existing assignments and make sure your new assignment uses a valid course ID.</p>
            {isLoading && (
              <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-6 text-slate-600">Loading assignments...</div>
            )}
            {error && (
              <div className="mt-6 rounded-3xl border border-red-200 bg-red-50 p-6 text-red-700">
                <p>Unable to load assignments.</p>
                <p className="mt-2 text-sm text-red-700">{getErrorMessage(error)}</p>
              </div>
            )}
            {!isLoading && !error && data && (
              <div className="mt-6 space-y-4">
                {data.map((assignment) => (
                  <div key={assignment.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-semibold">{assignment.title}</h3>
                        <p className="mt-2 text-sm text-slate-600">{assignment.description}</p>
                        <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-500">
                          <span>Course: {assignment.course_id}</span>
                          <span>Due: {new Date(assignment.due_date).toLocaleDateString()}</span>
                          <span>Points: {assignment.points}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => selectAssignment(assignment)}
                        className="rounded-3xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

export default AssignmentAdmin
