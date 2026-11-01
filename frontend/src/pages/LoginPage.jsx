// File này là trang đăng nhập được thiết kế theo phong cách F&B hiện đại:
// Tông màu Cam Terracotta (#d96b27) kết hợp nền kem ấm (#fbf7f2), thẻ lịch làm việc trực quan và bố cục chia đôi mềm mại.
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { extractErrorMessage } from '../api/client.js';
import { mockUsers } from '../mock/users.js';

// Các vai trò để tạo nút điền nhanh tài khoản khi test.
const QUICK_ROLES = [
  { role: 'ADMIN', label: 'Admin' },
  { role: 'MANAGER', label: 'Manager' },
  { role: 'STAFF', label: 'Staff' },
];

// Dữ liệu 3 điểm nổi bật ở khu vực giới thiệu bên phải.
const FEATURES = [
  {
    title: 'Lịch làm việc',
    subtitle: 'tự động',
    icon: (
      <svg className="h-7 w-7 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="4" width="16" height="16" rx="2.5" />
        <path d="M16 2v4M8 2v4M3 9h16" />
        <circle cx="16.5" cy="16.5" r="4.5" className="fill-[#c05819]" stroke="currentColor" strokeWidth="1.8" />
        <path d="M16.5 14.5v2l1.2 1.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: 'Quản lý nhân viên',
    subtitle: 'hiệu quả',
    icon: (
      <svg className="h-7 w-7 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="9" cy="7" r="3.5" />
        <path d="M2.5 19c0-3.3 2.9-6 6.5-6s6.5 2.7 6.5 6" strokeLinecap="round" />
        <circle cx="17" cy="8.5" r="2.5" />
        <path d="M15.5 13.5c2.8.4 5 2.5 5 5.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: 'Nâng cao',
    subtitle: 'hiệu suất',
    icon: (
      <svg className="h-7 w-7 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M4 19v-5M10 19v-8M16 19v-11" strokeLinecap="round" strokeWidth="2.2" />
        <path d="M4 11l5-4 4 2 6-6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M15 3h4v4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

// Dữ liệu bảng Lịch làm việc mẫu bên phải.
const SCHEDULE_ROWS = [
  { day: 'T2', hours: '08:00 - 16:00', status: 'Đã duyệt', badgeClass: 'bg-[#dcfce7] text-[#15803d]' },
  { day: 'T3', hours: '14:00 - 22:00', status: 'Đang chờ', badgeClass: 'bg-[#ffedd5] text-[#c2410c]' },
  { day: 'T4', hours: '08:00 - 16:00', status: 'Đã duyệt', badgeClass: 'bg-[#dcfce7] text-[#15803d]' },
  { day: 'T5', hours: '10:00 - 18:00', status: 'Đã duyệt', badgeClass: 'bg-[#dcfce7] text-[#15803d]' },
  { day: 'T6', hours: '14:00 - 22:00', status: 'Chưa duyệt', badgeClass: 'bg-[#f3f4f6] text-[#6b7280]' },
];

// Component hiển thị khu vực giới thiệu bên phải (Hình nền quán F&B phủ tone cam ấm, 3 icon tính năng và thẻ Lịch làm việc).
function ShowcasePanel() {
  return (
    <section className="relative hidden min-h-[760px] flex-col justify-between overflow-hidden lg:flex">
      {/* Ảnh nền không gian quán F&B ấm cúng */}
      <img
        src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1400&q=85"
        alt="Không gian quán F&B"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Lớp phủ gradient cam nâu ấm áp để làm nổi bật chữ và các icon */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#2c1206]/90 via-[#4a1d0a]/75 to-[#240e05]/85" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_55%,rgba(217,107,39,0.35),transparent_60%)]" />

      {/* Hình tròn trang trí tone cam ở góc trên trái và dưới phải */}
      <div className="pointer-events-none absolute -top-16 left-6 h-40 w-40 rounded-full bg-[#d96b27]/25 blur-[2px]" />
      <div className="pointer-events-none absolute -right-12 -bottom-12 z-30 h-52 w-52 rounded-full bg-[#c2410c]" />

      {/* Nội dung phía trên: Tiêu đề + Mô tả + 3 Icon tròn màu cam */}
      <div className="relative z-20 px-12 pt-16 xl:px-16">
        <h2 className="max-w-[460px] font-sans text-[32px] leading-[1.25] font-bold tracking-tight text-white">
          Giải pháp quản lý nhân sự
          <br />
          thông minh cho F&amp;B
        </h2>
        <p className="mt-3.5 max-w-[430px] text-[15px] leading-[1.6] text-orange-50/90">
          Tối ưu lịch làm việc, chấm công chính xác,
          <br />
          đơn giản hóa quy trình vận hành.
        </p>

        {/* 3 biểu tượng tính năng */}
        <div className="mt-9 grid max-w-[460px] grid-cols-3 gap-4">
          {FEATURES.map((item) => (
            <div key={item.title} className="flex flex-col items-center text-center">
              <div className="grid h-16 w-16 place-items-center rounded-full border border-orange-200/30 bg-gradient-to-br from-[#e07b39] to-[#c05819] shadow-[0_10px_24px_rgba(217,107,39,0.4)] backdrop-blur-sm">
                {item.icon}
              </div>
              <p className="mt-3 text-[13px] leading-[1.35] font-medium text-white/95">
                {item.title}
                <br />
                {item.subtitle}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Khu vực phía dưới: Vòng cung kết nối + Thẻ Lịch làm việc */}
      <div className="relative z-20 mt-6 flex flex-1 items-end px-10 pb-12 xl:px-14">
        {/* Đường vòng cung mảnh trang trí */}
        <div className="pointer-events-none absolute bottom-10 left-8 h-[330px] w-[430px] -rotate-6 rounded-[50%] border border-orange-200/60" />

        {/* Icon lịch check nổi phía trên thẻ */}
        <div className="absolute bottom-[315px] left-[225px] z-30 grid h-12 w-12 -rotate-6 place-items-center rounded-2xl bg-[#fff7ed]/95 text-[#d96b27] shadow-lg backdrop-blur-sm">
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="4" y="4" width="16" height="16" rx="2" />
            <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        {/* Icon lịch nổi bên phải thẻ */}
        <div className="absolute bottom-[190px] left-[355px] z-30 grid h-12 w-12 rotate-6 place-items-center rounded-2xl bg-[#fff7ed]/95 text-[#d96b27] shadow-lg backdrop-blur-sm">
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="3" y="4" width="18" height="17" rx="2" />
            <path d="M16 2v4M8 2v4M3 9h18" strokeLinecap="round" />
          </svg>
        </div>

        {/* Thẻ trắng "Lịch làm việc" */}
        <div className="relative z-20 w-[300px] rounded-[24px] bg-white p-5 shadow-[0_24px_50px_rgba(0,0,0,0.32)]">
          <div className="mb-3.5 flex items-center gap-2">
            <svg
              className="h-4 w-4 text-[#d96b27]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
            <span className="text-[13.5px] font-bold text-[#2a1810]">Lịch làm việc</span>
          </div>

          <div className="space-y-2">
            {SCHEDULE_ROWS.map((row) => (
              <div key={row.day} className="flex items-center gap-2.5 text-xs">
                <span className="w-5 font-semibold text-[#7c6a5e]">{row.day}</span>
                <div className="flex flex-1 items-center justify-between rounded-full bg-[#fdfaf6] py-1.5 pr-1.5 pl-3">
                  <span className="font-medium text-[#2a1810]">{row.hours}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${row.badgeClass}`}>
                    {row.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// Component trang đăng nhập chính.
export function LoginPage() {
  const { login, forgotPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSubmitting, setForgotSubmitting] = useState(false);
  const [forgotNotice, setForgotNotice] = useState(null);

  // Hàm gửi thông tin đăng nhập; thành công thì chuyển đến trang được yêu cầu, thất bại thì hiện lỗi.
  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(identifier.trim(), password);
      const from = location.state?.from ?? '/';
      navigate(from, { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  // Hàm điền sẵn tài khoản mẫu của một vai trò vào form để test nhanh.
  function fillRole(role) {
    const account = mockUsers.find((u) => u.role === role);
    if (!account) return;
    setIdentifier(account.username);
    setPassword(account.password);
    setError(null);
  }

  // Hàm gửi yêu cầu khôi phục mật khẩu bị quên.
  async function handleForgotPassword(e) {
    e.preventDefault();
    setForgotSubmitting(true);
    setForgotNotice(null);
    try {
      await forgotPassword(forgotEmail);
      setForgotNotice({
        type: 'success',
        text: 'Đã gửi link đặt lại mật khẩu tới email của bạn. Vui lòng kiểm tra hộp thư.',
      });
      setForgotEmail('');
    } catch (err) {
      setForgotNotice({
        type: 'error',
        text: err.message || 'Có lỗi xảy ra. Vui lòng thử lại.',
      });
    } finally {
      setForgotSubmitting(false);
    }
  }

  // Xác định vai trò đang được điền trong form để tô màu nút tương ứng.
  const activeRole = mockUsers.find(
    (u) => u.username === identifier && u.password === password,
  )?.role;

  return (
    <>
      <main className="relative min-h-screen w-full overflow-hidden bg-[#fbf7f2] font-sans text-[#2a1810]">
        <div className="mx-auto grid min-h-screen w-full lg:grid-cols-[1.02fr_0.98fr]">
          {/* ================= CỘT TRÁI: THẺ ĐĂNG NHẬP ================= */}
          <section className="relative z-20 flex items-center justify-center px-4 py-10 sm:px-8 lg:px-12">
            {/* Đường cong nền kem ấm tràn nhẹ sang cột phải */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-14 -bottom-24 hidden w-32 rounded-[100%] bg-[#fbf7f2] lg:block"
            />

            {/* Thẻ trắng chính */}
            <div className="relative z-10 w-full max-w-[460px] rounded-[28px] border border-orange-100/80 bg-white px-8 py-9 shadow-[0_20px_60px_rgba(217,107,39,0.08)] sm:px-11 sm:py-10">
              {/* Mã cửa hàng góc trên bên phải */}
              <div className="flex justify-end">
                <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#d96b27]">
                  STORE-01
                </span>
              </div>

              {/* Cụm Logo Smart Scheduling tone cam */}
              <div className="mt-1 flex items-center gap-3.5">
                <div className="shrink-0 text-[#d96b27]">
                  <svg className="h-12 w-12" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3">
                    <rect x="6" y="10" width="28" height="28" rx="5" />
                    <path d="M6 18h28" />
                    <path d="M14 6v6M26 6v6" strokeLinecap="round" />
                    <circle cx="14" cy="25" r="1.5" fill="currentColor" stroke="none" />
                    <circle cx="20" cy="25" r="1.5" fill="currentColor" stroke="none" />
                    <circle cx="14" cy="31" r="1.5" fill="currentColor" stroke="none" />
                    <circle cx="33" cy="33" r="9" className="fill-white" stroke="currentColor" strokeWidth="3" />
                    <path d="M33 28.5V33l3 2" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.6" />
                  </svg>
                </div>
                <div className="flex flex-col">
                  <span className="text-[25px] leading-[1.1] font-bold tracking-tight text-[#2a1810]">
                    Smart
                  </span>
                  <span className="text-[25px] leading-[1.1] font-bold tracking-tight text-[#d96b27]">
                    Scheduling
                  </span>
                </div>
              </div>

              {/* Dòng tagline 3 ý dưới logo */}
              <p className="mt-4 text-[12px] font-medium text-[#7c6a5e]">
                Quản lý nhân viên <span className="mx-1 text-orange-300">•</span> Xếp lịch thông minh{' '}
                <span className="mx-1 text-orange-300">•</span> Phát triển bền vững
              </p>

              <hr className="my-6 border-orange-100/80" />

              {/* Tiêu đề Chào mừng trở lại */}
              <div className="mb-6">
                <h1 className="text-[28px] font-bold tracking-tight text-[#2a1810]">
                  Chào mừng trở lại
                </h1>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#7c6a5e]">
                  Đăng nhập để xem lịch làm và chấm công của bạn.
                </p>
              </div>

              {/* Form đăng nhập */}
              <form className="space-y-5" onSubmit={handleSubmit} noValidate>
                {/* Trường Tên đăng nhập hoặc email */}
                <div className="flex flex-col gap-2">
                  <label htmlFor="identifier" className="text-[13.5px] font-semibold text-[#2a1810]">
                    Tên đăng nhập hoặc email
                  </label>
                  <div className="relative flex items-center">
                    <svg
                      className="pointer-events-none absolute left-4 h-[18px] w-[18px] text-[#a89486]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="8" r="4" />
                      <path d="M4 20c0-3.8 3.6-6 8-6s8 2.2 8 6" strokeLinecap="round" />
                    </svg>
                    <input
                      id="identifier"
                      name="identifier"
                      type="text"
                      autoComplete="username"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      required
                      className="h-12 w-full rounded-xl border border-[#e6dcd2] bg-white pr-4 pl-11 text-sm text-[#2a1810] transition-all placeholder:text-[#b0a094] focus:border-[#d96b27] focus:ring-4 focus:ring-[#d96b27]/15 focus:outline-none"
                      placeholder="Nhập tên tài khoản hoặc email"
                    />
                  </div>
                </div>

                {/* Trường Mật khẩu */}
                <div className="flex flex-col gap-2">
                  <label htmlFor="password" className="text-[13.5px] font-semibold text-[#2a1810]">
                    Mật khẩu
                  </label>
                  <div className="relative flex items-center">
                    <svg
                      className="pointer-events-none absolute left-4 h-[18px] w-[18px] text-[#a89486]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      aria-hidden="true"
                    >
                      <rect x="5" y="11" width="14" height="10" rx="2" />
                      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                      <circle cx="12" cy="16" r="1" fill="currentColor" />
                    </svg>
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="h-12 w-full rounded-xl border border-[#e6dcd2] bg-white pr-28 pl-11 text-sm text-[#2a1810] transition-all placeholder:text-[#b0a094] focus:border-[#d96b27] focus:ring-4 focus:ring-[#d96b27]/15 focus:outline-none"
                      placeholder="Nhập mật khẩu"
                    />

                    {/* Cụm nút con mắt + nút HIỆN/ẨN */}
                    <div className="absolute right-2.5 flex items-center gap-1.5">
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="cursor-pointer p-1 text-[#a89486] transition-colors hover:text-[#d96b27]"
                        aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      >
                        <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="cursor-pointer rounded-md bg-[#fff4ec] px-2.5 py-1 text-[11px] font-semibold text-[#c2410c] transition-colors hover:bg-[#ffeadb]"
                      >
                        {showPassword ? 'ẨN' : 'HIỆN'}
                      </button>
                    </div>
                  </div>

                  {/* Nút Quên mật khẩu căn phải */}
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setForgotNotice(null);
                        setShowForgotPassword(true);
                      }}
                      className="cursor-pointer text-[13px] font-semibold text-[#d96b27] transition-colors hover:text-[#b55318] hover:underline"
                    >
                      Quên mật khẩu?
                    </button>
                  </div>
                </div>

                {/* Thông báo lỗi */}
                {error && (
                  <p
                    role="alert"
                    className="m-0 flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-[13px] font-medium text-red-600"
                  >
                    <span className="inline-grid h-5 w-5 shrink-0 place-items-center rounded-full bg-red-600 font-mono text-xs font-bold text-white">
                      !
                    </span>
                    {error}
                  </p>
                )}

                {/* Nút Đăng nhập màu cam Terracotta chủ đạo */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="group flex h-[52px] w-full cursor-pointer items-center justify-between rounded-xl bg-gradient-to-r from-[#d96b27] to-[#c05819] px-6 text-[15.5px] font-semibold text-white shadow-[0_10px_24px_rgba(217,107,39,0.3)] transition-all duration-200 enabled:hover:from-[#c05819] enabled:hover:to-[#a84910] enabled:hover:shadow-[0_12px_28px_rgba(217,107,39,0.4)] disabled:cursor-not-allowed disabled:opacity-65"
                >
                  <span>{submitting ? 'Đang xác thực...' : 'Đăng nhập'}</span>
                  <span className="text-lg transition-transform duration-200 group-hover:translate-x-1">
                    →
                  </span>
                </button>
              </form>

              {/* Thanh chọn nhanh Tài khoản Test */}
              <div className="mt-6 rounded-xl border border-orange-100 bg-[#fffaf5] p-3">
                <div className="mb-2 flex items-center justify-between text-[10.5px] font-medium text-[#9a8778]">
                  <span>TÀI KHOẢN TEST NHANH</span>
                  <span className="font-semibold text-[#d96b27]">chọn để điền tự động</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {QUICK_ROLES.map(({ role, label }) => {
                    const isActive = activeRole === role;
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => fillRole(role)}
                        className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border py-1.5 text-xs font-semibold transition-all ${
                          isActive
                            ? 'border-[#d96b27] bg-[#d96b27] text-white shadow-sm'
                            : 'border-[#e6dcd2] bg-white text-[#5c4a3e] hover:border-[#d96b27]/50 hover:text-[#d96b27]'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isActive ? 'bg-white' : 'bg-[#d96b27]'
                          }`}
                        />
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Chân thẻ: Icon dĩa muỗng F&B + Smart Scheduling */}
              <div className="mt-6 border-t border-orange-100/80 pt-5">
                <div className="flex items-center gap-3 text-[#9a8778]">
                  <svg
                    className="h-5 w-5 shrink-0 text-[#d96b27]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M7 3v7a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V3M9 3v18M16 3v18M16 3c2 0 3 2 3 5v3h-3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <div className="text-[11.5px] leading-snug">
                    <p className="font-semibold text-[#5c4a3e]">Smart Scheduling</p>
                    <p className="text-[#9a8778]">
                      Better staff <span className="mx-1 text-orange-300">•</span> Better shifts <span className="mx-1 text-orange-300">•</span> Better business
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ================= CỘT PHẢI: KHÔNG GIAN F&B & LỊCH LÀM VIỆC ================= */}
          <ShowcasePanel />
        </div>
      </main>

      {/* Modal Quên mật khẩu */}
      {showForgotPassword && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowForgotPassword(false)}
          />
          <div className="relative mx-4 w-full max-w-[420px] rounded-2xl border border-orange-100 bg-white p-8 shadow-[0_24px_60px_rgba(0,0,0,0.25)]">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#2a1810]">Quên mật khẩu</h2>
              <button
                type="button"
                onClick={() => setShowForgotPassword(false)}
                className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[#e6dcd2] bg-white text-[#7c6a5e] transition-colors hover:border-red-500 hover:bg-red-500 hover:text-white"
                aria-label="Đóng"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <p className="mb-4 text-sm text-[#7c6a5e]">
              Nhập email đăng ký của bạn. Chúng tôi sẽ gửi liên kết đặt lại mật khẩu.
            </p>

            {forgotNotice && (
              <div
                className={`mb-4 rounded-xl border px-4 py-3 text-sm font-medium ${
                  forgotNotice.type === 'success'
                    ? 'border-green-200 bg-green-50 text-green-700'
                    : 'border-red-200 bg-red-50 text-red-600'
                }`}
              >
                {forgotNotice.text}
              </div>
            )}

            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="forgot-email" className="text-sm font-semibold text-[#2a1810]">
                  Email
                </label>
                <div className="relative flex items-center">
                  <svg
                    className="pointer-events-none absolute left-3.5 h-[18px] w-[18px] text-[#a89486]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m3 7 9 6 9-6" />
                  </svg>
                  <input
                    id="forgot-email"
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    required
                    className="h-12 w-full rounded-xl border border-[#e6dcd2] bg-white px-4 pl-11 text-sm text-[#2a1810] transition-all placeholder:text-[#b0a094] focus:border-[#d96b27] focus:ring-4 focus:ring-[#d96b27]/15 focus:outline-none"
                    placeholder="Nhập email của bạn"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForgotPassword(false)}
                  className="cursor-pointer rounded-xl border border-[#e6dcd2] bg-white px-5 py-2.5 text-sm font-medium text-[#5c4a3e] transition-colors hover:bg-[#fffaf5]"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={forgotSubmitting}
                  className="flex cursor-pointer items-center gap-2 rounded-xl bg-[#d96b27] px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[#c05819] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {forgotSubmitting ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : null}
                  {forgotSubmitting ? 'Đang gửi...' : 'Gửi liên kết'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}