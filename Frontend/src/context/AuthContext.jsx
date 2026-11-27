import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  fetchDemoPersonas,
  fetchSessionProfile,
  loginAsPersona,
  loginWithCredentials,
  logoutSession,
  setUnauthorizedHandler,
} from '@/services';
import { AuthContext } from './authContextObject';

const USER_STORAGE_KEY = 'planiq_active_user_id';
const PREVIEW_STORAGE_KEY = 'planiq_preview_role_id';

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [org, setOrg] = useState(null);
  const [demoPersonas, setDemoPersonas] = useState([]);
  const [isInitializing, setIsInitializing] = useState(true);
  const [logoutReason, setLogoutReason] = useState(null);
  const [previewRole, setPreviewRole] = useState(() => {
    const saved = window.sessionStorage.getItem(PREVIEW_STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  });

  const clearSessionState = useCallback(
    (reason = null) => {
      window.localStorage.removeItem(USER_STORAGE_KEY);
      window.sessionStorage.removeItem(PREVIEW_STORAGE_KEY);
      setUser(null);
      setPreviewRole(null);
      setLogoutReason(reason);
      queryClient.clear();
    },
    [queryClient]
  );

  const logout = useCallback(
    async (reason = null) => {
      await logoutSession();
      clearSessionState(reason);
    },
    [clearSessionState]
  );

  useEffect(() => {
    setUnauthorizedHandler((_status, payload) => {
      const msg =
        payload?.message ||
        'Your session ended because your account is inactive or unauthorized.';
      toast.error(msg, { id: 'session-ended' });
      clearSessionState(msg);
    });
  }, [clearSessionState]);

  const hydrateSession = useCallback(async () => {
    try {
      const personasResp = await fetchDemoPersonas().catch(() => ({ personas: [], org: null }));
      setDemoPersonas(personasResp.personas || []);
      if (personasResp.org) setOrg(personasResp.org);

      const storedUserId = window.localStorage.getItem(USER_STORAGE_KEY);
      if (storedUserId) {
        const profile = await fetchSessionProfile();
        if (profile?.user) {
          setUser(profile.user);
          if (profile.org) setOrg(profile.org);
        }
      }
    } catch {
      window.localStorage.removeItem(USER_STORAGE_KEY);
      setUser(null);
    } finally {
      setIsInitializing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function boot() {
      const personasResp = await fetchDemoPersonas().catch(() => ({ personas: [], org: null }));
      if (!active) return;
      setDemoPersonas(personasResp.personas || []);
      if (personasResp.org) setOrg(personasResp.org);

      const storedUserId = window.localStorage.getItem(USER_STORAGE_KEY);
      if (storedUserId) {
        try {
          const profile = await fetchSessionProfile();
          if (active && profile?.user) {
            setUser(profile.user);
            if (profile.org) setOrg(profile.org);
          }
        } catch {
          window.localStorage.removeItem(USER_STORAGE_KEY);
          if (active) setUser(null);
        }
      }
      if (active) setIsInitializing(false);
    }
    boot();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(
    async ({ email, password }) => {
      const result = await loginWithCredentials({ email, password });
      window.localStorage.setItem(USER_STORAGE_KEY, result.user.id);
      window.sessionStorage.removeItem(PREVIEW_STORAGE_KEY);
      setPreviewRole(null);
      setLogoutReason(null);
      setUser(result.user);
      setOrg(result.org);
      queryClient.clear();
      return result;
    },
    [queryClient]
  );

  const switchDemoPersona = useCallback(
    async (userId) => {
      const result = await loginAsPersona(userId);
      window.localStorage.setItem(USER_STORAGE_KEY, result.user.id);
      window.sessionStorage.removeItem(PREVIEW_STORAGE_KEY);
      setPreviewRole(null);
      setLogoutReason(null);
      setUser(result.user);
      setOrg(result.org);
      queryClient.clear();
      return result;
    },
    [queryClient]
  );

  const refreshPersonas = useCallback(async () => {
    const resp = await fetchDemoPersonas().catch(() => null);
    if (resp?.personas) setDemoPersonas(resp.personas);
    if (resp?.org) setOrg(resp.org);
  }, []);

  const enterPreviewMode = useCallback(
    (roleObj) => {
      setPreviewRole(roleObj);
      window.sessionStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify(roleObj));
      queryClient.invalidateQueries({ queryKey: ['permissions'] });
    },
    [queryClient]
  );

  const exitPreviewMode = useCallback(() => {
    setPreviewRole(null);
    window.sessionStorage.removeItem(PREVIEW_STORAGE_KEY);
    queryClient.invalidateQueries({ queryKey: ['permissions'] });
  }, [queryClient]);

  const value = useMemo(
    () => ({
      user,
      org,
      setOrg,
      demoPersonas,
      isInitializing,
      logoutReason,
      previewRole,
      previewRoleId: previewRole?.id || null,
      isPreviewMode: Boolean(previewRole?.id),
      login,
      logout,
      switchDemoPersona,
      refreshPersonas,
      hydrateSession,
      enterPreviewMode,
      exitPreviewMode,
    }),
    [
      user,
      org,
      demoPersonas,
      isInitializing,
      logoutReason,
      previewRole,
      login,
      logout,
      switchDemoPersona,
      refreshPersonas,
      hydrateSession,
      enterPreviewMode,
      exitPreviewMode,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
