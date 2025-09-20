// src/components/Login.jsx
import React, { useState } from 'react';
import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { auth } from '../firebase';

function Login() {
  const [error, setError] = useState('');

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (err) {
      setError("Error al iniciar sesión con Google: " + err.message);
    }
  };

  return (
    <div className="login-container">
      <h2>Inicia sesión con Google</h2>
      {error && <p className="error">{error}</p>}
      <div className="login-buttons">
        <button onClick={handleGoogleSignIn}>Iniciar Sesión con Google</button>
      </div>
    </div>
  );
}

export default Login;
