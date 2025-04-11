import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

function Login() {
  const [userName, setUserName] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleLogin = async (e) => {
    e.preventDefault()
    if (!userName) {
      alert('請輸入使用者名稱')
      return
    }
    if (!password) {
      alert('請輸入密碼')
      return
    }

    try {
      await login(userName, password)
      setUserName('')
      setPassword('')
      navigate('/')
    } catch (error) {
      alert(error.message)
    }
  }

  return (
    <section className="registration-form">
      <h2>Login</h2>
      <form onSubmit={handleLogin}>
        <div className="form-group">
          <label htmlFor="username" className="label-text">Name</label>
          <input
            id="username"
            className="input-field"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="請輸入使用者名稱"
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
            placeholder="請輸入密碼"
          />
        </div>
        <button type="submit" className="submit-button">Login</button>
      </form>
    </section>
  )
}

export default Login