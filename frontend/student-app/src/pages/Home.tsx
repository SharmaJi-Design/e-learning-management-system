import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'
import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '../api'

interface Course {
  id?: string
  title: string
  description?: string
  duration?: string
  price?: number
  level: string
}

function Home() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState({ total_courses: 24, active_students: 156, learning_hours: 320, certificates_issued: 12 })

  // Fetch courses for trending section
  const { data: courses = [] } = useQuery<Course[]>({
    queryKey: ['courses'],
    queryFn: async () => {
      const response = await api.get('/api/courses')
      return response.data || []
    },
    staleTime: 30000
  })

  // Fetch lessons for continue learning
  const { data: lessons = [] } = useQuery<any[]>({
    queryKey: ['lessons'],
    queryFn: async () => {
      const response = await api.get('/api/content/lessons')
      return response.data || []
    },
    staleTime: 30000
  })

  useEffect(() => {
    let es: EventSource | null = null
    let mounted = true

    if (typeof EventSource !== 'undefined') {
      try {
        es = new EventSource('/api/analytics/stream')
        es.onmessage = (e) => {
          try {
            const data = JSON.parse(e.data)
            if (mounted) setStats((prev) => ({ ...prev, ...data }))
          } catch (_) {}
        }
        es.onerror = () => {
          es?.close()
          es = null
        }
      } catch (e) {
        console.debug('EventSource failed, falling back to polling', e)
      }
    }

    if (!es) {
      async function fetchStats() {
        try {
          const res = await fetch('/api/analytics/stats')
          if (!res.ok) return
          const data = await res.json()
          if (mounted) setStats((prev) => ({ ...prev, ...data }))
        } catch (e) {
          console.debug('Failed to fetch stats', e)
        }
      }
      fetchStats()
      const id = setInterval(fetchStats, 5000)
      return () => {
        mounted = false
        clearInterval(id)
        if (es) es.close()
      }
    }

    return () => {
      mounted = false
      if (es) es.close()
    }
  }, [])

  const academicCourses = courses.filter((course: Course) => course.level.startsWith('Class')).slice(0, 4)
  const bachelorCourses = courses.filter((course: Course) => course.level.startsWith('Bachelor')).slice(0, 6)

  const trendingCourses = courses.slice(0, 4).map((course: Course) => ({
    title: course.title,
    rating: 4.5 + Math.random() * 0.5,
    students: Math.floor(1000 + Math.random() * 2000)
  }))

  const continueLesson = lessons[0] || {
    title: 'JavaScript for Beginners',
    progress: 50,
    course: 'Web Fundamentals',
    completed: 3,
    total: 6
  }

  const levelGroups = courses.reduce<Record<string, Course[]>>((acc, course) => {
    const key = course.level || 'Other'
    if (!acc[key]) acc[key] = []
    acc[key].push(course)
    return acc
  }, {})

  const levelOrder = [
    'Class 11',
    'Class 12',
    'Bachelor (BBA)',
    'Bachelor (BHM)',
    'Bachelor (BBA Travel & Tourism)'
  ]

  const levelCourseCards = levelOrder
    .filter((level) => levelGroups[level]?.length)
    .map((level) => ({
      level,
      courses: levelGroups[level],
      count: levelGroups[level].length,
      sample: levelGroups[level][0]?.title || ''
    }))

  

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      {/* Hero Banner with SVG Illustration */}
      <div className="mb-8 rounded-3xl bg-gradient-to-r from-purple-900 via-purple-800 to-blue-900 p-8 text-white shadow-xl overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h1 className="text-4xl font-bold">Master <span className="text-amber-400">Skills.</span></h1>
            <h2 className="text-4xl font-bold">Shape Your <span className="text-amber-400">Future.</span></h2>
            <p className="mt-4 text-gray-200 max-w-md">Access top courses, live classes, and resources designed to help you succeed—Class 11/12 Science & Management, BCSIT ,BBA, BHM, and Travel & Tourism programs.</p>
            <button 
              onClick={() => navigate('/courses')}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-amber-500 px-6 py-3 font-semibold hover:bg-amber-600 transition"
            >
              Explore Courses <span>↗</span>
            </button>
          </div>
          
          {/* SVG Hero Illustration */}
          <div className="hidden lg:flex lg:w-1/3 items-center justify-center">
            <svg viewBox="0 0 300 300" className="w-64 h-64" xmlns="http://www.w3.org/2000/svg">
              {/* Background circle */}
              <circle cx="150" cy="150" r="140" fill="rgba(255,255,255,0.1)" />
              
              {/* Person silhouette */}
              <ellipse cx="150" cy="100" rx="25" ry="30" fill="rgba(255,193,7,0.8)" />
              <path d="M 150 130 L 130 180 L 140 200 L 150 190 L 160 200 L 170 180 L 150 130" fill="rgba(255,193,7,0.7)" />
              
              {/* Laptop */}
              <rect x="80" y="140" width="90" height="60" rx="5" fill="rgba(100,200,255,0.6)" />
              <rect x="75" y="200" width="100" height="8" rx="2" fill="rgba(100,200,255,0.5)" />
              
              {/* Chart bars */}
              <rect x="200" y="160" width="12" height="40" fill="rgba(76,175,80,0.6)" />
              <rect x="220" y="140" width="12" height="60" fill="rgba(76,175,80,0.6)" />
              <rect x="240" y="150" width="12" height="50" fill="rgba(76,175,80,0.6)" />
              
              {/* Books/courses */}
              <rect x="60" y="170" width="15" height="35" fill="rgba(156,39,176,0.5)" rx="2" />
              <rect x="62" y="175" width="11" height="2" fill="rgba(255,193,7,0.7)" />
              <rect x="62" y="180" width="11" height="2" fill="rgba(255,193,7,0.7)" />
            </svg>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="mb-8 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white p-6 shadow-md hover:shadow-lg transition">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Courses</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-2">{stats.total_courses}</h3>
              <p className="text-gray-500 text-xs mt-2">Across all categories</p>
            </div>
            <div className="text-2xl">📚</div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-md hover:shadow-lg transition">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-600 text-sm">Active Students</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-2">{stats.active_students}</h3>
              <p className="text-gray-500 text-xs mt-2">Learning this month</p>
            </div>
            <div className="text-2xl">👥</div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-md hover:shadow-lg transition">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-600 text-sm">Learning Hours</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-2">{stats.learning_hours}</h3>
              <p className="text-gray-500 text-xs mt-2">Hours this month</p>
            </div>
            <div className="text-2xl">⏱️</div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-md hover:shadow-lg transition">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-600 text-sm">Certificates Earned</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-2">{stats.certificates_issued}</h3>
              <p className="text-gray-500 text-xs mt-2">Earned so far</p>
            </div>
            <div className="text-2xl">🏆</div>
          </div>
        </div>
      </div>

      {/* Course Level Paths */}
      <div className="mb-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Choose Your Level</h3>
            <p className="mt-2 text-sm text-gray-500 max-w-2xl">Class 11 and 12 programs plus Bachelor-level pathways for BCSIT, BBA, BHM, and Travel & Tourism.</p>
          </div>
          <Link to="/courses" className="inline-flex items-center gap-2 text-purple-600 text-sm font-semibold hover:text-purple-800">
            Explore all levels
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {levelCourseCards.length > 0 ? levelCourseCards.map((group) => (
            <button
              key={group.level}
              type="button"
              onClick={() => {
                const match = courses.find((c: Course) => c.level === group.level)
                if (match?.id) navigate(`/courses/${match.id}`)
              }}
              className="group rounded-[32px] border border-slate-200 bg-white p-6 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-violet-700">{group.level}</span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{group.count} courses</span>
              </div>
              <h4 className="mt-6 text-lg font-semibold text-slate-900 group-hover:text-purple-700">{group.sample}</h4>
              <p className="mt-3 text-sm text-slate-500">Explore a structured learning path designed for {group.level} students, with live classes, assessments, and real-world projects.</p>
              <div className="mt-6 flex flex-wrap gap-2">
                <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-700">Video lessons</span>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">Live support</span>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">Exam prep</span>
              </div>
            </button>
          )) : (
            <div className="rounded-[32px] border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
              Course levels will show here once the catalog is loaded.
            </div>
          )}
        </div>
      </div>

      {/* Continue Learning & Learning Programs */}
      <div className="mb-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900">Continue Learning</h3>
            <Link to="/courses" className="text-purple-600 text-sm font-semibold hover:underline">View All</Link>
          </div>
          <div className="rounded-2xl bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white shadow-lg">
            <h4 className="text-xl font-semibold">{continueLesson.title}</h4>
            <p className="text-blue-100 text-sm mt-2">{continueLesson.course} • {continueLesson.completed} of {continueLesson.total} Completed</p>
            <div className="mt-4 bg-blue-400 rounded-full h-2">
              <div className="bg-white rounded-full h-2 transition-all" style={{ width: `${continueLesson.progress}%` }}></div>
            </div>
            <button 
              onClick={() => navigate(`/lessons/${lessons[0]?.id || '1'}`)}
              className="mt-4 rounded-lg bg-white text-purple-600 px-4 py-2 font-semibold hover:bg-gray-100 transition"
            >
              Continue
            </button>
          </div>
        </div>

        
        <div className="rounded-2xl bg-white p-6 shadow-md">
          <h3 className="text-lg font-bold text-gray-900 mb-4">My Learning Path</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center text-white text-xs font-bold">✓</div>
              <div>
                <p className="font-semibold text-gray-900 text-sm">HTML Fundamentals</p>
                <p className="text-gray-500 text-xs">Completed</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-yellow-500 flex items-center justify-center text-white text-xs font-bold">◐</div>
              <div>
                <p className="font-semibold text-gray-900 text-sm">CSS Styling Basics</p>
                <p className="text-gray-500 text-xs">In Progress</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-gray-300 flex items-center justify-center text-gray-600 text-xs font-bold">◯</div>
              <div>
                <p className="font-semibold text-gray-900 text-sm">JavaScript Essentials</p>
                <p className="text-gray-500 text-xs">Upcoming</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Live Classes & Recent Achievements */}
      <div className="mb-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900">Upcoming Live Classes</h3>
            <Link to="/live-classes" className="text-purple-600 text-sm font-semibold hover:underline">View Calendar</Link>
          </div>
          <div className="space-y-3">
            <div className="rounded-2xl border-2 border-red-200 bg-red-50 p-4 hover:shadow-md transition cursor-pointer" onClick={() => navigate('/live-classes')}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-gray-900">Web Development Fundamentals</p>
                  <p className="text-gray-600 text-sm mt-1">with Sarah Cho</p>
                  <p className="text-gray-500 text-xs mt-2">24 Jun, 3:00 PM - 4:00 PM</p>
                </div>
                <button className="rounded-lg bg-red-500 text-white px-3 py-2 text-xs font-semibold hover:bg-red-600">Join Class</button>
              </div>
            </div>
            <div className="rounded-2xl border-2 border-blue-200 bg-blue-50 p-4 hover:shadow-md transition cursor-pointer" onClick={() => navigate('/live-classes')}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-gray-900">UI/UX Design Principles</p>
                  <p className="text-gray-600 text-sm mt-1">with Jane Smith</p>
                  <p className="text-gray-500 text-xs mt-2">26 Jun, 2:30 PM - 3:30 PM</p>
                </div>
                <button className="rounded-lg bg-blue-500 text-white px-3 py-2 text-xs font-semibold hover:bg-blue-600">Join Class</button>
              </div>
            </div>
            <div className="rounded-2xl border-2 border-yellow-200 bg-yellow-50 p-4 hover:shadow-md transition cursor-pointer" onClick={() => navigate('/live-classes')}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-gray-900">JavaScript Advanced Concepts</p>
                  <p className="text-gray-600 text-sm mt-1">with Mike Johnson</p>
                  <p className="text-gray-500 text-xs mt-2">28 Jun, 11:00 AM - 1:00 PM</p>
                </div>
                <button className="rounded-lg bg-yellow-500 text-white px-3 py-2 text-xs font-semibold hover:bg-yellow-600">Join Class</button>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900">Recent Achievements</h3>
            <Link to="/certificates" className="text-purple-600 text-sm font-semibold hover:underline">View All</Link>
          </div>
          <div className="space-y-3">
            <div className="rounded-2xl bg-white p-4 shadow-md flex items-center gap-4 hover:shadow-lg transition cursor-pointer" onClick={() => navigate('/certificates')}>
              <div className="text-3xl">🎓</div>
              <div>
                <p className="font-semibold text-gray-900 text-sm">Quiz Master</p>
                <p className="text-gray-500 text-xs">Scored 100% in quiz</p>
                <p className="text-gray-400 text-xs mt-1">2 days ago</p>
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-md flex items-center gap-4 hover:shadow-lg transition cursor-pointer" onClick={() => navigate('/certificates')}>
              <div className="text-3xl">🏅</div>
              <div>
                <p className="font-semibold text-gray-900 text-sm">Course Completer</p>
                <p className="text-gray-500 text-xs">Completed React Basics</p>
                <p className="text-gray-400 text-xs mt-1">1 week ago</p>
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-md flex items-center gap-4 hover:shadow-lg transition cursor-pointer" onClick={() => navigate('/certificates')}>
              <div className="text-3xl">🌟</div>
              <div>
                <p className="font-semibold text-gray-900 text-sm">Top Performer</p>
                <p className="text-gray-500 text-xs">Top 10 in JavaScript Quiz</p>
                <p className="text-gray-400 text-xs mt-1">1 week ago</p>
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-md flex items-center gap-4 hover:shadow-lg transition cursor-pointer" onClick={() => navigate('/certificates')}>
              <div className="text-3xl">🔥</div>
              <div>
                <p className="font-semibold text-gray-900 text-sm">Consistent Learner</p>
                <p className="text-gray-500 text-xs">7 days learning streak</p>
                <p className="text-gray-400 text-xs mt-1">3 days ago</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Trending Courses */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-gray-900">Trending Courses</h3>
          <Link to="/courses" className="text-purple-600 text-sm font-semibold hover:underline">View All</Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {trendingCourses.map((course: { title: string; rating: number; students: number }, i: number) => (
            <div 
              key={i} 
              className="rounded-2xl bg-white p-4 shadow-md hover:shadow-lg transition cursor-pointer"
              onClick={() => {
                const match = courses.find((c: Course) => c.title === course.title)
                if (match?.id) navigate(`/courses/${match.id}`)
              }}
            >
              <div className="h-32 bg-gradient-to-br from-purple-400 to-pink-400 rounded-lg mb-4"></div>
              <h4 className="font-semibold text-gray-900 text-sm">{course.title}</h4>
              <div className="flex items-center justify-between mt-3">
                <div className="flex items-center gap-1">
                  <span className="text-yellow-500">★</span>
                  <span className="text-sm font-semibold text-gray-900">{course.rating.toFixed(1)}</span>
                </div>
                <span className="text-gray-500 text-xs">{course.students} students</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Learning Tools & Resources */}
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-4">Learning Tools & Resources</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { title: 'Study Materials', icon: '📄', desc: 'Admin notes, PDFs', link: '/library' },
            { title: 'Video Library', icon: '🎬', desc: 'Watch recorded lessons', link: '/library' },
            { title: 'Practice Quizzes', icon: '✏️', desc: 'Test your knowledge', link: '/quizzes' },
            { title: 'Discussion Forum', icon: '💬', desc: 'Connect with peers', link: '/community' },
            { title: 'Certificates', icon: '📚', desc: 'Browse your achievements', link: '/certificates' }
          ].map((tool, i) => (
            <div 
              key={i} 
              className="rounded-2xl bg-white p-6 shadow-md hover:shadow-lg transition text-center cursor-pointer"
              onClick={() => navigate(tool.link)}
            >
              <div className="text-4xl mb-3">{tool.icon}</div>
              <h4 className="font-semibold text-gray-900 text-sm">{tool.title}</h4>
              <p className="text-gray-500 text-xs mt-2">{tool.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}

export default Home
