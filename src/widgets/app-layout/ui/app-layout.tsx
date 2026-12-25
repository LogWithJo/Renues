import { useState, type ReactNode } from 'react';
import { Link, useLocation } from '@tanstack/react-router';
import { ChevronUp, Home, LogOut, Settings, UserRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { signOut } from '@/shared/api/auth';
import { navItems } from '@/shared/config/navigation';
import { Button } from '@/shared/ui/button';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@/shared/ui/sidebar';
import { TooltipProvider } from '@/shared/ui/tooltip';

function AppSidebar() {
  const APP_NAME = 'Northstar';
  const DEMO_USER = { name: 'Alex Morgan', email: 'alex@example.com' };
  const { t, i18n } = useTranslation();
  const { setOpenMobile } = useSidebar();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const pathname = useLocation({ select: (location) => location.pathname });
  const icons = {
    '/dashboard': Home,
    '/settings': Settings,
  } as const;

  return (
    <Sidebar
      side={i18n.dir() === 'rtl' ? 'right' : 'left'}
      className="border-sidebar-border/60 bg-sidebar"
    >
      <div className="flex h-16 items-center gap-3 border-b border-sidebar-border/60 px-4">
        <div className="flex size-9 items-center justify-center rounded-xl bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground shadow-sm">
          N
        </div>
        <div className="min-w-0 group-data-[collapsible=icon]:hidden">
          <p className="truncate text-sm font-semibold tracking-tight text-sidebar-foreground">
            {APP_NAME}
          </p>
          <p className="truncate text-xs text-sidebar-foreground/60">
            Workspace
          </p>
        </div>
      </div>
      <SidebarContent>
        <SidebarGroup className="px-3 py-5">
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.to}>
                <SidebarMenuButton
                  className="h-10 gap-3 px-3 text-sm font-medium"
                  isActive={pathname === item.to}
                  render={
                    <Link to={item.to} onClick={() => setOpenMobile(false)} />
                  }
                >
                  {(() => {
                    const Icon = icons[item.to as keyof typeof icons];
                    return Icon ? <Icon aria-hidden="true" /> : null;
                  })()}
                  {t(item.labelKey)}
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border/60 p-3">
        <div className="relative">
          {isUserMenuOpen && (
            <div className="absolute inset-x-0 bottom-full mb-2 rounded-lg border border-sidebar-border bg-sidebar p-1 shadow-lg">
              <Button
                className="h-9 w-full justify-start gap-2 px-3 text-sm"
                variant="ghost"
                onClick={() => void signOut()}
              >
                <LogOut aria-hidden="true" />
                {t('auth.signOut')}
              </Button>
            </div>
          )}
          <Button
            className="h-auto w-full justify-start gap-3 px-2 py-2 text-start"
            variant="ghost"
            aria-expanded={isUserMenuOpen}
            onClick={() => setIsUserMenuOpen((isOpen) => !isOpen)}
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-sidebar-accent-foreground">
              <UserRound aria-hidden="true" className="size-4" />
            </span>
            <span className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
              <span className="block truncate text-sm font-medium">
                {DEMO_USER.name}
              </span>
              <span className="block truncate text-xs text-sidebar-foreground/60">
                {DEMO_USER.email}
              </span>
            </span>
            <ChevronUp
              aria-hidden="true"
              className={`size-4 shrink-0 transition-transform group-data-[collapsible=icon]:hidden ${isUserMenuOpen ? '' : 'rotate-180'}`}
            />
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          <header className="flex h-14 items-center border-b px-4">
            <SidebarTrigger />
          </header>
          <div className="p-4">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
