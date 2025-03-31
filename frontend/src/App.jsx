import { useState, useEffect } from 'react'
import './App.css'

const API_URL = 'https://web-andns-backend.vercel.app'

function App() {
  const [activeTab, setActiveTab] = useState('Home')
  const [users, setUsers] = useState([])
  const [newUserName, setNewUserName] = useState('')

  useEffect(() => {
    if (activeTab === 'Users') {
      fetch(`${API_URL}/users`)
        .then(res => res.json())
        .then(data => setUsers(data))
        .catch(error => console.error(error))
    }
  }, [activeTab])

  const createUser = (e) => {
    e.preventDefault()
    if (!newUserName) {
      alert('Please enter a user name')
      return
    }
    if (newUserName.length < 3 || newUserName.length > 20) {
      alert('User name must be between 3 and 20 characters')
      return
    }
    fetch(`${API_URL}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newUserName })
    })
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          alert(data.error)
          return
        }
        setNewUserName('')
        setActiveTab('Users')
      })
      .catch(error => console.error(error))
  }

  return (
    <div>
      <nav style={{ marginBottom: '16px' }}>
        <button
          className={activeTab === 'Home' ? 'active' : ''}
          onClick={() => setActiveTab('Home')}
        >
          Home
        </button>
        <button
          className={activeTab === 'About' ? 'active' : ''}
          onClick={() => setActiveTab('About')}
        >
          About
        </button>
        <button
          className={activeTab === 'Users' ? 'active' : ''}
          onClick={() => setActiveTab('Users')}
        >
          Users
        </button>
        <button
          className={activeTab === 'CreateUser' ? 'active' : ''}
          onClick={() => setActiveTab('CreateUser')}
        >
          Create User
        </button>
      </nav>

      {activeTab === 'Home' && (
        <section>
          <h2>Home</h2>
          <p>Welcome to the Home page!</p>
        </section>
      )}
      {activeTab === 'About' && (
        <section>
          <h2>About</h2>
          <p>made by R13922075</p>
        </section>
      )}
      {activeTab === 'Users' && (
        <section>
          <h2>Users</h2>
          <ul>
            {users.map(user => (
              <li key={user.id}>{user.name}</li>
            ))}
          </ul>
        </section>
      )}
      {activeTab === 'CreateUser' && (
        <section>
          <h2>Create User</h2>
          <form onSubmit={createUser}>
            <label htmlFor="username">User Name:</label>
            <input
              id="username"
              className="input-field"
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
            />
            <button type="submit">新增</button>
          </form>
        </section>
      )}
    </div>
  )
}

export default App
