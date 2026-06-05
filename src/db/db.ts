/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { User, Patient, MedicalRecord, Block } from '../types';
import { Blockchain } from '../blockchain/blockchain';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

interface DatabaseSchema {
  users: User[];
  patients: Patient[];
  medicalRecords: MedicalRecord[];
  blockchain: Block[];
}

// Ensure the data directory and db.json exist
function initDatabase(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (fs.existsSync(DB_FILE)) {
    try {
      const existingData = fs.readFileSync(DB_FILE, 'utf8');
      return JSON.parse(existingData);
    } catch (e) {
      console.error("Lỗi đọc db.json, tiến hành khởi tạo mới:", e);
    }
  }

  // Generate seed data
  const users: User[] = [
    {
      id: 'admin-id-1',
      fullname: 'Administrator Hệ Thống',
      email: 'admin@blockchainmedical.vn',
      password: bcrypt.hashSync('admin123', 10),
      role: 'admin'
    },
    {
      id: 'doctor-id-1',
      fullname: 'BS. Nguyễn Minh Hùng',
      email: 'doctor_hung@blockchainmedical.vn',
      password: bcrypt.hashSync('doctor123', 10),
      role: 'doctor'
    },
    {
      id: 'patient-id-an',
      fullname: 'Nguyễn Văn An',
      email: 'patient_an@blockchainmedical.vn',
      password: bcrypt.hashSync('patient123', 10),
      role: 'patient'
    },
    {
      id: 'patient-id-binh',
      fullname: 'Trần Thị Bình',
      email: 'patient_binh@blockchainmedical.vn',
      password: bcrypt.hashSync('patient123', 10),
      role: 'patient'
    }
  ];

  const patients: Patient[] = [
    {
      id: 'patient-id-an',
      fullname: 'Nguyễn Văn An',
      birthday: '1990-05-15',
      gender: 'Nam',
      address: '123 Đường Lê Lợi, Quận 1, TP. Hồ Chí Minh',
      createdAt: new Date('2026-05-01T08:00:00Z').toISOString()
    },
    {
      id: 'patient-id-binh',
      fullname: 'Trần Thị Bình',
      birthday: '1985-08-22',
      gender: 'Nữ',
      address: '456 Đường Nguyễn Huệ, Quận Hoàng Mai, Hà Nội',
      createdAt: new Date('2026-05-10T10:30:00Z').toISOString()
    }
  ];

  // Initialize blockchain
  const bc = new Blockchain(); // Starts with Genesis Block (index 0)

  // Seed Record 1 for Patient An
  const rec1Id = 'record-id-1';
  const rec1Data = {
    recordId: rec1Id,
    patientId: 'patient-id-an',
    patientName: 'Nguyễn Văn An',
    diagnosis: 'Viêm dạ dày cấp tính, trào ngược thực quản độ A',
    prescription: 'Esomeprazole 40mg (Uống sáng 1v trước ăn), Gaviscon (Ngày 3 gói sau ăn)',
    testResult: 'Nội soi dạ dày phát hiện hang vị sung huyết phù nề nhẹ. HP Âm Tính.',
    notes: 'Tránh ăn đồ cay nóng, chất kích thích, nước có ga. Tái khám sau 2 tuần.',
    timestamp: new Date('2026-05-15T09:00:00Z').toISOString()
  };
  const block1 = bc.createBlock(rec1Data);

  // Seed Record 2 for Patient Binh
  const rec2Id = 'record-id-2';
  const rec2Data = {
    recordId: rec2Id,
    patientId: 'patient-id-binh',
    patientName: 'Trần Thị Bình',
    diagnosis: 'Tăng huyết áp vô căn độ 2, rối loạn lipid máu',
    prescription: 'Amlodipine 5mg (1 viên uống sáng), Atorvastatin 10mg (1 viên uống tối)',
    testResult: 'Huyết áp đo tại phòng khám 150/90 mmHg. Cholesterol toàn phần: 6.2 mmol/L.',
    notes: 'Ăn nhạt, vận động nhẹ nhàng đi bộ 30 phút mỗi ngày. Tái khám theo chế độ định kỳ hằng tháng.',
    timestamp: new Date('2026-05-20T14:30:00Z').toISOString()
  };
  const block2 = bc.createBlock(rec2Data);

  const medicalRecords: MedicalRecord[] = [
    {
      id: rec1Id,
      patientId: 'patient-id-an',
      patientName: 'Nguyễn Văn An',
      diagnosis: rec1Data.diagnosis,
      prescription: rec1Data.prescription,
      testResult: rec1Data.testResult,
      notes: rec1Data.notes,
      createdAt: rec1Data.timestamp,
      blockHash: block1.hash,
      previousHash: block1.previousHash,
      blockIndex: block1.index
    },
    {
      id: rec2Id,
      patientId: 'patient-id-binh',
      patientName: 'Trần Thị Bình',
      diagnosis: rec2Data.diagnosis,
      prescription: rec2Data.prescription,
      testResult: rec2Data.testResult,
      notes: rec2Data.notes,
      createdAt: rec2Data.timestamp,
      blockHash: block2.hash,
      previousHash: block2.previousHash,
      blockIndex: block2.index
    }
  ];

  const dbData: DatabaseSchema = {
    users,
    patients,
    medicalRecords,
    blockchain: bc.getBlockchain()
  };

  fs.writeFileSync(DB_FILE, JSON.stringify(dbData, null, 2), 'utf8');
  return dbData;
}

// Singleton database driver
class FileDatabase {
  private data: DatabaseSchema;

  constructor() {
    this.data = initDatabase();
  }

  private save() {
    fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf8');
  }

  // Users
  getUsers(): User[] {
    return this.data.users;
  }

  getUserById(id: string): User | undefined {
    return this.data.users.find(u => u.id === id);
  }

  getUserByEmail(email: string): User | undefined {
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  createUser(user: User): User {
    this.data.users.push(user);
    this.save();
    return user;
  }

  // Patients
  getPatients(): Patient[] {
    return this.data.patients;
  }

  getPatientById(id: string): Patient | undefined {
    return this.data.patients.find(p => p.id === id);
  }

  createPatient(patient: Patient): Patient {
    this.data.patients.push(patient);
    this.save();
    return patient;
  }

  updatePatient(id: string, updatedFields: Partial<Patient>): Patient | undefined {
    const idx = this.data.patients.findIndex(p => p.id === id);
    if (idx === -1) return undefined;
    this.data.patients[idx] = { ...this.data.patients[idx], ...updatedFields };
    this.save();
    return this.data.patients[idx];
  }

  deletePatient(id: string): boolean {
    const idx = this.data.patients.findIndex(p => p.id === id);
    if (idx === -1) return false;
    this.data.patients.splice(idx, 1);
    this.save();
    return true;
  }

  // MedicalRecords
  getMedicalRecords(): MedicalRecord[] {
    return this.data.medicalRecords;
  }

  getMedicalRecordById(id: string): MedicalRecord | undefined {
    return this.data.medicalRecords.find(r => r.id === id);
  }

  createMedicalRecord(record: MedicalRecord): MedicalRecord {
    this.data.medicalRecords.push(record);
    this.save();
    return record;
  }

  updateMedicalRecordDirectly(id: string, updatedFields: Partial<MedicalRecord>): MedicalRecord | undefined {
    // This method bypasses blockchain recalculation, enabling "Tamper Case Simulation"
    const idx = this.data.medicalRecords.findIndex(r => r.id === id);
    if (idx === -1) return undefined;
    this.data.medicalRecords[idx] = { ...this.data.medicalRecords[idx], ...updatedFields };
    this.save();
    return this.data.medicalRecords[idx];
  }

  deleteMedicalRecord(id: string): boolean {
    const idx = this.data.medicalRecords.findIndex(r => r.id === id);
    if (idx === -1) return false;
    this.data.medicalRecords.splice(idx, 1);
    this.save();
    return true;
  }

  // Blockchain access
  getBlockchain(): Block[] {
    return this.data.blockchain;
  }

  saveBlockchain(chain: Block[]) {
    this.data.blockchain = chain;
    this.save();
  }

  /**
   * Appends block and saves
   */
  addBlock(block: Block) {
    this.data.blockchain.push(block);
    this.save();
  }

  /**
   * Resets the entire state (helpful for sandbox testing or starting clean)
   */
  resetToDefault() {
    fs.unlinkSync(DB_FILE);
    this.data = initDatabase();
  }
}

export const db = new FileDatabase();
