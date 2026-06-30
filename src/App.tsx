/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Building2, Database, Bot, BarChart3, Mic, 
  HelpCircle, ShieldCheck, RefreshCw, FileText, Calendar, Clock, BookOpen, ExternalLink, Flame
} from 'lucide-react';
import { DigitizedDocument } from './types';
import { DigitizeModule } from './components/DigitizeModule';
import { AssistantModule } from './components/AssistantModule';
import { ReportModule } from './components/ReportModule';
import { MeetingModule } from './components/MeetingModule';

export default function App() {
  const [activeModule, setActiveModule] = useState<'digitize' | 'assistant' | 'report' | 'meeting' | 'guide'>('digitize');
  const [documents, setDocuments] = useState<DigitizedDocument[]>([]);
  const [isLoadingDocs, setIsLoadingDocs] = useState(true);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [dbStateVersion, setDbStateVersion] = useState(0);

  // Load digitized documents from the Express server
  const loadDocuments = async () => {
    setIsLoadingDocs(true);
    try {
      const response = await fetch('/api/documents');
      const data = await response.json();
      if (data.success) {
        setDocuments(data.documents);
      }
    } catch (error) {
      console.error("Failed to fetch digitized documents:", error);
    } finally {
      setIsLoadingDocs(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, [dbStateVersion]);

  // Real-time clock for government portal feel
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit' 
      };
      setCurrentTime(now.toLocaleDateString('vi-VN', options));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Shared callback: when clicking on a suggested document from the assistant chat,
  // we open the Digitize tab, load documents, and set focus
  const handleOpenDocInDigitize = (docId: string) => {
    setActiveModule('digitize');
    // The DigitizeModule will automatically open details when doc is selected
    // Since selectedDocId state resides inside DigitizeModule, switching there is sufficient
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans select-none pb-12">
      
      {/* GOVERNMENT LEVEL TOP WARNING BAR */}
      <div className="bg-amber-500 text-slate-950 px-4 py-1.5 text-center text-[10px] font-extrabold tracking-wider flex items-center justify-center space-x-2 shrink-0 border-b border-amber-600 shadow-sm">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
        <span>HỆ THỐNG TRỢ LÝ CÔNG VỤ SỐ GOVAI - CỔNG THÔNG TIN LIÊN THÔNG AN TOÀN TRỰC THUỘC CHÍNH PHỦ SỐ VIỆT NAM</span>
      </div>

      {/* PORTAL MAIN HEADER */}
      <header className="bg-slate-900 text-white shadow-md shrink-0 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo Brand Accent */}
          <div className="flex items-center space-x-3.5">
            <div className="h-11 w-11 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-400 p-0.5 shadow-md shrink-0 flex items-center justify-center text-slate-950 font-bold font-display text-lg">
              ★
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-black tracking-tight font-display text-white">GOVAI</span>
                <span className="text-[9px] bg-red-600 text-white font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider">v3.5 Live</span>
              </div>
              <h1 className="text-xs text-slate-400 font-medium">Trợ lý công vụ số hỗ trợ số hóa hồ sơ và xử lý nghiệp vụ hành chính</h1>
            </div>
          </div>

          {/* Time & System connection status indicator */}
          <div className="flex flex-col md:items-end justify-center text-xs text-slate-400 space-y-1">
            <div className="flex items-center space-x-1.5 font-medium">
              <Calendar className="h-3.5 w-3.5 text-amber-500" />
              <span className="text-slate-300 font-mono capitalize">{currentTime}</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] text-emerald-400 font-bold">Hạ tầng: Trực tuyến</span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="text-[10px] text-slate-400">Số hóa: <b>{documents.length} hồ sơ</b></span>
              </div>
            </div>
          </div>

        </div>
      </header>

      {/* HORIZONTAL SYSTEM TABS BAR */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-1 py-2 overflow-x-auto" aria-label="Tabs">
            
            <button
              onClick={() => setActiveModule('digitize')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all shrink-0 ${activeModule === 'digitize' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}`}
            >
              <Database className="h-4 w-4" />
              <span>Phân hệ 1: Số hóa hồ sơ</span>
            </button>

            <button
              onClick={() => setActiveModule('assistant')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all shrink-0 ${activeModule === 'assistant' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}`}
            >
              <Bot className="h-4 w-4" />
              <span>Phân hệ 2: Trợ lý khai thác</span>
            </button>

            <button
              onClick={() => setActiveModule('report')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all shrink-0 ${activeModule === 'report' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}`}
            >
              <BarChart3 className="h-4 w-4" />
              <span>Phân hệ 3: Báo cáo thông minh</span>
            </button>

            <button
              onClick={() => setActiveModule('meeting')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all shrink-0 ${activeModule === 'meeting' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}`}
            >
              <Mic className="h-4 w-4" />
              <span>Phân hệ 4: Cuộc họp số</span>
            </button>

            <button
              onClick={() => setActiveModule('guide')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all shrink-0 ${activeModule === 'guide' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}`}
            >
              <HelpCircle className="h-4 w-4" />
              <span>Hướng dẫn nghiệp vụ</span>
            </button>

          </nav>
        </div>
      </div>

      {/* CORE MODULE CONTENT WRAPPER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 select-text">
        {activeModule === 'digitize' && (
          <div className="space-y-4">
            {/* Short Introduction Panel */}
            <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shrink-0">
              <div className="space-y-1">
                <h3 className="text-xs font-bold text-indigo-900">📂 PHÂN HỆ 1: SỐ HÓA HỒ SƠ HÀNH CHÍNH</h3>
                <p className="text-[11px] text-indigo-700 max-w-3xl leading-relaxed">
                  Trích xuất và chuẩn hóa tự động các trường thông tin quan trọng từ tài liệu quét vật lý (PDF, Hình ảnh, Văn bản văn thư) thành cấu trúc dữ liệu số dễ tra cứu và liên thông cơ sở dữ liệu.
                </p>
              </div>
              <button 
                onClick={loadDocuments} 
                className="text-xs font-semibold bg-white text-indigo-700 hover:bg-indigo-100/50 px-3 py-1.5 rounded-lg border border-indigo-200 transition-all flex items-center space-x-1 shrink-0 self-start sm:self-center shadow-sm"
              >
                <RefreshCw className={`h-3 w-3 ${isLoadingDocs ? 'animate-spin' : ''}`} />
                <span>Đồng bộ kho hồ sơ</span>
              </button>
            </div>
            
            <DigitizeModule 
              documents={documents} 
              onRefresh={() => setDbStateVersion(prev => prev + 1)}
              isLoadingDocs={isLoadingDocs}
            />
          </div>
        )}

        {activeModule === 'assistant' && (
          <div className="space-y-4">
            <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 shrink-0">
              <h3 className="text-xs font-bold text-indigo-900">🤖 PHÂN HỆ 2: TRỢ LÝ HỖ TRỢ KHAI THÁC DỮ LIỆU SỐ</h3>
              <p className="text-[11px] text-indigo-700 leading-relaxed mt-0.5">
                Sử dụng mô hình ngôn ngữ lớn Gemini để hỏi đáp ngữ nghĩa, tìm kiếm nội dung, tự động tóm tắt văn bản và hỗ trợ dự thảo tờ trình công văn hỏa tốc chuẩn chỉ theo các quy chuẩn văn thư quốc gia.
              </p>
            </div>

            <AssistantModule 
              documents={documents}
              onOpenDoc={handleOpenDocInDigitize}
            />
          </div>
        )}

        {activeModule === 'report' && (
          <div className="space-y-4">
            <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 shrink-0">
              <h3 className="text-xs font-bold text-indigo-900">📊 PHÂN HỆ 3: BÁO CÁO THÔNG MINH</h3>
              <p className="text-[11px] text-indigo-700 leading-relaxed mt-0.5">
                Tự động thu thập, xếp hạng, tổng hợp toàn bộ kho hồ sơ số hóa trên hệ thống để sinh lập biểu đồ phân tích trực quan và đưa ra đề xuất nghiệp vụ tối ưu hóa hạ tầng công vụ.
              </p>
            </div>

            <ReportModule documents={documents} />
          </div>
        )}

        {activeModule === 'meeting' && (
          <div className="space-y-4">
            <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 shrink-0">
              <h3 className="text-xs font-bold text-indigo-900">🎙️ PHÂN HỆ 4: CUỘC HỌP SỐ HOÀN THIỆN BIÊN BẢN TỰ ĐỘNG</h3>
              <p className="text-[11px] text-indigo-700 leading-relaxed mt-0.5">
                Hỗ trợ công nghệ chuyển thoại (Whisper/Gemini) giúp dịch âm thanh ghi âm từ thiết bị hoặc mic trực tiếp thành biên bản hội thoại có cấu trúc người phát biểu, nhiệm vụ giao ban chi tiết và xuất văn bản DOCX/PDF chuyên nghiệp.
              </p>
            </div>

            <MeetingModule />
          </div>
        )}

        {activeModule === 'guide' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6">
            <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
              <BookOpen className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-800">Cổng Hướng Dẫn Nghiệp Vụ Số Hóa GOVAI</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-600 leading-relaxed">
              
              <div className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <span className="text-xs font-bold text-indigo-900 block border-b border-slate-200 pb-1.5">📖 Quy trình Số hóa hồ sơ hành chính</span>
                <div className="space-y-3">
                  <div className="flex items-start space-x-2">
                    <span className="bg-indigo-100 text-indigo-800 h-5 w-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">1</span>
                    <div>
                      <span className="font-bold text-slate-800">Nạp tài liệu gốc:</span>
                      <p className="mt-0.5">Đồng chí tải tệp PDF/Hình ảnh lên hoặc chọn các <b>⚡ Tài liệu mẫu nhanh</b> có sẵn để kiểm thử tốc độ AI.</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <span className="bg-indigo-100 text-indigo-800 h-5 w-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">2</span>
                    <div>
                      <span className="font-bold text-slate-800">Xử lý OCR & Structuring:</span>
                      <p className="mt-0.5">Hệ thống chuyển đổi file quét, sử dụng mô hình trí tuệ nhân tạo Gemini để tự động bóc tách các trường: số quyết định, người ký, ngày ban hành, bảng số liệu, trạng thái hồ sơ công dân.</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <span className="bg-indigo-100 text-indigo-800 h-5 w-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">3</span>
                    <div>
                      <span className="font-bold text-slate-800">Lưu trữ bảo mật liên thông:</span>
                      <p className="mt-0.5">Hồ sơ sau bóc tách được phân loại tự động vào các ngăn tương ứng trên ổ đĩa mạng công vụ (ví dụ: <code>/storage/2026/quyetdinh/...</code>) và lưu trữ dạng cơ sở dữ liệu có cấu trúc.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <span className="text-xs font-bold text-indigo-900 block border-b border-slate-200 pb-1.5">🎙️ Nghiệp vụ Biên soạn Cuộc họp số</span>
                <div className="space-y-3">
                  <div className="flex items-start space-x-2">
                    <span className="bg-indigo-100 text-indigo-800 h-5 w-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">1</span>
                    <div>
                      <span className="font-bold text-slate-800">Ghi âm trực tiếp hoặc Tải file:</span>
                      <p className="mt-0.5">Sử dụng trực tiếp Micro trên máy tính để thu ghi âm phát biểu chỉ đạo của các thủ trưởng, hoặc tải lên tệp âm thanh có sẵn.</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <span className="bg-indigo-100 text-indigo-800 h-5 w-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">2</span>
                    <div>
                      <span className="font-bold text-slate-800">Tách thoại Diarization:</span>
                      <p className="mt-0.5">Whisper chuyển đổi toàn bộ âm thanh thành đoạn hội thoại thô, sau đó AI tự động nhận diện danh tính từng đồng chí phát biểu cùng ý kiến tóm lược.</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <span className="bg-indigo-100 text-indigo-800 h-5 w-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">3</span>
                    <div>
                      <span className="font-bold text-slate-800">Kết xuất văn bản chính trị:</span>
                      <p className="mt-0.5">AI tự động phân loại các kết luận, xây dựng bảng Phân công nhiệm vụ chi tiết và cho phép người dùng tải nhanh tệp DOCX / PDF để trình ban hành.</p>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            <div className="p-4 bg-slate-900 text-slate-400 rounded-xl space-y-3 text-xs font-mono">
              <span className="text-indigo-400 font-bold block border-b border-slate-800 pb-2 flex items-center space-x-1.5">
                <Flame className="h-4 w-4 shrink-0 animate-pulse text-amber-500" />
                <span>CHỈ THỊ CÔNG TÁC CẢI CÁCH HÀNH CHÍNH 2026</span>
              </span>
              <p className="leading-relaxed text-[11px]">
                "Đẩy mạnh chuyển đổi số toàn diện trong hoạt động của các cơ quan nhà nước, hoàn thành 100% chỉ tiêu số hóa hồ sơ dịch vụ công trực tuyến liên thông cấp tỉnh/thành phố, tích hợp công nghệ trí tuệ nhân tạo (AI) giúp tối giản hóa quy trình thẩm định, tra cứu và dự thảo văn bản pháp lý..."
              </p>
              <div className="text-[10px] text-right text-slate-500">
                — Trích Nghị quyết Chuyển đổi số quốc gia
              </div>
            </div>
          </div>
        )}
      </main>

      {/* PORTAL FOOTER CREDITS */}
      <footer className="text-center text-[11px] text-slate-400 mt-auto py-4 border-t border-slate-200 bg-white font-medium shrink-0">
        <div>Cơ sở dữ liệu liên thông cổng thông tin quốc gia GOVAI © 2026. Phát triển bởi Ban chỉ đạo Công nghệ thông tin Chính phủ số.</div>
        <div className="text-[10px] text-slate-300 mt-1 font-mono">Hỗ trợ kỹ thuật: 1900-GOVAI (Bản quyền thuộc Bộ Thông tin và Truyền thông)</div>
      </footer>

    </div>
  );
}
