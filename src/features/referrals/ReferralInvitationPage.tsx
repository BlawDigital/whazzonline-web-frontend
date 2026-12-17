import { Link, useParams } from "react-router-dom";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useGetCurrentUserQuery } from "../../api/auth.api";
import type { RootState } from "../../store/store";
import { useResolveReferralQuery } from "../profile/api/profileFinanceApi";
import { CommerceLayout } from "../checkout/components/CommerceLayout";
import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";
import { referralSignupPath, storeInvitation } from "./referralInvitation";
export default function ReferralInvitationPage() {
  const { code = "" } = useParams();
  const { data, isLoading, isError, refetch } = useResolveReferralQuery(code);
  const token = useSelector((state: RootState) => state.auth.accessToken);
  const { data: me } = useGetCurrentUserQuery(undefined, { skip: !token });
  const ownCode = (
    (me?.user ?? me) as { referralCode?: string | null } | undefined
  )?.referralCode;
  // A signed-in member opening their own link cannot refer themselves.
  const isOwnLink =
    !!ownCode && !!data && ownCode.toLowerCase() === data.code.toLowerCase();
  useEffect(() => {
    if (data && !isOwnLink) storeInvitation(data.code);
  }, [data, isOwnLink]);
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
        ) : isOwnLink ? (
          <div>
            <h1 className="text-2xl font-semibold">This is your own link</h1>
            <p className="mt-3 text-sm leading-6 text-gray-500">
              You can’t use your own referral code. Share this link with friends
              to earn rewards.
            </p>
            <Link
              to="/referrals"
              className="mt-6 inline-block rounded-full bg-[#21b163] px-8 py-3 text-sm font-semibold text-white"
            >
              Back to referrals
            </Link>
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
                to={referralSignupPath(data?.code ?? code, "buyer")}
                className="inline-block rounded-full bg-[#21b163] px-8 py-3 text-sm font-semibold text-white"
              >
                Join as a shopper
              </Link>
              <Link
                to={referralSignupPath(data?.code ?? code, "seller")}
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
