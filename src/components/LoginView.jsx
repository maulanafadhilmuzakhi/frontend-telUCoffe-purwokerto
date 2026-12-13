import React, { useState } from 'react';
import { Coffee, LogIn, UserPlus } from 'lucide-react';

export default function LoginView({ onLogin, onRegister, busy, error }) {
  const [mode, setMode] = useState('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');

  const submit = (event) => {
    event.preventDefault();
    if (mode === 'login') {
      onLogin(email, password);
    } else {
      onRegister({ fullName, email, password, inviteCode });
    }
  };

  const inputClass =
    'w-full bg-white border border-[#E6E0D6] rounded-xl px-4 py-2.5 text-sm text-[#2C1E16] focus:outline-none focus:border-[#C87D4B]';

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#E6E0D6] shadow-sm p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#D98A54] to-[#A85D2F] flex items-center justify-center shadow-md shrink-0">
            <Coffee className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-extrabold text-lg text-[#2C1E16] leading-tight">Tel-U Coffee Purwokerto</h1>
            <p className="text-xs text-gray-500 mt-0.5">Masuk untuk menggunakan sistem kasir</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-5 bg-[#FAF8F5] p-1 rounded-xl border border-[#E6E0D6]">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`py-2 rounded-lg text-xs font-bold transition ${
              mode === 'login' ? 'bg-[#2C1E16] text-white' : 'text-gray-600 hover:bg-white'
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`py-2 rounded-lg text-xs font-bold transition ${
              mode === 'register' ? 'bg-[#2C1E16] text-white' : 'text-gray-600 hover:bg-white'
            }`}
          >
            Daftar Staf
          </button>
        </div>

        <form onSubmit={submit} className="space-y-3.5">
          {mode === 'register' && (
            <label className="block">
              <span className="text-xs font-semibold text-gray-600">Nama lengkap</span>
              <input className={`${inputClass} mt-1`} value={fullName} onChange={(e) => setFullName(e.target.value)} required minLength={2} />
            </label>
          )}

          <label className="block">
            <span className="text-xs font-semibold text-gray-600">Email</span>
            <input className={`${inputClass} mt-1`} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-gray-600">Password</span>
            <input className={`${inputClass} mt-1`} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
          </label>

          {mode === 'register' && (
            <label className="block">
              <span className="text-xs font-semibold text-gray-600">Kode undangan</span>
              <input className={`${inputClass} mt-1`} value={inviteCode} onChange={(e) => setInviteCode(e.target.value)} required placeholder="Dari administrator" />
              <span className="text-[11px] text-gray-400 block mt-1">Masukkan kode yang diberikan administrator.</span>
            </label>
          )}

          {error && (
            <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-xl bg-[#C87D4B] text-white font-bold text-sm flex items-center justify-center gap-2 hover:opacity-95 transition disabled:opacity-50"
          >
            {mode === 'login' ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            {busy ? 'Memproses...' : mode === 'login' ? 'Masuk' : 'Daftar & Masuk'}
          </button>
        </form>

      </div>
    </main>
  );
}
