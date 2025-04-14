import profileImage from '../assets/profile.png'

function About() {
  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '2rem',
    maxWidth: '800px',
    margin: '0 auto'
  }

  const imageStyle = {
    width: '150px',
    height: '150px',
    borderRadius: '50%',
    marginTop: '2rem',
    borderRadius: '50%',
    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
  }

  const textStyle = {
    textAlign: 'center',
    lineHeight: '1.6'
  }

  return (
    <section style={containerStyle}>
      <h2 style={{ marginBottom: '1rem' }}>About Me</h2>
      <img src={profileImage} alt="Profile" style={imageStyle} />
      <div style={textStyle}>
      <div style={{ fontSize: '1.1rem', marginTop: '1rem' }}>吳嘉桐 </div>
      <div style={{ marginBottom: '1rem' }}>R13922075</div>
        <p style={{ marginBottom: '1rem' }}>
        Hello! I am R13922075. I am a first-year master's student from CSIE department.
        </p>
        <p style={{ marginBottom: '1rem' }}>
        Welcome to my personal website! Feel free to leave a message in the message board.
        </p>
      </div>
    </section>
  )
}

export default About