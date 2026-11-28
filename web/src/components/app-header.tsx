"use client";

import { Menu } from "@base-ui/react/menu";
import { LogOut, Stethoscope } from "lucide-react";
import Link from "next/link";

import { useAuth } from "@/contexts/auth-context";

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

export function AppHeader() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center gap-6 px-4">
        <Link
          href="/agendamentos"
          className="flex items-center gap-2 font-semibold"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Stethoscope className="size-4" />
          </span>
          <span className="hidden sm:inline">Agenda Exames</span>
        </Link>

        <Menu.Root>
          <Menu.Trigger
            className="ml-auto flex size-9 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground outline-none transition-colors hover:bg-primary/15 focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:bg-primary/15"
            aria-label="Menu do usuário"
          >
            {getInitials(user.name)}
          </Menu.Trigger>

          <Menu.Portal>
            <Menu.Positioner sideOffset={8} align="end" className="z-50">
              <Menu.Popup className="min-w-56 origin-(--transform-origin) rounded-xl bg-popover p-1 text-sm text-popover-foreground shadow-lg ring-1 ring-foreground/10 transition-[transform,opacity] data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
                <div className="px-3 py-2">
                  <p className="font-medium">{user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                </div>
                <div className="my-1 h-px bg-border" />
                <Menu.Item
                  onClick={logout}
                  className="flex cursor-default items-center gap-2 rounded-lg px-3 py-2 text-destructive outline-none select-none data-highlighted:bg-destructive/10"
                >
                  <LogOut className="size-4" />
                  Sair
                </Menu.Item>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      </div>
    </header>
  );
}
