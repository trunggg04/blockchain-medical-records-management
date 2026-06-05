/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { User } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import MedicalRecords from './pages/MedicalRecords';
import VerifyRecord from './pages/VerifyRecord';
import BlockchainExplorer from './pages/BlockchainExplorer';
import Login from './pages/Login';
import Register from './pages/Register';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');
    if (savedUser && savedToken) {
      try {
        setUser(JSON.parse(savedUser));
        setToken(savedToken);
      } catch (e) {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  }, []);

  const handleLoginSuccess = (loggedInUser: User, sessionToken: string) => {
    setUser(loggedInUser);
    setToken(sessionToken);
    localStorage.setItem('user', JSON.stringify(loggedInUser));
    localStorage.setItem('token', sessionToken);
    setRefreshTrigger(prev => prev + 1);
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  const forceStatusRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 border-t-2 border-r-2 border-sky-500 rounded-full animate-spin mx-auto" />
          <span className="text-sm font-semibold text-slate-400 block font-mono">Loading MedBlock System Client...</span>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="flex h-screen w-screen overflow-hidden bg-[#f8fafc]">
        {user ? (
          <>
            <Sidebar user={user} onLogout={handleLogout} />
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden" id="applet-viewport">
              <Header user={user} refreshTrigger={refreshTrigger} onResetSystem={forceStatusRefresh} />
              <main className="flex-1 flex flex-col overflow-hidden">
                <Routes>
                  <Route path="/" element={<Dashboard user={user} />} />
                  <Route path="/patients" element={<Patients user={user} />} />
                  <Route path="/records" element={<MedicalRecords user={user} onStateChange={forceStatusRefresh} />} />
                  <Route path="/verify" element={<VerifyRecord user={user} stateTrigger={refreshTrigger} onStateChange={forceStatusRefresh} />} />
                  <Route path="/explorer" element={<BlockchainExplorer />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
            </div>
          </>
        ) : (
          <div className="flex-1" id="applet-auth-viewport">
            <Routes>
              <Route path="/login" element={<Login onLoginSuccess={handleLoginSuccess} />} />
              <Route path="/register" element={<Register onRegisterSuccess={handleLoginSuccess} />} />
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </div>
        )}
      </div>
    </Router>
  );
}
