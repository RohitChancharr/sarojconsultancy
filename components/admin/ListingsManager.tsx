'use client'
import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Dialog from '@/components/admin/Dialog'
import {
  listingConfigs,
  indiaToday,
  type ListingConfig,
  type ListingKind,
  type ListingRow,
} from '@/lib/listings'

const BUCKET = 'listings'
const MAX_BYTES = 3 * 1024 * 1024
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp']

const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200'

function storagePath(url: string | null) {
  if (!url) return null
  const marker = `/storage/v1/object/public/${BUCKET}/`
  const i = url.indexOf(marker)
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length))
}

const text = (v: string | boolean | null | undefined) =>
  typeof v === 'string' ? v : ''

/* ---------- Add / edit popup ---------- */
function Editor({
  cfg,
  row,
  onClose,
  onSaved,
}: {
  cfg: ListingConfig
  row: ListingRow | null
  onClose: () => void
  onSaved: (r: ListingRow, isNew: boolean) => void
}) {
  const supabase = useMemo(() => createClient(), [])
  const [file, setFile] = useState<File | null>(null)
  const [removeImage, setRemoveImage] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const shownImage = preview ?? (removeImage ? null : row?.image_url ?? null)

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    if (!ALLOWED.includes(f.type)) {
      setError('Please use a JPG, PNG, or WebP image.')
      e.target.value = ''
      return
    }
    if (f.size > MAX_BYTES) {
      setError('That image is larger than 3 MB. Please choose a smaller one.')
      e.target.value = ''
      return
    }
    setError('')
    setFile(f)
    setRemoveImage(false)
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    const form = new FormData(e.currentTarget)
    const payload: Record<string, string | boolean | null> = {}

    for (const f of cfg.fields) {
      const raw = form.get(f.key)?.toString().trim() ?? ''
      if (f.required && raw.length < 2) return setError(`Please enter the ${f.label.toLowerCase()}.`)
      if (f.type === 'url' && raw && !/^https?:\/\/\S+$/i.test(raw))
        return setError(`${f.label} must start with http:// or https://`)
      if (f.type === 'date' && raw && !/^\d{4}-\d{2}-\d{2}$/.test(raw))
        return setError(`Please choose a valid date for "${f.label}".`)
      payload[f.key] = raw === '' ? null : raw
    }
    payload.is_published = form.get('is_published') === 'on'

    setBusy(true)
    let image_url = removeImage ? null : row?.image_url ?? null
    let uploadedPath: string | null = null

    if (file) {
      const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
      const path = `${crypto.randomUUID()}.${ext}`
      const { error: upErr } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, { contentType: file.type, cacheControl: '31536000' })
      if (upErr) {
        setBusy(false)
        return setError(
          'Could not upload the image. Check that the storage SQL from Step 1 was run, then try again.'
        )
      }
      uploadedPath = path
      image_url = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
    }

    const body = { ...payload, image_url }
    const res = row
      ? await supabase.from(cfg.table).update(body).eq('id', row.id).select().single()
      : await supabase.from(cfg.table).insert(body).select().single()

    if (res.error || !res.data) {
      if (uploadedPath) await supabase.storage.from(BUCKET).remove([uploadedPath])
      setBusy(false)
      return setError('Could not save. Please check the details and try again.')
    }

    const oldPath = storagePath(row?.image_url ?? null)
    if (oldPath && (file || removeImage)) {
      await supabase.storage.from(BUCKET).remove([oldPath])
    }

    setBusy(false)
    onSaved(res.data as ListingRow, !row)
  }

  return (
    <Dialog title={row ? `Edit ${cfg.singular}` : `Add ${cfg.singular}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="mt-4 grid gap-4 sm:grid-cols-2">
        {cfg.fields.map((f) => {
          const value = row ? text(row[f.key]) : ''
          const common = {
            id: `f-${f.key}`,
            name: f.key,
            defaultValue: value,
            className: inputClass,
          }
          return (
            <div key={f.key} className={f.wide ? 'sm:col-span-2' : ''}>
              <label htmlFor={`f-${f.key}`} className="mb-1 block text-xs font-medium">
                {f.label}
                {f.required ? ' *' : ''}
              </label>
              {f.type === 'textarea' ? (
                <textarea {...common} rows={5} maxLength={f.max ?? 2000} placeholder={f.placeholder} />
              ) : f.type === 'select' ? (
                <select {...common}>
                  <option value="">Not specified</option>
                  {f.options?.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  {...common}
                  type={f.type === 'date' ? 'date' : 'text'}
                  inputMode={f.type === 'url' ? 'url' : undefined}
                  maxLength={f.max ?? 200}
                  placeholder={f.placeholder}
                />
              )}
            </div>
          )
        })}

        <div className="sm:col-span-2">
          <div className="mb-1 text-xs font-medium">
            {cfg.imageLabel} (JPG, PNG, or WebP, up to 3 MB)
          </div>
          {shownImage && (
            <div className="mb-2 flex h-40 items-center justify-center overflow-hidden rounded-lg border bg-gray-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={shownImage}
                alt="Preview"
                className={`h-full w-full ${
                  cfg.imageFit === 'contain' ? 'object-contain p-3' : 'object-cover'
                }`}
              />
            </div>
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={onPick}
            className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-blue-700 hover:file:bg-blue-100"
          />
          {(row?.image_url || file) && !removeImage && (
            <button
              type="button"
              onClick={() => {
                setFile(null)
                setRemoveImage(true)
              }}
              className="mt-2 text-xs font-medium text-red-600"
            >
              Remove image
            </button>
          )}
        </div>

        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input
            type="checkbox"
            name="is_published"
            defaultChecked={row?.is_published ?? true}
            className="h-4 w-4 rounded border-gray-300"
          />
          Show on the public website
        </label>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 sm:col-span-2">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 sm:col-span-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="btn rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {busy ? 'Saving...' : row ? 'Save changes' : `Add ${cfg.singular}`}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

/* ---------- Main ---------- */
export default function ListingsManager({
  kind,
  initialRows,
}: {
  kind: ListingKind
  initialRows: ListingRow[]
}) {
  const cfg = listingConfigs[kind]
  const supabase = useMemo(() => createClient(), [])
  const today = indiaToday()

  const [rows, setRows] = useState<ListingRow[]>(initialRows)
  const [filter, setFilter] = useState<'all' | 'published' | 'hidden'>('all')
  const [query, setQuery] = useState('')
  const [editor, setEditor] = useState<{ row: ListingRow | null } | null>(null)
  const [deleting, setDeleting] = useState<ListingRow | null>(null)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(t)
  }, [toast])

  const notify = (ok: boolean, msg: string) => setToast({ ok, text: msg })

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return rows.filter((r) => {
      if (filter === 'published' && !r.is_published) return false
      if (filter === 'hidden' && r.is_published) return false
      if (!q) return true
      return cfg.fields
        .map((f) => text(r[f.key]))
        .join(' ')
        .toLowerCase()
        .includes(q)
    })
  }, [rows, filter, query, cfg])

  async function togglePublished(row: ListingRow) {
    const next = !row.is_published
    setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, is_published: next } : r)))
    const { data, error } = await supabase
      .from(cfg.table)
      .update({ is_published: next })
      .eq('id', row.id)
      .select('id')
    if (error || !data?.length) {
      setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, is_published: !next } : r)))
      notify(false, 'Could not update. Please try again.')
    }
  }

  async function confirmDelete() {
    if (!deleting) return
    setBusy(true)
    const { data, error } = await supabase
      .from(cfg.table)
      .delete()
      .eq('id', deleting.id)
      .select('id')
    if (error || !data?.length) {
      setBusy(false)
      notify(false, 'Could not delete. Please try again.')
      return
    }
    const path = storagePath(deleting.image_url)
    if (path) await supabase.storage.from(BUCKET).remove([path])
    setBusy(false)
    setRows((rs) => rs.filter((r) => r.id !== deleting.id))
    notify(true, `Deleted.`)
    setDeleting(null)
  }

  return (
    <div className="page-enter">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{cfg.title}</h1>
          <p className="mt-1 text-sm text-gray-600">
            {cfg.intro}{' '}
            <a
              href={cfg.publicPath}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-700"
            >
              View public page
            </a>
          </p>
        </div>
        <button
          onClick={() => setEditor({ row: null })}
          className="btn rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white"
        >
          Add {cfg.singular}
        </button>
      </div>

      <div className="mt-5 space-y-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${cfg.title.toLowerCase()}`}
          aria-label={`Search ${cfg.title}`}
          className={`${inputClass} sm:max-w-sm`}
        />
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['all', `All (${rows.length})`],
              ['published', `Published (${rows.filter((r) => r.is_published).length})`],
              ['hidden', `Hidden (${rows.filter((r) => !r.is_published).length})`],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              aria-pressed={filter === value}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-all duration-200 active:scale-95 ${
                filter === value
                  ? 'border-blue-700 bg-blue-700 text-white'
                  : 'border-gray-300 bg-white text-gray-700 hover:border-blue-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="mt-5 rounded-xl border bg-white p-8 text-center text-sm text-gray-500">
          Nothing here yet. Use Add {cfg.singular} to create the first one.
        </p>
      ) : visible.length === 0 ? (
        <p className="mt-5 rounded-xl border bg-white p-8 text-center text-sm text-gray-500">
          No matches.
        </p>
      ) : (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((r) => {
            const closed =
              kind === 'vacancies' && text(r.last_date) !== '' && text(r.last_date) < today
            const meta = cfg.metaKeys.map((k) => text(r[k])).filter(Boolean).join(' | ')
            return (
              <li
                key={r.id}
                className={`flex flex-col overflow-hidden rounded-xl border bg-white shadow-sm transition-shadow hover:shadow-md ${
                  r.is_published ? '' : 'opacity-75'
                }`}
              >
                {r.image_url ? (
                  <div className="flex h-40 items-center justify-center bg-gray-50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={r.image_url}
                      alt={text(r[cfg.titleKey])}
                      className={`h-full w-full ${
                        cfg.imageFit === 'contain' ? 'object-contain p-4' : 'object-cover'
                      }`}
                    />
                  </div>
                ) : (
                  <div className="flex h-40 items-center justify-center bg-gray-100 text-sm text-gray-400">
                    No image
                  </div>
                )}
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="font-semibold">{text(r[cfg.titleKey])}</h3>
                  {text(r[cfg.subtitleKey]) && (
                    <p className="text-sm text-gray-600">{text(r[cfg.subtitleKey])}</p>
                  )}
                  {meta && <p className="mt-1 text-xs text-gray-500">{meta}</p>}
                  {text(r.last_date) && (
                    <p
                      className={`mt-1 text-xs font-medium ${
                        closed ? 'text-red-600' : 'text-gray-500'
                      }`}
                    >
                      {closed ? 'Closed on ' : 'Last date: '}
                      {text(r.last_date)}
                      {closed ? ' (hidden from the website)' : ''}
                    </p>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                    <label className="flex cursor-pointer items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={r.is_published}
                        onChange={() => togglePublished(r)}
                        className="h-4 w-4 rounded border-gray-300"
                      />
                      {r.is_published ? 'Published' : 'Hidden'}
                    </label>
                    <div className="flex gap-1">
                      <button
                        onClick={() => setEditor({ row: r })}
                        className="rounded px-2 py-1 text-sm font-medium text-blue-700 transition hover:bg-blue-50"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setDeleting(r)}
                        className="rounded px-2 py-1 text-sm font-medium text-red-600 transition hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {editor && (
        <Editor
          key={editor.row?.id ?? 'new'}
          cfg={cfg}
          row={editor.row}
          onClose={() => setEditor(null)}
          onSaved={(saved, isNew) => {
            setRows((rs) =>
              isNew ? [saved, ...rs] : rs.map((r) => (r.id === saved.id ? saved : r))
            )
            setEditor(null)
            notify(true, isNew ? `${cfg.singular} added.` : 'Changes saved.')
          }}
        />
      )}

      {deleting && (
        <Dialog title={`Delete ${cfg.singular}?`} onClose={() => setDeleting(null)}>
          <p className="mt-2 text-sm text-gray-600">
            This permanently deletes <strong>{text(deleting[cfg.titleKey])}</strong> and its image.
            To keep it but hide it from the website, untick Published instead.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <button
              onClick={() => setDeleting(null)}
              className="rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-gray-50"
            >
              Keep it
            </button>
            <button
              onClick={confirmDelete}
              disabled={busy}
              className="btn rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {busy ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </Dialog>
      )}

      {toast && (
        <div
          role="status"
          className={`pop-in fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-lg px-4 py-2.5 text-sm font-medium text-white shadow-lg ${
            toast.ok ? 'bg-green-700' : 'bg-red-700'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  )
}