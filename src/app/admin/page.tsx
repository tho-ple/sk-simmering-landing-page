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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {posts.map((post) => (
              <div key={post.slug} className="bg-white shadow rounded-lg p-4">
                <h3 className="font-medium text-gray-900">{post.title}</h3>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
                  {post.author?.name && <span>{post.author.name}</span>}
                  <span>{new Date(post.date).toLocaleDateString("de-AT")}</span>
                  <span className="font-mono text-xs">{post.slug}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
