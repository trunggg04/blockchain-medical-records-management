/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Database, 
  ArrowRight, 
  Search, 
  Cpu, 
  Link as LinkIcon, 
  Clock, 
  Blocks, 
  Boxes, 
  Code2, 
  CornerDownRight,
  Sparkles,
  RefreshCw,
  SearchCode
} from 'lucide-react';
import api from '../lib/api';
import { Block } from '../types';

export default function BlockchainExplorer() {
  const [chain, setChain] = useState<Block[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedBlockIdx, setSelectedBlockIdx] = useState<number | null>(0);

  const loadChain = async () => {
    setLoading(true);
    try {
      const res = await api.get('/blockchain');
      setChain(res.data);
      if (res.data.length > 0) {
        setSelectedBlockIdx(res.data.length - 1); // Auto-focus latest block
      }
    } catch (err) {
      console.error('Cannot load blockchain blocks: ', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChain();
  }, []);

  const filteredChain = chain.filter(block => 
    block.index.toString() === searchQuery ||
    block.hash.toLowerCase().includes(searchQuery.toLowerCase()) ||
    JSON.stringify(block.data).toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedBlock = chain.find(b => b.index === selectedBlockIdx);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto flex-1 overflow-y-auto" id="blockchain-explorer-view">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" id="explorer-header">
        <div className="space-y-0.5">
          <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <Boxes className="w-6 h-6 text-sky-600 animate-pulse" />
            <span>Blockchain Ledger Explorer</span>
          </h2>
          <p className="text-xs text-slate-400">Trình duyệt thông số và cấu trúc các khối băm trong chuỗi cơ sở dữ liệu phân tán sổ cái.</p>
        </div>

        <button
          onClick={loadChain}
          id="btn-re-load-chain"
          className="flex items-center justify-center gap-1.5 px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5 text-sky-600" />
          <span>Làm mới mạng khối</span>
        </button>
      </div>

      {/* Explorer Telemetry metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" id="explorer-telemetry">
        <div className="p-4 rounded-xl bg-white border border-slate-200 flex items-center gap-3">
          <div className="p-2 bg-indigo-50 text-indigo-650 rounded-lg">
            <Database className="w-5 h-5 text-indigo-600" />
          </div>
          <div className="text-left font-mono">
            <span className="text-[10px] text-slate-400 block font-bold font-sans uppercase">Thuật toán nền tảng</span>
            <span className="text-xs font-bold text-slate-700">SHA-256 Link Crypt</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 flex items-center gap-3">
          <div className="p-2 bg-sky-50 text-sky-650 rounded-lg">
            <Blocks className="w-5 h-5 text-sky-600" />
          </div>
          <div className="text-left font-mono">
            <span className="text-[10px] text-slate-400 block font-bold font-sans uppercase">Tổng số khối (Height)</span>
            <span className="text-xs font-bold text-slate-700">Height: #{chain.length - 1} ({chain.length} Blocks)</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 flex items-center gap-3">
          <div className="p-2 bg-emerald-50 text-emerald-650 rounded-lg">
            <LinkIcon className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-left font-mono">
            <span className="text-[10px] text-slate-400 block font-bold font-sans uppercase">Độ khó & phí gas</span>
            <span className="text-xs font-bold text-slate-700">0 Gwei (Local Free Core)</span>
          </div>
        </div>
      </div>

      {/* Search Bar for Explorer */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center" id="explorer-filter-container">
        <div className="relative flex-1 max-w-lg">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="w-4 h-4 text-slate-400" />
          </div>
          <input
            type="text"
            id="explorer-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-750 placeholder-slate-400 text-xs focus:outline-none focus:ring-1 focus:ring-sky-500 focus:bg-white"
            placeholder="Tra cứu tìm kiếm khối bằng: Index, từ bất kỳ hoặc mã Hash..."
          />
        </div>
      </div>

      {/* Main split dashboard view */}
      {loading ? (
        <div className="py-20 text-center text-slate-400">Đang quét sổ cái Blockchain...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6" id="explorer-layout-grid">
          
          {/* COLUMN LEFT: Visual flow chain list */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 lg:col-span-3 space-y-4 max-h-[560px] overflow-y-auto" id="explorer-chain-visualizer-panel">
            <h3 className="text-sm font-bold text-slate-800">Cấu trúc chuỗi khối đồ họa</h3>

            {filteredChain.length > 0 ? (
              <div className="flex flex-col gap-4 relative pl-4 border-l border-sky-400/30" id="visual-chain-flow">
                {filteredChain.map((block, idx) => {
                  const isGenesis = block.index === 0;
                  const isSelected = selectedBlockIdx === block.index;

                  return (
                    <div
                      key={block.index}
                      onClick={() => setSelectedBlockIdx(block.index)}
                      id={`block-node-${block.index}`}
                      className={`relative p-4 rounded-xl border transition-all text-left cursor-pointer ${
                        isSelected 
                          ? 'border-sky-500 ring-2 ring-sky-100 shadow' 
                          : 'border-slate-200 hover:border-slate-350 bg-white'
                      }`}
                    >
                      {/* Left vertical connector line decorator bullet */}
                      <div className={`absolute left-[-21px] top-7 w-3.5 h-3.5 rounded-full border-2 bg-white transition-colors ${
                        isGenesis 
                          ? 'border-indigo-600 bg-indigo-50' 
                          : isSelected 
                            ? 'border-sky-600 bg-sky-200' 
                            : 'border-slate-350 border-slate-400 bg-slate-100'
                      }`} />

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono ${
                            isGenesis 
                              ? 'bg-indigo-50 border border-indigo-150 text-indigo-700' 
                              : 'bg-slate-100 border border-slate-250 text-slate-600'
                          }`}>
                            {isGenesis ? 'GENESIS BLOCK' : `BLOCK #${block.index}`}
                          </span>
                        </div>
                        <span className="text-[9px] text-slate-400 font-mono inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-350" />
                          {new Date(block.timestamp).toLocaleString('vi-VN')}
                        </span>
                      </div>

                      <div className="mt-2.5 font-mono text-[10px] space-y-1.5" id={`block-hashes-${block.index}`}>
                        <div className="flex items-center gap-1 border-b border-dashed border-slate-105 pb-1">
                          <span className="text-slate-400 uppercase text-[9px] font-mono">Block Hash:</span>
                          <span className="text-slate-700 font-bold font-mono truncate max-w-[280px] sm:max-w-md">{block.hash}</span>
                        </div>
                        
                        {!isGenesis && (
                          <div className="flex items-center gap-1 pt-0.5 text-slate-400 hover:text-slate-600">
                            <span className="text-[8px] uppercase font-bold text-slate-400">Points back:</span>
                            <span className="truncate max-w-[200px] text-slate-500 font-mono text-[9px]">{block.previousHash}</span>
                          </div>
                        )}
                      </div>

                      {/* Diagnostic Summary display */}
                      <div className="mt-3 text-xs bg-slate-50 border border-slate-100/60 p-2 rounded-lg text-slate-600">
                        <span className="font-semibold block text-[10px] text-slate-400 font-mono uppercase">Hồ sơ khám chứa:</span>
                        <p className="mt-0.5 font-sans line-clamp-1 italic">{block.data.diagnosis}</p>
                      </div>

                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-slate-450 text-slate-400 text-xs text-center py-12">Không tìm thấy khối nào.</p>
            )}
          </div>

          {/* COLUMN RIGHT: Expanded Block JSON metadata */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 lg:col-span-2 text-white shadow-xl flex flex-col space-y-4 max-h-[560px] overflow-y-auto" id="explorer-block-json-inspector">
            <div className="border-b border-slate-800 pb-3" id="json-inspector-header">
              <span className="text-[10px] text-sky-400 font-mono uppercase tracking-widest font-bold">Block Decoder Panel</span>
              <h3 className="text-base font-bold text-white mt-1">Cấu trúc dữ phi cấu trúc (Block Raw Metadata)</h3>
            </div>

            {selectedBlock ? (
              <div className="space-y-4 text-xs font-mono" id="json-inspector-body">
                {/* Visual statistics */}
                <div className="grid grid-cols-2 gap-2 text-[10px] bg-slate-950 p-3 rounded-xl border border-slate-800" id="raw-stats">
                  <div>
                    <span className="text-xs text-slate-500 uppercase font-sans font-bold">Chỉ mục khối:</span>
                    <p className="text-white text-xs font-bold font-mono mt-0.5">#{selectedBlock.index}</p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 uppercase font-sans font-bold">Cỡ khối ước lượng:</span>
                    <p className="text-white text-xs font-bold font-mono mt-0.5">{JSON.stringify(selectedBlock).length} Bytes</p>
                  </div>
                </div>

                {/* Pretty printed JSON details */}
                <div className="space-y-1 text-left" id="expanded-raw-details">
                  <span className="text-[10px] font-sans font-semibold text-slate-400 uppercase">Đối tượng JSON Khối:</span>
                  <pre className="bg-slate-950 text-sky-300 p-4 rounded-xl overflow-x-auto text-[10px] border border-slate-800/80 leading-relaxed font-mono whitespace-pre shadow-inner">
                    {JSON.stringify(selectedBlock, null, 2)}
                  </pre>
                </div>

                <div className="p-3 bg-indigo-950/40 rounded-xl border border-indigo-500/20 text-indigo-200 text-[10px] font-sans" id="verifier-badge">
                  <p className="font-bold flex items-center gap-1 text-xs mb-1">
                    <Code2 className="w-4 h-4 text-indigo-400" />
                    <span>Thuật toán Kiểm định Tự phát</span>
                  </p>
                  <p className="leading-normal text-indigo-300">
                    Bản băm Hash của khối được tạo dựa trên chuỗi liên tục. Quý thầy cô có thể tự lấy hàm băm trực tiếp qua lệnh code hoặc các web crypto SHA256 trực tuyến để đối chiếu hàm <code>SHA256</code> của dữ liệu thô này để thấy tính tương trùng tuyệt đối.
                  </p>
                </div>

              </div>
            ) : (
              <p className="text-xs text-slate-400 text-center py-20 font-sans">Chọn một khối bên trái để giải mã dữ liệu metadata thô.</p>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
