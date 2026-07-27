"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

interface Post {
  slug: string;
  title: string;
  date: string;
  author?: { name: string };
}

export default function AdminPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Post | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/posts");
    if (res.ok) {
      setPosts(await res.json());
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const handleLogout = async () => {
    await fetch("/api/auth/signout", { method: "POST" });
    window.location.href = "/admin/login";
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await fetch(`/api/admin/posts?slug=${encodeURIComponent(deleteTarget.slug)}`, { method: "DELETE" });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.slug !== deleteTarget.slug));
    }
    setDeleteTarget(null);
    setDeleting(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
      {/* Header */}
      <div className="mb-8 space-y-4 sm:space-y-0 sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Blog Admin</h1>
          <p className="text-gray-600 mt-1">
            Beiträge verwalten und erstellen
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/admin/new-post"
            className="flex-1 sm:flex-none text-center bg-blue-600 text-white px-4 py-2.5 rounded-md hover:bg-blue-700 transition-colors font-medium"
          >
            Neuer Beitrag
          </Link>
          <button
            onClick={handleLogout}
            className="flex-1 sm:flex-none text-center bg-gray-200 text-gray-700 px-4 py-2.5 rounded-md hover:bg-gray-300 transition-colors"
          >
            Abmelden
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-gray-500">Lade Beiträge...</p>
      ) : posts.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-500">Noch keine Beiträge vorhanden.</p>
          <Link
            href="/admin/new-post"
            className="text-blue-600 hover:underline mt-2 inline-block"
          >
            Ersten Beitrag erstellen
          </Link>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block bg-white shadow rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">
                    Titel
                  </th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">
                    Autor
                  </th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">
                    Datum
                  </th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">
                    Slug
                  </th>
                  <th className="w-20"></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {posts.map((post) => (
                  <tr key={post.slug} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {post.title}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {post.author?.name ?? "—"}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(post.date).toLocaleDateString("de-AT")}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 font-mono">
                      {post.slug}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setDeleteTarget(post)}
                        className="text-sm text-red-600 hover:text-red-800 hover:underline"
                      >
                        Löschen
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {posts.map((post) => (
              <div key={post.slug} className="bg-white shadow rounded-lg p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-medium text-gray-900 truncate">{post.title}</h3>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
                      {post.author?.name && <span>{post.author.name}</span>}
                      <span>{new Date(post.date).toLocaleDateString("de-AT")}</span>
                      <span className="font-mono text-xs">{post.slug}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setDeleteTarget(post)}
                    className="shrink-0 text-sm text-red-600 hover:text-red-800 px-2 py-1"
                  >
                    Löschen
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => !deleting && setDeleteTarget(null)} />
          <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-2">Beitrag löschen?</h2>
            <p className="text-sm text-gray-600 mb-1">
              Möchten Sie den Beitrag <span className="font-medium">&bdquo;{deleteTarget.title}&rdquo;</span> wirklich löschen?
            </p>
            <p className="text-xs text-gray-400 mb-6">Diese Aktion kann nicht rückgängig gemacht werden.</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
              >
                Abbrechen
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-4 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? "Wird gelöscht..." : "Löschen"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
