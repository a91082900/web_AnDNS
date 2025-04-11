import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

function Users() {
  const [users, setUsers] = useState([])
  const [error, setError] = useState(null)
  const navigate = useNavigate()
  const { user } = useAuth()

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }

    fetch('/api/users', {
      credentials: 'include'
    })
      .then(res => {
        if (!res.ok) {
          throw new Error('未授權的訪問')
        }
        return res.json()
      })
      .then(data => setUsers(data))
      .catch(error => {
        console.error(error)
        setError(error.message)
      })
  }, [user, navigate])

  return (
    <section className="user-list">
      <h2>Users</h2>
      {error ? (
        <p className="error">{error}</p>
      ) : (
        <ul>
          {users.map(user => (
            <li key={user.id}>{user.name}</li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default Users