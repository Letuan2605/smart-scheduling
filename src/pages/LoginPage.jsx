import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, Info } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { login } from "../services/authService";
import Logo from "../components/Logo";
import { ROLES } from "../constants";

// US01 - Đăng nhập. Bố cục chia đôi: form bên trái, minh họa sản phẩm bên phải (ẩn trên điện thoại).
// - Để trống / sai định dạng email: báo lỗi ngay dưới ô, không gửi yêu cầu.
// - Sai email/mật khẩu hoặc tài khoản bị vô hiệu hóa: một thông báo chung phía trên form (không lộ email có tồn tại hay không).
// - Phiên hết hạn: nơi bắt lỗi 401 (httpClient) chuyển về /login?expired=1 để trang này hiện thông báo.

const FONT = '"Be Vietnam Pro", ui-sans-serif, system-ui, "Segoe UI", sans-serif';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClass = (error) =>
  `h-11 w-full rounded-xl border bg-[#F7FAFF] px-3.5 text-[14px] text-[#0E1A3A] outline-none placeholder:text-[#8795B1] focus:bg-white focus:ring-4 ${
    error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100" : "border-[#DCE6F5] focus:border-[#3F62C4] focus:ring-[#3F62C4]/15"
  }`;

function Banner({ tone, children }) {
  const isError = tone === "error";
  const Icon = isError ? AlertCircle : Info;
  return (
    <p
      role={isError ? "alert" : "status"}
      className={`mt-5 flex items-start gap-2 rounded-xl border px-3.5 py-3 text-[13.5px] ${
        isError ? "border-rose-200 bg-rose-50 text-rose-800" : "border-sky-200 bg-sky-50 text-sky-900"
      }`}
    >
      <Icon size={16} className="mt-0.5 shrink-0" />
      {children}
    </p>
  );
}

// Phần minh họa bên phải: chỉ để trang trí nên ẩn với trình đọc màn hình
function Showcase() {
  const bars = [55, 75, 45, 90, 70, 35, 25];
  const days = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
  return (
    <aside
      aria-hidden="true"
      className="relative hidden overflow-hidden lg:block"
      style={{ background: "linear-gradient(160deg,#C7DCFF 0%,#DDEAFF 45%,#F0F6FF 100%)" }}
    >
      <div
        className="absolute inset-0 opacity-50"
        style={{ backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)", backgroundSize: "56px 56px" }}
      />
      <div className="relative flex h-full flex-col items-center justify-center gap-10 px-10">
        <div className="max-w-[460px] text-center">
          <h2 className="text-[26px] font-bold leading-tight tracking-tight text-[#0E1A3A]">Xếp ca thông minh, vận hành nhẹ nhàng</h2>
          <p className="mt-2 text-[14px] text-[#4A5B80]">Tự động xếp lịch theo ràng buộc, đối soát chấm công và tính lương chính xác.</p>
        </div>

        <div className="relative h-[400px] w-full max-w-[500px]">
          {/* Thẻ tối: tỷ lệ lấp đầy */}
          <div className="absolute left-0 top-14 w-[280px] rounded-2xl bg-slate-900 p-5 text-white shadow-xl">
            <p className="text-[12px] text-slate-300">Tỷ lệ lấp đầy ca</p>
            <p className="mt-1 text-[34px] font-semibold leading-none tabular-nums">92%</p>
            <div className="mt-4 h-1.5 rounded-full bg-white/15">
              <div className="h-1.5 w-[92%] rounded-full bg-sky-400" />
            </div>
            <p className="mt-2 text-[12px] text-slate-300">Tăng 3% so với tuần trước</p>
          </div>

          {/* Thẻ AI + chồng avatar */}
          <div className="absolute right-0 top-0 w-[250px] rounded-2xl bg-white p-4 shadow-xl">
            <p className="text-[12px] text-slate-500">Gợi ý của AI</p>
            <p className="mt-1 text-[14px] font-semibold leading-snug text-slate-900">Ca Chiều thứ Tư thiếu 1 người</p>
            <div className="mt-3 flex items-center">
              {["AN", "BT", "CM"].map((n, i) => (
                <span key={n} className={`grid h-8 w-8 place-items-center rounded-full border-2 border-white bg-slate-100 text-[11px] font-semibold text-slate-600 ${i ? "-ml-2" : ""}`}>
                  {n}
                </span>
              ))}
              <span className="ml-2 grid h-8 w-8 place-items-center rounded-full text-[12px] font-semibold text-white" style={{ background: "linear-gradient(135deg,#1550E8,#19B0DC)" }}>
                +3
              </span>
            </div>
          </div>

          {/* Thẻ biểu đồ ca trong tuần */}
          <div className="absolute bottom-0 left-10 w-[320px] rounded-2xl bg-white p-4 shadow-xl">
            <p className="text-[12px] text-slate-500">Số ca trong tuần</p>
            <div className="mt-3 flex h-20 items-end justify-between gap-2">
              {bars.map((h, i) => (
                <div key={days[i]} className="flex flex-1 flex-col items-center gap-1.5">
                  <div className="w-full rounded-md" style={{ height: `${h}%`, background: i === 3 ? "linear-gradient(180deg,#1550E8,#19B0DC)" : "#E2E8F0" }} />
                  <span className={`text-[10px] ${i === 3 ? "font-semibold text-slate-900" : "text-slate-400"}`}>{days[i]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default function LoginPage() {
  const { saveLogin } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const expired = params.get("expired") === "1";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({}); // lỗi dưới từng ô
  const [error, setError] = useState(""); // lỗi chung phía trên form
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const next = {};
    if (!email.trim()) next.email = "Vui lòng nhập email.";
    else if (!EMAIL_RE.test(email.trim())) next.email = "Email không đúng định dạng.";
    if (!password) next.password = "Vui lòng nhập mật khẩu.";
    setErrors(next);
    if (Object.keys(next).length > 0) return; // không gửi yêu cầu khi dữ liệu chưa hợp lệ

    setSubmitting(true);
    try {
      const data = await login(email.trim(), password);
      saveLogin(data);
      navigate(data.user.role === ROLES.MANAGER ? "/manager" : "/employees");
    } catch {
      setError("Email hoặc mật khẩu không đúng, hoặc tài khoản không còn hoạt động.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#0E1A3A] lg:grid lg:grid-cols-2" style={{ fontFamily: FONT }}>
      {/* ===== Bên trái: form ===== */}
      <main className="flex min-h-screen flex-col px-6 py-8 sm:px-12 lg:px-16">
        <Logo theme="light" />

        <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-10">
          <h1 className="text-[28px] font-bold tracking-tight">Đăng nhập</h1>
          <p className="mt-1.5 text-[14px] text-[#62718F]">Dùng email và mật khẩu được cấp để vào không gian làm việc của bạn.</p>

          {expired && !error && <Banner tone="info">Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại</Banner>}
          {error && <Banner tone="error">{error}</Banner>}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-[13px] font-medium text-[#3B4C70]">Email</label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrors((er) => ({ ...er, email: undefined }));
                }}
                placeholder="ten@congty.com"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
                className={inputClass(errors.email)}
              />
              {errors.email && <p id="email-error" role="alert" className="mt-1 text-[12.5px] text-rose-600">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-[13px] font-medium text-[#3B4C70]">Mật khẩu</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors((er) => ({ ...er, password: undefined }));
                  }}
                  placeholder="Nhập mật khẩu"
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? "password-error" : undefined}
                  className={`${inputClass(errors.password)} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  className="absolute inset-y-0 right-0 flex items-center px-3.5 text-[#7C8BAA] hover:text-[#0E1A3A]"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p id="password-error" role="alert" className="mt-1 text-[12.5px] text-rose-600">{errors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="h-11 w-full rounded-xl bg-[#3F62C4] text-[15px] font-semibold text-white transition-colors hover:bg-[#3452A8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A6FD0] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Đang đăng nhập…" : "Đăng nhập"}
            </button>
          </form>

          <p className="mt-6 text-center text-[13px] text-[#62718F]">Chưa có tài khoản? Liên hệ Quản lý để được cấp tài khoản.</p>

          {import.meta.env.VITE_USE_MOCK !== "false" && (
            <div className="mt-5 rounded-xl border border-dashed border-[#C9D8F0] bg-[#F7FAFF] px-3.5 py-3 text-[12.5px] text-[#62718F] space-y-1">
              <p className="font-semibold text-[#3F62C4]">Tài khoản thử nghiệm (Demo):</p>
              <p>• Quản lý: <code className="font-mono text-slate-800">manager@gmail.com</code> / <code className="font-mono text-slate-800">123456</code></p>
              <p>• Nhân viên: <code className="font-mono text-slate-800">nguyenvanan@gmail.com</code> (hoặc tranthibich, leminhcuong, hoangvannam, vuminhthao, danghoangyen) / <code className="font-mono text-slate-800">123456</code></p>
            </div>
          )}
        </div>

        <p className="text-center text-[12px] text-[#8795B1]">© Smart Scheduling</p>
      </main>

      {/* ===== Bên phải: minh họa ===== */}
      <Showcase />
    </div>
  );
}