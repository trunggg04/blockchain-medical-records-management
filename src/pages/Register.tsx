/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Dna, Mail, Lock, UserPlus, AlertTriangle, User, UserCheck, ShieldCheck, ArrowLeft } from 'lucide-react';
import api from '../lib/api';
import { User as UserType, UserRole } from '../types';

interface RegisterProps {
  onRegisterSuccess: (user: UserType, token: string) => void;
}

export default function Register({ onRegisterSuccess }: RegisterProps) {
  const navigate = useNavigate();
  const [fullname, setFullname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('doctor');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullname || !email || !password || !role) {
      setError('Vui lòng điền đầy đủ các thông tin yêu cầu.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await api.post('/auth/register', {
        fullname,
        email,
        password,
        role,
      });
      const { user, token } = response.data;
      onRegisterSuccess(user, token);
      navigate('/');
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Có lỗi xảy ra khi đăng ký. Vui lòng thử lại.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden" id="register-container">
      {/* Background visual graphics */}
      <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
        <div className="absolute top-10 right-10 w-96 h-96 bg-brand-500 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-emerald-500 rounded-full blur-3xl" />
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10" id="register-brand">
        <div className="flex justify-center items-center gap-3">
          <div className="p-2.5 bg-sky-600 rounded-xl text-white shadow-lg">
            <Dna className="w-8 h-8 animate-pulse" />
          </div>
          <span className="font-extrabold text-white text-2xl tracking-tight">MedBlock Ledger</span>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-white">
          Đăng Ký Tài Khoản Mới
        </h2>
        <p className="mt-2 text-center text-sm text-slate-400">
          Tạo tài khoản phân quyền trên khối sổ cái hệ thống MedBlock.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10" id="register-card-container">
        <div className="bg-slate-800 py-8 px-6 shadow-xl rounded-2xl border border-slate-700/80">
          <form className="space-y-5" onSubmit={handleSubmit} id="register-form">
            {error && (
              <div className="p-3 bg-rose-905/40 border border-rose-500/50 rounded-xl flex items-start gap-2.5 text-xs text-rose-200">
                <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="fullname" className="block text-sm font-medium text-slate-300">
                Họ và tên đầy đủ
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="fullname"
                  type="text"
                  required
                  value={fullname}
                  onChange={(e) => setFullname(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-900/60 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  placeholder="BS. Trần Hoàng Vũ hoặc Bệnh nhân..."
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-300">
                Địa chỉ Email liên hệ
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-900/60 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  placeholder="name@blockchainmedical.vn"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-300">
                Mật khẩu bảo vệ
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-900/60 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  placeholder="Nhập tối thiểu 6 ký tự..."
                />
              </div>
            </div>

            {/* Role Radio Group Card Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Vai trò truy cập hệ thống
              </label>
              <div className="grid grid-cols-3 gap-2" id="register-role-grid">
                {/* Doctor option */}
                <label 
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border cursor-pointer transition-all ${
                    role === 'doctor' 
                      ? 'bg-sky-950/40 border-sky-500 text-sky-400 font-bold' 
                      : 'bg-slate-900/40 border-slate-700 text-slate-400 hover:bg-slate-900/60'
                  }`}
                >
                  <input 
                    type="radio" 
                    name="role" 
                    value="doctor" 
                    checked={role === 'doctor'} 
                    onChange={() => setRole('doctor')} 
                    className="sr-only"
                  />
                  <UserCheck className="w-5 h-5 mb-1" />
                  <span className="text-[11px]">Bác Sĩ</span>
                </label>

                {/* Patient option */}
                <label 
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border cursor-pointer transition-all ${
                    role === 'patient' 
                      ? 'bg-emerald-950/40 border-emerald-500 text-emerald-400 font-bold' 
                      : 'bg-slate-900/40 border-slate-700 text-slate-400 hover:bg-slate-900/60'
                  }`}
                >
                  <input 
                    type="radio" 
                    name="role" 
                    value="patient" 
                    checked={role === 'patient'} 
                    onChange={() => setRole('patient')} 
                    className="sr-only"
                  />
                  <User className="w-5 h-5 mb-1" />
                  <span className="text-[11px]">Bệnh Nhân</span>
                </label>

                {/* Admin option */}
                <label 
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border cursor-pointer transition-all ${
                    role === 'admin' 
                      ? 'bg-rose-950/40 border-rose-500 text-rose-400 font-bold' 
                      : 'bg-slate-900/40 border-slate-700 text-slate-400 hover:bg-slate-900/60'
                  }`}
                >
                  <input 
                    type="radio" 
                    name="role" 
                    value="admin" 
                    checked={role === 'admin'} 
                    onChange={() => setRole('admin')} 
                    className="sr-only"
                  />
                  <ShieldCheck className="w-5 h-5 mb-1" />
                  <span className="text-[11px]">Quản Trị</span>
                </label>
              </div>
            </div>

            <button
              id="btn-register-submit"
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-sm font-semibold text-white rounded-xl shadow-md transition-colors cursor-pointer disabled:opacity-50"
            >
              <UserPlus className="w-4 h-4" />
              <span>{loading ? 'Đang tạo tài khoản...' : 'Kích hoạt tài khoản mới'}</span>
            </button>
          </form>

          {/* Quick link back */}
          <div className="mt-5 text-center">
            <Link to="/login" id="link-to-login" className="text-xs text-slate-400 hover:text-slate-300 inline-flex items-center gap-1.5">
              <ArrowLeft className="w-3.5 h-3.5" /> Quay lại Đăng nhập
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
