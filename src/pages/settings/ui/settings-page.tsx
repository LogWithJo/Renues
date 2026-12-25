import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Languages, Laptop, Moon, Palette, Sun, UserRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getSession } from '@/shared/api/auth';
import { getTheme, setTheme, themes } from '@/shared/config/theme';
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/ui/avatar';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';

const languages = { en: 'English', ar: 'العربية' } as const;
const demoUser = {
  name: 'Alex Morgan',
  email: 'alex@example.com',
};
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
    demoUser.name;
  const email = user?.email ?? demoUser.email;

  return (
    <div className="mx-auto grid max-w-2xl gap-5">
      <Card className="overflow-hidden border-sidebar-border/60 bg-card shadow-sm">
        <CardHeader className="border-b border-sidebar-border/60 bg-sidebar/30 px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground shadow-sm">
              <UserRound aria-hidden="true" className="size-4" />
            </span>
            <CardTitle className="text-base">{t('settings.profile')}</CardTitle>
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
      </Card>

      <Card className="overflow-hidden border-sidebar-border/60 bg-card shadow-sm">
        <CardHeader className="border-b border-sidebar-border/60 bg-sidebar/30 px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-xl bg-sidebar-accent text-sidebar-accent-foreground">
              <Palette aria-hidden="true" className="size-4" />
            </span>
            <CardTitle className="text-base">{t('settings.theme')}</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="grid w-full gap-2 px-6 py-5 sm:grid-cols-3">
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
      </Card>

      <Card className="overflow-hidden border-sidebar-border/60 bg-card shadow-sm">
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
        <CardContent className="grid w-full gap-2 px-6 py-5 sm:grid-cols-2">
          {Object.entries(languages).map(([code, label]) => (
            <Button
              key={code}
              className="w-full justify-center gap-2"
              variant={i18n.language === code ? 'default' : 'outline'}
              aria-pressed={i18n.language === code}
              onClick={() => void i18n.changeLanguage(code)}
            >
              <Languages aria-hidden="true" className="size-4" />
              {label}
            </Button>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
