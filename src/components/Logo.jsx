import logoUrl from "../assets/logo.png";

// Logo chuẩn 2026: ô vuông cố định 40x40px nền #CBE3F0 bo góc rounded-xl,
// chữ "Smart Scheduling" navy #0F172A, badge vai trò căn thẳng hàng.
export default function Logo({ compact = false, role = "" }) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#CBE3F0] p-1.5 shadow-2xs">
        <img src={logoUrl} alt="Smart Scheduling" className="h-full w-full object-contain" />
      </div>
      {!compact && (
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2">
            <span className="truncate text-[16px] font-bold tracking-tight text-[#0F172A]">
              Smart Scheduling
            </span>
            {role && (
              <span className="rounded-md bg-[#D9E8F5] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#0F172A] shrink-0">
                {role}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
