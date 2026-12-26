export type VaiTro =
  | "ADMIN"
  | "NV_Y_TE"
  | "NV_KHO"
  | "NV_TAI_CHINH"
  | "NV_HO_TRO"
  | "NGUOI_DUNG";

export type TrangThaiTaiKhoan = "HOAT_DONG" | "BI_KHOA";

export type TrangThaiDangKy =
  | "CHO_XAC_NHAN"
  | "DA_XAC_NHAN"
  | "DA_TIEM"
  | "DA_HUY"
  | "VANG_MAT";

export type GioiTinh = "NAM" | "NU" | "KHAC";

export interface RegisterRequest {
  tenDangNhap: string;
  email: string;
  matKhau: string;
  hoTen: string;
  ngaySinh: string | null;
  gioiTinh: GioiTinh | null;
  diaChi: string | null;
  soDienThoai: string | null;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  matKhauMoi: string;
  xacNhanMatKhauMoi: string;
}

export interface MessageResponse {
  message: string;
}

export interface LoginRequest {
  tenDangNhap: string;
  matKhau: string;
}

export interface TaiKhoanResponse {
  maTaiKhoan: number;
  tenDangNhap: string;
  email: string | null;
  maVaiTro: number;
  tenVaiTro: VaiTro;
  trangThai: TrangThaiTaiKhoan;
}

export interface AuthResponse {
  tokenType: string;
  accessToken: string;
  accessTokenExpiresIn: number;
  refreshToken: string;
  refreshTokenExpiresIn: number;
  taiKhoan: TaiKhoanResponse;
}

export interface TaiKhoanChiTietResponse extends TaiKhoanResponse {
  maNguoiDung: number | null;
  maNhanVien: number | null;
  hoTen: string | null;
  ngaySinh: string | null;
  gioiTinh: GioiTinh | null;
  diaChi: string | null;
  soDienThoai: string | null;
  nguoiGiamHo: string | null;
  cmnd: string | null;
}

export interface NguoiDungRequest {
  hoTen: string;
  ngaySinh: string | null;
  gioiTinh: GioiTinh | null;
  diaChi: string | null;
  soDienThoai: string | null;
  nguoiGiamHo: string | null;
}

export interface NguoiDungResponse {
  maNguoiDung: number;
  maTaiKhoan: number | null;
  tenDangNhap: string | null;
  email: string | null;
  hoTen: string;
  ngaySinh: string | null;
  gioiTinh: GioiTinh | null;
  diaChi: string | null;
  soDienThoai: string | null;
  nguoiGiamHo: string | null;
}

export interface ChangePasswordRequest {
  matKhauHienTai: string;
  matKhauMoi: string;
  xacNhanMatKhauMoi: string;
}

export type LoaiBanGhi = "TIEM" | "KE_DON";

export interface HoSoBenhAnResponse {
  maHoSo: number;
  maNguoiDung: number;
  tenNguoiDung: string;
  ngaySinh: string | null;
  gioiTinh: GioiTinh | null;
  soDienThoai: string | null;
  nguoiGiamHo: string | null;
  maNhanVien: number | null;
  tenNhanVien: string | null;
  ngayLap: string;
  ghiChu: string | null;
}

export interface LichSuTiemKeDonResponse {
  maChiTiet: number;
  maHoSo: number;
  maNhanVien: number | null;
  tenNhanVien: string | null;
  maVacXin: number;
  tenVacXin: string;
  maLoKho: number | null;
  soLo: string | null;
  loaiBanGhi: LoaiBanGhi;
  thoiGianTiem: string;
  diaDiem: string | null;
  lieuLuong: string | null;
  phanUngSauTiem: string | null;
  thoiGianTiemTiepTheo: string | null;
}

export interface MuiTiemDuKienResponse {
  maVacXin: number;
  tenVacXin: string;
  phongTriBenh: string | null;
  giaBan: number | null;
  thoiGianTiemDuKien: string;
  quaHan: boolean;
  maChiTiet: number;
  loaiBanGhi: LoaiBanGhi;
}

export interface VaiTroResponse {
  maVaiTro: number;
  tenVaiTro: VaiTro;
  moTa: string | null;
}

/** Active medical staff a schedule can be assigned to (GET /vaccination-schedules/lookups/medical-staff). */
export interface NhanVienPhuTrachResponse {
  maNhanVien: number;
  hoTen: string;
}

export interface NhanVienResponse {
  maNhanVien: number;
  maTaiKhoan: number | null;
  tenDangNhap: string | null;
  email: string | null;
  maVaiTro: number | null;
  tenVaiTro: VaiTro | null;
  trangThai: TrangThaiTaiKhoan | null;
  hoTen: string;
  cmnd: string;
  diaChi: string;
  moTa: string | null;
}

/** Active medical staff a schedule can be assigned to (GET /vaccination-schedules/lookups/medical-staff). */
export interface NhanVienPhuTrachResponse {
  maNhanVien: number;
  hoTen: string;
}

export interface NhanVienRequest {
  hoTen: string;
  cmnd: string;
  diaChi: string;
  moTa: string | null;
}

export interface CreateEmployeeRequest {
  tenDangNhap: string;
  matKhau: string;
  email: string | null;
  maVaiTro: number;
  hoTen: string;
  cmnd: string;
  diaChi: string;
  moTa: string | null;
}

export interface LichTiemChungRequest {
  maVacXin: number;
  maNhanVien: number | null;
  thoiGianTiem: string;
  diaDiem: string;
  soLuongDuKien: number;
  doTuoiKhuyenNghi: string | null;
  ghiChu: string | null;
}

export interface DangKyTheoLichResponse {
  maDangKy: number;
  maNguoiDung: number;
  hoTen: string;
  ngaySinh: string | null;
  gioiTinh: GioiTinh | null;
  soDienThoai: string | null;
  email: string | null;
  nguoiGiamHo: string | null;
  ngayDangKy: string;
  soLuong: number;
  trangThai: TrangThaiDangKy;
}

export type TinhTrangLoKho = "CON_HANG" | "HET_HANG" | "HET_HAN";
export type LoaiPhieu = "NHAP" | "XUAT";

export interface KhoVacXinResponse {
  maLoKho: number;
  maVacXin: number;
  tenVacXin: string;
  loaiVacXin: string | null;
  nuocSanXuat: string | null;
  doTuoiTiemChung: string | null;
  soLo: string;
  ngayNhan: string | null;
  hanSuDung: string;
  soLuongTon: number;
  tinhTrang: TinhTrangLoKho;
}

export interface ImportStockRequest {
  maVacXin: number;
  soLo: string;
  ngayNhan: string | null;
  hanSuDung: string;
  soLuong: number;
  donGiaNhap: number;
}

export interface KhoVacXinRequest {
  soLo: string;
  ngayNhan: string | null;
  hanSuDung: string;
}

export interface ExportStockRequest {
  maLoKho: number;
  soLuong: number;
}

export interface PhieuNhapXuatKhoResponse {
  maPhieuKho: number;
  loaiPhieu: LoaiPhieu;
  ngayThucHien: string;
  soLuong: number;
  donGiaNhap: number | null;
  thanhTien: number | null;
  maLoKho: number;
  soLo: string;
  maVacXin: number;
  tenVacXin: string;
  soLuongTonHienTai: number;
  maNhanVien: number | null;
  tenNhanVien: string | null;
}

export interface CreateMedicalRecordRequest {
  maNguoiDung: number;
  ngayLap: string | null;
  ghiChu: string | null;
}

export interface HoSoBenhAnRequest {
  ngayLap: string;
  ghiChu: string | null;
}

export interface LichSuTiemKeDonRequest {
  maVacXin: number;
  thoiGianTiem: string;
  diaDiem: string | null;
  lieuLuong: string | null;
  phanUngSauTiem: string | null;
  thoiGianTiemTiepTheo: string | null;
}

export interface KeDonVacXinRequest {
  maVacXin: number;
  thoiGianTiemTiepTheo: string;
  lieuLuong: string | null;
}

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  errors?: Record<string, string>;
}

export interface ThongKeTongQuanResponse {
  thoiDiem: string;
  soKhachHang: number;
  soNhanVien: number;
  soVacXin: number;
  soVacXinHetHang: number;
  soDangKyChoXacNhan: number;
  soDangKyDaXacNhan: number;
  soLichTiem7NgayToi: number;
  soMuiTiemHomNay: number;
  soMuiTiemThangNay: number;
  doanhThuHomNay: number;
  doanhThuThangNay: number;
  soLoSapHetHang: number;
  soLoSapHetHan: number;
  soCauHoiChuaTraLoi: number;
  soPhanHoiSauTiem7NgayQua: number;
  soNhacLichThatBai: number;
}

export interface LichTiemChungResponse {
  maLichTiem: number;
  thoiGianTiem: string;
  diaDiem: string;
  maVacXin: number;
  tenVacXin: string;
  loaiVacXin: string | null;
  phongTriBenh: string | null;
  giaBan: number | null;
  doTuoiKhuyenNghi: string | null;
  soLuongDuKien: number | null;
  soChoDaDangKy: number;
  soChoConLai: number | null;
  maNhanVien: number | null;
  tenNhanVien: string | null;
  ghiChu: string | null;
}

export interface DangKyTiemResponse {
  maDangKy: number;
  trangThai: TrangThaiDangKy;
  ngayDangKy: string;
  soLuong: number;
  maNguoiDung: number;
  tenNguoiDung: string;
  soDienThoai: string | null;
  maVacXin: number;
  tenVacXin: string;
  giaBan: number | null;
  thanhTien: number | null;
  maLichTiem: number | null;
  thoiGianTiem: string | null;
  diaDiem: string | null;
}

export interface ThongTinDichBenhResponse {
  maDichBenh: number;
  maVacXinPhong: number | null;
  tenVacXinPhong: string | null;
  thoiDiemKhaoSat: string;
  diaChi: string;
  loaiBenhDich: string;
  soNguoiBiNhiem: number | null;
  duongLayNhiem: string | null;
  tacHaiSucKhoe: string | null;
  ghiChu: string | null;
}

export type TinhTrangVacXin = "CON_HANG" | "HET_HANG";

export interface VacXinResponse {
  maVacXin: number;
  tenVacXin: string;
  loaiVacXin: string | null;
  phongTriBenh: string | null;
  soGiayPhep: string | null;
  nuocSanXuat: string | null;
  hamLuong: string | null;
  dieuKienBaoQuan: string | null;
  doTuoiTiemChung: string | null;
  giaBan: number | null;
  donViTinh: string | null;
  soLuongTon: number;
  tinhTrang: TinhTrangVacXin;
}

export interface CauHoiThuongGapResponse {
  maCauHoi: number;
  noiDungCauHoi: string;
  noiDungTraLoi: string;
  thoiGianTraLoi: string;
}

export interface ThacMacTuVanRequest {
  email: string;
  noiDungCauHoi: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}
