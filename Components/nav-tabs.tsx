"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { NAV_TABS } from "@/lib/lib";

const NavTabs = () => {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-rose-100 bg-surface/95 backdrop-blur"
    >
      <ul className="mx-auto flex max-w-xl justify-around">
        {NAV_TABS.map((tab) => {
          const active = pathname.startsWith(tab.href);
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 cursor-pointer flex-col items-center justify-center gap-0.5 text-[11px] transition active:scale-95 hover:bg-rose-50 sm:text-xs ${
                  active ? "font-semibold text-rose-600" : "text-slate-600"
                }`}
              >
                <FontAwesomeIcon icon={tab.icon} className="text-lg" />
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default NavTabs;
