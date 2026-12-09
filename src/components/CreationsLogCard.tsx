import { useState } from 'react';
import { Award, Plus, Trash2 } from 'lucide-react';
import {
  CREATION_PLATFORMS,
  type CreationEntry,
  type CreationPlatform,
} from '../types/progress';

interface CreationsLogCardProps {
  creations: CreationEntry[];
  onAddCreation: (entry: CreationEntry) => void;
  onRemoveCreation: (id: string) => void;
}

function sanitizeText(val: string, maxLen: number): string {
  return val.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, maxLen);
}

export function CreationsLogCard({
  creations,
  onAddCreation,
  onRemoveCreation,
}: CreationsLogCardProps) {
  const [platform, setPlatform] = useState<CreationPlatform>('Scratch');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');

  const handleAddCreation = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = sanitizeText(title, 60);
    if (!cleanTitle) return;
    const cleanNote = sanitizeText(note, 140);

    const entry: CreationEntry = {
      id: `cr-${Date.now()}`,
      platform,
      title: cleanTitle,
      note: cleanNote || 'Nouveau projet réussi !',
      createdAt: new Date().toLocaleDateString('fr-FR'),
    };
    onAddCreation(entry);
    setTitle('');
    setNote('');
  };

  const stamps = [
    {
      label: '1re Création',
      unlocked: creations.length >= 1,
    },
    {
      label: 'Architecte Blocs (Scratch / Code.org)',
      unlocked: creations.some((c) => c.platform === 'Scratch' || c.platform === 'Code.org'),
    },
    {
      label: 'Apprenti Codeur (CodeCombat / Roblox / Python)',
      unlocked: creations.some(
        (c) =>
          c.platform === 'CodeCombat' ||
          c.platform === 'Roblox Studio' ||
          c.platform === 'Python'
      ),
    },
    {
      label: 'Maître Créateur (3+ projets)',
      unlocked: creations.length >= 3,
    },
  ];

  return (
    <div className="bg-white border border-[#E2ECE7] rounded-2xl p-6 sm:p-7 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#168061]">
            Journal de bord synchronisé · Inclus dans le fichier JSON et le compte parent
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#132620]">
            Carnet de mes Créations (Scratch, Code.org, Roblox…)
          </h2>
          <p className="mt-1 text-sm text-[#5A6E66]">
            Note chaque mini-jeu, coffre-fort ou script réussi pour collectionner tes tampons de
            créateur !
          </p>
        </div>
        <span className="text-xs font-mono font-semibold text-[#168061] tabular-nums shrink-0">
          {creations.length} création{creations.length > 1 ? 's' : ''}
        </span>
      </div>

      {/* Creator Stamps Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {stamps.map((stamp) => (
          <div
            key={stamp.label}
            className={`p-3 rounded-xl border flex items-center gap-2.5 text-xs ${
              stamp.unlocked
                ? 'bg-[#E6F4EE]/70 border-[#B6D9CA] text-[#0F5C45] font-semibold'
                : 'bg-[#F7FAF8] border-[#E2ECE7] text-[#5A6E66]'
            }`}
          >
            <Award
              className={`w-4 h-4 shrink-0 ${
                stamp.unlocked ? 'text-[#168061]' : 'text-[#9CB0A8]'
              }`}
              aria-hidden="true"
            />
            <span className="leading-snug">{stamp.label}</span>
          </div>
        ))}
      </div>

      {/* Add Creation Form */}
      <form
        onSubmit={handleAddCreation}
        className="p-4 rounded-xl bg-[#F7FAF8] border border-[#DCE8E2] grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
      >
        <div className="md:col-span-3">
          <label htmlFor="creation-platform" className="block text-xs font-semibold text-[#132620] mb-1">
            Plateforme
          </label>
          <select
            id="creation-platform"
            value={platform}
            onChange={(e) => setPlatform(e.target.value as CreationEntry['platform'])}
            className="w-full px-3 py-2 text-xs font-medium rounded-xl border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
          >
            {CREATION_PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-4">
          <label htmlFor="creation-title" className="block text-xs font-semibold text-[#132620] mb-1">
            Nom de ta création
          </label>
          <input
            id="creation-title"
            type="text"
            required
            maxLength={60}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex. Mon coffre-fort à 3 essais"
            className="w-full px-3 py-2 text-xs rounded-xl border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
          />
        </div>

        <div className="md:col-span-3">
          <label htmlFor="creation-note" className="block text-xs font-semibold text-[#132620] mb-1">
            Ce que j’ai appris
          </label>
          <input
            id="creation-note"
            type="text"
            maxLength={140}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ex. Bloquer après 3 faux codes"
            className="w-full px-3 py-2 text-xs rounded-xl border border-[#C5D6CE] bg-white text-[#132620] focus:outline-none focus:ring-2 focus:ring-[#168061]"
          />
        </div>

        <div className="md:col-span-2">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#168061] hover:bg-[#11694F] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ajouter</span>
          </button>
        </div>
      </form>

      {/* Logged Creations List */}
      {creations.length === 0 ? (
        <p className="text-xs text-[#5A6E66] text-center py-4">
          Aucune création enregistrée pour l’instant. Ajoute ton premier projet Scratch, Code.org,
          CodeCombat ou Roblox ci-dessus !
        </p>
      ) : (
        <div className="divide-y divide-[#EDF3EF] border-y border-[#EDF3EF]">
          {creations.map((item) => (
            <div
              key={item.id}
              className="py-3.5 flex items-start justify-between gap-4 text-xs"
            >
              <div className="space-y-0.5 min-w-0">
                <p className="text-[#5A6E66] tabular-nums">
                  <strong className="text-[#168061]">{item.platform}</strong> · {item.createdAt}
                </p>
                <p className="text-sm font-semibold text-[#132620]">{item.title}</p>
                <p className="text-[#5A6E66]">{item.note}</p>
              </div>
              <button
                type="button"
                onClick={() => onRemoveCreation(item.id)}
                aria-label={`Supprimer ${item.title}`}
                className="p-2 text-[#5A6E66] hover:text-[#B42318] hover:bg-[#FEF3F2] rounded-lg transition-colors cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
