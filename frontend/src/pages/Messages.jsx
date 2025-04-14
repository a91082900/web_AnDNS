import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useCsrf } from '../hooks/useCsrf';
import defaultIcon from '../assets/icon.svg';
import { useNavigate } from 'react-router-dom';
import './Messages.css';

const Messages = () => {
  const { user, updateUser } = useAuth();
  const { fetchCsrfToken } = useCsrf();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const response = await fetch('/api/messages', {});
      const data = await response.json();
      if (response.ok) {
        setMessages(data);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-csrf-token': await fetchCsrfToken()
        },
        body: JSON.stringify({ content: newMessage }),
      });

      const data = await response.json();
      if (response.ok) {
        setMessages([data, ...messages]);
        setNewMessage('');
      } else {
        setError(data.error);
        if (response.status === 401) {
          updateUser(null);
          navigate('/login');
          return;
        }
      }
    } catch (err) {
      setError('Failed to post message');
    }
  };

  const handleDelete = async (messageId) => {
    try {
      const response = await fetch(`/api/messages/${messageId}`, {
        method: 'DELETE',
        headers: {
          'x-csrf-token': await fetchCsrfToken()
        },
      });

      if (response.ok) {
        setMessages(messages.filter(msg => msg.id !== messageId));
      } else {
        const data = await response.json();
        setError(data.error);
      }
    } catch (err) {
      setError('Failed to delete message');
    }
  };

  if (loading) {
    return <div className="messages-loading">Loading...</div>;
  }

  return (
    <div className="messages-page">
      <h2>Message Board</h2>
      
      {error && (
        <div className="messages-error">
          {error}
        </div>
      )}

      {user ? (
        <form onSubmit={handleSubmit} className="message-form">
          <textarea
            className="message-input"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Write your message here..."
            rows="3"
          />
          <button 
            type="submit" 
            className="message-submit"
            disabled={!newMessage.trim()}
          >
            Post Message
          </button>
        </form>
      ) : (
        <div className="messages-info">
          Please log in to post messages
        </div>
      )}

      <div className="messages-list">
        {messages.map((message) => (
          <article key={message.id} className="message-card">
            <div className="message-content">
              <header className="message-header">
                <div className="message-info">
                  <img
                    src={message.author?.icon || defaultIcon}
                    alt=""
                    className="message-avatar"
                  />
                  <div className="message-info-wrapper">
                    <p className="message-author">
                      {message.author?.display_name || message.author?.name}
                    </p>
                    <time className="message-time">
                      {new Date(message.createdAt).toLocaleString()}
                    </time>
                  </div>
                </div>

              </header>
              <p className="message-text">{message.content}</p>
            </div>
            {user && message.author?.id === user.id && (
              <button
                onClick={() => handleDelete(message.id)}
                className="message-delete"
                aria-label="Delete message"
              >
                ×
              </button>
            )}
          </article>
        ))}
      </div>
    </div>
  );
};

export default Messages;