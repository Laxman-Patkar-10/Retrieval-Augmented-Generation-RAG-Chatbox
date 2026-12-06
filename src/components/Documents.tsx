
import { useEffect, useState, type ChangeEvent } from 'react'
import {
  listDocuments,
  uploadDocument,
  deleteDocument,
  deleteAllDocuments,
  type Doc
} from '../api'

export function Documents() {
  const [docs, setDocs] = useState<Doc[]>([])
  const [status, setStatus] = useState('')
  const [deleting, setDeleting] = useState(false)

  // Popup states
  const [selectedDoc, setSelectedDoc] = useState<Doc | null>(null)
  const [showDeleteAll, setShowDeleteAll] = useState(false)

  async function refresh() {
    setDocs(await listDocuments())
  }

  useEffect(() => {
    refresh().catch((err) => {
      setStatus(err instanceof Error ? err.message : String(err))
    })
  }, [])

  // Upload documents
  async function onFiles(e: ChangeEvent<HTMLInputElement>) {
    const files = [...(e.target.files ?? [])]
    e.target.value = ''

    try {
      for (const [i, file] of files.entries()) {
        setStatus(`Uploading ${i + 1} of ${files.length}: ${file.name}...`)
        await uploadDocument(file)
        await refresh()
      }

      setStatus('')
    } catch (err) {
      setStatus(err instanceof Error ? err.message : String(err))
    }
  }

  // Delete one document
  async function confirmDelete() {
    if (!selectedDoc) return

    try {
      setDeleting(true)
      setStatus(`Deleting ${selectedDoc.title}...`)

      await deleteDocument(selectedDoc.id)
      await refresh()

      setSelectedDoc(null)
      setStatus('Document deleted successfully.')
    } catch (err) {
      setStatus(err instanceof Error ? err.message : String(err))
    } finally {
      setDeleting(false)
    }
  }

  // Delete all documents
  async function confirmDeleteAll() {
    try {
      setDeleting(true)
      setStatus('Deleting all documents...')

      await deleteAllDocuments()
      await refresh()

      setShowDeleteAll(false)
      setStatus('All documents deleted successfully.')
    } catch (err) {
      setStatus(err instanceof Error ? err.message : String(err))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <section className="h-fit rounded-xl border bg-card p-4">

      {/* Header */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="font-semibold">Documents</h2>

        {docs.length > 0 && (
          <button
            onClick={() => setShowDeleteAll(true)}
            disabled={deleting}
            className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            Delete All
          </button>
        )}
      </div>

      {/* Upload */}
      <label className="block cursor-pointer rounded-lg border-2 border-dashed p-5 text-center text-muted hover:border-green-600">
        <input
          type="file"
          accept=".md,.txt"
          multiple
          onChange={onFiles}
          className="hidden"
        />
        Upload .md or .txt files
      </label>

      {status && (
        <p className="mt-3 text-sm text-muted">{status}</p>
      )}

      {/* Document list */}
      {docs.length === 0 ? (
        <p className="mt-3 text-sm text-muted">
          No documents yet.
        </p>
      ) : (
        <ul className="mt-3 divide-y">
          {docs.map((d) => (
            <li
              key={d.id}
              className="flex items-center justify-between gap-2 py-2"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{d.title}</p>
                <span className="text-sm text-muted">
                  {d.chunks} {d.chunks === 1 ? 'chunk' : 'chunks'}
                </span>
              </div>

              <button
                onClick={() => setSelectedDoc(d)}
                disabled={deleting}
                className="shrink-0 rounded-lg bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700 disabled:opacity-50"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Individual Delete Popup */}
      {selectedDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-sm rounded-xl border border-white/10 bg-card p-6 shadow-2xl">

            <div className="mb-4 text-center">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-red-600/15 text-3xl">
                🗑️
              </div>

              <h3 className="text-lg font-bold text-ink">
                Delete Document?
              </h3>

              <p className="mt-2 text-sm text-muted">
                Are you sure you want to delete
                <span className="font-semibold text-ink">
                  {' '}{selectedDoc.title}
                </span>
                ?
              </p>

              <p className="mt-2 text-xs text-red-400">
                This action cannot be undone.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setSelectedDoc(null)}
                disabled={deleting}
                className="flex-1 rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-white/10 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="flex-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete All Popup */}
      {showDeleteAll && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-sm rounded-xl border border-white/10 bg-card p-6 shadow-2xl">

            <div className="mb-4 text-center">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-red-600/15 text-3xl">
                ⚠️
              </div>

              <h3 className="text-lg font-bold text-ink">
                Delete All Documents?
              </h3>

              <p className="mt-2 text-sm text-muted">
                Are you sure you want to delete all
                <span className="font-bold text-red-400">
                  {' '}{docs.length} documents
                </span>
                ?
              </p>

              <p className="mt-2 text-xs text-red-400">
                All document chunks and embeddings will also be deleted.
                This action cannot be undone.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteAll(false)}
                disabled={deleting}
                className="flex-1 rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-white/10 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={confirmDeleteAll}
                disabled={deleting}
                className="flex-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete All'}
              </button>
            </div>
          </div>
        </div>
      )}

    </section>
  )
}
