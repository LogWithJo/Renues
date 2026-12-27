import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  CircleUserRound,
  Globe2,
  LogIn,
  ShieldCheck,
} from 'lucide-react';
import { signInAsRecruiter, signInWith } from '@/shared/api/auth';
import { authProviders, type AuthProvider } from '@/shared/config/auth';
import { Alert, AlertDescription } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader } from '@/shared/ui/card';
import { useNavigate, useSearch } from '@tanstack/react-router';

const names: Record<AuthProvider, string> = {
  google: 'Google',
  github: 'GitHub',
};

const providerIcons = {
  google: Globe2,
  github: CircleUserRound,
} satisfies Record<AuthProvider, typeof Globe2>;

export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { redirect, error, error_code, error_description } = useSearch({
    from: '/login',
  }) as {
    redirect?: string;
    error?: string;
    error_code?: string;
    error_description?: string;
  };
  const [failed, setFailed] = useState(
    Boolean(error || error_code || error_description),
  );
  const [recruiterSigningIn, setRecruiterSigningIn] = useState(false);

  const handleRecruiterSignIn = async () => {
    setFailed(false);
    setRecruiterSigningIn(true);
    try {
      await signInAsRecruiter();
      await navigate({ href: redirect ?? '/dashboard' });
    } catch {
      setFailed(true);
    } finally {
      setRecruiterSigningIn(false);
    }
  };

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-background px-4 py-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_10%_10%,color-mix(in_oklch,var(--primary),transparent_88%),transparent_35%),radial-gradient(circle_at_90%_90%,color-mix(in_oklch,var(--primary),transparent_90%),transparent_35%)]" />
      <Card className="relative w-full max-w-md border-border/70 shadow-xl shadow-primary/5">
        <CardHeader className="items-center justify-items-center gap-5 px-8 pb-3 pt-10 text-center sm:px-12">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
            <LogIn />
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="font-heading text-3xl font-semibold tracking-tight">
              {t('auth.welcome')}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t('auth.subtitle')}
            </p>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 px-8 pb-10 pt-6 sm:px-12">
          {failed && (
            <Alert variant="destructive">
              <AlertDescription>{t('auth.error')}</AlertDescription>
            </Alert>
          )}
          {authProviders.map((provider) => {
            const Icon = providerIcons[provider];
            return (
              <Button
                key={provider}
                variant="outline"
                size="lg"
                className="w-full justify-between"
                onClick={() => {
                  setFailed(false);
                  void signInWith(provider, redirect ?? '/dashboard').catch(
                    () => setFailed(true),
                  );
                }}
              >
                <span className="inline-flex items-center gap-3">
                  <Icon data-icon="inline-start" />
                  {t('auth.continueWith', { provider: names[provider] })}
                </span>
                <ArrowRight data-icon="inline-end" />
              </Button>
            );
          })}
          <Button
            variant="secondary"
            size="lg"
            className="w-full justify-between"
            disabled={recruiterSigningIn}
            onClick={() => {
              void handleRecruiterSignIn();
            }}
          >
            <span className="inline-flex items-center gap-3">
              <CircleUserRound data-icon="inline-start" />
              {recruiterSigningIn
                ? t('states.loading')
                : t('auth.recruiterSignIn')}
            </span>
            <ArrowRight data-icon="inline-end" />
          </Button>
          <div className="mt-5 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="text-primary" />
            {t('auth.secure')}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
