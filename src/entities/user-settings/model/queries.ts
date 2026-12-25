import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getUserSettings, saveUserSettings } from '../api/user-settings';
export const settingsQueryKey = ['user-settings'] as const;
export const useUserSettings = () => useQuery({ queryKey: settingsQueryKey, queryFn: getUserSettings });
export const useSaveUserSettings = () => { const client = useQueryClient(); return useMutation({ mutationFn: saveUserSettings, onSuccess: (data) => client.setQueryData(settingsQueryKey, data) }); };
