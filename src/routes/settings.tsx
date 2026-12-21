import { useQuery } from '@tanstack/react-query';
import { type FormEvent, useEffect, useId, useState } from 'react';
import {
  useAddRoot,
  useDeleteProvider,
  useDeleteRoot,
  useLibraryAction,
  useSaveLibrarySettings,
  useSaveProvider,
  useSaveQuality,
  useTestProvider,
} from '@/api/mutations';
import {
  librarySettingsQuery,
  providersQuery,
  qualityQuery,
  renamePreviewQuery,
  rootFoldersQuery,
  type Schemas,
} from '@/api/queries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Provider = Schemas['Provider'];
type Kind = Schemas['ProviderKind'];
type Implementation =
  'torznab' | 'youtube' | 'qbittorrent' | 'webhook' | 'jellyfin' | 'plex' | 'navidrome';
type Settings = Record<string, string | number | number[]>;

const IMPLEMENTATIONS: Record<Kind, Implementation[]> = {
  indexer: ['torznab', 'youtube'],
  download_client: ['qbittorrent'],
  notifier: ['navidrome', 'jellyfin', 'plex', 'webhook'],
};

const LABELS: Record<Implementation, string> = {
  torznab: 'Torznab (Prowlarr, Jackett)',
  youtube: 'YouTube (yt-dlp)',
  qbittorrent: 'qBittorrent',
  webhook: 'Webhook',
  jellyfin: 'Jellyfin',
  plex: 'Plex',
  navidrome: 'Navidrome (Subsonic)',
};

interface Field {
  key: string;
  label: string;
  type?: 'password' | 'number';
  placeholder?: string;
  hint?: string;
}

const FIELDS: Record<Implementation, Field[]> = {
  torznab: [
    {
      key: 'url',
      label: 'URL',
      placeholder: 'http://prowlarr:9696/1/',
      hint: 'The /api suffix is added automatically.',
    },
    { key: 'api_key', label: 'API key', type: 'password' },
  ],
  youtube: [{ key: 'max_results', label: 'Results per track', type: 'number' }],
  qbittorrent: [
    { key: 'url', label: 'URL', placeholder: 'http://qbittorrent:8080' },
    { key: 'username', label: 'Username' },
    { key: 'password', label: 'Password', type: 'password' },
    { key: 'category', label: 'Category' },
    {
      key: 'save_path',
      label: 'Save path',
      placeholder: '/data/torrents/music',
      hint: 'As qBittorrent sees it; empty uses the category default.',
    },
  ],
  webhook: [
    {
      key: 'url',
      label: 'URL',
      placeholder: 'https://example.com/hook',
      hint: 'Receives a JSON POST: {"event", "message", "request_id"}.',
    },
  ],
  jellyfin: [
    { key: 'url', label: 'URL', placeholder: 'http://jellyfin:8096' },
    { key: 'api_key', label: 'API key', type: 'password' },
  ],
  plex: [
    { key: 'url', label: 'URL', placeholder: 'http://plex:32400' },
    { key: 'token', label: 'Token', type: 'password' },
  ],
  navidrome: [
    { key: 'url', label: 'URL', placeholder: 'http://navidrome:4533' },
    { key: 'username', label: 'Username' },
    { key: 'password', label: 'Password', type: 'password' },
  ],
};

const DEFAULTS: Record<Implementation, Settings> = {
  torznab: { url: '', api_key: '' },
  youtube: { max_results: 8 },
  qbittorrent: { url: '', username: '', password: '', category: 'fanfarr', save_path: '' },
  webhook: { url: '' },
  jellyfin: { url: '', api_key: '' },
  plex: { url: '', token: '' },
  navidrome: { url: '', username: '', password: '' },
};

const EMPTY: Record<Kind, string> = {
  indexer: 'No indexer yet. Add Prowlarr or Jackett (Torznab), or YouTube.',
  download_client: 'No download client yet. Add qBittorrent to download torrents.',
  notifier: 'No notification yet. Add your media server to rescan it after each import.',
};

export function SettingsPage() {
  return (
    <section className="max-w-3xl space-y-10">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <RootFolderSection />
      <ProviderSection kind="indexer" title="Indexers" />
      <ProviderSection kind="download_client" title="Download clients" />
      <QualitySection />
      <NamingSection />
      <ProviderSection kind="notifier" title="Notifications" />
    </section>
  );
}

function ProviderSection({ kind, title }: { kind: Kind; title: string }) {
  const providers = useQuery(providersQuery);
  const remove = useDeleteProvider();
  const [editing, setEditing] = useState<Provider | 'new' | null>(null);
  const items = providers.data?.filter((p) => p.kind === kind) ?? [];

  return (
    <section aria-label={title} className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{title}</h2>
        <Button size="sm" variant="outline" onClick={() => setEditing('new')}>
          Add
        </Button>
      </div>
      {items.length === 0 && editing === null && (
        <p className="text-sm text-muted-foreground">{EMPTY[kind]}</p>
      )}
      <ul className="divide-y divide-border">
        {items.map((p) => (
          <li key={p.id} className="flex items-center gap-3 py-2">
            <div className="min-w-0 flex-1">
              <p className="font-medium">
                {p.name}{' '}
                {!p.enabled && <span className="text-xs text-muted-foreground">(disabled)</span>}
              </p>
              <p className="text-sm text-muted-foreground">
                {LABELS[p.implementation as Implementation] ?? p.implementation} · priority{' '}
                {p.priority}
              </p>
            </div>
            <Button size="sm" variant="ghost" onClick={() => setEditing(p)}>
              Edit
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => remove.mutate(p.id)}
              aria-label={`Delete ${p.name}`}
            >
              Delete
            </Button>
          </li>
        ))}
      </ul>
      {editing !== null && (
        <ProviderForm
          kind={kind}
          provider={editing === 'new' ? undefined : editing}
          onDone={() => setEditing(null)}
        />
      )}
    </section>
  );
}

function ProviderForm({
  kind,
  provider,
  onDone,
}: {
  kind: Kind;
  provider: Provider | undefined;
  onDone: () => void;
}) {
  const id = useId();
  const firstImpl = IMPLEMENTATIONS[kind][0] as Implementation;
  const [implementation, setImplementation] = useState<Implementation>(
    (provider?.implementation as Implementation | undefined) ?? firstImpl,
  );
  const [name, setName] = useState(provider?.name ?? '');
  const [enabled, setEnabled] = useState(provider?.enabled ?? true);
  const [priority, setPriority] = useState(provider?.priority ?? 25);
  const [settings, setSettings] = useState<Settings>(
    (provider?.settings as Settings | undefined) ?? DEFAULTS[implementation],
  );
  const save = useSaveProvider();
  const test = useTestProvider();

  const body = () => ({ ...settings, implementation });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.mutate(
      {
        ...(provider && { id: provider.id }),
        body: { kind, name, enabled, priority, settings: body() },
      },
      { onSuccess: onDone },
    );
  };

  return (
    <form
      onSubmit={submit}
      className="space-y-3 rounded-lg border border-border p-4"
      aria-label="Provider settings"
    >
      {!provider && IMPLEMENTATIONS[kind].length > 1 && (
        <div className="space-y-1">
          <label htmlFor={`${id}-impl`} className="text-sm font-medium">
            Type
          </label>
          <select
            id={`${id}-impl`}
            className="h-9 w-full rounded-md border border-border bg-transparent px-2 text-sm"
            value={implementation}
            onChange={(e) => {
              const next = e.target.value as Implementation;
              setImplementation(next);
              setSettings(DEFAULTS[next]);
            }}
          >
            {IMPLEMENTATIONS[kind].map((impl) => (
              <option key={impl} value={impl}>
                {LABELS[impl]}
              </option>
            ))}
          </select>
        </div>
      )}
      <LabeledInput id={`${id}-name`} label="Name" value={name} onChange={setName} required />
      {FIELDS[implementation].map((field) => (
        <LabeledInput
          key={field.key}
          id={`${id}-${field.key}`}
          label={field.label}
          type={field.type ?? 'text'}
          placeholder={field.placeholder}
          hint={field.hint}
          value={String(settings[field.key] ?? '')}
          onChange={(value) =>
            setSettings((s) => ({
              ...s,
              [field.key]: field.type === 'number' ? Number(value) : value,
            }))
          }
        />
      ))}
      <div className="flex gap-6">
        <LabeledInput
          id={`${id}-priority`}
          label="Priority"
          type="number"
          value={String(priority)}
          onChange={(v) => setPriority(Number(v))}
        />
        <label className="flex items-center gap-2 pt-6 text-sm">
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
          Enabled
        </label>
      </div>
      {(save.error ?? test.error) && (
        <p role="alert" className="text-sm text-destructive">
          {(save.error ?? test.error)?.message}
        </p>
      )}
      {test.data && <p className="text-sm text-emerald-600">Connected: {test.data.message}</p>}
      <div className="flex gap-2">
        <Button type="submit" disabled={save.isPending}>
          Save
        </Button>
        <Button
          variant="outline"
          disabled={test.isPending}
          onClick={() =>
            test.mutate({ ...(provider && { id: provider.id }), kind, settings: body() })
          }
        >
          Test
        </Button>
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function LabeledInput(props: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string | undefined;
  hint?: string | undefined;
  required?: boolean;
}) {
  return (
    <div className="flex-1 space-y-1">
      <label htmlFor={props.id} className="text-sm font-medium">
        {props.label}
      </label>
      <Input
        id={props.id}
        type={props.type ?? 'text'}
        placeholder={props.placeholder}
        value={props.value}
        required={props.required}
        onChange={(e) => props.onChange(e.target.value)}
      />
      {props.hint && <p className="text-xs text-muted-foreground">{props.hint}</p>}
    </div>
  );
}

const ALL_FORMATS: Schemas['AudioFormat'][] = [
  'flac_24',
  'flac',
  'alac',
  'mp3_v0',
  'mp3_320',
  'mp3',
  'opus',
  'aac',
  'unknown',
];
const FORMAT_LABELS: Record<Schemas['AudioFormat'], string> = {
  flac_24: 'FLAC 24-bit',
  flac: 'FLAC',
  alac: 'ALAC',
  mp3_v0: 'MP3 V0',
  mp3_320: 'MP3 320',
  mp3: 'MP3 (other)',
  opus: 'Opus (YouTube)',
  aac: 'AAC',
  unknown: 'Unknown',
};

function QualitySection() {
  const quality = useQuery(qualityQuery);
  const save = useSaveQuality();
  const [draft, setDraft] = useState<Schemas['QualityProfileBody'] | null>(null);
  useEffect(() => {
    if (quality.data && draft === null) setDraft(quality.data);
  }, [quality.data, draft]);
  if (!draft) return null;

  const move = (index: number, by: number) => {
    const formats = [...draft.formats];
    const [item] = formats.splice(index, 1);
    if (item === undefined) return;
    formats.splice(index + by, 0, item);
    setDraft({ ...draft, formats });
  };
  const toggle = (format: Schemas['AudioFormat']) =>
    setDraft({
      ...draft,
      formats: draft.formats.includes(format)
        ? draft.formats.filter((f) => f !== format)
        : [...draft.formats, format],
    });

  return (
    <section aria-label="Quality profile" className="space-y-3">
      <h2 className="text-lg font-semibold">Quality profile</h2>
      <p className="text-sm text-muted-foreground">
        Accepted formats, best first. Candidates in other formats are rejected.
      </p>
      <ol className="max-w-sm space-y-1">
        {draft.formats.map((f, i) => (
          <li
            key={f}
            className="flex items-center gap-2 rounded-md border border-border px-3 py-1 text-sm"
          >
            <span className="flex-1">
              {i + 1}. {FORMAT_LABELS[f]}
            </span>
            <Button
              size="sm"
              variant="ghost"
              disabled={i === 0}
              onClick={() => move(i, -1)}
              aria-label={`Move ${FORMAT_LABELS[f]} up`}
            >
              ↑
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={i === draft.formats.length - 1}
              onClick={() => move(i, 1)}
              aria-label={`Move ${FORMAT_LABELS[f]} down`}
            >
              ↓
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => toggle(f)}
              aria-label={`Remove ${FORMAT_LABELS[f]}`}
            >
              ✕
            </Button>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-1">
        {ALL_FORMATS.filter((f) => !draft.formats.includes(f)).map((f) => (
          <Button key={f} size="sm" variant="outline" onClick={() => toggle(f)}>
            + {FORMAT_LABELS[f]}
          </Button>
        ))}
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={draft.allow_youtube}
          onChange={(e) => setDraft({ ...draft, allow_youtube: e.target.checked })}
        />
        Fall back to YouTube for tracks torrents cannot provide
      </label>
      <div className="flex max-w-sm gap-4">
        <LabeledInput
          id="min-seeders"
          label="Minimum seeders"
          type="number"
          value={String(draft.min_seeders)}
          onChange={(v) => setDraft({ ...draft, min_seeders: Number(v) })}
        />
        <LabeledInput
          id="threshold"
          label="Auto-grab score (0–100)"
          type="number"
          value={String(draft.auto_grab_threshold)}
          onChange={(v) => setDraft({ ...draft, auto_grab_threshold: Number(v) })}
        />
      </div>
      {save.error && (
        <p role="alert" className="text-sm text-destructive">
          {save.error.message}
        </p>
      )}
      {save.isSuccess && <p className="text-sm text-emerald-600">Saved.</p>}
      <Button onClick={() => save.mutate(draft)} disabled={save.isPending}>
        Save quality profile
      </Button>
    </section>
  );
}

function RootFolderSection() {
  const roots = useQuery(rootFoldersQuery);
  const add = useAddRoot();
  const remove = useDeleteRoot();
  const [path, setPath] = useState('');
  return (
    <section aria-label="Root folders" className="space-y-3">
      <h2 className="text-lg font-semibold">Library root folders</h2>
      <p className="text-sm text-muted-foreground">
        Where imported music goes, as the fanfarr container sees it. Put it on the same volume as
        the download folders.
      </p>
      <ul className="divide-y divide-border">
        {roots.data?.map((r) => (
          <li key={r.id} className="flex items-center gap-3 py-2">
            <span className="min-w-0 flex-1 truncate font-mono text-sm">{r.path}</span>
            {!r.accessible && <span className="text-xs text-destructive">not accessible</span>}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => remove.mutate(r.id)}
              aria-label={`Remove ${r.path}`}
            >
              Remove
            </Button>
          </li>
        ))}
      </ul>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          add.mutate(path, { onSuccess: () => setPath('') });
        }}
      >
        <label htmlFor="root-path" className="sr-only">
          Folder path
        </label>
        <Input
          id="root-path"
          value={path}
          onChange={(e) => setPath(e.target.value)}
          placeholder="/data/media/music"
        />
        <Button
          type="submit"
          variant="outline"
          className="shrink-0"
          disabled={!path || add.isPending}
        >
          Add folder
        </Button>
      </form>
      {add.error && (
        <p role="alert" className="text-sm text-destructive">
          {add.error.message}
        </p>
      )}
    </section>
  );
}

function NamingSection() {
  const settings = useQuery(librarySettingsQuery);
  const save = useSaveLibrarySettings();
  const [draft, setDraft] = useState<Schemas['LibrarySettingsBody'] | null>(null);
  useEffect(() => {
    if (settings.data && draft === null) setDraft(settings.data);
  }, [settings.data, draft]);
  if (!draft) return null;
  return (
    <section aria-label="Naming and tagging" className="space-y-3">
      <h2 className="text-lg font-semibold">Naming and tagging</h2>
      <LabeledInput
        id="template"
        label="Naming template"
        value={draft.template}
        onChange={(template) => setDraft({ ...draft, template })}
        hint="Tokens: {album_artist} {artist} {album} {year} {title} {track:02} {disc} {disc_prefix} {release_type}. Use / for folders."
      />
      {settings.data?.example && (
        <p className="text-sm">
          Example:{' '}
          <code className="rounded bg-muted px-1 py-0.5 text-xs">{settings.data.example}</code>
        </p>
      )}
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={draft.retag}
          onChange={(e) => setDraft({ ...draft, retag: e.target.checked })}
        />
        Rewrite tags and embed cover art from MusicBrainz (torrent files are copied, not hardlinked)
      </label>
      <LabeledInput
        id="acoustid"
        label="AcoustID API key"
        type="password"
        value={draft.acoustid_api_key}
        onChange={(acoustid_api_key) => setDraft({ ...draft, acoustid_api_key })}
        hint="Optional. Enables fingerprint matching for files that cannot be identified otherwise."
      />
      {save.error && (
        <p role="alert" className="text-sm text-destructive">
          {save.error.message}
        </p>
      )}
      <Button
        onClick={() => save.mutate(draft, { onSuccess: (data) => setDraft(data) })}
        disabled={save.isPending}
      >
        Save naming settings
      </Button>
      <RenamePreview />
    </section>
  );
}

function RenamePreview() {
  const preview = useQuery(renamePreviewQuery);
  const action = useLibraryAction();
  if (!preview.data?.length) {
    return <p className="text-sm text-muted-foreground">All library files follow the template.</p>;
  }
  return (
    <div className="space-y-2 rounded-lg border border-border p-3">
      <p className="text-sm font-medium">{preview.data.length} file(s) would be renamed:</p>
      <ul className="max-h-60 space-y-1 overflow-auto font-mono text-xs">
        {preview.data.map((item) => (
          <li key={item.file_id}>
            <span className="text-muted-foreground line-through">{item.from}</span>
            <br />→ {item.to}
          </li>
        ))}
      </ul>
      <Button size="sm" disabled={action.isPending} onClick={() => action.mutate('rename')}>
        Rename files
      </Button>
    </div>
  );
}
