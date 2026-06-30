/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Search, Bot, Send, Sparkles, RefreshCw, FileText, 
  CornerDownRight, Copy, CheckCircle, ExternalLink, PenTool, Clipboard
} from 'lucide-react';
import { DigitizedDocument, Message, DocumentType } from '../types';

interface AssistantModuleProps {
  documents: DigitizedDocument[];
  onOpenDoc: (docId: string) => void;
}

const CONVERSATION_SUGGESTIONS = [
  { text: "Quyết định ban hành trong tháng 6 là gì?", label: "📅 Quyết định tháng 6" },
  { text: "Báo cáo tiến độ đầu tư công có bảng số liệu thế nào?", label: "📊 Số liệu đầu tư công" },
  { text: "Nhiệm vụ của đồng chí Mai và đồng chí Huy trong biên bản?", label: "👤 Phân công biên bản" },
  { text: "Tìm thông tin hồ sơ hành chính của Nguyễn Văn A", label: "🔍 Tìm hồ sơ ông A" }
];

export const AssistantModule: React.FC<AssistantModuleProps> = ({ documents, onOpenDoc }) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'draft'>('chat');
  
  // CHAT STATE
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Xin chào! Tôi là **Trợ lý Công vụ Số GOVAI**.\n\nHệ thống hiện tại đã kết nối trực tiếp với **kho lưu trữ hồ sơ đã số hóa**. Tôi có thể giúp đồng chí tra cứu, tóm tắt các quyết định, công văn, biên bản họp và tờ trình hành chính một cách tức thì.\n\nĐồng chí có thể nhấp vào các câu hỏi gợi ý bên dưới hoặc tự nhập câu hỏi tra cứu!',
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isSendingChat, setIsSendingChat] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // DOCUMENT DRAFT STATE
  const [draftType, setDraftType] = useState<'quyet_dinh' | 'cong_van' | 'bao_cao'>('cong_van');
  const [draftTheme, setDraftTheme] = useState('Phản hồi về việc tăng cường bảo đảm an toàn thông tin mạng và trực kỹ thuật 24/7 trong dịp lễ Quốc khánh theo Công văn số 450/CV-STTTT');
  const [draftBasis, setDraftBasis] = useState('Căn cứ Công văn số 450/CV-STTTT ngày 10/06/2026 của Sở Thông tin và Truyền thông; Căn cứ Quy chế bảo mật và kế hoạch công tác của Ủy ban.');
  const [draftDetails, setDraftDetails] = useState('Báo cáo phân công 03 kỹ sư trực ca luân phiên 24/7. Cử ông Nguyễn Văn Minh (Trưởng phòng CNTT) chịu trách nhiệm trực tổng đài đường dây nóng hỗ trợ khẩn cấp.');
  const [isDrafting, setIsDrafting] = useState(false);
  const [draftResult, setDraftResult] = useState<string>('');
  const [isCopiedDraft, setIsCopiedDraft] = useState(false);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSendingChat]);

  const handleSendChat = async (textToSend?: string) => {
    const text = textToSend || chatInput;
    if (!text.trim()) return;

    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setChatInput('');
    setIsSendingChat(true);

    try {
      const chatHistory = [...messages, userMsg].map(m => ({
        role: m.role,
        content: m.content
      }));

      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: chatHistory })
      });

      const res = await response.json();
      if (res.success) {
        setMessages(prev => [...prev, {
          id: `reply-${Date.now()}`,
          role: 'assistant',
          content: res.answer,
          suggestedDocs: res.suggestedDocs,
          timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
        }]);
      } else {
        throw new Error(res.error || 'Lỗi xử lý câu hỏi.');
      }
    } catch (e: any) {
      setMessages(prev => [...prev, {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: `⚠️ Có lỗi kết nối xảy ra khi truy vấn dữ liệu trợ lý: ${e.message || 'Không thể liên lạc với máy chủ.'}`,
        timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsSendingChat(false);
    }
  };

  const handleCreateDraft = async () => {
    if (!draftTheme.trim()) return;
    setIsDrafting(true);
    setDraftResult('');

    try {
      const response = await fetch('/api/document/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          loai_van_ban: draftType,
          chu_de: draftTheme,
          can_cu: draftBasis,
          yeu_cau_chi_tiet: draftDetails
        })
      });
      const res = await response.json();
      if (res.success) {
        setDraftResult(res.draft_markdown);
      } else {
        throw new Error(res.error || 'Lỗi soạn thảo văn bản mẫu.');
      }
    } catch (err: any) {
      setDraftResult(`⚠️ Không thể kết nối hoặc sinh văn bản tự động: ${err.message || 'Lỗi hệ thống.'}`);
    } finally {
      setIsDrafting(false);
    }
  };

  const copyDraftToClipboard = () => {
    if (!draftResult) return;
    navigator.clipboard.writeText(draftResult);
    setIsCopiedDraft(true);
    setTimeout(() => setIsCopiedDraft(false), 2000);
  };

  // Pre-populate prompt shortcut clicks
  const handleSuggestionClick = (text: string) => {
    if (isSendingChat) return;
    handleSendChat(text);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="govai-assistant-module">
      {/* Tab Switcher */}
      <div className="col-span-12 flex space-x-1 bg-slate-100 p-1 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab('chat')}
          className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all flex items-center space-x-1.5 ${activeTab === 'chat' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
        >
          <Bot className="h-4 w-4" />
          <span>Trợ lý Khai thác dữ liệu</span>
        </button>
        <button
          onClick={() => setActiveTab('draft')}
          className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all flex items-center space-x-1.5 ${activeTab === 'draft' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
        >
          <PenTool className="h-4 w-4" />
          <span>Dự thảo công văn tự động</span>
        </button>
      </div>

      {/* TAB CONTENT: CHAT */}
      {activeTab === 'chat' && (
        <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Main Chat Interface */}
          <div className="md:col-span-8 bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex flex-col h-[520px]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div className="flex items-center space-x-2">
                <div className="h-8 w-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Bot className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-800">Hỏi đáp & Tìm kiếm Ngữ nghĩa</h2>
                  <p className="text-[10px] text-slate-400">Tự động đối sánh và tóm tắt theo dữ liệu số hóa</p>
                </div>
              </div>
              <span className="text-xs bg-indigo-50 text-indigo-700 font-bold px-2.5 py-0.5 rounded border border-indigo-100 flex items-center space-x-1">
                <Sparkles className="h-3 w-3" />
                <span>Trí tuệ nhân tạo</span>
              </span>
            </div>

            {/* Scrollable Chat Message Stream */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4 select-text">
              {messages.map((msg) => (
                <div 
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] rounded-2xl p-3.5 text-xs space-y-2 leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-indigo-600 text-white rounded-tr-none' 
                      : 'bg-slate-100 text-slate-800 rounded-tl-none border border-slate-200'
                  }`}>
                    {/* Render simple markdown structures */}
                    <div className="whitespace-pre-wrap">
                      {msg.content.split('\n').map((line, lIdx) => {
                        let styledLine = line;
                        // Bold checks
                        if (styledLine.startsWith('### ')) {
                          return <h4 key={lIdx} className="font-bold text-sm mt-2 text-indigo-800 border-b border-slate-200 pb-1 mb-1">{styledLine.replace('### ', '')}</h4>;
                        }
                        if (styledLine.startsWith('* ') || styledLine.startsWith('- ')) {
                          return <div key={lIdx} className="pl-4 relative py-0.5"><span className="absolute left-1">•</span>{styledLine.substring(2)}</div>;
                        }
                        
                        // Parse bold markup **word**
                        const boldRegex = /\*\*(.*?)\*\*/g;
                        const parts = [];
                        let lastIndex = 0;
                        let match;
                        while ((match = boldRegex.exec(styledLine)) !== null) {
                          if (match.index > lastIndex) {
                            parts.push(styledLine.substring(lastIndex, match.index));
                          }
                          parts.push(<strong key={match.index} className="font-bold underline text-indigo-900 bg-white/40 px-1 rounded">{match[1]}</strong>);
                          lastIndex = boldRegex.lastIndex;
                        }
                        if (lastIndex < styledLine.length) {
                          parts.push(styledLine.substring(lastIndex));
                        }

                        return <p key={lIdx} className="min-h-[1em]">{parts.length > 0 ? parts : styledLine}</p>;
                      })}
                    </div>

                    {/* Meta Suggestions inside AI reply */}
                    {msg.suggestedDocs && msg.suggestedDocs.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-slate-200 space-y-1.5 text-[11px]">
                        <span className="font-bold text-slate-500 block">📂 Tài liệu liên quan trong hệ thống:</span>
                        <div className="space-y-1">
                          {msg.suggestedDocs.map((doc, dIdx) => (
                            <button
                              key={dIdx}
                              onClick={() => onOpenDoc(doc.id)}
                              className="w-full text-left bg-white border border-slate-200 hover:border-indigo-400 hover:text-indigo-700 px-2.5 py-1.5 rounded flex items-center justify-between text-[11px] text-slate-700 transition-all font-medium"
                            >
                              <div className="flex items-center space-x-1.5 truncate">
                                <CornerDownRight className="h-3.5 w-3.5 text-slate-400" />
                                <span className="truncate">{doc.name}</span>
                              </div>
                              <ExternalLink className="h-3 w-3 text-slate-400 shrink-0 ml-1" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <span className="block text-[9px] text-right text-slate-400 pt-1">
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              ))}

              {isSendingChat && (
                <div className="flex justify-start">
                  <div className="bg-slate-100 border border-slate-200 text-slate-800 rounded-2xl rounded-tl-none p-3.5 text-xs flex items-center space-x-2">
                    <RefreshCw className="h-3.5 w-3.5 animate-spin text-indigo-500" />
                    <span>GOVAI đang tổng hợp dữ liệu, lọc thông tin...</span>
                  </div>
                </div>
              )}
              <div ref={chatBottomRef} />
            </div>

            {/* Prompt suggestions panel */}
            <div className="space-y-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200 mb-2">
              <span className="text-[10px] font-bold text-slate-500 block">💡 Câu hỏi gợi ý nhanh:</span>
              <div className="flex flex-wrap gap-1.5">
                {CONVERSATION_SUGGESTIONS.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSuggestionClick(s.text)}
                    disabled={isSendingChat}
                    className="text-[10px] px-2.5 py-1.5 bg-white border border-slate-200 rounded-md hover:border-indigo-500 hover:text-indigo-700 transition-all text-slate-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-sm"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Input form */}
            <form 
              onSubmit={(e) => { e.preventDefault(); handleSendChat(); }}
              className="flex items-center space-x-2"
            >
              <input 
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ví dụ: Tìm các công văn ban hành liên quan đến an toàn thông tin..."
                disabled={isSendingChat}
                className="flex-1 text-xs border border-slate-200 rounded-lg px-3 py-2.5 outline-none focus:ring-1 focus:ring-indigo-500 bg-slate-50 focus:bg-white"
              />
              <button
                type="submit"
                disabled={isSendingChat || !chatInput.trim()}
                className="bg-indigo-600 text-white p-2.5 rounded-lg hover:bg-indigo-700 transition-all disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed"
              >
                <Send className="h-4.5 w-4.5" />
              </button>
            </form>
          </div>

          {/* Side Info Panel / Knowledge DB status */}
          <div className="md:col-span-4 bg-slate-50 rounded-xl border border-slate-200 p-5 space-y-4">
            <h3 className="text-xs font-bold text-slate-700 border-b border-slate-200 pb-2">📂 Trạng thái Cơ sở dữ liệu</h3>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Tổng số hồ sơ:</span>
                <span className="font-bold text-indigo-700 font-mono text-sm">{documents.length}</span>
              </div>
              <div className="space-y-1.5">
                {['quyet_dinh', 'cong_van', 'bao_cao', 'bien_ban', 'ho_so_hanh_chinh'].map((type) => {
                  const count = documents.filter(d => d.loai === type).length;
                  const labels: Record<string, string> = {
                    quyet_dinh: 'Quyết định',
                    cong_van: 'Công văn',
                    bao_cao: 'Báo cáo',
                    bien_ban: 'Biên bản họp',
                    ho_so_hanh_chinh: 'Hồ sơ dân cư'
                  };
                  return (
                    <div key={type} className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 flex items-center"><CornerDownRight className="h-3 w-3 text-slate-300 mr-1" />{labels[type]}</span>
                      <span className="font-mono bg-white border border-slate-200 px-1.5 py-0.2 rounded font-bold text-slate-700">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-3 bg-white border border-slate-200 rounded-lg space-y-2 text-[11px]">
              <span className="font-bold text-indigo-800 flex items-center space-x-1">
                <Sparkles className="h-3 w-3 shrink-0" />
                <span>Kiến trúc tương lai (RAG)</span>
              </span>
              <p className="text-slate-500 leading-relaxed text-[10px]">
                Hệ thống hiện tại thực hiện đối sánh ngữ nghĩa và tóm tắt văn bản trực tiếp. Giai đoạn tiếp theo sẽ tự động lập chỉ mục văn bản (Embedding) để cung cấp khả năng tìm kiếm nâng cao đa chiều.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: DOCUMENT DRAFT */}
      {activeTab === 'draft' && (
        <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Inputs Panel */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
              <PenTool className="h-5 w-5 text-indigo-600" />
              <div>
                <h2 className="text-sm font-bold text-slate-800">Soạn thảo văn bản tự động</h2>
                <p className="text-[10px] text-slate-400">Sinh văn bản mẫu chuẩn công vụ Việt Nam bằng AI</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Loại văn bản soạn thảo:</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setDraftType('cong_van')}
                    className={`text-xs py-1.5 border rounded-lg transition-all font-semibold ${draftType === 'cong_van' ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}
                  >
                    Công văn
                  </button>
                  <button
                    onClick={() => setDraftType('quyet_dinh')}
                    className={`text-xs py-1.5 border rounded-lg transition-all font-semibold ${draftType === 'quyet_dinh' ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}
                  >
                    Quyết định
                  </button>
                  <button
                    onClick={() => setDraftType('bao_cao')}
                    className={`text-xs py-1.5 border rounded-lg transition-all font-semibold ${draftType === 'bao_cao' ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}
                  >
                    Báo cáo hành chính
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Chủ đề văn bản (Trích yếu):</label>
                <textarea
                  value={draftTheme}
                  onChange={(e) => setDraftTheme(e.target.value)}
                  placeholder="Ví dụ: Chỉ đạo tổng vệ sinh môi trường, phòng dịch sởi trên toàn địa bàn phường Bến Nghé..."
                  className="w-full h-20 text-xs border border-slate-200 rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Căn cứ pháp lý (Tùy chọn):</label>
                <input
                  type="text"
                  value={draftBasis}
                  onChange={(e) => setDraftBasis(e.target.value)}
                  placeholder="Căn cứ Luật, Nghị định hoặc Công văn đôn đốc liên quan..."
                  className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Yêu cầu nội dung chi tiết:</label>
                <textarea
                  value={draftDetails}
                  onChange={(e) => setDraftDetails(e.target.value)}
                  placeholder="Nhập nội dung các điều khoản phân công, tiến độ hoàn thành, người giám sát..."
                  className="w-full h-28 text-xs border border-slate-200 rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <button
                onClick={handleCreateDraft}
                disabled={isDrafting || !draftTheme}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-lg text-xs shadow-sm transition-all flex items-center justify-center space-x-1.5 disabled:bg-slate-200 disabled:cursor-not-allowed"
              >
                {isDrafting ? (
                  <>
                    <RefreshCw className="h-4.5 w-4.5 animate-spin" />
                    <span>Đang khởi thảo văn bản bằng AI...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4.5 w-4.5" />
                    <span>Tạo dự thảo văn bản hỏa tốc</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Output Preview Panel */}
          <div className="bg-slate-900 rounded-xl border border-slate-800 p-5 flex flex-col h-[520px]">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3 shrink-0">
              <span className="text-xs font-bold text-indigo-400 font-mono">DỰ THẢO VĂN BẢN (PREVIEW)</span>
              {draftResult && (
                <button
                  onClick={copyDraftToClipboard}
                  className="text-[10px] text-white hover:bg-slate-800 px-2.5 py-1 rounded border border-slate-700 flex items-center space-x-1"
                >
                  <Clipboard className="h-3.5 w-3.5" />
                  <span>{isCopiedDraft ? 'Đã sao chép!' : 'Sao chép văn bản'}</span>
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto bg-slate-950 p-4 rounded-lg border border-slate-800 text-slate-300 font-mono text-[11px] leading-relaxed select-text whitespace-pre-wrap">
              {isDrafting ? (
                <div className="flex flex-col items-center justify-center h-full space-y-2 text-slate-500">
                  <RefreshCw className="h-6 w-6 animate-spin text-indigo-400" />
                  <span>Trí tuệ nhân tạo đang sinh bản thảo theo khuôn mẫu chính phủ...</span>
                </div>
              ) : draftResult ? (
                draftResult
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-500 text-center space-y-2">
                  <FileText className="h-8 w-8 text-slate-700" />
                  <span>Chưa có văn bản dự thảo nào được sinh ra.<br />Hãy cấu hình thông tin ở bảng bên trái và nhấp nút "Tạo dự thảo".</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
