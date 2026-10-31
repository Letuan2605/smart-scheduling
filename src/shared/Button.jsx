import ButtonBase from "../components/Button";

/**
 * Thành phần Button dùng chung chuẩn Design Tokens Smart Scheduling
 * Nút chính nền #0F172A, chữ trắng, bo 12px (rounded-xl), cao 44px (h-11 khi size="lg" hoặc fullHeight)
 */
export default function Button({
  size = "lg",
  variant = "primary",
  className = "",
  children,
  ...props
}) {
  const customHeight = size === "lg" || size === "xl" ? "h-11 text-[14.5px]" : "";

  return (
    <ButtonBase
      size={size}
      variant={variant}
      className={`rounded-xl transition-all cursor-pointer ${customHeight} ${className}`}
      {...props}
    >
      {children}
    </ButtonBase>
  );
}
