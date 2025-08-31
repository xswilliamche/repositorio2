import React, { useState, useCallback } from 'react';
import { User, UserRole } from './types';
import AdminView from './components/AdminView';
import PatientView from './components/PatientView';
import { USERS } from './data';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);

  const handleLogin = useCallback((email: string, password_plaintext: string) => {
    setLoginError(null);
    const user = USERS.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password_plaintext === password_plaintext);
    
    if (user) {
        setCurrentUser(user);
    } else {
        setLoginError('Correo electrónico o contraseña incorrectos.');
    }
  }, []);

  const handleLogout = useCallback(() => {
    setCurrentUser(null);
  }, []);

  const LoginScreen: React.FC<{ onLogin: (email: string, pass: string) => void; error: string | null; }> = ({ onLogin, error }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onLogin(email, password);
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="p-10 bg-white rounded-2xl shadow-xl max-w-md w-full">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-primary-dark mb-2">Oral B</h1>
                    <p className="text-gray-600">Sistema de Gestión Dental</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700">Correo Electrónico</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                            placeholder="usted@ejemplo.com"
                        />
                    </div>
                    <div>
                        <label htmlFor="password"className="block text-sm font-medium text-gray-700">Contraseña</label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            autoComplete="current-password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                            placeholder="Su contraseña"
                        />
                    </div>
                    
                    {error && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative" role="alert">
                            <span className="block sm:inline">{error}</span>
                        </div>
                    )}

                    <div>
                        <button
                            type="submit"
                            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition duration-300 ease-in-out"
                        >
                            Iniciar Sesión
                        </button>
                    </div>
                </form>
                <div className="mt-6 text-sm text-center text-gray-500 border-t pt-4">
                    <p className="font-semibold">Credenciales de Demostración:</p>
                    <p><strong>Admin:</strong> admin@oralb.com / admin123</p>
                    <p><strong>Paciente:</strong> paciente1@ejemplo.com / paciente123</p>
                </div>
            </div>
        </div>
    );
  };

  const Header: React.FC<{ user: User; onLogout: () => void }> = ({ user, onLogout }) => {
    return (
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center">
            <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            <h1 className="text-2xl font-bold text-primary-dark ml-3">Oral B Dental</h1>
          </div>
          <div className="flex items-center">
            <span className="text-gray-700 mr-4">Bienvenido, <span className="font-semibold">{user.email}</span> ({user.role})</span>
            <button
              onClick={onLogout}
              className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>
    );
  };
  
  if (!currentUser) {
    return <LoginScreen onLogin={handleLogin} error={loginError} />;
  }

  return (
    <div className="min-h-screen bg-secondary">
      <Header user={currentUser} onLogout={handleLogout} />
      <main className="container mx-auto p-6">
        {currentUser.role === UserRole.Admin && <AdminView />}
        {currentUser.role === UserRole.Patient && <PatientView />}
      </main>
    </div>
  );
};

export default App;