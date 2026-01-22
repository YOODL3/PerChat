import React, { useState } from 'react';
import { Login } from './components/Login';
import { ChatInterface } from './components/ChatInterface';
import { AuthState } from './types';

function App() {
  const [auth, setAuth] = useState<AuthState>({ isAuthenticated: false });

  const handleLogin = () => {
    setAuth({ isAuthenticated: true });
  };

  return (
    <>
      {auth.isAuthenticated ? (
        <ChatInterface />
      ) : (
        <Login onLogin={handleLogin} />
      )}
    </>
  );
}

export default App;
