import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useCsrf } from '../hooks/useCsrf'
import defaultIcon from '../assets/icon.svg'

function Profile() {
  const { user, loading: authLoading, updateUser } = useAuth()
  const { fetchCsrfToken } = useCsrf()
  const navigate = useNavigate()
  const [userData, setUserData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login')
      return
    }

    if (user) {
      fetchUserData()
    }
  }, [user, authLoading, navigate])

  useEffect(() => {
    if (userData) {
      setDisplayName(userData.display_name || userData.name)
    }
  }, [userData])

  const fetchUserData = async () => {
    try {
      const res = await fetch(`/api/users/${user.id}`, {})
      if (!res.ok) {
        if (res.status === 401) {
          updateUser(null)
          setUserData(null)
          navigate('/login')
          return
        }
        throw new Error('無法獲取用戶資料')
      }
      const data = await res.json()
      setUserData(data)
      setLoading(false)
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  const handleSaveDisplayName = async () => {
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-csrf-token': await fetchCsrfToken()
        },
        body: JSON.stringify({ display_name: displayName })
      })
      if (!res.ok) {
        throw new Error('更新顯示名稱失敗')
      }
      const data = await res.json()
      setUserData(data)
      updateUser({
        ...user,
        display_name: displayName
      })
      setSuccess('顯示名稱更新成功！')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setSelectedFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreviewUrl(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleUploadAvatar = async (e) => {
    e.preventDefault()
    if (!selectedFile) return

    try {
      const base64 = await new Promise((resolve) => {
        const reader = new FileReader()
        reader.onloadend = () => resolve(reader.result)
        reader.readAsDataURL(selectedFile)
      })

      const res = await fetch(`/api/users/${user.id}/avatar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-csrf-token': await fetchCsrfToken()
        },
        body: JSON.stringify({ icon: base64 })
      })

      if (!res.ok) {
        throw new Error('更新頭像失敗')
      }

      const data = await res.json()
      setSuccess('頭像更新成功！')
      setTimeout(() => setSuccess(''), 3000)
      setUserData(data)
      updateUser({
        ...user,
        icon: data.icon
      })
      setSelectedFile(null)
      setPreviewUrl(null)
    } catch (err) {
      setError(err.message)
    }
  }

  if (authLoading || loading) {
    return <div>載入中...</div>
  }

  if (error) {
    return <div className="error">{error}</div>
  }

  if (!user) {
    return null
  }

  return (
    <section className="profile-form">
      <h2>Profile</h2>
      {success && <div className="success-message">{success}</div>}
      {userData && (
        <form onSubmit={(e) => e.preventDefault()}>
          <div className="form-group">
            <div className="avatar-section">
              <img
                src={previewUrl || userData.icon || defaultIcon}
                alt="用戶頭像"
                className="avatar-image"
              />
              <div className="upload-controls">
                <input
                  type="file"
                  accept="image/jpeg, image/png"
                  onChange={handleFileChange}
                  className="file-input"
                  id="avatar-upload"
                />
                <label htmlFor="avatar-upload" className="submit-button">
                  選擇新頭像
                </label>
                {selectedFile && (
                  <button onClick={handleUploadAvatar} className="submit-button">
                    上傳頭像
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="username" className="label-text">用戶名稱</label>
            <input
              id="username"
              type="text"
              value={userData.name}
              disabled
              className="input-field disabled"
            />
          </div>

          <div className="form-group">
            <label htmlFor="displayName" className="label-text">顯示名稱</label>
            <input
              id="displayName"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="input-field"
            />
          </div>

          <button onClick={handleSaveDisplayName} className="submit-button">
            保存
          </button>
        </form>
      )}
    </section>
  )
}

export default Profile