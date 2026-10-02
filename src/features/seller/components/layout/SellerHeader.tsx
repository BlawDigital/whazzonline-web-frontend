import { Bell, Gift, ShoppingBag, Store } from "lucide-react";
import { NavLink } from "react-router-dom";
import logo from "../../../../assets/images/logo.png";
import "../../styles/seller.css";
const links = [
  { label: "Shop", to: "/seller/shop", icon: ShoppingBag },
  { label: "Offers", to: "/seller/offers", icon: Gift },
  { label: "Orders", to: "/seller/orders", icon: ShoppingBag },
  { label: "Marketplace", to: "/marketplace", icon: Store },
  { label: "Notification", to: "/seller/notifications", icon: Bell },
];
export function SellerHeader() {
  return (
    <header className="seller-header">
      <div>
        <NavLink to="/seller/shop">
          <img src={logo} alt="Whazz" />
        </NavLink>
        <nav aria-label="Seller navigation">
          {links.map(({ label, to, icon: Icon }) => (
            <NavLink key={to} to={to}>
              <Icon
                size={20}
                fill={label === "Notification" ? "currentColor" : "none"}
              />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
