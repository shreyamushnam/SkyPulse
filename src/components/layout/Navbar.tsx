import { startTransition, useState } from "react";
import { useCustomer } from "../../context/CustomerContext";
import { Brand } from "../common/Brand";
import { Icon } from "../common/Icon";

export function Navbar() {
  const {
    route,
    navigate,
    openDialog,
    dialogKind,
    setGalleryIndex,
    profile,
    bookings,
    startBookingWithSelection,
  } = useCustomer();
  const [menuOpen, setMenuOpen] = useState(false);

  const activeBookingsCount = bookings.filter(
    (b) => b.status === "Confirmed" || b.status === "Quote Requested"
  ).length;

  const initials = profile.fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  function handleNavAction(action: () => void) {
    startTransition(() => setMenuOpen(false));
    action();
  }

  const navItems = [
    {
      key: "home",
      label: "Home",
      active: route.page === "home",
      onClick: () => navigate({ page: "home" }),
    },
    {
      key: "services",
      label: "Services",
      active: route.page === "services",
      onClick: () => navigate({ page: "services" }),
    },
    {
      key: "packages",
      label: "Packages",
      active: route.page === "packages",
      onClick: () => navigate({ page: "packages" }),
    },
    {
      key: "work",
      label: "Our Work",
      active: dialogKind === "gallery",
      onClick: () => {
        setGalleryIndex(0);
        openDialog("gallery");
      },
    },
    {
      key: "bookings",
      label: "My Bookings",
      active: route.page === "bookings" || route.page === "confirmation",
      badge: activeBookingsCount,
      onClick: () => navigate({ page: "bookings" }),
    },
    {
      key: "faq",
      label: "FAQ",
      active: false,
      onClick: () => openDialog("faq"),
    },
  ];

  return (
    <div className="sp-header-bar">
      <header className="sp-header sp-content">
        <Brand onClick={() => handleNavAction(() => navigate({ page: "home" }))} />

        <nav className="sp-desktop-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              className={item.active ? "is-active" : undefined}
              aria-current={item.active ? "page" : undefined}
              onClick={() => handleNavAction(item.onClick)}
            >
              <span>{item.label}</span>
              {typeof item.badge === "number" && item.badge > 0 && (
                <span className="sp-nav-badge" title={`${item.badge} upcoming`}>
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="sp-header-actions">
          <button
            type="button"
            className={`sp-profile-chip ${route.page === "profile" ? "is-active" : ""}`}
            aria-label={`Profile — ${profile.fullName}`}
            aria-current={route.page === "profile" ? "page" : undefined}
            onClick={() => handleNavAction(() => navigate({ page: "profile" }))}
          >
            <span className="sp-profile-avatar">{initials || "SP"}</span>
            <span className="sp-profile-chip-name">Profile</span>
          </button>

          <button
            type="button"
            className="sp-button"
            onClick={() => handleNavAction(() => startBookingWithSelection())}
          >
            Book Now
            <Icon name="arrow" size={16} />
          </button>

          <button
            type="button"
            className="sp-menu-toggle"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="sp-mobile-navigation"
            onClick={() => startTransition(() => setMenuOpen((prev) => !prev))}
          >
            <Icon name={menuOpen ? "close" : "menu"} size={20} />
          </button>
        </div>

        {menuOpen && (
          <nav
            id="sp-mobile-navigation"
            className="sp-mobile-nav"
            aria-label="Mobile navigation"
          >
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                className={item.active ? "is-active" : undefined}
                onClick={() => handleNavAction(item.onClick)}
              >
                <span>
                  {item.label}
                  {typeof item.badge === "number" && item.badge > 0
                    ? ` (${item.badge})`
                    : ""}
                </span>
                <Icon name="arrow" size={18} />
              </button>
            ))}
            <button
              type="button"
              className={route.page === "profile" ? "is-active" : undefined}
              onClick={() => handleNavAction(() => navigate({ page: "profile" }))}
            >
              <span>Profile ({profile.fullName})</span>
              <Icon name="user" size={18} />
            </button>
            <button
              type="button"
              className="sp-button"
              onClick={() => handleNavAction(() => startBookingWithSelection())}
            >
              Book Now
              <Icon name="arrow" size={17} />
            </button>
          </nav>
        )}
      </header>
    </div>
  );
}
