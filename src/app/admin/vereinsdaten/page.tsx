"use client";

import { useState, useEffect } from "react";

export default function VereinsdatenPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then(setSettings)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (!res.ok) {
        setError("Fehler beim Speichern.");
      } else {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch {
      setError("Fehler beim Speichern.");
    }
    setSaving(false);
  };

  const update = (key: string, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  if (loading) {
    return <p className="text-gray-500">Lade Einstellungen...</p>;
  }

  const fields = [
    { key: "vereinsabend_ort", label: "Spielstätte für Training", placeholder: "z.B. Bundesschulzentrum Geringergasse 2, 1110 Wien" },
    { key: "vereinsabend_tag", label: "Vereinsabend", placeholder: "z.B. Dienstag ab 17:00" },
  ];

  return (
    <div className="max-w-2xl">
      <p className="text-gray-600 mb-6">Vereins- und Trainingdaten bearbeiten. Diese Daten werden auf der Startseite angezeigt.</p>

      <div className="space-y-5">
        {fields.map((field) => (
          <div key={field.key}>
            <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
            <input
              type="text"
              value={settings[field.key] ?? ""}
              onChange={(e) => update(field.key, e.target.value)}
              placeholder={field.placeholder}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        ))}
      </div>

      {error && (
        <div className="mt-4 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded text-sm">{error}</div>
      )}
      {saved && (
        <div className="mt-4 bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded text-sm">Gespeichert!</div>
      )}

      <button
        onClick={handleSave}
        disabled={saving}
        className="mt-6 bg-blue-600 text-white px-6 py-2.5 rounded-md hover:bg-blue-700 disabled:bg-gray-400 transition-colors font-medium"
      >
        {saving ? "Wird gespeichert..." : "Speichern"}
      </button>
    </div>
  );
}
