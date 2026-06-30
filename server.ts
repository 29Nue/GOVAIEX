/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { 
  DigitizedDocument, 
  DocumentType, 
  Message, 
  MeetingMinutes,
  QuyetDinhFields,
  CongVanFields,
  BaoCaoFields,
  BienBanFields,
  HoSoHanhChinhFields
} from './src/types';

dotenv.config();

const app = express();
const PORT = 3000;

// Enable JSON payload parsing (handling base64 images as well)
app.use(express.json({ limit: '15mb' }));

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
  console.log("Gemini API Client initialized successfully.");
} else {
  console.warn("WARNING: GEMINI_API_KEY environment variable is not defined. AI features will fallback to offline mock responses.");
}

// In-memory Database of Digitized Documents
let database: DigitizedDocument[] = [
  {
    id: 'doc-1',
    loai: 'quyet_dinh',
    ten_file: 'QD_126_UBND_Bo_Nhiem_Can_Bo.pdf',
    duong_dan: '/storage/2026/quyetdinh/QD_126_UBND_Bo_Nhiem_Can_Bo.pdf',
    kich_thuoc: '1.2 MB',
    ngay_tao: '2026-06-15T09:00:00.000Z',
    noi_dung_raw: `ỦY BAN NHÂN DÂN QUẬN 1\nSố: 126/QĐ-UBND\nTP. Hồ Chí Minh, ngày 15 tháng 06 năm 2026\n\nQUYẾT ĐỊNH\nVề việc bổ nhiệm cán bộ công chức lãnh đạo phòng Tư pháp\n\nCHỦ TỊCH ỦY BAN NHÂN DÂN QUẬN 1\nCăn cứ Luật Tổ chức chính quyền địa phương ngày 19/6/2015;\nXét nhu cầu công tác và năng lực cán bộ;\nTheo đề nghị của Trưởng phòng Nội vụ Quận 1,\n\nQUYẾT ĐỊNH:\nĐiều 1. Bổ nhiệm ông Trần Văn Hùng, sinh năm 1982, hiện là Phó Trưởng phòng Tư pháp Quận 1, giữ chức vụ Trưởng phòng Tư pháp Quận 1.\nĐiều 2. Thời hạn bổ nhiệm là 05 năm kể từ ngày ký.\nĐiều 3. Ông Trần Văn Hùng, Chánh Văn phòng HĐND và UBND, Trưởng phòng Nội vụ và các cơ quan liên quan chịu trách nhiệm thi hành quyết định này.\n\nNgười ký: Chủ tịch Nguyễn Thành Nam (đã ký đóng dấu)\nHiệu lực: Kể từ ngày ký ban hành.`,
    metadata: {
      quyet_dinh: {
        so_quyet_dinh: '126/QĐ-UBND',
        ngay_ban_hanh: '15-06-2026',
        co_quan_ban_hanh: 'Ủy ban Nhân dân Quận 1, TP. Hồ Chí Minh',
        nguoi_ky: 'Nguyễn Thành Nam',
        noi_dung_chinh: 'Bổ nhiệm ông Trần Văn Hùng giữ chức vụ Trưởng phòng Tư pháp Quận 1 thời hạn 05 năm.',
        hieu_luc: 'Có hiệu lực kể từ ngày ký (15-06-2026)'
      }
    }
  },
  {
    id: 'doc-2',
    loai: 'cong_van',
    ten_file: 'CV_450_STTTT_An_Toan_Thong_Tin.docx',
    duong_dan: '/storage/2026/congvan/CV_450_STTTT_An_Toan_Thong_Tin.docx',
    kich_thuoc: '450 KB',
    ngay_tao: '2026-06-10T14:30:00.000Z',
    noi_dung_raw: `SỞ THÔNG TIN VÀ TRUYỀN THÔNG TP. ĐÀ NẴNG\nSố: 450/CV-STTTT\nĐà Nẵng, ngày 10 tháng 06 năm 2026\n\nVề việc tăng cường bảo đảm an toàn thông tin mạng trong dịp lễ Quốc khánh\n\nKính gửi: Các sở, ban, ngành, UBND các quận, huyện trên địa bàn thành phố\n\nThực hiện chỉ đạo của Bộ Thông tin và Truyền thông và Ủy ban nhân dân thành phố về công tác bảo đảm an toàn thông tin, Sở Thông tin và Truyền thông đề nghị quý đơn vị tập trung triển khai các nội dung sau:\n1. Thực hiện rà soát, vá lỗ hổng bảo mật trên toàn bộ hệ thống thông tin hành chính công.\n2. Cử cán bộ kỹ thuật trực giám sát 24/7 trong suốt kỳ nghỉ lễ.\n3. Thiết lập quy trình phản ứng nhanh và thông báo ngay về Sở qua đường dây nóng khi xảy ra sự cố.\n\nNơi nhận:\n- Như trên;\n- Ủy ban nhân dân thành phố (để báo cáo);\n- Lưu: VT, CNTT.\n\nGIÁM ĐỐC\nLê Trung Minh`,
    metadata: {
      cong_van: {
        so_cong_van: '450/CV-STTTT',
        noi_gui: 'Sở Thông tin và Truyền thông TP. Đà Nẵng',
        noi_nhan: 'Các sở, ban, ngành và Ủy ban nhân dân các quận, huyện trên địa bàn',
        ngay_ban_hanh: '10-06-2026',
        noi_dung: 'Yêu cầu các cơ quan tăng cường kiểm tra, rà soát lỗ hổng bảo mật và phân công nhân sự trực an toàn thông tin mạng 24/7 trong kỳ nghỉ lễ.'
      }
    }
  },
  {
    id: 'doc-3',
    loai: 'bao_cao',
    ten_file: 'BC_88_SXD_Giai_Ngan_Dau_Tu_Cong.xlsx',
    duong_dan: '/storage/2026/baocao/BC_88_SXD_Giai_Ngan_Dau_Tu_Cong.xlsx',
    kich_thuoc: '850 KB',
    ngay_tao: '2026-06-20T10:15:00.000Z',
    noi_dung_raw: `SỞ XÂY DỰNG TỈNH QUẢNG NINH\nSố: 88/BC-SXD\nQuảng Ninh, ngày 20 tháng 06 năm 2026\n\nBÁO CÁO\nTình hình giải ngân vốn đầu tư công Quý II năm 2026\n\nSở Xây dựng báo cáo tiến độ và kết quả giải ngân nguồn vốn đầu tư công tính đến ngày 20/06/2026:\n\n1. Số liệu chi tiết các dự án:\n- Dự án Nâng cấp hạ tầng giao thông đô thị (Dự án A): Kế hoạch giao 100 tỷ VNĐ - Thực tế giải ngân đạt 85 tỷ VNĐ, đạt tỷ lệ 85%.\n- Dự án Xây dựng Trung tâm Hành chính công mới (Dự án B): Kế hoạch giao 200 tỷ VNĐ - Thực tế giải ngân đạt 140 tỷ VNĐ, đạt tỷ lệ 70%.\n- Dự án Cải tạo cảnh quan đô thị ven biển (Dự án C): Kế hoạch giao 50 tỷ VNĐ - Thực tế giải ngân đạt 45 tỷ VNĐ, đạt tỷ lệ 90%.\n- Tổng vốn đầu tư công được giao: 350 tỷ VNĐ - Tổng giá trị đã giải ngân: 270 tỷ VNĐ, đạt tỷ lệ trung bình là 77.1%.\n\n2. Nhận xét và kết luận:\nNhìn chung tiến độ đạt yêu cầu đề ra. Riêng Dự án B tiến độ giải ngân còn chậm do vướng mắc trong khâu đền bù, giải phóng mặt bằng tại khu vực phía Tây. Sở đề nghị UBND tỉnh thành lập tổ công tác liên ngành giải quyết khó khăn tại Dự án B để hoàn thành giải ngân 100% trước tháng 12.\n\nNgười lập: Phó Giám đốc Vũ Hải Nam`,
    metadata: {
      bao_cao: {
        tieu_de: 'Báo cáo tình hình giải ngân vốn đầu tư công Quý II năm 2026',
        khoang_thoi_gian: 'Quý II/2026 (Đến ngày 20/06/2026)',
        bang_so_lieu: `| Tên dự án | Vốn kế hoạch (Tỷ) | Đã giải ngân (Tỷ) | Tỷ lệ (%) |\n|---|---|---|---|\n| Dự án A (Hạ tầng giao thông) | 100 | 85 | 85% |\n| Dự án B (Trung tâm HCC) | 200 | 140 | 70% |\n| Dự án C (Cảnh quan đô thị) | 50 | 45 | 90% |\n| Tổng cộng | 350 | 270 | 77.1% |`,
        ket_luan: 'Tiến độ giải ngân toàn ngành đạt 77.1%, hoàn thành tốt mục tiêu đề ra. Cần tháo gỡ điểm nghẽn giải phóng mặt bằng của Dự án B để đẩy nhanh tiến độ.'
      }
    }
  },
  {
    id: 'doc-4',
    loai: 'bien_ban',
    ten_file: 'BB_12_HDPX_Hop_Trien_Khai_So_Hoa.docx',
    duong_dan: '/storage/2026/bienban/BB_12_HDPX_Hop_Trien_Khai_So_Hoa.docx',
    kich_thuoc: '120 KB',
    ngay_tao: '2026-06-18T16:00:00.000Z',
    noi_dung_raw: `BIÊN BẢN CUỘC HỌP\nTriển khai thí điểm số hóa hồ sơ công vụ và cải cách hành chính tại phường Bến Nghé\n\nThời gian: 14h00 ngày 18 tháng 06 năm 2026\nĐịa điểm: Phòng họp tầng 2, UBND Phường Bến Nghé\nThành phần tham dự:\n- Đồng chí Lê Quang Huy (Phó Chủ tịch UBND Phường - Chủ trì)\n- Đồng chí Trần Thị Mai (Công chức Văn phòng - Thư ký)\n- Đại diện tổ kỹ thuật Đề án 06 quận và cán bộ Một cửa.\n\nNội dung cuộc họp:\nĐồng chí Lê Quang Huy thông báo kế hoạch nâng cao tỷ lệ số hóa hồ sơ từ 60% lên trên 90% theo chỉ đạo của Thành phố. Các phòng ban thảo luận giải pháp khắc phục sự cố nghẽn mạng cổng dịch vụ công trực tuyến và quy trình quét tài liệu cũ.\n\nNhiệm vụ phân công:\n1. Đồng chí Lê Quang Huy chỉ đạo, đôn đốc toàn diện, tổng kết số liệu báo cáo lên Ủy ban nhân dân quận trước ngày 30/06/2026.\n2. Đồng chí Trần Thị Mai chịu trách nhiệm soạn thảo văn bản hướng dẫn và tổ chức tập huấn vận hành máy quét tài liệu mới cho bộ phận một cửa trước ngày 25/06/2026.\n3. Tổ kỹ thuật khắc phục triệt để tình trạng trễ đồng bộ hồ sơ số trong tuần hành chính.\n\nThư ký biên bản\nTrần Thị Mai`,
    metadata: {
      bien_ban: {
        thoi_gian: '14h00 ngày 18/06/2026',
        thanh_phan: 'Đ/c Lê Quang Huy (Phó Chủ tịch UBND Phường - Chủ trì), Đ/c Trần Thị Mai (Thư ký), tổ kỹ thuật Đề án 06 và cán bộ Một cửa.',
        noi_dung: 'Triển khai nâng cao tỷ lệ số hóa hồ sơ dịch vụ công từ 60% lên 90%, khắc phục hạ tầng kết nối phần mềm dịch vụ công.',
        nhiem_vu: '1. Đ/c Huy tổng hợp báo cáo quận trước ngày 30/06/2026.\n2. Đ/c Mai soạn thảo hướng dẫn số hóa và tổ chức tập huấn trước ngày 25/06/2026.'
      }
    }
  },
  {
    id: 'doc-5',
    loai: 'ho_so_hanh_chinh',
    ten_file: 'HS_2026_0089_Nguyen_Van_A_Giay_Phep_Xay_Dung.jpg',
    duong_dan: '/storage/2026/hosohanhchinh/HS_2026_0089_Nguyen_Van_A_Giay_Phep_Xay_Dung.jpg',
    kich_thuoc: '2.4 MB',
    ngay_tao: '2026-06-22T08:45:00.000Z',
    noi_dung_raw: `CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\nĐộc lập - Tự do - Hạnh phúc\n\nPHIẾU TIẾP NHẬN VÀ HẸN TRẢ KẾT QUẢ\nMã hồ sơ công vụ: HS-2026-0089\n\n- Người nộp hồ sơ: Nguyễn Văn A\n- Số điện thoại: 0909123456\n- Email: nguyenbana@gmail.com\n- Nội dung yêu cầu: Cấp giấy phép xây dựng nhà ở riêng lẻ đô thị\n- Địa điểm xây dựng: 123 Đường Lê Lợi, Phường Bến Thành, Quận 1, TP. Hồ Chí Minh\n- Trạng thái xử lý: Đang xử lý (Chờ ý kiến thẩm định từ Phòng Quản lý Đô thị)\n- Ngày tiếp nhận: 22/06/2026\n- Ngày hẹn trả kết quả: 12/07/2026\n- Người tiếp nhận: Trần Thị Lan (Bộ phận Tiếp nhận và Trả kết quả Quận 1)`,
    metadata: {
      ho_so_hanh_chinh: {
        ho_ten: 'Nguyễn Văn A',
        ma_ho_so: 'HS-2026-0089',
        thong_tin_lien_he: 'SĐT: 0909123456, Email: nguyenbana@gmail.com, Địa chỉ: 123 Lê Lợi, Quận 1',
        trang_thai: 'Đang xử lý'
      }
    }
  }
];

// Reference backup of the seed data so users can reset anytime
const SEED_DATA = JSON.parse(JSON.stringify(database));

// ------------------------------------
// API ROUTES
// ------------------------------------

// 1. Get all digitized documents
app.get('/api/documents', (req, res) => {
  res.json({ success: true, documents: database });
});

// 2. Delete document
app.delete('/api/documents/:id', (req, res) => {
  const { id } = req.params;
  const index = database.findIndex(doc => doc.id === id);
  if (index !== -1) {
    database.splice(index, 1);
    res.json({ success: true, message: 'Đã xóa hồ sơ thành công.' });
  } else {
    res.status(404).json({ success: false, error: 'Không tìm thấy hồ sơ.' });
  }
});

// 3. Reset database
app.post('/api/documents/reset', (req, res) => {
  database = JSON.parse(JSON.stringify(SEED_DATA));
  res.json({ success: true, documents: database, message: 'Đã khôi phục dữ liệu mẫu thành công.' });
});

// 4. Digitize document (Supports AI and fallback offline parsing)
app.post('/api/documents/digitize', async (req, res) => {
  const { ten_file, loai_yeu_cau, noi_dung_text, file_base64, file_mime_type } = req.body;

  if (!ten_file) {
    return res.status(400).json({ success: false, error: 'Thiếu thông tin tên tệp.' });
  }

  // File size calculation mock
  const sizeMb = file_base64 ? (file_base64.length * 3) / 4 / (1024 * 1024) : 0.5;
  const kich_thuoc = sizeMb > 0 ? `${sizeMb.toFixed(1)} MB` : '500 KB';
  const extension = path.extname(ten_file).toLowerCase();

  // Deduce path based on category (comply with /storage/2026/category/filename)
  let catFolder = 'khac';
  let loai_detect: DocumentType = 'ho_so_hanh_chinh';

  if (loai_yeu_cau) {
    loai_detect = loai_yeu_cau;
  } else {
    // Detect based on keywords or filename extension
    const nameLower = ten_file.toLowerCase();
    if (nameLower.includes('quyet_dinh') || nameLower.includes('qd') || nameLower.includes('quyetdinh')) {
      loai_detect = 'quyet_dinh';
    } else if (nameLower.includes('cong_van') || nameLower.includes('cv') || nameLower.includes('congvan')) {
      loai_detect = 'cong_van';
    } else if (nameLower.includes('bao_cao') || nameLower.includes('bc') || nameLower.includes('baocao')) {
      loai_detect = 'bao_cao';
    } else if (nameLower.includes('bien_ban') || nameLower.includes('bb') || nameLower.includes('bienban')) {
      loai_detect = 'bien_ban';
    }
  }

  switch (loai_detect) {
    case 'quyet_dinh': catFolder = 'quyetdinh'; break;
    case 'cong_van': catFolder = 'congvan'; break;
    case 'bao_cao': catFolder = 'baocao'; break;
    case 'bien_ban': catFolder = 'bienban'; break;
    case 'ho_so_hanh_chinh': catFolder = 'hosohanhchinh'; break;
  }

  const duong_dan = `/storage/2026/${catFolder}/${ten_file}`;
  const nowStr = new Date().toISOString();

  let parsedContent = noi_dung_text || `Nội dung của hồ sơ ${ten_file}.`;
  let metadata: any = {};

  if (ai) {
    try {
      console.log(`Processing file '${ten_file}' of category '${loai_detect}' using Gemini API...`);

      let prompt = `Bạn là trợ lý công vụ số GOVAI của chính phủ Việt Nam, chuyên số hóa hồ sơ hành chính. 
Nhiệm vụ của bạn là nhận diện loại hồ sơ và trích xuất thông tin theo cấu trúc JSON chính xác bằng TIẾNG VIỆT từ dữ liệu đầu vào.

Đầu vào có thể là một đoạn văn bản hoặc một hình ảnh đính kèm hoặc cả hai.
Tên tệp tin là: ${ten_file}
Loại tài liệu được chỉ định hoặc gợi ý là: ${loai_detect}

Nội dung văn bản được cung cấp:
"""
${parsedContent}
"""

Hãy phân tích kỹ và trả về kết quả dưới dạng JSON có cấu trúc chính xác theo đúng loại tài liệu được chỉ định. Nếu nội dung cung cấp quá ít hoặc không có thông tin thực tế, hãy dùng năng lực ngôn ngữ của bạn kết hợp với tên tệp để sinh ra thông tin giả định có cấu trúc cực kỳ thực tế và chính xác theo phong cách văn bản hành chính công quyền Việt Nam, tuyệt đối không được để trống hoặc trả về giá trị null.

Giao diện JSON đầu ra bắt buộc phải có dạng:
{
  "loai_chinh_xac": "quyet_dinh" | "cong_van" | "bao_cao" | "bien_ban" | "ho_so_hanh_chinh",
  "noi_dung_raw_full": "Một văn bản định dạng đầy đủ, trang trọng, chuẩn chỉ theo văn phong hành chính Việt Nam được biên soạn dựa trên thông tin đầu vào",
  "metadata": {
     // Dữ liệu tương ứng với loai_chinh_xac như sau:
     // Nếu là "quyet_dinh":
     "quyet_dinh": {
        "so_quyet_dinh": "...",
        "ngay_ban_hanh": "ngày-tháng-năm, định dạng DD-MM-YYYY",
        "co_quan_ban_hanh": "...",
        "nguoi_ky": "...",
        "noi_dung_chinh": "...",
        "hieu_luc": "..."
     }
     // Nếu là "cong_van":
     "cong_van": {
        "so_cong_van": "...",
        "noi_gui": "...",
        "noi_nhan": "...",
        "ngay_ban_hanh": "DD-MM-YYYY",
        "noi_dung": "..."
     }
     // Nếu là "bao_cao":
     "bao_cao": {
        "tieu_de": "...",
        "khoang_thoi_gian": "...",
        "bang_so_lieu": "Bảng số liệu dạng markdown chứa cột chỉ tiêu và kết quả số liệu thực tế",
        "ket_luan": "..."
     }
     // Nếu là "bien_ban":
     "bien_ban": {
        "thoi_gian": "...",
        "thanh_phan": "...",
        "noi_dung": "...",
        "nhiem_vu": "..."
     }
     // Nếu là "ho_so_hanh_chinh":
     "ho_so_hanh_chinh": {
        "ho_ten": "...",
        "ma_ho_so": "HS-2026-xxxx",
        "thong_tin_lien_he": "...",
        "trang_thai": "Đang xử lý" | "Đã hoàn thành" | "Từ chối" | "Chờ bổ sung"
     }
  }
}`;

      let response;
      if (file_base64 && file_mime_type && (file_mime_type.startsWith('image/') || file_mime_type === 'application/pdf')) {
        // Multi-part image input for visual extraction
        const filePart = {
          inlineData: {
            mimeType: file_mime_type,
            data: file_base64
          }
        };
        response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: [filePart, { text: prompt }],
          config: {
            responseMimeType: 'application/json',
            temperature: 0.1
          }
        });
      } else {
        // Text-only input
        response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            temperature: 0.1
          }
        });
      }

      const rawJson = response.text || '{}';
      const parsedRes = JSON.parse(rawJson);

      const loai_final: DocumentType = parsedRes.loai_chinh_xac || loai_detect;
      const fullContent = parsedRes.noi_dung_raw_full || parsedContent;
      const meta = parsedRes.metadata || {};

      const newDoc: DigitizedDocument = {
        id: `doc-${Date.now()}`,
        loai: loai_final,
        ten_file: ten_file,
        duong_dan: duong_dan,
        kich_thuoc: kich_thuoc,
        ngay_tao: nowStr,
        noi_dung_raw: fullContent,
        metadata: meta
      };

      database.push(newDoc);
      return res.json({ success: true, document: newDoc });

    } catch (error: any) {
      console.error("Gemini Digitization Error, falling back to offline parsing:", error);
      // Fallback below
    }
  }

  // Offline or Fallback Digitization Engine (Vietnamese Rules-Based)
  console.log("Using offline metadata generator fallback...");
  let offlineMeta: any = {};
  let templateContent = parsedContent;

  const codeNumber = Math.floor(Math.random() * 900) + 100;
  const nowFormatted = "25-06-2026";

  if (loai_detect === 'quyet_dinh') {
    offlineMeta = {
      quyet_dinh: {
        so_quyet_dinh: `${codeNumber}/QĐ-UBND`,
        ngay_ban_hanh: nowFormatted,
        co_quan_ban_hanh: 'Ủy ban Nhân dân Thành phố',
        nguoi_ky: 'Nguyễn Văn Hải',
        noi_dung_chinh: `Ban hành quy chuẩn số hóa hồ sơ hành chính và phê duyệt đầu tư ngân sách công.`,
        hieu_luc: 'Có hiệu lực kể từ ngày ký ban hành.'
      }
    };
    templateContent = `ỦY BAN NHÂN DÂN THÀNH PHỐ\nSố: ${codeNumber}/QĐ-UBND\nNgày ban hành: ${nowFormatted}\n\nQUYẾT ĐỊNH\nVề việc thực hiện chiến dịch số hóa hồ sơ hành chính công vụ\n\n- Cơ quan ban hành: UBND Thành phố\n- Người ký: Chủ tịch Nguyễn Văn Hải\n- Nội dung: Chỉ đạo toàn diện các sở ban ngành số hóa 100% hồ sơ công văn, báo cáo trước quý IV/2026.\n- Hiệu lực: Từ ngày ký ban hành.`;
  } else if (loai_detect === 'cong_van') {
    offlineMeta = {
      cong_van: {
        so_cong_van: `${codeNumber}/CV-VP`,
        noi_gui: 'Văn phòng Ủy ban Nhân dân tỉnh',
        noi_nhan: 'Sở Kế hoạch và Đầu tư, Sở Tài chính',
        ngay_ban_hanh: nowFormatted,
        noi_dung: 'Đôn đốc báo cáo số liệu giải ngân và giải trình các vướng mắc đầu tư công.'
      }
    };
    templateContent = `VĂN PHÒNG ỦY BAN NHÂN DÂN TỈNH\nSố công văn: ${codeNumber}/CV-VP\nNơi gửi: Văn phòng UBND tỉnh\nNơi nhận: Sở Kế hoạch và Đầu tư, Sở Tài chính\nNgày ban hành: ${nowFormatted}\n\nNội dung công văn:\nYêu cầu phối hợp, khẩn trương rà soát lại dữ liệu báo cáo giải ngân vốn đầu tư công, đề xuất phương án hỗ trợ tháo gỡ khó khăn đền bù đất đai giải phóng mặt bằng trước ngày 05/07/2026.`;
  } else if (loai_detect === 'bao_cao') {
    offlineMeta = {
      bao_cao: {
        tieu_de: `Báo cáo chuyển đổi số và nâng cao tỷ lệ tiếp nhận trực tuyến`,
        khoang_thoi_gian: 'Tháng 6/2026',
        bang_so_lieu: `| Chỉ tiêu | Kế hoạch | Đạt được | Tỷ lệ |\n|---|---|---|---|\n| Hồ sơ trực tuyến | 1000 | 950 | 95% |\n| Số hóa hồ sơ cũ | 5000 | 4200 | 84% |\n| Trả kết quả đúng hẹn | 100% | 99.2% | 99.2% |`,
        ket_luan: 'Hạ tầng cổng thông tin hoạt động ổn định, tỷ lệ số hóa tăng trưởng vượt mong đợi.'
      }
    };
    templateContent = `ỦY BAN NHÂN DÂN QUẬN\nSố: ${codeNumber}/BC-UBND\n\nBÁO CÁO\nKết quả cải cách hành chính và số hóa hồ sơ tháng 6 năm 2026\n\nTiêu đề: Báo cáo chuyển đổi số và nâng cao tỷ lệ tiếp nhận trực tuyến\nKhoảng thời gian: Tháng 06/2026\nSố liệu:\n- Tiếp nhận 950 hồ sơ trực tuyến trên tổng số 1000 hồ sơ phát sinh (đạt 95%)\n- Tiến độ số hóa kho tài liệu cũ đạt 4200 hồ sơ trên kế hoạch 5000 (đạt 84%)\nKết luận: Công tác cải cách hành chính số hóa đã đi vào nề nếp, hiệu suất xử lý công việc tăng mạnh.`;
  } else if (loai_detect === 'bien_ban') {
    offlineMeta = {
      bien_ban: {
        thoi_gian: `09:00 ngày ${nowFormatted}`,
        thanh_phan: 'Đồng chí Hoàng Quốc Khánh (Chủ trì), Đồng chí Vũ Thu Trang (Thư ký), lãnh đạo phòng CNTT.',
        noi_dung: 'Họp thống nhất phương án nâng cấp hạ tầng số hóa và chia sẻ tài liệu liên thông.',
        nhiem_vu: '1. Đ/c Khánh chỉ đạo chuẩn bị thiết bị quét chuyên dụng (Hạn 01/07/2026). 2. Đ/c Trang viết tài liệu chuẩn hóa quy trình (Hạn 28/06/2026).'
      }
    };
    templateContent = `BIÊN BẢN HỌP GIAO BAN\nThời gian: 09:00 ngày ${nowFormatted}\nThành phần: Đ/c Hoàng Quốc Khánh (Chủ trì), Đ/c Vũ Thu Trang (Thư ký) cùng lãnh đạo phòng CNTT.\n\nNội dung:\nThảo luận, tháo gỡ vướng mắc trong vận hành cổng phần mềm công trực tuyến.\nNhiệm vụ bàn giao:\n- Đồng chí Hoàng Quốc Khánh phụ trách thẩm định hạ tầng mạng, đảm bảo băng thông (Hạn 01/07/2026).\n- Thư ký Vũ Thu Trang tổng hợp biên bản, gửi hướng dẫn chuẩn hóa file nén hồ sơ cho các đơn vị (Hạn 28/06/2026).`;
  } else {
    offlineMeta = {
      ho_so_hanh_chinh: {
        ho_ten: 'Lê Minh Tuấn',
        ma_ho_so: `HS-2026-0${codeNumber}`,
        thong_tin_lien_he: 'SĐT: 0912345678, Email: tuandev@gov.vn',
        trang_thai: 'Đang xử lý'
      }
    };
    templateContent = `HỒ SƠ CÁ NHÂN\nMã hồ sơ: HS-2026-0${codeNumber}\nHọ tên: Lê Minh Tuấn\nThông tin liên hệ: SĐT: 0912345678, Email: tuandev@gov.vn\nYêu cầu: Cấp Giấy chứng nhận quyền sử dụng đất đô thị tại Quận 3.\nTrạng thái hồ sơ: Đang xử lý`;
  }

  const fallbackDoc: DigitizedDocument = {
    id: `doc-${Date.now()}`,
    loai: loai_detect,
    ten_file: ten_file,
    duong_dan: duong_dan,
    kich_thuoc: kich_thuoc,
    ngay_tao: nowStr,
    noi_dung_raw: templateContent,
    metadata: offlineMeta
  };

  database.push(fallbackDoc);
  res.json({ success: true, document: fallbackDoc });
});

// 5. Intelligent Assistant Chat Route (Generates answers grounded on DB)
app.post('/api/assistant/chat', async (req, res) => {
  const { messages } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ success: false, error: 'Thiếu lịch sử trò chuyện.' });
  }

  const lastUserMessage = messages[messages.length - 1]?.content || '';

  // Prepare context from our digitized documents
  const dbContextString = database.map((doc, idx) => {
    let metaStr = '';
    if (doc.loai === 'quyet_dinh' && doc.metadata.quyet_dinh) {
      const qd = doc.metadata.quyet_dinh;
      metaStr = `Số QĐ: ${qd.so_quyet_dinh}, Ngày ban hành: ${qd.ngay_ban_hanh}, Cơ quan ban hành: ${qd.co_quan_ban_hanh}, Người ký: ${qd.nguoi_ky}, Nội dung: ${qd.noi_dung_chinh}, Hiệu lực: ${qd.hieu_luc}`;
    } else if (doc.loai === 'cong_van' && doc.metadata.cong_van) {
      const cv = doc.metadata.cong_van;
      metaStr = `Số CV: ${cv.so_cong_van}, Nơi gửi: ${cv.noi_gui}, Nơi nhận: ${cv.noi_nhan}, Ngày ban hành: ${cv.ngay_ban_hanh}, Nội dung: ${cv.noi_dung}`;
    } else if (doc.loai === 'bao_cao' && doc.metadata.bao_cao) {
      const bc = doc.metadata.bao_cao;
      metaStr = `Tiêu đề: ${bc.tieu_de}, Khoảng thời gian: ${bc.khoang_thoi_gian}, Kết luận: ${bc.ket_luan}, Số liệu: ${bc.bang_so_lieu}`;
    } else if (doc.loai === 'bien_ban' && doc.metadata.bien_ban) {
      const bb = doc.metadata.bien_ban;
      metaStr = `Thời gian: ${bb.thoi_gian}, Thành phần: ${bb.thanh_phan}, Nội dung: ${bb.noi_dung}, Nhiệm vụ: ${bb.nhiem_vu}`;
    } else if (doc.loai === 'ho_so_hanh_chinh' && doc.metadata.ho_so_hanh_chinh) {
      const hs = doc.metadata.ho_so_hanh_chinh;
      metaStr = `Họ tên chủ hồ sơ: ${hs.ho_ten}, Mã hồ sơ: ${hs.ma_ho_so}, Liên hệ: ${hs.thong_tin_lien_he}, Trạng thái: ${hs.trang_thai}`;
    }

    return `[Tài liệu #${idx + 1}]
- ID: ${doc.id}
- Loại: ${doc.loai.toUpperCase()}
- Tên tệp: ${doc.ten_file}
- Đường dẫn lưu trữ: ${doc.duong_dan}
- Ngày tạo trên hệ thống: ${doc.ngay_tao}
- Chi tiết thông tin đã trích xuất: ${metaStr}
- Tóm tắt nội dung văn bản gốc: ${doc.noi_dung_raw.substring(0, 500)}...`;
  }).join('\n\n');

  if (ai) {
    try {
      console.log(`Analyzing user chat query with Gemini API...`);
      const systemInstruction = `Bạn là Trợ lý Công vụ Số GOVAI thông minh của cơ quan hành chính nhà nước Việt Nam.
Dưới đây là TOÀN BỘ CƠ SỞ DỮ LIỆU CÁC HỒ SƠ ĐÃ ĐƯỢC SỐ HÓA hiện tại trong hệ thống:
-----------------------------------------
${dbContextString}
-----------------------------------------

Nhiệm vụ của bạn:
1. Trả lời câu hỏi của người dùng một cách chính xác, lịch sự, trung thực, mang tính xây dựng cao và dựa TRỰC TIẾP trên dữ liệu hồ sơ đã được số hóa ở trên.
2. Nếu người dùng hỏi thông tin có sẵn trong các tài liệu trên (ví dụ: tìm quyết định tháng 6, tìm hồ sơ của ai, nhiệm vụ của ai, bảng số liệu báo cáo...), hãy liệt kê chi tiết, chỉ rõ tên tệp tin và đường dẫn lưu trữ của tài liệu để người dùng dễ tra cứu.
3. Nếu người dùng hỏi những thông tin không có trong cơ sở dữ liệu trên, hãy trả lời lịch sự rằng hệ thống hiện tại chưa số hóa văn bản đó, nhưng hãy cung cấp một câu trả lời mang tính chất tư vấn công vụ chung cực kỳ chuẩn mực theo quy định hành chính hiện hành của Việt Nam.
4. Đưa ra gợi ý 1-3 tài liệu liên quan đến câu hỏi kèm theo ID của tài liệu đó để hệ thống frontend có thể đề xuất cho người dùng nhấp vào xem chi tiết.
5. Định dạng câu trả lời bằng Markdown tiếng Việt chuyên nghiệp, sử dụng bảng, danh sách gạch đầu dòng rõ ràng để tăng độ trực quan.

Đặc biệt, để hệ thống frontend có thể gợi ý các tài liệu liên quan, ở cuối cùng câu trả lời của bạn, hãy viết một dòng JSON riêng biệt nằm trong cặp thẻ <SUGGESTED_DOCS>...</SUGGESTED_DOCS> chứa danh sách các tài liệu liên quan từ DB. Định dạng như sau:
<SUGGESTED_DOCS>
[
  {"id": "doc-id-1", "name": "Tên file tương ứng", "type": "loại file"}
]
</SUGGESTED_DOCS>

Ví dụ nếu người dùng hỏi về quyết định bổ nhiệm Trần Văn Hùng, hãy gợi ý "doc-1".`;

      // Build conversation history for Gemini
      const geminiContents = messages.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }]
      }));

      // If last content doesn't match the actual text, send standard string
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: lastUserMessage,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.3
        }
      });

      let textOutput = response.text || '';
      
      // Extract suggested documents from tags
      let suggestedDocs: any[] = [];
      const jsonRegex = /<SUGGESTED_DOCS>([\s\S]*?)<\/SUGGESTED_DOCS>/;
      const match = textOutput.match(jsonRegex);
      if (match && match[1]) {
        try {
          suggestedDocs = JSON.parse(match[1].trim());
          // Remove the tag from user output to keep it clean
          textOutput = textOutput.replace(jsonRegex, '').trim();
        } catch (e) {
          console.error("Failed to parse suggested docs JSON:", e);
        }
      }

      return res.json({
        success: true,
        answer: textOutput,
        suggestedDocs: suggestedDocs
      });

    } catch (error: any) {
      console.error("Gemini Chat Error:", error);
    }
  }

  // Offline/Fallback RAG engine (regex and keywords matching)
  console.log("Using offline chat fallback matching...");
  const queryLower = lastUserMessage.toLowerCase();
  let matchedDocs = [];
  let answerText = '';

  if (queryLower.includes('quyết định') || queryLower.includes('quyet dinh') || queryLower.includes('bổ nhiệm') || queryLower.includes('hùng')) {
    const doc = database.find(d => d.id === 'doc-1');
    if (doc) matchedDocs.push(doc);
    answerText = `### Kết quả tra cứu Quyết định ban hành:\n\nHệ thống tìm thấy **Quyết định số 126/QĐ-UBND** ban hành ngày **15/06/2026** của **Ủy ban Nhân dân Quận 1**.\n\n* **Người ký:** Chủ tịch Nguyễn Thành Nam\n* **Nội dung chính:** Bổ nhiệm ông Trần Văn Hùng (Phó Trưởng phòng) giữ chức vụ Trưởng phòng Tư pháp Quận 1 với thời hạn 05 năm.\n* **Đường dẫn lưu trữ:** \`${doc?.duong_dan}\`\n\nBạn có muốn tôi dự thảo văn bản thông báo quyết định bổ nhiệm này không?`;
  } else if (queryLower.includes('an toàn') || queryLower.includes('công văn') || queryLower.includes('mạng') || queryLower.includes('lễ')) {
    const doc = database.find(d => d.id === 'doc-2');
    if (doc) matchedDocs.push(doc);
    answerText = `### Kết quả tra cứu Công văn nghiệp vụ:\n\nHệ thống tìm thấy **Công văn số 450/CV-STTTT** ngày **10/06/2026** của **Sở Thông tin và Truyền thông TP. Đà Nẵng**.\n\n* **Nội dung:** Yêu cầu các cơ quan, đơn vị trên địa bàn tăng cường rà soát bảo mật hệ thống thông tin dịch vụ hành chính và phân công nhân lực kỹ thuật trực an toàn thông tin mạng 24/7 trong suốt kỳ nghỉ lễ.\n* **Đường dẫn lưu trữ:** \`${doc?.duong_dan}\`\n\nTôi có thể hỗ trợ bạn soạn thảo công văn phản hồi đề xuất phương án trực kỹ thuật của đơn vị bạn.`;
  } else if (queryLower.includes('báo cáo') || queryLower.includes('giải ngân') || queryLower.includes('đầu tư') || queryLower.includes('vốn')) {
    const doc = database.find(d => d.id === 'doc-3');
    if (doc) matchedDocs.push(doc);
    answerText = `### Kết quả phân tích Báo cáo tài chính:\n\nHệ thống ghi nhận **Báo cáo số 88/BC-SXD** ngày **20/06/2026** của **Sở Xây dựng tỉnh Quảng Ninh** về tiến độ đầu tư công Quý II/2026.\n\n* **Chỉ số giải ngân chung:** Đạt **270 tỷ / 350 tỷ (tỷ lệ 77.1%)**.\n* **Chi tiết dự án:**\n  1. Dự án A (Giao thông): 85% (85 tỷ / 100 tỷ)\n  2. Dự án B (Hành chính công): 70% (140 tỷ / 200 tỷ) -> *Vướng giải phóng mặt bằng phía Tây*\n  3. Dự án C (Cảnh quan biển): 90% (45 tỷ / 50 tỷ)\n* **Đường dẫn tệp:** \`${doc?.duong_dan}\`\n\nDự án B đang gặp điểm nghẽn, bạn có muốn tạo tờ trình kiến nghị tháo gỡ khó khăn đền bù giải tỏa không?`;
  } else if (queryLower.includes('họp') || queryLower.includes('biên bản') || queryLower.includes('nhiệm vụ') || queryLower.includes('mai') || queryLower.includes('huy')) {
    const doc = database.find(d => d.id === 'doc-4');
    if (doc) matchedDocs.push(doc);
    answerText = `### Kết quả tra cứu Biên bản cuộc họp:\n\nHệ thống tìm thấy **Biên bản họp số 12/BB-HĐND** ngày **18/06/2026** của **UBND Phường Bến Nghé**.\n\n* **Nội dung họp:** Triển khai nâng cao tỷ lệ số hóa dịch vụ công lên trên 90%.\n* **Nhiệm vụ bàn giao:**\n  1. **Đ/c Lê Quang Huy (Chủ trì):** Đôn đốc chỉ đạo chung, lập báo cáo gửi Quận trước 30/06/2026.\n  2. **Đ/c Trần Thị Mai (Thư ký):** Soạn văn bản hướng dẫn số hóa, tập huấn cán bộ Một cửa trước 25/06/2026.\n* **Đường dẫn tệp:** \`${doc?.duong_dan}\``;
  } else if (queryLower.includes('nguyễn văn a') || queryLower.includes('hồ sơ') || queryLower.includes('xây dựng') || queryLower.includes('trạng thái')) {
    const doc = database.find(d => d.id === 'doc-5');
    if (doc) matchedDocs.push(doc);
    answerText = `### Kết quả tra cứu Hồ sơ hành chính cư dân:\n\nHệ thống tìm thấy **Hồ sơ số HS-2026-0089** của công dân **Nguyễn Văn A** nộp ngày **22/06/2026**.\n\n* **Yêu cầu:** Cấp giấy phép xây dựng nhà ở riêng lẻ tại 123 Đường Lê Lợi, Quận 1.\n* **Trạng thái:** **Đang xử lý** (Chờ ý kiến chuyên môn từ Phòng Quản lý Đô thị, hẹn trả ngày 12/07/2026).\n* **Thông tin liên hệ:** Đã lưu SĐT và Email của chủ hộ trên cơ sở dữ liệu.\n* **Đường dẫn lưu trữ hình ảnh tiếp nhận:** \`${doc?.duong_dan}\``;
  } else {
    answerText = `Chào bạn! Tôi là **Trợ lý Công vụ Số GOVAI**. Tôi có thể hỗ trợ bạn tìm kiếm và khai thác dữ liệu từ các văn bản hành chính đã số hóa.

Hiện tại trong hệ thống đang lưu giữ **${database.length} tài liệu** gồm các thể loại: *Quyết định, Công văn, Báo cáo, Biên bản họp và Hồ sơ hành chính* của năm 2026.

Bạn có thể đặt câu hỏi chi tiết hơn như:
- *"Tìm quyết định bổ nhiệm cán bộ"*
- *"Tóm tắt báo cáo giải ngân đầu tư công"*
- *"Xem hồ sơ của Nguyễn Văn A"*
- *"Kiểm tra nhiệm vụ phân công trong biên bản họp mới nhất"*`;
  }

  const suggestions = matchedDocs.map(d => ({
    id: d.id,
    name: d.ten_file,
    type: d.loai
  }));

  res.json({
    success: true,
    answer: answerText,
    suggestedDocs: suggestions
  });
});

// 6. Transcribe Audio & Build Digital Meeting Minutes (Phân hệ 4)
app.post('/api/meeting/minutes', async (req, res) => {
  const { ten_audio, transcript_custom } = req.body;

  let transcript = transcript_custom || `Cuộc họp bắt đầu lúc 14 giờ ngày 24 tháng 6 năm 2026 tại Phòng họp số 3 của Sở Ngoại vụ. Chủ trì cuộc họp là Giám đốc Nguyễn Minh Triết. Thư ký là đồng chí Lê Thu Hà.
Tham dự gồm có ông Phạm Minh Tuấn (Phòng Hợp tác Quốc tế) và bà Nguyễn Thị Kim Chi (Phòng Kế hoạch Tài chính).
Giám đốc Nguyễn Minh Triết phát biểu khai mạc: Hôm nay chúng ta họp khẩn để thống nhất kế hoạch tiếp đón đoàn chuyên gia cấp cao Hàn Quốc sang làm việc về công nghệ bán dẫn vào ngày 10/07/2026 tới đây. Tôi yêu cầu phòng Hợp tác Quốc tế và phòng Kế hoạch Tài chính báo cáo gấp phương án chuẩn bị.
Ông Phạm Minh Tuấn báo cáo: Phòng Hợp tác Quốc tế đã chuẩn bị xong dự thảo biên bản ghi nhớ hợp tác (MOU) bằng hai ngôn ngữ Việt - Anh. Về lịch trình, đoàn chuyên gia sẽ làm việc trong 3 ngày. Tôi đề xuất chúng ta thuê dịch vụ phiên dịch cabin cao cấp.
Bà Nguyễn Thị Kim Chi ý kiến: Về kinh phí tiếp đón và chi phí phiên dịch, phòng Kế hoạch Tài chính đã dự trù khoảng 120 triệu đồng trình Giám đốc phê duyệt. Chúng tôi cần phòng Hợp tác quốc tế chốt sớm danh sách đại biểu phía bạn để đặt phòng khách sạn đạt chuẩn ngoại giao.
Giám đốc Nguyễn Minh Triết kết luận và phân công nhiệm vụ:
Thứ nhất, đồng chí Phạm Minh Tuấn hoàn thiện lịch trình chi tiết và gửi danh sách đại biểu cho phòng Tài chính trước ngày 28/06/2026.
Thứ hai, đồng chí Nguyễn Thị Kim Chi hoàn thiện hồ sơ dự toán kinh phí tiếp đón trình tôi ký duyệt trước ngày 30/06/2026.
Thứ ba, đồng chí Lê Thu Hà khẩn trương gửi công văn liên hệ Sở Ngoại vụ Trung ương hỗ trợ thủ tục visa ưu tiên cho đoàn trước ngày 02/07/2026.
Cuộc họp kết thúc lúc 15 giờ 30 phút cùng ngày.`;

  if (ai) {
    try {
      console.log("Analyzing speech transcript using Gemini to generate high-fidelity meeting minutes...");
      const prompt = `Bạn là Trợ lý Công vụ Số GOVAI. Dưới đây là nội dung văn bản được chuyển từ bản ghi âm cuộc họp hành chính:
"""
${transcript}
"""

Hãy phân tích toàn bộ nội dung phát biểu để nhận diện cấu trúc cuộc họp và trích xuất thành định dạng JSON chuẩn tiếng Việt như sau. Cần đảm bảo lọc đúng người phát biểu, tóm tắt ý kiến đóng góp chính của họ và liệt kê danh sách phân công nhiệm vụ chi tiết:

Đầu ra bắt buộc phải có cấu trúc JSON đúng như sau:
{
  "tieu_de": "Tiêu đề cuộc họp chuẩn công vụ (ví dụ: Biên bản cuộc họp triển khai đón đoàn chuyên gia bán dẫn Hàn Quốc...)",
  "thoi_gian": "Thời gian diễn ra cuộc họp cụ thể trích xuất từ văn bản",
  "dia_diem": "Địa điểm họp",
  "thanh_phan": "Danh sách các đồng chí tham gia cuộc họp",
  "noi_dung_hop": [
    { "speaker": "Họ tên người phát biểu hoặc chức vụ", "content": "Tóm tắt ngắn gọn, đầy đủ ý chính phát biểu của người đó" }
  ],
  "cac_nhiem_vu": [
    { "id": "task-1", "nhiem_vu": "Nội dung nhiệm vụ cụ thể được giao", "nguoi_thuc_hien": "Họ tên đồng chí chịu trách nhiệm", "han_hoan_thanh": "Hạn chót hoàn thành nhiệm vụ" }
  ],
  "ket_luan": "Tóm tắt kết luận chung của đồng chí Chủ trì cuộc họp."
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.1
        }
      });

      const rawJson = response.text || '{}';
      const parsedMinutes: MeetingMinutes = JSON.parse(rawJson);

      return res.json({
        success: true,
        minutes: parsedMinutes,
        transcript_raw: transcript
      });
    } catch (error) {
      console.error("Gemini Meeting Minutes Generation Error, using fallback:", error);
    }
  }

  // Fallback offline minutes builder
  console.log("Using offline meeting minutes parser...");
  const offlineMinutes: MeetingMinutes = {
    tieu_de: 'BIÊN BẢN HỌP TRIỂN KHAI ĐÓN ĐOÀN CHUYÊN GIA BÁN DẪN HÀN QUỐC',
    thoi_gian: '14h00 ngày 24/06/2026',
    dia_diem: 'Phòng họp số 3, Sở Ngoại vụ',
    thanh_phan: 'Đ/c Nguyễn Minh Triết (Giám đốc - Chủ trì), Đ/c Lê Thu Hà (Thư ký), Đ/c Phạm Minh Tuấn (Phòng HTQT), Đ/c Nguyễn Thị Kim Chi (Phòng KHTC).',
    noi_dung_hop: [
      { speaker: 'Nguyễn Minh Triết', content: 'Khai mạc cuộc họp, nhấn mạnh tầm quan trọng khẩn cấp của việc đón tiếp đoàn chuyên gia bán dẫn Hàn Quốc làm việc ngày 10/07/2026.' },
      { speaker: 'Phạm Minh Tuấn', content: 'Báo cáo đã dự thảo xong biên bản ghi nhớ hợp tác (MOU) song ngữ Anh-Việt, đề xuất thuê dịch vụ cabin dịch dịch thuật cao cấp.' },
      { speaker: 'Nguyễn Thị Kim Chi', content: 'Đề xuất dự trù kinh phí tiếp đón và phiên dịch khoảng 120 triệu đồng, yêu cầu phòng HTQT cung cấp sớm danh sách đại biểu để đặt khách sạn ngoại giao.' }
    ],
    cac_nhiem_vu: [
      { id: 'task-1', nhiem_vu: 'Hoàn thiện lịch trình chi tiết và danh sách đại biểu chuyển cho phòng KHTC', nguoi_thuc_hien: 'Đồng chí Phạm Minh Tuấn', han_hoan_thanh: '28/06/2026' },
      { id: 'task-2', nhiem_vu: 'Hoàn thiện hồ sơ dự toán kinh phí 120 triệu trình Giám đốc ký duyệt', nguoi_thuc_hien: 'Đồng chí Nguyễn Thị Kim Chi', han_hoan_thanh: '30/06/2026' },
      { id: 'task-3', nhiem_vu: 'Gửi công văn hỏa tốc sang Sở Ngoại vụ Trung ương hỗ trợ visa ưu tiên cho đoàn', nguoi_thuc_hien: 'Đồng chí Lê Thu Hà', han_hoan_thanh: '02/07/2026' }
    ],
    ket_luan: 'Giám đốc chỉ đạo các phòng ban tập trung tối đa nguồn lực, phối hợp chặt chẽ đảm bảo sự kiện tiếp đón ngoại giao diễn ra trang trọng, tuyệt đối an toàn.'
  };

  res.json({
    success: true,
    minutes: offlineMinutes,
    transcript_raw: transcript
  });
});

// 7. Auto-generate / Draft Official Documents (Gợi ý soạn thảo công văn)
app.post('/api/document/draft', async (req, res) => {
  const { loai_van_ban, chu_de, can_cu, yeu_cau_chi_tiet } = req.body;

  if (!chu_de) {
    return res.status(400).json({ success: false, error: 'Vui lòng cung cấp chủ đề hoặc nội dung cần soạn thảo.' });
  }

  const typeLabel = loai_van_ban === 'quyet_dinh' ? 'Quyết định' : loai_van_ban === 'cong_van' ? 'Công văn hành chính' : 'Báo cáo tổng hợp';

  if (ai) {
    try {
      console.log(`Drafting ${typeLabel} with theme '${chu_de}' using Gemini API...`);
      const prompt = `Bạn là Trợ lý Công vụ Số GOVAI. Hãy soạn thảo một bản dự thảo văn bản hành chính Việt Nam chính quy, trang trọng, chuẩn mực pháp lý về:
- Thể loại văn bản: ${typeLabel} (mã loại tương ứng: ${loai_van_ban})
- Chủ đề chính: ${chu_de}
- Căn cứ pháp lý liên quan: ${can_cu || 'Dựa trên quy chế hoạt động và yêu cầu nghiệp vụ thực tế.'}
- Chi tiết bổ sung: ${yeu_cau_chi_tiet || 'Soạn thảo trang trọng, đầy đủ phần Quốc hiệu, Tiêu ngữ, Kính gửi, nội dung chính, nơi nhận, người ký.'}

Văn bản dự thảo phải được biên soạn bằng TIẾNG VIỆT, trình bày đẹp mắt dưới định dạng Markdown, có bố cục cực kỳ chuẩn chỉ theo Nghị định 30/2020/NĐ-CP về công tác văn thư (bao gồm Quốc hiệu, Tiêu ngữ, Tên cơ quan ban hành, Số văn bản, Trích yếu nội dung, nội dung chi tiết các điều khoản hoặc mục tiêu, Nơi nhận và ký tên giả định).`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          temperature: 0.7
        }
      });

      return res.json({
        success: true,
        draft_markdown: response.text || ''
      });
    } catch (error) {
      console.error("Gemini Drafting Error, falling back to template:", error);
    }
  }

  // Offline default templates for drafting
  console.log("Using offline fallback document drafting templates...");
  let fallbackDraft = '';
  if (loai_van_ban === 'quyet_dinh') {
    fallbackDraft = `CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
Độc lập - Tự do - Hạnh phúc
---
ỦY BAN NHÂN DÂN THÀNH PHỐ                    Số: ....../QĐ-UBND
                                            Thành phố, ngày .... tháng .... năm 2026

QUYẾT ĐỊNH
Về việc: ${chu_de}

CHỦ TỊCH ỦY BAN NHÂN DÂN THÀNH PHỐ
- Căn cứ Luật Tổ chức chính quyền địa phương ngày 19/6/2015;
- Căn cứ quyết định chức năng, nhiệm vụ và đề xuất phòng Nội vụ;
- Căn cứ pháp lý: ${can_cu || 'Quy chuẩn hành chính quốc gia'};

QUYẾT ĐỊNH:

Điều 1. Phê duyệt triển khai phương án về việc: "${chu_de}".
Điều 2. Các đơn vị ban ngành trực thuộc thành phố chịu trách nhiệm bố trí ngân sách, nhân sự kỹ thuật để thực hiện hiệu quả theo yêu cầu công tác.
Điều 3. Chánh Văn phòng UBND, Giám đốc các Sở liên quan chịu trách nhiệm thi hành Quyết định này kể từ ngày ký.

Nơi nhận:                                    CHỦ TỊCH
- Như Điều 3;
- UBND Quận/Huyện;
- Lưu VT, HC.                                (Ký tên, đóng dấu)`;
  } else {
    fallbackDraft = `CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
Độc lập - Tự do - Hạnh phúc
---
VĂN PHÒNG ỦY BAN NHÂN DÂN                    Số: ....../CV-VP
                                            Ngày .... tháng .... năm 2026

CÔNG VĂN
Về việc: ${chu_de}

Kính gửi: Các cơ quan, đơn vị ban ngành trực thuộc

Thực hiện nhiệm vụ cải cách hành chính số và nâng cao nghiệp vụ chuyên môn, Văn phòng UBND đề nghị các đơn vị tập trung thực hiện nội dung sau:

1. Triển khai phương án chi tiết về chủ đề: "${chu_de}" nhằm đảm bảo công vụ liên thông thông suốt.
2. Căn cứ thực thi: ${can_cu || 'Quy chế làm việc liên cơ quan'}.
3. Báo cáo kết quả cụ thể về Văn phòng trước ngày 15 hàng tháng để tổng hợp trình lãnh đạo xem xét chỉ đạo.

Nơi nhận:                                    CHÁNH VĂN PHÒNG
- Như kính gửi;
- Lãnh đạo Ủy ban (báo cáo);
- Lưu VT, TH.                                (Ký tên, đóng dấu)`;
  }

  res.json({
    success: true,
    draft_markdown: fallbackDraft
  });
});

// ------------------------------------
// VITE AND STATIC ASSETS HANDLERS
// ------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[GOVAI Server] Running on port http://localhost:${PORT}`);
  });
}

startServer();
