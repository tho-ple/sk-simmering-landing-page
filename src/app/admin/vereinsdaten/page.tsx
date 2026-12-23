"use client";

import { useState, useEffect } from "react";
import { parseClubEvening, parseDateList, parseRelocations, viennaNow } from "@/lib/dates";
import { RelocationEditor, validateRelocations } from "./relocation-editor";

type ValidationErrors = Record<string, string>;

function validate(settings: Record<string, string>): ValidationErrors {
  const errors: ValidationErrors = {};
  const requiredFields = ["impressum_name", "impressum_email"];

  if (settings.impressum_ort_abweichend === "true") {
    requiredFields.push("impressum_adresse", "impressum_plz_ort", "impressum_land");
  }

  for (const key of requiredFields) {
    if (!settings[key]?.trim()) {
      errors[key] = "Pflichtfeld";
    }
  }

  const relocationError = validateRelocations(
    parseRelocations(settings.vereinsabend_ortswechsel),
    parseClubEvening(settings.vereinsabend_tag ?? ""),
    parseDateList(settings.vereinsabend_ausfall ?? "")
  );
  if (relocationError) errors.vereinsabend_ortswechsel = relocationError;

  if (settings.impressum_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.impressum_email)) {
    errors.impressum_email = "Ungültige E-Mail-Adresse";
  }

  const hasKontakt = !!(settings.kontakt_name?.trim() || settings.kontakt_email?.trim() || settings.kontakt_mobil?.trim());

  if (hasKontakt) {
    if (!settings.kontakt_name?.trim()) {
      errors.kontakt_name = "Name ist erforderlich";
    }
    if (!settings.kontakt_email?.trim()) {
      errors.kontakt_email = "E-Mail ist erforderlich";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.kontakt_email)) {
      errors.kontakt_email = "Ungültige E-Mail-Adresse";
    }
    if (settings.kontakt_mobil?.trim() && !/^[+\d\s\-()]+$/.test(settings.kontakt_mobil)) {
      errors.kontakt_mobil = "Ungültige Telefonnummer";
    }
  }

  if (settings.impressum_kontakt_abweichend === "true") {
    if (!settings.impressum_kontakt_name?.trim()) {
      errors.impressum_kontakt_name = "Name ist erforderlich";
    }
    if (!settings.impressum_kontakt_email?.trim()) {
      errors.impressum_kontakt_email = "E-Mail ist erforderlich";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.impressum_kontakt_email)) {
      errors.impressum_kontakt_email = "Ungültige E-Mail-Adresse";
    }
    if (settings.impressum_kontakt_mobil?.trim() && !/^[+\d\s\-()]+$/.test(settings.impressum_kontakt_mobil)) {
      errors.impressum_kontakt_mobil = "Ungültige Telefonnummer";
    }
  }

  return errors;
}

export default function VereinsdatenPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<ValidationErrors>({});

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then(setSettings)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    // Past relocations have done their job; drop them so the list stays short.
    const today = viennaNow().iso;
    const current = {
      ...settings,
      vereinsabend_ortswechsel: JSON.stringify(
        parseRelocations(settings.vereinsabend_ortswechsel).filter((r) => !r.date || r.date >= today)
      ),
    };
    setSettings(current);
    const validationErrors = validate(current);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setError("Nicht gespeichert – bitte die rot markierten Angaben prüfen.");
      return;
    }

    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(current),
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
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  if (loading) {
    return <p className="text-gray-500">Lade Einstellungen...</p>;
  }

  const ortAbweichend = settings.impressum_ort_abweichend === "true";
  const kontaktAbweichend = settings.impressum_kontakt_abweichend === "true";

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Vereins- und Trainingsdaten</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Spielstätte (z.B. Schulname, Straße, PLZ, Ort)</label>
            <input
              type="text"
              value={settings.vereinsabend_ort ?? ""}
              onChange={(e) => update("vereinsabend_ort", e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Vereinsabend (z.B. Dienstag ab 17:00)</label>
            <input
              type="text"
              value={settings.vereinsabend_tag ?? ""}
              onChange={(e) => update("vereinsabend_tag", e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="mt-1 text-sm text-gray-500">Wochentag und Uhrzeit werden für den Kalender auf der Startseite verwendet.</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kein Vereinsabend an (z.B. 22.12.2026, 29.12.2026)</label>
            <input
              type="text"
              value={settings.vereinsabend_ausfall ?? ""}
              onChange={(e) => update("vereinsabend_ausfall", e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="mt-1 text-sm text-gray-500">Diese Tage werden im Kalender übersprungen.</p>
          </div>
          <RelocationEditor
            value={parseRelocations(settings.vereinsabend_ortswechsel)}
            onChange={(list) => update("vereinsabend_ortswechsel", JSON.stringify(list))}
            error={errors.vereinsabend_ortswechsel}
          />
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Mitgliedschaft</h2>
        <div className="space-y-4">
          {[
            ["mitglied_beitrag", "Jahresbeitrag in Euro (z.B. 60)"],
            ["bank_empfaenger", "Empfänger:in (z.B. 1. Simmeringer Schachklub)"],
            ["bank_iban", "IBAN"],
            ["bank_bic", "BIC"],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
              <input
                type="text"
                value={settings[key] ?? ""}
                onChange={(e) => update(key, e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-800 mb-1">chess-results</h2>
        <p className="text-sm text-gray-500 mb-4">Tabellen, Ergebnisse und Termine werden automatisch von chess-results übernommen.</p>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Link zum nächsten eigenen Turnier</label>
            <input
              type="text"
              value={settings.turnier_url ?? ""}
              onChange={(e) => update("turnier_url", e.target.value)}
              placeholder="https://chess-results.com/tnr…"
              className="w-full px-3 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="mt-1 text-sm text-gray-500">Nach dem Turnier verschwindet es von selbst. Leer lassen, wenn kein Turnier geplant ist.</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Links zu den Mannschafts-Tabellen (einer pro Zeile)</label>
            <textarea
              rows={3}
              value={settings.mannschaft_urls ?? ""}
              onChange={(e) => update("mannschaft_urls", e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="mt-1 text-sm text-gray-500">Einmal pro Saison: die chess-results-Seite der jeweiligen Klasse.</p>
          </div>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Impressum</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Vereinsname (z.B. 1. Simmeringer Schachklub)</label>
            <input
              type="text"
              value={settings.impressum_name ?? ""}
              onChange={(e) => update("impressum_name", e.target.value)}
              className={`w-full px-3 py-2.5 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.impressum_name ? "border-red-500" : "border-gray-300"}`}
            />
            {errors.impressum_name && <p className="mt-1 text-sm text-red-600">{errors.impressum_name}</p>}
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
              <input
                type="checkbox"
                checked={ortAbweichend}
                onChange={(e) => update("impressum_ort_abweichend", e.target.checked ? "true" : "false")}
                className="rounded border-gray-300"
              />
              Adresse im Impressum abweichend von Spielstätte
            </label>
          </div>

          {ortAbweichend && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Adresse (z.B. Grillgasse 14A)</label>
                <input
                  type="text"
                  value={settings.impressum_adresse ?? ""}
                  onChange={(e) => update("impressum_adresse", e.target.value)}
                  className={`w-full px-3 py-2.5 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.impressum_adresse ? "border-red-500" : "border-gray-300"}`}
                />
                {errors.impressum_adresse && <p className="mt-1 text-sm text-red-600">{errors.impressum_adresse}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">PLZ und Ort (z.B. 1110 Wien)</label>
                <input
                  type="text"
                  value={settings.impressum_plz_ort ?? ""}
                  onChange={(e) => update("impressum_plz_ort", e.target.value)}
                  className={`w-full px-3 py-2.5 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.impressum_plz_ort ? "border-red-500" : "border-gray-300"}`}
                />
                {errors.impressum_plz_ort && <p className="mt-1 text-sm text-red-600">{errors.impressum_plz_ort}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Land (z.B. Österreich)</label>
                <input
                  type="text"
                  value={settings.impressum_land ?? ""}
                  onChange={(e) => update("impressum_land", e.target.value)}
                  className={`w-full px-3 py-2.5 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.impressum_land ? "border-red-500" : "border-gray-300"}`}
                />
                {errors.impressum_land && <p className="mt-1 text-sm text-red-600">{errors.impressum_land}</p>}
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">E-Mail (z.B. verein@beispiel.at)</label>
            <input
              type="text"
              value={settings.impressum_email ?? ""}
              onChange={(e) => update("impressum_email", e.target.value)}
              className={`w-full px-3 py-2.5 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.impressum_email ? "border-red-500" : "border-gray-300"}`}
            />
            {errors.impressum_email && <p className="mt-1 text-sm text-red-600">{errors.impressum_email}</p>}
          </div>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Kontaktperson</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name (z.B. Max Mustermann)</label>
            <input
              type="text"
              value={settings.kontakt_name ?? ""}
              onChange={(e) => update("kontakt_name", e.target.value)}
              className={`w-full px-3 py-2.5 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.kontakt_name ? "border-red-500" : "border-gray-300"}`}
            />
            {errors.kontakt_name && <p className="mt-1 text-sm text-red-600">{errors.kontakt_name}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">E-Mail (z.B. name@beispiel.at)</label>
            <input
              type="text"
              value={settings.kontakt_email ?? ""}
              onChange={(e) => update("kontakt_email", e.target.value)}
              className={`w-full px-3 py-2.5 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.kontakt_email ? "border-red-500" : "border-gray-300"}`}
            />
            {errors.kontakt_email && <p className="mt-1 text-sm text-red-600">{errors.kontakt_email}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mobil (z.B. +43 660 1234567)</label>
            <input
              type="text"
              value={settings.kontakt_mobil ?? ""}
              onChange={(e) => update("kontakt_mobil", e.target.value)}
              className={`w-full px-3 py-2.5 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.kontakt_mobil ? "border-red-500" : "border-gray-300"}`}
            />
            {errors.kontakt_mobil && <p className="mt-1 text-sm text-red-600">{errors.kontakt_mobil}</p>}
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
              <input
                type="checkbox"
                checked={kontaktAbweichend}
                onChange={(e) => update("impressum_kontakt_abweichend", e.target.checked ? "true" : "false")}
                className="rounded border-gray-300"
              />
              Kontaktperson im Impressum abweichend
            </label>
          </div>

          {kontaktAbweichend && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name Impressum (z.B. Anna Beispiel)</label>
                <input
                  type="text"
                  value={settings.impressum_kontakt_name ?? ""}
                  onChange={(e) => update("impressum_kontakt_name", e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">E-Mail Impressum (z.B. name@beispiel.at)</label>
                <input
                  type="text"
                  value={settings.impressum_kontakt_email ?? ""}
                  onChange={(e) => update("impressum_kontakt_email", e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mobil Impressum (z.B. +43 660 1234567)</label>
                <input
                  type="text"
                  value={settings.impressum_kontakt_mobil ?? ""}
                  onChange={(e) => update("impressum_kontakt_mobil", e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </>
          )}
        </div>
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
