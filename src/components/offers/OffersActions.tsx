import PillButton from "./PillButton";
import OutlineButton from "./OutlineButton";

export default function OffersActions() {
  return (
    <div className="mx-auto flex h-[144px] w-[243px] flex-none grow-0 flex-col items-center justify-center gap-5 self-center p-0">
      <PillButton label="View more products" />
      <OutlineButton label="Go back" />
    </div>
  );
}
