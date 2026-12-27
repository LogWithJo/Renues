import { Link, useNavigate } from '@tanstack/react-router';
import {
  ArrowRight,
  CalendarDays,
  ChartNoAxesCombined,
  CircleUserRound,
  CircleDollarSign,
  GitBranch,
  Landmark,
  ListPlus,
  LockKeyhole,
  LogIn,
  PauseCircle,
  ShieldCheck,
  Sparkles,
  WalletCards,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getSession, signInAsRecruiter } from '@/shared/api/auth';
import { Alert, AlertDescription } from '@/shared/ui/alert';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/ui/card';

const featureIcons = [
  CircleDollarSign,
  CalendarDays,
  PauseCircle,
  Sparkles,
] as const;

const stepIcons = [LogIn, ListPlus, ChartNoAxesCombined] as const;

const securityIcons = [ShieldCheck, Landmark, LockKeyhole] as const;

export function LandingPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [recruiterSigningIn, setRecruiterSigningIn] = useState(false);
  const [recruiterFailed, setRecruiterFailed] = useState(false);

  const handleGetStarted = async () => {
    const session = await getSession();
    await navigate({ to: session ? '/dashboard' : '/login' });
  };

  const handleRecruiterSignIn = async () => {
    setRecruiterFailed(false);
    setRecruiterSigningIn(true);
    try {
      await signInAsRecruiter();
      await navigate({ to: '/dashboard' });
    } catch {
      setRecruiterFailed(true);
    } finally {
      setRecruiterSigningIn(false);
    }
  };

  const featureKeys = [
    'landing.features.currency',
    'landing.features.reset',
    'landing.features.status',
    'landing.features.insights',
  ] as const;
  const stepKeys = [
    'landing.how.steps.signIn',
    'landing.how.steps.details',
    'landing.how.steps.analytics',
  ] as const;
  const securityKeys = [
    'landing.security.points.oauth',
    'landing.security.points.bank',
    'landing.security.points.rls',
  ] as const;

  return (
    <main className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            to="/"
            aria-label={t('brand.name')}
            className="inline-flex items-center gap-2 font-heading text-lg font-semibold tracking-tight"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <WalletCards />
            </span>
            {t('brand.name')}
          </Link>
          <nav
            aria-label={t('landing.menu')}
            className="order-3 flex w-full items-center justify-center gap-5 border-t border-border/60 pt-3 text-sm text-muted-foreground sm:order-none sm:w-auto sm:border-0 sm:pt-0"
          >
            <a
              href="#features"
              className="transition-colors hover:text-foreground"
            >
              {t('landing.nav.features')}
            </a>
            <a
              href="#how-it-works"
              className="transition-colors hover:text-foreground"
            >
              {t('landing.nav.howItWorks')}
            </a>
            <a
              href="#security"
              className="transition-colors hover:text-foreground"
            >
              {t('landing.nav.security')}
            </a>
          </nav>
          <Button
            size="sm"
            onClick={() => {
              void handleGetStarted();
            }}
          >
            {t('landing.getStarted')}
            <ArrowRight data-icon="inline-end" />
          </Button>
        </div>
      </header>

      <section className="relative overflow-hidden px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,color-mix(in_oklch,var(--primary),transparent_88%),transparent_38%),radial-gradient(circle_at_90%_80%,color-mix(in_oklch,var(--primary),transparent_92%),transparent_35%)]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_0.9fr]">
          <div className="max-w-3xl">
            <p className="mb-5 text-sm font-medium uppercase tracking-[0.18em] text-primary">
              {t('landing.eyebrow')}
            </p>
            <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl">
              {t('landing.headline')}
            </h1>
            <p className="mt-6 max-w-2xl text-base text-muted-foreground sm:text-lg">
              {t('landing.subtitle')}
            </p>
            <div className="mt-8 flex flex-col items-start gap-3">
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  size="lg"
                  onClick={() => {
                    void handleGetStarted();
                  }}
                >
                  {t('landing.getStarted')}
                  <ArrowRight data-icon="inline-end" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  disabled={recruiterSigningIn}
                  onClick={() => {
                    void handleRecruiterSignIn();
                  }}
                >
                  <CircleUserRound data-icon="inline-start" />
                  {recruiterSigningIn
                    ? t('states.loading')
                    : t('auth.recruiterSignIn')}
                </Button>
              </div>
              {recruiterFailed && (
                <Alert variant="destructive" className="max-w-md">
                  <AlertDescription>{t('auth.error')}</AlertDescription>
                </Alert>
              )}
              <p className="text-xs text-muted-foreground">
                {t('landing.noCard')}
              </p>
            </div>
          </div>

          <Card className="relative rotate-1 shadow-xl shadow-primary/10 transition-transform duration-300 hover:rotate-0 hover:-translate-y-1">
            <CardHeader className="flex-row items-start justify-between gap-4">
              <div>
                <CardDescription>
                  {t('landing.preview.monthly')}
                </CardDescription>
                <CardTitle className="mt-2 text-3xl">1,260 EGP</CardTitle>
              </div>
              <div className="flex gap-2">
                <Badge variant="secondary">EGP</Badge>
                <Badge variant="outline">USD</Badge>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <div>
                <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                  <span>{t('landing.preview.progress')}</span>
                  <span>{t('landing.preview.thisMonth')}</span>
                </div>
                <div
                  role="progressbar"
                  aria-label={t('landing.preview.progress')}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={72}
                  className="h-2 overflow-hidden rounded-full bg-secondary"
                >
                  <div className="h-full w-[72%] rounded-full bg-primary" />
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between rounded-2xl bg-secondary/70 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <CircleDollarSign />
                    </span>
                    <div>
                      <p className="font-medium">450 EGP</p>
                      <p className="text-xs text-muted-foreground">
                        {t('landing.preview.active')}
                      </p>
                    </div>
                  </div>
                  <Badge>{t('landing.preview.active')}</Badge>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-secondary/70 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                      <PauseCircle />
                    </span>
                    <div>
                      <p className="font-medium">12 USD</p>
                      <p className="text-xs text-muted-foreground">
                        {t('landing.preview.paused')}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline">{t('landing.preview.paused')}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section
        id="features"
        className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
      >
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-primary">
              {t('landing.features.label')}
            </p>
            <h2 className="mt-4 font-heading text-3xl font-semibold tracking-tight sm:text-5xl">
              {t('landing.features.title')}
            </h2>
            <p className="mt-4 text-muted-foreground">
              {t('landing.features.body')}
            </p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {featureKeys.map((key, index) => {
              const Icon = featureIcons[index];
              return (
                <Card
                  key={key}
                  className="transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <CardHeader>
                    <span className="mb-4 flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <Icon />
                    </span>
                    <CardTitle>{t(`${key}.title`)}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription>{t(`${key}.body`)}</CardDescription>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section
        id="how-it-works"
        className="scroll-mt-24 bg-secondary/40 px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
      >
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-primary">
              {t('landing.how.label')}
            </p>
            <h2 className="mt-4 font-heading text-3xl font-semibold tracking-tight sm:text-5xl">
              {t('landing.how.title')}
            </h2>
            <p className="mt-4 text-muted-foreground">
              {t('landing.how.body')}
            </p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {stepKeys.map((key, index) => {
              const Icon = stepIcons[index];
              return (
                <Card
                  key={key}
                  className="transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <CardHeader>
                    <span className="mb-4 flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                      <Icon />
                    </span>
                    <CardTitle>{t(`${key}.title`)}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription>{t(`${key}.body`)}</CardDescription>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section
        id="security"
        className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
      >
        <div className="mx-auto max-w-6xl">
          <Card className="overflow-hidden bg-primary text-primary-foreground">
            <CardHeader className="gap-4">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-primary-foreground/10">
                <ShieldCheck />
              </span>
              <CardTitle className="text-3xl sm:text-4xl">
                {t('landing.security.title')}
              </CardTitle>
              <CardDescription className="max-w-2xl text-primary-foreground/75">
                {t('landing.security.body')}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-3">
              {securityKeys.map((key, index) => {
                const Icon = securityIcons[index];
                return (
                  <div
                    key={key}
                    className="flex items-center gap-3 rounded-2xl bg-primary-foreground/10 px-4 py-3"
                  >
                    <Icon />
                    <span className="text-sm font-medium">{t(key)}</span>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-4xl border border-border bg-card px-6 py-10 shadow-sm sm:px-10 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <h2 className="font-heading text-3xl font-semibold tracking-tight">
              {t('landing.bottom.title')}
            </h2>
            <p className="mt-3 text-muted-foreground">
              {t('landing.bottom.body')}
            </p>
          </div>
          <Button
            size="lg"
            onClick={() => {
              void handleGetStarted();
            }}
          >
            {t('landing.getStarted')}
            <ArrowRight data-icon="inline-end" />
          </Button>
        </div>
      </section>

      <footer className="border-t border-border/60 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-muted-foreground sm:flex-row">
          <div className="inline-flex items-center gap-2">
            <WalletCards />
            <span>{t('brand.name')}</span>
          </div>
          <a
            href="https://github.com/LogWithJo/subTasks"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 transition-colors hover:text-foreground"
          >
            <GitBranch />
            {t('landing.footer')}
          </a>
        </div>
      </footer>
    </main>
  );
}
