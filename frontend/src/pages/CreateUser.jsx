import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useCsrf } from '../hooks/useCsrf'

function CreateUser() {
  const [newUserName, setNewUserName] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()
  const { user, login } = useAuth()
  const { fetchCsrfToken } = useCsrf()

  useEffect(() => {
    if (user) {
      navigate('/')
    }
  }, [user, navigate])

  const createUser = async (e) => {
    e.preventDefault()
    if (!newUserName) {
      alert('請輸入使用者名稱')
      return
    }
    if (newUserName.length < 3 || newUserName.length > 20) {
      alert('使用者名稱必須介於3到20個字元之間')
      return
    }
    if (!password) {
      alert('請輸入密碼')
      return
    }
    if (password.length < 6) {
      alert('密碼長度至少需要6個字元')
      return
    }
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-csrf-token': await fetchCsrfToken()
        },
        credentials: 'include',
        body: JSON.stringify({ name: newUserName, password: password })
      })
      
      const data = await res.json()
      if (data.error) {
        alert(data.error)
        return
      }

      // 註冊成功後自動登入
      await login(newUserName, password)
      setNewUserName('')
      setPassword('')
      navigate('/')
    } catch (error) {
      console.error(error)
      alert(error.message || '創建用戶失敗')
    }
  }

  return (
    <section className="registration-form">
      <h2>Create User</h2>
      <form onSubmit={createUser}>
        <div className="form-group">
          <label htmlFor="username" className="label-text">Name</label>
          <input
            id="username"
            className="input-field"
            value={newUserName}
            onChange={(e) => setNewUserName(e.target.value)}
            placeholder="請輸入3-20個字元"
          />
        </div>
        <div className="form-group">
          <label htmlFor="password" className="label-text">Password</label>
          <input
            id="password"
            type="password"
            className="input-field"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="請輸入至少6個字元"
          />
        </div>
        <button type="submit" className="submit-button">Sign Up</button>
      </form>
    </section>
  )
}

export default CreateUser