import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Languages,
  Laptop,
  LogOut,
  Moon,
  Palette,
  Sun,
  UserRound,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getSession, signOut } from '@/shared/api/auth';
import { getTheme, setTheme, themes } from '@/shared/config/theme';
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/ui/avatar';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';

const languages = ['en', 'ar'] as const;
const themeIcons = {
  light: Sun,
  dark: Moon,
  system: Laptop,
} as const;

export function SettingsPage() {
  const { t, i18n } = useTranslation();
  const [current, setCurrent] = useState(getTheme);
  const { data: session } = useQuery({
    queryKey: ['session'],
    queryFn: getSession,
  });
  const user = session?.user;
  const name: string =
    user?.user_metadata.full_name ??
    user?.user_metadata.user_name ??
    t('settings.defaultName');
  const email = user?.email ?? t('settings.defaultEmail');

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-2 py-2">
      <div className="grid gap-5 lg:grid-cols-2 max-sm:gap-3">
        <Card className="overflow-hidden border-sidebar-border/60 bg-card shadow-sm lg:col-span-2 max-sm:rounded-2xl">
          <CardContent className="flex items-center justify-between gap-3 p-4 sm:hidden">
            <Avatar className="size-10 shrink-0 ring-2 ring-sidebar-border/60">
              <AvatarImage src={user?.user_metadata.avatar_url} alt={name} />
              <AvatarFallback>{name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold tracking-tight">{name}</p>
              <p className="truncate text-sm text-muted-foreground">{email}</p>
            </div>
            <Button
              size="icon"
              variant="ghost"
              className="size-9 shrink-0 rounded-lg bg-destructive/15 text-destructive hover:bg-destructive/25"
              aria-label={t('auth.signOut')}
              onClick={() => void signOut()}
            >
              <LogOut />
            </Button>
          </CardContent>
          <div className="hidden sm:block">
            <CardHeader className="border-b border-sidebar-border/60 bg-sidebar/30 px-6 py-5">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground shadow-sm">
                  <UserRound aria-hidden="true" className="size-4" />
                </span>
                <CardTitle className="text-base">
                  {t('settings.profile')}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="flex items-center gap-4 px-6 py-5">
              <Avatar className="size-12 ring-2 ring-sidebar-border/60">
                <AvatarImage src={user?.user_metadata.avatar_url} alt={name} />
                <AvatarFallback>{name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium tracking-tight">{name}</p>
                <p className="text-muted-foreground text-sm">{email}</p>
              </div>
            </CardContent>
          </div>
        </Card>

        <Card className="overflow-hidden border-sidebar-border/60 bg-card shadow-sm">
          <div className="flex items-center justify-between gap-3 p-4 sm:hidden">
            <div className="flex min-w-0 items-center gap-3">
              <Palette
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground"
              />
              <span className="truncate font-medium">
                {t('settings.theme')}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1 rounded-lg border p-1">
              {themes.map((theme) => {
                const Icon = themeIcons[theme];
                return (
                  <Button
                    key={theme}
                    size="icon-sm"
                    variant={current === theme ? 'default' : 'ghost'}
                    aria-label={t(`settings.themes.${theme}`)}
                    aria-pressed={current === theme}
                    onClick={() => {
                      setTheme(theme);
                      setCurrent(theme);
                    }}
                  >
                    <Icon />
                  </Button>
                );
              })}
            </div>
          </div>
          <div className="hidden sm:block">
            <CardHeader className="border-b border-sidebar-border/60 bg-sidebar/30 px-6 py-5">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-xl bg-sidebar-accent text-sidebar-accent-foreground">
                  <Palette aria-hidden="true" className="size-4" />
                </span>
                <CardTitle className="text-base">
                  {t('settings.theme')}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="grid w-full grid-cols-3 gap-2 px-4 py-4 sm:px-6 sm:py-5">
              {themes.map((theme) => (
                <Button
                  key={theme}
                  className="w-full justify-center gap-2"
                  variant={current === theme ? 'default' : 'outline'}
                  aria-pressed={current === theme}
                  onClick={() => {
                    setTheme(theme);
                    setCurrent(theme);
                  }}
                >
                  {(() => {
                    const Icon = themeIcons[theme];
                    return <Icon aria-hidden="true" className="size-4" />;
                  })()}
                  {t(`settings.themes.${theme}`)}
                </Button>
              ))}
            </CardContent>
          </div>
        </Card>

        <Card className="overflow-hidden border-sidebar-border/60 bg-card shadow-sm">
          <div className="flex items-center justify-between gap-3 p-4 sm:hidden">
            <div className="flex min-w-0 items-center gap-3">
              <Languages
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground"
              />
              <span className="truncate font-medium">
                {t('settings.language')}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {languages.map((code) => (
                <Button
                  key={code}
                  size="sm"
                  className="px-2.5"
                  variant={i18n.language === code ? 'default' : 'outline'}
                  aria-pressed={i18n.language === code}
                  onClick={() => void i18n.changeLanguage(code)}
                >
                  {code === 'en' ? 'EN' : 'العربية'}
                </Button>
              ))}
            </div>
          </div>
          <div className="hidden sm:block">
            <CardHeader className="border-b border-sidebar-border/60 bg-sidebar/30 px-6 py-5">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-xl bg-sidebar-accent text-sidebar-accent-foreground">
                  <Languages aria-hidden="true" className="size-4" />
                </span>
                <CardTitle className="text-base">
                  {t('settings.language')}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="grid w-full grid-cols-2 gap-2 px-4 py-4 sm:px-6 sm:py-5">
              {languages.map((code) => (
                <Button
                  key={code}
                  className="w-full justify-center gap-2"
                  variant={i18n.language === code ? 'default' : 'outline'}
                  aria-pressed={i18n.language === code}
                  onClick={() => void i18n.changeLanguage(code)}
                >
                  <Languages aria-hidden="true" className="size-4" />
                  {t(`settings.languages.${code}`)}
                </Button>
              ))}
            </CardContent>
          </div>
        </Card>
      </div>
    </main>
  );
}
