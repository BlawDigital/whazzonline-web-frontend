// // import { MediaImage } from "../../shared/media/MediaImage";

// // export interface ProductCardProps {
// //   image: string;
// //   imageAlt?: string;
// //   badge?: string;
// //   title: string;
// //   oldPrice?: string;
// //   description: string;
// //   meta?: string;
// // }

// // function HistoryIcon() {
// //   return (
// //     <svg
// //       className="size-6 shrink-0 text-[#FF8D28]"
// //       viewBox="0 0 24 24"
// //       fill="none"
// //       stroke="currentColor"
// //       strokeWidth="2"
// //       strokeLinecap="round"
// //       strokeLinejoin="round"
// //       aria-hidden="true"
// //     >
// //       <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
// //       <path d="M3 3v5h5" />
// //       <path d="M12 7v5l4 2" />
// //     </svg>
// //   );
// // }

// export default function OfferCard({
//   image,
//   imageAlt = "", 
//   badge,
//   title,
//   oldPrice,
//   description,
//   meta,
// }: ProductCardProps) {
//   return (
//     <article className="flex w-91 min-w-41.25 flex-none grow-0 flex-col items-start gap-5 rounded-[10px] bg-white p-6 shadow-[0px_4px_8px_rgba(0,0,0,0.15)]">
//       {/* Image frame */}
//       <div className="relative h-73 w-full flex-none grow-0 rounded-[5px] border-[2.44046px] border-solid border-[#F4F4F4] bg-[#F8F8F8]">
//         <MediaImage
//           src={image}
//           kind="product"
//           alt={imageAlt}
//           className="absolute left-[calc(50%-245px/2+0.5px)] top-[calc(50%-212px/2)] h-53 w-61.25 object-contain"
//         />

//         {badge && (
//           <span className="absolute left-4 top-4 box-border flex items-center justify-center gap-[8.36px] rounded-[25.0769px] bg-[#F47011] px-4 py-2">
//             <span className="text-[10px] font-bold leading-5.5 text-white">
//               {badge}
//             </span>
//           </span>
//         )}
//       </div>

//       {/* Info */}
//       <div className="flex h-19.75 w-full flex-none grow-0 flex-col items-start self-stretch p-0">
//         <div className="flex h-6.25 items-center gap-1 p-0">
//           <h3 className="whitespace-nowrap text-xl font-semibold leading-6 text-[#1C1C1C]">
//             {title}
//           </h3>
//           {oldPrice && (
//             <span className="whitespace-nowrap text-sm font-normal leading-6 text-[rgba(74,85,101,0.6)] line-through">
//               {oldPrice}
//             </span>
//           )}
//         </div>

//         <p className="h-7.5 w-full flex-none grow-0 self-stretch truncate text-xl font-normal leading-7.5 text-[#444444]">
//           {description}
//         </p>

// //         {meta && (
// //           <div className="flex h-6 items-center gap-3 p-0">
// //             <HistoryIcon />
// //             <span className="whitespace-nowrap text-base font-normal leading-6 text-[#444444]">
// //               {meta}
// //             </span>
// //           </div>
// //         )}
// //       </div>
// //     </article>
// //   );
// // }
