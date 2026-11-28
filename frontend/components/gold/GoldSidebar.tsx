"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShieldCheck,
  ArrowLeftRight,
  PackageCheck,
  UserCheck,
  Settings,
  Coins,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/gold", label: "Gold Overview", icon: LayoutDashboard },
  { href: "/gold/reserves", label: "Reserve Transparency", icon: ShieldCheck },
  { href: "/gold/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/gold/redeem", label: "Redemption", icon: PackageCheck },
  { href: "/gold/verification", label: "KYC Verification", icon: UserCheck },
  { href: "/admin/gold", label: "Admin Portal", icon: Settings },
];

export default function GoldSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full lg:w-64 shrink-0">
      <div className="bg-dsm-card border border-dsm-border rounded-2xl p-4 sticky top-28">
        <div className="flex items-center gap-3 pb-4 mb-4 border-b border-dsm-border">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-dsm-goldLight via-dsm-gold to-dsm-goldDark flex items-center justify-center shadow-goldGlow">
            <Coins className="w-5 h-5 text-black" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-wider text-white">
              DSM <span className="text-dsm-gold">GOLD</span>
            </p>
            <p className="text-[10px] tracking-widest uppercase text-dsm-textMuted">
              Digital Gold Ecosystem
            </p>
          </div>
        </div>

        <nav className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? "bg-dsm-goldMuted text-dsm-gold border border-dsm-gold/40 shadow-goldGlow"
                    : "text-gray-300 hover:bg-dsm-cardHover hover:text-dsm-gold"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 pt-4 border-t border-dsm-border">
          <p className="text-[11px] leading-relaxed text-dsm-textMuted">
            Testnet &amp; development interface. Simulated reserve records do not establish ownership of physical gold.
          </p>
        </div>
      </div>
    </aside>
  );
}
