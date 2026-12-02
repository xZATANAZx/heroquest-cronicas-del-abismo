import React, { useMemo, useState } from 'react';
import { Printer, Search, Users, FileText, BookOpen, Sparkles } from 'lucide-react';
import {
  D20_STATS_META,
  D20_TABLETOP_RULES,
  PORTABILITY_AND_EQUIP_RULES,
  SPELL_AND_ABILITY_USAGE_RULES,
  formatModSigned,
  getAllTabletopHeroes,
} from '../data/tabletopHeroesD20';
import { FQ_POTIONS_TABLE, FQ_CHAOS_SPELLS_D20 } from '../data/fetenquestData';
import {
  FQ_ARMORY_CATALOG,
  FQ_SPELL_SCHOOLS,
  FQ_SCROLLS_DETAILED,
  FQ_TRAPS_RULES,
  FQ_BOARD_TRAPS,
  FQ_TREASURE_TRAPS,
  FQ_RANK_PROGRESSION,
} from '../data/fetenquestExtendedData';
import { CRAFTING_RECIPES, MATERIALS_CATALOG } from '../data/craftingSystem';

export default function TabletopPrintStudio() {
  const heroes = useMemo(() => getAllTabletopHeroes(), []);
  const [subTab, setSubTab] = useState('gallery'); // 'gallery' | 'sheet' | 'catalogs'
  const [search, setSearch] = useState('');
  const [selectedHeroId, setSelectedHeroId] = useState(heroes[0]?.id || 'fq_barbaro');
  const [sheetMode, setSheetMode] = useState('blank'); // 'blank' | 'prefilled'
  const [catalogSection, setCatalogSection] = useState('craft'); // 'craft' | 'armory' | 'potions' | 'scrolls' | 'magic' | 'traps'
  const [selectedSchoolId, setSelectedSchoolId] = useState(FQ_SPELL_SCHOOLS[0]?.id || 'agua');

  const selectedHero = useMemo(
    () => heroes.find((h) => h.id === selectedHeroId) || heroes[0],
    [heroes, selectedHeroId]
  );

  const filteredHeroes = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return heroes;
    return heroes.filter(
      (h) =>
        h.name.toLowerCase().includes(q) ||
        h.role.toLowerCase().includes(q) ||
        (h.summary || '').toLowerCase().includes(q) ||
        (h.abilities || []).some((a) => a.name.toLowerCase().includes(q))
    );
  }, [heroes, search]);

  const handlePrint = () => window.print();
  const pre = sheetMode === 'prefilled' ? selectedHero : null;

  return (
    <div className="space-y-5">
      <style>{`
        @media print {
          body { background: #ffffff !important; color: #111827 !important; }
          .no-print { display: none !important; }
          .print-sheet-page {
            box-shadow: none !important;
            border: 1.5px solid #1f2937 !important;
            margin: 0 auto !important;
            padding: 12mm !important;
            width: 100% !important;
            max-width: none !important;
            page-break-after: always;
            break-after: page;
            background: #ffffff !important;
            color: #111827 !important;
          }
          .print-sheet-page:last-child {
            page-break-after: auto;
            break-after: auto;
          }
        }
      `}</style>

      {/* Cabecera */}
      <div className="no-print grimoire-panel rounded-2xl p-4 sm:p-5 space-y-3 border-amber-600/50">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-black text-amber-300 flex items-center gap-2">
              🎲 Mesa Física · HeroQuest + Dado D20 (Papel y Lápiz)
            </h2>
            <p className="text-xs text-stone-300 mt-0.5">
              25 Héroes con Dados de Combate HeroQuest (ATQ, DEF, PC, PM), Características D20, Rangos por Retos, Crafteo, Pergaminos, Trampas y Hojas Imprimibles de 2 páginas.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (subTab === 'gallery') setSubTab('sheet');
              setTimeout(() => window.print(), 120);
            }}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-2 cursor-pointer shadow-lg"
          >
            <Printer className="w-4 h-4" /> Imprimir Vista Actual / PDF
          </button>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-stone-800">
          {[
            { id: 'gallery', icon: Users, label: '1. Presentar Héroes (25 Clases)' },
            { id: 'sheet', icon: FileText, label: '2. Hoja de Personaje Imprimible (2 Págs.)' },
            { id: 'catalogs', icon: BookOpen, label: '3. Catálogos (Crafteo, Armería, Pociones, Pergaminos, Magia, Trampas)' },
          ].map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition border ${
                  active
                    ? 'bg-amber-500 text-slate-950 border-amber-300 shadow'
                    : 'bg-stone-900 text-stone-300 border-stone-700 hover:border-amber-500/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ================================================================== */}
      {/* TAB 1: GALERÍA DE PRESENTACIÓN DE LOS 25 HÉROES                    */}
      {/* ================================================================== */}
      {subTab === 'gallery' && (
        <div className="no-print space-y-4">
          {/* Guía rápida de dados: HeroQuest + D20 */}
          <div className="grimoire-panel rounded-2xl p-4 border-indigo-700/50 bg-indigo-950/20 grid grid-cols-1 md:grid-cols-3 gap-2.5 text-[11px]">
            <div className="p-2.5 rounded-xl bg-stone-950/85 border border-stone-800">
              <div className="font-black text-amber-300">⚔️ Dados de Combate (HeroQuest)</div>
              <div className="text-stone-300 leading-snug mt-0.5">
                Todo el combate usa <strong>ATQ DC</strong> (Calaveras) y <strong>DEF DC</strong> (Escudos), descontando <strong>Puntos de Cuerpo (PC)</strong> y <strong>Puntos de Mente (PM)</strong>.
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-stone-950/85 border border-stone-800">
              <div className="font-black text-indigo-300">🎲 Dado D20 (Pruebas, Trampas y Crafteo)</div>
              <div className="text-stone-300 leading-snug mt-0.5">
                Tira <strong>1D20 + FUE / AGI / MEN / VOL</strong> vs CD (10 Fácil · 15 Normal · 20 Difícil). <strong>20</strong> = Crítico · <strong>1</strong> = Pifia.
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-stone-950/85 border border-stone-800">
              <div className="font-black text-cyan-300">🌬️ 2D6 (Movimiento y Vientos de la Magia)</div>
              <div className="text-stone-300 leading-snug mt-0.5">
                Movimiento clásico con <strong>2D6</strong> y Vientos de la Magia con <strong>2D6 − piezas de Metal Pesado</strong>.
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Lista de los 25 héroes */}
            <div className="lg:col-span-4 grimoire-panel rounded-2xl p-3.5 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar héroe, rol o habilidad..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-100 placeholder-stone-500 focus:outline-none focus:border-amber-500"
                />
              </div>
              <div className="space-y-1.5 max-h-[640px] overflow-y-auto pr-1">
                {filteredHeroes.map((h) => {
                  const active = h.id === selectedHero?.id;
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => setSelectedHeroId(h.id)}
                      className={`w-full text-left p-2.5 rounded-xl border transition cursor-pointer ${
                        active
                          ? 'bg-amber-950/50 border-amber-400 shadow'
                          : 'bg-stone-950/70 border-stone-800 hover:border-stone-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-xs text-stone-100 truncate">{h.name}</span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-stone-800 text-amber-300 shrink-0">
                          {h.role}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-[10px] text-stone-400 font-mono flex-wrap">
                        <span className="text-red-300">⚔️{h.at}</span>
                        <span className="text-amber-300">🛡️{h.def}</span>
                        <span className="text-emerald-300">❤️{h.pc}PC</span>
                        <span className="text-cyan-300">🧠{h.pm}PM</span>
                        <span className="text-indigo-300">
                          FUE{formatModSigned(h.d20Stats.FUE)} AGI{formatModSigned(h.d20Stats.AGI)} MEN{formatModSigned(h.d20Stats.MEN)} VOL{formatModSigned(h.d20Stats.VOL)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Ficha de Presentación Grande */}
            {selectedHero && (
              <div className="lg:col-span-8 grimoire-panel rounded-2xl p-5 space-y-4 border-amber-600/50">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-800 pb-3">
                  <div>
                    <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-950 border border-amber-600/60 text-amber-300">
                      {selectedHero.role}
                    </span>
                    <h3 className="font-display text-2xl font-black text-white mt-1.5">
                      {selectedHero.name}
                    </h3>
                    {selectedHero.summary && (
                      <p className="text-xs text-stone-300 mt-1">{selectedHero.summary}</p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSheetMode('blank');
                        setSubTab('sheet');
                      }}
                      className="px-3 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-200 text-xs font-bold cursor-pointer"
                    >
                      📝 Hoja en Blanco
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSheetMode('prefilled');
                        setSubTab('sheet');
                      }}
                      className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black cursor-pointer shadow"
                    >
                      🖨️ Ver Hoja Imprimible
                    </button>
                  </div>
                </div>

                {/* Stats Base HeroQuest (ATQ / DEF / PC / PM / MOV) */}
                <div className="grid grid-cols-5 gap-2 text-center">
                  {[
                    { lbl: 'ATAQUE (DC)', val: `${selectedHero.at} DC`, cls: 'text-red-300 border-red-900/60 bg-red-950/25' },
                    { lbl: 'DEFENSA (DC)', val: `${selectedHero.def} DC`, cls: 'text-amber-200 border-amber-900/60 bg-amber-950/25' },
                    { lbl: 'CUERPO (PC)', val: `${selectedHero.pc} PC`, cls: 'text-emerald-300 border-emerald-900/60 bg-emerald-950/25' },
                    { lbl: 'MENTE (PM)', val: `${selectedHero.pm} PM`, cls: 'text-cyan-300 border-cyan-900/60 bg-cyan-950/25' },
                    { lbl: 'MOVIMIENTO', val: '2D6', cls: 'text-sky-200 border-sky-900/60 bg-sky-950/25' },
                  ].map((s) => (
                    <div key={s.lbl} className={`p-2.5 rounded-xl border ${s.cls}`}>
                      <div className="text-[9px] font-bold text-stone-400 uppercase">{s.lbl}</div>
                      <div className="font-black text-sm sm:text-base mt-0.5">{s.val}</div>
                    </div>
                  ))}
                </div>

                {/* 4 Características D20 */}
                <div className="p-3.5 rounded-xl bg-indigo-950/30 border border-indigo-700/50 space-y-2.5">
                  <div className="text-xs font-black uppercase tracking-wider text-indigo-300">
                    🎲 Características D20 (Pruebas, Trampas, Acertijos, Crafteo y Salvaciones)
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-center">
                    {D20_STATS_META.map((st) => (
                      <div key={st.key} className="p-2 rounded-xl bg-stone-950/90 border border-indigo-800/50">
                        <div className="text-[10px] font-bold text-stone-400">
                          {st.icon} {st.key}
                        </div>
                        <div className="text-lg font-black text-white">
                          {formatModSigned(selectedHero.d20Stats[st.key])}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="text-xs text-indigo-100 bg-black/30 rounded-lg p-2.5 border border-indigo-800/40">
                    <strong className="text-amber-300">✨ Rasgo D20 de Clase:</strong> {selectedHero.d20Trait}
                  </div>
                </div>

                {/* Equipo Inicial y Restricciones */}
                {(selectedHero.startingGear || selectedHero.restrictions) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    {selectedHero.startingGear && (
                      <div className="p-3 rounded-xl bg-stone-950/80 border border-stone-800">
                        <div className="text-[10px] font-black uppercase text-emerald-300">🎒 Equipo Inicial</div>
                        <p className="text-stone-200 mt-1 leading-snug">{selectedHero.startingGear}</p>
                      </div>
                    )}
                    {selectedHero.restrictions && (
                      <div className="p-3 rounded-xl bg-stone-950/80 border border-stone-800">
                        <div className="text-[10px] font-black uppercase text-rose-300">⚖️ Limitaciones de Equipo</div>
                        <p className="text-stone-200 mt-1 leading-snug">{selectedHero.restrictions}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Habilidades de Clase */}
                <div className="space-y-2">
                  <div className="text-xs font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> Habilidades de Clase ({(selectedHero.abilities || []).length})
                  </div>
                  <div className="space-y-2">
                    {(selectedHero.abilities || []).map((ab, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-stone-950/85 border border-emerald-900/50 text-xs space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <strong className="text-emerald-200">{ab.name}</strong>
                          {ab.usage && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-stone-900 border border-amber-600/40 text-amber-200 font-bold">
                              {ab.usage}
                            </span>
                          )}
                        </div>
                        <p className="text-stone-300 leading-relaxed">{ab.text}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Rangos por Retos Completados */}
                <div className="space-y-2">
                  <div className="text-xs font-black uppercase tracking-wider text-amber-300">
                    🏅 Progresión de Rangos por Retos Completados
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                    {selectedHero.officialRanks.slice(0, 8).map((rk) => (
                      <div key={rk.rank} className="p-2 rounded-xl bg-stone-950/80 border border-stone-800">
                        <strong className="text-amber-300">
                          Rango {rk.rank} · {rk.title} ({rk.questsReq} retos):
                        </strong>{' '}
                        <span className="text-stone-300">{rk.heroReward || '+1 PC o +1 PM'}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Escuelas de Magia */}
                {selectedHero.schools.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-black uppercase tracking-wider text-purple-300">
                      🔮 Escuelas de Magia ({selectedHero.schools.length})
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {selectedHero.schools.map((sc) => (
                        <div key={sc.id} className="p-3 rounded-xl bg-purple-950/25 border border-purple-800/50 text-xs space-y-1">
                          <div className="font-black text-purple-200">{sc.name}</div>
                          <ul className="space-y-0.5 text-[11px] text-stone-300">
                            {sc.spells.map((sp) => (
                              <li key={sp.name}>• <strong>{sp.name}:</strong> {sp.text}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 2: HOJA DE PERSONAJE MODERNA Y ESPACIOSA (2 PÁGINAS A4/CARTA)  */}
      {/* SIN MENCIONES DE D&D NI FETENQUEST · CON PC Y PM CLAROS · 1 USO ☐ */}
      {/* ================================================================== */}
      {subTab === 'sheet' && (
        <div className="space-y-4">
          <div className="no-print grimoire-panel rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSheetMode('blank')}
                className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer border ${
                  sheetMode === 'blank'
                    ? 'bg-emerald-600 text-white border-emerald-400'
                    : 'bg-stone-900 text-stone-300 border-stone-700'
                }`}
              >
                📝 Hoja en Blanco (100% Manual a Lápiz)
              </button>
              <button
                type="button"
                onClick={() => setSheetMode('prefilled')}
                className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer border ${
                  sheetMode === 'prefilled'
                    ? 'bg-amber-500 text-slate-950 border-amber-300'
                    : 'bg-stone-900 text-stone-300 border-stone-700'
                }`}
              >
                ✨ Pre-rellenada con Héroe
              </button>
              {sheetMode === 'prefilled' && (
                <select
                  value={selectedHeroId}
                  onChange={(e) => setSelectedHeroId(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-stone-950 border border-amber-500/60 text-amber-200 text-xs font-bold cursor-pointer"
                >
                  {heroes.map((h) => (
                    <option key={h.id} value={h.id} className="bg-stone-900">
                      {h.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-2 cursor-pointer shadow"
            >
              <Printer className="w-4 h-4" /> Imprimir 2 Páginas / Guardar PDF
            </button>
          </div>

          {/* ===================== PÁGINA 1: COMBATE, PC/PM, D20 Y EQUIPO ===================== */}
          <div className="print-sheet-page max-w-[900px] mx-auto bg-white text-stone-900 rounded-2xl p-6 sm:p-8 shadow-2xl border-2 border-stone-300 space-y-5">
            <div className="border-b-2 border-stone-900 pb-3 flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-[10px] font-black uppercase tracking-[0.22em] text-stone-500">
                  HEROQUEST · CRÓNICAS DEL ABISMO
                </div>
                <h1 className="text-2xl font-black tracking-tight text-stone-900">
                  HOJA DE PERSONAJE — PÁGINA 1 (COMBATE Y EQUIPO)
                </h1>
              </div>
              <div className="text-xs font-bold text-stone-800 border-2 border-stone-700 rounded-xl px-3.5 py-1.5 bg-stone-50">
                💰 Oro (MO): <span className="inline-block w-24 border-b border-stone-600" />
              </div>
            </div>

            {/* Identidad + Rangos */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="border-2 border-stone-800 rounded-xl p-2.5">
                <div className="text-[9px] font-black uppercase text-stone-500">Nombre del Héroe</div>
                <div className="h-6 border-b border-dashed border-stone-400 mt-1 font-bold text-sm" />
              </div>
              <div className="border-2 border-stone-800 rounded-xl p-2.5">
                <div className="text-[9px] font-black uppercase text-stone-500">Clase / Héroe</div>
                <div className="h-6 border-b border-dashed border-stone-400 mt-1 font-bold text-sm truncate">
                  {pre ? pre.name.split('/')[0].trim() : ''}
                </div>
              </div>
              <div className="border-2 border-stone-800 rounded-xl p-2.5">
                <div className="text-[9px] font-black uppercase text-stone-500">Jugador</div>
                <div className="h-6 border-b border-dashed border-stone-400 mt-1" />
              </div>
              <div className="border-2 border-stone-800 rounded-xl p-2.5">
                <div className="text-[9px] font-black uppercase text-stone-500">Rango / Retos Completados</div>
                <div className="h-6 border-b border-dashed border-stone-400 mt-1 text-[10px] text-stone-600 flex items-end justify-between font-bold">
                  <span>Rango: ___</span>
                  <span>Retos: ___</span>
                </div>
              </div>
            </div>

            {/* Bloque Central: Estadísticas HeroQuest (ATQ, DEF, PC, PM, MOV) + 4 Características D20 */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-7 border-2 border-stone-900 rounded-xl p-3.5 space-y-3">
                <div className="text-[10px] font-black uppercase tracking-wider text-stone-700">
                  ⚔️ Estadísticas de Combate y Atributos Vitales
                </div>
                <div className="grid grid-cols-5 gap-2 text-center">
                  <div className="border-2 border-stone-800 rounded-xl p-2 bg-stone-50">
                    <div className="text-[8px] font-black uppercase text-stone-600">⚔️ ATAQUE</div>
                    <div className="h-9 flex items-center justify-center font-black text-base text-stone-900">
                      {pre ? `${pre.at} DC` : '___ DC'}
                    </div>
                  </div>
                  <div className="border-2 border-stone-800 rounded-xl p-2 bg-stone-50">
                    <div className="text-[8px] font-black uppercase text-stone-600">🛡️ DEFENSA</div>
                    <div className="h-9 flex items-center justify-center font-black text-base text-stone-900">
                      {pre ? `${pre.def} DC` : '___ DC'}
                    </div>
                  </div>
                  <div className="border-2 border-stone-900 rounded-xl p-2 bg-stone-100">
                    <div className="text-[8px] font-black uppercase text-stone-700">❤️ CUERPO (PC)</div>
                    <div className="h-9 flex items-center justify-center font-black text-sm text-stone-900">
                      {pre ? `${pre.pc} / ___` : '___ / ___'}
                    </div>
                  </div>
                  <div className="border-2 border-stone-900 rounded-xl p-2 bg-stone-100">
                    <div className="text-[8px] font-black uppercase text-stone-700">🧠 MENTE (PM)</div>
                    <div className="h-9 flex items-center justify-center font-black text-sm text-stone-900">
                      {pre ? `${pre.pm} / ___` : '___ / ___'}
                    </div>
                  </div>
                  <div className="border-2 border-stone-800 rounded-xl p-2 bg-stone-50">
                    <div className="text-[8px] font-black uppercase text-stone-600">🥾 MOVIM.</div>
                    <div className="h-9 flex items-center justify-center font-black text-base text-stone-900">
                      2D6
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-300 text-[11px] font-bold">
                  <span>💀 Salvaciones de Muerte (D20 al llegar a 0 PC · 10+ Éxito · 20 Revive con 1 PC):</span>
                  <span className="font-mono text-stone-900">Éxitos: ○ ○ ○ &nbsp;|&nbsp; Fallos: ○ ○ ○</span>
                </div>
              </div>

              <div className="md:col-span-5 border-2 border-stone-900 rounded-xl p-3.5 space-y-2.5 bg-stone-50">
                <div className="text-[10px] font-black uppercase tracking-wider text-stone-800">
                  🎲 Características D20 (Pruebas, Trampas y Crafteo)
                </div>
                <div className="grid grid-cols-4 gap-2 text-center">
                  {D20_STATS_META.map((st) => (
                    <div key={st.key} className="border-2 border-stone-800 rounded-xl p-1.5 bg-white">
                      <div className="text-[9px] font-black text-stone-600">{st.key}</div>
                      <div className="h-8 flex items-center justify-center text-base font-black text-stone-900">
                        {pre ? formatModSigned(pre.d20Stats[st.key]) : ''}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="text-[10px] text-stone-700 border-t border-stone-300 pt-1.5 min-h-[34px] leading-snug">
                  <strong>Rasgo D20:</strong> {pre ? pre.d20Trait : ''}
                </div>
              </div>
            </div>

            {/* Ranuras de Equipo Equipado (Dados de Combate DC + Metal Pesado) */}
            <div className="border-2 border-stone-800 rounded-xl p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-300 pb-1.5">
                <span className="text-xs font-black uppercase tracking-wider text-stone-900">
                  🛡️ Equipo Equipado por Ranuras (Anota Dados de Combate DC y Propiedades)
                </span>
                <span className="text-[11px] font-bold text-stone-700">
                  Piezas Metal Pesado (−1 Vientos c/u): [ ___ ]
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {[
                  '✋ Mano Derecha (Arma 1M o 2M · Dados de Ataque)',
                  '🛡️ Mano Izquierda (Escudo +1 DC Def / 2ª Arma)',
                  '🪖 Cabeza (Yelmo / Capucha / Diadema)',
                  '🦺 Torso (Cuero / Cota de Malla / Placas)',
                  '🧥 Capa (Viajero / Mágica / Sombras)',
                  '💪 Brazales / Muñequeras',
                  '🥾 Botas / Grebas',
                  '💍 Anillo 1',
                  '💍 Anillo 2',
                  '📿 Amuleto',
                ].map((slot) => (
                  <div key={slot} className="border border-stone-400 rounded-lg px-2.5 py-2 flex flex-col gap-1">
                    <span className="text-[9px] font-black uppercase text-stone-500">{slot}</span>
                    <div className="h-5 border-b border-dashed border-stone-300 flex items-center justify-between text-[10px] text-stone-400">
                      <span>Nombre / Dados DC / Propiedad</span>
                      <span>[ ] Metal</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Mochila, Pociones y Pergaminos (Portabilidad: 8 espacios + Bandolera · 1 cuadro de uso) */}
            <div className="border-2 border-stone-800 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between border-b border-stone-300 pb-1">
                <span className="text-xs font-black uppercase tracking-wider text-stone-900">
                  🎒 Mochila, Pociones y Pergaminos (Portabilidad: 8 objetos · +3 con Bandolera)
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="h-6 border-b border-stone-400 flex items-end justify-between text-[10px] text-stone-500">
                    <span>{i + 1}.</span>
                    <span className="font-mono">Uso: ☐</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ===================== PÁGINA 2: HABILIDADES, HECHIZOS, CRAFTEO Y REFERENCIA ===================== */}
          <div className="print-sheet-page max-w-[900px] mx-auto bg-white text-stone-900 rounded-2xl p-6 sm:p-8 shadow-2xl border-2 border-stone-300 space-y-5">
            <div className="border-b-2 border-stone-900 pb-2.5 flex items-end justify-between">
              <div>
                <div className="text-[10px] font-black uppercase tracking-[0.22em] text-stone-500">
                  HEROQUEST · CRÓNICAS DEL ABISMO
                </div>
                <h2 className="text-xl font-black text-stone-900">
                  HOJA DE PERSONAJE — PÁGINA 2 (HABILIDADES, MAGIA Y CRAFTEO)
                </h2>
              </div>
              <span className="text-xs font-bold text-stone-600">Héroe: _______________________</span>
            </div>

            {/* Habilidades de Clase y Rangos (SOLO 1 CUADRO ☐) */}
            <div className="border-2 border-stone-800 rounded-xl p-3.5 space-y-2.5">
              <div className="text-xs font-black uppercase tracking-wider text-stone-900 border-b border-stone-300 pb-1">
                ⚡ Habilidades de Clase y Recompensas de Rango (Tacha ☐ al usar)
              </div>
              {pre && (pre.abilities || []).length > 0 ? (
                <div className="space-y-2">
                  {pre.abilities.map((ab, i) => (
                    <div key={i} className="border border-stone-400 rounded-lg p-2.5 text-xs space-y-1">
                      <div className="flex items-center justify-between font-black">
                        <span>{ab.name}</span>
                        <span className="text-[10px] font-mono">
                          {ab.usage || 'Pasiva'} &nbsp; Uso: ☐
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-700 leading-snug">{ab.text}</p>
                    </div>
                  ))}
                  {Array.from({ length: 2 }).map((_, i) => (
                    <div key={`extra_${i}`} className="border border-dashed border-stone-400 rounded-lg p-2.5 h-14 flex justify-between text-[10px] text-stone-400">
                      <span>Recompensa de Rango / Habilidad adicional:</span>
                      <span className="font-mono">Uso: ☐</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="border border-stone-400 rounded-lg p-2.5 space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-bold text-stone-500">
                        <span>Habilidad {i + 1}: ____________________________________________</span>
                        <span className="font-mono">Uso: ☐</span>
                      </div>
                      <div className="h-5 border-b border-dashed border-stone-300" />
                      <div className="h-4 border-b border-dashed border-stone-300" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Grimorio / Hechizos y Pergaminos (SOLO 1 CUADRO ☐) */}
            <div className="border-2 border-stone-800 rounded-xl p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-300 pb-1">
                <span className="text-xs font-black uppercase tracking-wider text-stone-900">
                  🔮 Grimorio / Hechizos y Pergaminos Mágicos
                </span>
                <span className="text-[10px] font-bold text-stone-600">
                  Escuela(s): _________________________ · Saber: [ ] Arcano [ ] Divino [ ] Rúnico
                </span>
              </div>
              <div className="space-y-2">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="h-7 border-b border-stone-400 flex items-end justify-between text-[10px] text-stone-500">
                    <span>{i + 1}. Hechizo / Pergamino y efecto:</span>
                    <span className="font-mono">Uso: ☐</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Materiales de Crafteo + Cicatrices */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="border-2 border-stone-800 rounded-xl p-3.5 space-y-2">
                <div className="text-xs font-black uppercase tracking-wider text-stone-900 border-b border-stone-300 pb-1">
                  ⚒️ Bolsa de Materiales (Crafteo en Ciudad)
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                  {MATERIALS_CATALOG.slice(0, 10).map((m) => (
                    <div key={m.id} className="border border-stone-300 rounded px-2 py-1 flex items-center justify-between">
                      <span className="truncate font-semibold">{m.name}</span>
                      <span className="font-mono text-stone-500">[ __ ]</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-2 border-stone-800 rounded-xl p-3.5 space-y-2">
                <div className="text-xs font-black uppercase tracking-wider text-stone-900 border-b border-stone-300 pb-1">
                  🩹 Cicatrices de Batalla y Notas de Aventura
                </div>
                <div className="space-y-2.5">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="h-5 border-b border-dashed border-stone-400" />
                  ))}
                </div>
              </div>
            </div>

            {/* Pie de Referencia Rápida MODERNO Y LIMPIO (3 Columnas Estructuradas, sin menciones de D&D ni FetenQuest) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="border-2 border-stone-800 rounded-xl p-3 bg-stone-50 space-y-1.5">
                <div className="text-[10px] font-black uppercase tracking-wider text-stone-900 border-b border-stone-300 pb-1">
                  🎲 Pruebas D20 y Crafteo
                </div>
                <ul className="text-[10px] text-stone-700 space-y-1 leading-snug">
                  <li><strong>Pruebas:</strong> 1D20 + Mod ≥ CD (10 Fácil · 15 Normal · 20 Difícil).</li>
                  <li><strong>20 Natural:</strong> Crítico / Obra Maestra · <strong>1:</strong> Pifia.</li>
                  <li><strong>Forja:</strong> 1D20 + FUE · <strong>Alquimia/Runas:</strong> 1D20 + MEN.</li>
                </ul>
              </div>

              <div className="border-2 border-stone-800 rounded-xl p-3 bg-stone-50 space-y-1.5">
                <div className="text-[10px] font-black uppercase tracking-wider text-stone-900 border-b border-stone-300 pb-1">
                  📜 Usos y Recuperación
                </div>
                <ul className="text-[10px] text-stone-700 space-y-1 leading-snug">
                  <li><strong>Pergaminos:</strong> 1 solo uso (se descartan al lanzar).</li>
                  <li><strong>Hechizos / Runas:</strong> se recuperan entre misiones (o con Pócima de Recuerdo / Sabiduría Ancestral).</li>
                  <li><strong>Habilidades:</strong> 1/misión o condición (recarga con Sabiduría Ancestral, máx. 1/misión).</li>
                </ul>
              </div>

              <div className="border-2 border-stone-800 rounded-xl p-3 bg-stone-50 space-y-1.5">
                <div className="text-[10px] font-black uppercase tracking-wider text-stone-900 border-b border-stone-300 pb-1">
                  🌬️ Vientos (2D6) y 🏅 Rangos
                </div>
                <ul className="text-[10px] text-stone-700 space-y-1 leading-snug">
                  <li><strong>Vientos (2D6 − Metal):</strong> 2 Pifia/Caos · 3–4 Inestable · 5–11 Éxito · 12 Crítico (no gasta uso).</li>
                  <li><strong>Rangos (por Retos):</strong> R1 (0) · R2 (7) · R3 (14) · R4 (21) · R5 (28) · R6 (35).</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 3: CATÁLOGOS IMPRIMIBLES COMPLETOS (HEROQUEST + D20)           */}
      {/* ================================================================== */}
      {subTab === 'catalogs' && (
        <div className="space-y-4">
          <div className="no-print grimoire-panel rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'craft', label: '⚒️ Crafteo D20' },
                { id: 'armory', label: `⚔️ Armería (${FQ_ARMORY_CATALOG.length})` },
                { id: 'potions', label: `🧪 Pociones (${FQ_POTIONS_TABLE.length})` },
                { id: 'scrolls', label: `📜 Pergaminos (${FQ_SCROLLS_DETAILED.length})` },
                { id: 'magic', label: `🔮 Escuelas Magia (${FQ_SPELL_SCHOOLS.length})` },
                { id: 'traps', label: '⚠️ Trampas y Portabilidad' },
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCatalogSection(c.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer border ${
                    catalogSection === c.id
                      ? 'bg-amber-500 text-slate-950 border-amber-300'
                      : 'bg-stone-900 text-stone-300 border-stone-700'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Imprimir Catálogo
            </button>
          </div>

          <div className="print-sheet-page max-w-[900px] mx-auto bg-white text-stone-900 rounded-2xl p-6 shadow-2xl border-2 border-stone-300 space-y-4">
            {catalogSection === 'craft' && (
              <>
                <div className="border-b-2 border-stone-900 pb-2">
                  <h2 className="text-xl font-black">⚒️ GUÍA DE CRAFTEO D20 — ARMAS, ARMADURAS, ACCESORIOS Y POCIONES</h2>
                  <p className="text-xs text-stone-600 mt-0.5">{D20_TABLETOP_RULES.craftingRule}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  {CRAFTING_RECIPES.map((r) => (
                    <div key={r.id} className="border border-stone-400 rounded-xl p-2.5 space-y-1">
                      <div className="flex items-center justify-between font-black">
                        <span>{r.name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-stone-200">{r.costGold || 0} MO</span>
                      </div>
                      <div className="text-[11px] text-stone-700">{r.effect}</div>
                      <div className="text-[10px] font-bold text-stone-600">
                        Materiales:{' '}
                        {Object.entries(r.ingredients || {})
                          .map(([mId, q]) => {
                            const m = MATERIALS_CATALOG.find((x) => x.id === mId);
                            return `${m ? m.name : mId} ×${q}`;
                          })
                          .join(' · ')}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {catalogSection === 'armory' && (
              <>
                <div className="border-b-2 border-stone-900 pb-2">
                  <h2 className="text-xl font-black">⚔️ ARMERÍA COMPLETA (DADOS DE COMBATE HEROQUEST)</h2>
                  <p className="text-xs text-stone-600">Sin candados de nivel · Respeta restricciones de clase y portabilidad.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {FQ_ARMORY_CATALOG.map((it, idx) => (
                    <div key={idx} className="border border-stone-300 rounded-lg p-2.5 space-y-0.5">
                      <div className="flex items-center justify-between gap-2 font-black">
                        <span>{it.name}</span>
                        <span className="text-[10px] font-mono bg-stone-200 px-1.5 py-0.5 rounded">
                          {it.dc || it.cat || 'Equipo'}
                        </span>
                      </div>
                      <div className="text-[10px] text-stone-600">
                        {it.cat} {it.hands ? `· ${it.hands}` : ''} {it.price ? `· ${it.price} MO` : ''}
                      </div>
                      <div className="text-[11px] text-stone-800">{it.traits || it.notes || it.effect || ''}</div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {catalogSection === 'potions' && (
              <>
                <div className="border-b-2 border-stone-900 pb-2">
                  <h2 className="text-xl font-black">🧪 BOTICA DE 20 POCIONES</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {FQ_POTIONS_TABLE.map((p, idx) => (
                    <div key={idx} className="border border-stone-300 rounded-lg p-2.5 space-y-0.5">
                      <div className="flex justify-between font-black">
                        <span>{idx + 1}. {p.name}</span>
                        <span className="text-[10px] font-mono text-stone-600">{p.price || 150} MO</span>
                      </div>
                      <div className="text-[11px] text-stone-700">{p.effect || p.text}</div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {catalogSection === 'scrolls' && (
              <>
                <div className="border-b-2 border-stone-900 pb-2 space-y-1">
                  <h2 className="text-xl font-black">📜 20 PERGAMINOS MÁGICOS (1 SOLO USO)</h2>
                  {SPELL_AND_ABILITY_USAGE_RULES.map((rule, idx) => (
                    <p key={idx} className="text-[11px] text-stone-700">{rule}</p>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {FQ_SCROLLS_DETAILED.map((sc, idx) => (
                    <div key={idx} className="border border-stone-300 rounded-lg p-2.5 space-y-0.5">
                      <div className="flex justify-between font-black">
                        <span>[D20: {sc.roll || idx + 1}] {sc.name}</span>
                        <span className="text-[10px] font-mono text-stone-600">{sc.price || 150} MO</span>
                      </div>
                      <div className="text-[11px] text-stone-700">{sc.effect || sc.text}</div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {catalogSection === 'magic' && (
              <>
                <div className="no-print flex flex-wrap items-center gap-1.5 pb-2 border-b border-stone-300">
                  {FQ_SPELL_SCHOOLS.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => setSelectedSchoolId(sc.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer border ${
                        selectedSchoolId === sc.id
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-stone-100 text-stone-700 border-stone-300'
                      }`}
                    >
                      {sc.name}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setSelectedSchoolId('chaos_d20')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer border ${
                      selectedSchoolId === 'chaos_d20'
                        ? 'bg-rose-800 text-white border-rose-800'
                        : 'bg-rose-50 text-rose-800 border-rose-300'
                    }`}
                  >
                    💀 Hechizos del Caos (D20)
                  </button>
                </div>

                {selectedSchoolId === 'chaos_d20' ? (
                  <div className="space-y-2">
                    <h2 className="text-lg font-black border-b-2 border-stone-900 pb-1">
                      💀 HECHIZOS DEL CAOS (TABLA D20)
                    </h2>
                    {FQ_CHAOS_SPELLS_D20.map((c, idx) => (
                      <div key={idx} className="border border-stone-300 rounded-lg p-2.5 text-xs space-y-0.5">
                        <div className="flex justify-between font-black">
                          <span>[D20: {c.range}] {c.name}</span>
                          <span className="font-mono text-[10px]">{c.uses} · Uso: ☐</span>
                        </div>
                        <p className="text-[11px] text-stone-700">{c.text}</p>
                      </div>
                    ))}
                  </div>
                ) : (() => {
                  const sc = FQ_SPELL_SCHOOLS.find((s) => s.id === selectedSchoolId) || FQ_SPELL_SCHOOLS[0];
                  return (
                    <div className="space-y-2.5">
                      <h2 className="text-lg font-black border-b-2 border-stone-900 pb-1">
                        🔮 {sc.name}
                      </h2>
                      {sc.spells.map((sp, i) => (
                        <div key={i} className="border border-stone-400 rounded-xl p-3 text-xs space-y-1">
                          <div className="flex justify-between font-black">
                            <span>{sp.name}</span>
                            <span className="font-mono text-[10px]">Uso: ☐</span>
                          </div>
                          <p className="text-[11px] text-stone-700 leading-relaxed">{sp.text}</p>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </>
            )}

            {catalogSection === 'traps' && (
              <div className="space-y-4 text-xs">
                <div className="border-b-2 border-stone-900 pb-2">
                  <h2 className="text-xl font-black">⚠️ TRAMPAS, PORTABILIDAD Y RANGOS</h2>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-black uppercase text-stone-800">🎒 Limitaciones de Equipo y Portabilidad</h3>
                  {PORTABILITY_AND_EQUIP_RULES.map((r, i) => (
                    <div key={i} className="p-2 rounded-lg border border-stone-300 bg-stone-50">{r}</div>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-black uppercase text-stone-800">⚠️ Trampas de Tablero (Desarme D20 AGI CD 13)</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(FQ_BOARD_TRAPS || []).map((t, i) => (
                      <div key={i} className="p-2.5 rounded-lg border border-stone-400 space-y-0.5">
                        <div className="font-black">{t.name}</div>
                        <p className="text-[11px] text-stone-700">{t.effect || t.text}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {(FQ_TREASURE_TRAPS || []).length > 0 && (
                  <div className="space-y-1.5">
                    <h3 className="font-black uppercase text-stone-800">📦 Trampas de Cofre / Tesoro</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {FQ_TREASURE_TRAPS.map((t, i) => (
                        <div key={i} className="p-2.5 rounded-lg border border-stone-400 space-y-0.5">
                          <div className="font-black">{t.name}</div>
                          <p className="text-[11px] text-stone-700">{t.effect || t.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <h3 className="font-black uppercase text-stone-800">🏅 Tabla de Rangos por Retos Completados</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[11px]">
                    {FQ_RANK_PROGRESSION.map((r) => (
                      <div key={r.rank} className="p-2 rounded-lg border border-stone-300 text-center">
                        <div className="font-black">Rango {r.rank}: {r.title}</div>
                        <div className="text-stone-600">{r.questsReq} retos</div>
                      </div>
                    ))}
                  </div>
                </div>

                {FQ_TRAPS_RULES && (
                  <div className="p-2.5 rounded-lg border border-stone-400 bg-stone-50 text-[11px]">
                    <strong>Detección y Desarme con D20:</strong> Buscar Trampas (D20 MEN CD 13) · Desarmar Trampas (D20 AGI CD 13; Enano y Explorador tiran con Ventaja). El daño se resuelve con Dados de Combate HeroQuest y Puntos de Cuerpo (PC).
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
