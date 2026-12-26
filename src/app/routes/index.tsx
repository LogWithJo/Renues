import { createFileRoute, Link } from '@tanstack/react-router';
import { Button } from '@/shared/ui/button';
import { useTranslation } from 'react-i18next';

export const Route = createFileRoute('/')({
  component: LandingPage,
});

function LandingPage() {
  const { t } = useTranslation();
  return (
    <main className="landing-page mx-auto flex min-h-dvh max-w-2xl flex-col items-center justify-center gap-5 p-6 text-center">
      <h1 className="text-4xl font-semibold">{t('brand.name')}</h1>
      <p className="text-muted-foreground">{t('landing.subtitle')}</p>
      <Button render={<Link to="/login" />}>{t('landing.getStarted')}</Button>
    </main>
  );
}
