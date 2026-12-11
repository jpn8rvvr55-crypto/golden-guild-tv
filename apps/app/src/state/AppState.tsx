import {
  buildDemoCatalog,
  type DemoCatalog,
  type DemoItem,
  type DemoPackage,
} from '@gg/catalog';
import {
  clockStub,
  geoStub,
  type ContentRights,
  type PlatformId,
  type PlaybackRequest,
  type RightsGrant,
} from '@gg/rights';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import { ScoreboardProvider } from '../broadcast/model';
import { motionCss } from '../motionCss';
import { isTelevision } from '../tv/runtime';
import { tvBinary } from '../tv/buildTarget';

const SETTINGS_KEY = 'gg-settings-v1';
const RIGHTS_KEY = 'gg-rights-overrides-v1';
const ONBOARD_KEY = 'gg-onboarded';

export type ControlMode = 'touch' | 'remote';
export type PlatformChoice = 'auto' | PlatformId;

interface Settings {
  territory: string;
  clockOverride: string;
  reducedPref: boolean | null;
  controlMode: ControlMode;
  platformOverride: PlatformChoice;
}

interface SavedRights {
  items: Record<string, ContentRights>;
  packages: Record<string, RightsGrant>;
}

const defaultSettings: Settings = {
  territory: 'US',
  clockOverride: '',
  reducedPref: null,
  controlMode: 'touch',
  platformOverride: 'auto',
};

function emptySaved(): SavedRights {
  return { items: {}, packages: {} };
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof localStorage === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
}

function applySaved(base: DemoCatalog, saved: SavedRights): DemoCatalog {
  return {
    ...base,
    items: base.items.map((item) => {
      const rights = saved.items[item.id];
      if (!rights) return item;
      return { ...item, contentType: rights.contentType, rights };
    }),
    packages: base.packages.map((pkg) => {
      const rights = saved.packages[pkg.id];
      if (!rights) return pkg;
      return { ...pkg, rights };
    }),
  };
}

interface AppContextValue {
  catalog: DemoCatalog;
  territory: string;
  setTerritory: (value: string) => void;
  clockOverride: string;
  setClockOverride: (value: string) => void;
  refreshClock: () => void;
  nowIso: string;
  reducedMotion: boolean;
  setReducedMotion: (value: boolean | null) => void;
  controlMode: ControlMode;
  setControlMode: (value: ControlMode) => void;
  platformOverride: PlatformChoice;
  setPlatformOverride: (value: PlatformChoice) => void;
  playbackPlatform: PlatformId;
  onboarded: boolean | null;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
  saveItemRights: (id: string, rights: ContentRights) => void;
  savePackageRights: (id: string, rights: RightsGrant) => void;
  resetRights: () => void;
  requestFor: (extra?: Partial<PlaybackRequest>) => PlaybackRequest;
  itemById: (id: string) => DemoItem | undefined;
  packageById: (id: string) => DemoPackage | undefined;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProviders({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [saved, setSaved] = useState<SavedRights>(emptySaved);
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState<boolean | null>(null);
  const [systemReduced, setSystemReduced] = useState(false);
  const [sessionNow, setSessionNow] = useState(() => new Date().toISOString());
  const base = useMemo(() => buildDemoCatalog(new Date(sessionNow)), [sessionNow]);

  useEffect(() => {
    const storedSettings = readJson<Partial<Settings>>(SETTINGS_KEY, {});
    setSettings({ ...defaultSettings, ...storedSettings });
    setSaved(readJson<SavedRights>(RIGHTS_KEY, emptySaved()));
    if (typeof localStorage !== 'undefined') {
      setOnboarded(localStorage.getItem(ONBOARD_KEY) === '1');
    } else {
      setOnboarded(false);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    writeJson(SETTINGS_KEY, settings);
  }, [ready, settings]);

  useEffect(() => {
    if (!ready) return;
    writeJson(RIGHTS_KEY, saved);
  }, [ready, saved]);

  useEffect(() => {
    if (Platform.OS === 'web') {
      const media = window.matchMedia('(prefers-reduced-motion: reduce)');
      const apply = () => setSystemReduced(media.matches);
      apply();
      media.addEventListener('change', apply);
      return () => media.removeEventListener('change', apply);
    }
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (active) setSystemReduced(value);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setSystemReduced);
    return () => {
      active = false;
      sub.remove();
    };
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    document.documentElement.dataset.ggReduced = settings.reducedPref ?? systemReduced ? '1' : '0';
    if (!document.getElementById('gg-motion')) {
      const style = document.createElement('style');
      style.id = 'gg-motion';
      style.textContent = motionCss;
      document.head.appendChild(style);
    }
  }, [settings.reducedPref, systemReduced]);

  const catalog = useMemo(() => applySaved(base, saved), [base, saved]);
  const reducedMotion = settings.reducedPref ?? systemReduced;
  const playbackPlatform: PlatformId =
    settings.platformOverride !== 'auto'
      ? settings.platformOverride
      : isTelevision || tvBinary || settings.controlMode === 'remote'
        ? 'ctv'
        : 'mobile';
  const nowIso = clockStub(settings.clockOverride, () => new Date(sessionNow));

  const value = useMemo<AppContextValue>(
    () => ({
      catalog,
      territory: geoStub(settings.territory),
      setTerritory: (territory) => setSettings((current) => ({ ...current, territory: geoStub(territory) })),
      clockOverride: settings.clockOverride,
      setClockOverride: (clockOverride) => setSettings((current) => ({ ...current, clockOverride })),
      refreshClock: () => setSessionNow(new Date().toISOString()),
      nowIso,
      reducedMotion,
      setReducedMotion: (reducedPref) => setSettings((current) => ({ ...current, reducedPref })),
      controlMode: settings.controlMode,
      setControlMode: (controlMode) => setSettings((current) => ({ ...current, controlMode })),
      platformOverride: settings.platformOverride,
      setPlatformOverride: (platformOverride) =>
        setSettings((current) => ({ ...current, platformOverride })),
      playbackPlatform,
      onboarded,
      completeOnboarding: () => {
        if (typeof localStorage !== 'undefined') localStorage.setItem(ONBOARD_KEY, '1');
        setOnboarded(true);
      },
      resetOnboarding: () => {
        if (typeof localStorage !== 'undefined') localStorage.removeItem(ONBOARD_KEY);
        setOnboarded(false);
      },
      saveItemRights: (id, rights) =>
        setSaved((current) => ({ ...current, items: { ...current.items, [id]: rights } })),
      savePackageRights: (id, rights) =>
        setSaved((current) => ({ ...current, packages: { ...current.packages, [id]: rights } })),
      resetRights: () => setSaved(emptySaved()),
      requestFor: (extra) => ({
        territory: geoStub(settings.territory),
        now: nowIso,
        platform: playbackPlatform,
        ...extra,
      }),
      itemById: (id) => catalog.items.find((item) => item.id === id),
      packageById: (id) => catalog.packages.find((pkg) => pkg.id === id),
    }),
    [catalog, settings, nowIso, reducedMotion, playbackPlatform, onboarded],
  );

  return (
    <AppContext.Provider value={value}>
      <ScoreboardProvider>{children}</ScoreboardProvider>
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const value = useContext(AppContext);
  if (!value) throw new Error('App state missing');
  return value;
}
