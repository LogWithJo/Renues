import { RouterProvider } from '@tanstack/react-router';
import { QueryClientProviderApp } from './query-client-provider';
import { router } from './router';
import { DirectionProvider } from '@base-ui/react/direction-provider';
import { Toaster } from '@/shared/ui/sonner';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, AlertDescription } from '@/shared/ui/alert';
import { reportError } from '@/shared/lib/errors';
import { ThemeProvider } from 'next-themes';

export function AppProviders() {
  const { i18n, t } = useTranslation();
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    const onError = (event: ErrorEvent) => {
      const message = event.message.toLowerCase();
      const isChunkError =
        /failed to fetch dynamically imported module|loading chunk|chunkloaderror|importing a module script failed/.test(
          message,
        );
      if (!isChunkError) {
        reportError(event.error ?? event.message);
        return;
      }
      event.preventDefault();
      const key = 'chunk-reload-attempted';
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1');
        window.location.reload();
      }
    };
    const onPreloadError = (event: Event) => {
      const key = 'chunk-reload-at';
      const last = Number(sessionStorage.getItem(key));
      if (Date.now() - last < 10_000) return; // يمنع reload loop
      event.preventDefault();
      sessionStorage.setItem(key, String(Date.now()));
      window.location.reload();
    };
    window.addEventListener('vite:preloadError', onPreloadError);
    const onRejection = (event: PromiseRejectionEvent) =>
      reportError(event.reason);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
      window.removeEventListener('error', onError);
      window.removeEventListener('vite:preloadError', onPreloadError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);
  return (
    <DirectionProvider direction={i18n.dir()}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <QueryClientProviderApp>
        <Toaster />
        {!online && (
          <Alert role="status">
            <AlertDescription>{t('app.offline')}</AlertDescription>
          </Alert>
        )}
        <RouterProvider router={router} />
        </QueryClientProviderApp>
      </ThemeProvider>
    </DirectionProvider>
  );
}
