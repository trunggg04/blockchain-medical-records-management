/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  Edit3, 
  Trash2, 
  ChevronRight, 
  Calendar, 
  MapPin, 
  UserPlus, 
  Eye, 
  X,
  AlertCircle
} from 'lucide-react';
import api from '../lib/api';
import { User, Patient } from '../types';

interface PatientsProps {
  user: User | null;
}

export default function Patients({ user }: PatientsProps) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Form states (Add/Edit Modal)
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [currentId, setCurrentId] = useState<string | null>(null);

  // Fields
  const [fullname, setFullname] = useState('');
  const [birthday, setBirthday] = useState('');
  const [gender, setGender] = useState('Nam');
  const [address, setAddress] = useState('');

  const loadPatients = async () => {
    setLoading(true);
    try {
      const response = await api.get('/patients');
      setPatients(response.data);
    } catch (err) {
      console.error('Cannot load patients: ', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, [user]);

  const handleOpenAdd = () => {
    setIsEditing(false);
    setFullname('');
    setBirthday('1990-01-01');
    setGender('Nam');
    setAddress('');
    setFormError(null);
    setShowModal(true);
  };

  const handleOpenEdit = (patient: Patient) => {
    setIsEditing(true);
    setCurrentId(patient.id);
    setFullname(patient.fullname);
    setBirthday(patient.birthday);
    setGender(patient.gender);
    setAddress(patient.address);
    setFormError(null);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullname || !birthday || !gender || !address) {
      setFormError('Vui lòng điền đầy đủ tất cả các trường.');
      return;
    }

    try {
      if (isEditing && currentId) {
        await api.put(`/patients/${currentId}`, { fullname, birthday, gender, address });
      } else {
        await api.post('/patients', { fullname, birthday, gender, address });
      }
      setShowModal(false);
      loadPatients();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Có lỗi xảy ra khi lưu bệnh lý.');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa hồ sơ của bệnh nhân "${name}" không?`)) {
      return;
    }
    try {
      await api.delete(`/patients/${id}`);
      loadPatients();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Lỗi khi xóa.');
    }
  };

  const filteredPatients = patients.filter(p => 
    p.fullname.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto flex-1 overflow-y-auto" id="patients-view-container">
      
      {/* Header and Add button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" id="patients-header-bar">
        <div className="space-y-0.5">
          <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-sky-600" />
            <span>Danh Sách Người Bệnh</span>
          </h2>
          <p className="text-xs text-slate-400">Xem, chỉnh sửa, đăng ký hồ sơ cơ bản cho các bệnh nhân tại phòng khám.</p>
        </div>

        {user?.role !== 'patient' && (
          <button
            onClick={handleOpenAdd}
            id="btn-add-patient"
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl shadow-sm text-sm font-semibold transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Khai báo bệnh nhân mới</span>
          </button>
        )}
      </div>

      {/* Searhbar panel */}
      {user?.role !== 'patient' && (
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center" id="patients-filters">
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="w-4 h-4 text-slate-400" />
            </div>
            <input
              type="text"
              id="patients-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 text-xs focus:outline-none focus:ring-1 focus:ring-sky-500 focus:bg-white"
              placeholder="Tìm bệnh nhân bằng họ tên, địa chỉ cư trú..."
            />
          </div>
        </div>
      )}

      {/* Main Table section */}
      {loading ? (
        <div className="py-20 text-center text-slate-400">Đang tải cơ sở dữ liệu bệnh nhân...</div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden" id="patients-table-container">
          {filteredPatients.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse" id="table-patients-list">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-slate-400 uppercase text-[10px] tracking-wider font-mono">
                    <th className="py-3 px-6">Mã Bệnh Nhân</th>
                    <th className="py-3 px-6">Họ Tên Quý Danh</th>
                    <th className="py-3 px-6">Ngày Sinh</th>
                    <th className="py-3 px-6">Giới Tính</th>
                    <th className="py-3 px-6">Địa Chỉ Thực Tế</th>
                    <th className="py-3 px-6">Ngày Tạo Hồ Sơ</th>
                    {user?.role !== 'patient' && (
                      <th className="py-3 px-6 text-right">Thao Tác</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredPatients.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-6 font-mono text-slate-500 font-semibold">
                        {p.id.slice(0, 15)}
                      </td>
                      <td className="py-4 px-6 font-bold text-slate-800">
                        {p.fullname}
                      </td>
                      <td className="py-4 px-6 text-slate-600">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {p.birthday}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-block px-2.5 py-1 rounded-full font-medium ${
                          p.gender === 'Nam'
                            ? 'bg-sky-50 text-sky-700'
                            : p.gender === 'Nữ'
                              ? 'bg-rose-50 text-rose-750'
                              : 'bg-slate-100 text-slate-600'
                        }`}>
                          {p.gender}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-500 max-w-xs truncate" title={p.address}>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          {p.address}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-400">
                        {new Date(p.createdAt).toLocaleDateString('vi-VN')}
                      </td>
                      {user?.role !== 'patient' && (
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-1.5" id={`actions-${p.id}`}>
                            {/* Edit */}
                            <button
                              onClick={() => handleOpenEdit(p)}
                              id={`btn-edit-${p.id}`}
                              className="p-1.5 text-slate-500 bg-slate-50 hover:bg-sky-50 hover:text-sky-600 rounded-lg border border-slate-200/60 transition-colors cursor-pointer"
                              title="Sửa thông tin cơ bản"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            
                            {/* Delete (Admin only) */}
                            {user?.role === 'admin' && (
                              <button
                                onClick={() => handleDelete(p.id, p.fullname)}
                                id={`btn-delete-${p.id}`}
                                className="p-1.5 text-slate-500 bg-slate-50 hover:bg-rose-50 hover:text-rose-600 rounded-lg border border-slate-200/60 transition-colors cursor-pointer"
                                title="Xóa bệnh nhân"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-16 text-center text-slate-400">
              Không tìm thấy bệnh nhân nào khớp với từ khóa tìm kiếm.
            </div>
          )}
        </div>
      )}

      {/* CRUD Add/Edit Modal overlay */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 transition-opacity" id="patients-modal-backdrop">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in duration-100">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-800">
                {isEditing ? 'Sửa Thông Tin Bệnh Nhân' : 'Khai Báo Bệnh Nhân Mới'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4" id="patient-crud-form">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-100 text-rose-700 rounded-lg text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  Họ và Tên đầy đủ
                </label>
                <input
                  type="text"
                  required
                  value={fullname}
                  onChange={(e) => setFullname(e.target.value)}
                  className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:bg-white"
                  placeholder="Ví dụ: Nguyễn Văn An"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    Ngày sinh (YYYY-MM-DD)
                  </label>
                  <input
                    type="date"
                    required
                    value={birthday}
                    onChange={(e) => setBirthday(e.target.value)}
                    className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    Giới tính
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:bg-white"
                  >
                    <option value="Nam">Nam</option>
                    <option value="Nữ">Nữ</option>
                    <option value="Khác">Khác</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  Địa Chỉ Cư Trú
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:bg-white"
                  placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/TP"
                />
              </div>

              {/* Action buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 border border-sky-600 rounded-lg transition-colors cursor-pointer"
                >
                  {isEditing ? 'Cập Nhật Hồ Sơ' : 'Lưu Danh Bản'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
