import { authApi } from "../../../api/auth.api";
import {
  readStorefrontDetails,
  type StorefrontDetails,
} from "../../merchants/storefrontDetails";

export type MerchantAccountProfile = {
  storeName?: string | null;
  logoUrl?: string | null;
  bannerUrl?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  storefrontDetails?: StorefrontDetails;
};

type StoreProfileChanges = Partial<
  Pick<
    MerchantAccountProfile,
    "storeName" | "address" | "city" | "state" | "storefrontDetails"
  >
>;

export function isMerchantAccount(
  user?: { role?: string | null; registrationType?: string | null } | null,
) {
  return (
    user?.registrationType === "SELLER" ||
    user?.registrationType === "BUSINESS" ||
    user?.role === "VENDOR" ||
    user?.role === "BUSINESS"
  );
}

function mapMerchantProfile(
  profile: MerchantAccountProfile,
): MerchantAccountProfile {
  return {
    storeName: profile.storeName,
    logoUrl: profile.logoUrl,
    bannerUrl: profile.bannerUrl,
    address: profile.address,
    city: profile.city,
    state: profile.state,
    storefrontDetails: readStorefrontDetails(profile.storefrontDetails),
  };
}

const merchantProfileApi = authApi
  .enhanceEndpoints({ addTagTypes: ["MerchantProfile"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getMerchantProfile: builder.query<MerchantAccountProfile | null, string>({
        query: (userId) =>
          "/vendors/" + encodeURIComponent(userId) + "/profile",
        transformResponse: (profile: MerchantAccountProfile | null) =>
          profile ? mapMerchantProfile(profile) : null,
        providesTags: (_profile, _error, userId) => [
          { type: "MerchantProfile", id: userId },
        ],
      }),
      updateMerchantProfile: builder.mutation<
        MerchantAccountProfile,
        { userId: string; changes: StoreProfileChanges }
      >({
        query: ({ userId, changes }) => ({
          url: "/vendors/" + encodeURIComponent(userId) + "/storefront",
          method: "PATCH",
          body: changes,
        }),
        transformResponse: mapMerchantProfile,
        invalidatesTags: (result, _error, { userId }) =>
          result
            ? ["CurrentUser", { type: "MerchantProfile", id: userId }]
            : [],
      }),
    }),
  });

export const {
  useGetMerchantProfileQuery,
  useLazyGetMerchantProfileQuery,
  useUpdateMerchantProfileMutation,
} = merchantProfileApi;
