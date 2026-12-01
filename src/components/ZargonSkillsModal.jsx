import React, { useMemo, useState } from 'react';
import { X, Shuffle, RotateCcw, Plus, Trash2, Search, Zap, Undo2, EyeOff } from 'lucide-react';
import {
  ZARGON_SKILLS_31,
  calcRecommendedZargonSkillCount,
  shuffleCards,
} from '../data/zargonAndInitiative';

export default function ZargonSkillsModal({
  open,
  onClose,
  heroes = [],
  draftedSkills = [],
  setDraftedSkills,
  onActivateSkill,
  onOpenInitiative,
}) {
  const [tab, setTab] = useState('deck'); // 'deck' | 'catalog'
  const [filterCat, setFilterCat] = useState('all'); // 'all' | 'general' | 'monster'
  const [query, setQuery] = useState('');

  const recommendedCount = useMemo(() => calcRecommendedZargonSkillCount(heroes), [heroes]);

  const filteredCatalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ZARGON_SKILLS_31.filter((s) => {
      if (filterCat !== 'all' && s.category !== filterCat) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.effect.toLowerCase().includes(q) ||
        s.monsters.some((m) => m.toLowerCase().includes(q))
      );
    });
  }, [filterCat, query]);

  if (!open) return null;

  const remainingReady = draftedSkills.filter((d) => !d.used).length;

  const handleRandomDraft = () => {
    const count = recommendedCount;
    const generalPool = shuffleCards(ZARGON_SKILLS_31.filter((s) => s.category === 'general'));
    const monsterPool = shuffleCards(ZARGON_SKILLS_31.filter((s) => s.category === 'monster'));
    const genCount = Math.max(1, Math.round(count * 0.4));
    const monCount = Math.max(1, count - genCount);
    const picked = [...generalPool.slice(0, genCount), ...monsterPool.slice(0, monCount)];
    const entries = shuffleCards(picked).map((skill) => ({
      uid: `${skill.id}_${Math.random().toString(36).slice(2, 7)}`,
      skillId: skill.id,
      used: false,
      usesCount: 0,
    }));
    setDraftedSkills(entries);
    setTab('deck');
  };

  const handleAddSkill = (skill) => {
    const alreadyExists = draftedSkills.some((d) => d.skillId === skill.id);
    if (alreadyExists && !skill.canStack) return;
    setDraftedSkills((prev) => [
      ...prev,
      {
        uid: `${skill.id}_${Math.random().toString(36).slice(2, 7)}`,
        skillId: skill.id,
        used: false,
        usesCount: 0,
      },
    ]);
  };

  const handleRemoveEntry = (uid) => {
    setDraftedSkills((prev) => prev.filter((d) => d.uid !== uid));
  };

  const handleTriggerEntry = (entry, skill) => {
    setDraftedSkills((prev) =>
      prev.map((d) =>
        d.uid === entry.uid
          ? {
              ...d,
              used: skill.reusable ? false : true,
              usesCount: (d.usesCount || 0) + 1,
            }
          : d
      )
    );
    onActivateSkill?.(skill);
  };

  const handleUndoEntry = (uid) => {
    setDraftedSkills((prev) =>
      prev.map((d) =>
        d.uid === uid
          ? {
              ...d,
              used: false,
              usesCount: Math.max(0, (d.usesCount || 1) - 1),
            }
          : d
      )
    );
  };

  const handleResetUsed = () => {
    setDraftedSkills((prev) => prev.map((d) => ({ ...d, used: false, usesCount: 0 })));
  };

  return (
    <div
      className="fixed inset-0 z-[130] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] bg-stone-950 border-2 border-red-800/70 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="px-4 py-3 bg-gradient-to-r from-red-950/90 via-stone-900 to-stone-950 border-b border-red-900/50 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xl">😈</span>
              <h2 className="text-base sm:text-lg font-black text-red-200 tracking-wide">
                Poderes Secretos de Zargon (DM)
              </h2>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-red-900/70 text-red-100 border border-red-700/60">
                {remainingReady}/{draftedSkills.length} listos
              </span>
            </div>
            <p className="text-xs text-stone-400 mt-0.5 flex items-center gap-1.5">
              <EyeOff className="w-3.5 h-3.5 text-red-400 shrink-0" />
              Selección secreta del DM · Recomendado para tu grupo: <strong className="text-amber-300">{recommendedCount} poderes</strong> (escala con nivel de héroes).
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 cursor-pointer shrink-0"
            title="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Pestañas y acciones rápidas */}
        <div className="px-4 py-2.5 bg-stone-900/80 border-b border-stone-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setTab('deck')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                tab === 'deck'
                  ? 'bg-red-700 text-white shadow'
                  : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
              }`}
            >
              🃏 Mi Mazo Secreto ({draftedSkills.length})
            </button>
            <button
              onClick={() => setTab('catalog')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                tab === 'catalog'
                  ? 'bg-amber-700 text-white shadow'
                  : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
              }`}
            >
              📖 Catálogo Completo (31)
            </button>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={handleRandomDraft}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-purple-800 hover:bg-purple-700 text-white flex items-center gap-1.5 cursor-pointer"
              title={`Roba ${recommendedCount} poderes secretos al azar`}
            >
              <Shuffle className="w-3.5 h-3.5" /> Robar {recommendedCount} al Azar
            </button>
            {draftedSkills.length > 0 && (
              <>
                <button
                  onClick={handleResetUsed}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-stone-800 hover:bg-stone-700 text-amber-300 flex items-center gap-1 cursor-pointer"
                  title="Reactivar todos los poderes usados del mazo"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Resetear
                </button>
                <button
                  onClick={() => setDraftedSkills([])}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-stone-800 hover:bg-red-900/70 text-stone-300 hover:text-red-200 flex items-center gap-1 cursor-pointer"
                  title="Vaciar mazo secreto"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Vaciar
                </button>
              </>
            )}
          </div>
        </div>

        {/* Contenido */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {tab === 'deck' ? (
            draftedSkills.length === 0 ? (
              <div className="text-center py-10 px-4 border border-dashed border-stone-700 rounded-xl bg-stone-900/40">
                <div className="text-4xl mb-2">😈</div>
                <p className="text-sm font-bold text-stone-200">
                  Aún no has armado tu Mazo Secreto de Zargon para esta misión
                </p>
                <p className="text-xs text-stone-400 mt-1 max-w-md mx-auto">
                  Los héroes no saben qué trucos traes escondidos. Puedes robar{' '}
                  <strong className="text-amber-300">{recommendedCount} poderes al azar</strong> o elegirlos uno por uno en el catálogo de 31 habilidades.
                </p>
                <div className="mt-4 flex items-center justify-center gap-2 flex-wrap">
                  <button
                    onClick={handleRandomDraft}
                    className="px-4 py-2 rounded-lg bg-purple-700 hover:bg-purple-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Shuffle className="w-4 h-4" /> Robar {recommendedCount} Poderes al Azar
                  </button>
                  <button
                    onClick={() => setTab('catalog')}
                    className="px-4 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold cursor-pointer"
                  >
                    📖 Elegir del Catálogo (31)
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {draftedSkills.map((entry) => {
                  const skill = ZARGON_SKILLS_31.find((s) => s.id === entry.skillId);
                  if (!skill) return null;
                  return (
                    <div
                      key={entry.uid}
                      className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 transition ${
                        entry.used
                          ? 'bg-stone-900/40 border-stone-800 opacity-60'
                          : skill.category === 'general'
                          ? 'bg-gradient-to-br from-red-950/50 to-stone-900 border-red-800/60'
                          : 'bg-gradient-to-br from-amber-950/35 to-stone-900 border-amber-800/50'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-xl shrink-0">{skill.icon}</span>
                            <div className="min-w-0">
                              <h3 className="text-sm font-black text-stone-100 leading-tight">
                                {skill.name}
                              </h3>
                              <div className="flex items-center gap-1.5 flex-wrap mt-1">
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-stone-800 text-amber-300 border border-stone-700">
                                  {skill.actionType}
                                </span>
                                {skill.reusable && (
                                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-700/60">
                                    ♻️ Conservable / Recargable
                                  </span>
                                )}
                                {entry.usesCount > 0 && (
                                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-900/70 text-red-200">
                                    Usado {entry.usesCount}×
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() => handleRemoveEntry(entry.uid)}
                            className="p-1 rounded hover:bg-stone-800 text-stone-500 hover:text-red-400 cursor-pointer shrink-0"
                            title="Quitar del mazo"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="mt-2 flex flex-wrap gap-1">
                          {skill.monsters.map((m) => (
                            <span
                              key={m}
                              className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-stone-800/90 text-stone-300"
                            >
                              {skill.category === 'general' ? '😈 ' : '👹 '}
                              {m}
                            </span>
                          ))}
                        </div>

                        <p className="text-[11px] text-amber-200/90 mt-2">
                          <strong>Cuándo:</strong> {skill.trigger}
                        </p>
                        <p className="text-xs text-stone-300 mt-1 leading-relaxed">
                          {skill.effect}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-stone-800/80">
                        {!entry.used ? (
                          <button
                            onClick={() => handleTriggerEntry(entry, skill)}
                            className="flex-1 py-1.5 px-3 rounded-lg bg-red-700 hover:bg-red-600 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shadow"
                          >
                            <Zap className="w-3.5 h-3.5" /> Activar y Anunciar a Héroes
                          </button>
                        ) : (
                          <button
                            onClick={() => handleUndoEntry(entry.uid)}
                            className="flex-1 py-1.5 px-3 rounded-lg bg-stone-800 hover:bg-stone-700 text-amber-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Undo2 className="w-3.5 h-3.5" /> Deshacer Uso
                          </button>
                        )}

                        {skill.id === 'z_confusion' && onOpenInitiative && (
                          <button
                            onClick={() => {
                              onClose();
                              onOpenInitiative();
                            }}
                            className="py-1.5 px-2.5 rounded-lg bg-indigo-700 hover:bg-indigo-600 text-white text-[11px] font-bold cursor-pointer shrink-0"
                            title="Abrir mazo de Iniciativa para reordenar turnos"
                          >
                            🌀 Iniciativa
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            <>
              {/* Filtros de catálogo */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-3.5 h-3.5 text-stone-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Buscar poder, monstruo o efecto..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-xs text-stone-100 placeholder-stone-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div className="flex items-center gap-1">
                  {[
                    { id: 'all', label: 'Todos (31)' },
                    { id: 'general', label: '😈 DM (11)' },
                    { id: 'monster', label: '👹 Monstruos (20)' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setFilterCat(f.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                        filterCat === f.id
                          ? 'bg-amber-700 text-white'
                          : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {filteredCatalog.map((skill) => {
                  const countInDeck = draftedSkills.filter((d) => d.skillId === skill.id).length;
                  const canAdd = countInDeck === 0 || skill.canStack;
                  return (
                    <div
                      key={skill.id}
                      className="rounded-xl border border-stone-800 bg-stone-900/70 p-3 flex flex-col justify-between gap-2"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-lg shrink-0">{skill.icon}</span>
                            <span className="text-xs font-black text-stone-100 truncate">
                              {skill.name}
                            </span>
                          </div>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-stone-800 text-amber-300 shrink-0">
                            {skill.actionType}
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {skill.monsters.map((m) => (
                            <span
                              key={m}
                              className="text-[10px] px-1.5 py-0.5 rounded bg-stone-800 text-stone-400"
                            >
                              {m}
                            </span>
                          ))}
                        </div>
                        <p className="text-[11px] text-stone-300 mt-1.5 leading-snug">
                          {skill.effect}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-stone-800/80">
                        <span className="text-[10px] text-stone-500">
                          {countInDeck > 0 ? `En mazo: ${countInDeck}` : 'No elegido'}
                        </span>
                        <button
                          onClick={() => handleAddSkill(skill)}
                          disabled={!canAdd}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                            canAdd
                              ? 'bg-red-800 hover:bg-red-700 text-white'
                              : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                          }`}
                        >
                          <Plus className="w-3 h-3" /> {canAdd ? 'Añadir al Mazo' : 'Ya en Mazo'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
