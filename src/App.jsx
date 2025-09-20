// src/App.jsx
import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from './firebase';

import Login from './components/Login';
import PlanEditor from './components/PlanEditor';
import Viewer3D from './components/Viewer3D';
import './style.css';

function App() {
  const [user, setUser] = useState(null);
  const [viewMode, setViewMode] = useState('2D');
  const [planData, setPlanData] = useState([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = () => {
    signOut(auth);
    setPlanData([]);
  };

  if (!user) {
    return <Login />;
  }

  return (
    <div className="app-container">
      <header>
        <h1>Mi Home By Me</h1>
        <div className="controls">
          <button onClick={() => setViewMode('2D')}>Vista 2D</button>
          <button onClick={() => setViewMode('3D')}>Vista 3D</button>
          <button onClick={handleLogout}>Cerrar Sesión</button>
        </div>
      </header>
      <main>
        {viewMode === '2D' ? (
          <PlanEditor planData={planData} setPlanData={setPlanData} />
        ) : (
          <Viewer3D planData={planData} />
        )}
      </main>
    </div>
  );
}

export default App;
