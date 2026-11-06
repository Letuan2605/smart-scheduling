/**
 * File: src/pages/login/LandingPage.jsx
 * Public introduction and navigation for Smart Scheduling.
 */

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowLeftRight,
  Bot,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Cpu,
  DollarSign,
  Lock,
  MapPin,
  Menu,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { Logo } from "../../components/NoticeKit";
import { Button } from "../../components/FormKit";
import { SHIFT_COLORS } from "../../lib/shiftColors";

const FONT = '"Be Vietnam Pro", ui-sans-serif, system-ui, "Segoe UI", sans-serif';

const KEY_STATS = [
  {
    value: "85%",
    label: "TIẾT KIỆM THỜI GIAN",
    desc: "Cắt giảm thời gian lập lịch so với bảng tính Excel thủ công",
    icon: <Clock className="w-5 h-5" />,
  },
  {
    value: "98%",
    label: "HÀI LÒNG VỀ CA LÀM",
    desc: "Nhân viên chủ động đăng ký rảnh/bận và hoán đổi ca minh bạch",
    icon: <Users className="w-5 h-5" />,
  },
  {
    value: "100%",
    label: "MINH BẠCH ĐỐI SOÁT",
    desc: "Chấm công GPS bán kính cửa hàng, chống gian lận và lỗi quên checkout",
    icon: <ShieldCheck className="w-5 h-5" />,
  },
  {
    value: "< 5 phút",
    label: "TỔNG HỢP BẢNG LƯƠNG",
    desc: "Tự động liên thông số giờ thực tế, hệ số ca đêm và thưởng ca mở",
    icon: <DollarSign className="w-5 h-5" />,
  },
];

const CORE_FEATURES = [
  {
    icon: <Cpu className="w-6 h-6" />,
    badge: "Công nghệ lõi",
    title: "Xếp lịch tự động bằng OR-Tools",
    desc: "Thuật toán tối ưu hóa ràng buộc của Google: đảm bảo định biên theo vai trò, tôn trọng thời gian rảnh/bận và khoảng nghỉ tối thiểu 12h theo Bộ luật Lao động.",
  },
  {
    icon: <ArrowLeftRight className="w-6 h-6" />,
    badge: "Quy trình 2 bước",
    title: "Hoán đổi ca làm an toàn",
    desc: "Cơ chế đổi ca 2 bước: đồng nghiệp chấp thuận trước, Quản lý phê duyệt sau. Tự động kiểm tra không trùng ca và không cho đổi ca trong kỳ lương đã chốt.",
  },
  {
    icon: <UserPlus className="w-6 h-6" />,
    badge: "Chợ ca linh hoạt",
    title: "Chợ ca trực mở (Open Shifts)",
    desc: "Tự động phát hiện các vị trí còn thiếu người, phát hành ca mở kèm tiền thưởng khuyến khích. Nhân viên đủ điều kiện tự do nhận ca theo nguyên tắc đến trước được trước.",
  },
  {
    icon: <MapPin className="w-6 h-6" />,
    badge: "Định vị chuẩn xác",
    title: "Chấm công GPS & Missing-Checkout",
    desc: "Check-in/Check-out thời gian thực dựa trên bán kính cho phép của cửa hàng. Tự động gắn cờ Missing-Checkout nếu quên điểm danh ra về, không tính khống giờ làm.",
  },
  {
    icon: <Lock className="w-6 h-6" />,
    badge: "Minh bạch tài chính",
    title: "Bảng lương & Chốt sổ bất biến",
    desc: "Tính lương động theo giờ thực tế đã đối soát và hệ số ca. Hỗ trợ Quản lý chốt sổ kỳ lương, lưu trữ bản chụp dữ liệu (Snapshot) bất biến chống sửa đổi hồi tố.",
  },
  {
    icon: <Bot className="w-6 h-6" />,
    badge: "Trợ lý AI",
    title: "Trợ lý thông minh hỗ trợ vận hành",
    desc: "Hỏi đáp tự nhiên về tình hình ca trực, tỷ lệ đi trễ, phân tích nhân sự vắng mặt và gợi ý điều phối nhân sự trực thay tức thì khi có biến động đột xuất.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Khảo sát khả năng làm việc",
    desc: "Nhân viên gửi ma trận ca rảnh/bận cho tuần kế tiếp trước hạn chót Thứ Sáu 23:59:59. Hệ thống khóa nộp tự động khi hết hạn.",
    tag: "Staff Portal",
  },
  {
    step: "02",
    title: "Tạo lịch bằng OR-Tools",
    desc: "Quản lý thiết lập định biên số lượng cho từng ca, kích hoạt thuật toán OR-Tools sinh phương án lịch tối ưu trong vài giây và công bố chính thức.",
    tag: "Manager Portal",
  },
  {
    step: "03",
    title: "Điều phối & Vận hành ca",
    desc: "Nhân viên xem ca làm việc trên lịch cá nhân, chủ động tạo yêu cầu đổi ca với đồng nghiệp hoặc nhận ca trực mở có thưởng khi phát sinh thiếu người.",
    tag: "Staff Portal",
  },
  {
    step: "04",
    title: "Chấm công & Chốt sổ lương",
    desc: "Điểm danh GPS tại quán, đối soát giờ vào - ra thực tế, điều chỉnh sai sót có lưu vết lịch sử và tự động kết xuất bảng lương chi tiết.",
    tag: "Manager Portal",
  },
];

const ROLES_SHOWCASE = [
  {
    role: "Quản lý cửa hàng (Manager)",
    badge: "Điều hành & Phê duyệt",
    accent: "bg-[#0F172A] text-white",
    desc: "Toàn quyền cấu hình định biên, tự động hóa xếp lịch, giám sát kỷ luật lao động và phê duyệt chi phí vận hành.",
    highlights: [
      "Dashboard điều hành với biểu đồ giờ làm & chi phí lương",
      "Cấu hình ca mẫu (Sáng, Chiều, Tối), hệ số ca & ràng buộc BLLĐ",
      "Xếp lịch tự động bằng thuật toán OR-Tools chuẩn hóa",
      "Phê duyệt đơn xin nghỉ & xem xét AI gợi ý người trực thay",
      "Kiểm duyệt đổi ca 2 bước và quản lý ca trực mở (Open Shifts)",
      "Đối soát chấm công, điều chỉnh giờ có lịch sử kiểm toán",
      "Chốt sổ kỳ lương, khóa chỉnh sửa và xuất báo cáo Excel",
    ],
  },
  {
    role: "Nhân viên (Staff)",
    badge: "Chủ động & Linh hoạt",
    accent: "bg-[#CBE3F0] text-[#0F172A]",
    desc: "Giao diện tinh gọn, dễ sử dụng trên cả điện thoại và máy tính, giúp nhân viên luôn làm chủ thời gian biểu của mình.",
    highlights: [
      "Xem lịch cá nhân trực quan theo tuần, ngày, tháng",
      "Thanh 'Ca tiếp theo' đếm ngược giờ và thông báo ca sắp tới",
      "Đăng ký rảnh/bận 7 ngày x 3 ca tuần tới trước hạn chót",
      "Tự do tạo và phản hồi yêu cầu đổi ca với đồng nghiệp",
      "Nhận thêm ca trực mở để gia tăng thu nhập và nhận tiền thưởng",
      "Gửi đơn xin nghỉ phép đột xuất kèm lý do minh bạch",
      "Chấm công GPS bán kính an toàn kèm đồng hồ thời gian thực",
    ],
  },
];

const NAV_ITEMS = [
  { href: "#features", label: "Tính năng" },
  { href: "#workflow", label: "Quy trình" },
  { href: "#roles", label: "Phân hệ" },
  { href: "#stats", label: "Hiệu quả" },
];

const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6"];

const SAMPLE_ASSIGNMENTS = [
  {
    key: "morning",
    title: "Ca sáng",
    time: "06:00 – 12:00",
    names: ["Nguyễn An", "Trần Bích", "Nguyễn An", "Lê Cường", "Trần Bích"],
    fill: "5/5",
  },
  {
    key: "afternoon",
    title: "Ca chiều",
    time: "12:00 – 17:00",
    names: ["Lê Cường", "Nguyễn An", "Trần Bích", "Nguyễn An", "Lê Cường"],
    fill: "5/5",
  },
  {
    key: "evening",
    title: "Ca tối",
    time: "17:00 – 22:00",
    names: ["Trần Bích", "Lê Cường", "Nguyễn An", "Trần Bích", "Nguyễn An"],
    fill: "5/5",
  },
];

function DashboardPreview() {
  return (
    <div className="relative min-w-0">
      <div
        aria-hidden="true"
        className="absolute -inset-4 -z-10 rounded-[2rem] bg-[#DCEBF5] sm:-inset-7"
      />
      <div className="overflow-hidden rounded-[1.4rem] border border-slate-200 bg-white shadow-[0_24px_70px_-35px_rgba(15,23,42,0.38)] sm:rounded-[1.8rem]">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#CBE3F0] text-[#0F172A]">
              <Calendar className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-slate-900 sm:text-sm">
                Lịch làm việc trong tuần
              </p>
              <p className="text-[11px] text-slate-500 sm:text-xs">Bản xem trước</p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-medium text-emerald-800 sm:text-xs">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Đã xếp lịch
          </span>
        </div>

        <div className="px-3 py-4 sm:px-5 sm:py-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-bold text-slate-900">Tuần làm việc</p>
              <p className="text-[11px] text-slate-500">Phân công theo ca và vai trò</p>
            </div>
            <span className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600">
              Thứ 2 – Thứ 6
            </span>
          </div>

          <div className="hidden overflow-hidden rounded-xl border border-slate-200 sm:block">
            <div className="grid grid-cols-[128px_repeat(5,minmax(0,1fr))] bg-slate-50/80">
              <div className="border-b border-r border-slate-200 px-3 py-2.5 text-[10px] font-medium text-slate-500">
                CA LÀM
              </div>
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="border-b border-r border-slate-200 px-2 py-2.5 text-center text-[11px] font-semibold text-slate-600 last:border-r-0"
                >
                  {day}
                </div>
              ))}
            </div>
            {SAMPLE_ASSIGNMENTS.map((shift) => {
              const color = SHIFT_COLORS[shift.key];
              return (
                <div
                  key={shift.key}
                  className="grid grid-cols-[128px_repeat(5,minmax(0,1fr))] last:[&>*]:border-b-0"
                >
                  <div
                    className="border-b border-r border-slate-200 px-3 py-3"
                    style={{ backgroundColor: color.rowHeaderBg }}
                  >
                    <p className="text-xs font-semibold" style={{ color: color.text }}>
                      {shift.title}
                    </p>
                    <p className="mt-1 text-[9px] text-slate-500">{shift.time}</p>
                    <div
                      role="progressbar"
                      aria-label={`${shift.title}: ${shift.fill} ngày có phân công trong dữ liệu minh họa`}
                      aria-valuemin={0}
                      aria-valuemax={WEEKDAYS.length}
                      aria-valuenow={shift.names.filter(Boolean).length}
                      className="mt-2 h-1 overflow-hidden rounded-full bg-white/80"
                    >
                      <span
                        className="block h-full rounded-full"
                        style={{
                          width: `${(shift.names.filter(Boolean).length / WEEKDAYS.length) * 100}%`,
                          backgroundColor: color.dot,
                        }}
                      />
                    </div>
                    <p className="mt-1 text-[9px] text-slate-500">{shift.fill} ngày có lịch</p>
                  </div>
                  {shift.names.map((name, index) => (
                    <div
                      key={`${shift.key}-${WEEKDAYS[index]}`}
                      className="flex min-w-0 items-center border-b border-r border-slate-200 p-1.5 last:border-r-0"
                    >
                      <span
                        className="w-full truncate rounded-md px-1.5 py-1 text-center text-[9px] font-medium"
                        style={{ backgroundColor: color.bg, color: color.text }}
                        title={name}
                      >
                        {name}
                      </span>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:hidden">
            {SAMPLE_ASSIGNMENTS.map((shift) => {
              const color = SHIFT_COLORS[shift.key];
              return (
                <div
                  key={shift.key}
                  className="flex min-w-0 items-center justify-between gap-3 rounded-xl border px-3 py-2.5"
                  style={{ backgroundColor: color.bg, borderColor: color.border }}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold" style={{ color: color.text }}>
                      {shift.title}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-600">{shift.time}</p>
                  </div>
                  <div className="min-w-0 text-right">
                    <p className="truncate text-[10px] font-medium text-slate-700">
                      {shift.names.slice(0, 2).join(", ")}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-500">
                      Đủ nhân sự · {shift.fill}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-slate-100 pt-3">
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
              Ca đã đủ nhân sự
            </div>
            <p className="text-[10px] text-slate-400">
              Dữ liệu minh họa, không phải dữ liệu trực tiếp
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}

function SectionHeading({ title, description, align = "left" }) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <h2 className="text-[26px] font-bold leading-tight tracking-[-0.035em] text-[#0F172A] sm:text-[34px]">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-[14px] leading-7 text-slate-600 sm:text-[15px]">
          {description}
        </p>
      )}
    </div>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const goToLogin = () => navigate("/login");
  const closeMobileNav = () => setMobileNavOpen(false);

  return (
    <div
      className="min-h-screen overflow-x-hidden bg-[#F4F7F9] text-[#0F172A] selection:bg-[#CBE3F0] selection:text-[#0F172A] scroll-smooth motion-reduce:scroll-auto"
      style={{ fontFamily: FONT }}
    >
      <a
        href="#main-content"
        className="sr-only z-[60] rounded-lg bg-white px-4 py-3 text-sm font-semibold text-[#0F172A] focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F172A]"
      >
        Bỏ qua điều hướng
      </a>

      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-[1320px] items-center justify-between gap-4 px-4 sm:h-[76px] sm:px-7 lg:px-10">
          <Link
            to="/"
            aria-label="Smart Scheduling – Trang chủ"
            onClick={closeMobileNav}
            className="rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F172A]"
          >
            <span className="sm:hidden">
              <Logo compact />
            </span>
            <span className="hidden sm:block">
              <Logo />
            </span>
          </Link>

          <nav aria-label="Điều hướng chính" className="hidden items-center gap-8 md:flex">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-md py-2 text-[13px] font-medium text-slate-600 transition-colors hover:text-[#0F172A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F172A]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="md"
              onClick={goToLogin}
              className="h-11 min-w-24 px-4 text-[13px] font-semibold sm:px-5"
            >
              Đăng nhập
              <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
            </Button>
            <button
              type="button"
              aria-label={mobileNavOpen ? "Đóng menu" : "Mở menu"}
              aria-expanded={mobileNavOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMobileNavOpen((open) => !open)}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F172A] md:hidden"
            >
              {mobileNavOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <nav
            id="mobile-navigation"
            aria-label="Điều hướng di động"
            className="border-t border-slate-100 bg-white px-4 py-3 md:hidden"
          >
            <div className="mx-auto flex max-w-[1320px] flex-col">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={closeMobileNav}
                  className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0F172A]"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main id="main-content">
        <section className="relative border-b border-slate-200/80 bg-[#F4F7F9]">
          <div className="mx-auto grid max-w-[1320px] items-center gap-12 px-4 pb-20 pt-14 sm:px-7 sm:pb-24 sm:pt-20 lg:grid-cols-[0.88fr_1.12fr] lg:gap-16 lg:px-10 lg:pb-28 lg:pt-24">
            <div className="relative z-10 max-w-[600px]">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C5DCF0] bg-white px-3.5 py-2 text-[12px] font-medium text-slate-700 shadow-sm">
                <Sparkles className="h-4 w-4 text-[#0F172A]" aria-hidden="true" />
                <span>Quản lý ca làm, từ đầu đến cuối</span>
              </div>

              <h1 className="mt-7 max-w-[12ch] text-[38px] font-bold leading-[1.12] tracking-[-0.055em] text-[#0F172A] sm:text-[52px] lg:text-[60px]">
                Ca làm rõ ràng. Cửa hàng vận hành nhẹ nhàng.
              </h1>
              <p className="mt-5 max-w-[52ch] text-[15px] leading-7 text-slate-600 sm:text-[17px] sm:leading-8">
                Xếp lịch theo khả năng làm việc, điều phối ca linh hoạt và đối soát giờ công
                trên cùng một hệ thống dành cho quản lý lẫn nhân viên.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={goToLogin}
                  className="h-12 px-6 text-[14px] font-semibold"
                >
                  Đăng nhập hệ thống
                  <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
                </Button>
                <a
                  href="#features"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 text-[14px] font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F172A]"
                >
                  Khám phá tính năng
                </a>
              </div>

              <div className="mt-8 flex flex-wrap gap-2" aria-label="Công nghệ và tính năng">
                {["OR-Tools", "Trợ lý AI", "Chấm công GPS"].map((item) => (
                  <span
                    key={item}
                    className="rounded-lg border border-slate-200 bg-white/75 px-3 py-1.5 text-[11px] font-medium text-slate-600"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <DashboardPreview />
          </div>
        </section>

        <section id="stats" className="scroll-mt-24 border-b border-slate-200 bg-white">
          <div className="mx-auto grid max-w-[1320px] gap-0 px-4 py-5 sm:px-7 sm:py-7 md:grid-cols-2 lg:grid-cols-4 lg:px-10">
            {KEY_STATS.map((stat, index) => (
              <article
                key={stat.label}
                className={`flex min-w-0 gap-4 py-5 sm:px-5 lg:px-6 ${
                  index > 0 ? "border-t border-slate-200 md:border-l md:border-t-0 lg:border-t-0" : ""
                } ${index === 2 ? "md:border-l-0 md:border-t lg:border-l" : ""} ${
                  index === 3 ? "md:border-t lg:border-t-0" : ""
                }`}
              >
                <span className="mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#D9E8F5] text-[#0F172A]">
                  {stat.icon}
                </span>
                <div className="min-w-0">
                  <p className="text-[26px] font-bold leading-none tracking-[-0.04em] tabular-nums text-[#0F172A] sm:text-[30px]">
                    {stat.value}
                  </p>
                  <p className="mt-2 text-[10px] font-semibold tracking-[0.06em] text-slate-600">
                    {stat.label}
                  </p>
                  <p className="mt-1.5 text-[12px] leading-5 text-slate-500">{stat.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="features" className="scroll-mt-24 py-20 sm:py-24 lg:py-28">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-7 lg:px-10">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <SectionHeading
                title="Mọi đầu việc của một ca làm, kết nối trong một luồng."
                description="Từ lúc lập lịch đến khi chốt bảng lương, từng bước vận hành dựa trên cùng dữ liệu và quy tắc."
              />
              <a
                href="#workflow"
                className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start text-[13px] font-semibold text-slate-700 transition-colors hover:text-[#0F172A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F172A] md:self-auto"
              >
                Xem quy trình
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:gap-4">
              {CORE_FEATURES.map((item, index) => {
                const featured = index === 0;
                return (
                  <article
                    key={item.title}
                    className={`group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border p-5 transition-colors duration-200 hover:border-slate-300 sm:p-6 ${
                      featured
                        ? "border-[#0F172A] bg-[#0F172A] text-white sm:col-span-2 lg:col-span-7 lg:row-span-2 lg:p-8"
                        : `border-slate-200 bg-white text-[#0F172A] sm:col-span-1 ${
                            index < 3 ? "lg:col-span-5" : "lg:col-span-4"
                          }`
                    }`}
                  >
                    {featured && (
                      <div
                        aria-hidden="true"
                        className="absolute -right-14 -top-20 h-56 w-56 rounded-full border border-white/10"
                      >
                        <div className="absolute inset-5 rounded-full border border-white/10" />
                        <div className="absolute inset-10 rounded-full border border-white/10" />
                      </div>
                    )}
                    <div className="relative flex items-center justify-between gap-3">
                      <span
                        className={`grid h-11 w-11 place-items-center rounded-xl ${
                          featured ? "bg-white/10 text-white" : "bg-[#D9E8F5] text-[#0F172A]"
                        }`}
                      >
                        {item.icon}
                      </span>
                      <span
                        className={`rounded-full px-3 py-1 text-[10px] font-semibold ${
                          featured ? "bg-white/10 text-slate-100" : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.badge}
                      </span>
                    </div>
                    <div className="relative mt-6">
                      <h3
                        className={`max-w-[34ch] text-[17px] font-bold leading-snug sm:text-[19px] ${
                          featured ? "text-white lg:text-[23px]" : "text-[#0F172A]"
                        }`}
                      >
                        {item.title}
                      </h3>
                      <p
                        className={`mt-2 max-w-[65ch] text-[13px] leading-6 ${
                          featured ? "text-slate-300 lg:max-w-[54ch]" : "text-slate-600"
                        }`}
                      >
                        {item.desc}
                      </p>
                    </div>
                    {featured && (
                      <div className="relative mt-7 grid grid-cols-3 gap-2 border-t border-white/15 pt-5 lg:mt-auto lg:pt-8">
                        {["Vai trò", "Rảnh / bận", "Khoảng nghỉ"].map((constraint) => (
                          <span
                            key={constraint}
                            className="flex min-h-10 items-center gap-1.5 rounded-lg bg-white/[0.07] px-2.5 text-[10px] font-medium text-slate-200 sm:px-3 sm:text-xs"
                          >
                            <Check className="h-3.5 w-3.5 shrink-0 text-[#B9DAE9]" aria-hidden="true" />
                            {constraint}
                          </span>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="workflow" className="scroll-mt-24 border-y border-slate-200 bg-white py-20 sm:py-24 lg:py-28">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-7 lg:px-10">
            <SectionHeading
              title="Từ đăng ký rảnh đến bảng lương, cùng một quy trình."
              description="Nhân viên và quản lý phối hợp qua bốn chặng liên tiếp, với thông tin được chuyển tiếp thay vì nhập lại."
            />

            <div className="relative mt-12 grid grid-cols-1 gap-0 sm:grid-cols-2 lg:grid-cols-4">
              <div
                aria-hidden="true"
                className="absolute left-4 top-4 hidden h-px w-[calc(100%-2rem)] bg-slate-200 lg:block"
              />
              {WORKFLOW_STEPS.map((step, index) => (
                <article
                  key={step.step}
                  className={`relative min-w-0 border-l border-slate-200 pb-8 pl-7 last:pb-0 sm:pb-10 lg:border-l-0 lg:pb-0 lg:pl-0 lg:pr-7 ${
                    index < 2 ? "sm:pr-7" : "sm:pl-7"
                  }`}
                >
                  <span
                    className={`absolute -left-[7px] top-1 h-[13px] w-[13px] rounded-full border-2 border-white ring-1 ring-slate-300 lg:left-0 ${
                      index === 1 ? "bg-[#0F172A] ring-[#0F172A]" : "bg-[#CBE3F0]"
                    }`}
                    aria-hidden="true"
                  />
                  <p className="text-[11px] font-semibold text-slate-500">{step.tag}</p>
                  <p className="mt-2 text-[13px] font-bold leading-5 text-[#0F172A]">
                    {step.title}
                  </p>
                  <p className="mt-2 text-[12px] leading-6 text-slate-600">{step.desc}</p>
                  <span className="sr-only">Bước {index + 1} của 4.</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="roles" className="scroll-mt-24 py-20 sm:py-24 lg:py-28">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-7 lg:px-10">
            <SectionHeading
              title="Một cửa hàng, hai góc nhìn rõ ràng."
              description="Mỗi người có không gian riêng để làm đúng việc của mình, cùng lúc giữ cả đội ngũ đồng bộ."
            />

            <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
              {ROLES_SHOWCASE.map((role, index) => {
                const manager = index === 0;
                return (
                  <article
                    key={role.role}
                    className={`relative min-w-0 overflow-hidden rounded-3xl p-6 sm:p-8 ${
                      manager
                        ? "bg-[#0F172A] text-white"
                        : "border border-slate-200 bg-white text-[#0F172A]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ${role.accent}`}>
                        {role.badge}
                      </span>
                      <span className={`text-[11px] ${manager ? "text-slate-400" : "text-slate-500"}`}>
                        Bảo mật đa tầng
                      </span>
                    </div>
                    <h3 className="mt-5 text-[22px] font-bold tracking-tight sm:text-[26px]">
                      {role.role}
                    </h3>
                    <p className={`mt-2 max-w-[58ch] text-[13px] leading-6 ${manager ? "text-slate-300" : "text-slate-600"}`}>
                      {role.desc}
                    </p>

                    <ul className="mt-6 grid grid-cols-1 gap-x-5 gap-y-3 sm:grid-cols-2">
                      {role.highlights.map((highlight) => (
                        <li key={highlight} className="flex min-w-0 items-start gap-2.5">
                          <Check
                            className={`mt-0.5 h-4 w-4 shrink-0 ${manager ? "text-[#B9DAE9]" : "text-slate-700"}`}
                            aria-hidden="true"
                          />
                          <span className={`text-[12px] leading-5 ${manager ? "text-slate-200" : "text-slate-600"}`}>
                            {highlight}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className={`mt-7 border-t pt-5 ${manager ? "border-white/15" : "border-slate-200"}`}>
                      <Button
                        variant={manager ? "secondary" : "outline"}
                        size="md"
                        onClick={goToLogin}
                        className={`min-h-11 w-full justify-center text-[13px] font-semibold ${
                          manager ? "border-white bg-white text-[#0F172A] hover:bg-slate-100" : ""
                        }`}
                      >
                        Truy cập cổng {manager ? "Quản lý" : "Nhân viên"}
                        <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="px-4 pb-20 sm:px-7 sm:pb-24 lg:px-10 lg:pb-28">
          <div className="relative mx-auto max-w-[1320px] overflow-hidden rounded-[1.75rem] bg-[#0F172A] px-6 py-10 text-white sm:px-10 sm:py-14 lg:px-16">
            <div
              aria-hidden="true"
              className="absolute -right-16 -top-28 h-72 w-72 rounded-full border border-white/10 sm:-right-8"
            >
              <div className="absolute inset-8 rounded-full border border-white/10" />
              <div className="absolute inset-16 rounded-full border border-white/10" />
            </div>
            <div className="relative flex flex-col items-start justify-between gap-7 md:flex-row md:items-center">
              <div className="max-w-[640px]">
                <h2 className="text-[26px] font-bold leading-tight tracking-[-0.035em] sm:text-[36px]">
                  Dành thời gian cho cửa hàng. Để lịch làm việc cho hệ thống.
                </h2>
                <p className="mt-3 max-w-[58ch] text-[13px] leading-6 text-slate-300 sm:text-[15px]">
                  Đăng nhập để quản lý lịch, ca trực, chấm công và bảng lương trong cùng một nơi.
                </p>
              </div>
              <Button
                variant="secondary"
                size="lg"
                onClick={goToLogin}
                className="relative min-h-12 shrink-0 px-6 text-[14px] font-bold text-[#0F172A]"
              >
                Đăng nhập hệ thống
                <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-4 px-4 py-7 text-center sm:px-7 md:flex-row md:text-left lg:px-10">
          <Logo />
          <p className="max-w-xl text-[11px] leading-5 text-slate-500">
            © 2026 Smart Scheduling System. Nền tảng xếp lịch thông minh cho chuỗi bán lẻ & F&B.
          </p>
          <Link
            to="/login"
            className="inline-flex min-h-11 items-center rounded-md px-2 text-[13px] font-semibold text-slate-700 transition-colors hover:text-[#0F172A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F172A]"
          >
            Đăng nhập
          </Link>
        </div>
      </footer>
    </div>
  );
}
