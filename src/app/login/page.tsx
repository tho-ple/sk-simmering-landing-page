"use client";

import { useState, useEffect } from "react";
import { createBrowserClient } from "@supabase/ssr";

let _supabase: ReturnType<typeof createBrowserClient> | null = null;

function getSupabase() {
  if (!_supabase) {
    _supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
  }
  return _supabase;
}

// Translate Supabase auth errors into plain German with a clear next step.
function translateError(err: { code?: string; message: string }): string {
  switch (err.code) {
    case "otp_expired":
      return "Der Code ist abgelaufen oder falsch. Bitte prüfen Sie die Ziffern oder fordern Sie einen neuen Code an.";
    case "otp_disabled":
    case "signup_disabled":
    case "user_not_found":
      return "Diese E-Mail-Adresse ist nicht freigeschaltet. Bitte wenden Sie sich an den Administrator.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Es wurden zu viele Codes angefordert. Bitte warten Sie einige Minuten und versuchen Sie es dann erneut.";
    case "email_address_invalid":
    case "validation_failed":
      return "Bitte geben Sie eine gültige E-Mail-Adresse ein.";
  }
  if (/after \d+ seconds/i.test(err.message)) {
    return "Bitte warten Sie eine Minute, bevor Sie einen neuen Code anfordern.";
  }
  if (/expired|invalid/i.test(err.message)) {
    return "Der Code ist abgelaufen oder falsch. Bitte prüfen Sie die Ziffern oder fordern Sie einen neuen Code an.";
  }
  if (/signups not allowed/i.test(err.message)) {
    return "Diese E-Mail-Adresse ist nicht freigeschaltet. Bitte wenden Sie sich an den Administrator.";
  }
  return `Anmeldung fehlgeschlagen. Bitte versuchen Sie es erneut. (Fehler: ${err.message})`;
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    const sb = getSupabase();
    sb.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        window.location.href = "/admin";
      }
    });

    const params = new URLSearchParams(window.location.search);
    if (params.get("error") === "auth_failed") {
      setError("Anmeldung fehlgeschlagen. Bitte fordern Sie unten einen neuen Code an.");
    } else if (params.get("error") === "not_allowed") {
      setError("Diese E-Mail-Adresse ist nicht freigeschaltet. Bitte wenden Sie sich an den Administrator.");
    }
  }, []);

  const sendCode = async () => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    setInfo(null);

    const { error: authError } = await getSupabase().auth.signInWithOtp({
      email: trimmed,
      options: { shouldCreateUser: false },
    });

    setLoading(false);
    if (authError) {
      setError(translateError(authError));
      return;
    }
    setCode("");
    setStep("code");
  };

  const verifyCode = async () => {
    const token = code.replace(/\D/g, "");
    if (token.length < 6) {
      setError("Bitte geben Sie alle Ziffern aus der E-Mail ein.");
      return;
    }
    setLoading(true);
    setError(null);
    setInfo(null);

    const { error: authError } = await getSupabase().auth.verifyOtp({
      email: email.trim().toLowerCase(),
      token,
      type: "email",
    });

    if (authError) {
      setLoading(false);
      setError(translateError(authError));
      return;
    }
    window.location.href = "/admin";
  };

  const resend = async () => {
    await sendCode();
    setInfo("Ein neuer Code wurde versendet. Bitte verwenden Sie den Code aus der neuesten E-Mail.");
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-center mb-6">
          Blog-Admin Anmeldung
        </h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}
        {info && !error && (
          <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded mb-4">
            {info}
          </div>
        )}

        {step === "email" ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendCode();
            }}
          >
            <p className="text-gray-700 mb-4">
              <strong>Schritt 1 von 2:</strong> Geben Sie Ihre E-Mail-Adresse ein.
              Sie erhalten dann einen Code per E-Mail.
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                E-Mail-Adresse
              </label>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3 py-3 text-lg border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="ihre-email@beispiel.at"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !email.trim()}
              className="w-full bg-blue-600 text-white py-3 px-4 text-lg rounded-md hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
            >
              {loading ? "Wird gesendet..." : "Code anfordern"}
            </button>
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              verifyCode();
            }}
          >
            <p className="text-gray-700 mb-4">
              <strong>Schritt 2 von 2:</strong> Wir haben eine E-Mail an{" "}
              <strong>{email.trim().toLowerCase()}</strong> geschickt. Öffnen Sie
              diese E-Mail und tippen Sie den Code hier ein.
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Code aus der E-Mail
              </label>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={10}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                autoFocus
                className="w-full px-3 py-3 text-2xl tracking-[0.5em] text-center border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="123456"
              />
            </div>

            <button
              type="submit"
              disabled={loading || code.length < 6}
              className="w-full bg-blue-600 text-white py-3 px-4 text-lg rounded-md hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
            >
              {loading ? "Wird geprüft..." : "Anmelden"}
            </button>

            <p className="text-sm text-gray-500 mt-4">
              Keine E-Mail bekommen? Bitte auch im Spam-Ordner nachsehen.
              Der Code ist 1 Stunde gültig.
            </p>
            <div className="flex justify-between mt-3 text-sm">
              <button
                type="button"
                onClick={() => { setStep("email"); setError(null); setInfo(null); }}
                className="text-blue-600 hover:underline"
              >
                Andere E-Mail-Adresse
              </button>
              <button
                type="button"
                onClick={resend}
                disabled={loading}
                className="text-blue-600 hover:underline disabled:text-gray-400"
              >
                Neuen Code senden
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
