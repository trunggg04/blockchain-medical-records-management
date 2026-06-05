/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Stethoscope, 
  PlusCircle, 
  Search, 
  FileText, 
  Activity, 
  Clock, 
  ShieldCheck, 
  User, 
  Plus, 
  X,
  AlertTriangle,
  Blocks,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import api from '../lib/api';
import { User as UserType, Patient, MedicalRecord } from '../types';

interface MedicalRecordsProps {
  user: UserType | null;
  // Trigger update so top header can refresh status
  onStateChange?: () => void;
}

export default function MedicalRecords({ user, onStateChange }: MedicalRecordsProps) {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Form toggles
  const [showAddForm, setShowAddForm] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<{
    record: MedicalRecord;
    blockIndex: number;
    blockHash: string;
    previousHash: string;
  } | null>(null);

  // Form Fields
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [prescription, setPrescription] = useState('');
  const [testResult, setTestResult] = useState('');
  const [notes, setNotes] = useState('');

  // Loaded Details
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const recordsRes = await api.get('/records');
      setRecords(recordsRes.data);

      if (user?.role !== 'patient') {
        const patientsRes = await api.get('/patients');
        setPatients(patientsRes.data);
      }
    } catch (err) {
      console.error('Lỗi nạp hồ sơ bệnh lý:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleOpenAddForm = () => {
    if (patients.length === 0) {
      alert('Vui lòng tạo bệnh nhân tại mục "Danh Sách Bệnh Nhân" trước khi viết hồ sơ bệnh lý!');
      return;
    }
    // Pre-select first patient
    setSelectedPatientId(patients[0]?.id || '');
    setDiagnosis('');
    setPrescription('');
    setTestResult('');
    setNotes('');
    setFormError(null);
    setFormSuccess(null);
    setShowAddForm(true);
  };

  const handleCreateRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId || !diagnosis || !prescription || !testResult) {
      setFormError('Vui lòng hoàn thiện tối thiểu: Bệnh nhân, chẩn đoán, đơn thuốc và kết quả xét nghiệm.');
      return;
    }

    setFormError(null);
    setFormSuccess(null);

    try {
      const res = await api.post('/records', {
        patientId: selectedPatientId,
        diagnosis,
        prescription,
        testResult,
        notes
      });

      const { record, block } = res.data;
      
      setFormSuccess({
        record,
        blockIndex: block.index,
        blockHash: block.hash,
        previousHash: block.previousHash
      });

      // Clear fields
      setDiagnosis('');
      setPrescription('');
      setTestResult('');
      setNotes('');

      // Refresh listings
      const recsRes = await api.get('/records');
      setRecords(recsRes.data);

      if (onStateChange) onStateChange();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Lỗi bất định khi biên soạn khối bệnh án.');
    }
  };

  const filteredRecords = records.filter(r => 
    r.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.diagnosis.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto flex-1 overflow-y-auto" id="medical-records-view">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" id="records-header">
        <div className="space-y-0.5">
          <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <Stethoscope className="w-6 h-6 text-sky-600" />
            <span>Hồ Sơ Kiết Án Bệnh Lý</span>
          </h2>
          <p className="text-xs text-slate-400">Các hồ sơ thăm khám mật bản và lịch sử bốc thuốc được neo chặt trong khối Blockchain.</p>
        </div>

        {user?.role !== 'patient' && (
          <button
            onClick={handleOpenAddForm}
            id="btn-trigger-new-record-form"
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-sky-605 bg-sky-650 bg-sky-600 hover:bg-sky-500 text-white rounded-xl shadow-sm text-sm font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Ký tên khám mới (Sinh Khối)</span>
          </button>
        )}
      </div>

      {/* SUCCESS BLOCK MINE CELEBRATION CARD */}
      {formSuccess && (
        <div className="p-6 bg-emerald-900/10 border-2 border-emerald-500/30 rounded-2xl space-y-4 animate-in slide-in-from-top duration-200" id="mine-success-modal">
          <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm" id="mine-success-header">
            <Sparkles className="w-5 h-5 text-emerald-600 animate-bounce" />
            <span>CHÚC MỪNG: KHỐI BLOCKCHAIN MỚI ĐÃ ĐƯỢC KHAI THÁC THÀNH CÔNG!</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Hồ sơ khám bệnh của bệnh nhân <strong>{formSuccess.record.patientName}</strong> đã được nén vật lý, mã hóa và ghi vĩnh viễn vào vị trí <strong>Khối #{formSuccess.blockIndex}</strong> trên chuỗi Ledger nội bộ.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-[10px] bg-slate-900 text-slate-300 p-4 rounded-xl border border-slate-700" id="mined-hashes-panel">
            <div className="space-y-1">
              <span className="text-slate-500 block uppercase font-bold tracking-wider">Mức Chỉ Số (Index)</span>
              <span className="text-emerald-400 font-bold font-mono text-xs">Block #{formSuccess.blockIndex}</span>
            </div>
            <div className="space-y-1 md:col-span-2">
              <span className="text-slate-500 block uppercase font-bold tracking-wider">Mã Hash Khối (Current Hash)</span>
              <span className="text-sky-300 font-mono select-all break-all">{formSuccess.blockHash}</span>
            </div>
            <div className="space-y-1 md:col-span-3 border-t border-slate-800 pt-2.5">
              <span className="text-slate-500 block uppercase font-bold tracking-wider">Liên Kết Khối Trước (Previous Hash)</span>
              <span className="text-yellow-400 font-mono select-all break-all">{formSuccess.previousHash}</span>
            </div>
          </div>
          
          <div className="text-right">
            <button
              onClick={() => setFormSuccess(null)}
              className="text-xs text-sky-700 font-bold hover:underline cursor-pointer"
            >
              Tôi Đã Xem (Cất Bản)
            </button>
          </div>
        </div>
      )}

      {/* TWO COLUMNS WORKFLOW Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="records-grid">
        
        {/* Column 1 & 2: Main Records list */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs lg:col-span-2 p-5 space-y-4" id="records-column-list">
          
          {/* Search tool */}
          {user?.role !== 'patient' && (
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="w-4 h-4 text-slate-400" />
              </div>
              <input
                type="text"
                id="records-search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-750 placeholder-slate-400 text-xs focus:outline-none focus:ring-1 focus:ring-sky-500 focus:bg-white"
                placeholder="Tìm bệnh án bằng tên bệnh nhân, chẩn đoán, mã khám..."
              />
            </div>
          )}

          {loading ? (
            <div className="py-20 text-center text-slate-405 text-slate-400">Loading records...</div>
          ) : filteredRecords.length > 0 ? (
            <div className="space-y-2.5" id="records-list">
              {filteredRecords.map((rec) => (
                <div
                  key={rec.id}
                  onClick={() => setSelectedRecord(rec)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer text-left ${
                    selectedRecord?.id === rec.id
                      ? 'border-sky-500 bg-sky-50/40 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                  id={`record-card-${rec.id}`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold font-mono text-slate-400 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md">
                        BLOCK #{rec.blockIndex}
                      </span>
                      <h4 className="text-sm font-bold text-slate-800 mt-1.5">{rec.patientName}</h4>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(rec.createdAt).toLocaleDateString('vi-VN')} {new Date(rec.createdAt).toLocaleTimeString('vi-VN')}
                    </span>
                  </div>

                  <p className="text-xs text-slate-650 mt-2 line-clamp-2">
                    <strong className="text-slate-800">Chẩn đoán:</strong> {rec.diagnosis}
                  </p>

                  <div className="flex items-center justify-between mt-3.5 pt-2 border-t border-slate-100 text-[10px] text-slate-400 font-mono">
                    <span>Mã PK: {rec.id.slice(0, 15)}</span>
                    <span className="text-sky-600 font-semibold truncate max-w-[120px] sm:max-w-xs" title={rec.blockHash}>
                      Hash: {rec.blockHash.slice(0, 10)}...
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-20 text-center text-slate-405 text-slate-450 text-slate-400">
              Không tìm thấy hồ sơ bệnh án nào được ghi nhận.
            </div>
          )}
        </div>

        {/* Column 3: Creating / Detail inspections */}
        <div className="space-y-6" id="records-column-inspector">
          
          {/* DETAILED REC INSPECTOR */}
          {selectedRecord ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4 animate-in fade-in duration-150" id="detailed-record-panel">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3" id="inspector-header">
                <div>
                  <h3 className="text-sm font-bold text-slate-800">Bệnh Án Bản Gốc</h3>
                  <p className="text-[10px] text-slate-450 text-slate-400">Xem văn bản hồ sơ thô & chữ ký mật.</p>
                </div>
                <button
                  onClick={() => setSelectedRecord(null)}
                  className="p-1 rounded-md text-slate-400 hover:bg-slate-50 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Patient Basic Profile details */}
              <div className="space-y-3.5 text-xs" id="inspector-body">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider font-bold">Người bệnh</span>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">{selectedRecord.patientName}</p>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider font-bold">Thời gian khám</span>
                  <p className="text-slate-700 mt-5mt-0.5">{new Date(selectedRecord.createdAt).toLocaleString('vi-VN')}</p>
                </div>

                <div className="border-t border-slate-100 pt-3">
                  <span className="text-[10px] text-slate-450 uppercase font-mono tracking-wider font-bold text-sky-600">Chẩn đoán chuyên môn</span>
                  <p className="text-slate-800 mt-1 pl-2.5 border-l-2 border-sky-400 font-medium whitespace-pre-line leading-relaxed">{selectedRecord.diagnosis}</p>
                </div>

                <div className="border-t border-slate-100 pt-3">
                  <span className="text-[10px] text-emerald-600 uppercase font-mono tracking-wider font-bold">Đơn dược trị liệu</span>
                  <p className="text-slate-800 mt-1 pl-2.5 border-l-2 border-emerald-400 whitespace-pre-line leading-relaxed">{selectedRecord.prescription}</p>
                </div>

                <div className="border-t border-slate-100 pt-3">
                  <span className="text-[10px] text-indigo-600 uppercase font-mono tracking-wider font-bold">Xét nghiệm / Cận lâm sàng</span>
                  <p className="text-slate-800 mt-1 pl-2.5 border-l-2 border-indigo-400 whitespace-pre-line leading-relaxed">{selectedRecord.testResult}</p>
                </div>

                {selectedRecord.notes && (
                  <div className="border-t border-slate-100 pt-3">
                    <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider font-bold">Ghi chú dặn dò</span>
                    <p className="text-slate-600 mt-1 italic whitespace-pre-line">{selectedRecord.notes}</p>
                  </div>
                )}

                {/* Ledger integration specifics */}
                <div className="pt-4 border-t border-slate-100 space-y-2.5" id="inspector-cryptography">
                  <h4 className="text-[10px] text-slate-400 uppercase font-mono tracking-widest font-bold">Bằng chứng mật mã (Blockchain Audit)</h4>

                  <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl space-y-2 font-mono text-[9px]" id="inspector-crypt-lines">
                    <div className="space-y-0.5">
                      <span className="text-slate-400 uppercase">Block Hash:</span>
                      <p className="text-slate-700 break-all select-all">{selectedRecord.blockHash}</p>
                    </div>
                    <div className="space-y-0.5 border-t border-slate-200/60 pt-2">
                      <span className="text-slate-400 uppercase">Previous Hash:</span>
                      <p className="text-slate-705 text-slate-500 break-all select-all">{selectedRecord.previousHash}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            user?.role !== 'patient' && !showAddForm && (
              <div className="p-6 bg-slate-50 border border-dashed border-slate-300 rounded-2xl text-center text-slate-450 text-slate-400" id="selection-prompt">
                <FileText className="w-10 h-10 text-slate-350 text-slate-400 mx-auto mb-2" />
                <p className="text-xs font-semibold">Chọn một hồ sơ bệnh án để xem chi tiết bệnh bản và bằng chứng chuỗi sổ cái.</p>
              </div>
            )
          )}

          {/* WRITE NEW CLINICAL NOTES FORM (DOCTOR / ADMIN ONLY) */}
          {user?.role !== 'patient' && showAddForm && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4" id="add-record-form-panel">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3" id="form-panel-header">
                <div className="flex items-center gap-2">
                  <Blocks className="w-5 h-5 text-sky-600" />
                  <h3 className="text-sm font-bold text-slate-800">Soạn Khối Bệnh Án</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="text-slate-450 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  Đóng
                </button>
              </div>

              <form onSubmit={handleCreateRecord} className="space-y-4 text-xs" id="form-records-creation">
                {formError && (
                  <div className="p-3 bg-rose-50 border border-rose-100 text-rose-700 rounded-lg flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Patient selection */}
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    Bệnh nhân thăm khám
                  </label>
                  <select
                    value={selectedPatientId}
                    onChange={(e) => setSelectedPatientId(e.target.value)}
                    className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:bg-white"
                  >
                    {patients.map(p => (
                      <option key={p.id} value={p.id}>{p.fullname} (Sinh: {p.birthday})</option>
                    ))}
                  </select>
                </div>

                {/* Diagnosis */}
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    Chẩn đoán chuyên ngành (Diagnosis) *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    placeholder="Chẩn đoán bệnh lý chính xác..."
                    className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none"
                  />
                </div>

                {/* Prescription */}
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    Đơn thuốc dược lỹ (Prescription) *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={prescription}
                    onChange={(e) => setPrescription(e.target.value)}
                    placeholder="Tên thuốc, liều lượng dùng hằng ngày chi tiết..."
                    className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none"
                  />
                </div>

                {/* Test Results */}
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    Chỉ số / Xét nghiệm liên quan (Test Results) *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={testResult}
                    onChange={(e) => setTestResult(e.target.value)}
                    placeholder="Huyết áp, đường huyết, kết quả cận lâm sàng..."
                    className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none"
                  />
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    Ghi chú dặn tái khám (Notes)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Chế độ ăn, hạn gặp lại bác sĩ..."
                    className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none"
                  />
                </div>

                <button
                  id="btn-records-submit"
                  type="submit"
                  className="w-full flex justify-center items-center gap-2 px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-xs font-bold text-white rounded-xl shadow-md cursor-pointer transition-all hover:translate-y-[-0.5px]"
                >
                  <Blocks className="w-4 h-4" />
                  <span>Ký Khối & Lưu Đóng Chain</span>
                </button>
              </form>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
