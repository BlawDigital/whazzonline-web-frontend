import { useState } from 'react';
import {
  useCreateAdminUserNoteMutation,
  useDeleteAdminUserNoteMutation,
  useGetAdminUserNotesQuery,
  useUpdateAdminUserNoteMutation,
} from '../../api/adminApi';
import { useGetCurrentUserQuery } from '../../api/authApi';

const noteTags = [
  'Support',
  'Verification',
  'Fraud Check',
  'Follow-up',
  'Payment Issue',
];

function authorName(author: {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
}) {
  return [author.firstName, author.lastName].filter(Boolean).join(' ') ||
    author.email ||
    author.id;
}

export function VendorNotesTab({
  userId,
  canWrite,
}: {
  userId: string;
  canWrite: boolean;
}) {
  const [tag, setTag] = useState(noteTags[0]);
  const [filterTag, setFilterTag] = useState('');
  const [content, setContent] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const notes = useGetAdminUserNotesQuery({
    userId,
    tag: filterTag || undefined,
  });
  const currentUser = useGetCurrentUserQuery();
  const [createNote, createState] = useCreateAdminUserNoteMutation();
  const [updateNote, updateState] = useUpdateAdminUserNoteMutation();
  const [deleteNote, deleteState] = useDeleteAdminUserNoteMutation();

  function cancelEdit() {
    setEditingNoteId(null);
    setTag(noteTags[0]);
    setContent('');
  }

  async function saveNote(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback('');
    setError('');
    try {
      if (editingNoteId) {
        await updateNote({ userId, noteId: editingNoteId, tag, content }).unwrap();
      } else {
        await createNote({ userId, tag, content }).unwrap();
      }
      cancelEdit();
      setFeedback('Internal note saved.');
    } catch {
      setError('Could not save this note. Refresh and try again.');
    }
  }

  async function removeNote(noteId: string) {
    setFeedback('');
    setError('');
    try {
      await deleteNote({ userId, noteId }).unwrap();
      if (editingNoteId === noteId) cancelEdit();
      setFeedback('Internal note deleted.');
    } catch {
      setError('Could not delete this note. Refresh and try again.');
    }
  }

  return (
    <section className="space-y-4">
      {feedback && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800" role="status">{feedback}</p>}
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}

      {canWrite ? (
        <form className="space-y-3 rounded-xl border border-slate-100 bg-white p-5 shadow-sm" onSubmit={(event) => void saveNote(event)}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900">
              {editingNoteId ? 'Edit internal note' : 'Add internal note'}
            </h2>
            {editingNoteId && (
              <button className="text-xs text-slate-600 underline" onClick={cancelEdit} type="button">
                Cancel edit
              </button>
            )}
          </div>
          <label className="block text-xs font-medium text-slate-600" htmlFor="vendor-note-tag">
            Tag
            <select
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              id="vendor-note-tag"
              onChange={(event) => setTag(event.target.value)}
              value={tag}
            >
              {noteTags.map((noteTag) => <option key={noteTag} value={noteTag}>{noteTag}</option>)}
            </select>
          </label>
          <label className="block text-xs font-medium text-slate-600" htmlFor="vendor-note-content">
            Internal note
            <textarea
              className="mt-1 min-h-24 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              id="vendor-note-content"
              maxLength={4000}
              onChange={(event) => setContent(event.target.value)}
              required
              value={content}
            />
          </label>
          <button
            className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            disabled={createState.isLoading || updateState.isLoading}
            type="submit"
          >
            {createState.isLoading || updateState.isLoading
              ? 'Saving…'
              : editingNoteId
                ? 'Save changes'
                : 'Add note'}
          </button>
        </form>
      ) : (
        <p className="rounded-lg bg-slate-100 p-3 text-sm text-slate-600">
          You can view vendor notes, but your role cannot add or change them.
        </p>
      )}

      <section className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-900">Internal notes</h2>
          <label className="text-xs font-medium text-slate-600">
            Filter by tag
            <select
              className="ml-2 rounded-lg border border-slate-300 px-2 py-1.5"
              onChange={(event) => setFilterTag(event.target.value)}
              value={filterTag}
            >
              <option value="">All tags</option>
              {noteTags.map((noteTag) => <option key={noteTag} value={noteTag}>{noteTag}</option>)}
            </select>
          </label>
        </div>
        {notes.isLoading ? (
          <p className="mt-4 text-sm text-slate-500">Loading vendor notes…</p>
        ) : notes.isError ? (
          <p className="mt-4 text-sm text-red-700" role="alert">Could not load vendor notes.</p>
        ) : !notes.data?.length ? (
          <p className="mt-4 text-sm text-slate-500">No internal notes have been recorded for this vendor.</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {notes.data.map((note) => (
              <li className="py-4" key={note.id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs">{note.tag}</span>
                  <time className="text-xs text-slate-500" dateTime={note.createdAt}>
                    {new Date(note.createdAt).toLocaleString()}
                  </time>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-800">{note.content}</p>
                <p className="mt-2 text-xs text-slate-500">By {authorName(note.author)}</p>
                {canWrite && note.authorUserId === currentUser.data?.id && (
                  <div className="mt-3 flex gap-3">
                    <button
                      className="text-xs font-medium text-emerald-800 underline"
                      onClick={() => {
                        setEditingNoteId(note.id);
                        setTag(note.tag);
                        setContent(note.content);
                      }}
                      type="button"
                    >
                      Edit
                    </button>
                    <button
                      className="text-xs font-medium text-red-700 underline disabled:opacity-50"
                      disabled={deleteState.isLoading}
                      onClick={() => void removeNote(note.id)}
                      type="button"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
