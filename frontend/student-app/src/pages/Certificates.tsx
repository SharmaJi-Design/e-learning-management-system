import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import api from '../api'

function Certificates() {
  const [courseId, setCourseId] = useState('')

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['certificates'],
    queryFn: async () => {
      const response = await api.get('/api/certificates/my')
      return response.data
    }
  })

  const mutation = useMutation({
    mutationFn: async () => {
      const response = await api.post('/api/certificates', {
        course_id: courseId
      })
      return response.data
    },
    onSuccess: () => {
      setCourseId('')
      refetch()
    }
  })

  async function downloadCertificate(certificate: any) {
    const response = await api.get(`/api/certificates/${certificate.id}/download`, {
      responseType: 'blob'
    })

    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `certificate-${certificate.id}.txt`)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
  }

  return (
    <section className="space-y-6">
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold">Certificates</h1>
        <p className="mt-2 text-slate-600">View your issued certificates and request a new one.</p>
      </div>

      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <div className="grid gap-4 md:grid-cols-[1fr_auto]">
          <div>
            <label className="block text-sm font-medium text-slate-700">Course ID</label>
            <input
              value={courseId}
              onChange={(event) => setCourseId(event.target.value)}
              className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
              placeholder="e.g. react-frontend"
            />
          </div>
          <button
            type="button"
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending || !courseId}
            className="self-end rounded-3xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {mutation.isPending ? 'Requesting...' : 'Request Certificate'}
          </button>
        </div>
        {mutation.isError && (
          <p className="mt-4 text-sm text-red-600">
            {mutation.error instanceof Error
              ? mutation.error.message
              : 'Unable to request certificate. Please try again.'}
          </p>
        )}
      </div>

      {isLoading && (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
          Loading certificates...
        </div>
      )}

      {error && (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
          Unable to load certificates.
        </div>
      )}

      {!isLoading && !error && data && (
        <div className="space-y-4">
          {data.length === 0 ? (
            <div className="rounded-3xl bg-white p-8 text-center text-slate-600 shadow-sm">
              No certificates found yet.
            </div>
          ) : (
            <div className="grid gap-4">
              {data.map((certificate: any) => (
                <article key={certificate.id} className="rounded-3xl bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-semibold">Course: {certificate.course_id}</h2>
                      <p className="mt-2 text-slate-600">Status: {certificate.status}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">
                        {new Date(certificate.issued_at).toLocaleDateString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => downloadCertificate(certificate)}
                        className="rounded-3xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
                      >
                        Download
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export default Certificates
