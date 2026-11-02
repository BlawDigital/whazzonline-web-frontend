import type { Trustee } from "../trustee.data";

type Props = {
  trustee: Trustee;
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function TrusteeCard({ trustee }: Props) {
  return (
    <article className="flex items-center gap-10">
      {/* Avatar + name/role */}
      <div className="flex items-center justify-center gap-3">
        {trustee.avatar ? (
          <img
            alt={trustee.name}
            className="h-10 w-10 shrink-0 rounded-full bg-[#FFD4B8] object-contain"
            src={trustee.avatar}
          />
        ) : (
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#FFD4B8] font-['Poppins'] text-sm font-medium text-[#1C1C1C]">
            {getInitials(trustee.name)}
          </div>
        )}

        <div className="flex flex-col items-start">
          <p className="font-['Poppins'] text-base font-normal leading-[170%] text-[#1C1C1C]">
            {trustee.name}
          </p>
          <p className="font-['Poppins'] text-xs font-normal leading-6 tracking-[0.0039em] text-[#1C1C1C]">
            {trustee.role}
          </p>
        </div>
      </div>

      {/* Location */}
      <p className="whitespace-nowrap font-['Poppins'] text-sm font-normal leading-[150%] text-[#545454]/80">
        {trustee.location}
      </p>
    </article>
  );
}
