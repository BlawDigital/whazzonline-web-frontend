const sellers = [
  "https://res.cloudinary.com/sqnopokt/image/upload/v1790245062/1o_d5q7bn.png",
  "https://res.cloudinary.com/sqnopokt/image/upload/v1790245062/2o_rfk92x.png",
  "https://res.cloudinary.com/sqnopokt/image/upload/v1790245061/3o_isjgo9.png",
];

export function VerifiedSellerVisual() {
  return (
    <div className="relative mx-auto h-[480px] w-full max-w-[340px] overflow-hidden rounded-[36px] bg-surface-subtle px-8 py-7">
      <div className="flex w-full flex-col gap-3">
        {sellers.map((image, index) => (
          <div
            key={image}
            className="w-full overflow-hidden rounded-[14px] bg-white shadow-soft"
          >
            <img
              src={image}
              alt={`Verified seller ${index + 1}`}
              className="block h-auto w-full object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
