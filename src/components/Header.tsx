/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  RefreshCw, 
  Clock, 
  FileCheck2, 
  TrendingUp,
  AlertOctagon
} from 'lucide-react';
import api from '../lib/api';
import { User } from '../types';

interface HeaderProps {
  user: User | null;
  onResetSystem?: () => void;
  // Triggered when anything is changed to pull latest blockchain integrity status
  refreshTrigger?: number;
}

export default function Header({ user, onResetSystem, refreshTrigger = 0 }: HeaderProps) {
  const [chainStatus, setChainStatus] = useState<{ isValid: boolean; totalBlocks: number }>({
    isValid: true,
    totalBlocks: 1,
  });
  const [loading, setLoading] = useState(false);
  const [time, setTime] = useState(new Date());

  const fetchIntegrity = async () => {
    try {
      const res = await api.get('/blockchain/validate');
      setChainStatus({
        isValid: res.data.isValid,
        totalBlocks: res.data.totalBlocks
      });
    } catch (err) {
      console.warn('Could not load integrity verification: ', err);
    }
  };

  useEffect(() => {
    fetchIntegrity();
  }, [refreshTrigger]);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleReset = async () => {
    if (!window.confirm('Bạn có chắc chắn muốn khôi phục toàn bộ hệ thống bệnh án và cơ sở dữ liệu chuỗi khối về trạng thái dữ liệu mẫu ban đầu không?')) {
      return;
    }
    setLoading(true);
    try {
      await api.post('/api/debug/reset');
      if (onResetSystem) onResetSystem();
    } catch (err) {
      alert('Lỗi khi reset hệ thống: ' + err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between flex-shrink-0" id="header-main">
      <div className="flex items-center gap-4" id="header-left">
        <h1 className="text-lg font-bold text-slate-800 tracking-tight hidden md:block">
          Hệ Thống Quản Lý Hồ Sơ Bệnh Án Chuỗi Khối
        </h1>
        <div className="flex items-center gap-2 text-xs font-mono text-slate-500 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-100">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span>{time.toLocaleTimeString('vi-VN')}</span>
        </div>
      </div>

      <div className="flex items-center gap-3" id="header-right">
        {/* Blockchain Global Status Badge */}
        <div className="flex items-center" id="header-chain-status-card">
          {chainStatus.isValid ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 animate-pulse">
              <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <div className="flex flex-col text-left">
                <span className="text-[10px] uppercase font-mono font-bold leading-none tracking-wider">Blockchain Valid</span>
                <span className="text-[9px] text-emerald-500 font-mono mt-0.5 font-medium">Hệ thống an toàn • {chainStatus.totalBlocks} Khối</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 font-medium">
              <ShieldAlert className="w-4 h-4 text-rose-600 flex-shrink-0 animate-bounce" />
              <div className="flex flex-col text-left">
                <span className="text-[10px] uppercase font-mono font-bold leading-none tracking-wider">CORRUPTED / TAMPERED</span>
                <span className="text-[9px] text-rose-500 font-mono mt-0.5 font-bold animate-pulse">Phát hiện dữ liệu sai lệch!</span>
              </div>
            </div>
          )}
        </div>

        {/* System Reset Utility for Admin */}
        {user?.role === 'admin' && (
          <button
            onClick={handleReset}
            disabled={loading}
            id="btn-header-reset-db"
            className="flex items-center gap-1.5 text-xs text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg px-3 py-1.5 transition-colors cursor-pointer disabled:opacity-50 font-medium"
            title="Nhấp để xóa các sửa đổi/tamper và quay về dữ liệu mặc định ban đầu"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-rose-600 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Khôi Phục Mẫu</span>
          </button>
        )}
      </div>
    </header>
  );
}
