import axios from 'axios'
import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import api from '../api'
import { useAuth } from '../auth'

interface Course {
  id: string
  title: string
  description: string
  duration: string
  price: number
  level: string
}

function getAxiosErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.detail || error.message || fallback
  }

  if (error instanceof Error) {
    return error.message
  }

  return fallback
}

function CourseAdmin() {
  const { user } = useAuth()
  const [message, setMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [editingCourse, setEditingCourse] = useState<Course | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState<Partial<Course>>({
    title: '',
    description: '',
    duration: '',
    price: 0,
    level: 'Beginner'
  })

  const coursesQuery = useQuery<Course[]>({
    queryKey: ['admin-courses'],
    queryFn: async () => {
      const response = await api.get('/api/courses')
      return response.data
    },
    enabled: !!user,
    retry: false
  })

  const coursesLoadErrorMessage = getAxiosErrorMessage(
    coursesQuery.error,
    'Unable to load courses. Please try again.'
  )

  const createMutation = useMutation({
    mutationFn: async (newCourse: Partial<Course>) => {
      const response = await api.post('/api/courses', newCourse)
      return response.data
    },
    onSuccess: () => {
      setMessage('Course created successfully!')
      setErrorMessage(null)
      coursesQuery.refetch()
      setShowForm(false)
      setFormData({ title: '', description: '', duration: '', price: 0, level: 'Beginner' })
    },
    onError: (error: unknown) => {
      setMessage(null)
      setErrorMessage(getAxiosErrorMessage(error, 'Failed to create course'))
    }
  })

  const updateMutation = useMutation({
    mutationFn: async (course: Course) => {
      const response = await api.patch(`/api/courses/${course.id}`, {
        title: course.title,
        description: course.description,
        duration: course.duration,
        price: course.price,
        level: course.level
      })
      return response.data
    },
    onSuccess: () => {
      setMessage('Course updated successfully!')
      setErrorMessage(null)
      coursesQuery.refetch()
      setEditingCourse(null)
    },
    onError: (error: unknown) => {
      setMessage(null)
      setErrorMessage(getAxiosErrorMessage(error, 'Failed to update course'))
    }
  })

  const deleteMutation = useMutation({
    mutationFn: async (courseId: string) => {
      const response = await api.delete(`/api/courses/${courseId}`)
      return response.data
    },
    onSuccess: () => {
      setMessage('Course deleted successfully!')
      setErrorMessage(null)
      coursesQuery.refetch()
    },
    onError: (error: unknown) => {
      setMessage(null)
      setErrorMessage(getAxiosErrorMessage(error, 'Failed to delete course'))
    }
  })

  const handleEditClick = (course: Course) => {
    setEditingCourse(course)
    setFormData(course)
    setShowForm(false)
  }

  const handleSave = () => {
    if (editingCourse) {
      updateMutation.mutate({ ...editingCourse, ...formData } as Course)
    } else {
      createMutation.mutate(formData)
    }
  }

  const handleDelete = (courseId: string) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      deleteMutation.mutate(courseId)
    }
  }

  if (!user?.roles?.includes('admin')) {
    return (
      <section className="space-y-6 rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold">Course Management</h1>
        <p className="text-slate-600">You do not have permission to access this page.</p>
      </section>
    )
  }

  return (
    <section className="space-y-6">
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold">Course Management</h1>
            <p className="mt-2 text-slate-600">Create, edit, and manage all courses in the system.</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowForm(!showForm)
              setEditingCourse(null)
              setFormData({ title: '', description: '', duration: '', price: 0, level: 'Beginner' })
            }}
            className="rounded-3xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-700"
          >
            {showForm ? 'Cancel' : '+ Create Course'}
          </button>
        </div>
      </div>

      {(message || errorMessage) && (
        <div
          className="rounded-3xl p-4 shadow-sm"
          style={{
            backgroundColor: message ? '#ecfdf5' : '#fef2f2',
            borderColor: message ? '#22c55e' : '#f87171',
            borderWidth: 1,
            borderStyle: 'solid'
          }}
        >
          <p className={`text-sm ${message ? 'text-emerald-700' : 'text-red-700'}`}>
            {message || errorMessage}
          </p>
        </div>
      )}

      {(showForm || editingCourse) && (
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-semibold">{editingCourse ? 'Edit Course' : 'Create New Course'}</h2>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">Title</label>
              <input
                type="text"
                value={formData.title || ''}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                placeholder="Course title"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Level</label>
              <select
                value={formData.level || 'Beginner'}
                onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Duration</label>
              <input
                type="text"
                value={formData.duration || ''}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                placeholder="e.g., 10 weeks"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Price</label>
              <input
                type="number"
                value={formData.price || 0}
                onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                placeholder="0.00"
                step="0.01"
              />
            </div>
            <div className="lg:col-span-2">
              <label className="block text-sm font-medium text-slate-700">Description</label>
              <textarea
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={5}
                className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                placeholder="Course description"
              />
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleSave}
              disabled={createMutation.isPending || updateMutation.isPending}
              className="rounded-3xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:opacity-60"
            >
              {createMutation.isPending || updateMutation.isPending ? 'Saving...' : 'Save Course'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false)
                setEditingCourse(null)
              }}
              className="rounded-3xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <h2 className="text-2xl font-semibold">All Courses</h2>
        {coursesQuery.isLoading && <p className="mt-4 text-slate-600">Loading courses...</p>}
        {coursesQuery.isError && (
          <div className="mt-4 rounded-3xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {coursesLoadErrorMessage}
          </div>
        )}
        {coursesQuery.data && coursesQuery.data.length === 0 && (
          <p className="mt-4 text-slate-600">No courses found. Create your first course!</p>
        )}
        {coursesQuery.data && coursesQuery.data.length > 0 && (
          <div className="mt-6 space-y-4">
            {coursesQuery.data.map((course) => (
              <div key={course.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-slate-900">{course.title}</h3>
                    <p className="mt-2 text-slate-600">{course.description}</p>
                    <div className="mt-3 flex flex-wrap gap-4 text-sm">
                      <span className="rounded-full bg-sky-100 px-3 py-1 text-sky-700">
                        {course.level}
                      </span>
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-700">
                        {course.duration}
                      </span>
                      <span className="rounded-full bg-purple-100 px-3 py-1 text-purple-700">
                        ${course.price.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 sm:flex-col">
                    <button
                      type="button"
                      onClick={() => handleEditClick(course)}
                      className="rounded-2xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(course.id)}
                      disabled={deleteMutation.isPending}
                      className="rounded-2xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
                    >
                      {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default CourseAdmin
