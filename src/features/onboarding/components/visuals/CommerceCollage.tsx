export function CommerceCollage() {
  return (
    <div className="aspect-square w-full max-w-[540px] rounded-[24px] bg-[#F7F7F7] p-4 shadow-card">
      <div className="grid h-full min-h-0 grid-cols-2 gap-2">
        {/* LEFT COLUMN */}
        <div className="grid h-full min-h-0 min-w-0 grid-rows-[minmax(0,0.8fr)_minmax(0,1fr)] gap-2">
          <div className="relative min-h-0 overflow-hidden rounded-[24px]">
            <img
              src="https://res.cloudinary.com/sqnopokt/image/upload/v1790244909/1o_extsmw.png"
              alt="Colourful local market"
              loading="eager"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>

          <div className="relative min-h-0 overflow-hidden rounded-[24px]">
            <img
              src="https://res.cloudinary.com/sqnopokt/image/upload/v1790244909/3o_s1retr.png"
              alt="Fashion clothing on rails"
              loading="eager"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="grid h-full min-h-0 min-w-0 grid-rows-[minmax(0,1fr)_minmax(0,0.8fr)] gap-2">
          <div className="relative min-h-0 overflow-hidden rounded-[24px]">
            <img
            src="https://res.cloudinary.com/sqnopokt/image/upload/v1790244908/2o_spbzs7.png"
              
              alt="Wireless earphones and case"
              loading="eager"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>

          <div className="relative min-h-0 overflow-hidden rounded-[24px]">
            <img
              src="https://res.cloudinary.com/sqnopokt/image/upload/v1790244909/4o_a5oclu.png"
              alt="Fresh food market shelves"
              loading="eager"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}