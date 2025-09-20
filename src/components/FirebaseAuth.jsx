// Firebase Authentication Component
import { useState } from 'react'
import { useAuth } from '../hooks/useFirebase'

export default function FirebaseAuth() {
  const { user, loading, signInWithGoogle, signInWithEmail, signUpWithEmail, logout } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLogin, setIsLogin] = useState(true)
  const [error, setError] = useState('')

  const handleEmailAuth = async (e) => {
    e.preventDefault()
    setError('')
    
    try {
      if (isLogin) {
        await signInWithEmail(email, password)
      } else {
        await signUpWithEmail(email, password)
      }
    } catch (error) {
      setError(error.message)
    }
  }

  const handleGoogleAuth = async () => {
    setError('')
    try {
      await signInWithGoogle()
    } catch (error) {
      setError(error.message)
    }
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '20px' }}>
        <div style={{ fontSize: '18px' }}>🔄 Loading...</div>
      </div>
    )
  }

  if (user) {
    return (
      <div style={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '15px',
        borderRadius: '10px',
        marginBottom: '20px',
        textAlign: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '15px' }}>
          {user.photoURL && (
            <img 
              src={user.photoURL} 
              alt="Profile" 
              style={{ 
                width: '40px', 
                height: '40px', 
                borderRadius: '50%',
                border: '2px solid white'
              }} 
            />
          )}
          <div>
            <div style={{ fontWeight: 'bold', fontSize: '16px' }}>
              👋 Welcome, {user.displayName || user.email}!
            </div>
            <div style={{ fontSize: '14px', opacity: 0.9 }}>
              🔒 Authenticated with Firebase
            </div>
          </div>
          <button
            onClick={logout}
            style={{
              padding: '8px 15px',
              backgroundColor: 'rgba(255,255,255,0.2)',
              color: 'white',
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: '5px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            🚪 Logout
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ 
      background: '#f8f9fa',
      padding: '20px',
      borderRadius: '10px',
      marginBottom: '20px',
      border: '1px solid #e9ecef'
    }}>
      <h3 style={{ textAlign: 'center', marginBottom: '20px', color: '#333' }}>
        🔐 Firebase Authentication
      </h3>
      
      {error && (
        <div style={{ 
          backgroundColor: '#f8d7da',
          color: '#721c24',
          padding: '10px',
          borderRadius: '5px',
          marginBottom: '15px',
          border: '1px solid #f5c6cb'
        }}>
          ⚠️ {error}
        </div>
      )}

      <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <form onSubmit={handleEmailAuth}>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                📧 Email:
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '5px',
                  fontSize: '14px'
                }}
                required
              />
            </div>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                🔑 Password:
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '5px',
                  fontSize: '14px'
                }}
                required
              />
            </div>
            <button
              type="submit"
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: isLogin ? '#007bff' : '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                fontSize: '16px',
                cursor: 'pointer',
                marginBottom: '10px'
              }}
            >
              {isLogin ? '🔓 Sign In' : '📝 Sign Up'}
            </button>
          </form>
          
          <button
            onClick={() => setIsLogin(!isLogin)}
            style={{
              width: '100%',
              padding: '8px',
              backgroundColor: 'transparent',
              color: '#007bff',
              border: '1px solid #007bff',
              borderRadius: '5px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            {isLogin ? '👤 Need an account? Sign Up' : '🔙 Have an account? Sign In'}
          </button>
        </div>

        <div style={{ 
          width: '1px', 
          backgroundColor: '#ddd', 
          height: '200px'
        }}></div>

        <div style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ marginBottom: '15px', color: '#666' }}>
            Or sign in with:
          </div>
          <button
            onClick={handleGoogleAuth}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#db4437',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              fontSize: '16px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px'
            }}
          >
            🔴 Google Account
          </button>
          <div style={{ 
            marginTop: '15px', 
            fontSize: '12px', 
            color: '#666',
            lineHeight: '1.4'
          }}>
            🔒 Secure authentication powered by Firebase
          </div>
        </div>
      </div>
    </div>
  )
}