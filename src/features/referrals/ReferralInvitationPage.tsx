import { Link, useParams } from "react-router-dom";
import { useEffect } from "react";
import { useResolveReferralQuery } from "../profile/api/profileFinanceApi";
import { CommerceLayout } from "../checkout/components/CommerceLayout";
import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";
import { storeInvitation } from "./referralInvitation";
export default function ReferralInvitationPage() {
  const { code = "" } = useParams();
  const { data, isLoading, isError, refetch } = useResolveReferralQuery(code);
  useEffect(() => {
    if (data) storeInvitation(data.code);
  }, [data]);
  return (
    <CommerceLayout>
      <main className="mx-auto grid min-h-[65vh] max-w-xl place-items-center px-5 py-12 text-center">
        {isLoading ? (
          <LoadingSkeleton label="Loading invitation" />
        ) : isError ? (
          <div>
            <h1 className="text-2xl font-semibold">Invitation unavailable</h1>
            <p className="mt-3 text-sm text-gray-500">
              This link is invalid or no longer active.
            </p>
            <button
              onClick={() => refetch()}
              className="mt-5 text-sm text-[#21b163]"
            >
              Try again
            </button>
          </div>
        ) : (
          <div>
            <h1 className="text-2xl font-semibold">
              You’re invited to Whazzonline
            </h1>
            <p className="mt-3 text-sm leading-6 text-gray-500">
              {data?.name} invited you to Whazzonline. Shop with a free account,
              or open a merchant store and get your first subscription month
              free.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/onboarding"
                className="inline-block rounded-full bg-[#21b163] px-8 py-3 text-sm font-semibold text-white"
              >
                Join as a shopper
              </Link>
              <Link
                to="/sell"
                className="inline-block rounded-full border border-[#21b163] px-8 py-3 text-sm font-semibold text-[#21b163]"
              >
                Create a merchant account
              </Link>
            </div>
          </div>
        )}
      </main>
    </CommerceLayout>
  );
}
