import { MerchantAbout } from "../../../merchants/MerchantAbout";
import type { StoreProfile } from "../../types/seller";
export function StoreAbout({
  profile,
  token,
  onSaved,
}: {
  profile: StoreProfile;
  token: string;
  onSaved: () => void;
}) {
  return (
    <MerchantAbout
      profile={profile}
      userId={profile.userId}
      token={token}
      onSaved={onSaved}
    />
  );
}
