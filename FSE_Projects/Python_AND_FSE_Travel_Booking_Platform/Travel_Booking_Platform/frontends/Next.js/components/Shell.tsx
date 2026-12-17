"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell, Moon, Sun, User as UserIcon } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";

const NAV = [
  ["Trains", "/trains"],
  ["Buses", "/buses"],
  ["Flights", "/flights"],
  ["Hotels", "/hotels"],
  ["Offers", "/offers"],
];

export function Header() {
  const { user, logout, isStaff } = useAuth();
  const [dark, setDark] = useState(false);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const d = localStorage.getItem("tb_theme") === "dark";
    setDark(d);
    document.documentElement.classList.toggle("dark", d);
  }, []);
  useEffect(() => {
    if (!user) return;
    const load = () => api<{ unread: number }>("/notifications/unread-count").then((r) => setUnread(r.unread)).catch(() => {});
    load();
    const i = setInterval(load, 60000);
    window.addEventListener("tb-notif", load);
    return () => {
      clearInterval(i);
      window.removeEventListener("tb-notif", load);
    };
  }, [user]);

  const toggle = () => {
    const d = !dark;
    setDark(d);
    localStorage.setItem("tb_theme", d ? "dark" : "light");
    document.documentElement.classList.toggle("dark", d);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="display text-2xl tracking-tight">
          Meridian<span className="text-gold">.</span>
        </Link>
        <nav className="hidden gap-8 text-[0.72rem] font-semibold uppercase tracking-[0.2em] md:flex" aria-label="Primary">
          {NAV.map(([n, h]) => (
            <Link key={h} href={h} className="hover:text-gold">
              {n}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <button onClick={toggle} aria-label="Toggle colour theme" className="hover:text-gold">
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          {user ? (
            <>
              <Link href="/account/notifications" aria-label="Notifications" className="relative hover:text-gold">
                <Bell className="h-4 w-4" />
                {unread > 0 && <span className="absolute -right-2 -top-2 rounded-full bg-gold px-1 text-[0.6rem] text-paper">{unread}</span>}
              </Link>
              <div className="relative">
                <button onClick={() => setOpen(!open)} className="flex items-center gap-2 text-sm hover:text-gold" aria-haspopup="menu" aria-expanded={open}>
                  <UserIcon className="h-4 w-4" /> <span className="hidden sm:inline">{user.full_name.split(" ")[0]}</span>
                </button>
                {open && (
                  <div className="absolute right-0 mt-3 w-52 border border-line bg-paper p-2 text-sm shadow-xl" role="menu" onClick={() => setOpen(false)}>
                    {[
                      ["My journeys", "/bookings"],
                      ["Account", "/account"],
                      ["Orders", "/account/orders"],
                      ["Wishlist", "/account/wishlist"],
                      ["Profile", "/account/profile"],
                      ...(isStaff ? [["Staff console", "/admin"]] : []),
                    ].map(([n, h]) => (
                      <Link key={h} href={h} className="block px-3 py-2 hover:bg-paper2" role="menuitem">
                        {n}
                      </Link>
                    ))}
                    <button className="block w-full px-3 py-2 text-left hover:bg-paper2" onClick={() => logout()}>
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <Link href="/login" className="btn btn-sm">
              Sign in
            </Link>
          )}
        </div>
      </div>
      <nav className="flex justify-center gap-6 border-t border-line py-2 text-[0.65rem] font-semibold uppercase tracking-[0.18em] md:hidden" aria-label="Mobile">
        {NAV.map(([n, h]) => (
          <Link key={h} href={h}>
            {n}
          </Link>
        ))}
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-3">
        <div>
          <p className="display text-2xl">Meridian<span className="text-gold">.</span></p>
          <p className="mt-3 max-w-xs text-sm text-mute">An editorial approach to planning journeys by rail, road, air and stay.</p>
        </div>
        <div className="text-sm text-mute">
          <p className="kicker mb-3">Discover</p>
          <ul className="space-y-2">
            {NAV.map(([n, h]) => (
              <li key={h}>
                <Link href={h} className="hover:text-gold">{n}</Link>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs leading-relaxed text-mute">
          Demonstration platform. Inventory (trains, buses, flights, hotels) is simulated and not connected to any operator. Payments use a simulated gateway unless configured otherwise: no real money is charged or refunded.
        </p>
      </div>
    </footer>
  );
}
