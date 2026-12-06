'use client'
import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Dialog from '@/components/admin/Dialog'

export type Achievement = {
  id: string
  title: string
  description: string | null
  category: 'student' | 'job' | 'general' | null
  image_url: string | null
  stat_value: number | null
  is_published: boolean
  created_at: string
}

const BUCKET = 'achievements'
const MAX_BYTES = 3 * 1024 * 1024
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp']

const CATEGORIES = [
  { value: 'student', label: 'Students' },
  { value: 'job', label: 'Job seekers' },
  { value: 'general', label: 'General' },
]

const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200'

function storagePath(url: string | null) {
  if (!url) return null
  const marker = `/storage/v1/object/public/${BUCKET}/`
  const i = url.indexOf(marker)
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length))
}

/* ---------- Add / edit popup ---------- */
function EditorDialog({
  row,
  onClose,
  onSaved,
}: {
  row: Achievement | null
  onClose: () => void
  onSaved: (a: Achievement, isNew: boolean) => void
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
    const title = form.get('title')?.toString().trim() ?? ''
    const description = form.get('description')?.toString().trim() || null
    const category = (form.get('category')?.toString() || 'general') as Achievement['category']
    const statRaw = form.get('stat_value')?.toString().trim() ?? ''
    const is_published = form.get('is_published') === 'on'

    if (title.length < 2) return setError('Please enter a title.')
    let stat_value: number | null = null
    if (statRaw !== '') {
      stat_value = Number(statRaw)
      if (!Number.isInteger(stat_value) || stat_value < 0 || stat_value > 1000000)
        return setError('The number must be a whole number between 0 and 1,000,000.')
    }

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
          'Could not upload the photo. Check that the storage SQL from Step 1 was run, then try again.'
        )
      }
      uploadedPath = path
      image_url = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
    }

    const payload = { title, description, category, stat_value, image_url, is_published }
    const res = row
      ? await supabase.from('achievements').update(payload).eq('id', row.id).select().single()
      : await supabase.from('achievements').insert(payload).select().single()

    if (res.error || !res.data) {
      if (uploadedPath) await supabase.storage.from(BUCKET).remove([uploadedPath])
      setBusy(false)
      return setError('Could not save. Please try again.')
    }

    // Remove the old photo from storage if it was replaced or removed
    const oldPath = storagePath(row?.image_url ?? null)
    if (oldPath && (file || removeImage)) {
      await supabase.storage.from(BUCKET).remove([oldPath])
    }

    setBusy(false)
    onSaved(res.data as Achievement, !row)
  }

  return (
    <Dialog title={row ? 'Edit achievement' : 'Add achievement'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div>
          <label htmlFor="a-title" className="mb-1 block text-xs font-medium">
            Title *
          </label>
          <input
            id="a-title"
            name="title"
            defaultValue={row?.title ?? ''}
            maxLength={120}
            className={inputClass}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="a-category" className="mb-1 block text-xs font-medium">
              Category
            </label>
            <select
              id="a-category"
              name="category"
              defaultValue={row?.category ?? 'general'}
              className={inputClass}
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="a-stat" className="mb-1 block text-xs font-medium">
              Number (optional)
            </label>
            <input
              id="a-stat"
              name="stat_value"
              type="number"
              min={0}
              defaultValue={row?.stat_value ?? ''}
              placeholder="e.g. 500"
              className={inputClass}
            />
          </div>
        </div>
        <p className="-mt-2 text-xs text-gray-500">
          With a number, this shows as a counting card (e.g. 500+). Without one, it shows as a
          success story, and only stories show a photo.
        </p>

        <div>
          <label htmlFor="a-desc" className="mb-1 block text-xs font-medium">
            Description
          </label>
          <textarea
            id="a-desc"
            name="description"
            rows={3}
            maxLength={600}
            defaultValue={row?.description ?? ''}
            className={inputClass}
          />
        </div>

        <div>
          <div className="mb-1 text-xs font-medium">Photo (JPG, PNG, or WebP, up to 3 MB)</div>
          {shownImage && (
            <div className="mb-2 overflow-hidden rounded-lg border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={shownImage} alt="Preview" className="h-40 w-full object-cover" />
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
              Remove photo
            </button>
          )}
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="is_published"
            defaultChecked={row?.is_published ?? true}
            className="h-4 w-4 rounded border-gray-300"
          />
          Show on the public Achievements page
        </label>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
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
            {busy ? 'Saving...' : row ? 'Save changes' : 'Add achievement'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

/* ---------- Main ---------- */
export default function AchievementsManager({ initialRows }: { initialRows: Achievement[] }) {
  const supabase = useMemo(() => createClient(), [])
  const [rows, setRows] = useState<Achievement[]>(initialRows)
  const [filter, setFilter] = useState<'all' | 'published' | 'hidden'>('all')
  const [editor, setEditor] = useState<{ row: Achievement | null } | null>(null)
  const [deleting, setDeleting] = useState<Achievement | null>(null)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(t)
  }, [toast])

  const notify = (ok: boolean, text: string) => setToast({ ok, text })

  const visible = rows.filter((r) =>
    filter === 'all' ? true : filter === 'published' ? r.is_published : !r.is_published
  )

  async function togglePublished(row: Achievement) {
    const next = !row.is_published
    setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, is_published: next } : r)))
    const { data, error } = await supabase
      .from('achievements')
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
      .from('achievements')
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
    notify(true, 'Achievement deleted.')
    setDeleting(null)
  }

  return (
    <div className="page-enter">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Achievements</h1>
          <p className="mt-1 text-sm text-gray-600">
            What you add here appears on the public Achievements page.
          </p>
        </div>
        <button
          onClick={() => setEditor({ row: null })}
          className="btn rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white"
        >
          Add achievement
        </button>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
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

      {rows.length === 0 ? (
        <p className="mt-5 rounded-xl border bg-white p-8 text-center text-sm text-gray-500">
          No achievements yet. Use Add achievement to create the first one.
        </p>
      ) : visible.length === 0 ? (
        <p className="mt-5 rounded-xl border bg-white p-8 text-center text-sm text-gray-500">
          Nothing in this view.
        </p>
      ) : (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((a) => (
            <li
              key={a.id}
              className={`flex flex-col overflow-hidden rounded-xl border bg-white shadow-sm transition-shadow hover:shadow-md ${
                a.is_published ? '' : 'opacity-75'
              }`}
            >
              {a.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={a.image_url} alt={a.title} className="h-40 w-full object-cover" />
              ) : (
                <div className="flex h-40 items-center justify-center bg-gray-100 text-sm text-gray-400">
                  No photo
                </div>
              )}
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span>{CATEGORIES.find((c) => c.value === a.category)?.label ?? 'General'}</span>
                  <span>|</span>
                  <span>{a.stat_value !== null ? `Counter: ${a.stat_value}+` : 'Success story'}</span>
                </div>
                <h3 className="mt-1 font-semibold">{a.title}</h3>
                {a.description && (
                  <p className="mt-1 line-clamp-3 text-sm text-gray-600">{a.description}</p>
                )}

                <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                  <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={a.is_published}
                      onChange={() => togglePublished(a)}
                      className="h-4 w-4 rounded border-gray-300"
                    />
                    {a.is_published ? 'Published' : 'Hidden'}
                  </label>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setEditor({ row: a })}
                      className="rounded px-2 py-1 text-sm font-medium text-blue-700 transition hover:bg-blue-50"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setDeleting(a)}
                      className="rounded px-2 py-1 text-sm font-medium text-red-600 transition hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editor && (
        <EditorDialog
          key={editor.row?.id ?? 'new'}
          row={editor.row}
          onClose={() => setEditor(null)}
          onSaved={(saved, isNew) => {
            setRows((rs) =>
              isNew ? [saved, ...rs] : rs.map((r) => (r.id === saved.id ? saved : r))
            )
            setEditor(null)
            notify(true, isNew ? 'Achievement added.' : 'Changes saved.')
          }}
        />
      )}

      {deleting && (
        <Dialog title="Delete achievement?" onClose={() => setDeleting(null)}>
          <p className="mt-2 text-sm text-gray-600">
            This permanently deletes <strong>{deleting.title}</strong> and its photo. To keep
            it but hide it from the website, untick Published instead.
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