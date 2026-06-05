/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/db';
import { Blockchain } from './src/blockchain/blockchain';
import { User, Patient, MedicalRecord, UserRole } from './src/types';

// Types extension for Express Request
interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    fullname: string;
    role: UserRole;
  };
}

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'blockchain-medical-secret-key-2026';

// Body Parser Middleware
app.use(express.json());

// Auth Middleware
const authenticateJWT = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    jwt.verify(token, JWT_SECRET, (err, decoded: any) => {
      if (err) {
         res.status(403).json({ message: 'Lỗi xác thực Token, vui lòng đăng nhập lại.' });
         return;
      }
      req.user = decoded;
      next();
    });
  } else {
     res.status(401).json({ message: 'Yêu cầu Token xác thực trong Header Authorization.' });
  }
};

// Role Checking Middleware
const requireRoles = (roles: UserRole[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
       res.status(403).json({ message: 'Bạn không có quyền thực hiện hành động này.' });
       return;
    }
    next();
  };
};

// API: Authentication
app.post('/api/auth/register', (req: Request, res: Response): void => {
  const { fullname, email, password, role } = req.body;

  if (!fullname || !email || !password || !role) {
    res.status(400).json({ message: 'Vui lòng cung cấp đầy đủ thông tin: họ tên, email, mật khẩu và vai trò.' });
    return;
  }

  const existingUser = db.getUserByEmail(email);
  if (existingUser) {
    res.status(400).json({ message: 'Email đã tồn tại trên hệ thống.' });
    return;
  }

  const userId = 'user-gen-' + Date.now();
  const hashedPassword = bcrypt.hashSync(password, 10);
  
  const newUser: User = {
    id: userId,
    fullname,
    email,
    password: hashedPassword,
    role: role as UserRole
  };

  db.createUser(newUser);

  // If registering as a Patient, automatically seed a Patient profile
  if (role === 'patient') {
    const patientProfile: Patient = {
      id: userId, // Keep same ID for simplicity
      fullname,
      birthday: '1995-01-01', // Placeholder
      gender: 'Chưa cập nhật',
      address: 'Chưa cập nhật',
      createdAt: new Date().toISOString()
    };
    db.createPatient(patientProfile);
  }

  // Generate Token
  const token = jwt.sign(
    { id: newUser.id, email: newUser.email, fullname: newUser.fullname, role: newUser.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.status(201).json({
    token,
    user: { id: newUser.id, fullname: newUser.fullname, email: newUser.email, role: newUser.role }
  });
});

app.post('/api/auth/login', (req: Request, res: Response): void => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ message: 'Vui lòng điền email và mật khẩu.' });
    return;
  }

  const user = db.getUserByEmail(email);
  if (!user || !user.password) {
    res.status(401).json({ message: 'Tài khoản không tồn tại trên hệ thống.' });
    return;
  }

  const isPasswordValid = bcrypt.compareSync(password, user.password);
  if (!isPasswordValid) {
    res.status(401).json({ message: 'Mật khẩu không chính xác.' });
    return;
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, fullname: user.fullname, role: user.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.json({
    token,
    user: { id: user.id, fullname: user.fullname, email: user.email, role: user.role }
  });
});

app.get('/api/auth/me', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  res.json({ user: req.user });
});

// API: Patients CRUD (Accessible by Doctors & Admin)
app.get('/api/patients', authenticateJWT, (req: AuthenticatedRequest, res: Response): void => {
  if (req.user?.role === 'patient') {
    // Patients can only see themselves
    const patient = db.getPatientById(req.user.id);
    res.json(patient ? [patient] : []);
    return;
  }
  res.json(db.getPatients());
});

app.get('/api/patients/:id', authenticateJWT, (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;
  if (req.user?.role === 'patient' && req.user.id !== id) {
    res.status(403).json({ message: 'Bạn không thể truy cập hồ sơ bệnh nhân khác.' });
    return;
  }
  const patient = db.getPatientById(id);
  if (!patient) {
    res.status(404).json({ message: 'Không tìm thấy bệnh nhân.' });
    return;
  }
  res.json(patient);
});

app.post('/api/patients', authenticateJWT, requireRoles(['doctor', 'admin']), (req: Request, res: Response) => {
  const { fullname, birthday, gender, address } = req.body;

  if (!fullname || !birthday || !gender || !address) {
    res.status(400).json({ message: 'Vui lòng điền đầy đủ các trường thông tin bệnh nhân.' });
    return;
  }

  const newPatient: Patient = {
    id: 'patient-gen-' + Date.now(),
    fullname,
    birthday,
    gender,
    address,
    createdAt: new Date().toISOString()
  };

  db.createPatient(newPatient);
  res.status(201).json(newPatient);
});

app.put('/api/patients/:id', authenticateJWT, requireRoles(['doctor', 'admin']), (req: Request, res: Response) => {
  const { id } = req.params;
  const { fullname, birthday, gender, address } = req.body;

  const updated = db.updatePatient(id, { fullname, birthday, gender, address });
  if (!updated) {
    res.status(404).json({ message: 'Không tìm thấy bệnh nhân để cập nhật.' });
    return;
  }
  res.json(updated);
});

app.delete('/api/patients/:id', authenticateJWT, requireRoles(['admin']), (req: Request, res: Response) => {
  const { id } = req.params;
  const deleted = db.deletePatient(id);
  if (!deleted) {
    res.status(404).json({ message: 'Không tìm thấy bệnh nhân để xóa.' });
    return;
  }
  res.json({ message: 'Xóa thông tin bệnh nhân thành công.' });
});


// API: Medical Records
app.get('/api/records', authenticateJWT, (req: AuthenticatedRequest, res: Response): void => {
  const records = db.getMedicalRecords();
  if (req.user?.role === 'patient') {
    // Patients can only see their own clinical notes
    const patientRecords = records.filter(r => r.patientId === req.user?.id);
    res.json(patientRecords);
    return;
  }
  res.json(records);
});

app.get('/api/records/:id', authenticateJWT, (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;
  const record = db.getMedicalRecordById(id);
  
  if (!record) {
    res.status(404).json({ message: 'Không tìm thấy hồ sơ bệnh án.' });
    return;
  }

  if (req.user?.role === 'patient' && record.patientId !== req.user.id) {
    res.status(403).json({ message: 'Bạn không có quyền truy cập hồ sơ bệnh án này.' });
    return;
  }

  res.json(record);
});

// Create Medical Record -> Mines appropriate Block on local Blockchain
app.post('/api/records', authenticateJWT, requireRoles(['doctor', 'admin']), (req: Request, res: Response): void => {
  const { patientId, diagnosis, prescription, testResult, notes } = req.body;

  if (!patientId || !diagnosis || !prescription || !testResult) {
    res.status(400).json({ message: 'Hồ sơ bệnh án yêu cầu đầy đủ: bệnh nhân, chẩn đoán, đơn thuốc và xét nghiệm.' });
    return;
  }

  const patient = db.getPatientById(patientId);
  if (!patient) {
    res.status(400).json({ message: 'Mã bệnh nhân không tồn tại.' });
    return;
  }

  const recordId = 'record-gen-' + Date.now();
  const timestamp = new Date().toISOString();

  // Create block configuration
  const blockData = {
    recordId,
    patientId,
    patientName: patient.fullname,
    diagnosis,
    prescription,
    testResult,
    notes: notes || '',
    timestamp
  };

  // Compile full chain from database and mine new block
  const chainData = db.getBlockchain();
  const bc = new Blockchain(chainData);
  const block = bc.createBlock(blockData);

  // Save new chain state
  db.saveBlockchain(bc.getBlockchain());

  // Save detailed record linked with block stats
  const newRecord: MedicalRecord = {
    id: recordId,
    patientId,
    patientName: patient.fullname,
    diagnosis,
    prescription,
    testResult,
    notes: notes || '',
    createdAt: timestamp,
    blockHash: block.hash,
    previousHash: block.previousHash,
    blockIndex: block.index
  };

  db.createMedicalRecord(newRecord);

  res.status(201).json({
    message: 'Tạo hồ sơ bệnh án và đóng gói khối Blockchain thành công.',
    record: newRecord,
    block
  });
});

// BACKDOOR TAMPER SIMULATION: Explicitly modifies database content to bypass security and verify validator action
app.post('/api/records/:id/tamper', authenticateJWT, requireRoles(['admin', 'doctor']), (req: Request, res: Response): void => {
  const { id } = req.params;
  const { diagnosis, prescription, testResult, notes } = req.body;

  const record = db.getMedicalRecordById(id);
  if (!record) {
    res.status(404).json({ message: 'Không tìm thấy hồ sơ bệnh án để sửa đổi.' });
    return;
  }

  const updated = db.updateMedicalRecordDirectly(id, {
    diagnosis: diagnosis || record.diagnosis,
    prescription: prescription || record.prescription,
    testResult: testResult || record.testResult,
    notes: notes || record.notes
  });

  res.json({
    message: 'CẢNH BÁO: Đã sửa đổi trực tiếp dữ liệu cơ sở dữ liệu (Database Tampered!). Khối Blockchain sẽ phát hiện không khớp.',
    record: updated
  });
});

// Blockchain: Get structure for explorer
app.get('/api/blockchain', authenticateJWT, (req: Request, res: Response) => {
  res.json(db.getBlockchain());
});

// Blockchain: Audit live status
app.get('/api/blockchain/validate', authenticateJWT, (req: Request, res: Response) => {
  const chainData = db.getBlockchain();
  const records = db.getMedicalRecords();

  const bc = new Blockchain(chainData);
  
  // Validate chain connection and match matching database attributes
  const isValid = bc.validateChain(records);

  res.json({
    isValid,
    totalBlocks: chainData.length,
    statusText: isValid ? 'VALID' : 'INVALID'
  });
});

// Debug tool: Resets system back to seeded values
app.post('/api/debug/reset', authenticateJWT, requireRoles(['admin']), (req: Request, res: Response) => {
  db.resetToDefault();
  res.json({ message: 'Hệ thống đã phục hồi về trạng thái mẫu ban đầu thành công.' });
});


// Express server hooks for Vite frontend
async function startServer() {
  // Vite server injection
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server fullstack is active on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Vấn đề khởi động server server:", err);
});
