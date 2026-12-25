export const authProviders = ['google', 'github'] as const;
export type AuthProvider = (typeof authProviders)[number];
