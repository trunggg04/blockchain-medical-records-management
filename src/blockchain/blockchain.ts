/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import crypto from 'crypto';
import { Block } from '../types';

export class Blockchain {
  chain: Block[];

  constructor(chain?: Block[]) {
    if (chain && chain.length > 0) {
      this.chain = JSON.parse(JSON.stringify(chain)); // Deep copy
    } else {
      this.chain = [this.createGenesisBlock()];
    }
  }

  private createGenesisBlock(): Block {
    const genesisData = {
      recordId: 'genesis-id',
      patientId: 'genesis-patient',
      patientName: 'Hệ Thống',
      diagnosis: 'Khởi tạo Blockchain Hệ thống Bệnh án',
      prescription: 'N/A',
      testResult: 'N/A',
      notes: 'Khối nguyên thủy (Genesis Block) - Khởi chạy mạng lưới',
      timestamp: '2026-06-05T17:00:00.000Z'
    };
    const timestamp = '2026-06-05T17:00:00.000Z';
    const previousHash = '0';
    const hash = this.calculateHash(0, timestamp, genesisData, previousHash);

    return {
      index: 0,
      timestamp,
      data: genesisData,
      previousHash,
      hash
    };
  }

  public calculateHash(index: number, timestamp: string, data: any, previousHash: string): string {
    return crypto
      .createHash('sha256')
      .update(index + timestamp + JSON.stringify(data) + previousHash)
      .digest('hex');
  }

  public getLatestBlock(): Block {
    return this.chain[this.chain.length - 1];
  }

  public createBlock(data: any): Block {
    const latestBlock = this.getLatestBlock();
    const index = latestBlock.index + 1;
    const timestamp = new Date().toISOString();
    const previousHash = latestBlock.hash;
    const hash = this.calculateHash(index, timestamp, data, previousHash);

    const newBlock: Block = {
      index,
      timestamp,
      data,
      previousHash,
      hash
    };

    this.chain.push(newBlock);
    return newBlock;
  }

  /**
   * Validates the integrity of the blockchain.
   * If medicalRecords are supplied, it also ensures that the actual records in the DB 
   * match the block data. This detects if an attacker has directly edited a medical record in the DB.
   */
  public validateChain(medicalRecords?: any[]): boolean {
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      // 1. Re-calculate SHA256 of the block and verify it hasn't been altered
      const calculatedHash = this.calculateHash(
        currentBlock.index,
        currentBlock.timestamp,
        currentBlock.data,
        currentBlock.previousHash
      );

      if (currentBlock.hash !== calculatedHash) {
        return false;
      }

      // 2. Verify previous-hash linkage
      if (currentBlock.previousHash !== previousBlock.hash) {
        return false;
      }

      // 3. Verify content matching if medical records database is supplied
      if (medicalRecords) {
        const matchingRecord = medicalRecords.find(r => r.id === currentBlock.data.recordId);
        if (!matchingRecord) {
          return false; // DB record was deleted but block is still in chain
        }
        
        // Check if DB record has been tampered with
        if (
          matchingRecord.patientId !== currentBlock.data.patientId ||
          matchingRecord.diagnosis !== currentBlock.data.diagnosis ||
          matchingRecord.prescription !== currentBlock.data.prescription ||
          matchingRecord.testResult !== currentBlock.data.testResult ||
          matchingRecord.notes !== currentBlock.data.notes
        ) {
          return false; // Tampered medical record in secondary databases!
        }
      }
    }
    return true;
  }

  public getBlockchain(): Block[] {
    return this.chain;
  }
}
export function calculateHash(index: number, timestamp: string, data: any, previousHash: string): string {
  return crypto
    .createHash('sha256')
    .update(index + timestamp + JSON.stringify(data) + previousHash)
    .digest('hex');
}
