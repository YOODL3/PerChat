import React, { useState } from 'react';

interface LoginProps {
  onLogin: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin' && password === '1234567890') {
      onLogin();
    } else {
      setError('Invalid credentials');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background text-text font-mono">
      <div className="w-full max-w-md p-8 border border-border bg-surface">
        <h1 className="text-2xl mb-8 text-center uppercase tracking-widest border-b border-border pb-4">
          Access Terminal
        </h1>
        <form onSubmit={handleLogin} className="space-y-6">
          <div className="flex flex-col space-y-2">
            <label className="text-sm text-muted uppercase tracking-wider">User</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="bg-background border border-border p-3 focus:outline-none focus:border-accent text-text placeholder-neutral-700"
              placeholder="ENTER_USERNAME"
              autoFocus
            />
          </div>
          <div className="flex flex-col space-y-2">
            <label className="text-sm text-muted uppercase tracking-wider">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-background border border-border p-3 focus:outline-none focus:border-accent text-text placeholder-neutral-700"
              placeholder="ENTER_PASSWORD"
            />
          </div>
          {error && (
            <div className="text-red-500 text-sm border border-red-900/50 bg-red-900/10 p-2">
              ERROR: {error}
            </div>
          )}
          <button
            type="submit"
            className="w-full bg-text text-background py-3 uppercase tracking-widest font-bold hover:bg-white transition-colors"
          >
            Authenticate
          </button>
        </form>
      </div>
    </div>
  );
};
