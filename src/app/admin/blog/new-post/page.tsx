"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { remark } from "remark";
import html from "remark-html";

interface ImageFile {
  path: string;
  name: string;
}

interface Images {
  covers: ImageFile[];
  authors: ImageFile[];
}

export default function NewPostPage() {
  const router = useRouter();
  const coverInputRef = useRef<HTMLInputElement>(null);
  const authorInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState<"cover" | "author" | null>(null);
  const [error, setError] = useState("");
  const [images, setImages] = useState<Images>({ covers: [], authors: [] });

  const [title, setTitle] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [authorPicture, setAuthorPicture] = useState("");
  const [content, setContent] = useState("");
  const [previewHtml, setPreviewHtml] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [coverDragOver, setCoverDragOver] = useState(false);
  const [authorDragOver, setAuthorDragOver] = useState(false);

  const refreshImages = () =>
    fetch("/api/admin/images")
      .then((r) => r.json())
      .then(setImages)
      .catch(() => {});

  useEffect(() => { refreshImages(); }, []);

  useEffect(() => {
    if (!content.trim()) { setPreviewHtml(""); return; }
    remark().use(html).process(content).then((r) => setPreviewHtml(r.toString()));
  }, [content]);

  const handleUpload = async (file: File, type: "cover" | "author") => {
    setUploading(type);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("type", type);
      const res = await fetch("/api/admin/images", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload fehlgeschlagen.");
        setUploading(null);
        return;
      }
      await refreshImages();
      if (type === "cover") setCoverImage(data.path);
      else {
        setAuthorPicture(data.path);
        if (!authorName) {
          const name = file.name.replace(/\.\w+$/, "").replace(/[_-]+/g, " ");
          setAuthorName(name);
        }
      }
    } catch {
      setError("Upload fehlgeschlagen.");
    }
    setUploading(null);
  };

  const onDrop = useCallback((e: React.DragEvent, type: "cover" | "author") => {
    e.preventDefault();
    if (type === "cover") setCoverDragOver(false);
    else setAuthorDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      handleUpload(file, type);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, coverImage, authorName, authorPicture, content }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Ein Fehler ist aufgetreten."); setLoading(false); return; }
      router.push("/admin");
    } catch {
      setError("Ein Fehler ist aufgetreten.");
      setLoading(false);
    }
  };

  const selectedAuthor = images.authors.find((a) => a.path === authorPicture);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12">
      <div className="mb-6 sm:mb-8">
        <Link href="/admin" className="text-blue-600 hover:underline text-sm">← Zurück zur Übersicht</Link>
        <h1 className="text-2xl sm:text-3xl font-bold mt-4">Neuer Beitrag</h1>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded mb-6">{error}</div>
      )}

      <button
        type="button"
        onClick={() => setShowPreview(!showPreview)}
        className="md:hidden w-full mb-4 px-4 py-2.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
      >
        {showPreview ? "Formular anzeigen" : "Vorschau anzeigen"}
      </button>

      <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start">
        <form onSubmit={handleSubmit} className={`flex-1 space-y-5 w-full ${showPreview ? "hidden md:block" : ""}`}>
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Titel *</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required
              className="w-full px-3 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Beitrags-Titel" />
          </div>

          {/* Cover Image Section */}
          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50/50">
            <label className="block text-sm font-medium text-gray-700 mb-2">Cover-Bild</label>
            <select value={coverImage} onChange={(e) => setCoverImage(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white mb-3">
              <option value="">— Kein Cover-Bild —</option>
              {images.covers.map((img) => (
                <option key={img.path} value={img.path}>
                  {img.name} ({img.path.replace("/assets/blog/", "")})
                </option>
              ))}
            </select>
            <input ref={coverInputRef} type="file" accept="image/*" className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f, "cover"); e.target.value = ""; }} />
            <div
              onDragOver={(e) => { e.preventDefault(); setCoverDragOver(true); }}
              onDragLeave={() => setCoverDragOver(false)}
              onDrop={(e) => onDrop(e, "cover")}
              onClick={() => coverInputRef.current?.click()}
              className={`border-2 border-dashed rounded-md p-6 text-center cursor-pointer transition-colors ${
                coverDragOver ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-blue-400 hover:bg-gray-50"
              }`}
            >
              {uploading === "cover" ? (
                <p className="text-sm text-gray-500">Wird hochgeladen...</p>
              ) : (
                <>
                  <p className="text-sm text-gray-600">Cover-Bild hochladen</p>
                  <p className="text-xs text-gray-400 mt-1">Klicken oder Datei hierher ziehen</p>
                </>
              )}
            </div>
            {coverImage && (
              <div className="mt-3 relative group">
                <img src={coverImage} alt="Cover preview" className="w-full h-40 object-cover rounded-md border" />
                <button type="button" onClick={() => setCoverImage("")}
                  className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                  Entfernen
                </button>
              </div>
            )}
          </div>

          {/* Author Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Autor Name</label>
            <input type="text" value={authorName} onChange={(e) => setAuthorName(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Max Mustermann" />
          </div>

          {/* Author Image Section */}
          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50/50">
            <label className="block text-sm font-medium text-gray-700 mb-2">Autor Bild</label>
            <select value={authorPicture}
              onChange={(e) => {
                setAuthorPicture(e.target.value);
                const a = images.authors.find((a) => a.path === e.target.value);
                if (a && !authorName) setAuthorName(a.name.replace(/\.\w+$/, "").replace(/_/g, " "));
              }}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm mb-3">
              <option value="">— Kein Bild —</option>
              {images.authors.map((img) => (
                <option key={img.path} value={img.path}>{img.name.replace(/\.\w+$/, "")}</option>
              ))}
            </select>
            <input ref={authorInputRef} type="file" accept="image/*" className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f, "author"); e.target.value = ""; }} />
            <div
              onDragOver={(e) => { e.preventDefault(); setAuthorDragOver(true); }}
              onDragLeave={() => setAuthorDragOver(false)}
              onDrop={(e) => onDrop(e, "author")}
              onClick={() => authorInputRef.current?.click()}
              className={`border-2 border-dashed rounded-md p-6 text-center cursor-pointer transition-colors ${
                authorDragOver ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-blue-400 hover:bg-gray-50"
              }`}
            >
              {uploading === "author" ? (
                <p className="text-sm text-gray-500">Wird hochgeladen...</p>
              ) : (
                <>
                  <p className="text-sm text-gray-600">Autor Bild hochladen</p>
                  <p className="text-xs text-gray-400 mt-1">Klicken oder Datei hierher ziehen</p>
                </>
              )}
            </div>
            {authorPicture && (
              <div className="mt-3 flex items-center gap-2">
                <img src={authorPicture} alt="Author preview" className="w-10 h-10 object-cover rounded-full border" />
                <button type="button" onClick={() => setAuthorPicture("")}
                  className="text-xs text-red-500 hover:underline">Entfernen</button>
              </div>
            )}
          </div>

          {/* Content */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Inhalt (Markdown) *</label>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} required rows={14}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
              placeholder="Schreiben Sie hier Ihren Beitrag in Markdown..." />
          </div>

          <button type="submit" disabled={loading || !title || !content}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 transition-colors font-medium">
            {loading ? "Wird erstellt..." : "Beitrag erstellen"}
          </button>
        </form>

        {/* Right: Live Preview */}
        <div className={`w-full md:w-[420px] md:shrink-0 md:sticky md:top-8 ${!showPreview ? "hidden md:block" : ""}`}>
          <div className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
            <div className="bg-gray-50 px-4 py-2 border-b text-xs font-medium text-gray-500 uppercase tracking-wide">
              Vorschau
            </div>
            {coverImage ? (
              <img src={coverImage} alt="Cover" className="w-full h-48 object-cover" />
            ) : (
              <div className="w-full h-48 bg-gray-100 flex items-center justify-center text-gray-400 text-sm">
                Kein Cover-Bild
              </div>
            )}
            <div className="p-5">
              <h2 className="text-xl font-bold text-gray-900 mb-3">{title || "Beitrags-Titel"}</h2>
              <div className="flex items-center gap-2 mb-4 text-sm text-gray-500">
                {selectedAuthor ? (
                  <img src={selectedAuthor.path} alt={selectedAuthor.name} className="w-6 h-6 rounded-full object-cover" />
                ) : authorPicture ? (
                  <img src={authorPicture} alt="Author" className="w-6 h-6 rounded-full object-cover" />
                ) : null}
                <span>{authorName || "Autor"}</span>
                <span>·</span>
                <span>{new Date().toLocaleDateString("de-AT")}</span>
              </div>
              {previewHtml ? (
                <div className="prose prose-sm max-w-none text-gray-700" dangerouslySetInnerHTML={{ __html: previewHtml }} />
              ) : (
                <p className="text-gray-400 italic text-sm">Inhalt wird hier angezeigt...</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
