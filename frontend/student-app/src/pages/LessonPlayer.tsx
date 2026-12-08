import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import api from '../api'
import ReactMarkdown from 'react-markdown'

function LessonPlayer() {
  const { lessonId } = useParams<{ lessonId: string }>()
  const [activeTab, setActiveTab] = useState<'video' | 'reading'>('video')
  
  const { data, isLoading, error } = useQuery<any>({
    queryKey: ['lesson', lessonId],
    queryFn: async () => {
      const response = await api.get(`/api/content/lessons/${lessonId}`)
      return response.data
    },
    enabled: !!lessonId
  })

  if (isLoading) {
    return <div className="rounded-3xl bg-white p-8 shadow-sm">Loading lesson…</div>
  }

  if (error || !data) {
    return <div className="rounded-3xl bg-red-50 p-8 text-red-700">Unable to load lesson content.</div>
  }

  const hasVideo = data.video_url && (data.content_type === 'video' || data.content_type === 'mixed')
  const hasReading = data.reading_content && (data.content_type === 'reading' || data.content_type === 'mixed')

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 rounded-3xl bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold">{data.title}</h1>
            <p className="mt-2 text-slate-600">{data.description}</p>
          </div>
          <Link
            to="/courses"
            className="rounded-2xl border px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
          >
            Back to courses
          </Link>
        </div>

        {/* Tabs */}
        {(hasVideo || hasReading) && (
          <div className="flex gap-2 border-b border-slate-200">
            {hasVideo && (
              <button
                onClick={() => setActiveTab('video')}
                className={`px-4 py-3 font-semibold text-sm transition ${
                  activeTab === 'video'
                    ? 'border-b-2 border-sky-600 text-sky-600'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                📹 Video Lesson
              </button>
            )}
            {hasReading && (
              <button
                onClick={() => setActiveTab('reading')}
                className={`px-4 py-3 font-semibold text-sm transition ${
                  activeTab === 'reading'
                    ? 'border-b-2 border-sky-600 text-sky-600'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                📚 Reading Material
              </button>
            )}
          </div>
        )}

        {/* Video Section */}
        {hasVideo && activeTab === 'video' && (
          <div className="space-y-4">
            <div className="rounded-3xl border border-slate-200 bg-slate-950 p-4">
              {data.video_url.includes('youtube.com/embed') || data.video_url.includes('youtube') ? (
                <iframe
                  width="100%"
                  height="500"
                  src={data.video_url}
                  title={data.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="rounded-3xl"
                />
              ) : (
                <video
                  controls
                  className="w-full rounded-3xl bg-black"
                  src={data.video_url}
                  poster="https://via.placeholder.com/1200x675?text=Lesson+Video"
                >
                  Your browser does not support the video tag.
                </video>
              )}
            </div>

            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
              <h2 className="text-xl font-semibold">Video Details</h2>
              <div className="mt-3 space-y-2 text-slate-600">
                <p><strong>Duration:</strong> {data.duration}</p>
                <p><strong>Content Type:</strong> {data.content_type}</p>
              </div>
            </div>
          </div>
        )}

        {/* Reading Material Section */}
        {hasReading && activeTab === 'reading' && (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 prose prose-sm max-w-none">
            <div className="text-slate-900">
              <ReactMarkdown
                components={{
                  h1: ({ node, ...props }) => <h1 className="text-2xl font-bold mt-6 mb-3" {...props} />,
                  h2: ({ node, ...props }) => <h2 className="text-xl font-bold mt-5 mb-2" {...props} />,
                  h3: ({ node, ...props }) => <h3 className="text-lg font-semibold mt-4 mb-2" {...props} />,
                  p: ({ node, ...props }) => <p className="my-3 leading-relaxed" {...props} />,
                  ul: ({ node, ...props }) => <ul className="list-disc list-inside my-3 space-y-1" {...props} />,
                  ol: ({ node, ...props }) => <ol className="list-decimal list-inside my-3 space-y-1" {...props} />,
                  li: ({ node, ...props }) => <li className="ml-4" {...props} />,
                  code: ({ node, inline, ...props }: any) => 
                    inline ? (
                      <code className="bg-slate-100 px-2 py-1 rounded text-sm font-mono" {...props} />
                    ) : (
                      <code className="block bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto my-3 font-mono text-sm" {...props} />
                    ),
                  pre: ({ node, ...props }) => <pre className="my-0" {...props} />,
                  blockquote: ({ node, ...props }) => <blockquote className="border-l-4 border-sky-600 pl-4 my-3 italic text-slate-600" {...props} />,
                  a: ({ node, ...props }) => <a className="text-sky-600 hover:underline" {...props} />,
                }}
              >
                {data.reading_content}
              </ReactMarkdown>
            </div>
          </div>
        )}

        {/* Single content type display */}
        {!hasVideo && !hasReading && (
          <div className="rounded-3xl border border-dashed border-slate-300 p-8 text-slate-600">
            No content available for this lesson.
          </div>
        )}
      </div>
    </section>
  )
}

export default LessonPlayer
