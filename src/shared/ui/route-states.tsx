import { useRouter } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { Button } from './button';
import { Empty, EmptyContent, EmptyHeader, EmptyTitle } from './empty';
import { Spinner } from './spinner';

export function PendingState() {
  return (
    <div className="flex min-h-64 items-center justify-center">
      <Spinner />
    </div>
  );
}

export function ErrorState() {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>{t('states.error')}</EmptyTitle>
      </EmptyHeader>
      <EmptyContent>
        <Button onClick={() => void router.invalidate()}>
          {t('states.retry')}
        </Button>
      </EmptyContent>
    </Empty>
  );
}

export function NotFoundState() {
  const { t } = useTranslation();

  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>{t('states.notFound')}</EmptyTitle>
      </EmptyHeader>
      <EmptyContent>
        <Button onClick={() => window.location.assign('/')}>
          {t('states.goHome')}
        </Button>
      </EmptyContent>
    </Empty>
  );
}
