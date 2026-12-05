'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function AdminLoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
        credentials: 'same-origin'
      });
      
      const data = await res.json();
      
      if (res.ok && data.success) {
        // Force full page reload to ensure cookie is set
        window.location.assign('/app/admin/dashboard');
        return;
      } else {
        setError(data.error || 'Invalid credentials');
        setLoading(false);
      }
    } catch (err) {
      setError('Connection error. Please try again.');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Panel de administración</h1>
          <p className="text-gray-600">
            Acceso staff (cursos, membresías). No uses tu email de miembro aquí: es{' '}
            <strong>usuario</strong> + contraseña del admin.
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Usuario</label>
              <input 
                type="text" 
                placeholder="ej. admin" 
                autoComplete="username"
                value={username} 
                onChange={e => setUsername(e.target.value)} 
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all" 
                required 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Contraseña</label>
              <input 
                type="password" 
                placeholder="Contraseña del admin" 
                autoComplete="current-password"
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all" 
                required 
              />
            </div>
            {error && <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm">{error}</div>}
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-900 text-white py-3 px-6 rounded-lg font-semibold hover:from-blue-700 hover:to-blue-900 transform hover:-translate-y-0.5 transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <div className="mt-6 text-center space-y-2">
            <p className="text-xs text-gray-500">
              ¿Eres miembro de la plataforma? Entra en{' '}
              <Link href="/login" className="text-blue-600 hover:underline">
                /login
              </Link>
              . El rol Admin/Soporte en usuarios plataforma usa ese acceso + enlace al panel.
            </p>
            <Link href="/admin/logout" className="text-sm text-gray-600 hover:text-gray-800 block">
              Cerrar sesión admin (limpiar cookie)
            </Link>
            <Link href="/" className="text-sm text-blue-600 hover:text-blue-700 block">
              ← Volver al sitio
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
