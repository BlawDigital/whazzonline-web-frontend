interface Props {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
}

export function Toggle({ checked, onChange, label }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-[25.89px] w-[42.19px] shrink-0 items-center rounded-full transition-colors ${
        checked ? 'bg-[#34C759]' : 'bg-[#E7E7E7]'
      }`}
    >
      <span
        className={`absolute top-1/2 h-[22.55px] w-[22.34px] -translate-y-1/2 rounded-full bg-white shadow-[0px_0px_0px_0.83px_rgba(0,0,0,0.04),0px_2.49px_6.65px_rgba(0,0,0,0.15),0px_2.49px_0.83px_rgba(0,0,0,0.06)] transition-[left,right] ${
          checked ? 'right-[1.66px]' : 'left-[1.66px]'
        }`}
      />
    </button>
  );
}