'use client'
import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { PEOPLE, getStatuses, type PeopleKind, type PersonRow } from '@/lib/people'

const PAGE_SIZE = 15

const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200'

const tone: Record<string, string> = {
  new: 'border-blue-200 bg-blue-50 text-blue-800',
  contacted: 'border-amber-200 bg-amber-50 text-amber-800',
  counselling_done: 'border-purple-200 bg-purple-50 text-purple-800',
  in_process: 'border-indigo-200 bg-indigo-50 text-indigo-800',
  completed: 'border-green-200 bg-green-50 text-green-800',
}

type ModalState = { mode: 'add' } | { mode: 'edit'; row: PersonRow } | null
type ToastState = { ok: boolean; text: string } | null

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  })
}

function show(v: string | number | null | undefined, key = '') {
  if (v === null || v === undefined || v === '') return '-'
  return key === 'experience_years' ? `${v} yrs` : String(v)
}

function Dialog({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: React.ReactNode
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="pop-in max-h-[90vh] w-full overflow-y-auto rounded-t-2xl bg-white p-6 shadow-xl sm:max-w-xl sm:rounded-2xl"
      >
        <h2 className="text-lg font-semibold">{title}</h2>
        {children}
      </div>
    </div>
  )
}

export default function PeopleManager({
  kind,
  initialRows,
}: {
  kind: PeopleKind
  initialRows: PersonRow[]
}) {
  const cfg = PEOPLE[kind]
  const statuses = getStatuses(kind)
  const supabase = useMemo(() => createClient(), [])

  const [rows, setRows] = useState<PersonRow[]>(initialRows)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(0)
  const [modal, setModal] = useState<ModalState>(null)
  const [deleting, setDeleting] = useState<PersonRow | null>(null)
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState('')
  const [toast, setToast] = useState<ToastState>(null)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(t)
  }, [toast])

  const detailFields = cfg.fields.filter(
    (f) => !['name', 'phone', 'email', 'notes'].includes(f.key)
  )

  const counts = useMemo(() => {
    const c: Record<string, number> = {}
    rows.forEach((r) => {
      c[r.status] = (c[r.status] ?? 0) + 1
    })
    return c
  }, [rows])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return rows.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false
      if (!q) return true
      const hay = [r.name, r.phone, r.email, r.notes, ...cfg.fields.map((f) => r[f.key])]
        .filter((v) => v !== null && v !== undefined)
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })
  }, [rows, query, statusFilter, cfg])

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pages - 1)
  const visible = filtered.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE)

  function notify(ok: boolean, text: string) {
    setToast({ ok, text })
  }

  async function changeStatus(row: PersonRow, status: string) {
    const previous = row.status
    setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, status } : r)))
    const { data, error } = await supabase
      .from(cfg.table)
      .update({ status })
      .eq('id', row.id)
      .select('id')
    if (error || !data?.length) {
      setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, status: previous } : r)))
      notify(false, 'Could not update the status. Please try again.')
    }
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!modal) return
    setFormError('')

    const form = new FormData(e.currentTarget)
    const payload: Record<string, string | number | null> = {}
    for (const f of cfg.fields) {
      const raw = form.get(f.key)?.toString().trim() ?? ''
      if (f.type === 'number') payload[f.key] = raw === '' ? null : Number(raw)
      else payload[f.key] = raw === '' ? null : raw
    }
    payload.status = form.get('status')?.toString() || 'new'

    if (!payload.name || String(payload.name).length < 2)
      return setFormError('Please enter the full name.')
    if (!/^[0-9+\-\s]{10,15}$/.test(String(payload.phone ?? '')))
      return setFormError('Please enter a valid phone number.')
    if (
      payload.experience_years !== undefined &&
      payload.experience_years !== null &&
      (Number.isNaN(payload.experience_years) ||
        Number(payload.experience_years) < 0 ||
        Number(payload.experience_years) > 50)
    )
      return setFormError('Experience must be between 0 and 50 years.')

    setBusy(true)
    if (modal.mode === 'edit') {
      const { data, error } = await supabase
        .from(cfg.table)
        .update(payload)
        .eq('id', modal.row.id)
        .select()
        .single()
      setBusy(false)
      if (error || !data) return setFormError('Could not save changes. Please try again.')
      setRows((rs) => rs.map((r) => (r.id === modal.row.id ? (data as PersonRow) : r)))
      notify(true, 'Changes saved.')
    } else {
      const { data, error } = await supabase.from(cfg.table).insert(payload).select().single()
      setBusy(false)
      if (error || !data) return setFormError('Could not add. Please try again.')
      setRows((rs) => [data as PersonRow, ...rs])
      notify(true, `${payload.name} added.`)
    }
    setModal(null)
  }

  async function confirmDelete() {
    if (!deleting) return
    setBusy(true)
    const { data, error } = await supabase
      .from(cfg.table)
      .delete()
      .eq('id', deleting.id)
      .select('id')
    setBusy(false)
    if (error || !data?.length) {
      notify(false, 'Could not delete. Please try again.')
      return
    }
    setRows((rs) => rs.filter((r) => r.id !== deleting.id))
    notify(true, `${deleting.name} deleted.`)
    setDeleting(null)
  }

  async function exportExcel() {
    const XLSX = await import('xlsx')
    const data = filtered.map((r) => {
      const o: Record<string, string | number> = {}
      cfg.fields.forEach((f) => {
        o[f.label.replace(' *', '')] = r[f.key] ?? ''
      })
      o['Status'] = statuses.find((s) => s.value === r.status)?.label ?? r.status
      o['Added on'] = fmtDate(r.created_at)
      return o
    })
    const ws = XLSX.utils.json_to_sheet(data)
    const keys = Object.keys(data[0] ?? {})
    ws['!cols'] = keys.map((k) => ({
      wch: Math.min(40, Math.max(k.length, ...data.map((d) => String(d[k] ?? '').length)) + 2),
    }))
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, cfg.title)
    XLSX.writeFile(wb, `${cfg.table}-${new Date().toISOString().slice(0, 10)}.xlsx`)
  }

  const editing = modal?.mode === 'edit' ? modal.row : null

  return (
    <div className="page-enter">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{cfg.title}</h1>
          <p className="mt-1 text-sm text-gray-600">
            Showing {filtered.length} of {rows.length}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={exportExcel}
            disabled={filtered.length === 0}
            className="btn rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:border-blue-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Export Excel
          </button>
          <button
            onClick={() => {
              setFormError('')
              setModal({ mode: 'add' })
            }}
            className="btn rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white"
          >
            Add {cfg.singular}
          </button>
        </div>
      </div>

      {/* Search + status chips */}
      <div className="mt-5 space-y-3">
        <label htmlFor="search" className="sr-only">
          Search {cfg.title}
        </label>
        <input
          id="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setPage(0)
          }}
          placeholder="Search by name, phone, email, or any detail"
          className={`${inputClass} sm:max-w-md`}
        />
        <div className="flex flex-wrap gap-2">
          {[{ value: 'all', label: 'All' }, ...statuses].map((s) => {
            const count = s.value === 'all' ? rows.length : counts[s.value] ?? 0
            const active = statusFilter === s.value
            return (
              <button
                key={s.value}
                onClick={() => {
                  setStatusFilter(s.value)
                  setPage(0)
                }}
                aria-pressed={active}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-all duration-200 active:scale-95 ${
                  active
                    ? 'border-blue-700 bg-blue-700 text-white'
                    : 'border-gray-300 bg-white text-gray-700 hover:border-blue-400'
                }`}
              >
                {s.label} ({count})
              </button>
            )
          })}
        </div>
      </div>

      {/* Table */}
      <div className="mt-5 overflow-hidden rounded-xl border bg-white shadow-sm">
        {rows.length === 0 ? (
          <p className="p-8 text-center text-sm text-gray-500">
            No {cfg.title.toLowerCase()} yet. Inquiries from the website appear here, or use
            the Add button.
          </p>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-500">
            No matches for your search or filter.
            <button
              onClick={() => {
                setQuery('')
                setStatusFilter('all')
              }}
              className="ml-2 font-medium text-blue-700"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b bg-gray-50 text-xs text-gray-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Contact</th>
                  {detailFields.map((f) => (
                    <th key={f.key} className="hidden px-4 py-3 font-medium lg:table-cell">
                      {f.label}
                    </th>
                  ))}
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {visible.map((r) => (
                  <tr key={r.id} className="transition-colors hover:bg-blue-50/40">
                    <td className="px-4 py-3 align-top">
                      <div className="font-medium">{r.name}</div>
                      <div className="text-xs text-gray-500">Added {fmtDate(r.created_at)}</div>
                      <div className="mt-1 text-xs text-gray-500 lg:hidden">
                        {detailFields
                          .map((f) => show(r[f.key], f.key))
                          .filter((v) => v !== '-')
                          .join(' | ')}
                      </div>
                      {r.notes && (
                        <div
                          className="mt-1 max-w-[16rem] truncate text-xs italic text-gray-500"
                          title={r.notes}
                        >
                          {r.notes}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <a href={`tel:${r.phone}`} className="font-medium text-blue-700">
                        {r.phone}
                      </a>
                      <div className="max-w-[12rem] truncate text-xs text-gray-500">
                        {r.email ?? '-'}
                      </div>
                    </td>
                    {detailFields.map((f) => (
                      <td key={f.key} className="hidden px-4 py-3 align-top lg:table-cell">
                        {show(r[f.key], f.key)}
                      </td>
                    ))}
                    <td className="px-4 py-3 align-top">
                      <select
                        aria-label={`Status for ${r.name}`}
                        value={r.status}
                        onChange={(e) => changeStatus(r, e.target.value)}
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-200 ${
                          tone[r.status] ?? 'border-gray-200 bg-gray-50'
                        }`}
                      >
                        {statuses.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right align-top">
                      <button
                        onClick={() => {
                          setFormError('')
                          setModal({ mode: 'edit', row: r })
                        }}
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-gray-600">
            Page {safePage + 1} of {pages}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(safePage - 1)}
              disabled={safePage === 0}
              className="rounded-lg border bg-white px-3 py-1.5 font-medium transition hover:border-blue-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>
            <button
              onClick={() => setPage(safePage + 1)}
              disabled={safePage >= pages - 1}
              className="rounded-lg border bg-white px-3 py-1.5 font-medium transition hover:border-blue-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Add / Edit dialog */}
      {modal && (
        <Dialog
          title={editing ? `Edit ${cfg.singular}` : `Add ${cfg.singular}`}
          onClose={() => setModal(null)}
        >
          <form
            key={editing ? editing.id : 'new'}
            onSubmit={handleSave}
            className="mt-4 grid gap-4 sm:grid-cols-2"
          >
            {cfg.fields.map((f) => {
              const value = editing ? editing[f.key] : null
              const common = {
                id: `f-${f.key}`,
                name: f.key,
                defaultValue: value ?? '',
                placeholder: f.placeholder,
                className: inputClass,
              }
              return (
                <div key={f.key} className={f.type === 'textarea' ? 'sm:col-span-2' : ''}>
                  <label htmlFor={`f-${f.key}`} className="mb-1 block text-xs font-medium">
                    {f.label}
                  </label>
                  {f.type === 'textarea' ? (
                    <textarea {...common} rows={3} />
                  ) : (
                    <input
                      {...common}
                      type={f.type}
                      {...(f.type === 'number' ? { min: 0, max: 50 } : {})}
                      {...(f.suggestions ? { list: `dl-${f.key}` } : {})}
                    />
                  )}
                  {f.suggestions && (
                    <datalist id={`dl-${f.key}`}>
                      {f.suggestions.map((s) => (
                        <option key={s} value={s} />
                      ))}
                    </datalist>
                  )}
                </div>
              )
            })}

            <div>
              <label htmlFor="f-status" className="mb-1 block text-xs font-medium">
                Status
              </label>
              <select
                id="f-status"
                name="status"
                defaultValue={editing?.status ?? 'new'}
                className={inputClass}
              >
                {statuses.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            {formError && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-700 sm:col-span-2"
              >
                {formError}
              </p>
            )}

            <div className="flex justify-end gap-2 sm:col-span-2">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="btn rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {busy ? 'Saving...' : editing ? 'Save changes' : `Add ${cfg.singular}`}
              </button>
            </div>
          </form>
        </Dialog>
      )}

      {/* Delete confirmation */}
      {deleting && (
        <Dialog title={`Delete ${cfg.singular}?`} onClose={() => setDeleting(null)}>
          <p className="mt-2 text-sm text-gray-600">
            This permanently deletes <strong>{deleting.name}</strong> and cannot be undone.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <button
              onClick={() => setDeleting(null)}
              className="rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-gray-50"
            >
              Cancel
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

      {/* Toast */}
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