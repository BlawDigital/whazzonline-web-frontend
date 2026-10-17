import logo from "../../assets/images/logo2.png";
export function PaymentDocumentBrand() {
  return (
    <div
      className="mb-6 border-b border-gray-100 pb-4 print:mb-5"
      aria-label="Whazzonline payment document"
    >
      <div className="relative h-12 w-36 overflow-hidden">
        <img
          src={logo}
          alt="Whazzonline"
          className="absolute top-1/2 h-auto w-full -translate-y-1/2"
        />
      </div>
      <p className="mt-1 text-[10px] tracking-wide text-gray-500">
        whazzonline.com
      </p>
    </div>
  );
}
