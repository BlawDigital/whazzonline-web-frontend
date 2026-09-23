const images = [
  {
    alt: "Colourful local market",
    src: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=500&q=80",
  },
  {
    alt: "Wireless earphones and case",
    src: "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=500&q=80",
  },
  {
    alt: "Fashion clothing on rails",
    src: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=500&q=80",
  },
  {
    alt: "Fresh food market shelves",
    src: "https://images.unsplash.com/photo-1534723452862-4c874018d66d?auto=format&fit=crop&w=500&q=80",
  },
];

export function CommerceCollage() {
  return (
    <div className="grid aspect-square w-full max-w-[420px] grid-cols-2 gap-2 rounded-[22px] bg-white p-4 shadow-card">
      {images.map((image, index) => (
        <img
          alt={image.alt}
          className={`h-full w-full object-cover ${
            index === 0
              ? "rounded-tl-[15px] rounded-tr-[15px] rounded-bl-[28px]"
              : index === 1
                ? "rounded-tr-[15px] rounded-bl-[28px]"
                : index === 2
                  ? "rounded-tl-[28px] rounded-bl-[15px]"
                  : "rounded-tl-[28px] rounded-br-[15px]"
          }`}
          key={image.src}
          loading="eager"
          src={image.src}
        />
      ))}
    </div>
  );
}
