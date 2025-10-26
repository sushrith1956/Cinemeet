import React, { useState } from 'react';

interface LoginScreenProps {
  onLoginSuccess: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    // Simulate login for now
    if (username && password) {
      onLoginSuccess();
    } else {
      setError('Please enter username and password.');
    }
  };

  return (
    <div className="relative w-full h-screen flex items-center justify-center overflow-hidden">
      {/* Cinematic background overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900 via-gray-900 to-indigo-900 animate-gradient-xy opacity-75"></div>
      <div className="absolute inset-0 bg-cover bg-center opacity-10" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1518671607597-2a07c938c679?q=80&w=2940&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')" }}></div>

      <div className="relative z-10 p-8 bg-gray-800 bg-opacity-70 backdrop-blur-sm rounded-lg shadow-2xl w-full max-w-md text-center border border-gray-700 transform transition-all duration-500 hover:scale-105">
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400 mb-6 drop-shadow-lg">
          Filmmakers' Hub
        </h1>
        <p className="text-gray-300 text-lg mb-8 italic">
          Your cinematic journey starts here.
        </p>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <input
              type="text"
              placeholder="Username"
              className="w-full p-3 rounded-md bg-gray-700 text-gray-100 border border-gray-600 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition duration-300"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              aria-label="Username"
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="Password"
              className="w-full p-3 rounded-md bg-gray-700 text-gray-100 border border-gray-600 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition duration-300"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-label="Password"
            />
          </div>
          {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold py-3 rounded-md shadow-lg hover:from-purple-700 hover:to-indigo-700 transition duration-300 ease-in-out transform hover:scale-105 active:scale-95"
            aria-label="Login"
          >
            Enter the Hub
          </button>
        </form>

        <p className="mt-8 text-gray-400 text-sm">
          Don't have an account? <a href="#" className="text-purple-400 hover:underline">Sign Up</a>
        </p>
      </div>

      <style jsx>{`
        @keyframes gradient-xy {
          0% { background-position: 0% 0%; }
          100% { background-position: 100% 100%; }
        }
        .animate-gradient-xy {
          background-size: 400% 400%;
          animation: gradient-xy 20s ease infinite;
        }
      `}</style>
    </div>
  );
};

export default LoginScreen;
