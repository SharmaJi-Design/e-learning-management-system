import { motion } from 'framer-motion'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import { useState } from 'react'
import Home from './pages/Home'
import Courses from './pages/Courses'
import CourseDetail from './pages/CourseDetail'
import LessonPlayer from './pages/LessonPlayer'
import Assignments from './pages/Assignments'
import SubmitAssignment from './pages/SubmitAssignment'
import MySubmissions from './pages/MySubmissions'
import InstructorGrading from './pages/InstructorGrading'
import QuizList from './pages/QuizList'
import QuizAttempt from './pages/QuizAttempt'
import QuizResults from './pages/QuizResults'
import QuizBuilder from './pages/QuizBuilder'
import QuizManager from './pages/QuizManager'
import EditQuiz from './pages/EditQuiz'
import Certificates from './pages/Certificates'
import Profile from './pages/Profile'
import CourseAdmin from './pages/CourseAdmin'
import AssignmentAdmin from './pages/AssignmentAdmin'
import Login from './pages/Login'
import Register from './pages/Register'
import { useAuth } from './auth'
import RequireAuth from './components/RequireAuth'

function App() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const closeMenu = () => setMobileMenuOpen(false)

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b bg-white/90 shadow-sm sticky top-0 z-50">
        <nav className="mx-auto max-w-6xl px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
          <Link to="/" className="text-lg sm:text-xl font-semibold flex-shrink-0">
            LMS Student
          </Link>
          
          {/* Mobile Menu Button */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-slate-100 focus:outline-none"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-2 lg:gap-4 flex-wrap justify-end">
            <Link to="/" className="text-sm lg:text-base text-slate-700 hover:text-slate-900">Home</Link>
            <Link to="/courses" className="text-sm lg:text-base text-slate-700 hover:text-slate-900">Courses</Link>
            <Link to="/quizzes" className="text-sm lg:text-base text-slate-700 hover:text-slate-900">Quizzes</Link>
            <Link to="/quizzes/results" className="text-sm lg:text-base text-slate-700 hover:text-slate-900">Results</Link>
            <Link to="/certificates" className="text-sm lg:text-base text-slate-700 hover:text-slate-900">Certs</Link>
            {user?.roles.includes('instructor') || user?.roles.includes('admin') ? (
              <>
                <Link to="/quizzes/create" className="text-sm lg:text-base text-slate-700 hover:text-slate-900">Create</Link>
                <Link to="/quizzes/manage" className="text-sm lg:text-base text-slate-700 hover:text-slate-900">Manage</Link>
              </>
            ) : null}
            {user?.roles.includes('admin') ? (
              <>
                <Link to="/admin/courses" className="text-sm lg:text-base text-slate-700 hover:text-slate-900">Admin</Link>
              </>
            ) : null}
            <Link to="/assignments" className="text-sm lg:text-base text-slate-700 hover:text-slate-900">Tasks</Link>
            <Link to="/submissions/my" className="text-sm lg:text-base text-slate-700 hover:text-slate-900">Submit</Link>
            {user?.roles.includes('instructor') || user?.roles.includes('admin') ? (
              <Link to="/grading" className="text-sm lg:text-base text-slate-700 hover:text-slate-900">Grade</Link>
            ) : null}
            {user ? (
              <>
                <Link to="/profile" className="rounded-2xl border px-2 py-1 text-xs lg:text-sm text-slate-700 transition hover:bg-slate-100 flex items-center gap-2">
                  <img src={user.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullName)}&background=0D8ABC&color=ffffff&size=32`} alt="avatar" className="h-5 w-5 lg:h-6 lg:w-6 rounded-full object-cover" />
                  <span className="hidden sm:inline">Profile</span>
                </Link>
                <button onClick={logout} className="rounded-2xl border px-3 py-1 text-xs lg:text-sm text-slate-700 transition hover:bg-slate-100">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="rounded-2xl border px-3 py-1 text-xs lg:text-sm text-slate-700 transition hover:bg-slate-100">
                  Login
                </Link>
                <Link to="/register" className="rounded-2xl bg-sky-600 px-3 py-1 text-xs lg:text-sm text-white transition hover:bg-sky-700">
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="absolute top-full left-0 right-0 bg-white border-b border-slate-200 md:hidden shadow-md">
              <div className="max-w-6xl mx-auto px-4 py-4 space-y-2 max-h-[70vh] overflow-y-auto">
                <MobileNavLink to="/" label="Home" onClick={closeMenu} />
                <MobileNavLink to="/courses" label="Courses" onClick={closeMenu} />
                <MobileNavLink to="/quizzes" label="Quizzes" onClick={closeMenu} />
                <MobileNavLink to="/quizzes/results" label="Quiz Results" onClick={closeMenu} />
                <MobileNavLink to="/certificates" label="Certificates" onClick={closeMenu} />
                <MobileNavLink to="/assignments" label="Assignments" onClick={closeMenu} />
                <MobileNavLink to="/submissions/my" label="My Submissions" onClick={closeMenu} />
                {user?.roles.includes('instructor') || user?.roles.includes('admin') ? (
                  <>
                    <MobileNavLink to="/quizzes/create" label="Create Quiz" onClick={closeMenu} />
                    <MobileNavLink to="/quizzes/manage" label="Manage Quizzes" onClick={closeMenu} />
                    <MobileNavLink to="/grading" label="Grading" onClick={closeMenu} />
                  </>
                ) : null}
                {user?.roles.includes('admin') ? (
                  <>
                    <MobileNavLink to="/admin/courses" label="Manage Courses" onClick={closeMenu} />
                    <MobileNavLink to="/admin/assignments" label="Manage Assignments" onClick={closeMenu} />
                  </>
                ) : null}
                <div className="border-t border-slate-200 pt-2 mt-2">
                  {user ? (
                    <>
                      <MobileNavLink to="/profile" label="Profile" onClick={closeMenu} />
                      <button onClick={() => { logout(); closeMenu(); }} className="w-full text-left px-4 py-2 text-slate-700 hover:bg-slate-100 rounded">
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <MobileNavLink to="/login" label="Login" onClick={closeMenu} />
                      <MobileNavLink to="/register" label="Register" onClick={closeMenu} />
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-10">
        <motion.div key={location.pathname} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/courses/:courseId" element={<CourseDetail />} />
            <Route path="/lessons/:lessonId" element={<RequireAuth><LessonPlayer /></RequireAuth>} />
            <Route path="/quizzes" element={<RequireAuth><QuizList /></RequireAuth>} />
            <Route path="/quizzes/create" element={<RequireAuth><QuizBuilder /></RequireAuth>} />
            <Route path="/quizzes/manage" element={<RequireAuth><QuizManager /></RequireAuth>} />
            <Route path="/quizzes/manage/:quizId/edit" element={<RequireAuth><EditQuiz /></RequireAuth>} />
            <Route path="/quizzes/results" element={<RequireAuth><QuizResults /></RequireAuth>} />
            <Route path="/quizzes/:quizId" element={<RequireAuth><QuizAttempt /></RequireAuth>} />
            <Route path="/certificates" element={<RequireAuth><Certificates /></RequireAuth>} />
            <Route path="/assignments" element={<RequireAuth><Assignments /></RequireAuth>} />
            <Route path="/assignments/:assignmentId" element={<RequireAuth><SubmitAssignment /></RequireAuth>} />
            <Route path="/submissions/my" element={<RequireAuth><MySubmissions /></RequireAuth>} />
            <Route path="/grading" element={<RequireAuth><InstructorGrading /></RequireAuth>} />
            <Route path="/admin/assignments" element={<RequireAuth><AssignmentAdmin /></RequireAuth>} />
            <Route path="/admin/courses" element={<RequireAuth><CourseAdmin /></RequireAuth>} />
            <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Routes>
        </motion.div>
      </main>
    </div>
  )
}

interface MobileNavLinkProps {
  to: string
  label: string
  onClick: () => void
}

function MobileNavLink({ to, label, onClick }: MobileNavLinkProps) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="block px-4 py-2 text-slate-700 hover:bg-slate-100 rounded"
    >
      {label}
    </Link>
  )
}

export default App
