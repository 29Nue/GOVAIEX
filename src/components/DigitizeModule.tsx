/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Upload, FileText, CheckCircle, Database, RefreshCw, 
  Trash2, Copy, Sparkles, AlertCircle, Eye, EyeOff, FileSpreadsheet, ClipboardList, UserCheck
} from 'lucide-react';
import { DigitizedDocument, DocumentType } from '../types';

interface DigitizeModuleProps {
  documents: DigitizedDocument[];
  onRefresh: () => void;
  isLoadingDocs: boolean;
}

const SAMPLE_TEMPLATES = [
  {
    id: 'sample-qd',
    name: 'Quyết định bổ nhiệm Phó Trưởng phòng.txt',
    type: 'quyet_dinh' as DocumentType,
    label: 'Quyết định (Mẫu bổ nhiệm)',
    content: `ỦY BAN NHÂN DÂN QUẬN 3
Số: 254/QĐ-UBND
TP. Hồ Chí Minh, ngày 25 tháng 06 năm 2026

QUYẾT ĐỊNH
Về việc bổ nhiệm cán bộ công chức phòng Kinh tế

CHỦ TỊCH ỦY BAN NHÂN DÂN QUẬN 3
Căn cứ Luật Tổ chức chính quyền địa phương ngày 19/6/2015;
Căn cứ nhu cầu công việc và năng lực cán bộ công chức;
Theo đề nghị của Trưởng phòng Nội vụ Quận 3,

QUYẾT ĐỊNH:
Điều 1. Bổ nhiệm bà Phạm Thanh Mai, sinh năm 1989, hiện là chuyên viên chính phòng Kinh tế, giữ chức vụ Phó Trưởng phòng Kinh tế Quận 3.
Điều 2. Thời gian bổ nhiệm bà Phạm Thanh Mai giữ chức vụ là 05 năm tính từ ngày ký. Bà Phạm Thanh Mai được hưởng phụ cấp chức vụ lãnh đạo hệ số 0,40.
Điều 3. Chánh Văn phòng HĐND và UBND, Trưởng phòng Nội vụ, Trưởng phòng Kinh tế Quận 3 và bà Phạm Thanh Mai chịu trách nhiệm thi hành quyết định này.

Người ký: Chủ tịch Lê Minh Hoàng (đã ký đóng dấu)
Hiệu lực: Kể từ ngày ký ban hành.`
  },
  {
    id: 'sample-cv',
    name: 'Công văn triển khai tiêm chủng y tế.txt',
    type: 'cong_van' as DocumentType,
    label: 'Công văn (Mẫu y tế dự phòng)',
    content: `SỞ Y TẾ THÀNH PHỐ HÀ NỘI
Số: 1089/SYT-NVY
Hà Nội, ngày 24 tháng 06 năm 2026

Về việc triển khai chiến dịch tiêm chủng tăng cường bảo vệ trẻ em mùa hè năm 2026

Kính gửi:
- Trung tâm Kiểm soát bệnh tật thành phố (CDC);
- Ủy ban nhân dân các quận, huyện, thị xã.

Nhằm chủ động bảo vệ sức khỏe trẻ em trước dịch sởi mùa hè, Sở Y Tế yêu cầu các đơn vị trực thuộc thực hiện ngay nhiệm vụ sau:
1. Trung tâm Kiểm soát bệnh tật thành phố (CDC): Tiếp nhận và cấp phát 50.000 liều vắc xin cho các trung tâm y tế quận huyện trước ngày 30/06/2026.
2. UBND các quận huyện: Chỉ đạo Trạm y tế phường xã rà soát trẻ từ 1 đến 5 tuổi chưa tiêm đủ mũi sởi, lập danh sách và mời tiêm chủng xong trước ngày 10/07/2026.
3. Tổ chức truyền thông giáo dục sức khỏe rộng rãi trên đài phát thanh địa phương.

Nơi nhận:
- Như trên;
- Bộ Y tế (để báo cáo);
- Lưu: VT, NVY.

GIÁM ĐỐC
Trần Thị Quốc Anh`
  },
  {
    id: 'sample-bc',
    name: 'Báo cáo cải cách hành chính Quý II.txt',
    type: 'bao_cao' as DocumentType,
    label: 'Báo cáo (Mẫu cải cách hành chính)',
    content: `VĂN PHÒNG ỦY BAN NHÂN DÂN HUYỆN HÒA VANG
Số: 142/BC-VP
Hòa Vang, ngày 22 tháng 06 năm 2026

BÁO CÁO
Tình hình thực hiện cải cách hành chính và số hóa hồ sơ Quý II năm 2026

Thực hiện Chương trình chuyển đổi số quốc gia, Văn phòng UBND huyện báo cáo tiến độ số hóa hồ sơ tại bộ phận Một cửa Quý II/2026:

1. Bảng tổng số liệu giải quyết hồ sơ công vụ:
- Hồ sơ đất đai: Chỉ tiêu 500 hồ sơ - Số hóa thành công 480 hồ sơ (Đạt tỷ lệ 96%).
- Hồ sơ tư pháp, hộ tịch: Chỉ tiêu 1200 hồ sơ - Số hóa thành công 1180 hồ sơ (Đạt tỷ lệ 98.3%).
- Đăng ký kinh doanh: Chỉ tiêu 300 hồ sơ - Số hóa thành công 295 hồ sơ (Đạt tỷ lệ 98.3%).
- Tổng cộng toàn ngành: Chỉ tiêu 2000 hồ sơ - Thực tế số hóa 1955 hồ sơ (Đạt tỷ lệ trung bình là 97.75%).

2. Đánh giá và kết luận:
Đại đa số các phòng ban hoàn thành tốt chỉ tiêu. Tuy nhiên, thời gian đồng bộ hồ sơ dịch vụ công sang cơ sở dữ liệu quốc gia đôi lúc bị nghẽn mạng vào khung giờ cao điểm (từ 14h đến 16h). Đề xuất Sở Thông tin và Truyền thông nâng cấp băng thông đường truyền dùng riêng.

Phó Chánh Văn phòng
Nguyễn Hữu Chiến`
  },
  {
    id: 'sample-bb',
    name: 'Biên bản họp triển khai dịch vụ công trực tuyến.txt',
    type: 'bien_ban' as DocumentType,
    label: 'Biên bản (Mẫu triển khai CNTT)',
    content: `BIÊN BẢN CUỘC HỌP
Thống nhất giải pháp liên thông dữ liệu hộ tịch của Sở Tư pháp và Sở Y tế

Thời gian: 09h30 ngày 23 tháng 06 năm 2026
Địa điểm: Phòng họp số 1, Sở Tư pháp tỉnh Đồng Nai
Thành phần tham dự:
- Đồng chí Nguyễn Minh Tiến (Phó Giám đốc Sở Tư pháp - Chủ trì)
- Đồng chí Hoàng Thùy Linh (Phó Phòng CNTT Sở Y tế - Đại biểu)
- Đồng chí Lê Văn Bắc (Chuyên viên Phòng Hành chính tư pháp - Thư ký)

Nội dung thảo luận:
Đánh giá lỗi liên thông khai sinh trực tuyến giữa hai ngành. Thống nhất xây dựng chuẩn API chia sẻ dữ liệu và phân công thực hiện nâng cấp hệ thống phần mềm dùng chung.

Phân công nhiệm vụ thực thi:
1. Đồng chí Nguyễn Minh Tiến phê duyệt đề xuất kỹ thuật liên thông trước ngày 30/06/2026.
2. Đồng chí Hoàng Thùy Linh chủ trì xây dựng tài liệu đặc tả API và triển khai chạy thử nghiệm trước ngày 05/07/2026.
3. Đồng chí Lê Văn Bắc tổng hợp ý kiến, hoàn thiện biên bản họp gửi hai Sở trước ngày 25/06/2026.

Chủ trì cuộc họp
Nguyễn Minh Tiến`
  }
];

export const DigitizeModule: React.FC<DigitizeModuleProps> = ({ documents, onRefresh, isLoadingDocs }) => {
  const [fileName, setFileName] = useState('');
  const [documentType, setDocumentType] = useState<DocumentType | 'auto'>('auto');
  const [pastedText, setPastedText] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState<string | null>(null);
  const [isDigitizing, setIsDigitizing] = useState(false);
  const [digitizeStep, setDigitizeStep] = useState<number | null>(null);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const processFile = (file: File) => {
    setFileName(file.name);
    // If it's an image, read as base64
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setSelectedImage(event.target.result as string);
          // Extract pure base64
          const base64Parts = (event.target.result as string).split(',');
          if (base64Parts.length > 1) {
            setSelectedImage(base64Parts[1]);
            setImageMime(file.type);
          }
        }
      };
      reader.readAsDataURL(file);
    } else {
      setSelectedImage(null);
      setImageMime(null);
    }

    // Try auto-detecting types based on name
    const lowerName = file.name.toLowerCase();
    if (lowerName.includes('quyet_dinh') || lowerName.includes('qd') || lowerName.includes('quyetdinh')) {
      setDocumentType('quyet_dinh');
    } else if (lowerName.includes('cong_van') || lowerName.includes('cv') || lowerName.includes('congvan')) {
      setDocumentType('cong_van');
    } else if (lowerName.includes('bao_cao') || lowerName.includes('bc') || lowerName.includes('baocao')) {
      setDocumentType('bao_cao');
    } else if (lowerName.includes('bien_ban') || lowerName.includes('bb') || lowerName.includes('bienban')) {
      setDocumentType('bien_ban');
    } else {
      setDocumentType('auto');
    }
  };

  const loadSampleTemplate = (tpl: typeof SAMPLE_TEMPLATES[0]) => {
    setFileName(tpl.name);
    setDocumentType(tpl.type);
    setPastedText(tpl.content);
    setSelectedImage(null);
    setImageMime(null);
    setFeedbackMsg({ type: 'success', text: `Đã nạp văn bản mẫu: ${tpl.label}` });
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const runDigitizationPipeline = async () => {
    if (!fileName) {
      setFeedbackMsg({ type: 'error', text: 'Vui lòng tải tệp lên hoặc nhập tên tệp số hóa.' });
      return;
    }

    setIsDigitizing(true);
    setFeedbackMsg(null);

    // Simulate stepping through the requested digitization pipeline visually!
    // Quy trình: Tải tệp (1) -> Nhận diện loại hồ sơ (2) -> Trích xuất nội dung (3) -> Chuẩn hóa dữ liệu (4) -> Lưu cơ sở dữ liệu (5)
    try {
      setDigitizeStep(1); // Tải tệp
      await new Promise(r => setTimeout(r, 600));

      setDigitizeStep(2); // Nhận diện loại hồ sơ
      await new Promise(r => setTimeout(r, 600));

      setDigitizeStep(3); // Trích xuất nội dung
      await new Promise(r => setTimeout(r, 600));

      setDigitizeStep(4); // Chuẩn hóa dữ liệu
      await new Promise(r => setTimeout(r, 600));

      setDigitizeStep(5); // Lưu cơ sở dữ liệu

      const payload = {
        ten_file: fileName,
        loai_yeu_cau: documentType === 'auto' ? null : documentType,
        noi_dung_text: pastedText,
        file_base64: selectedImage,
        file_mime_type: imageMime
      };

      const response = await fetch('/api/documents/digitize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (result.success) {
        setFeedbackMsg({ type: 'success', text: `Đã số hóa thành công tệp: ${result.document.ten_file}` });
        // Clear form
        setFileName('');
        setPastedText('');
        setSelectedImage(null);
        setImageMime(null);
        setDocumentType('auto');
        if (fileInputRef.current) fileInputRef.current.value = '';
        
        onRefresh();
        setSelectedDocId(result.document.id); // Auto highlight the newly created doc!
      } else {
        throw new Error(result.error || 'Lỗi xử lý số hóa tệp.');
      }
    } catch (err: any) {
      console.error(err);
      setFeedbackMsg({ type: 'error', text: err.message || 'Lỗi kết nối máy chủ.' });
    } finally {
      setIsDigitizing(false);
      setDigitizeStep(null);
    }
  };

  const deleteDoc = async (id: string, name: string) => {
    if (!confirm(`Bạn chắc chắn muốn xóa tài liệu số hóa "${name}" khỏi hệ thống?`)) return;
    try {
      const response = await fetch(`/api/documents/${id}`, {
        method: 'DELETE'
      });
      const res = await response.json();
      if (res.success) {
        setFeedbackMsg({ type: 'success', text: `Đã xóa tài liệu khỏi hệ thống.` });
        if (selectedDocId === id) setSelectedDocId(null);
        onRefresh();
        setTimeout(() => setFeedbackMsg(null), 3000);
      } else {
        setFeedbackMsg({ type: 'error', text: res.error || 'Lỗi khi xóa tệp.' });
      }
    } catch (e) {
      setFeedbackMsg({ type: 'error', text: 'Không thể kết nối đến máy chủ.' });
    }
  };

  const resetAllDocs = async () => {
    if (!confirm('Bạn có muốn khôi phục cơ sở dữ liệu hồ sơ về trạng thái mẫu ban đầu? Toàn bộ các tài liệu tự thêm sẽ bị xóa.')) return;
    try {
      const response = await fetch('/api/documents/reset', { method: 'POST' });
      const res = await response.json();
      if (res.success) {
        setFeedbackMsg({ type: 'success', text: 'Khôi phục kho lưu trữ mẫu thành công!' });
        onRefresh();
        setSelectedDocId(null);
        setTimeout(() => setFeedbackMsg(null), 3000);
      }
    } catch (e) {
      setFeedbackMsg({ type: 'error', text: 'Lỗi phục hồi dữ liệu.' });
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  // Render detail view of metadata based on category
  const renderMetadataDetail = (doc: DigitizedDocument) => {
    const meta = doc.metadata;
    if (doc.loai === 'quyet_dinh' && meta.quyet_dinh) {
      const qd = meta.quyet_dinh;
      return (
        <div className="space-y-3 bg-slate-50 p-4 rounded-lg border border-slate-200">
          <div className="flex items-center space-x-2 text-indigo-700 font-semibold text-sm">
            <FileText className="h-4 w-4" />
            <span>Thuộc tính Quyết định ban hành</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div><span className="font-medium text-slate-500">Số quyết định:</span> <span className="font-mono text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded">{qd.so_quyet_dinh}</span></div>
            <div><span className="font-medium text-slate-500">Ngày ban hành:</span> <span className="text-slate-800">{qd.ngay_ban_hanh}</span></div>
            <div><span className="font-medium text-slate-500">Cơ quan ban hành:</span> <span className="text-slate-800">{qd.co_quan_ban_hanh}</span></div>
            <div><span className="font-medium text-slate-500">Người ký:</span> <span className="text-slate-800 font-medium">{qd.nguoi_ky}</span></div>
            <div className="md:col-span-2"><span className="font-medium text-slate-500">Nội dung chính:</span> <p className="text-slate-700 mt-0.5 italic">{qd.noi_dung_chinh}</p></div>
            <div className="md:col-span-2"><span className="font-medium text-slate-500">Hiệu lực văn bản:</span> <span className="text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">{qd.hieu_luc}</span></div>
          </div>
        </div>
      );
    }

    if (doc.loai === 'cong_van' && meta.cong_van) {
      const cv = meta.cong_van;
      return (
        <div className="space-y-3 bg-slate-50 p-4 rounded-lg border border-slate-200">
          <div className="flex items-center space-x-2 text-indigo-700 font-semibold text-sm">
            <FileText className="h-4 w-4" />
            <span>Thuộc tính Công văn nghiệp vụ</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div><span className="font-medium text-slate-500">Số công văn:</span> <span className="font-mono text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded">{cv.so_cong_van}</span></div>
            <div><span className="font-medium text-slate-500">Ngày ban hành:</span> <span className="text-slate-800">{cv.ngay_ban_hanh}</span></div>
            <div><span className="font-medium text-slate-500">Nơi gửi (Cơ quan gửi):</span> <span className="text-slate-800">{cv.noi_gui}</span></div>
            <div><span className="font-medium text-slate-500">Nơi nhận (Cơ quan nhận):</span> <span className="text-slate-800">{cv.noi_nhan}</span></div>
            <div className="md:col-span-2"><span className="font-medium text-slate-500">Nội dung chỉ đạo:</span> <p className="text-slate-700 mt-0.5 bg-white p-2 rounded border border-slate-100">{cv.noi_dung}</p></div>
          </div>
        </div>
      );
    }

    if (doc.loai === 'bao_cao' && meta.bao_cao) {
      const bc = meta.bao_cao;
      return (
        <div className="space-y-3 bg-slate-50 p-4 rounded-lg border border-slate-200">
          <div className="flex items-center space-x-2 text-indigo-700 font-semibold text-sm">
            <FileSpreadsheet className="h-4 w-4" />
            <span>Thuộc tính Báo cáo tổng hợp</span>
          </div>
          <div className="grid grid-cols-1 gap-3 text-xs">
            <div><span className="font-medium text-slate-500">Tiêu đề báo cáo:</span> <span className="text-slate-800 font-semibold text-sm block mt-0.5">{bc.tieu_de}</span></div>
            <div><span className="font-medium text-slate-500">Khoảng thời gian:</span> <span className="text-slate-800 bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded">{bc.khoang_thoi_gian}</span></div>
            <div>
              <span className="font-medium text-slate-500 block mb-1">Bảng số liệu cấu trúc (Markdown):</span>
              <pre className="font-mono text-xs text-slate-600 bg-white p-2 rounded-lg border border-slate-200 overflow-x-auto whitespace-pre">
                {bc.bang_so_lieu}
              </pre>
            </div>
            <div><span className="font-medium text-slate-500">Kết luận / Đánh giá phát hiện:</span> <p className="text-slate-700 mt-0.5 bg-white p-2 rounded border border-slate-100 font-medium italic">{bc.ket_luan}</p></div>
          </div>
        </div>
      );
    }

    if (doc.loai === 'bien_ban' && meta.bien_ban) {
      const bb = meta.bien_ban;
      return (
        <div className="space-y-3 bg-slate-50 p-4 rounded-lg border border-slate-200">
          <div className="flex items-center space-x-2 text-indigo-700 font-semibold text-sm">
            <ClipboardList className="h-4 w-4" />
            <span>Thuộc tính Biên bản cuộc họp</span>
          </div>
          <div className="grid grid-cols-1 gap-3 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div><span className="font-medium text-slate-500">Thời gian họp:</span> <span className="text-slate-800 block mt-0.5 font-medium">{bb.thoi_gian}</span></div>
              <div><span className="font-medium text-slate-500">Thành phần tham dự:</span> <span className="text-slate-800 block mt-0.5">{bb.thanh_phan}</span></div>
            </div>
            <div><span className="font-medium text-slate-500">Nội dung tóm lược:</span> <p className="text-slate-700 mt-0.5 bg-white p-2 rounded border border-slate-100">{bb.noi_dung}</p></div>
            <div><span className="font-medium text-slate-500 block mb-0.5">Nhiệm vụ bàn giao / phân công:</span> 
              <p className="text-indigo-800 bg-indigo-50 border border-indigo-100 p-2 rounded whitespace-pre-line font-medium">
                {bb.nhiem_vu}
              </p>
            </div>
          </div>
        </div>
      );
    }

    if (doc.loai === 'ho_so_hanh_chinh' && meta.ho_so_hanh_chinh) {
      const hs = meta.ho_so_hanh_chinh;
      const getStatusBadge = (status: string) => {
        switch (status) {
          case 'Đang xử lý': return 'bg-amber-100 text-amber-800 border-amber-200';
          case 'Đã hoàn thành': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
          case 'Từ chối': return 'bg-red-100 text-red-800 border-red-200';
          default: return 'bg-blue-100 text-blue-800 border-blue-200';
        }
      };
      return (
        <div className="space-y-3 bg-slate-50 p-4 rounded-lg border border-slate-200">
          <div className="flex items-center space-x-2 text-indigo-700 font-semibold text-sm">
            <UserCheck className="h-4 w-4" />
            <span>Thuộc tính Hồ sơ Hành chính cư dân</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div><span className="font-medium text-slate-500">Mã hồ sơ tiếp nhận:</span> <span className="font-mono text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded block w-fit mt-0.5 font-bold">{hs.ma_ho_so}</span></div>
            <div><span className="font-medium text-slate-500">Họ tên công dân nộp:</span> <span className="text-slate-800 font-semibold block mt-0.5">{hs.ho_ten}</span></div>
            <div className="md:col-span-2"><span className="font-medium text-slate-500">Thông tin liên hệ, cư trú:</span> <span className="text-slate-800 block mt-0.5">{hs.thong_tin_lien_he}</span></div>
            <div className="md:col-span-2"><span className="font-medium text-slate-500">Trạng thái giải quyết:</span> 
              <span className={`inline-block ml-2 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusBadge(hs.trang_thai)}`}>
                ● {hs.trang_thai}
              </span>
            </div>
          </div>
        </div>
      );
    }

    return <div className="text-xs text-slate-400">Không tìm thấy trường siêu dữ liệu có cấu trúc.</div>;
  };

  const selectedDoc = documents.find(d => d.id === selectedDocId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="govai-digitization-module">
      
      {/* LEFT: FILE UPLOAD AND METADATA EXTRACTOR */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <Upload className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-800">Tải lên & Trích xuất hồ sơ</h2>
            </div>
            <span className="text-xs text-slate-500 font-mono">Phân hệ 1</span>
          </div>

          {/* Quick sample templates */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 block">Chọn nhanh tài liệu mẫu để thử nghiệm AI:</label>
            <div className="grid grid-cols-2 gap-2">
              {SAMPLE_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  onClick={() => loadSampleTemplate(tpl)}
                  type="button"
                  className="text-left text-[11px] px-2 py-1.5 rounded bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 border border-slate-200 transition-all font-medium truncate"
                >
                  ⚡ {tpl.label}
                </button>
              ))}
            </div>
          </div>

          {/* File drag-drop input */}
          <div 
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className="border-2 border-dashed border-slate-300 hover:border-indigo-500 rounded-xl p-6 text-center cursor-pointer transition-all bg-slate-50 hover:bg-slate-100/50 group relative"
            onClick={() => fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileSelect} 
              className="hidden" 
              accept=".pdf,.docx,.xlsx,.jpg,.png,.txt"
            />
            <div className="flex flex-col items-center space-y-2">
              <div className="h-10 w-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-110 transition-all shadow-sm">
                <Upload className="h-5 w-5" />
              </div>
              <p className="text-xs font-semibold text-slate-700">Kéo thả tệp hoặc nhấp để chọn</p>
              <p className="text-[10px] text-slate-400">Hỗ trợ PDF, DOCX, XLSX, JPG, PNG, TXT (tối đa 15MB)</p>
            </div>
          </div>

          {/* Config fields */}
          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Tên tài liệu số hóa:</label>
              <input 
                type="text" 
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                placeholder="VD: QD_126_UBND_Q3.pdf"
                className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Loại hồ sơ:</label>
                <select 
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value as DocumentType | 'auto')}
                  className="w-full text-xs border border-slate-200 rounded-lg px-2.5 py-2 focus:ring-1 focus:ring-indigo-500 outline-none bg-white text-slate-700 font-medium"
                >
                  <option value="auto">🔍 Tự động nhận diện (AI)</option>
                  <option value="quyet_dinh">Quyết định</option>
                  <option value="cong_van">Công văn</option>
                  <option value="bao_cao">Báo cáo</option>
                  <option value="bien_ban">Biên bản họp</option>
                  <option value="ho_so_hanh_chinh">Hồ sơ hành chính</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Mã hóa tệp lưu trữ:</label>
                <div className="text-[11px] font-mono text-slate-500 py-2.5 px-3 bg-slate-100 rounded-lg border border-slate-200 overflow-x-auto truncate">
                  {fileName ? `/storage/2026/.../${fileName}` : 'Chờ nạp tệp gốc...'}
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-600">Nội dung trích xuất thô hoặc ảnh quét:</label>
                {selectedImage && <span className="text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 font-medium">📷 Có dữ liệu ảnh gốc</span>}
              </div>
              <textarea 
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="Dán nội dung văn bản hành chính vào đây để trích xuất metadata bằng AI, hoặc hệ thống sẽ tự sinh nội dung thực tế..."
                className="w-full h-32 text-xs border border-slate-200 rounded-lg px-3 py-2 focus:ring-1 focus:ring-indigo-500 outline-none font-mono text-slate-600 resize-none"
              />
            </div>
          </div>

          {/* Feedback messages */}
          {feedbackMsg && (
            <div className={`flex items-start space-x-2 p-3 rounded-lg text-xs ${feedbackMsg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' : 'bg-rose-50 text-rose-800 border border-rose-100'}`}>
              {feedbackMsg.type === 'success' ? <CheckCircle className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" /> : <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />}
              <span>{feedbackMsg.text}</span>
            </div>
          )}

          {/* Button Submit Digitization */}
          <button
            onClick={runDigitizationPipeline}
            disabled={isDigitizing || !fileName}
            className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-bold py-2.5 rounded-lg text-xs hover:from-indigo-700 hover:to-indigo-800 disabled:from-slate-300 disabled:to-slate-400 disabled:cursor-not-allowed shadow-sm transition-all flex items-center justify-center space-x-1.5"
          >
            {isDigitizing ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                <span>Đang số hóa hồ sơ...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>Bắt đầu Số hóa bằng AI</span>
              </>
            )}
          </button>
        </div>

        {/* Visual pipeline representation */}
        {isDigitizing && (
          <div className="bg-slate-900 text-white rounded-xl p-4 shadow-md space-y-3 font-mono text-xs">
            <div className="flex items-center space-x-2 border-b border-slate-800 pb-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-bold text-slate-300 text-[11px]">GOVAI DIGITIZATION RUNTIME PIPELINE</span>
            </div>
            <div className="space-y-2 text-[11px]">
              <div className={`flex items-center justify-between ${digitizeStep === 1 ? 'text-indigo-400 font-bold' : digitizeStep && digitizeStep > 1 ? 'text-emerald-400' : 'text-slate-500'}`}>
                <span>1. Tải lên & Tạo bản sao vật lý (/storage/2026/...)</span>
                <span>{digitizeStep && digitizeStep > 1 ? '✓ Xong' : digitizeStep === 1 ? '● Đang chạy' : 'Chờ...'}</span>
              </div>
              <div className={`flex items-center justify-between ${digitizeStep === 2 ? 'text-indigo-400 font-bold' : digitizeStep && digitizeStep > 2 ? 'text-emerald-400' : 'text-slate-500'}`}>
                <span>2. Nhận diện cấu trúc văn bản hành chính</span>
                <span>{digitizeStep && digitizeStep > 2 ? '✓ Xong' : digitizeStep === 2 ? '● Đang chạy' : 'Chờ...'}</span>
              </div>
              <div className={`flex items-center justify-between ${digitizeStep === 3 ? 'text-indigo-400 font-bold' : digitizeStep && digitizeStep > 3 ? 'text-emerald-400' : 'text-slate-500'}`}>
                <span>3. Trích xuất OCR thông tin nhạy cảm</span>
                <span>{digitizeStep && digitizeStep > 3 ? '✓ Xong' : digitizeStep === 3 ? '● Đang chạy' : 'Chờ...'}</span>
              </div>
              <div className={`flex items-center justify-between ${digitizeStep === 4 ? 'text-indigo-400 font-bold' : digitizeStep && digitizeStep > 4 ? 'text-emerald-400' : 'text-slate-500'}`}>
                <span>4. Chuẩn hóa schema tiếng Việt hành chính</span>
                <span>{digitizeStep && digitizeStep > 4 ? '✓ Xong' : digitizeStep === 4 ? '● Đang chạy' : 'Chờ...'}</span>
              </div>
              <div className={`flex items-center justify-between ${digitizeStep === 5 ? 'text-indigo-400 font-bold' : 'text-slate-500'}`}>
                <span>5. Đồng bộ lưu trữ và liên kết cơ sở dữ liệu</span>
                <span>{digitizeStep === 5 ? '● Hoàn tất' : 'Chờ...'}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* RIGHT: LIST OF DIGITIZED DOCUMENTS */}
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <Database className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-800">Kho dữ liệu số hóa hành chính</h2>
            </div>
            <button 
              onClick={resetAllDocs}
              className="text-xs text-slate-500 hover:text-indigo-600 hover:bg-slate-50 px-2 py-1 rounded border border-slate-200 transition-all flex items-center space-x-1 font-semibold"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Khôi phục dữ liệu mẫu</span>
            </button>
          </div>

          {/* Table list of documents */}
          <div className="overflow-x-auto">
            {isLoadingDocs ? (
              <div className="text-center py-12 space-y-2">
                <RefreshCw className="h-8 w-8 text-indigo-500 animate-spin mx-auto" />
                <p className="text-xs text-slate-500">Đang đồng bộ dữ liệu hồ sơ...</p>
              </div>
            ) : documents.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs italic">
                Chưa có tài liệu nào được số hóa trên hệ thống. Hãy thử dán nội dung mẫu để bắt đầu!
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100">
                    <th className="py-2.5 px-3">Tên tài liệu / Đường dẫn lưu</th>
                    <th className="py-2.5 px-3 w-28">Phân loại</th>
                    <th className="py-2.5 px-3 w-24">Ngày số hóa</th>
                    <th className="py-2.5 px-3 w-20 text-center">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {documents.map((doc) => {
                    const isSelected = selectedDocId === doc.id;
                    const loaiLabels: Record<DocumentType, { text: string, color: string }> = {
                      quyet_dinh: { text: 'Quyết định', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
                      cong_van: { text: 'Công văn', color: 'bg-blue-100 text-blue-800 border-blue-200' },
                      bao_cao: { text: 'Báo cáo', color: 'bg-amber-100 text-amber-800 border-amber-200' },
                      bien_ban: { text: 'Biên bản họp', color: 'bg-teal-100 text-teal-800 border-teal-200' },
                      ho_so_hanh_chinh: { text: 'Hồ sơ dân cư', color: 'bg-purple-100 text-purple-800 border-purple-200' }
                    };

                    const label = loaiLabels[doc.loai] || { text: doc.loai, color: 'bg-slate-100 text-slate-800' };

                    return (
                      <React.Fragment key={doc.id}>
                        <tr 
                          className={`hover:bg-slate-50 cursor-pointer transition-all ${isSelected ? 'bg-indigo-50/50 hover:bg-indigo-50 font-medium' : ''}`}
                          onClick={() => setSelectedDocId(isSelected ? null : doc.id)}
                        >
                          <td className="py-3 px-3">
                            <div className="font-bold text-slate-800">{doc.ten_file}</div>
                            <div className="text-[10px] text-slate-400 font-mono select-all">{doc.duong_dan}</div>
                          </td>
                          <td className="py-3 px-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${label.color}`}>
                              {label.text}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-slate-500 text-[11px]">
                            {new Date(doc.ngay_tao).toLocaleDateString('vi-VN')}
                          </td>
                          <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-center space-x-1">
                              <button
                                onClick={() => setSelectedDocId(isSelected ? null : doc.id)}
                                title="Xem siêu dữ liệu chi tiết"
                                className={`p-1 rounded hover:bg-slate-200 text-slate-600 ${isSelected ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200' : ''}`}
                              >
                                {isSelected ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                              </button>
                              <button
                                onClick={() => deleteDoc(doc.id, doc.ten_file)}
                                title="Xóa tài liệu"
                                className="p-1 rounded text-rose-600 hover:bg-rose-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {/* Collapsible detail metadata area */}
                        {isSelected && (
                          <tr>
                            <td colSpan={4} className="bg-slate-50/40 p-4 border-l-4 border-indigo-500">
                              <div className="space-y-4">
                                
                                {/* Structural metadata view */}
                                {renderMetadataDetail(doc)}

                                {/* Raw text output area */}
                                <div className="space-y-1 bg-white p-3 rounded-lg border border-slate-200">
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-slate-500">Bản ghi trích văn bản đầy đủ:</span>
                                    <button
                                      onClick={() => copyToClipboard(doc.noi_dung_raw, doc.id)}
                                      className="text-[10px] text-indigo-600 hover:bg-slate-100 px-2 py-0.5 rounded border border-slate-200 flex items-center space-x-1"
                                    >
                                      <Copy className="h-2.5 w-2.5" />
                                      <span>{copiedId === doc.id ? 'Đã sao chép!' : 'Sao chép văn bản'}</span>
                                    </button>
                                  </div>
                                  <pre className="font-mono text-[11px] text-slate-600 bg-slate-50/60 p-3 rounded border border-slate-100 max-h-48 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                                    {doc.noi_dung_raw}
                                  </pre>
                                </div>

                                <div className="text-[10px] text-slate-400 flex justify-between items-center bg-slate-100/50 p-2 rounded">
                                  <span>Tên gốc: {doc.ten_file} ({doc.kich_thuoc})</span>
                                  <span>UUID: {doc.id}</span>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

    </div>
  );
};
