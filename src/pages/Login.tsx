/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Dna, Mail, Lock, LogIn, AlertTriangle, KeyRound, ArrowRight } from 'lucide-react';
import api from '../lib/api';
import { User } from '../types';

interface LoginProps {
  onLoginSuccess: (user: User, token: string) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Vui lòng điền đầy đủ email và mật khẩu.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await api.post('/auth/login', { email, password });
      const { user, token } = response.data;
      onLoginSuccess(user, token);
      navigate('/');
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Không thể đăng nhập. Vui lòng kiểm tra lại thông tin.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (presetEmail: string, presetPass: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/auth/login', { email: presetEmail, password: presetPass });
      const { user, token } = response.data;
      onLoginSuccess(user, token);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi đăng nhập nhanh.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden" id="login-container">
      {/* Background visual graphics */}
      <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
        <div className="absolute top-10 left-10 w-96 h-96 bg-brand-500 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-emerald-500 rounded-full blur-3xl" />
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10" id="login-brand">
        <div className="flex md:flex justify-center items-center gap-3">
          <div className="p-2.5 bg-sky-600 rounded-xl text-white shadow-lg">
            <Dna className="w-8 h-8 animate-pulse" />
          </div>
          <span className="font-extrabold text-white text-2xl tracking-tight">MedBlock Ledger</span>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-white">
          Hệ Thống Quản Lý Bệnh Án Chuỗi Khối
        </h2>
        <p className="mt-2 text-center text-sm text-slate-400">
          Công nghệ lưu trữ hồ sơ bệnh án mã hóa, bất biến và minh bạch.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10" id="login-card-container">
        <div className="bg-slate-800 py-8 px-6 shadow-xl rounded-2xl border border-slate-700/80">
          <form className="space-y-6" onSubmit={handleSubmit} id="login-form">
            {error && (
              <div className="p-3 bg-rose-900/40 border border-rose-500/50 rounded-xl flex items-start gap-2.5 text-xs text-rose-200">
                <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-300">
                Email bệnh viện / tài khoản
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-900/60 border border-slate-750 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                  placeholder="admin@blockchainmedical.vn"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-300">
                Mật khẩu bảo mật
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-900/60 border border-slate-750 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              id="btn-login-submit"
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-sm font-semibold text-white rounded-xl shadow-md transition-colors cursor-pointer disabled:opacity-50"
            >
              <LogIn className="w-4 h-4" />
              <span>{loading ? 'Đang xác thực...' : 'Đăng nhập hệ thống'}</span>
            </button>
          </form>

          {/* Prompt to register */}
          <div className="mt-6 text-center">
            <span className="text-xs text-slate-400">Chưa có tài khoản?</span>{' '}
            <Link to="/register" id="link-to-register" className="text-xs font-semibold text-sky-400 hover:text-sky-300 transition-colors inline-flex items-center gap-0.5">
              Đăng ký vai trò mới <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {/* Quick Preset Accounts Box */}
          <div className="mt-8 pt-6 border-t border-slate-700/60" id="login-presets">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1.5 justify-center mb-4">
              <KeyRound className="w-3.5 h-3.5 text-sky-400" />
              <span>Đăng Nhập Nhanh (Trình mẫu)</span>
            </h3>

            <div className="grid grid-cols-1 gap-2.0" id="login-presets-grid">
              {/* Admin login button */}
              <button
                onClick={() => handleQuickLogin('admin@blockchainmedical.vn', 'admin123')}
                id="preset-admin"
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-900/40 hover:bg-slate-900/70 border border-slate-700 text-left transition-all cursor-pointer group"
              >
                <div>
                  <div className="text-xs font-bold text-white group-hover:text-rose-400 transition-colors">Administrator</div>
                  <div className="text-[10px] text-slate-400 font-mono mt-0.5">admin@blockchainmedical.vn</div>
                </div>
                <span className="text-[10px] bg-rose-900/50 border border-rose-500/30 text-rose-300 px-2 py-0.5 rounded-md font-mono">admin123</span>
              </button>

              {/* Doctor login button */}
              <button
                onClick={() => handleQuickLogin('doctor_hung@blockchainmedical.vn', 'doctor123')}
                id="preset-doctor"
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-900/40 hover:bg-slate-900/70 border border-slate-700 text-left transition-all cursor-pointer group"
              >
                <div>
                  <div className="text-xs font-bold text-white group-hover:text-cyan-400 transition-colors">Bác Sĩ Trưởng Khoa</div>
                  <div className="text-[10px] text-slate-400 font-mono mt-0.5">doctor_hung@blockchainmedical.vn</div>
                </div>
                <span className="text-[10px] bg-cyan-900/50 border border-cyan-500/30 text-cyan-300 px-2 py-0.5 rounded-md font-mono">doctor123</span>
              </button>

              {/* Patient login button */}
              <button
                onClick={() => handleQuickLogin('patient_an@blockchainmedical.vn', 'patient123')}
                id="preset-patient"
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-900/40 hover:bg-slate-900/70 border border-slate-700 text-left transition-all cursor-pointer group"
              >
                <div>
                  <div className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">Bệnh Nhân Mẫu</div>
                  <div className="text-[10px] text-slate-400 font-mono mt-0.5">patient_an@blockchainmedical.vn</div>
                </div>
                <span className="text-[10px] bg-emerald-900/50 border border-emerald-500/30 text-emerald-300 px-2 py-0.5 rounded-md font-mono">patient123</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
