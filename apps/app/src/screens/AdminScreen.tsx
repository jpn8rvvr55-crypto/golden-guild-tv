import { Asset } from 'expo-asset';
import { buildMediaKit, exportFeedDocument, feedJson, mediaKitJson, mediaKitLines, renderMediaKitPdf } from '@gg/media-kit';
import {
  CLEARANCE_STATUSES,
  CONTENT_TYPES,
  PLATFORM_IDS,
  WINDOW_KINDS,
  formatTerritoryList,
  gatePlayback,
  parseTerritoryList,
  validateGrant,
  type ClearanceStatus,
  type ContentRights,
  type ContentType,
  type LicenseType,
  type PlatformId,
  type RightsGrant,
  type WindowKind,
} from '@gg/rights';
import { YouTubeLiveStub, toYouTubeMetadata, youtubeMetadataJson } from '@gg/youtube';
import { useEffect, useMemo, useState } from 'react';
import { Platform, ScrollView, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { marks } from '../components/marks';
import { ChoiceRow, FieldLabel, SectionTitle } from '../components/ui';
import { Focusable } from '../focus/Focus';
import { useApp } from '../state/AppState';
import { colors, type } from '../theme';

type Selection = { kind: 'item' | 'package'; id: string };

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

async function assetBytes(moduleId: number): Promise<Uint8Array | undefined> {
  try {
    const asset = Asset.fromModule(moduleId);
    if (!asset.downloaded) await asset.downloadAsync();
    const uri = asset.localUri ?? asset.uri;
    if (!uri) return undefined;
    const response = await fetch(uri);
    if (!response.ok) return undefined;
    return new Uint8Array(await response.arrayBuffer());
  } catch {
    return undefined;
  }
}

function download(filename: string, bytes: Uint8Array, mime: string) {
  if (Platform.OS !== 'web') return;
  const blob = new Blob([bytes as unknown as BlobPart], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function AdminScreen() {
  const app = useApp();
  const { width } = useWindowDimensions();
  const wide = width >= 1100;
  const [selection, setSelection] = useState<Selection>({ kind: 'item', id: 'live-gghl' });
  const [draft, setDraft] = useState<RightsGrant | ContentRights | null>(null);
  const [includeText, setIncludeText] = useState('');
  const [excludeText, setExcludeText] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [note, setNote] = useState('Ready');
  const [youtubeNote, setYoutubeNote] = useState('');

  const selectedItem = selection.kind === 'item' ? app.itemById(selection.id) : undefined;
  const selectedPackage = selection.kind === 'package' ? app.packageById(selection.id) : undefined;

  useEffect(() => {
    const grant = selectedItem?.rights ?? selectedPackage?.rights;
    if (!grant) return;
    setDraft(clone(grant));
    setIncludeText(formatTerritoryList(grant.territories.include));
    setExcludeText(formatTerritoryList(grant.territories.exclude));
    setErrors([]);
  }, [selectedItem, selectedPackage]);

  const kit = useMemo(
    () => buildMediaKit({ generatedAt: app.nowIso, items: app.catalog.items, packages: app.catalog.packages }),
    [app.catalog.items, app.catalog.packages, app.nowIso],
  );
  const preview = mediaKitLines(kit).slice(0, 16);
  const gate = selectedItem
    ? gatePlayback({
        item: selectedItem.rights,
        packageGrant: app.packageById(selectedItem.packageId)?.rights,
        request: app.requestFor(),
      })
    : null;

  const save = () => {
    if (!draft) return;
    const include = parseTerritoryList(includeText);
    const exclude = parseTerritoryList(excludeText);
    if (include.invalid.length || exclude.invalid.length) {
      setErrors(['Territory code']);
      return;
    }
    const next = {
      ...draft,
      territories: { include: include.codes, exclude: exclude.codes },
    };
    const contentType = 'contentType' in next ? next.contentType : undefined;
    const found = validateGrant(next, contentType);
    setErrors(found);
    if (found.length) return;
    if (selection.kind === 'item' && 'contentId' in next) {
      app.saveItemRights(selection.id, next);
    } else {
      app.savePackageRights(selection.id, next);
    }
    setNote('Saved on this device');
  };

  const patchWindow = (index: number, patch: Partial<RightsGrant['windows'][number]>) => {
    if (!draft) return;
    const windows = draft.windows.map((window, windowIndex) => (windowIndex === index ? { ...window, ...patch } : window));
    setDraft({ ...draft, windows });
  };

  const exportPdf = async () => {
    const hockeyJpg = await assetBytes(marks.hockey);
    const basketballJpg = await assetBytes(marks.basketball);
    const bytes = await renderMediaKitPdf(kit, { hockeyJpg, basketballJpg });
    download('golden-guild-media-kit.pdf', bytes, 'application/pdf');
    setNote(Platform.OS === 'web' ? 'PDF ready' : 'Open the web preview to download');
  };

  const exportYoutube = async () => {
    if (!selectedItem) {
      setYoutubeNote('Pick an item');
      return;
    }
    const meta = toYouTubeMetadata({
      id: selectedItem.id,
      title: selectedItem.title,
      league: selectedItem.league,
      homeLabel: selectedItem.homeLabel,
      awayLabel: selectedItem.awayLabel,
      contentType: selectedItem.contentType,
      contractRef: selectedItem.rights.contractRef,
      start: selectedItem.rights.windows[0]?.start ?? app.nowIso,
    });
    const client = new YouTubeLiveStub();
    const created = await client.createBroadcast(meta);
    setYoutubeNote(`${created.mode} ${created.id}`);
    download(`youtube-${selectedItem.id}.json`, new TextEncoder().encode(youtubeMetadataJson(meta)), 'application/json');
  };

  const clientId = process.env.EXPO_PUBLIC_YOUTUBE_CLIENT_ID ?? '';

  return (
    <ScrollView testID="rights-console" style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 40 }}>
      <SectionTitle>Rights</SectionTitle>
      <Text style={cream}>DEMO console · holder defaults to Golden Guild League</Text>
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 16, alignItems: 'flex-start' }}>
        <View style={{ width: wide ? 260 : '100%', gap: 8 }}>
          <ChoiceRow
            label="List"
            row={0}
            value={selection.kind}
            onChange={(id) =>
              setSelection(
                id === 'package'
                  ? { kind: 'package', id: app.catalog.packages[0]?.id ?? 'pkg-live' }
                  : { kind: 'item', id: 'live-gghl' },
              )
            }
            options={[
              { id: 'item', label: 'Items' },
              { id: 'package', label: 'Packages' },
            ]}
          />
          {(selection.kind === 'item' ? app.catalog.items : app.catalog.packages).map((entry, index) => (
            <Focusable
              key={entry.id}
              id={`pick-${entry.id}`}
              row={1 + index}
              col={0}
              label={entry.id}
              onPress={() => setSelection({ kind: selection.kind, id: entry.id })}
              style={{
                backgroundColor: selection.id === entry.id ? colors.gold : colors.navyMid,
                alignItems: 'flex-start',
                paddingHorizontal: 12,
              }}
            >
              <Text style={{ color: selection.id === entry.id ? colors.navy : colors.white, fontSize: type.label, fontWeight: '800' }}>
                {'name' in entry ? entry.name : `${entry.league === 'hockey' ? 'GGHL' : 'GGBL'} ${entry.contentType}`}
              </Text>
            </Focusable>
          ))}
        </View>
        <View style={{ flex: 1, gap: 10, minWidth: 280 }}>
          {gate ? (
            <Text style={{ color: gate.allowed ? colors.goldBright : colors.cream, fontSize: type.title, fontWeight: '800' }}>
              {gate.allowed ? 'Open' : gate.title}
            </Text>
          ) : (
            <Text style={cream}>Package grant</Text>
          )}
          {draft ? (
            <View style={{ gap: 10 }}>
              <GrantFields
                draft={draft}
                setDraft={setDraft}
                includeText={includeText}
                excludeText={excludeText}
                setIncludeText={setIncludeText}
                setExcludeText={setExcludeText}
                patchWindow={patchWindow}
              />
              {errors.length ? <Text style={cream}>{errors.join(' · ')}</Text> : null}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                <Focusable id="save-rights" row={30} col={1} label="Save" onPress={save} style={goldBtn}>
                  <Text style={goldText}>Save</Text>
                </Focusable>
                <Focusable id="reset-rights" row={30} col={2} label="Reset demo" onPress={() => { app.resetRights(); setNote('Demo rights restored'); }} style={navyBtn}>
                  <Text style={whiteText}>Reset demo</Text>
                </Focusable>
              </View>
              <Text style={cream}>{note}</Text>
            </View>
          ) : null}
        </View>
        <View testID="media-kit-preview" style={{ width: wide ? 320 : '100%', backgroundColor: colors.paper, borderRadius: 16, padding: 12, gap: 8 }}>
          <Text style={{ color: colors.navy, fontSize: type.title, fontWeight: '800' }}>Media kit</Text>
          {preview.map((line) => (
            <Text key={line} style={{ color: colors.navy, fontSize: type.label }}>{line}</Text>
          ))}
          <Text style={{ color: colors.navy, fontSize: type.label, fontWeight: '800' }}>Reach mobile {kit.platformReach.mobile}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Focusable id="kit-json" row={40} col={1} label="JSON" onPress={() => download('golden-guild-media-kit.json', new TextEncoder().encode(mediaKitJson(kit)), 'application/json')} style={goldBtn}>
              <Text style={goldText}>JSON</Text>
            </Focusable>
            <Focusable id="kit-pdf" row={40} col={2} label="PDF" onPress={() => void exportPdf()} style={goldBtn}>
              <Text style={goldText}>PDF</Text>
            </Focusable>
            <Focusable
              id="kit-feed"
              row={40}
              col={3}
              label="Feed"
              onPress={() => {
                const feed = exportFeedDocument({ generatedAt: app.nowIso, items: app.catalog.items, packages: app.catalog.packages });
                download('golden-guild-feed.json', new TextEncoder().encode(feedJson(feed)), 'application/json');
              }}
              style={goldBtn}
            >
              <Text style={goldText}>Feed</Text>
            </Focusable>
            <Focusable id="kit-youtube" row={40} col={4} label="YouTube metadata" onPress={() => void exportYoutube()} style={navyBtn}>
              <Text style={whiteText}>YouTube</Text>
            </Focusable>
          </View>
          <Text style={{ color: colors.navy, fontSize: type.label }}>
            {clientId ? 'OAuth client id is set. Calls stay stubbed.' : 'OAuth client: owner TODO'}
          </Text>
          {youtubeNote ? <Text style={{ color: colors.navy, fontSize: type.label }}>{youtubeNote}</Text> : null}
        </View>
      </View>
    </ScrollView>
  );
}

function GrantFields({
  draft,
  setDraft,
  includeText,
  excludeText,
  setIncludeText,
  setExcludeText,
  patchWindow,
}: {
  draft: RightsGrant | ContentRights;
  setDraft: (value: RightsGrant | ContentRights) => void;
  includeText: string;
  excludeText: string;
  setIncludeText: (value: string) => void;
  setExcludeText: (value: string) => void;
  patchWindow: (index: number, patch: Partial<RightsGrant['windows'][number]>) => void;
}) {
  const content = 'contentType' in draft ? draft : null;
  return (
    <View style={{ gap: 8 }}>
      <FieldLabel>Rights holder</FieldLabel>
      <TextInput value={draft.rightsHolder} onChangeText={(rightsHolder) => setDraft({ ...draft, rightsHolder })} style={input} />
      <FieldLabel>Licensor</FieldLabel>
      <TextInput value={draft.licensor} onChangeText={(licensor) => setDraft({ ...draft, licensor })} style={input} />
      <FieldLabel>Licensee</FieldLabel>
      <TextInput value={draft.licensee} onChangeText={(licensee) => setDraft({ ...draft, licensee })} style={input} />
      <FieldLabel>Contract</FieldLabel>
      <TextInput value={draft.contractRef} onChangeText={(contractRef) => setDraft({ ...draft, contractRef })} style={input} />
      <ChoiceRow
        label="License"
        row={12}
        value={draft.licenseType}
        onChange={(id) => setDraft({ ...draft, licenseType: id as LicenseType })}
        options={[
          { id: 'exclusive', label: 'Exclusive' },
          { id: 'non-exclusive', label: 'Non-exclusive' },
        ]}
      />
      {content ? (
        <ChoiceRow
          label="Type"
          row={13}
          value={content.contentType}
          onChange={(id) => setDraft({ ...content, contentType: id as ContentType })}
          options={CONTENT_TYPES.map((id) => ({ id, label: id }))}
        />
      ) : null}
      <FieldLabel>Include</FieldLabel>
      <TextInput value={includeText} onChangeText={setIncludeText} autoCapitalize="characters" style={input} />
      <FieldLabel>Exclude</FieldLabel>
      <TextInput value={excludeText} onChangeText={setExcludeText} autoCapitalize="characters" style={input} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {PLATFORM_IDS.map((id, index) => {
          const on = draft.platforms.includes(id);
          return (
            <Focusable
              key={id}
              id={`platform-${id}`}
              row={14}
              col={index}
              label={id}
              onPress={() => {
                const platforms: PlatformId[] = on ? draft.platforms.filter((item) => item !== id) : [...draft.platforms, id];
                setDraft({ ...draft, platforms });
              }}
              style={{ backgroundColor: on ? colors.gold : colors.navyMid }}
            >
              <Text style={{ color: on ? colors.navy : colors.white, fontSize: type.label, fontWeight: '800' }}>{id}</Text>
            </Focusable>
          );
        })}
      </View>
      <Toggle label="Sublicensing" on={draft.sublicensing} onPress={() => setDraft({ ...draft, sublicensing: !draft.sublicensing })} row={15} col={1} />
      <Toggle label="Sponsor rights" on={draft.sponsorRights} onPress={() => setDraft({ ...draft, sponsorRights: !draft.sponsorRights })} row={15} col={2} />
      <Toggle label="Ad insertion" on={draft.adInsertionRights} onPress={() => setDraft({ ...draft, adInsertionRights: !draft.adInsertionRights })} row={15} col={3} />
      <ChoiceRow
        label="Music"
        row={16}
        value={draft.musicClearance}
        onChange={(id) => setDraft({ ...draft, musicClearance: id as ClearanceStatus })}
        options={CLEARANCE_STATUSES.map((id) => ({ id, label: id }))}
      />
      <ChoiceRow
        label="Talent"
        row={17}
        value={draft.talentClearance}
        onChange={(id) => setDraft({ ...draft, talentClearance: id as ClearanceStatus })}
        options={CLEARANCE_STATUSES.map((id) => ({ id, label: id }))}
      />
      {draft.windows.map((window, index) => (
        <View key={window.id} style={{ gap: 8, borderWidth: 1, borderColor: colors.goldDeep, borderRadius: 12, padding: 10 }}>
          <FieldLabel>Window {index + 1}</FieldLabel>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {WINDOW_KINDS.map((kind) => (
              <Focusable
                key={kind}
                id={`${window.id}-${kind}`}
                row={18 + index}
                col={WINDOW_KINDS.indexOf(kind)}
                label={kind}
                onPress={() => patchWindow(index, { kind: kind as WindowKind })}
                style={{ backgroundColor: window.kind === kind ? colors.gold : colors.navyMid }}
              >
                <Text style={{ color: window.kind === kind ? colors.navy : colors.white, fontSize: type.label, fontWeight: '800' }}>{kind}</Text>
              </Focusable>
            ))}
          </View>
          <TextInput value={window.start} onChangeText={(start) => patchWindow(index, { start })} style={input} />
          <TextInput value={window.end} onChangeText={(end) => patchWindow(index, { end })} style={input} />
          <Text style={cream}>Blackouts {window.blackouts.length}</Text>
          <Focusable
            id={`drop-window-${window.id}`}
            row={22 + index}
            col={4}
            label="Remove window"
            onPress={() => setDraft({ ...draft, windows: draft.windows.filter((item) => item.id !== window.id) })}
            style={navyBtn}
          >
            <Text style={whiteText}>Remove window</Text>
          </Focusable>
        </View>
      ))}
      <Focusable
        id="add-window"
        row={28}
        col={1}
        label="Add window"
        onPress={() => {
          const start = new Date().toISOString();
          const end = new Date(Date.now() + 60 * 60 * 1000).toISOString();
          setDraft({
            ...draft,
            windows: [...draft.windows, { id: `window-${draft.windows.length + 1}`, kind: 'vod', start, end, blackouts: [] }],
          });
        }}
        style={navyBtn}
      >
        <Text style={whiteText}>Add window</Text>
      </Focusable>
    </View>
  );
}

function Toggle({ label, on, onPress, row, col }: { label: string; on: boolean; onPress: () => void; row: number; col: number }) {
  return (
    <Focusable id={`toggle-${label}`} row={row} col={col} label={label} onPress={onPress} style={{ backgroundColor: on ? colors.gold : colors.navyMid, alignSelf: 'flex-start' }}>
      <Text style={{ color: on ? colors.navy : colors.white, fontSize: type.label, fontWeight: '800' }}>{label} {on ? 'on' : 'off'}</Text>
    </Focusable>
  );
}

const cream = { color: colors.cream, fontSize: type.label, fontWeight: '700' as const };
const input = {
  minHeight: 48,
  borderRadius: 12,
  borderWidth: 2,
  borderColor: colors.gold,
  backgroundColor: colors.paper,
  color: colors.navy,
  fontSize: type.label,
  paddingHorizontal: 12,
};
const goldBtn = { backgroundColor: colors.gold };
const goldText = { color: colors.navy, fontSize: type.label, fontWeight: '800' as const };
const navyBtn = { backgroundColor: colors.navyMid };
const whiteText = { color: colors.white, fontSize: type.label, fontWeight: '800' as const };
