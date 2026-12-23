import { useRef, useState } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import {
  Ban,
  Camera,
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  EyeOff,
  HelpCircle,
  LockKeyhole,
  LogOut,
  Settings,
  UserRound,
  MapPin,
  Wallet,
  Gift,
  ShieldHalf,
  X,
  Mail,
  Phone,
} from "lucide-react";
import { useDispatch } from "react-redux";
import {
  Link,
  useNavigate,
  useLocation,
  useSearchParams,
} from "react-router-dom";
import { WalletPinForm } from "../../features/checkout/components/WalletPinForm";
import AppHeader from "../../components/layout/AppHeader";
import AppFooter from "../../features/onboarding/components/layout/AppFooter";
import {
  authApi,
  useGetCurrentUserQuery,
  useUpdateProfileMutation,
  useUpdateUserDetailsMutation,
  useUploadAvatarMutation,
  useRequestEmailChangeMutation,
  useConfirmEmailChangeMutation,
  useRequestPhoneChangeMutation,
  useConfirmPhoneChangeMutation,
} from "../../api/auth.api";
import { logout } from "../../store/authSlice";
import { MediaImage } from "../../shared/media/MediaImage";
import { profileFinanceApi } from "../../features/profile/api/profileFinanceApi";
import { WalletSection } from "../../features/profile/components/WalletSection";
import { ReferralsSection } from "../../features/profile/components/ReferralsSection";
import { SignOutDialog } from "../../features/profile/components/SignOutDialog";
import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";
import { useAppSelector } from "../../app/hooks";
import {
  isMerchantAccount,
  type MerchantAccountProfile,
  useGetMerchantProfileQuery,
} from "../../features/profile/api/merchantProfileApi";
import { EditMerchantProfileDialog } from "../../features/profile/components/EditMerchantProfileDialog";
import { StoreImagesEditor } from "../../features/seller/components/store/StoreImagesEditor";
import type { UpdateProfileRequest } from "../../types/auth/auth";
import { VendorWalletSection } from "../../features/seller/components/wallet/VendorWalletSection";
type ProfileUser = {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phone?: string | null;
  dateOfBirth?: string | null;
  state?: string | null;
  city?: string | null;
  address?: string | null;
  avatarUrl?: string | null;
  registrationType?: string | null;
  role?: string | null;
};
type Section =
  | "profile"
  | "address"
  | "wallet"
  | "wallet-pin"
  | "referrals"
  | "about"
  | "faqs"
  | "settings";
const groups: {
  title: string;
  links: {
    key: Section;
    label: string;
  }[];
}[] = [
    {
      title: "Personal",
      links: [
        { key: "profile", label: "Profile" },
        { key: "address", label: "Address" },
        { key: "wallet", label: "Wallet" },
        { key: "referrals", label: "Referrals" },
      ],
    },
    {
      title: "Support",
      links: [
        { key: "about", label: "About Whazzonline" },
        { key: "faqs", label: "FAQs" },
      ],
    },
  ];
const display = (value?: string | null) => value?.trim() || "Not provided";
function Info({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <dt className="text-xs text-gray-400">{label}</dt>
      <dd className="mt-1 wrap-break-word text-sm font-medium text-gray-800">
        {display(value)}
      </dd>
    </div>
  );
}
function ProfileMain({
  user,
  store,
  onEdit,
  onAvatar,
  onEditSignIn,
}: {
  user: ProfileUser;
  store?: MerchantAccountProfile;
  onEdit: () => void;
  onAvatar: () => void;
  onEditSignIn?: () => void;
}) {
  const navigate = useNavigate();
  const name = store
    ? store.storeName?.trim() || "Your store"
    : [user.firstName, user.lastName].filter(Boolean).join(" ") || "Whazzonline member";
  const date = user.dateOfBirth ? new Date(user.dateOfBirth) : null;
  const dateText =
    date && !Number.isNaN(date.getTime())
      ? date.toLocaleDateString("en-GB")
      : null;
  return (
    <>
      <div className="rounded-[22px] border border-[#e3eee8] bg-linear-to-br from-[#eef8f3] to-white p-5 sm:p-8">
        <div className="flex items-center gap-4 sm:gap-8">
          <div className="relative shrink-0">
            <MediaImage
              src={store ? store.logoUrl : user.avatarUrl}
              kind={store ? "vendor" : "avatar"}
              alt={store ? name + " logo" : name}
              className="h-20 w-20 rounded-full object-cover sm:h-28 sm:w-28"
            />

            <button
              type="button"
              aria-label={store ? "Change store logo" : "Upload profile photo"}
              onClick={onAvatar}
              className="absolute -bottom-1 -right-1 rounded-full border-4 border-white bg-[#f4f4f4] p-2 text-gray-600 hover:bg-gray-200"
            >
              <Camera size={16} />
            </button>
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="wrap-break-word text-lg font-semibold leading-snug text-gray-900 sm:text-3xl">
              {name}
            </h1>

            <p className="mt-2 truncate text-xs text-gray-500 sm:text-sm">
              Member ID:{" "}
              <span className="font-semibold">
                {user.id.slice(0, 12).toUpperCase()}
              </span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onEdit}
          className="mt-5 w-full rounded-full bg-[#085e55] px-6 py-3 text-sm font-medium text-white hover:bg-[#064c45] sm:mt-6 sm:w-auto"
        >
          {store ? "Edit store profile" : "Edit Profile"}
        </button>
      </div>
      <div className="mt-7 grid gap-7 lg:grid-cols-2 xl:gap-12">
        <section className="min-w-0 rounded-[20px] border border-gray-200 p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold sm:text-lg">
              {store ? "Store information" : "Personal Information"}
            </h2>
            <button
              type="button"
              onClick={onEdit}
              className="text-sm font-semibold text-[#27ae60] hover:underline"
            >
              Manage
            </button>
          </div>
          <dl className="mt-7 space-y-5">
            <Info label={store ? "Store name" : "Full Name"} value={store ? store.storeName : name} />
            <Info label={store ? "Store email" : "Email Address"} value={store ? store.storefrontDetails?.email : user.email} />
            <Info label={store ? "Store phone" : "Phone Number"} value={store ? store.storefrontDetails?.phone : user.phone} />
            {!store && <Info label="Date of Birth" value={dateText} />}
            <div className="grid grid-cols-2 gap-4">
              <Info label="State" value={store ? store.state : user.state} />
              <Info label="City" value={store ? store.city : user.city} />
            </div>
            <Info label={store ? "Store address" : "Address"} value={store ? store.address : user.address} />
          </dl>
        </section>
        <section className="h-fit rounded-[20px] border border-gray-200 p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Security</h2>
            <span className="text-sm font-semibold text-[#27ae60]">
              Account
            </span>
          </div>
          <div className="mt-6 space-y-3">
            {onEditSignIn && (
              <button type="button" onClick={onEditSignIn} className="flex w-full items-center gap-4 rounded-2xl bg-[#fafafa] p-4 text-left hover:bg-gray-100">
                <Mail size={20} />
                <span className="flex-1">
                  <strong className="block text-sm font-medium">Sign-in details</strong>
                  <small className="text-xs text-gray-500">Manage your sign-in email and phone</small>
                </span>
                <ChevronRight size={16} />
              </button>
            )}
            <Link
              to="/profile/wallet-pin"
              className="flex w-full items-center gap-4 rounded-2xl bg-[#fafafa] p-4 text-left hover:bg-gray-100"
            >
              <LockKeyhole size={20} />
              <span className="flex-1">
                <strong className="block text-sm font-medium">
                  Wallet PIN
                </strong>
                <small className="text-xs text-gray-400">
                  Set up, change or recover your payment PIN
                </small>
              </span>
              <ChevronRight size={16} />
            </Link>
            <button
              type="button"
              onClick={() => navigate("/auth/reset-password")}
              className="flex w-full items-center gap-4 rounded-2xl bg-[#fafafa] p-4 text-left hover:bg-gray-100"
            >
              <LockKeyhole
                fill="#FFFFFF"
                color="#575757"
                size={20}
                className="text-gray-500"
              />
              <span className="flex-1">
                <strong className="block text-sm font-medium">
                  Change Password
                </strong>
                <small className="text-xs text-gray-400">
                  Reset your password by email or phone
                </small>
              </span>
              <ChevronRight size={16} />
            </button>
            <div className="flex items-center gap-4 rounded-2xl bg-[#fafafa] p-4 text-gray-400">
              <ShieldHalf color="#575757" size={20} />
              <span className="flex-1">
                <strong className="block text-sm font-medium text-gray-700">
                  Two-Factor Authentication
                </strong>
                <small className="text-xs">
                  Not available for this account yet
                </small>
              </span>
            </div>
            <div className="flex items-center gap-4 rounded-2xl bg-[#fafafa] p-4 text-gray-400">
              <EyeOff color="#575757" size={20} />
              <span className="flex-1">
                <strong className="block text-sm font-medium text-gray-700">
                  Privacy Settings
                </strong>
                <small className="text-xs">
                  Additional controls coming soon
                </small>
              </span>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
export default function ProfilePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const dispatch = useDispatch();
  const token = useAppSelector((state) => state.auth.accessToken);
  const { data, isLoading, isError, refetch } = useGetCurrentUserQuery();
  const [updateProfile, { isLoading: saving }] = useUpdateProfileMutation();
  const [updateUserDetails, { isLoading: savingAddress }] = useUpdateUserDetailsMutation();
  const [uploadAvatar, { isLoading: uploading }] = useUploadAvatarMutation();
  const [requestEmailChange, { isLoading: requestingEmail }] = useRequestEmailChangeMutation();
  const [confirmEmailChange, { isLoading: confirmingEmail }] = useConfirmEmailChangeMutation();
  const [requestPhoneChange, { isLoading: requestingPhone }] = useRequestPhoneChangeMutation();
  const [confirmPhoneChange, { isLoading: confirmingPhone }] = useConfirmPhoneChangeMutation();
  const requestedSection = params.get("section");
  const section: Section = location.pathname.startsWith("/referrals")
    ? "referrals"
    : location.pathname === "/profile/wallet-pin"
      ? "wallet-pin"
      : [
        "profile",
        "address",
        "wallet",
        "about",
        "faqs",
        "settings",
        "referrals",
      ].includes(requestedSection ?? "")
        ? (requestedSection as Section)
        : "profile";
  const setSection = (value: Section) =>
    navigate(
      value === "referrals" ? "/referrals" : `/profile?section=${value}`,
    );
  const [editing, setEditing] = useState(false);
  const [editingStore, setEditingStore] = useState(false);
  const [editingStorePhotos, setEditingStorePhotos] = useState(false);
  const [form, setForm] = useState<UpdateProfileRequest>({});
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [emailCode, setEmailCode] = useState("");
  const [phoneCode, setPhoneCode] = useState("");
  const [emailCodeSent, setEmailCodeSent] = useState(false);
  const [phoneCodeSent, setPhoneCodeSent] = useState(false);
  const [notice, setNotice] = useState("");
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [mobileNavigation, setMobileNavigation] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const user = (data?.user ?? data) as ProfileUser | undefined;
  const merchant = isMerchantAccount(user);
  const {
    currentData: storeProfile,
    isFetching: storeLoading,
    refetch: refetchStore,
  } = useGetMerchantProfileQuery(merchant && user && token ? user.id : skipToken);
  const openStoreEditor = () => {
    setNotice("");
    setEditingStore(true);
  };
  const signOut = () => {
    dispatch(logout());
    dispatch(authApi.util.resetApiState());
    dispatch(profileFinanceApi.util.resetApiState());
    navigate("/auth/login");
  };
  const beginEdit = () => {
    if (!user) return;
    setForm({
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      dateOfBirth: user.dateOfBirth?.slice(0, 10) || "",
      state: user.state || "",
      city: user.city || "",
    });
    setContactEmail(user.email || "");
    setContactPhone(user.phone || "");
    setStreetAddress(user.address || "");
    setEmailCode("");
    setPhoneCode("");
    setEmailCodeSent(false);
    setPhoneCodeSent(false);
    setNotice("");
    setEditing(true);
  };
  const sendEmailChangeCode = async () => {
    if (!user) return;
    try {
      await requestEmailChange({ userId: user.id, email: contactEmail.trim() }).unwrap();
      setEmailCodeSent(true);
      setNotice("We sent a verification code to your new email address.");
    } catch {
      setNotice("We couldn't send an email verification code. Check the address and try again.");
    }
  };
  const verifyEmailChange = async () => {
    if (!user) return;
    try {
      await confirmEmailChange({ userId: user.id, email: contactEmail.trim(), code: emailCode.trim() }).unwrap();
      await refetch();
      setEmailCodeSent(false);
      setEmailCode("");
      setNotice("Email address updated.");
    } catch {
      setNotice("We couldn't verify that email code. Check it and try again.");
    }
  };
  const sendPhoneChangeCode = async () => {
    if (!user) return;
    try {
      await requestPhoneChange({ userId: user.id, phone: contactPhone.trim() }).unwrap();
      setPhoneCodeSent(true);
      setNotice("We sent a verification code to your new phone number.");
    } catch {
      setNotice("We couldn't send a phone verification code. Check the number and try again.");
    }
  };
  const verifyPhoneChange = async () => {
    if (!user) return;
    try {
      await confirmPhoneChange({ userId: user.id, phone: contactPhone.trim(), code: phoneCode.trim() }).unwrap();
      await refetch();
      setPhoneCodeSent(false);
      setPhoneCode("");
      setNotice("Phone number updated.");
    } catch {
      setNotice("We couldn't verify that phone code. Check it and try again.");
    }
  };
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await updateProfile(form).unwrap();
      if (user && streetAddress.trim() !== (user.address || "").trim()) {
        await updateUserDetails({ userId: user.id, address: streetAddress.trim() }).unwrap();
      }
      await refetch();
      setEditing(false);
      setNotice("Your profile has been updated.");
    } catch {
      setNotice(
        "We couldn't save your changes. Please check your connection and try again.",
      );
    }
  };
  const changeAvatar = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      setNotice("Choose an image smaller than 5 MB.");
      return;
    }
    try {
      await uploadAvatar({ userId: user.id, avatar: file }).unwrap();
      await refetch();
      setNotice("Profile photo updated.");
    } catch {
      setNotice("We couldn't upload that photo. Please try again.");
    }
    event.target.value = "";
  };
  return (
    <div className="min-h-screen bg-white font-[Poppins] text-[#242424]">
      <AppHeader />
      <main className="mx-auto grid w-full max-w-[1600px] min-w-0 gap-5 px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-5 sm:gap-8 sm:px-8 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-12 lg:px-10">
        <div className="min-w-0 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm lg:hidden">
          <div className="flex items-center gap-3 px-1">
            <p className="flex-1 text-sm font-semibold text-[#085e55]">
              Your account
            </p>
            <button
              type="button"
              onClick={() => setMobileNavigation(!mobileNavigation)}
              aria-expanded={mobileNavigation}
              aria-controls="mobile-account-navigation"
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-gray-50 px-3 text-xs"
            >
              {mobileNavigation ? "Close menu" : "All settings"}
              <ChevronDown size={15} />
            </button>
            <button
              type="button"
              aria-label="Sign out"
              onClick={() => setConfirmSignOut(true)}
              className="grid h-10 w-10 place-items-center rounded-full text-red-600 hover:bg-red-50"
            >
              <LogOut size={17} />
            </button>
          </div>
          <nav
            aria-label="Account shortcuts"
            className="mt-3 grid grid-cols-4 gap-1"
          >
            {(
              [
                { key: "profile", label: "Profile", Icon: UserRound },
                { key: "address", label: "Address", Icon: MapPin },
                { key: "wallet", label: "Wallet", Icon: Wallet },
                { key: "referrals", label: "Referrals", Icon: Gift },
              ] as const
            ).map(({ key, label, Icon }) => (
              <button
                type="button"
                key={key}
                onClick={() => {
                  setSection(key);
                  setMobileNavigation(false);
                }}
                aria-current={
                  (section === "wallet-pin" ? "wallet" : section) === key
                    ? "page"
                    : undefined
                }
                className={`flex min-h-16 min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl text-[11px] ${(section === "wallet-pin" ? "wallet" : section) === key ? "bg-[#eef8f3] font-semibold text-[#168a4c]" : "text-gray-500"}`}
              >
                <Icon size={19} />
                {merchant && key === "profile" ? "Store profile" : merchant && key === "address" ? "Store address" : label}
              </button>
            ))}
          </nav>
          {mobileNavigation && (
            <nav
              id="mobile-account-navigation"
              aria-label="All account settings"
              className="mt-3 grid gap-1 border-t border-gray-100 pt-2"
            >
              {[
                { key: "about" as const, label: "About Whazzonline" },
                { key: "faqs" as const, label: "FAQs" },
                { key: "settings" as const, label: "Settings" },
              ].map((link) => (
                <button
                  type="button"
                  key={link.key}
                  onClick={() => {
                    setSection(link.key);
                    setMobileNavigation(false);
                  }}
                  className="flex min-h-11 items-center justify-between rounded-lg px-3 text-left text-sm hover:bg-gray-50"
                >
                  {link.label}
                  <ChevronRight size={16} />
                </button>
              ))}
              {user &&
                ["SELLER", "BUSINESS"].includes(
                  user.registrationType || "",
                ) && (
                  <Link
                    className="rounded-lg px-3 py-3 text-sm"
                    to="/subscription"
                  >
                    Subscription & billing
                  </Link>
                )}
            </nav>
          )}
        </div>
        <aside
          aria-label="Profile navigation"
          className="hidden lg:block lg:space-y-8"
        >
          {groups.map((group) => (
            <div key={group.title} className="shrink-0 lg:shrink">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
                {merchant && group.title === "Personal" ? "My store" : group.title}
              </p>
              <div className="flex gap-1 lg:block">
                {group.links.map((link) => (
                  <button
                    key={link.key}
                    type="button"
                    onClick={() =>
                      link.key === "referrals"
                        ? navigate("/referrals")
                        : setSection(link.key)
                    }
                    className={`flex w-full items-center gap-3 whitespace-nowrap rounded-xl px-3 py-3 text-left text-sm ${section === link.key ? "bg-[#f5f5f5] font-semibold text-gray-900" : "text-gray-500 hover:bg-gray-50"}`}
                  >
                    <ChevronDown size={13} />
                    {merchant && link.key === "profile" ? "Store profile" : merchant && link.key === "address" ? "Store address" : link.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <div className="shrink-0 lg:shrink">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
              Account
            </p>
            <div className="flex gap-1 lg:block">
              {user &&
                (user.registrationType === "SELLER" ||
                  user.registrationType === "BUSINESS") && (
                  <Link
                    to="/subscription"
                    className="flex items-center gap-3 whitespace-nowrap px-3 py-3 text-sm text-gray-500 hover:text-gray-900"
                  >
                    Subscription & billing
                  </Link>
                )}
              <button
                type="button"
                onClick={() => setSection("settings")}
                className="flex items-center gap-3 whitespace-nowrap px-3 py-3 text-sm text-gray-500 hover:text-gray-900"
              >
                <Settings size={18} />
                Settings
              </button>
              <div
                className="flex items-center gap-3 whitespace-nowrap px-3 py-3 text-sm text-gray-500"
                title="Account deactivation is not available on the web yet"
              >
                <Ban size={18} />
                Deactivate Account
              </div>
              <button
                type="button"
                onClick={() => setConfirmSignOut(true)}
                className="flex items-center gap-3 whitespace-nowrap px-3 py-3 text-sm text-red-500 hover:text-red-700"
              >
                <LogOut size={18} />
                Sign Out
              </button>
            </div>
          </div>
        </aside>
        <div className="min-w-0">
          {notice && (
            <p
              role="status"
              className="mb-5 rounded-xl bg-green-50 p-3 text-sm text-green-700"
            >
              {notice}
            </p>
          )}
          {isLoading ? (
            <LoadingSkeleton variant="profile" label="Loading your profile" />
          ) : isError || !user ? (
            <div role="alert" className="rounded-xl border border-gray-200 p-6">
              <p>We couldn't load your profile. Please try again.</p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-3 text-green-600"
              >
                Retry
              </button>
            </div>
          ) : section === "wallet-pin" ? (
            <section className="w-full min-w-0 max-w-2xl">
              <button
                type="button"
                className="mb-5 inline-flex min-h-11 items-center gap-2 rounded-full text-sm font-medium text-[#085e55] hover:underline"
                onClick={() => navigate("/profile?section=wallet")}
              >
                <ChevronLeft size={18} />
                Back to wallet
              </button>
              <h1 className="text-2xl font-semibold tracking-tight text-[#163a31] sm:text-[28px]">
                Wallet PIN settings
              </h1>
              <p className="mb-6 mt-2 text-sm leading-6 text-gray-500">
                Manage the PIN you use for wallet payments.
              </p>
              <WalletPinForm
                userId={user.id}
                onDone={() => {
                  const destination = params.get("returnTo");
                  navigate(
                    destination?.startsWith("/checkout/wallet/") &&
                      !destination.startsWith("//")
                      ? destination
                      : "/profile?section=wallet",
                  );
                }}
              />
            </section>
          ) : section === "wallet" ? (
            <div>
              {user.registrationType !== "BUYER" && (
                <button
                  onClick={() => navigate("/subscription")}
                  className="mb-4 text-sm text-[#21b163]"
                >
                  Merchant subscription
                </button>
              )}

              {user.registrationType !== "BUYER" && (
                <Link
                  to="/merchant/payments"
                  className="mb-4 block text-sm text-[#21b163]"
                >
                  Merchant payment account
                </Link>
              )}

              {user.registrationType === "BUYER" ? (
                <WalletSection userId={user.id} />
              ) : (
                <VendorWalletSection userId={user.id} />
              )}
            </div>
          ) : section === "referrals" ? (
            <ReferralsSection />
          ) : merchant && (section === "profile" || section === "address") ? (
            storeProfile ? (
              section === "profile" ? (
                <ProfileMain
                  user={user}
                  store={storeProfile}
                  onEdit={openStoreEditor}
                  onAvatar={() => setEditingStorePhotos(true)}
                  onEditSignIn={beginEdit}
                />
              ) : (
                <section className="space-y-5 rounded-[20px] border border-gray-200 p-6 sm:p-8">
                  <h1 className="text-2xl font-semibold">Store address</h1>
                  <dl className="space-y-5">
                    <Info label="Store address" value={storeProfile.address} />
                    <Info label="City" value={storeProfile.city} />
                    <Info label="State" value={storeProfile.state} />
                  </dl>
                  <button type="button" onClick={openStoreEditor} className="text-sm font-semibold text-[#085e55] hover:underline">
                    Edit store address
                  </button>
                </section>
              )
            ) : storeLoading ? (
              <LoadingSkeleton variant="profile" label="Loading your store profile" />
            ) : (
              <div role="alert" className="rounded-xl border border-gray-200 p-6">
                <p>We couldn't load your store profile.</p>
                <button type="button" onClick={() => void refetchStore()} className="mt-3 text-green-600">Try again</button>
              </div>
            )
          ) : section === "profile" ? (
            <ProfileMain
              user={user}
              onEdit={beginEdit}
              onAvatar={() => fileRef.current?.click()}
            />
          ) : (
            <section className="rounded-[20px] border border-gray-200 p-6 sm:p-8">
              <h1 className="text-2xl font-semibold">
                {section === "faqs"
                  ? "FAQs"
                  : section.charAt(0).toUpperCase() + section.slice(1)}
              </h1>
              {section === "settings" && (
                <Link
                  to="/profile/wallet-pin"
                  className="mt-6 flex items-center gap-3 rounded-xl bg-gray-50 p-4 text-sm"
                >
                  <LockKeyhole size={20} />
                  <span className="flex-1">Wallet PIN settings</span>
                  <ChevronRight size={18} />
                </Link>
              )}
              {section === "address" ? (
                <div className="mt-6 space-y-5">
                  <Info label="State" value={user.state} />
                  <Info label="City" value={user.city} />
                  <Info label="Address" value={user.address} />
                  <button
                    type="button"
                    onClick={beginEdit}
                    className="text-sm font-semibold text-green-600"
                  >
                    Edit location details
                  </button>
                  <p className="text-xs text-gray-500">
                    Delivery addresses are selected during checkout.
                  </p>
                </div>
              ) : section === "settings" ? (
                <button
                  type="button"
                  onClick={() => navigate("/auth/reset-password")}
                  className="mt-5 text-sm font-semibold text-green-600"
                >
                  Reset password
                </button>
              ) : section === "faqs" ? (
                <div className="mt-5 text-sm text-gray-600">
                  <HelpCircle size={20} className="mb-3" />
                  <p>
                    Need help with an order? Open your cart and select a
                    completed order to report an issue or request a return.
                  </p>
                </div>
              ) : (
                <p className="mt-4 text-sm text-gray-600">
                  Whazzonline connects buyers with vendors across Africa.
                </p>
              )}
            </section>
          )}
        </div>
      </main>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={changeAvatar}
        aria-label="Profile photo"
      />
      {uploading && (
        <p
          role="status"
          className="fixed bottom-4 right-4 rounded-xl bg-white p-3 shadow-lg"
        >
          <LoadingSkeleton variant="inline" label="Uploading photo" />
        </p>
      )}
      {confirmSignOut && (
        <SignOutDialog
          onCancel={() => setConfirmSignOut(false)}
          onConfirm={signOut}
        />
      )}
      {editingStore && user && storeProfile && (
        <EditMerchantProfileDialog
          userId={user.id}
          profile={storeProfile}
          onClose={() => setEditingStore(false)}
          onSaved={() => setNotice("Your store profile has been updated.")}
        />
      )}
      {editingStorePhotos && user && token && storeProfile && (
        <StoreImagesEditor
          userId={user.id}
          token={token}
          logoUrl={storeProfile.logoUrl ?? undefined}
          bannerUrl={storeProfile.bannerUrl ?? undefined}
          onClose={() => setEditingStorePhotos(false)}
          onSaved={() => {
            setNotice("Your store photos have been updated.");
            void refetchStore();
          }}
        />
      )}
      {editing && (
        <div className="fixed inset-0 z-70 flex items-center justify-center bg-black/45 p-4">
          <div className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">{merchant ? "Sign-in details" : "Edit Profile"}</h2>
              <button
                type="button"
                onClick={() => setEditing(false)}
                aria-label={merchant ? "Close sign-in details" : "Close edit profile"}
              >
                <X size={20} />
              </button>
            </div>
            {!merchant && <form onSubmit={save} className="mt-5 grid gap-4 sm:grid-cols-2">
              {(
                [
                  "firstName",
                  "lastName",
                  "dateOfBirth",
                  "state",
                  "city",
                ] as const
              ).map((key) => (
                <label key={key} className="text-xs font-medium text-gray-600">
                  {key === "dateOfBirth"
                    ? "Date of birth"
                    : key === "firstName"
                      ? "First name"
                      : key === "lastName"
                        ? "Last name"
                        : key === "state"
                          ? "State"
                          : "City"}
                  <input
                    type={key === "dateOfBirth" ? "date" : "text"}
                    value={form[key] || ""}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        [key]: event.target.value,
                      }))
                    }
                    className="mt-1 block w-full rounded-lg border border-gray-200 p-3 text-sm outline-none focus:border-green-500"
                  />
                </label>
              ))}
              <label className="text-xs font-medium text-gray-600 sm:col-span-2">
                Full street address
                <textarea rows={2} value={streetAddress} onChange={(event) => setStreetAddress(event.target.value)} className="mt-1 block w-full resize-y rounded-lg border border-gray-200 p-3 text-sm outline-none focus:border-green-500" />
              </label>
              <button
                type="submit"
                disabled={saving || savingAddress}
                className="rounded-lg bg-[#27ae60] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50 sm:col-span-2"
              >
                {saving ? (
                  <LoadingSkeleton variant="inline" label="Saving profile" />
                ) : (
                  "Save changes"
                )}
              </button>
            </form>}
            {notice && (
              <p role="status" className="mt-3 rounded-lg bg-[#f3faf6] px-3 py-2 text-sm leading-5 text-[#147a45]">
                {notice}
              </p>
            )}
            <div className="mt-6 border-t border-gray-100 pt-5">
              <h3 className="text-sm font-semibold text-gray-900">Contact details</h3>
              <p className="mt-1 text-xs leading-5 text-gray-500">
                Email and phone changes are saved after you verify a code sent to the new contact.
              </p>
              <div className="mt-4 grid gap-4">
                <div className="min-w-0 rounded-xl bg-gray-50 p-4">
                  <label className="flex items-center gap-2 text-xs font-medium text-gray-600">
                    <Mail size={15} /> Email address
                  </label>
                  <div className="mt-2 flex min-w-0 flex-col gap-2 sm:flex-row">
                    <input type="email" autoComplete="email" value={contactEmail} onChange={(event) => { setContactEmail(event.target.value); setEmailCodeSent(false); }} className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white p-3 text-sm outline-none focus:border-green-500" />
                    <button type="button" disabled={requestingEmail || !contactEmail.trim() || contactEmail.trim().toLowerCase() === user?.email?.toLowerCase()} onClick={sendEmailChangeCode} className="min-h-11 w-full whitespace-normal rounded-lg bg-[#e8f5ee] px-4 py-2 text-sm font-semibold leading-5 text-[#147a45] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">{requestingEmail ? "Sending…" : emailCodeSent ? "Code sent" : "Send code"}</button>
                  </div>
                  {emailCodeSent && <div className="mt-2 flex flex-col gap-2 sm:flex-row"><input inputMode="numeric" autoComplete="one-time-code" aria-label="Email verification code" value={emailCode} onChange={(event) => setEmailCode(event.target.value)} placeholder="Verification code" className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white p-3 text-sm outline-none focus:border-green-500" /><button type="button" disabled={confirmingEmail || !emailCode.trim()} onClick={verifyEmailChange} className="min-h-11 w-full rounded-lg bg-[#085e55] px-4 py-2 text-sm font-semibold leading-5 text-white disabled:opacity-50 sm:w-auto">{confirmingEmail ? "Verifying…" : "Verify email"}</button></div>}
                </div>
                <div className="min-w-0 rounded-xl bg-gray-50 p-4">
                  <label className="flex items-center gap-2 text-xs font-medium text-gray-600">
                    <Phone size={15} /> Phone number
                  </label>
                  <div className="mt-2 flex min-w-0 flex-col gap-2 sm:flex-row">
                    <input type="tel" autoComplete="tel" value={contactPhone} onChange={(event) => { setContactPhone(event.target.value); setPhoneCodeSent(false); }} className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white p-3 text-sm outline-none focus:border-green-500" />
                    <button type="button" disabled={requestingPhone || !contactPhone.trim() || contactPhone.trim() === user?.phone} onClick={sendPhoneChangeCode} className="min-h-11 w-full whitespace-normal rounded-lg bg-[#e8f5ee] px-4 py-2 text-sm font-semibold leading-5 text-[#147a45] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">{requestingPhone ? "Sending…" : phoneCodeSent ? "Code sent" : "Send code"}</button>
                  </div>
                  {phoneCodeSent && <div className="mt-2 flex flex-col gap-2 sm:flex-row"><input inputMode="numeric" autoComplete="one-time-code" aria-label="Phone verification code" value={phoneCode} onChange={(event) => setPhoneCode(event.target.value)} placeholder="Verification code" className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white p-3 text-sm outline-none focus:border-green-500" /><button type="button" disabled={confirmingPhone || !phoneCode.trim()} onClick={verifyPhoneChange} className="min-h-11 w-full rounded-lg bg-[#085e55] px-4 py-2 text-sm font-semibold leading-5 text-white disabled:opacity-50 sm:w-auto">{confirmingPhone ? "Verifying…" : "Verify phone"}</button></div>}
                </div>
              </div>
              {!merchant && <p className="mt-3 text-xs leading-5 text-gray-500">Your saved profile address is separate from the delivery address chosen at checkout.</p>}
            </div>
          </div>
        </div>
      )}
      <AppFooter />
    </div>
  );
}
