"use client"

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { Disclosure, DisclosureButton, DisclosurePanel, Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { Bars3Icon, BellIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { UserCircleIcon } from "@heroicons/react/24/solid";
import { decode } from "@/helpers/jwtUtils";
import { logout } from "@/libs";
import { navigation, personalNavigation, userNavigation } from "../constants/navigation";
import Loader from "@/components/Loader";

function classNames(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(" ");
}

const Header = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [type, setType] = useState<number>();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const sessionCookie = Cookies.get("session");

    if (!sessionCookie) {
      router.push("/");
      return;
    }

    try {
      const decoded = decode(sessionCookie) as { type: number };
      setType(decoded.type);
      setIsLoading(false);
    } catch (error) {
      console.error("Failed to decode token:", error);
      router.push("/");
    }
  }, [router]);

  const mainNavigation = useMemo(() => {
    return type === 0 ? navigation : personalNavigation;
  }, [type]);

  const handleUserAction = (itemName: string) => {
    if (itemName === "Sair") {
      logout();
      router.push("/");
    }
  };

  if (isLoading) {
    return <Loader />;
  }

  return (
    <Disclosure as="header" className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      {({ open }) => (
        <>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex h-16 items-center justify-between">
              <div className="flex items-center gap-8">
                <Link href={type === 0 ? "/aluno/dashboard" : "/personal/dashboard"} className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-950 text-sm font-bold text-white">
                    FT
                  </span>
                  <span className="text-base font-bold tracking-tight text-slate-950">Fitness</span>
                </Link>

                <nav className="hidden items-center gap-1 md:flex">
                  {mainNavigation.map((item) => {
                    const isActive = pathname === item.href;

                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        aria-current={isActive ? "page" : undefined}
                        className={classNames(
                          isActive
                            ? "bg-slate-100 text-slate-950"
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-950",
                          "rounded-lg px-3 py-2 text-sm font-medium transition"
                        )}
                      >
                        {item.name}
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <div className="hidden items-center gap-3 md:flex">
                <button
                  type="button"
                  className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-950 focus:outline-none focus:ring-4 focus:ring-slate-100"
                >
                  <span className="sr-only">Ver notificações</span>
                  <BellIcon aria-hidden="true" className="h-5 w-5" />
                </button>

                <Menu as="div" className="relative">
                  <MenuButton className="flex items-center rounded-full text-slate-600 transition hover:text-slate-950 focus:outline-none focus:ring-4 focus:ring-slate-100">
                    <span className="sr-only">Abrir menu do usuário</span>
                    <UserCircleIcon aria-hidden="true" className="h-10 w-10" />
                  </MenuButton>
                  <MenuItems
                    transition
                    className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-lg border border-slate-200 bg-white py-1 shadow-lg transition focus:outline-none data-[closed]:scale-95 data-[closed]:opacity-0"
                  >
                    {userNavigation.map((item) => (
                      <MenuItem key={item.name}>
                        <Link
                          href={item.href}
                          onClick={() => handleUserAction(item.name)}
                          className="block px-4 py-2 text-sm text-slate-700 data-[focus]:bg-slate-50"
                        >
                          {item.name}
                        </Link>
                      </MenuItem>
                    ))}
                  </MenuItems>
                </Menu>
              </div>

              <DisclosureButton className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 focus:outline-none focus:ring-4 focus:ring-slate-100 md:hidden">
                <span className="sr-only">Abrir menu</span>
                {open ? <XMarkIcon className="h-6 w-6" aria-hidden="true" /> : <Bars3Icon className="h-6 w-6" aria-hidden="true" />}
              </DisclosureButton>
            </div>
          </div>

          <DisclosurePanel className="border-t border-slate-200 bg-white md:hidden">
            <div className="space-y-1 px-4 py-3">
              {mainNavigation.map((item) => {
                const isActive = pathname === item.href;

                return (
                  <DisclosureButton
                    key={item.name}
                    as={Link}
                    href={item.href}
                    className={classNames(
                      isActive ? "bg-slate-100 text-slate-950" : "text-slate-600 hover:bg-slate-50",
                      "block rounded-lg px-3 py-2 text-base font-medium"
                    )}
                  >
                    {item.name}
                  </DisclosureButton>
                );
              })}
            </div>

            <div className="border-t border-slate-200 px-4 py-3">
              {userNavigation.map((item) => (
                <DisclosureButton
                  key={item.name}
                  as={Link}
                  href={item.href}
                  onClick={() => handleUserAction(item.name)}
                  className="block rounded-lg px-3 py-2 text-base font-medium text-slate-600 hover:bg-slate-50"
                >
                  {item.name}
                </DisclosureButton>
              ))}
            </div>
          </DisclosurePanel>
        </>
      )}
    </Disclosure>
  );
};

export default Header;
