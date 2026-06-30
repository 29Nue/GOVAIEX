/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type DocumentType = 'quyet_dinh' | 'cong_van' | 'bao_cao' | 'bien_ban' | 'ho_so_hanh_chinh';

export interface BaseDocument {
  id: string;
  loai: DocumentType;
  ten_file: string;
  duong_dan: string;
  kich_thuoc: string;
  ngay_tao: string;
  noi_dung_raw: string; // Original scanned text or parsed text
}

export interface QuyetDinhFields {
  so_quyet_dinh: string;
  ngay_ban_hanh: string;
  co_quan_ban_hanh: string;
  nguoi_ky: string;
  noi_dung_chinh: string;
  hieu_luc: string;
}

export interface CongVanFields {
  so_cong_van: string;
  noi_gui: string;
  noi_nhan: string;
  ngay_ban_hanh: string;
  noi_dung: string;
}

export interface BaoCaoFields {
  tieu_de: string;
  khoang_thoi_gian: string;
  bang_so_lieu: string; // Markdown table or comma-separated structure
  ket_luan: string;
}

export interface BienBanFields {
  thoi_gian: string;
  thanh_phan: string;
  noi_dung: string;
  nhiem_vu: string;
}

export interface HoSoHanhChinhFields {
  ho_ten: string;
  ma_ho_so: string;
  thong_tin_lien_he: string;
  trang_thai: 'Đang xử lý' | 'Đã hoàn thành' | 'Từ chối' | 'Chờ bổ sung';
}

export interface DigitizedDocument extends BaseDocument {
  metadata: {
    quyet_dinh?: QuyetDinhFields;
    cong_van?: CongVanFields;
    bao_cao?: BaoCaoFields;
    bien_ban?: BienBanFields;
    ho_so_hanh_chinh?: HoSoHanhChinhFields;
  };
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  suggestedDocs?: { id: string; name: string; type: DocumentType }[];
}

export interface MeetingAgendaItem {
  speaker: string;
  content: string;
  timestamp?: string;
}

export interface MeetingTask {
  id: string;
  nhiem_vu: string;
  nguoi_thuc_hien: string;
  han_hoan_thanh: string;
}

export interface MeetingMinutes {
  tieu_de: string;
  thoi_gian: string;
  dia_diem: string;
  thanh_phan: string;
  noi_dung_hop: MeetingAgendaItem[];
  cac_nhiem_vu: MeetingTask[];
  ket_luan: string;
}
