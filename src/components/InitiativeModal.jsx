import React, { useState } from 'react';
import { X, Shuffle, Play, ArrowUp, ArrowDown, Eye, EyeOff, RotateCcw, Sparkles } from 'lucide-react';

export default function InitiativeModal({
  open,
  onClose,
  heroes = [],
  initiative,
  onToggleEnabled,
  onUpdateConfig,
  onDrawNext,
  onNewRound,
  onMoveUpcomingCard,
  onResetInitiative,
}) {
  const [peekDeck, setPeekDeck] = useState(false);

  if (!open) return null;

  const {
    enabled,
    round,
    currentCard,
    deck = [],
    acted = [],
    zargonWaveCount = 1,
    includeTwistCard = false,
  } = initiative;

  return (
    <div
      className="fixed inset-0 z-[130] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] bg-stone-950 border-2 border-indigo-700/70 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="px-4 py-3 bg-gradient-to-r from-indigo-950 via-stone-900 to-stone-950 border-b border-indigo-800/50 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl">⚡</span>
              <h2 className="text-base sm:text-lg font-black text-indigo-200">
                Sistema de Iniciativa Dinámica (Estilo AGS)
              </h2>
            </div>
            <p className="text-xs text-stone-400 mt-0.5">
              En vez de orden fijo, cada ronda se baraja un mazo de turnos y se sincroniza en vivo con el celular de cada héroe.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cuerpo */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Switch principal + opciones */}
          <div className="p-3.5 rounded-xl bg-stone-900/90 border border-stone-800 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-stone-100">
                  {enabled ? '✅ Iniciativa Dinámica ACTIVA' : '⚪ Modo Clásico (Iniciativa Desactivada)'}
                </div>
                <div className="text-[11px] text-stone-400">
                  {enabled
                    ? 'Los celulares de los jugadores muestran de quién es el turno actual.'
                    : 'Actívala para barajar cartas de turno cada ronda.'}
                </div>
              </div>
              <button
                onClick={() => onToggleEnabled(!enabled)}
                className={`px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
                  enabled
                    ? 'bg-emerald-700 hover:bg-emerald-600 text-white'
                    : 'bg-indigo-700 hover:bg-indigo-600 text-white'
                }`}
              >
                {enabled ? 'Desactivar' : '⚡ Activar Ahora'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-stone-800">
              <div className="flex items-center justify-between gap-2 bg-stone-950/70 px-3 py-2 rounded-lg border border-stone-800">
                <span className="text-xs font-semibold text-stone-300">😈 Cartas de Zargon:</span>
                <div className="flex items-center gap-1">
                  {[1, 2].map((n) => (
                    <button
                      key={n}
                      onClick={() => onUpdateConfig({ zargonWaveCount: n })}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                        zargonWaveCount === n
                          ? 'bg-red-700 text-white'
                          : 'bg-stone-800 text-stone-400 hover:bg-stone-700'
                      }`}
                    >
                      {n === 1 ? '1 (Todos)' : '2 Oleadas'}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => onUpdateConfig({ includeTwistCard: !includeTwistCard })}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                  includeTwistCard
                    ? 'bg-purple-950/60 border-purple-700/70 text-purple-200'
                    : 'bg-stone-950/70 border-stone-800 text-stone-400 hover:text-stone-200'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Carta Evento de Ronda
                </span>
                <span className="font-black">{includeTwistCard ? 'SÍ' : 'NO'}</span>
              </button>
            </div>
          </div>

          {heroes.length === 0 && (
            <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-700/50 text-xs text-amber-200">
              ⚠️ Todavía no hay héroes en la campaña. Crea o vincula héroes para que sus cartas aparezcan en el mazo de iniciativa.
            </div>
          )}

          {/* Carta Actual */}
          {enabled && (
            <>
              <div className="rounded-2xl border-2 p-4 text-center space-y-2 transition bg-gradient-to-b from-stone-900 to-stone-950 border-indigo-600/60">
                <div className="flex items-center justify-between text-[11px] font-bold text-stone-400">
                  <span>RONDA {round}</span>
                  <span>
                    Restantes en mazo: <strong className="text-indigo-300">{deck.length}</strong>
                  </span>
                </div>

                {currentCard ? (
                  <div
                    className={`my-2 p-4 rounded-xl border ${
                      currentCard.kind === 'zargon'
                        ? 'bg-red-950/60 border-red-700/80'
                        : currentCard.kind === 'twist'
                        ? 'bg-purple-950/60 border-purple-700/80'
                        : 'bg-emerald-950/50 border-emerald-700/80'
                    }`}
                  >
                    <div className="text-3xl mb-1">{currentCard.icon}</div>
                    <div className="text-[10px] uppercase tracking-widest font-black text-stone-400">
                      {currentCard.kind === 'zargon'
                        ? 'Turno del Malvado Brujo'
                        : currentCard.kind === 'twist'
                        ? 'Giro de Iniciativa'
                        : 'Turno del Héroe'}
                    </div>
                    <div className="text-xl font-black text-white mt-0.5">{currentCard.name}</div>
                    {currentCard.subtitle && (
                      <div className="text-xs text-stone-300 mt-1">{currentCard.subtitle}</div>
                    )}
                  </div>
                ) : (
                  <div className="py-5 text-stone-400 text-xs">
                    Pulsa <strong className="text-indigo-300">Robar Siguiente Turno</strong> para revelar la primera carta de la Ronda {round}.
                  </div>
                )}

                <div className="flex items-center justify-center gap-2 flex-wrap pt-1">
                  {deck.length > 0 ? (
                    <button
                      onClick={onDrawNext}
                      className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-black flex items-center gap-2 cursor-pointer shadow-lg"
                    >
                      <Play className="w-4 h-4 fill-current" /> Robar Siguiente Turno ({deck.length})
                    </button>
                  ) : (
                    <button
                      onClick={onNewRound}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-black flex items-center gap-2 cursor-pointer shadow-lg"
                    >
                      <Shuffle className="w-4 h-4" /> Iniciar Ronda {round + 1} (Barajar)
                    </button>
                  )}

                  {deck.length > 0 && (
                    <button
                      onClick={onNewRound}
                      className="px-3 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      title="Terminar esta ronda y barajar una nueva"
                    >
                      <Shuffle className="w-3.5 h-3.5" /> Nueva Ronda
                    </button>
                  )}

                  <button
                    onClick={onResetInitiative}
                    className="px-3 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    title="Reiniciar a Ronda 1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reiniciar
                  </button>
                </div>
              </div>

              {/* Ya actuaron */}
              {acted.length > 0 && (
                <div className="p-3 rounded-xl bg-stone-900/60 border border-stone-800">
                  <div className="text-[11px] font-bold text-stone-400 uppercase mb-1.5">
                    Ya actuaron en Ronda {round}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {acted.map((c) => (
                      <span
                        key={c.uid}
                        className="text-xs px-2 py-1 rounded-lg bg-stone-800/90 text-stone-400 line-through"
                      >
                        {c.icon} {c.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Vista secreta del DM / Reordenar (Confusión) */}
              {deck.length > 0 && (
                <div className="p-3 rounded-xl bg-stone-900/60 border border-stone-800 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-stone-400 uppercase">
                      Cartas por salir ({deck.length}) · Control DM / Confusión
                    </span>
                    <button
                      onClick={() => setPeekDeck((p) => !p)}
                      className="text-xs font-bold text-indigo-300 hover:text-indigo-200 flex items-center gap-1 cursor-pointer"
                    >
                      {peekDeck ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      {peekDeck ? 'Ocultar Orden' : 'Espiar / Reordenar'}
                    </button>
                  </div>

                  {peekDeck && (
                    <div className="space-y-1.5">
                      {deck.map((card, idx) => (
                        <div
                          key={card.uid}
                          className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-stone-950 border border-stone-800"
                        >
                          <div className="text-xs font-bold text-stone-200 flex items-center gap-2">
                            <span className="text-stone-500 font-mono">#{idx + 1}</span>
                            <span>{card.icon}</span>
                            <span>{card.name}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => onMoveUpcomingCard(idx, -1)}
                              disabled={idx === 0}
                              className="p-1 rounded bg-stone-800 hover:bg-stone-700 disabled:opacity-30 text-stone-300 cursor-pointer"
                              title="Subir en el orden"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => onMoveUpcomingCard(idx, 1)}
                              disabled={idx === deck.length - 1}
                              className="p-1 rounded bg-stone-800 hover:bg-stone-700 disabled:opacity-30 text-stone-300 cursor-pointer"
                              title="Bajar en el orden"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
