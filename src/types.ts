/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'admin' | 'doctor' | 'patient';

export interface User {
  id: string;
  fullname: string;
  email: string;
  password?: string; // Optional so we don't accidentally send hashes to clients
  role: UserRole;
}

export interface Patient {
  id: string;
  fullname: string;
  birthday: string;
  gender: string;
  address: string;
  createdAt: string;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  patientName: string;
  diagnosis: string;
  prescription: string;
  testResult: string;
  notes: string;
  createdAt: string;
  blockHash: string;
  previousHash: string;
  blockIndex: number;
}

export interface Block {
  index: number;
  timestamp: string;
  data: {
    recordId: string;
    patientId: string;
    patientName: string;
    diagnosis: string;
    prescription: string;
    testResult: string;
    notes: string;
    timestamp: string;
  };
  previousHash: string;
  hash: string;
}

export interface BlockchainState {
  chain: Block[];
  isValid: boolean;
}
