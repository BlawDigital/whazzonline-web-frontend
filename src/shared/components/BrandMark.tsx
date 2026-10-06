import logo from "../../assets/images/logo2.png"
type BrandMarkProps = { className?: string };

export function BrandMark({ className = "" }: BrandMarkProps) {
  return (
    <span
      className={`text-[22px] font-semibold tracking-[-0.02em] text-ink ${className}`}
    >
     <img
     src={logo}
     />
    </span>
  );
}
