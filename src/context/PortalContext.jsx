import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { useAuth } from './AuthContext';
import { schemeService } from '../services/schemeService';
import { notificationService } from '../services/notificationService';
import { applicationService } from '../services/applicationService';

const PortalContext = createContext(null);

export function PortalProvider({ children }) {
  const { user } = useAuth();
  const { t } = useTranslation();
  const userKey = user?.userId || 'guest';

  const [schemes, setSchemes] = useState([]);
  const [schemesLoading, setSchemesLoading] = useState(true);
  const [savedItems, setSavedItems] = useState([]);
  const [compareIds, setCompareIds] = useState([]);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [applications, setApplications] = useState([]);

  const refreshSchemes = useCallback(async () => {
    setSchemesLoading(true);
    try {
      const list = await schemeService.getAllSchemes();
      setSchemes(list);
    } finally {
      setSchemesLoading(false);
    }
  }, []);

  const refreshUserPortalState = useCallback(async () => {
    setSavedItems(schemeService.getSavedSchemeIds(userKey));
    setCompareIds(schemeService.getCompareIds(userKey));
    setRecentlyViewedIds(schemeService.getRecentlyViewedIds(userKey));
    const [notifs, apps] = await Promise.all([
      notificationService.getAll('global'),
      user ? applicationService.getApplications(user.userId) : Promise.resolve([]),
    ]);
    setNotifications(notifs);
    setApplications(apps);
  }, [user, userKey]);

  useEffect(() => {
    refreshSchemes();
  }, [refreshSchemes]);

  useEffect(() => {
    refreshUserPortalState();
  }, [refreshUserPortalState]);

  const toggleSave = (schemeId) => {
    const next = schemeService.toggleSaveScheme(userKey, schemeId);
    setSavedItems(next);
    const isNowSaved = next.some((i) => i.id === schemeId);
    toast.success(isNowSaved ? t('schemes.savedScheme') : t('common.delete'));
  };

  const toggleCompare = (schemeId) => {
    const res = schemeService.toggleCompareScheme(userKey, schemeId);
    setCompareIds(res.ids);
    if (res.limitReached) {
      toast.warning(t('schemes.compareLimit'));
    } else if (res.added) {
      toast.success(t('schemes.addedToCompare'));
    }
  };

  const removeCompare = (schemeId) => {
    setCompareIds(schemeService.removeCompareScheme(userKey, schemeId));
  };

  const recordView = (schemeId) => {
    setRecentlyViewedIds(schemeService.recordRecentlyViewed(userKey, schemeId));
  };

  const markNotifRead = async (id) => {
    const next = await notificationService.markAsRead('global', id);
    setNotifications(next);
  };

  const markAllNotifsRead = async () => {
    const next = await notificationService.markAllRead('global');
    setNotifications(next);
  };

  const deleteNotif = async (id) => {
    const next = await notificationService.remove('global', id);
    setNotifications(next);
  };

  const addApplication = async (payload) => {
    if (!user) return;
    const next = await applicationService.addApplication(user.userId, payload);
    setApplications(next);
  };

  const updateApplication = async (appId, updates) => {
    if (!user) return;
    const next = await applicationService.updateApplication(user.userId, appId, updates);
    setApplications(next);
  };

  const deleteApplication = async (appId) => {
    if (!user) return;
    const next = await applicationService.deleteApplication(user.userId, appId);
    setApplications(next);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <PortalContext.Provider
      value={{
        schemes,
        schemesLoading,
        refreshSchemes,
        savedItems,
        savedIds: savedItems.map((s) => s.id),
        toggleSave,
        compareIds,
        toggleCompare,
        removeCompare,
        recentlyViewedIds,
        recordView,
        notifications,
        unreadCount,
        markNotifRead,
        markAllNotifsRead,
        deleteNotif,
        refreshNotifications: refreshUserPortalState,
        applications,
        addApplication,
        updateApplication,
        deleteApplication,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
}
