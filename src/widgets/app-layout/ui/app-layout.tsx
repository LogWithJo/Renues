import { useState, type ReactNode } from 'react';
import { Link, useLocation } from '@tanstack/react-router';
import {
  CalendarDays,
  ChevronUp,
  CreditCard,
  Home,
  LogOut,
  Plus,
  RefreshCw,
  Settings,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { signOut } from '@/shared/api/auth';
import { useQuery } from '@tanstack/react-query';
import { getSession } from '@/shared/api/auth';
import { navItems } from '@/shared/config/navigation';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/ui/avatar';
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
import { CreateSubscriptionModal } from '@/features/subscriptions/ui/create-subscription-modal';
import { useUserSettings } from '@/entities/user-settings/model/queries';
import { cycleWindow } from '@/entities/subscription/lib/math';

const formatHeaderDate = (date: Date) =>
  date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

function AppSidebar() {
  const { t, i18n } = useTranslation();
  const { data: session } = useQuery({
    queryKey: ['session'],
    queryFn: getSession,
  });
  const { setOpenMobile } = useSidebar();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const pathname = useLocation({ select: (location) => location.pathname });
  const icons = {
    '/dashboard': Home,
    '/subscriptions': CreditCard,
    '/settings': Settings,
  } as const;

  return (
    <Sidebar
      collapsible="icon"
      side={i18n.dir() === 'rtl' ? 'right' : 'left'}
      className="border-sidebar-border/60 bg-sidebar"
    >
      <div className="flex h-16 items-center gap-3 border-b border-sidebar-border/60 px-4 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm group-data-[collapsible=icon]:size-8">
          <RefreshCw aria-hidden="true" className="size-4" />
        </div>
        <div className="min-w-0 group-data-[collapsible=icon]:hidden">
          <p className="truncate text-sm font-semibold tracking-tight text-sidebar-foreground">
            {t('brand.name')}
          </p>
          <p className="truncate text-xs text-sidebar-foreground/60">
            {t('brand.description')}
          </p>
        </div>
      </div>
      <SidebarContent>
        <SidebarGroup className="px-3 py-5">
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.to}>
                <SidebarMenuButton
                  className="h-10 gap-3 rounded-lg border-0 px-3 text-sm font-medium text-muted-foreground hover:text-foreground data-[active=true]:border-0 data-[active=true]:bg-primary/15 data-[active=true]:text-primary data-[active=true]:ring-0 data-[active=true]:shadow-none"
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
            className="h-auto w-full justify-start gap-3 px-2 py-2 text-start group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
            variant="ghost"
            aria-expanded={isUserMenuOpen}
            onClick={() => setIsUserMenuOpen((isOpen) => !isOpen)}
          >
            <Avatar className="size-8 shrink-0 group-data-[collapsible=icon]:size-9">
              <AvatarImage
                src={session?.user.user_metadata.avatar_url}
                alt={
                  session?.user.user_metadata.full_name ?? t('nav.workspace')
                }
              />
              <AvatarFallback>
                {(
                  session?.user.user_metadata.full_name ??
                  session?.user.email ??
                  'U'
                )
                  .charAt(0)
                  .toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
              <span className="block truncate text-sm font-medium">
                {session?.user.user_metadata.full_name ??
                  session?.user.user_metadata.user_name ??
                  session?.user.email ??
                  t('nav.workspace')}
              </span>
              <span className="block truncate text-xs text-sidebar-foreground/60">
                {session?.user.email ?? ''}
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
  const pathname = useLocation({ select: (location) => location.pathname });
  const { t } = useTranslation();
  const { data: settings } = useUserSettings();
  const isDashboard = pathname === '/dashboard';
  const isSubscriptions = pathname === '/subscriptions';
  const pageTitle =
    pathname === '/settings'
      ? t('settings.title')
      : pathname === '/subscriptions'
        ? t('subscriptions.title')
        : null;
  const cycle = cycleWindow(settings?.monthly_reset_day ?? 1);

  return (
    <TooltipProvider>
      <SidebarProvider className="w-full min-w-0 overflow-x-hidden">
        <AppSidebar />
        <SidebarInset className="min-w-0 max-w-full overflow-x-hidden">
          <header className="flex min-h-14 w-full max-w-full min-w-0 items-center justify-between gap-2 overflow-x-hidden border-b px-4 py-3">
            <SidebarTrigger className="shrink-0" />
            {isDashboard && (
              <div className="flex min-w-0 max-w-full flex-1 items-center justify-between gap-2">
                <div className="min-w-0">
                  <h1 className="hidden truncate text-lg font-semibold sm:block">
                    {t('dashboard.title')}
                  </h1>
                  <p className="hidden truncate text-sm text-muted-foreground sm:block">
                    {t('dashboard.subtitle')}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge
                    variant="secondary"
                    className="min-w-0 max-w-full flex-1 truncate cursor-pointer border border-border/50 px-2.5 py-1.5 text-xs transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
                    render={<Link to="/settings" />}
                  >
                    <CalendarDays data-icon="inline-start" />
                    {t('dashboard.cycle')}: {formatHeaderDate(cycle.start)} -{' '}
                    {formatHeaderDate(cycle.end)}
                  </Badge>
                  <CreateSubscriptionModal
                    trigger={
                      <Button
                        size="sm"
                        className="shrink-0 whitespace-nowrap sm:hidden"
                      >
                        <Plus data-icon="inline-start" />
                        <span className="sm:hidden">
                          {t('subscriptions.addShort')}
                        </span>
                        <span className="hidden sm:inline">
                          {t('subscriptions.add')}
                        </span>
                      </Button>
                    }
                  />
                </div>
              </div>
            )}
            {!isDashboard && pageTitle && (
              <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                <h1 className="min-w-0 truncate text-lg font-semibold">
                  {pageTitle}
                </h1>
                {isSubscriptions && (
                  <CreateSubscriptionModal
                    trigger={
                      <Button size="sm" className="shrink-0 whitespace-nowrap">
                        <Plus data-icon="inline-start" />
                        <span>{t('subscriptions.addShort')}</span>
                      </Button>
                    }
                  />
                )}
              </div>
            )}
          </header>
          <div className="min-w-0 max-w-full p-4">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
