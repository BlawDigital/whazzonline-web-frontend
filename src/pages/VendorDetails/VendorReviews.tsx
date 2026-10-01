import {
    Check,
    Search,
    Star,
    ThumbsDown,
    ThumbsUp,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";

import image from "../../../src/assets/images/image-outline.png";

interface Review {
    id: number;
    name: string;
    date: string;
    rating: number;
    review: string;
    helpful: number;
}

const reviews: Review[] = [
    {
        id: 1,
        name: "Ada Chinwo",
        date: "2 days ago",
        rating: 5,
        review:
            "Great quality clothes, fits perfectly! I was a bit skeptical about the sizing but the size guide was spot on. The fabric feels premium and it's perfect for the Lagos weather. Delivery was also surprisingly fast. Definitely coming back for more!",
        helpful: 24,
    },
    {
        id: 2,
        name: "John Hugo",
        date: "1 week ago",
        rating: 4,
        review:
            "The streetwear designs are really unique. Only giving 4 stars because the delivery took a day longer than expected, but the items themselves are top-notch. The hoodie is thick and the print doesn't fade after washing.",
        helpful: 8,
    },
    {
        id: 3,
        name: "John Hugo",
        date: "3 weeks ago",
        rating: 5,
        review:
            "Absolutely love the cargo pants! They've become my daily go-to. Oden Store never misses with the style.",
        helpful: 2,
    },
    {
        id: 4,
        name: "John Hugo",
        date: "3 weeks ago",
        rating: 5,
        review:
            "Absolutely love the cargo pants! They've become my daily go-to. Oden Store never misses with the style.",
        helpful: 2,
    },
];

const ratingBreakdown = [
    { stars: 5, count: 50 },
    { stars: 4, count: 30 },
    { stars: 3, count: 15 },
    { stars: 2, count: 10 },
    { stars: 1, count: 0 },
];

const totalReviews = 105;
const overallRating = 4.8;

function RatingStars({
    rating,
    size = 16,
    interactive = false,
    onSelect,
}: {
    rating: number;
    size?: number;
    interactive?: boolean;
    onSelect?: (rating: number) => void;
}) {
    return (
        <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    type={interactive ? "button" : undefined}
                    disabled={!interactive}
                    onClick={() => onSelect?.(star)}
                    className={
                        interactive
                            ? "transition-transform hover:scale-110"
                            : "cursor-default"
                    }
                    aria-label={
                        interactive ? `Rate ${star} star${star > 1 ? "s" : ""}` : undefined
                    }
                >
                    <Star
                        size={size}
                        strokeWidth={1.8}
                        className={
                            star <= rating
                                ? "fill-[#F5B301] text-[#F5B301]"
                                : "text-gray-300"
                        }
                    />
                </button>
            ))}
        </div>
    );
}

function ReviewSuccessModal({
    open,
    onClose,
}: {
    open: boolean;
    onClose: () => void;
}) {
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 grid place-items-center bg-black/40 px-5"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="review-success-title"
                onClick={(e) => e.stopPropagation()}
                className="flex w-full max-w-[420px] flex-col items-center gap-5 rounded-[20px] bg-white px-8 py-10 text-center shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
            >
                <span className="grid h-16 w-16 place-items-center rounded-full bg-[#27AE600D]">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-[#27AE60]">
                        <Check className="h-6 w-6 text-white" strokeWidth={3} />
                    </span>
                </span>

                <div className="flex flex-col gap-2">
                    <h2
                        id="review-success-title"
                        className="font-['Poppins'] text-xl font-medium text-[#1C1C1C]"
                    >
                        Review submitted
                    </h2>
                    <p className="font-['Poppins'] text-sm font-normal leading-[150%] text-[#545454]/80">
                        Thank you for sharing your feedback. Your review helps
                        other buyers shop with confidence.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    className="w-full rounded-[40px] bg-[#27AE60] px-10 py-4 font-['Poppins'] text-base font-medium leading-[22px] text-white transition hover:opacity-90"
                >
                    Done
                </button>
            </div>
        </div>
    );
}

export default function VendorReviews() {
    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("Most Recent");
    const [showAll, setShowAll] = useState(false);

    const [showSuccess, setShowSuccess] = useState(false);
    const [selectedRating, setSelectedRating] = useState(0);
    const [fullName, setFullName] = useState("Okechukwu David");
    const [email, setEmail] = useState("Okechukudavid22@gmail.com");
    const [reviewText, setReviewText] = useState("");
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const filteredReviews = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();

        let result = reviews.filter((review) => {
            if (!normalizedSearch) {
                return true;
            }

            return (
                review.name.toLowerCase().includes(normalizedSearch) ||
                review.review.toLowerCase().includes(normalizedSearch)
            );
        });

        if (sort === "Highest Rated") {
            result = [...result].sort((a, b) => b.rating - a.rating);
        }

        if (sort === "Lowest Rated") {
            result = [...result].sort((a, b) => a.rating - b.rating);
        }

        return result;
    }, [search, sort]);

    const visibleReviews = showAll
        ? filteredReviews
        : filteredReviews.slice(0, 4);

    const handleFiles = (files: FileList | null) => {
        if (!files) {
            return;
        }

        setSelectedFiles(Array.from(files));
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        // Connect this to the review API when the backend review endpoint
        // is ready.
        console.log({
            fullName,
            email,
            rating: selectedRating,
            review: reviewText,
            files: selectedFiles,
        });

        // Clear the form so it's ready for the next review
        setSelectedRating(0);
        setReviewText("");
        setSelectedFiles([]);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }

        setShowSuccess(true);
    };

    return (
        <section className="mt-8">
            <ReviewSuccessModal
                open={showSuccess}
                onClose={() => setShowSuccess(false)}
            />

            {/* Overall Rating */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
                <div className="grid gap-8 lg:grid-cols-[220px_1fr]">

                    {/* Overall Rating */}
                    <div className="flex flex-col items-center justify-center rounded-2xl bg-[#F4F4F4] p-6 text-center lg:border-r lg:border-gray-200">
                        <h2 className="text-base font-semibold text-gray-950">
                            Overall Rating
                        </h2>

                        <div className="mt-4 flex flex-col items-center">
                            <p className="text-5xl font-semibold tracking-tight text-gray-950">
                                {overallRating}
                            </p>

                            <div className="mt-3">
                                <RatingStars rating={5} size={18} />
                            </div>

                            <p className="mt-2 text-xs text-gray-500">
                                Based on {totalReviews} reviews
                            </p>
                        </div>
                    </div>

                    {/* Rating Breakdown */}
                    <div className="flex flex-col justify-center gap-3">
                        {ratingBreakdown.map((item) => {
                            const percentage =
                                totalReviews > 0
                                    ? (item.count / totalReviews) * 100
                                    : 0;

                            return (
                                <div
                                    key={item.stars}
                                    className="flex items-center gap-3"
                                >
                                    <div className="flex w-16 shrink-0 items-center gap-1 text-sm text-gray-600">
                                        <span>{item.stars}</span>
                                        <span>
                                            {item.stars === 1 ? "Star" : "Stars"}
                                        </span>
                                    </div>

                                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
                                        <div
                                            className="h-full rounded-full bg-[#27AE60]"
                                            style={{
                                                width: `${percentage}%`,
                                            }}
                                        />
                                    </div>

                                    <span className="w-8 text-right text-sm text-gray-500">
                                        {item.count}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Reviews heading / controls */}
            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-xl font-semibold text-gray-950">
                        Customer Reviews
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        See what customers are saying about this vendor.
                    </p>
                </div>

                <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                    <label className="relative block sm:w-64">
                        <span className="sr-only">Search reviews</span>

                        <Search
                            size={17}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search reviews..."
                            className="h-11 w-full rounded-full border border-gray-200 bg-white pl-11 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#27AE60] focus:ring-2 focus:ring-green-100"
                        />
                    </label>

                    <select
                        value={sort}
                        onChange={(event) => setSort(event.target.value)}
                        className="h-11 rounded-full border border-gray-200 bg-white px-4 text-sm text-gray-700 outline-none focus:border-[#27AE60] focus:ring-2 focus:ring-green-100"
                    >
                        <option>Most Recent</option>
                        <option>Highest Rated</option>
                        <option>Lowest Rated</option>
                    </select>
                </div>
            </div>

            {/* Review list */}
            <div className="mt-6 space-y-4">
                {visibleReviews.length > 0 ? (
                    visibleReviews.map((review) => (
                        <article
                            key={review.id}
                            className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="min-w-0">
                                    <h3 className="font-semibold text-gray-950">
                                        {review.name}
                                    </h3>

                                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                                        <RatingStars
                                            rating={review.rating}
                                            size={15}
                                        />

                                        <span className="text-xs text-gray-400">
                                            {review.date}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <p className="mt-4 text-sm leading-7 text-gray-600">
                                {review.review}
                            </p>

                            <div className="mt-5 flex flex-wrap items-center gap-3">
                                <button
                                    type="button"
                                    className="flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-50"
                                >
                                    <ThumbsUp size={14} />
                                    Helpful ({review.helpful})
                                </button>

                                <button
                                    type="button"
                                    className="flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-50"
                                >
                                    <ThumbsDown size={14} />
                                    Not helpful
                                </button>
                            </div>
                        </article>
                    ))
                ) : (
                    <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center text-sm text-gray-500">
                        No reviews match your search.
                    </div>
                )}
            </div>

            {/* View more */}
            {filteredReviews.length > 4 && (
                <div className="mt-6 flex justify-center">
                    <button
                        type="button"
                        onClick={() => setShowAll((value) => !value)}
                        className="rounded-full border border-gray-200 px-6 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                    >
                        {showAll ? "Show fewer reviews" : "View more reviews"}
                    </button>
                </div>
            )}

            {/* Add review */}
            <div className="mt-12 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
                <h2 className="text-xl font-semibold text-gray-950">
                    Add your review
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                    Your Email address will not be published. Required fields are marked *
                </p>

                <form onSubmit={handleSubmit} className="mt-7 space-y-6">
                    {/* Name + Email */}
                    <div className="grid gap-5 md:grid-cols-2">
                        <label className="block">
                            <span className="text-sm font-medium text-gray-800">
                                Full Name*
                            </span>

                            <input
                                required
                                type="text"
                                value={fullName}
                                onChange={(event) =>
                                    setFullName(event.target.value)
                                }
                                className="mt-2 h-11 w-full rounded-xl border border-gray-200  px-4 text-sm text-gray-900 outline-none transition focus:border-[#27AE60] focus:bg-white focus:ring-2 focus:ring-green-100"
                            />
                        </label>

                        <label className="block">
                            <span className="text-sm font-medium text-gray-800">
                                Email*
                            </span>

                            <input
                                required
                                type="email"
                                value={email}
                                onChange={(event) =>
                                    setEmail(event.target.value)
                                }
                                className="mt-2 h-11 w-full rounded-xl border border-gray-200  px-4 text-sm text-gray-900 outline-none transition focus:border-[#27AE60] focus:bg-white focus:ring-2 focus:ring-green-100"
                            />
                        </label>
                    </div>

                    {/* Rating */}
                    <div>
                        <span className="text-sm font-medium text-gray-800">
                            Your Rating*
                        </span>

                        <div className="mt-2">
                            <RatingStars
                                rating={selectedRating}
                                size={24}
                                interactive
                                onSelect={setSelectedRating}
                            />
                        </div>
                    </div>

                    {/* Review */}
                    <label className="block">
                        <span className="text-sm font-medium text-gray-800">
                            Add Detailed Review*
                        </span>

                        <textarea
                            required
                            rows={6}
                            value={reviewText}
                            onChange={(event) =>
                                setReviewText(event.target.value)
                            }
                            className="mt-2 w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm leading-6 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#27AE60] focus:bg-white focus:ring-2 focus:ring-green-100"
                        />
                    </label>

                    {/* Upload */}
                    <div>
                        <span className="text-sm font-medium text-gray-800">
                            Photo/Video{" "}
                            <span className="font-normal text-gray-400">
                                (Optional)
                            </span>
                        </span>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*,video/*"
                            multiple
                            className="hidden"
                            onChange={(event) =>
                                handleFiles(event.target.files)
                            }
                        />

                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="mt-2 flex min-h-32 w-full flex-col items-center justify-center rounded-xl border-2 border-gray-200 px-5 text-center transition hover:border-[#27AE60] hover:bg-green-50/30"
                        >
                            <div className="flex items-center gap-2 text-gray-400">
                                <img src={image} alt="" />
                            </div>

                            <p className="mt-2 text-sm text-gray-500">
                                Drag a photo/video
                            </p>

                            <span className="mt-1 text-sm font-medium text-[#27AE60]">
                                Browse
                            </span>
                        </button>

                        {selectedFiles.length > 0 && (
                            <p className="mt-2 text-xs text-gray-500">
                                {selectedFiles.length} file
                                {selectedFiles.length > 1 ? "s" : ""} selected
                            </p>
                        )}
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={!selectedRating}
                        className="h-12 w-full rounded-full bg-[#27AE60] px-6 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400 sm:w-auto sm:min-w-36"
                    >
                        Submit
                    </button>
                </form>
            </div>

            {/* Back to top */}
            <div className="mt-10 flex justify-center">
                <button
                    type="button"
                    onClick={() =>
                        window.scrollTo({
                            top: 0,
                            behavior: "smooth",
                        })
                    }
                    className="rounded-full border border-gray-200 px-6 py-2.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
                >
                    Back to Top
                </button>
            </div>
        </section>
    );
}