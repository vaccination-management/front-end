export interface CreateCustomerAccountRequest {
  tenDangNhap: string;
  email: string;
}

export const CUSTOMER_MESSAGES = {
  duplicatePhone: "Số điện thoại đã được sử dụng",
  hasAccount: "Khách hàng đã có tài khoản",
  duplicateUsername: "Tên đăng nhập đã tồn tại",
  duplicateEmail: "Email đã được sử dụng",
};
