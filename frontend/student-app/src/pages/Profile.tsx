import { ChangeEvent, useEffect, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import api from '../api'
import { useAuth } from '../auth'

function Profile() {
  const { user } = useAuth()
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [bio, setBio] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [selectedCourse, setSelectedCourse] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [editing, setEditing] = useState(false)
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [country, setCountry] = useState('')
  const [city, setCity] = useState('')
  const [address, setAddress] = useState('')
  const [gender, setGender] = useState('')

  const profileQuery = useQuery<any>({
    queryKey: ['profile'],
    queryFn: async () => {
      const response = await api.get('/api/users/me')
      return response.data
    },
    enabled: !!user,
    retry: false
  })

  const mutation = useMutation({
    mutationFn: async () => {
      const response = await api.patch('/api/users/me', {
        full_name: fullName,
        username,
        bio,
        avatar_url: avatarUrl,
        selected_course: selectedCourse,
        date_of_birth: dateOfBirth || null,
        country: country || null,
        city: city || null,
        address: address || null,
        gender: gender || null
      })
      return response.data
    },
    onSuccess: (data) => {
      setMessage('Profile updated successfully.')
      setErrorMessage(null)
      setFullName(data.full_name ?? '')
      setUsername(data.username ?? '')
      setBio(data.bio ?? '')
      setAvatarUrl(data.avatar_url ?? '')
      setSelectedCourse(data.selected_course ?? '')
      setDateOfBirth(data.date_of_birth ?? '')
      setCountry(data.country ?? '')
      setCity(data.city ?? '')
      setAddress(data.address ?? '')
      setGender(data.gender ?? '')
    },
    onError: (error: unknown) => {
      setMessage(null)
      const axiosError = error as any
      const backendMessage = axiosError?.response?.data?.detail || axiosError?.response?.data?.message
      setErrorMessage(
        backendMessage || (error instanceof Error ? error.message : 'Unable to update profile. Please try again.')
      )
    }
  })

  useEffect(() => {
    if (profileQuery.data) {
      setFullName(profileQuery.data.full_name ?? '')
      setUsername(profileQuery.data.username ?? '')
      setBio(profileQuery.data.bio ?? '')
      setAvatarUrl(profileQuery.data.avatar_url ?? '')
      setSelectedCourse(profileQuery.data.selected_course ?? '')
      setDateOfBirth(profileQuery.data.date_of_birth ?? '')
      setCountry(profileQuery.data.country ?? '')
      setCity(profileQuery.data.city ?? '')
      setAddress(profileQuery.data.address ?? '')
      setGender(profileQuery.data.gender ?? '')
    }
  }, [profileQuery.data])

  const bioWordCount = bio.trim() ? bio.trim().split(/\s+/).length : 0
  const isBioOverLimit = bioWordCount > 230
  const profile = profileQuery.data
  const avatarPreview =
    avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(
      fullName?.trim() || profile?.full_name || profile?.email || 'User'
    )}&background=0D8ABC&color=ffffff&size=128`

  const displayName = fullName || profile?.full_name || user?.email?.split('@')[0] || 'Your name'
  const roleLabel = user?.roles?.includes('admin')
    ? 'Administrator'
    : user?.roles?.includes('instructor')
    ? 'Instructor'
    : 'Student'
  const selectedCourseLabel = selectedCourse || profile?.selected_course || 'Not selected yet'
  const dobLabel = dateOfBirth || profile?.date_of_birth || 'Not set'
  const genderLabel = gender || profile?.gender || 'Not specified'
  const countryLabel = country || profile?.country || 'Not set'
  const cityLabel = city || profile?.city || 'Not set'
  const addressLabel = address || profile?.address || 'Not set'
  const usernameLabel = username || profile?.username || 'N/A'
  const bioText = bio || profile?.bio || 'Write a short bio about yourself to let everyone know more about your learning goals.'

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    // Validate file size (max 3 MB)
    const maxSize = 3 * 1024 * 1024
    if (file.size > maxSize) {
      setErrorMessage(
        `Image is too large (${(file.size / 1024 / 1024).toFixed(2)} MB). Please choose an image under 3 MB.`
      )
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const resizeAndCompress = (quality: number, maxDimension: number): string | null => {
          const canvas = document.createElement('canvas')
          let width = img.width
          let height = img.height

          if (width > height) {
            if (width > maxDimension) {
              height = Math.round((height * maxDimension) / width)
              width = maxDimension
            }
          } else {
            if (height > maxDimension) {
              width = Math.round((width * maxDimension) / height)
              height = maxDimension
            }
          }

          canvas.width = width
          canvas.height = height
          const ctx = canvas.getContext('2d')
          if (!ctx) return null
          ctx.drawImage(img, 0, 0, width, height)
          return canvas.toDataURL('image/jpeg', quality)
        }

        const attempts = [0.7, 0.6, 0.5, 0.4]
        let result: string | null = null

        for (const quality of attempts) {
          result = resizeAndCompress(quality, 800)
          if (result && result.length <= 1000000) break
        }

        if (!result || result.length > 1000000) {
          setErrorMessage(
            'Compressed image is still too large. Please try a smaller image or reduce the resolution.'
          )
          return
        }

        setAvatarUrl(result)
        setErrorMessage(null)
      }
      img.src = e.target?.result as string
    }
    reader.readAsDataURL(file)
  }

  if (!user) {
    return (
      <section className="space-y-6 rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold">My Profile</h1>
        <p className="text-slate-600">Please sign in to view and edit your profile.</p>
      </section>
    )
  }

  return (
    <section className="space-y-6">
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <div className="grid gap-8 xl:grid-cols-[320px_minmax(0,1fr)]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 text-center">
              <div className="mx-auto h-36 w-36 overflow-hidden rounded-full border border-slate-200 bg-slate-100">
                <img src={avatarPreview} alt="Profile avatar" className="h-full w-full object-cover" />
              </div>
              <div className="mt-5">
                <p className="text-sm uppercase tracking-[0.2em] text-slate-500">{roleLabel}</p>
                <h1 className="mt-3 text-3xl font-semibold text-slate-900">{displayName}</h1>
              </div>

              <button
                type="button"
                onClick={() => setEditing(true)}
                className="mt-6 inline-flex items-center justify-center rounded-full bg-sky-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-700"
              >
                Edit Profile
              </button>
            </div>

          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-200 p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">About</p>
                  <p className="mt-1 text-sm text-slate-500">Your profile summary and learning goals.</p>
                </div>
              </div>
              <p className="mt-6 text-sm leading-7 text-slate-600">{bioText}</p>
            </div>

            <div className="rounded-3xl border border-slate-200 p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">Personal details</p>
                  <p className="mt-1 text-sm text-slate-500">Your account information and contact details.</p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-600">{roleLabel}</span>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Full name</p>
                  <p className="mt-2 text-sm font-medium text-slate-800">{displayName}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Username</p>
                  <p className="mt-2 text-sm font-medium text-slate-800">{usernameLabel}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Email</p>
                  <p className="mt-2 text-sm font-medium text-slate-800">{profile?.email || 'Not provided'}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Selected course</p>
                  <p className="mt-2 text-sm font-medium text-slate-800">{selectedCourseLabel}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Date of birth</p>
                  <p className="mt-2 text-sm font-medium text-slate-800">{dobLabel}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Gender</p>
                  <p className="mt-2 text-sm font-medium text-slate-800">{genderLabel}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Country</p>
                  <p className="mt-2 text-sm font-medium text-slate-800">{countryLabel}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">City</p>
                  <p className="mt-2 text-sm font-medium text-slate-800">{cityLabel}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Address</p>
                  <p className="mt-2 text-sm font-medium text-slate-800">{addressLabel}</p>
                </div>
              </div>
            </div>
          </div>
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

      {editing && (
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700">Display Name</label>
                <input
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  placeholder="Enter your name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Username</label>
                <input
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  placeholder="Choose a username"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Email</label>
                <input
                  value={profileQuery.data?.email ?? ''}
                  disabled
                  className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-100 p-4 text-sm text-slate-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Date of birth</label>
                <input
                  type="date"
                  value={dateOfBirth}
                  onChange={(event) => setDateOfBirth(event.target.value)}
                  className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Gender</label>
                <select
                  value={gender}
                  onChange={(event) => setGender(event.target.value)}
                  className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Country</label>
                <input
                  value={country}
                  onChange={(event) => setCountry(event.target.value)}
                  className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  placeholder="Country"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">City</label>
                <input
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  placeholder="City"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Address</label>
                <input
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  placeholder="Address"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Selected course</label>
                <input
                  value={selectedCourse}
                  onChange={(event) => setSelectedCourse(event.target.value)}
                  className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  placeholder="Course ID or name"
                />
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700">Bio</label>
                <textarea
                  value={bio}
                  onChange={(event) => setBio(event.target.value)}
                  rows={6}
                  className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  placeholder="Write a short bio about yourself (up to 230 words)"
                />
                <p className={`mt-2 text-sm ${isBioOverLimit ? 'text-red-600' : 'text-slate-500'}`}>
                  {bioWordCount} / 230 words
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Profile image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="mt-2 w-full text-sm text-slate-700"
                />
                <p className="mt-2 text-sm text-slate-500">Upload a profile image to personalize your account.</p>
              </div>
              <div className="flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={() => mutation.mutate()}
                  disabled={mutation.isPending || isBioOverLimit}
                  className="rounded-3xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {mutation.isPending ? 'Saving...' : 'Save Profile'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded-3xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </section>
  )
}

export default Profile
