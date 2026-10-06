import { Bell, UserRound, Plus, Package } from "lucide-react";
import { useGetCurrentUserQuery } from "../../../../api/auth.api";
import { MediaImage } from "../../../../shared/media/MediaImage";
import {
  ShopIcon,
  OffersIcon,
  OrderIcon,
  MarketplaceIcon,
} from "../../../../assets/icons";
import { BrandLogo } from "../../../../components/branding/BrandLogo";
import { NavLink, useLocation } from "react-router-dom";
import "../../styles/seller.css";
import "../../styles/storefront.css";
const links = [
  { label: "Shop", to: "/seller/shop", icon: ShopIcon },
  { label: "Offers", to: "/seller/offers", icon: OffersIcon },
  { label: "Orders", to: "/seller/orders", icon: OrderIcon },
  { label: "Marketplace", to: "/marketplace", icon: MarketplaceIcon },
  { label: "Notification", to: "/seller/notifications", icon: Bell },
];
export function SellerHeader() {
  const location = useLocation();
  const { data } = useGetCurrentUserQuery();
  const user = data?.user ?? data;
  return (
    <header className="seller-header">
      <div>
        <NavLink to="/seller/shop">
          <BrandLogo />
        </NavLink>
        <nav aria-label="Seller navigation">
          {links.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                isActive ||
                (label === "Shop" &&
                  location.pathname.startsWith("/seller/products"))
                  ? "active"
                  : ""
              }
            >
              <Icon
                size={20}
                color="currentColor"
                fill={label === "Notification" ? "currentColor" : "none"}
              />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="seller-header-actions">
          <NavLink
            to="/seller/shop"
            aria-label="Manage products"
            title="Manage products"
          >
            <Package size={20} />
          </NavLink>
          <NavLink
            to="/seller/products/new"
            aria-label="Add product"
            title="Add product"
          >
            <Plus size={20} />
          </NavLink>
          <NavLink to="/profile" aria-label="Your profile" title="Your profile">
            {user?.avatarUrl ? (
              <MediaImage
                kind="avatar"
                src={user.avatarUrl}
                alt="Your profile"
                className="seller-profile-avatar"
              />
            ) : (
              <UserRound size={22} />
            )}
          </NavLink>
        </div>
      </div>
    </header>
  );
}
