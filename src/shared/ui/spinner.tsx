import { cn } from 'cn';
import { HugeiconsIcon } from '@hugeicons/react';
import { Loading03Icon } from '@hugeicons/core-free-icons';
import { useTranslation } from 'react-i18next';

function Spinner({
  className,
  strokeWidth: _strokeWidth,
  ...props
}: React.ComponentProps<'svg'>) {
  const { t } = useTranslation();
  void _strokeWidth;
  return (
    <HugeiconsIcon
      icon={Loading03Icon}
      strokeWidth={2}
      data-slot="spinner"
      role="status"
      aria-label={t('states.loading')}
      className={cn('size-4 animate-spin', className)}
      {...props}
    />
  );
}

export { Spinner };
