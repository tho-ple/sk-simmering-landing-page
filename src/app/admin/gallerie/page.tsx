"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface GalleryImage {
  id: string;
  filename: string;
  alt: string;
  src: string;
}

export default function GalleriePage() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<GalleryImage | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadImages = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/gallery");
    if (res.ok) {
      setImages(await res.json());
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadImages();
  }, [loadImages]);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError("");

    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) {
        setError("Nur Bilddateien sind erlaubt.");
        setUploading(false);
        return;
      }
      const fd = new FormData();
      fd.append("file", file);
      fd.append("type", "gallery");
      const res = await fetch("/api/admin/images", { method: "POST", body: fd });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Upload fehlgeschlagen.");
        setUploading(false);
        return;
      }
    }

    await loadImages();
    setUploading(false);
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleUpload(e.dataTransfer.files);
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await fetch(`/api/admin/gallery?id=${encodeURIComponent(deleteTarget.id)}`, { method: "DELETE" });
    if (res.ok) {
      setImages((prev) => prev.filter((img) => img.id !== deleteTarget.id));
    }
    setDeleteTarget(null);
    setDeleting(false);
  };

  return (
    <div>
      <p className="text-gray-600 mb-6">Galeriebilder hochladen und verwalten.</p>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded mb-6 text-sm">{error}</div>
      )}

      {/* Upload zone */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => { handleUpload(e.target.files); e.target.value = ""; }}
      />
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-colors mb-8 ${
          dragOver ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-blue-400 hover:bg-gray-50"
        }`}
      >
        {uploading ? (
          <p className="text-gray-500">Wird hochgeladen...</p>
        ) : (
          <>
            <p className="text-gray-700 font-medium">Bilder hierher ziehen oder klicken</p>
            <p className="text-sm text-gray-400 mt-1">Mehrere Bilder gleichzeitig möglich (max 5MB pro Bild)</p>
          </>
        )}
      </div>

      {/* Image list */}
      {loading ? (
        <p className="text-gray-500">Lade Bilder...</p>
      ) : images.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-500">Noch keine Bilder vorhanden.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {images.map((img) => (
            <div key={img.id} className="relative group aspect-square bg-gray-100 rounded-lg overflow-hidden shadow-sm">
              <img src={img.src} alt={img.alt} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                <button
                  onClick={() => setDeleteTarget(img)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity bg-red-600 text-white text-xs px-3 py-1.5 rounded-md hover:bg-red-700"
                >
                  Entfernen
                </button>
              </div>
              <p className="absolute bottom-0 inset-x-0 bg-black/50 text-white text-xs px-2 py-1 truncate opacity-0 group-hover:opacity-100 transition-opacity">
                {img.filename}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => !deleting && setDeleteTarget(null)} />
          <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-2">Bild löschen?</h2>
            <p className="text-sm text-gray-600 mb-1">
              Möchten Sie das Bild <span className="font-medium">&bdquo;{deleteTarget.filename}&rdquo;</span> wirklich löschen?
            </p>
            <p className="text-xs text-gray-400 mb-6">Diese Aktion kann nicht rückgängig gemacht werden.</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setDeleteTarget(null)} disabled={deleting}
                className="px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50">
                Abbrechen
              </button>
              <button onClick={handleDelete} disabled={deleting}
                className="px-4 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50">
                {deleting ? "Wird gelöscht..." : "Löschen"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
