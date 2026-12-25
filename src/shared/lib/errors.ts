export type NormalizedErrorKind =
  | 'validation'
  | 'authentication'
  | 'permission'
  | 'not-found'
  | 'network'
  | 'server'
  | 'unknown';

export type ErrorMessageKey =
  | 'errors.permission'
  | 'errors.authentication'
  | 'errors.validation'
  | 'errors.notFound'
  | 'errors.network'
  | 'errors.temporary'
  | 'errors.generic';

export type NormalizedError = {
  kind: NormalizedErrorKind;
  code: string | null;
  messageKey: ErrorMessageKey;
  retryable: boolean;
};

type ErrorLike = {
  code?: unknown;
  status?: unknown;
  statusCode?: unknown;
  name?: unknown;
};

export function normalizeError(error: unknown): NormalizedError {
  const value =
    typeof error === 'object' && error !== null ? (error as ErrorLike) : {};
  const code = typeof value.code === 'string' ? value.code : null;
  const status =
    typeof value.status === 'number'
      ? value.status
      : typeof value.statusCode === 'number'
        ? value.statusCode
        : null;
  const name = typeof value.name === 'string' ? value.name : '';

  if (code === '42501' || status === 403) {
    return {
      kind: 'permission',
      code: code ?? '403',
      messageKey: 'errors.permission',
      retryable: false,
    };
  }
  if (status === 401 || code === 'PGRST301' || code === 'invalid_grant') {
    return {
      kind: 'authentication',
      code: code ?? '401',
      messageKey: 'errors.authentication',
      retryable: false,
    };
  }
  if (status === 400 || status === 422) {
    return {
      kind: 'validation',
      code: code ?? String(status),
      messageKey: 'errors.validation',
      retryable: false,
    };
  }
  if (status === 404) {
    return {
      kind: 'not-found',
      code: code ?? '404',
      messageKey: 'errors.notFound',
      retryable: false,
    };
  }
  if (name === 'AbortError' || name === 'TypeError' || status === 0) {
    return {
      kind: 'network',
      code,
      messageKey: 'errors.network',
      retryable: true,
    };
  }
  if (status !== null && status >= 500) {
    return {
      kind: 'server',
      code: code ?? String(status),
      messageKey: 'errors.temporary',
      retryable: true,
    };
  }
  return {
    kind: 'unknown',
    code,
    messageKey: 'errors.generic',
    retryable: false,
  };
}

export function reportError(error: unknown): NormalizedError {
  const normalized = normalizeError(error);
  console.error('[app-error]', {
    kind: normalized.kind,
    code: normalized.code,
    retryable: normalized.retryable,
  });
  return normalized;
}
