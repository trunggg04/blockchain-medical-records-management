/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Search, 
  CheckCircle, 
  AlertOctagon, 
  Activity,
  ArrowRight,
  User,
  Terminal,
  PlayCircle,
  HelpCircle,
  X,
  RefreshCw,
  Blocks
} from 'lucide-react';
import api from '../lib/api';
import { User as UserType, MedicalRecord, Block } from '../types';

interface VerifyRecordProps {
  user: UserType | null;
  onStateChange?: () => void;
  // Trigger fetch state
  stateTrigger?: number;
}

export default function VerifyRecord({ user, onStateChange, stateTrigger = 0 }: VerifyRecordProps) {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [blockchain, setBlockchain] = useState<Block[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [auditResult, setAuditResult] = useState<{ isValid: boolean; totalBlocks: number } | null>(null);

  // Selector
  const [selectedRecordId, setSelectedRecordId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'info' | 'tamper'>('info');

  // Hack Sim States
  const [showHackPanel, setShowHackPanel] = useState(false);
  const [hackDiagnosis, setHackDiagnosis] = useState('');
  const [hackPrescription, setHackPrescription] = useState('');
  const [hackSuccessMessage, setHackSuccessMessage] = useState<string | null>(null);

  const initData = async () => {
    setLoading(true);
    try {
      const recsRes = await api.get('/records');
      const recsData = recsRes.data;
      setRecords(recsData);

      const chainRes = await api.get('/blockchain');
      setBlockchain(chainRes.data);

      const valRes = await api.get('/blockchain/validate');
      setAuditResult({
        isValid: valRes.data.isValid,
        totalBlocks: valRes.data.totalBlocks
      });

      // Select first record by default if none selected
      if (recsData.length > 0 && !selectedRecordId) {
        setSelectedRecordId(recsData[0].id);
      }
    } catch (err) {
      console.error('Cannot load verification data: ', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    initData();
  }, [stateTrigger]);

  const handleAuditVerify = async () => {
    await initData();
    if (onStateChange) onStateChange();
  };

  const handleSimulateTamper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecordId) return;

    const record = records.find(r => r.id === selectedRecordId);
    if (!record) return;

    try {
      const response = await api.post(`/records/${selectedRecordId}/tamper`, {
        diagnosis: hackDiagnosis || undefined,
        prescription: hackPrescription || undefined,
      });

      setHackSuccessMessage('ĐÃ SỬA ĐÒI TRỰC TIẾP CƠ SỞ DỮ LIỆU THÀNH CÔNG! Bỏ qua tính toán Block Hash.');
      setHackDiagnosis('');
      setHackPrescription('');
      
      // Update local state to reflect change instantly
      await initData();
      if (onStateChange) onStateChange();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Lỗi giả lập sửa đổi.');
    }
  };

  // Find currently selected record and its block
  const selectedRecord = records.find(r => r.id === selectedRecordId);
  const selectedBlock = blockchain.find(b => b.index === selectedRecord?.blockIndex);

  // Validate selected record by recalculating direct hashes
  const isRecordValid = () => {
    if (!selectedRecord || !selectedBlock) return false;
    
    // Check match of content attributes
    const matchDiagnosis = selectedRecord.diagnosis === selectedBlock.data.diagnosis;
    const matchPrescription = selectedRecord.prescription === selectedBlock.data.prescription;
    const matchPatient = selectedRecord.patientId === selectedBlock.data.patientId;
    const matchHash = selectedRecord.blockHash === selectedBlock.hash;

    return matchDiagnosis && matchPrescription && matchPatient && matchHash;
  };

  const selectedIsValid = isRecordValid();

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto flex-1 overflow-y-auto" id="verify-records-view">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" id="verify-header">
        <div className="space-y-0.5">
          <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-sky-600" />
            <span>Thẩm Tra Minh Bạch Hồ Sơ (Live Audit)</span>
          </h2>
          <p className="text-xs text-slate-400">Kiểm tra tính nhất quán toàn vẹn giữa dữ liệu bệnh lý thực tế trong CSDL và chuỗi hashes Blockchain.</p>
        </div>

        <button
          onClick={handleAuditVerify}
          id="btn-re-verify-ledger"
          className="flex items-center justify-center gap-1.5 px-4-py-2 bg-white hover:bg-slate-50 text-slate-750 px-4 py-2.0 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold select-none cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5 text-sky-600 animate-spin" />
          <span>Tái Kiểm Tra Sổ Cái</span>
        </button>
      </div>

      {/* Audit Banner Status Card */}
      {auditResult && (
        <div className={`p-5 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
          auditResult.isValid 
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
            : 'bg-rose-50 border-rose-200 text-rose-850'
        }`} id="verify-audit-banner">
          <div className="flex items-start gap-4">
            <div className={`p-2.5 rounded-xl mt-0.5 ${auditResult.isValid ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>
              {auditResult.isValid ? <ShieldCheck className="w-6 h-6" /> : <ShieldAlert className="w-6 h-6 animate-bounce" />}
            </div>
            <div className="space-y-1 text-left">
              <h3 className="text-base font-bold">
                {auditResult.isValid 
                  ? 'KẾT QUẢ AUDIT: TOÀN BỘ SỔ CÁI BLOCKCHAIN HỢP LỆ VÀ NGUYÊN VẸN' 
                  : 'CẢNH BÁO AN NINH: SỔ CÁI BỊ SAI LỆCH DỮ LIỆU!'
                }
              </h3>
              <p className="text-xs text-slate-650 max-w-3xl leading-relaxed">
                {auditResult.isValid 
                  ? 'Mọi liên kết khối từ Genesis Block đến các khối bệnh án hiện tại đều có hàm băm ròng trùng khớp 100%. Cơ sở dữ liệu sạch không chứa dấu hiệu chỉnh sửa ngoại vi.' 
                  : 'Hệ thống đã phát hiện chênh lệch nghiêm trọng! Dữ liệu gốc trong hồ sơ bệnh án cơ sở dữ liệu đã bị sửa đổi trái phép bằng can thiệp ngoài, lệch khỏi mã băm SHA256 tương ứng đã lưu trong Block.'
                }
              </p>
            </div>
          </div>
          <div className="text-xs font-mono font-bold uppercase tracking-widest px-3.5 py-2 rounded-xl bg-white border self-start md:self-auto border-black/10">
            {auditResult.isValid ? 'Status: VALID' : 'Status: INVALID'}
          </div>
        </div>
      )}

      {/* Main Panel splitting selector and details */}
      {loading ? (
        <div className="py-20 text-center text-slate-400">Đang quét hệ thống xác thực...</div>
      ) : records.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6" id="verify-panel-grid">
          
          {/* Left panel: Patient records list */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 lg:col-span-2 space-y-4" id="verify-selector-list">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-800">Chọn Hồ Sơ Đố Chiếu</h3>
              <p className="text-[10px] text-slate-400">Danh sách các ca khám mật lý hiện có trên sảnh mạng.</p>
            </div>

            <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1" id="verify-records-mini-list">
              {records.map((rec) => (
                <div
                  key={rec.id}
                  onClick={() => {
                    setSelectedRecordId(rec.id);
                    setHackSuccessMessage(null);
                  }}
                  id={`verify-item-${rec.id}`}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                    selectedRecordId === rec.id
                      ? 'border-sky-500 bg-sky-50/40 font-semibold'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                    <span>Block Index: #{rec.blockIndex}</span>
                    <span>PK: {rec.id.slice(0, 8)}...</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-800 mt-1">{rec.patientName}</h4>
                  <p className="text-[11px] text-slate-500 truncate mt-1">{rec.diagnosis}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right panel: Inspection & Tampering Panel */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs lg:col-span-3 p-5 flex flex-col space-y-4" id="verify-inspection-workspace">
            {selectedRecord ? (
              <>
                {/* Tabs */}
                <div className="flex border-b border-slate-100" id="verify-details-tabs">
                  <button
                    onClick={() => setActiveTab('info')}
                    className={`pb-2.5 px-4 text-xs font-bold transition-colors border-b-2 cursor-pointer ${
                      activeTab === 'info'
                        ? 'border-sky-600 text-sky-700'
                        : 'border-transparent text-slate-505 text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    Xem & Đối Soát (Auditor)
                  </button>

                  {user?.role !== 'patient' && (
                    <button
                      onClick={() => setActiveTab('tamper')}
                      id="tab-tamper-sim"
                      className={`pb-2.5 px-4 text-xs font-bold transition-colors border-b-2 cursor-pointer flex items-center gap-1.5 ${
                        activeTab === 'tamper'
                          ? 'border-rose-500 text-rose-700'
                          : 'border-transparent text-slate-505 text-slate-400 hover:text-slate-650'
                      }`}
                    >
                      <Terminal className="w-3.5 h-3.5" />
                      <span>Giả lập Hack (Tamper DB)</span>
                    </button>
                  )}
                </div>

                {activeTab === 'info' ? (
                  <div className="space-y-4 text-xs flex-1" id="inspection-content-info">
                    {/* Visual status bar for SELECTED record validation */}
                    <div className={`p-4 rounded-xl border flex items-center justify-between ${
                      selectedIsValid 
                        ? 'bg-emerald-50 border-emerald-150 text-emerald-800' 
                        : 'bg-rose-50 border-rose-200 text-rose-800'
                    }`} id="selected-spec-status">
                      <div className="flex items-center gap-2.5">
                        {selectedIsValid ? (
                          <CheckCircle className="w-5 h-5 text-emerald-500" />
                        ) : (
                          <AlertOctagon className="w-5 h-5 text-rose-500 animate-bounce" />
                        )}
                        <div>
                          <p className="font-bold">Hồ sơ: {selectedIsValid ? 'HỢP LỆ (MATCH)' : 'BỊ SỬA ĐỒI TRÁI PHÉP!'}</p>
                          <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                            {selectedIsValid 
                              ? 'Dữ liệu CSDL trùng khớp hàm băm vật lý Blockchain' 
                              : 'Kiểm tra thất bại - Nội dung bệnh án đã bị tẩy xóa trái phép!'
                            }
                          </p>
                        </div>
                      </div>
                      <span className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-md bg-white border ${
                        selectedIsValid ? 'border-emerald-200 text-emerald-700' : 'border-rose-200 text-rose-700'
                      }`}>
                        {selectedIsValid ? 'VALID' : 'INVALID'}
                      </span>
                    </div>

                    {/* Side-by-Side comparison */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="inspection-compare-grid">
                      
                      {/* Database attributes */}
                      <div className="p-4 rounded-xl border border-slate-200 space-y-2.5 bg-slate-50/50">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider font-mono">Dữ liệu CSDL hiện tại</span>
                          <span className="text-[10px] font-mono text-slate-400">Database</span>
                        </div>
                        
                        <div className="space-y-2">
                          <div>
                            <span className="text-[9px] text-slate-400 block font-bold">Chẩn đoán (Diagnosis):</span>
                            <p className="text-slate-800 font-medium pl-1.5 border-l border-slate-300 max-h-[60px] overflow-y-auto leading-tight">{selectedRecord.diagnosis}</p>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-400 block font-bold">Đơn dược (Prescription):</span>
                            <p className="text-slate-800 font-medium pl-1.5 border-l border-slate-300 max-h-[60px] overflow-y-auto leading-tight">{selectedRecord.prescription}</p>
                          </div>
                          <div className="pt-2 border-t border-slate-200/60 font-mono text-[9px] text-slate-500">
                            Hash trong record: <span className="text-slate-800">{selectedRecord.blockHash.slice(0, 16)}...</span>
                          </div>
                        </div>
                      </div>

                      {/* Blockchain block attributes */}
                      <div className="p-4 rounded-xl border border-sky-200 bg-sky-50/15 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] uppercase font-bold text-sky-700 tracking-wider font-mono">Gốc khối Blockchain</span>
                          <span className="text-[10px] font-mono text-sky-600 font-medium">Immutable Block</span>
                        </div>

                        {selectedBlock ? (
                          <div className="space-y-2">
                            <div>
                              <span className="text-[9px] text-sky-600 block font-bold">Chẩn đoán khối ghi:</span>
                              <p className={`text-slate-800 font-medium pl-1.5 border-l border-sky-400 max-h-[60px] overflow-y-auto leading-tight ${
                                selectedRecord.diagnosis !== selectedBlock.data.diagnosis ? 'bg-rose-100/50 text-rose-900 font-bold px-1 rounded' : ''
                              }`}>
                                {selectedBlock.data.diagnosis}
                              </p>
                            </div>
                            <div>
                              <span className="text-[9px] text-sky-600 block font-bold">Đơn dược khối ghi:</span>
                              <p className={`text-slate-800 font-medium pl-1.5 border-l border-sky-400 max-h-[60px] overflow-y-auto leading-tight ${
                                selectedRecord.prescription !== selectedBlock.data.prescription ? 'bg-rose-100/50 text-rose-900 font-bold px-1 rounded' : ''
                              }`}>
                                {selectedBlock.data.prescription}
                              </p>
                            </div>
                            <div className="pt-2 border-t border-sky-200/60 font-mono text-[9px] text-sky-750">
                              Hash thực tế khối: <span className="text-sky-850 font-bold">{selectedBlock.hash.slice(0, 16)}...</span>
                            </div>
                          </div>
                        ) : (
                          <p className="text-[10px] text-rose-500 font-bold">Không tìm thấy khối Blockchain tương ứng!</p>
                        )}
                      </div>
                    </div>

                    {/* Educational explanation context */}
                    <div className="p-3.5 bg-yellow-50 rounded-xl border border-yellow-200 text-yellow-800" id="verify-edu-card">
                      <h4 className="font-bold flex items-center gap-1 text-[11px] mb-1">
                        <HelpCircle className="w-3.5 h-3.5 text-yellow-600" />
                        <span>Nguyên lý bảo mật mã hóa</span>
                      </h4>
                      <p className="text-[10px] text-yellow-700 leading-relaxed">
                        Do mã Hash của khối được tạo bằng cách tính toán <code>SHA256(index + timestamp + data + previousHash)</code>, bất kỳ một dấu byte, dấu cách hay chỉnh sửa trực tiếp nào ở DB (như chỉnh sửa chẩn đoán hay thay tên thuốc) sẽ khiến băm thực tế lệch xa so với băm của khối. Blockchain lập tức phát hiện sự thiếu đồng đều này để phủ nhận tính hợp lệ.
                      </p>
                    </div>

                  </div>
                ) : (
                  /* SIMULATE TAMPER ATTACK PANEL */
                  <div className="space-y-4 text-xs flex-1 animate-in slide-in-from-right duration-150" id="inspection-content-tamper">
                    <div className="p-3.5 bg-slate-900 text-slate-350 border border-slate-700 rounded-xl font-mono text-[10px]" id="hacker-intro-card">
                      <p className="text-rose-400 font-bold items-center gap-1.5 flex mb-1.5">
                        <Terminal className="w-4 h-4 animate-pulse" />
                        <span>HACKER ATTACK DECK (GIẢ LẬP TẤN CÔNG)</span>
                      </p>
                      <p className="leading-relaxed">
                        Màn kiểm tra này cho phép quý thầy cô và các lập trình viên đóng vai tin tặc xâm nhập vào máy chủ dữ liệu. Bạn có thể sửa trực tiếp nội dung chẩn đoán trong CSDL SQL/NoSQL truyền thống mà không chạy qua Ledger khai thác. Nhấp nút ghi để kiểm nghiệm xem sổ cái Blockchain xử lý tình huống như thế nào.
                      </p>
                    </div>

                    {hackSuccessMessage && (
                      <div className="p-3 bg-emerald-900/40 border border-emerald-500 text-emerald-200 rounded-lg text-xs font-bold leading-relaxed shadow flex items-center gap-1.5 animate-pulse">
                        <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        <span>{hackSuccessMessage}</span>
                      </div>
                    )}

                    <form onSubmit={handleSimulateTamper} className="space-y-3" id="tamper-form">
                      {/* Select target disease text */}
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                          Nội dung sửa trộm Chẩn Đoán (Tamper Diagnosis)
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={hackDiagnosis}
                          onChange={(e) => {
                            setHackDiagnosis(e.target.value);
                            setHackSuccessMessage(null);
                          }}
                          placeholder={`Thay đổi thành ví dụ: "Bệnh nhân hoàn toàn bình thường, khỏe mạnh..." để giả mạo.`}
                          className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-rose-500"
                        />
                      </div>

                      {/* Select target prescription text */}
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                          Nội dung tráo đổi Đơn Thuốc (Tamper Prescription)
                        </label>
                        <textarea
                          rows={2}
                          value={hackPrescription}
                          onChange={(e) => {
                            setHackPrescription(e.target.value);
                            setHackSuccessMessage(null);
                          }}
                          placeholder="Thay đổi thành đơn thuốc đắt tiền hoặc thuốc giả..."
                          className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-rose-500"
                        />
                      </div>

                      <div className="flex items-center justify-end pt-3 border-t border-slate-100 gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setHackDiagnosis(selectedRecord.diagnosis);
                            setHackPrescription(selectedRecord.prescription);
                          }}
                          className="px-4 py-2 text-xs text-slate-600 bg-slate-100 hover:bg-slate-250 hover:bg-slate-200 rounded-lg font-semibold cursor-pointer"
                        >
                          Điền dữ liệu gốc
                        </button>
                        <button
                          id="btn-execute-hack"
                          type="submit"
                          className="px-4 py-2 text-xs text-white bg-rose-600 hover:bg-rose-500 rounded-lg font-bold flex items-center gap-1 cursor-pointer transition-all hover:translate-y-[-0.5px]"
                        >
                          <PlayCircle className="w-4 h-4" />
                          <span>Ghi đè DB (Hack CSDL)</span>
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </>
            ) : (
              <p className="text-slate-400 text-xs text-center py-20">Hãy chọn một hồ sơ bệnh án bên trái để tiến hành thẩm định.</p>
            )}
          </div>

        </div>
      ) : (
        <div className="py-20 text-center text-slate-400 bg-white rounded-2xl border border-slate-200">
          Chưa có hồ sơ bệnh lý nào trên chuỗi khối để chạy kiểm toán. Hãy tạo chẩn đoán trước!
        </div>
      )}

    </div>
  );
}
