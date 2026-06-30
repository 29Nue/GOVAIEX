/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Mic, MicOff, Upload, FileText, ClipboardList, CheckCircle, RefreshCw, 
  Sparkles, Download, Copy, Play, Pause, Clock, AlertCircle, CornerDownRight, Plus, Trash2
} from 'lucide-react';
import { MeetingMinutes, MeetingTask } from '../types';

const PRESET_MEETINGS = [
  {
    id: 'preset-dautu',
    name: 'Ghi_am_Hop_Giao_Ban_Dau_Tu_Cong_Q2.mp3',
    duration: '14:25',
    title: 'Họp Giao Ban Đẩy Nhanh Tiến Độ Giải Ngân Đầu Tư Công Quý II',
    transcript: `Chủ trì: Chủ tịch Ủy ban Nhân dân tỉnh Phạm Quang Nghĩa.
Thư ký: Nguyễn Văn Hoàng.
Đồng chí Phạm Quang Nghĩa phát biểu: Chào các đồng chí, hôm nay chúng ta họp rà soát lại tiến độ giải ngân vốn đầu tư công Quý II/2026. Hiện tại tốc độ thực tế toàn tỉnh mới đạt 72%, còn chậm so với chỉ tiêu 80% đề ra. Sở Giao thông vận tải báo cáo tình hình các dự án đường vành đai xem vướng mắc ở đâu?
Đồng chí Lê Minh Đức (Giám đốc Sở Giao thông): Thưa Chủ tịch, dự án vành đai 2 đang bị đình trệ do vướng giải phóng mặt bằng của 45 hộ dân tại nút giao phía Nam. Chúng tôi đã phối hợp với chính quyền Quận và lập ban tuyên truyền nhưng tiến độ bồi thường vẫn chưa đạt thỏa thuận. Kinh phí đền bù đang thiếu hụt khoảng 15 tỷ.
Đồng chí Nguyễn Thị Hoa (Giám đốc Sở Tài chính): Về kinh phí 15 tỷ bổ sung, Sở Tài chính đã cân đối ngân sách dự phòng và có thể giải ngân ngay khi có tờ trình được phê duyệt.
Đồng chí Phạm Quang Nghĩa kết luận chỉ đạo phân công nhiệm vụ:
1. Đồng chí Lê Minh Đức (Sở GTVT) phối hợp với UBND Quận hoàn thiện tờ trình xin duyệt 15 tỷ bồi thường bổ sung, thời hạn nộp trước ngày 28/06/2026.
2. Đồng chí Nguyễn Thị Hoa (Sở Tài chính) khẩn trương thẩm định nguồn vốn và trình tôi ký duyệt cấp phát ngân sách bổ sung trước ngày 30/06/2026.
3. Ban bồi thường quận tập trung tiếp xúc vận động người dân, hoàn thành bàn giao mặt bằng sạch trước ngày 15/07/2026.`
  },
  {
    id: 'preset-dothi',
    name: 'Hop_Trien_Khai_Do_Thi_Thong_Minh.wav',
    duration: '08:50',
    title: 'Họp Phối Hợp Triển Khai Hạ Tầng Đô Thị Thông Minh & camera AI',
    transcript: `Chủ trì: Giám đốc Sở Thông tin và Truyền thông Nguyễn Thế Lâm.
Thư ký: Trần Hoài An.
Đồng chí Nguyễn Thế Lâm phát biểu: Hôm nay họp kỹ thuật để thống nhất thiết kế tích hợp hệ thống camera AI giám sát giao thông thông minh cho Quận 1 và Quận 3. Tôi đề nghị đại diện Sở Giao thông và Công an tỉnh phát biểu phương án phối hợp kết nối về Trung tâm điều hành IOC thành phố.
Đồng chí Vũ Thành Đạt (Công an tỉnh): Thưa các đồng chí, chúng tôi đã chuẩn bị xong luồng kết nối API cho 120 camera hiện hữu. Tuy nhiên, định dạng dữ liệu hình ảnh của camera cũ chưa được chuẩn hóa, cần bộ lọc chuyển đổi độ phân giải trước khi đưa vào AI phân tích hành vi phạm giao thông.
Đồng chí Nguyễn Thế Lâm kết luận chỉ đạo:
1. Đồng chí Vũ Thành Đạt (Công an tỉnh) phối hợp cùng phòng Hạ tầng số Sở TT&TT hoàn thành cấu hình luồng dữ liệu camera AI thử nghiệm xong trước ngày 02/07/2026.
2. Đồng chí Trần Hoài An (Thư ký) gửi văn bản đôn đốc các nhà mạng cung cấp hạ tầng cáp quang tốc độ cao cho các chốt trọng điểm trước ngày 28/06/2026.`
  }
];

export const MeetingModule: React.FC = () => {
  const [audioName, setAudioName] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [rawTranscript, setRawTranscript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processStep, setProcessStep] = useState<number | null>(null);
  const [minutes, setMinutes] = useState<MeetingMinutes | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  // Recording simulate timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    } else {
      setRecordingSeconds(0);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const handleAudioUploadSimulate = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setAudioName(files[0].name);
      setRawTranscript(`Văn bản tự động trích xuất từ tệp ghi âm gốc: ${files[0].name}.\nCuộc họp thống nhất các phương án công tác nghiệp vụ hành chính. Đại diện các phòng ban đã tham dự đầy đủ và đóng góp ý kiến số hóa tài liệu liên thông...`);
    }
  };

  const handleMicClick = () => {
    if (isRecording) {
      // Stop recording
      setIsRecording(false);
      setAudioName('Cuoc_hop_ghi_am_truc_tiep_Mic.wav');
      setRawTranscript(`[Ghi âm trực tiếp từ Micro] Cuộc họp hành chính bắt đầu lúc 15 giờ ngày 24 tháng 6 năm 2026 tại Sở Kế hoạch Đầu tư. Chủ trì cuộc họp là Phó Giám đốc Đặng Quốc Khánh. 
Đồng chí Đặng Quốc Khánh phát biểu: Đề nghị phòng Thẩm định hoàn thành báo cáo thẩm định dự án cải tạo hạ tầng số trước ngày 28/06/2026 để trình UBND tỉnh.
Đại diện phòng Thẩm định Nguyễn Minh Anh báo cáo: Chúng tôi đang rà soát khâu kỹ thuật cuối cùng, vướng mắc lớn nhất là tích hợp dữ liệu với cổng bảo mật tập trung của Bộ. Phòng đang khắc phục và cam kết hoàn thiện đúng hẹn.`);
      setFeedbackMsg({ type: 'success', text: 'Đã hoàn thành ghi âm từ mic công vụ!' });
      setTimeout(() => setFeedbackMsg(null), 3000);
    } else {
      // Start recording
      setIsRecording(true);
      setAudioName('');
      setRawTranscript('');
      setMinutes(null);
    }
  };

  const loadPresetMeeting = (preset: typeof PRESET_MEETINGS[0]) => {
    setAudioName(preset.name);
    setRawTranscript(preset.transcript);
    setMinutes(null);
    setFeedbackMsg({ type: 'success', text: `Đã nạp tệp ghi âm mẫu: ${preset.name}` });
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const processAudioWithAI = async () => {
    if (!rawTranscript) {
      setFeedbackMsg({ type: 'error', text: 'Vui lòng tải tệp ghi âm lên, ghi âm từ mic, hoặc sử dụng tệp cuộc họp mẫu.' });
      return;
    }

    setIsProcessing(true);
    setFeedbackMsg(null);

    // Visualize Whisper/Gemini audio processing steps
    // Quy trình: Ghi âm/Tệp -> transcript.txt (OCR) -> Chuẩn hóa -> Tách người phát biểu -> Sinh biên bản họp
    try {
      setProcessStep(1); // Upload ghi âm / Audio processing
      await new Promise(r => setTimeout(r, 700));

      setProcessStep(2); // Chuyển âm thanh thành văn bản (transcript.txt)
      await new Promise(r => setTimeout(r, 700));

      setProcessStep(3); // Chuẩn hóa văn phong hành chính
      await new Promise(r => setTimeout(r, 700));

      setProcessStep(4); // Phân tách người phát biểu & nội dung chính
      await new Promise(r => setTimeout(r, 700));

      setProcessStep(5); // Biên soạn Biên bản cuộc họp chuẩn chỉ

      const response = await fetch('/api/meeting/minutes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ten_audio: audioName,
          transcript_custom: rawTranscript
        })
      });

      const res = await response.json();
      if (res.success) {
        setMinutes(res.minutes);
        setFeedbackMsg({ type: 'success', text: 'Đã số hóa cuộc họp và sinh biên bản tự động thành công!' });
      } else {
        throw new Error(res.error || 'Lỗi xử lý cuộc họp.');
      }
    } catch (e: any) {
      setFeedbackMsg({ type: 'error', text: e.message || 'Lỗi kết nối máy chủ.' });
    } finally {
      setIsProcessing(false);
      setProcessStep(null);
    }
  };

  const copyToClipboard = () => {
    if (!minutes) return;
    const textToCopy = `
========================================
${minutes.tieu_de}
========================================
Thời gian: ${minutes.thoi_gian}
Địa điểm: ${minutes.dia_diem}
Thành phần tham dự: ${minutes.thanh_phan}

I. NỘI DUNG DIỄN BIẾN CUỘC HỌP
${minutes.noi_dung_hop.map(item => `- ${item.speaker}: ${item.content}`).join('\n')}

II. DANH SÁCH NHIỆM VỤ PHÂN CÔNG (HẠN CHÓT)
${minutes.cac_nhiem_vu.map((task, idx) => `${idx + 1}. Nhiệm vụ: ${task.nhiem_vu} | Người thực hiện: ${task.nguoi_thuc_hien} | Hạn chót: ${task.han_hoan_thanh}`).join('\n')}

III. KẾT LUẬN CHUNG
${minutes.ket_luan}
`;

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const triggerDownloadSimulate = (format: 'docx' | 'pdf') => {
    if (!minutes) return;
    const docTitle = minutes.tieu_de.replace(/\s+/g, '_');
    const content = `
BIÊN BẢN CUỘC HỌP HÀNH CHÍNH
Định dạng file: ${format.toUpperCase()} (Mô phỏng xuất văn bản)

TÊN CUỘC HỌP: ${minutes.tieu_de}
Thời gian: ${minutes.thoi_gian}
Địa điểm: ${minutes.dia_diem}
Thành phần: ${minutes.thanh_phan}

DIỄN BIẾN CHI TIẾT:
${minutes.noi_dung_hop.map(item => `[${item.speaker}]: ${item.content}`).join('\n')}

NHIỆM VỤ BÀN GIAO:
${minutes.cac_nhiem_vu.map(t => `- [NHIỆM VỤ]: ${t.nhiem_vu}\n  [NGƯỜI GIAO]: ${t.nguoi_thuc_hien}\n  [HẠN CHÓT]: ${t.han_hoan_thanh}`).join('\n\n')}

KẾT LUẬN:
${minutes.ket_luan}
`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Bien_Ban_${docTitle}.${format}`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="govai-meeting-module">
      
      {/* LEFT PANEL: AUDIO RECORDER AND LOADER */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <Mic className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-800">Thu âm & Tải tệp họp số</h2>
            </div>
            <span className="text-xs text-slate-500 font-mono">Phân hệ 4</span>
          </div>

          {/* Micro Recording Area */}
          <div className="p-5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col items-center justify-center space-y-4 text-center">
            <span className="text-xs font-bold text-slate-500 block">Thu âm trực tiếp cuộc họp hành chính</span>
            
            <button
              onClick={handleMicClick}
              type="button"
              className={`h-16 w-16 rounded-full flex items-center justify-center shadow-md transition-all ${
                isRecording 
                  ? 'bg-red-600 text-white animate-pulse ring-4 ring-red-100 scale-105' 
                  : 'bg-white border border-slate-200 hover:border-indigo-500 text-slate-600 hover:text-indigo-600'
              }`}
            >
              {isRecording ? <MicOff className="h-7 w-7" /> : <Mic className="h-7 w-7" />}
            </button>

            {isRecording ? (
              <div className="space-y-1">
                <p className="text-xs font-bold text-red-600 flex items-center justify-center space-x-1.5">
                  <span className="h-2 w-2 rounded-full bg-red-600 animate-ping" />
                  <span>ĐANG THU GHI ÂM CÔNG VỤ</span>
                </p>
                <p className="text-lg font-bold font-mono text-slate-700">{formatSeconds(recordingSeconds)}</p>
                {/* Simulated Waveform */}
                <div className="flex space-x-0.5 justify-center h-4 items-center">
                  {[...Array(8)].map((_, i) => (
                    <div 
                      key={i} 
                      className="w-1 bg-red-500 rounded-full animate-bounce" 
                      style={{ 
                        height: `${Math.floor(Math.random() * 12) + 4}px`,
                        animationDelay: `${i * 0.15}s`,
                        animationDuration: '0.6s'
                      }} 
                    />
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-[11px] text-slate-400">Nhấp để bắt đầu ghi âm phát biểu trực tiếp của đại biểu</p>
            )}
          </div>

          {/* Presets Meetings Row */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-600 block">Chọn nhanh tệp ghi âm cuộc họp mẫu:</label>
            <div className="space-y-1.5">
              {PRESET_MEETINGS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => loadPresetMeeting(p)}
                  className="w-full text-left p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-indigo-50/50 hover:border-indigo-400 text-xs transition-all flex items-center justify-between group font-medium text-slate-700"
                >
                  <div className="flex items-center space-x-2 truncate">
                    <Play className="h-3.5 w-3.5 text-indigo-500 group-hover:scale-110 transition-all shrink-0" />
                    <span className="truncate">{p.title}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono ml-2 flex items-center shrink-0">
                    <Clock className="h-3 w-3 mr-1" />
                    {p.duration}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Audio upload input fallback */}
          <div className="space-y-2 border-t border-slate-100 pt-4">
            <label className="text-xs font-bold text-slate-600 block">Hoặc tải lên tệp âm thanh cuộc họp từ thiết bị:</label>
            <div className="flex items-center space-x-2">
              <input 
                type="file" 
                id="audio-upload-input" 
                accept="audio/*" 
                className="hidden" 
                onChange={handleAudioUploadSimulate}
              />
              <label 
                htmlFor="audio-upload-input"
                className="bg-slate-100 hover:bg-slate-200 border border-slate-200 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer text-slate-700 transition-all flex items-center space-x-1.5"
              >
                <Upload className="h-4 w-4 text-slate-500" />
                <span>Chọn tệp .mp3 / .wav</span>
              </label>
              <div className="text-xs text-slate-500 font-mono truncate flex-1 bg-slate-50 p-2 rounded border border-slate-200">
                {audioName || 'Chưa có tệp âm thanh...'}
              </div>
            </div>
          </div>

          {/* Feedback messages */}
          {feedbackMsg && (
            <div className={`flex items-start space-x-2 p-3 rounded-lg text-xs ${feedbackMsg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' : 'bg-rose-50 text-rose-800 border border-rose-100'}`}>
              {feedbackMsg.type === 'success' ? <CheckCircle className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" /> : <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />}
              <span>{feedbackMsg.text}</span>
            </div>
          )}

          {/* Trigger button */}
          <button
            onClick={processAudioWithAI}
            disabled={isProcessing || !rawTranscript}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-lg text-xs shadow-sm transition-all flex items-center justify-center space-x-1.5 disabled:bg-slate-200 disabled:cursor-not-allowed"
          >
            {isProcessing ? (
              <>
                <RefreshCw className="h-4.5 w-4.5 animate-spin" />
                <span>Đang xử lý Whisper & Sinh biên bản...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4.5 w-4.5" />
                <span>Tách thoại & Sinh Biên Bản Họp (AI)</span>
              </>
            )}
          </button>
        </div>

        {/* Processing step visualize */}
        {isProcessing && (
          <div className="bg-slate-950 text-white rounded-xl p-4 shadow-md space-y-3 font-mono text-xs">
            <div className="flex items-center space-x-2 border-b border-slate-900 pb-2">
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-500 animate-pulse" />
              <span className="font-bold text-indigo-400 text-[11px]">WHISPER DICTATION WORKFLOW RUNNING</span>
            </div>
            <div className="space-y-2 text-[11px]">
              <div className={`flex items-center justify-between ${processStep === 1 ? 'text-indigo-400 font-bold' : processStep && processStep > 1 ? 'text-emerald-400' : 'text-slate-600'}`}>
                <span>1. Đọc tệp âm thanh & Khử nhiễu môi trường</span>
                <span>{processStep && processStep > 1 ? '✓ Hoàn thành' : processStep === 1 ? '● Đang chạy' : 'Chờ...'}</span>
              </div>
              <div className={`flex items-center justify-between ${processStep === 2 ? 'text-indigo-400 font-bold' : processStep && processStep > 2 ? 'text-emerald-400' : 'text-slate-600'}`}>
                <span>2. Dịch âm học sang chữ (transcript.txt)</span>
                <span>{processStep && processStep > 2 ? '✓ Hoàn thành' : processStep === 2 ? '● Đang chạy' : 'Chờ...'}</span>
              </div>
              <div className={`flex items-center justify-between ${processStep === 3 ? 'text-indigo-400 font-bold' : processStep && processStep > 3 ? 'text-emerald-400' : 'text-slate-600'}`}>
                <span>3. Sắp xếp hội thoại & Tách người phát biểu (Diarization)</span>
                <span>{processStep && processStep > 3 ? '✓ Hoàn thành' : processStep === 3 ? '● Đang chạy' : 'Chờ...'}</span>
              </div>
              <div className={`flex items-center justify-between ${processStep === 4 ? 'text-indigo-400 font-bold' : processStep && processStep > 4 ? 'text-emerald-400' : 'text-slate-600'}`}>
                <span>4. Nhận diện nhiệm vụ & Phân công công vụ</span>
                <span>{processStep && processStep > 4 ? '✓ Hoàn thành' : processStep === 4 ? '● Đang chạy' : 'Chờ...'}</span>
              </div>
              <div className={`flex items-center justify-between ${processStep === 5 ? 'text-indigo-400 font-bold' : 'text-slate-600'}`}>
                <span>5. Kết xuất biên bản họp định dạng tiêu chuẩn</span>
                <span>{processStep === 5 ? '● Hoàn tất' : 'Chờ...'}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* RIGHT PANEL: MINUTES OUTPUT PREVIEW */}
      <div className="lg:col-span-7 space-y-6">
        
        {/* RAW TRANSCRIPT TEXTBOX */}
        {rawTranscript && !minutes && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 space-y-3">
            <h3 className="text-xs font-bold text-slate-700 flex items-center space-x-1.5 border-b border-slate-100 pb-2">
              <FileText className="h-4.5 w-4.5 text-slate-500" />
              <span>Nội dung chuyển âm thô (transcript.txt)</span>
            </h3>
            <pre className="text-[11px] font-mono text-slate-600 bg-slate-50 p-3.5 rounded-lg border border-slate-200 max-h-48 overflow-y-auto whitespace-pre-wrap select-text">
              {rawTranscript}
            </pre>
            <p className="text-[10px] text-slate-400 italic">Nhấp vào nút "Tách thoại & Sinh Biên Bản Họp" ở dưới góc trái để chuyển đổi văn bản thô này thành Biên bản có cấu trúc chuẩn bằng AI.</p>
          </div>
        )}

        {/* STRUCTURED MINUTES VIEWER */}
        {minutes ? (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6 select-text">
            
            {/* Header control buttons */}
            <div className="flex flex-wrap gap-2 justify-between items-center border-b border-slate-100 pb-4 shrink-0">
              <div className="flex items-center space-x-1.5">
                <ClipboardList className="h-5 w-5 text-indigo-600" />
                <span className="text-sm font-bold text-slate-800">Biên Bản Cuộc Họp Số Hóa (AI)</span>
              </div>
              
              <div className="flex space-x-1.5">
                <button
                  onClick={copyToClipboard}
                  className="text-[10px] text-indigo-700 hover:bg-indigo-50 border border-indigo-200 px-2.5 py-1.5 rounded flex items-center space-x-1 transition-all"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>{copied ? 'Đã sao chép!' : 'Sao chép văn bản'}</span>
                </button>
                <button
                  onClick={() => triggerDownloadSimulate('docx')}
                  className="text-[10px] text-emerald-700 hover:bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded flex items-center space-x-1 transition-all"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Tải .DOCX</span>
                </button>
                <button
                  onClick={() => triggerDownloadSimulate('pdf')}
                  className="text-[10px] text-rose-700 hover:bg-rose-50 border border-rose-200 px-2.5 py-1.5 rounded flex items-center space-x-1 transition-all"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Tải .PDF</span>
                </button>
              </div>
            </div>

            {/* Document Layout styled */}
            <div className="space-y-4 font-serif text-slate-800 text-xs leading-relaxed max-h-[550px] overflow-y-auto pr-1">
              {/* National Header */}
              <div className="text-center font-sans space-y-1">
                <div className="font-bold tracking-wider text-slate-900 text-xs">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
                <div className="font-bold text-slate-800 text-[11px] underline decoration-solid decoration-slate-400 decoration-1 underline-offset-4">Độc lập - Tự do - Hạnh phúc</div>
              </div>

              {/* Document Title */}
              <div className="text-center py-4 space-y-1.5">
                <h1 className="text-sm font-bold tracking-wide text-indigo-950 font-sans uppercase">{minutes.tieu_de}</h1>
                <p className="text-[10px] italic text-slate-500 font-sans">Thời gian lập: {minutes.thoi_gian} | Địa điểm: {minutes.dia_diem}</p>
              </div>

              {/* Part 1: Participants */}
              <div className="space-y-1.5">
                <h3 className="font-sans font-bold text-slate-900 text-xs border-b border-slate-100 pb-1">I. THÀNH PHẦN THAM DỰ</h3>
                <p className="text-slate-600 pl-2">{minutes.thanh_phan}</p>
              </div>

              {/* Part 2: Dialogue Timeline */}
              <div className="space-y-3">
                <h3 className="font-sans font-bold text-slate-900 text-xs border-b border-slate-100 pb-1">II. DIỄN BIẾN CUỘC HỌP & TÓM TẮT THOẠI</h3>
                <div className="space-y-3 pl-2">
                  {minutes.noi_dung_hop.map((item, idx) => (
                    <div key={idx} className="flex items-start space-x-2 text-xs">
                      <div className="shrink-0 font-sans font-bold text-[11px] text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded w-32 truncate">
                        👤 {item.speaker}
                      </div>
                      <div className="text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 flex-1">
                        {item.content}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Part 3: Action tasks assigned */}
              <div className="space-y-3">
                <h3 className="font-sans font-bold text-slate-900 text-xs border-b border-slate-100 pb-1">III. BIỂU QUYẾT PHÂN CÔNG NHIỆM VỤ</h3>
                <div className="overflow-x-auto pl-2">
                  <table className="w-full text-left border-collapse font-sans text-[11px]">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                        <th className="py-2 px-3 w-10 text-center">STT</th>
                        <th className="py-2 px-2">Nhiệm vụ bàn giao cụ thể</th>
                        <th className="py-2 px-2 w-32">Đồng chí phụ trách</th>
                        <th className="py-2 px-2 w-24 text-center">Hạn hoàn thành</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {minutes.cac_nhiem_vu.map((task, idx) => (
                        <tr key={task.id} className="hover:bg-slate-50">
                          <td className="py-2 px-3 text-center text-slate-400 font-bold font-mono">{idx + 1}</td>
                          <td className="py-2 px-2 text-slate-700 font-medium">{task.nhiem_vu}</td>
                          <td className="py-2 px-2 text-indigo-700 font-bold">{task.nguoi_thuc_hien}</td>
                          <td className="py-2 px-2 text-center text-amber-800 font-bold font-mono">{task.han_hoan_thanh}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Part 4: Conclusion */}
              <div className="space-y-1.5">
                <h3 className="font-sans font-bold text-slate-900 text-xs border-b border-slate-100 pb-1">IV. KẾT LUẬN CỦA CHỦ TRÌ CUỘC HỌP</h3>
                <p className="text-slate-700 pl-2 font-medium italic border-l-2 border-indigo-400 bg-indigo-50/50 p-2.5 rounded-r-lg">
                  {minutes.ket_luan}
                </p>
              </div>
            </div>

          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center flex flex-col items-center justify-center space-y-3 h-[450px]">
            <ClipboardList className="h-12 w-12 text-slate-300" />
            <h3 className="text-sm font-bold text-slate-700">Chưa số hóa dữ liệu Biên bản</h3>
            <p className="text-xs text-slate-400 max-w-md">Vui lòng nạp cuộc họp mẫu hoặc thu âm trực tiếp để hệ thống tiến hành tách thoại và tự động biên soạn Biên bản họp chính quy.</p>
          </div>
        )}

      </div>

    </div>
  );
};
