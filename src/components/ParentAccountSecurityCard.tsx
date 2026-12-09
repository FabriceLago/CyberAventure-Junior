import { useEffect, useState } from 'react';
import {
  Check,
  CloudUpload,
  KeyRound,
  Lock,
  LogOut,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

import type { StoredProgress } from '../types/progress';

export interface AuthUser {
  email: string;
  role: 'parent' | 'admin';
  displayName: string;
}

interface AuditLogEntry {
  id: number;
  event_type: string;
  severity: 'info' | 'warn' | 'high';
  ip: string;
  path: string;
  actor_email: string;
  detail: string;
  created_at: number;
}

interface ParentAccountSecurityCardProps {
  currentProgress: StoredProgress;
  onApplyServerProgress: (serverProgress: Partial<StoredProgress>) => void;
  onAuthSessionChange?: (state: { authenticated: boolean; csrfToken: string | null }) => void;
}

export function ParentAccountSecurityCard({
  currentProgress,
  onApplyServerProgress,
  onAuthSessionChange,
}: ParentAccountSecurityCardProps) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [csrfToken, setCsrfToken] = useState<string | null>(null);
  const [adminClaimRequired, setAdminClaimRequired] = useState(false);

  const [authTab, setAuthTab] = useState<'login' | 'register' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [resetTokenInput, setResetTokenInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [previewResetInfo, setPreviewResetInfo] = useState<string | null>(null);

  const [statusMessage, setStatusMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [auditSummary, setAuditSummary] = useState<{
    activeSessions: number;
    environment: string;
  } | null>(null);
  const [loadingLogs, setLoadingLogs] = useState(false);

  const buildHeaders = (withJson = true): Record<string, string> => {
    const headers: Record<string, string> = {
      'X-Requested-With': 'CyberAventure',
    };
    if (withJson) {
      headers['Content-Type'] = 'application/json';
    }
    if (csrfToken) {
      headers['X-CSRF-Token'] = csrfToken;
    }
    return headers;
  };

  const refreshAuthStatus = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/status', { credentials: 'include' });
      if (!res.ok) throw new Error('status');
      const data = (await res.json()) as {
        authenticated: boolean;
        user: AuthUser | null;
        csrfToken: string | null;
        adminClaimRequired: boolean;
      };
      setUser(data.authenticated ? data.user : null);
      setCsrfToken(data.csrfToken);
      setAdminClaimRequired(data.adminClaimRequired);
      onAuthSessionChange?.({
        authenticated: Boolean(data.authenticated),
        csrfToken: data.csrfToken,
      });
    } catch {
      setStatusMessage({
        ok: false,
        text: 'Serveur d’authentification indisponible pour le moment (mode local actif).',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refreshAuthStatus();
  }, []);

  const loadAuditLogs = async () => {
    setLoadingLogs(true);
    try {
      const res = await fetch('/api/admin/audit-logs', { credentials: 'include' });
      const data = await res.json();
      if (!res.ok) {
        setStatusMessage({ ok: false, text: data.error || 'Accès refusé au journal.' });
        return;
      }
      setAuditLogs(Array.isArray(data.logs) ? data.logs : []);
      setAuditSummary(data.summary ?? null);
    } catch {
      setStatusMessage({ ok: false, text: 'Impossible de charger le journal de sécurité.' });
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      void loadAuditLogs();
    } else {
      setAuditLogs([]);
      setAuditSummary(null);
    }
  }, [user]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusMessage(null);
    setPreviewResetInfo(null);

    try {
      const endpoint = adminClaimRequired
        ? '/api/auth/setup-admin'
        : authTab === 'register'
        ? '/api/auth/register'
        : '/api/auth/login';

      const res = await fetch(endpoint, {
        method: 'POST',
        credentials: 'include',
        headers: buildHeaders(true),
        body: JSON.stringify({
          email: email.trim(),
          password,
          displayName: displayName.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMessage({ ok: false, text: data.error || 'Opération refusée.' });
        return;
      }

      setUser(data.user);
      setCsrfToken(data.csrfToken);
      setAdminClaimRequired(false);
      onAuthSessionChange?.({ authenticated: true, csrfToken: data.csrfToken });
      setPassword('');
      setStatusMessage({
        ok: true,
        text: adminClaimRequired
          ? 'Compte Parent Administrateur créé et verrouillé avec hachage scrypt.'
          : 'Connexion sécurisée réussie (cookie HttpOnly + jeton CSRF actif).',
      });
    } catch {
      setStatusMessage({ ok: false, text: 'Erreur réseau lors de la connexion.' });
    } finally {
      setBusy(false);
    }
  };

  const handleRequestReset = async () => {
    setBusy(true);
    setStatusMessage(null);
    setPreviewResetInfo(null);
    try {
      const res = await fetch('/api/auth/request-reset', {
        method: 'POST',
        credentials: 'include',
        headers: buildHeaders(true),
        body: JSON.stringify({ email: email.trim() || user?.email || '' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMessage({ ok: false, text: data.error || 'Demande refusée.' });
        return;
      }
      setStatusMessage({ ok: true, text: data.message });
      if (data.previewResetToken) {
        setResetTokenInput(data.previewResetToken);
        setPreviewResetInfo(
          'Jeton temporaire généré (valable 15 minutes, usage unique) et pré-rempli ci-dessous.'
        );
      }
    } catch {
      setStatusMessage({ ok: false, text: 'Erreur réseau lors de la demande.' });
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        credentials: 'include',
        headers: buildHeaders(true),
        body: JSON.stringify({
          token: resetTokenInput.trim(),
          newPassword: newPasswordInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMessage({ ok: false, text: data.error || 'Réinitialisation impossible.' });
        return;
      }
      setUser(null);
      setCsrfToken(null);
      onAuthSessionChange?.({ authenticated: false, csrfToken: null });
      setResetTokenInput('');
      setNewPasswordInput('');
      setAuthTab('login');
      setStatusMessage({ ok: true, text: data.message });
    } catch {
      setStatusMessage({ ok: false, text: 'Erreur réseau.' });
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setBusy(true);
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: buildHeaders(false),
      });
      setUser(null);
      setCsrfToken(null);
      onAuthSessionChange?.({ authenticated: false, csrfToken: null });
      setStatusMessage({ ok: true, text: 'Session déconnectée et révoquée côté serveur.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSyncToServer = async () => {
    setBusy(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/progress', {
        method: 'PUT',
        credentials: 'include',
        headers: buildHeaders(true),
        body: JSON.stringify({ progress: currentProgress }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMessage({ ok: false, text: data.error || 'Sauvegarde serveur refusée.' });
        return;
      }
      setStatusMessage({
        ok: true,
        text: 'Progression validée côté serveur et enregistrée dans la base sécurisée.',
      });
    } catch {
      setStatusMessage({ ok: false, text: 'Impossible de joindre le serveur.' });
    } finally {
      setBusy(false);
    }
  };

  const handleLoadFromServer = async () => {
    setBusy(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/progress', { credentials: 'include' });
      const data = await res.json();
      if (!res.ok) {
        setStatusMessage({ ok: false, text: data.error || 'Lecture refusée.' });
        return;
      }
      if (!data.progress) {
        setStatusMessage({
          ok: true,
          text: 'Aucune sauvegarde serveur trouvée pour ce compte : cliquez d’abord sur Sauvegarder.',
        });
        return;
      }
      onApplyServerProgress(data.progress);
      setStatusMessage({
        ok: true,
        text: 'Carnet restauré depuis la base de données du serveur !',
      });
    } catch {
      setStatusMessage({ ok: false, text: 'Erreur réseau lors de la restauration.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-white border border-[#E2ECE7] rounded-2xl p-6 sm:p-7 space-y-6 no-print">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#168061]">
            Authentification serveur · scrypt · Cookies HttpOnly · Protection CSRF
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#132620]">
            Espace Parent Sécurisé &amp; Surveillance d’activité
          </h2>
          <p className="mt-1.5 text-sm text-[#5A6E66] leading-relaxed">
            Connectez un compte parent pour sauvegarder la progression dans la base sécurisée
            côté serveur et consulter le journal des activités suspectes (réservé au compte
            administrateur).
          </p>
        </div>

        {user && (
          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <p className="text-xs font-semibold text-[#132620]">{user.displayName}</p>
              <p className="text-[11px] text-[#5A6E66]">
                {user.email} · {user.role === 'admin' ? 'Admin Parent' : 'Parent'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#132620] bg-[#F3F7F5] hover:bg-[#E6F4EE] border border-[#DCE8E2] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Déconnexion</span>
            </button>
          </div>
        )}
      </div>

      {statusMessage && (
        <div
          className={`p-3.5 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 ${
            statusMessage.ok
              ? 'bg-[#E6F4EE] border-[#B6D9CA] text-[#0F5C45]'
              : 'bg-[#FEF3F2] border-[#FECDCA] text-[#912018]'
          }`}
          role="status"
        >
          {statusMessage.ok ? (
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {loading ? (
        <p className="text-xs text-[#5A6E66]">Vérification de la session sécurisée…</p>
      ) : !user ? (
        <div className="space-y-5">
          {adminClaimRequired ? (
            <div className="p-4 rounded-xl bg-[#E6F4EE]/70 border border-[#B6D9CA] text-xs text-[#0F5C45] leading-relaxed">
              <strong>Première mise en route :</strong> aucun compte Parent Administrateur n’est
              encore configuré. Créez-le maintenant — cette route d’initialisation se verrouillera
              automatiquement dès la validation.
            </div>
          ) : (
            <div className="inline-flex items-center gap-1 p-1 bg-[#E7F0EB] rounded-xl">
              <button
                type="button"
                onClick={() => setAuthTab('login')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  authTab === 'login'
                    ? 'bg-white text-[#132620] shadow-xs'
                    : 'text-[#5A6E66] hover:text-[#132620]'
                }`}
              >
                Connexion
              </button>
              <button
                type="button"
                onClick={() => setAuthTab('register')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  authTab === 'register'
                    ? 'bg-white text-[#132620] shadow-xs'
                    : 'text-[#5A6E66] hover:text-[#132620]'
                }`}
              >
                Créer un compte parent
              </button>
              <button
                type="button"
                onClick={() => setAuthTab('reset')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  authTab === 'reset'
                    ? 'bg-white text-[#132620] shadow-xs'
                    : 'text-[#5A6E66] hover:text-[#132620]'
                }`}
              >
                Mot de passe oublié (15 min)
              </button>
            </div>
          )}

          {authTab !== 'reset' || adminClaimRequired ? (
            <form onSubmit={handleAuthSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div>
                <label htmlFor="auth-email" className="block text-xs font-semibold text-[#132620] mb-1">
                  E-mail parent
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="parent@exemple.fr"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
                />
              </div>

              <div>
                <label htmlFor="auth-pwd" className="block text-xs font-semibold text-[#132620] mb-1">
                  Mot de passe (10+ car., Maj, min, chiffre)
                </label>
                <input
                  id="auth-pwd"
                  type="password"
                  required
                  minLength={10}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ex. TortueVerte42!"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
                />
              </div>

              {(adminClaimRequired || authTab === 'register') && (
                <div>
                  <label htmlFor="auth-name" className="block text-xs font-semibold text-[#132620] mb-1">
                    Nom affiché (optionnel)
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    maxLength={24}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Ex. Papa / Maman"
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
                  />
                </div>
              )}

              <div className="md:col-span-3 flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] disabled:opacity-50 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {adminClaimRequired
                      ? 'Initialiser le compte Parent Admin'
                      : authTab === 'register'
                      ? 'Créer mon compte parent'
                      : 'Se connecter'}
                  </span>
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleConfirmReset} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div>
                  <label htmlFor="reset-email" className="block text-xs font-semibold text-[#132620] mb-1">
                    E-mail du compte
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="parent@exemple.fr"
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
                  />
                </div>
                <div>
                  <label htmlFor="reset-token" className="block text-xs font-semibold text-[#132620] mb-1">
                    Jeton temporaire (expire en 15 min)
                  </label>
                  <input
                    id="reset-token"
                    type="text"
                    value={resetTokenInput}
                    onChange={(e) => setResetTokenInput(e.target.value)}
                    placeholder="Collez le jeton reçu"
                    className="w-full px-3.5 py-2 text-sm font-mono rounded-xl border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
                  />
                </div>
                <div>
                  <label htmlFor="reset-new-pwd" className="block text-xs font-semibold text-[#132620] mb-1">
                    Nouveau mot de passe fort
                  </label>
                  <input
                    id="reset-new-pwd"
                    type="password"
                    minLength={10}
                    value={newPasswordInput}
                    onChange={(e) => setNewPasswordInput(e.target.value)}
                    placeholder="10+ car., Maj, min, chiffre"
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
                  />
                </div>
              </div>
              {previewResetInfo && <p className="text-xs text-[#0F5C45]">{previewResetInfo}</p>}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleRequestReset}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#0F5C45] bg-[#E6F4EE] hover:bg-[#D6EFE3] rounded-xl transition-colors cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Demander un lien (15 min)</span>
                </button>
                <button
                  type="submit"
                  disabled={busy || !resetTokenInput || !newPasswordInput}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] disabled:opacity-50 rounded-xl transition-colors cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Valider le nouveau mot de passe</span>
                </button>
              </div>
            </form>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Authenticated Cloud Sync Actions */}
          <div className="p-4 rounded-xl bg-[#F7FAF8] border border-[#E2ECE7] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#E6F4EE] text-[#168061] flex items-center justify-center shrink-0">
                <UserCheck className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#132620]">
                  Synchronisation base de données sécurisée
                </p>
                <p className="text-xs text-[#5A6E66]">
                  Enregistrez ou restaurez le carnet de bord via les requêtes paramétrées du
                  serveur.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleSyncToServer}
                disabled={busy}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <CloudUpload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sauvegarder sur le serveur</span>
              </button>
              <button
                type="button"
                onClick={handleLoadFromServer}
                disabled={busy}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F5C45] bg-[#E6F4EE] hover:bg-[#D6EFE3] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Restaurer du serveur</span>
              </button>
            </div>
          </div>

          {/* Admin-only Security Audit Monitoring Panel */}
          {user.role === 'admin' && (
            <div className="space-y-3 pt-2 border-t border-[#EDF3EF]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#132620]">
                    Journal de surveillance admin (activités &amp; alertes)
                  </h3>
                  {auditSummary && (
                    <p className="text-xs text-[#5A6E66] tabular-nums">
                      Sessions actives : {auditSummary.activeSessions} · Mode :{' '}
                      {auditSummary.environment} · Protection CSRF &amp; CORS stricte active
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={loadAuditLogs}
                  disabled={loadingLogs}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#168061] hover:bg-[#E6F4EE] rounded-lg transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Actualiser</span>
                </button>
              </div>

              <div className="overflow-x-auto border border-[#E2ECE7] rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F7FAF8] border-b border-[#E2ECE7] text-[#5A6E66]">
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Événement</th>
                      <th className="py-2.5 px-3">Route</th>
                      <th className="py-2.5 px-3">Détail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDF3EF]">
                    {auditLogs.slice(0, 12).map((entry) => (
                      <tr key={entry.id}>
                        <td className="py-2 px-3 text-[#5A6E66] tabular-nums whitespace-nowrap">
                          {new Date(entry.created_at).toLocaleTimeString('fr-FR')}
                        </td>
                        <td
                          className={`py-2 px-3 font-mono font-semibold whitespace-nowrap ${
                            entry.severity === 'high'
                              ? 'text-[#B42318]'
                              : entry.severity === 'warn'
                              ? 'text-[#B54708]'
                              : 'text-[#168061]'
                          }`}
                        >
                          {entry.event_type}
                        </td>
                        <td className="py-2 px-3 font-mono text-[#5A6E66]">{entry.path}</td>
                        <td className="py-2 px-3 text-[#2A3E36]">{entry.detail}</td>
                      </tr>
                    ))}
                    {auditLogs.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-4 px-3 text-center text-[#5A6E66]">
                          Aucun événement enregistré pour l’instant.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
