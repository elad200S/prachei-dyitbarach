"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { productTypes } from "@/lib/data";
import SearchOverlay from "./SearchOverlay";
import Logo from "./Logo";

// Shorter labels for the nav bar specifically — full names are still used
// everywhere else (shop filters, category page titles, etc.).
const shortLabels: Partial<Record<string, string>> = {
  arrangement: "סידורי פרחים",
  "chocolate-wine": "שוקולד ויינות",
  balloon: "בלונים",
};

const typeLink = (slug: string) => {
  const t = productTypes.find((x) => x.slug === slug)!;
  return { href: `/shop/${slug}`, label: shortLabels[slug] ?? t.title };
};

// Main bar: the few things people look for first. Everything else lives under "עוד".
const mainLinks = [
  { href: "/shop/seasonal", label: "פרחי העונה" },
  typeLink("bouquet"),
  typeLink("arrangement"),
  typeLink("plant"),
  typeLink("giftset"),
  { href: "/shop/wedding", label: "מתחתנים" },
  { href: "/contact", label: "צור קשר" },
];

const moreLinks = [
  { href: "/shop", label: "כל המוצרים" },
  typeLink("balloon"),
  typeLink("chocolate-wine"),
  typeLink("new-mom"),
  { href: "/blog", label: "מגזין הפרחים" },
  { href: "/about", label: "אודות" },
];

// Mobile menu shows everything in one list.
const navLinks = [...mainLinks.slice(0, -1), ...moreLinks, mainLinks[mainLinks.length - 1]];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const { itemCount, openCart } = useCart();
  const { count: wishlistCount } = useWishlist();

  return (
    <header className="sticky top-0 z-40 w-full bg-paper border-b-2 border-accent">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
        <div className="flex items-center gap-3 shrink-0">
          <button
            className="lg:hidden p-1 text-ink"
            aria-label="תפריט"
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X size={20} strokeWidth={1.25} /> : <Menu size={20} strokeWidth={1.25} />}
          </button>
          <Link href="/">
            <Logo />
          </Link>
        </div>

        <nav className="hidden lg:flex items-center gap-6 xl:gap-8 mx-4 flex-1 min-w-0 justify-center">
          {mainLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="shrink-0 text-[14px] text-ink/80 hover:text-accent transition-colors"
            >
              {link.label}
            </Link>
          ))}
          <div
            className="relative shrink-0"
            onMouseEnter={() => setMoreOpen(true)}
            onMouseLeave={() => setMoreOpen(false)}
          >
            <button
              type="button"
              aria-haspopup="true"
              aria-expanded={moreOpen}
              onClick={() => setMoreOpen((o) => !o)}
              className="flex items-center gap-1 text-[14px] text-ink/80 hover:text-accent transition-colors"
            >
              עוד <ChevronDown size={14} strokeWidth={1.5} />
            </button>
            {moreOpen && (
              <div className="absolute right-0 top-full pt-3 z-50">
                <div className="min-w-44 bg-paper border border-black/10 shadow-lg py-2">
                  {moreLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMoreOpen(false)}
                      className="block px-5 py-2 text-[14px] text-ink/80 hover:text-accent hover:bg-black/[0.03] transition-colors"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>

        <div className="flex items-center gap-4 shrink-0">
          <button
            aria-label="חיפוש"
            onClick={() => setSearchOpen(true)}
            className="text-ink/70 hover:text-accent transition-colors"
          >
            <Search size={18} strokeWidth={1.5} />
          </button>
          <Link
            href="/wishlist"
            aria-label="רשימת משאלות"
            className="relative text-ink/70 hover:text-accent transition-colors"
          >
            <Heart size={18} strokeWidth={1.5} />
            {wishlistCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-accent text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </Link>
          <button
            aria-label="סל קניות"
            onClick={openCart}
            className="relative text-ink/70 hover:text-accent transition-colors"
          >
            <ShoppingBag size={18} strokeWidth={1.5} />
            {itemCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-accent text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="lg:hidden flex flex-col gap-1 px-4 pb-4">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="py-2.5 text-ink/80 hover:text-accent transition-colors border-b border-black/5 text-sm"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
