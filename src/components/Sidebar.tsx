/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  Dna, 
  LayoutDashboard, 
  Users, 
  Stethoscope, 
  ShieldCheck, 
  Database, 
  LogOut,
  User,
  Activity
} from 'lucide-react';
import { User as UserType } from '../types';

interface SidebarProps {
  user: UserType | null;
  onLogout: () => void;
}

export default function Sidebar({ user, onLogout }: SidebarProps) {
  const navigate = useNavigate();

  if (!user) return null;

  const links = [
    {
      to: '/',
      label: 'Tổng Quan (Dashboard)',
      icon: LayoutDashboard,
      roles: ['admin', 'doctor', 'patient'],
    },
    {
      to: '/patients',
      label: 'Danh Sách Bệnh Nhân',
      icon: Users,
      roles: ['admin', 'doctor', 'patient'],
    },
    {
      to: '/records',
      label: 'Hồ Sơ Bệnh Án',
      icon: Stethoscope,
      roles: ['admin', 'doctor', 'patient'],
    },
    {
      to: '/verify',
      label: 'Xác Thực Hồ Sơ (Audit)',
      icon: ShieldCheck,
      roles: ['admin', 'doctor', 'patient'],
    },
    {
      to: '/explorer',
      label: 'Blockchain Explorer',
      icon: Database,
      roles: ['admin', 'doctor', 'patient'],
    },
  ];

  const allowedLinks = links.filter(link => link.roles.includes(user.role));

  const getRoleBg = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'doctor': return 'bg-cyan-50 text-cyan-700 border-cyan-200';
      default: return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin': return 'Quản trị viên';
      case 'doctor': return 'Bác sĩ chuyên khoa';
      default: return 'Bệnh nhân';
    }
  };

  return (
    <aside className="w-64 bg-white border-r border-slate-200 min-h-screen flex flex-col flex-shrink-0 z-10" id="sidebar-main">
      {/* Brand Logo Header */}
      <div className="h-16 flex items-center px-6 border-b border-slate-100 gap-2 select-none" id="sidebar-logo-container">
        <div className="p-1.5 bg-sky-600 rounded-lg text-white">
          <Dna className="w-6 h-6 animate-pulse" />
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-slate-800 text-sm tracking-tight leading-tight">MedBlock Ledger</span>
          <span className="text-[10px] text-slate-500 font-mono tracking-wider font-semibold uppercase">Secured by Chain</span>
        </div>
      </div>

      {/* User Session Profile mini card */}
      <div className="p-4 border-b border-slate-100" id="sidebar-user-card">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 border border-slate-200">
            <User className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-800 truncate">{user.fullname}</p>
            <span className={`inline-block text-[10px] px-2 py-0.5 mt-1 font-medium rounded-full border ${getRoleBg(user.role)}`}>
              {getRoleLabel(user.role)}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" id="sidebar-nav">
        <p className="px-3 text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2 font-mono">
          Danh mục chức năng
        </p>
        {allowedLinks.map((link) => {
          const IconComponent = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              id={`nav-link-${link.to.replace('/', 'home')}`}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all font-medium duration-150 ${
                  isActive
                    ? 'bg-sky-50 text-sky-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              <IconComponent className="w-4 h-4 flex-shrink-0" />
              <span>{link.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer System Status & Logout */}
      <div className="p-4 border-t border-slate-100 space-y-3" id="sidebar-footer">
        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 font-mono">
            <Activity className="w-3.5 h-3.5 animate-spin" />
            <span>Mạng Blockchain hoạt động</span>
          </div>
          <p className="text-[10px] text-slate-400">Node ID: local-express-vm-01</p>
        </div>

        <button
          onClick={onLogout}
          id="btn-sidebar-logout"
          className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-100 rounded-lg transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Đăng xuất</span>
        </button>
      </div>
    </aside>
  );
}
