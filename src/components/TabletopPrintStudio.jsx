import React, { useMemo, useState } from 'react';
import { Printer, Search, Users, FileText, BookOpen, Sparkles, Shield, Swords } from 'lucide-react';
import {
  D20_STATS_META,
  D20_TABLETOP_RULES,
  formatModSigned,
  getAllTabletopHeroes,
} from '../data/tabletopHeroesD20';
import { FQ_POTIONS_TABLE, FQ_CHAOS_SPELLS_D20 } from '../data/fetenquestData';
import { FQ_ARMORY_CATALOG, FQ_SPELL_SCHOOLS } from '../data/fetenquestExtendedData';
import { CRAFTING_RECIPES, MATERIALS_CATALOG } from '../data/craftingSystem';

export default function TabletopPrintStudio() {
  const heroes = useMemo(() => getAllTabletopHeroes(), []);
  const [subTab, setSubTab] = useState('gallery'); // 'gallery' | 'sheet' | 'catalogs'
  const [search, setSearch] = useState('');
  const [selectedHeroId, setSelectedHeroId] = useState(heroes[0]?.id || 'fq_barbaro');
  const [sheetMode, setSheetMode] = useState('blank'); // 'blank' | 'prefilled'
  const [catalogSection, setCatalogSection] = useState('craft'); // 'craft' | 'armory' | 'potions' | 'magic'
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

  const handlePrint = () => {
    window.print();
  };

  const pre = sheetMode === 'prefilled' ? selectedHero : null;

  return (
    <div className="space-y-5">
      {/* Estilos dedicados de impresión (tinta limpia sobre blanco, salto de página exacto) */}
      <style>{`
        @media print {
          body { background: #ffffff !important; color: #111827 !important; }
          .no-print { display: none !important; }
          .print-sheet-page {
            box-shadow: none !important;
            border: 1.5px solid #1f2937 !important;
            margin: 0 auto !important;
            padding: 14mm !important;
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

      {/* Cabecera del Estudio de Mesa Física (oculta al imprimir) */}
      <div className="no-print grimoire-panel rounded-2xl p-4 sm:p-5 space-y-3 border-amber-600/50">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-black text-amber-300 flex items-center gap-2">
              🎭 Mesa Física · Héroes FetenQuest 4.1 + D20 + Hojas Imprimibles
            </h2>
            <p className="text-xs text-stone-300 mt-0.5">
              Presenta los 25 héroes a tus amigos para que elijan el suyo, imprime hojas modernas y espaciosas para rellenar a lápiz, y consulta el crafteo y la magia en papel.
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

        {/* Sub-pestañas */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-stone-800">
          {[
            { id: 'gallery', icon: Users, label: '1. Presentar Héroes (25 FetenQuest + D20)' },
            { id: 'sheet', icon: FileText, label: '2. Hoja de Personaje Imprimible (2 Págs.)' },
            { id: 'catalogs', icon: BookOpen, label: '3. Crafteo, Armería, Pociones y Magia (Imprimible)' },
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
      {/* TAB 1: GALERÍA DE PRESENTACIÓN DE LOS 25 HÉROES (PARA LA MESA)     */}
      {/* ================================================================== */}
      {subTab === 'gallery' && (
        <div className="no-print space-y-4">
          {/* Guía rápida del Sistema D20 Reformado */}
          <div className="grimoire-panel rounded-2xl p-4 border-indigo-700/50 bg-indigo-950/20 space-y-2">
            <div className="text-xs font-black uppercase tracking-wider text-indigo-300">
              🎲 Sistema D20 Reformado para Papel y Lápiz (FetenQuest + D&D)
            </div>
            <p className="text-xs text-stone-200 leading-relaxed">
              {D20_TABLETOP_RULES.formula} {D20_TABLETOP_RULES.critAndFumble}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              {D20_STATS_META.map((st) => (
                <div key={st.key} className="p-2.5 rounded-xl bg-stone-950/80 border border-stone-800 text-[11px]">
                  <div className="font-black text-amber-300">
                    {st.icon} {st.key} ({st.name})
                  </div>
                  <div className="text-stone-400 leading-snug mt-0.5">{st.uses}</div>
                </div>
              ))}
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
              <div className="space-y-1.5 max-h-[620px] overflow-y-auto pr-1">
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
                      <div className="flex items-center gap-2 mt-1 text-[10px] text-stone-400 font-mono">
                        <span>❤️{h.body}</span>
                        <span>💧{h.mind}</span>
                        <span>⚔️{h.attack}DC</span>
                        <span>🛡️{h.defend}DC</span>
                        <span className="text-indigo-300">
                          FUE{formatModSigned(h.d20Stats.FUE)} AGI{formatModSigned(h.d20Stats.AGI)} MEN{formatModSigned(h.d20Stats.MEN)} VOL{formatModSigned(h.d20Stats.VOL)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Ficha de Presentación Grande para la Mesa */}
            {selectedHero && (
              <div className="lg:col-span-8 grimoire-panel rounded-2xl p-5 space-y-4 border-amber-600/50">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-800 pb-3">
                  <div>
                    <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-950 border border-amber-600/60 text-amber-300">
                      {selectedHero.role} · FetenQuest 4.1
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

                {/* Stats Base HeroQuest */}
                <div className="grid grid-cols-5 gap-2 text-center">
                  {[
                    { lbl: 'ATAQUE', val: `${selectedHero.attack} DC`, cls: 'text-red-300 border-red-900/60 bg-red-950/25' },
                    { lbl: 'DEFENSA', val: `${selectedHero.defend} DC`, cls: 'text-amber-200 border-amber-900/60 bg-amber-950/25' },
                    { lbl: 'CUERPO (PC)', val: selectedHero.body, cls: 'text-emerald-300 border-emerald-900/60 bg-emerald-950/25' },
                    { lbl: 'MENTE (PM)', val: selectedHero.mind, cls: 'text-cyan-300 border-cyan-900/60 bg-cyan-950/25' },
                    { lbl: 'MOVIMIENTO', val: selectedHero.movement || '2D6', cls: 'text-sky-200 border-sky-900/60 bg-sky-950/25' },
                  ].map((s) => (
                    <div key={s.lbl} className={`p-2.5 rounded-xl border ${s.cls}`}>
                      <div className="text-[9px] font-bold text-stone-400 uppercase">{s.lbl}</div>
                      <div className="font-black text-base mt-0.5">{s.val}</div>
                    </div>
                  ))}
                </div>

                {/* 4 Características D20 + Rasgo D20 */}
                <div className="p-3.5 rounded-xl bg-indigo-950/30 border border-indigo-700/50 space-y-2.5">
                  <div className="text-xs font-black uppercase tracking-wider text-indigo-300">
                    🎲 Características D20 (Para anotar en la Hoja)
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
                        <div className="text-[10px] font-black uppercase text-rose-300">⚖️ Restricciones Oficiales</div>
                        <p className="text-stone-200 mt-1 leading-snug">{selectedHero.restrictions}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Habilidades Oficiales de FetenQuest 4.1 */}
                <div className="space-y-2">
                  <div className="text-xs font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> Habilidades Oficiales FetenQuest 4.1 ({(selectedHero.abilities || []).length})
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

                {/* Escuelas de Magia Oficiales */}
                {selectedHero.schools.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-black uppercase tracking-wider text-purple-300">
                      🔮 Escuelas de Magia Disponibles ({selectedHero.schools.length})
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
      {/* ================================================================== */}
      {subTab === 'sheet' && (
        <div className="space-y-4">
          {/* Controles de Impresión (ocultos al imprimir) */}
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

          {/* ===================== PÁGINA 1: COMBATE, D20 Y EQUIPO ===================== */}
          <div className="print-sheet-page max-w-[900px] mx-auto bg-white text-stone-900 rounded-2xl p-6 sm:p-8 shadow-2xl border-2 border-stone-300 space-y-5">
            {/* Encabezado moderno */}
            <div className="border-b-2 border-stone-900 pb-3 flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-500">
                  HEROQUEST: CRÓNICAS DEL ABISMO · FETENQUEST 4.1 + D20
                </div>
                <h1 className="text-2xl font-black tracking-tight text-stone-900">
                  HOJA DE PERSONAJE — PÁGINA 1 (COMBATE Y EQUIPO)
                </h1>
              </div>
              <div className="text-xs font-bold text-stone-600 border border-stone-400 rounded-lg px-3 py-1">
                Oro (MO): <span className="inline-block w-20 border-b border-stone-500" />
              </div>
            </div>

            {/* Datos de Identidad (espacios amplios para lápiz) */}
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
                <div className="text-[9px] font-black uppercase text-stone-500">Rango / Retos / XP</div>
                <div className="h-6 border-b border-dashed border-stone-400 mt-1" />
              </div>
            </div>

            {/* Bloque Central: 5 Stats HeroQuest + 4 Características D20 */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {/* Stats Combate HQ */}
              <div className="md:col-span-7 border-2 border-stone-800 rounded-xl p-3 space-y-2.5">
                <div className="text-[10px] font-black uppercase tracking-wider text-stone-700">
                  ⚔️ Atributos de Combate (HeroQuest)
                </div>
                <div className="grid grid-cols-5 gap-2 text-center">
                  {[
                    { lbl: 'ATAQUE', val: pre ? `${pre.attack} DC` : '' },
                    { lbl: 'DEFENSA', val: pre ? `${pre.defend} DC` : '' },
                    { lbl: 'MOV.', val: pre ? pre.movement || '2D6' : '' },
                    { lbl: 'PC MÁX / ACT', val: pre ? `${pre.body} / ___` : '___ / ___' },
                    { lbl: 'PM MÁX / ACT', val: pre ? `${pre.mind} / ___` : '___ / ___' },
                  ].map((b) => (
                    <div key={b.lbl} className="border-2 border-stone-700 rounded-xl p-2 bg-stone-50">
                      <div className="text-[8px] font-black uppercase text-stone-600">{b.lbl}</div>
                      <div className="h-8 flex items-center justify-center font-black text-sm text-stone-900">
                        {b.val}
                      </div>
                    </div>
                  ))}
                </div>
                {/* Salvaciones de Muerte */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-stone-300 text-[11px] font-bold">
                  <span>💀 Salvaciones de Muerte (D20 al llegar a 0 PC · 10+ Éxito · 20 Revive):</span>
                  <span className="font-mono">Éxitos: ○ ○ ○ &nbsp;|&nbsp; Fallos: ○ ○ ○</span>
                </div>
              </div>

              {/* Características D&D D20 */}
              <div className="md:col-span-5 border-2 border-stone-900 rounded-xl p-3 space-y-2 bg-stone-50">
                <div className="text-[10px] font-black uppercase tracking-wider text-stone-800">
                  🎲 Características D20 (Modificador)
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
                <div className="text-[10px] text-stone-700 border-t border-stone-300 pt-1.5 min-h-[34px]">
                  <strong>Rasgo D20:</strong> {pre ? pre.d20Trait : ''}
                </div>
              </div>
            </div>

            {/* Ranuras de Equipo Equipado (10 ranuras amplias + contador metal pesado) */}
            <div className="border-2 border-stone-800 rounded-xl p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-300 pb-1.5">
                <span className="text-xs font-black uppercase tracking-wider text-stone-900">
                  🛡️ Equipo Equipado por Ranuras (Respeta restricciones de clase)
                </span>
                <span className="text-[11px] font-bold text-stone-700">
                  Piezas de Metal Pesado (Hierro/Acero = −1 Vientos c/u): [ ___ ]
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {[
                  '✋ Mano Derecha (Arma 1M o 2M)',
                  '🛡️ Mano Izquierda (Escudo / 2ª Arma)',
                  '🪖 Cabeza (Yelmo / Capucha / Diadema)',
                  '🦺 Torso (Cuero / Malla / Placas / Túnica)',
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
                      <span>Nombre / Dados / Material</span>
                      <span>[ ] Metal</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Mochila y Pociones (mucho espacio) */}
            <div className="border-2 border-stone-800 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between border-b border-stone-300 pb-1">
                <span className="text-xs font-black uppercase tracking-wider text-stone-900">
                  🎒 Mochila, Pociones y Tesoros
                </span>
                <span className="text-[10px] text-stone-500 font-bold">
                  Anota armas extra, pócimas, herramientas y llaves
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="h-6 border-b border-stone-400 flex items-end justify-between text-[10px] text-stone-400">
                    <span>{i + 1}.</span>
                    <span>Usos: ☐ ☐</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ===================== PÁGINA 2: HABILIDADES, HECHIZOS, CRAFTEO Y NOTAS ===================== */}
          <div className="print-sheet-page max-w-[900px] mx-auto bg-white text-stone-900 rounded-2xl p-6 sm:p-8 shadow-2xl border-2 border-stone-300 space-y-5">
            <div className="border-b-2 border-stone-900 pb-2.5 flex items-end justify-between">
              <div>
                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-500">
                  HEROQUEST: CRÓNICAS DEL ABISMO · FETENQUEST 4.1 + D20
                </div>
                <h2 className="text-xl font-black text-stone-900">
                  HOJA DE PERSONAJE — PÁGINA 2 (HABILIDADES, MAGIA Y CRAFTEO)
                </h2>
              </div>
              <span className="text-xs font-bold text-stone-600">Héroe: _______________________</span>
            </div>

            {/* Habilidades Oficiales FetenQuest (muy espacioso) */}
            <div className="border-2 border-stone-800 rounded-xl p-3.5 space-y-2.5">
              <div className="text-xs font-black uppercase tracking-wider text-stone-900 border-b border-stone-300 pb-1">
                ⚡ Habilidades y Pasivas de Clase (Tacha ☐ al usar en la misión)
              </div>
              {pre && (pre.abilities || []).length > 0 ? (
                <div className="space-y-2">
                  {pre.abilities.map((ab, i) => (
                    <div key={i} className="border border-stone-400 rounded-lg p-2.5 text-xs space-y-1">
                      <div className="flex items-center justify-between font-black">
                        <span>{ab.name}</span>
                        <span className="text-[10px] font-mono">
                          {ab.usage || 'Pasiva'} &nbsp; ☐ ☐ ☐
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-700 leading-snug">{ab.text}</p>
                    </div>
                  ))}
                  {/* 2 cajas vacías extra para habilidades futuras / notas */}
                  {Array.from({ length: 2 }).map((_, i) => (
                    <div key={`extra_${i}`} className="border border-dashed border-stone-400 rounded-lg p-2.5 h-14 flex justify-between text-[10px] text-stone-400">
                      <span>Habilidad adicional / Rango:</span>
                      <span>Usos: ☐ ☐ ☐</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="border border-stone-400 rounded-lg p-2.5 space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-bold text-stone-500">
                        <span>Nombre de Habilidad {i + 1}: ________________________________________</span>
                        <span>Usos: ☐ ☐ ☐</span>
                      </div>
                      <div className="h-5 border-b border-dashed border-stone-300" />
                      <div className="h-4 border-b border-dashed border-stone-300" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Grimorio / Hechizos (espacioso) */}
            <div className="border-2 border-stone-800 rounded-xl p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-300 pb-1">
                <span className="text-xs font-black uppercase tracking-wider text-stone-900">
                  🔮 Grimorio / Escuelas de Magia y Hechizos
                </span>
                <span className="text-[10px] font-bold text-stone-600">
                  Escuela(s): _____________________________ · Saber: [ ] Arcano [ ] Divino [ ] Rúnico
                </span>
              </div>
              <div className="space-y-2">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="h-7 border-b border-stone-400 flex items-end justify-between text-[10px] text-stone-500">
                    <span>{i + 1}. Hechizo y efecto:</span>
                    <span>Usos: ☐ ☐ ☐</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bolsa de Materiales y Crafteo + Cicatrices/Notas */}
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
                  🩹 Cicatrices, Estados y Diario de Campaña
                </div>
                <div className="space-y-2.5">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="h-5 border-b border-dashed border-stone-400" />
                  ))}
                </div>
              </div>
            </div>

            {/* Pie de Referencia Rápida */}
            <div className="border-2 border-stone-900 rounded-xl p-2.5 bg-stone-100 text-[10px] text-stone-800 space-y-1">
              <div>
                <strong>🎲 Pruebas D20:</strong> Fácil CD 10 · Normal CD 13 · Difícil CD 16 · Épica CD 19 (1D20 + FUE/AGI/MEN/VOL · 20 = Crítico · 1 = Pifia).
              </div>
              <div>
                <strong>🌬️ Vientos de la Magia (2D6 − Metal Pesado):</strong> 2 = Pifia (+Vientos del Caos 2D6−2) · 3–4 = Inestable (Arcano) · 5–11 = Éxito · 12 = Crítico (NO gasta uso ni PM). Runas nunca sufren Caos.
              </div>
              <div>
                <strong>⚒️ Crafteo (Armas/Armaduras/Accesorios/Pociones):</strong> Forja = 1D20 + FUE · Accesorios/Pociones = 1D20 + MEN (CD 12 Común · CD 14 Raro · CD 16 Épico · 20 = Obra Maestra).
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 3: CATÁLOGOS IMPRIMIBLES (CRAFTEO, ARMERÍA, POCIONES, MAGIA)   */}
      {/* ================================================================== */}
      {subTab === 'catalogs' && (
        <div className="space-y-4">
          <div className="no-print grimoire-panel rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'craft', label: '⚒️ Recetas de Crafteo' },
                { id: 'armory', label: `⚔️ Armería FetenQuest (${FQ_ARMORY_CATALOG.length})` },
                { id: 'potions', label: `🧪 Pociones (${FQ_POTIONS_TABLE.length})` },
                { id: 'magic', label: `🔮 Escuelas de Magia (${FQ_SPELL_SCHOOLS.length})` },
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
                  <h2 className="text-xl font-black">⚒️ GUÍA DE CRAFTEO — ARMAS, ARMADURAS, ACCESORIOS Y POCIONES</h2>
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
                  <h2 className="text-xl font-black">⚔️ ARMERÍA OFICIAL FETENQUEST 4.1 (SIN CANDADOS DE NIVEL)</h2>
                  <p className="text-xs text-stone-600">Armas, Armaduras (Tela/Cuero, Hierro/Acero, Mithril), Escudos y Accesorios.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {FQ_ARMORY_CATALOG.map((it, idx) => (
                    <div key={idx} className="border border-stone-300 rounded-lg p-2 space-y-0.5">
                      <div className="flex items-center justify-between gap-2 font-black">
                        <span>{it.name}</span>
                        <span className="text-[10px] font-mono text-stone-600">{it.price || it.gold || '—'} MO</span>
                      </div>
                      <div className="text-[10px] text-stone-600">
                        {it.dice || it.attack || it.defense || ''} {it.hands ? `· ${it.hands}` : ''} {it.material ? `· ${it.material}` : ''}
                      </div>
                      <div className="text-[11px] text-stone-800">{it.notes || it.effect || it.special || ''}</div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {catalogSection === 'potions' && (
              <>
                <div className="border-b-2 border-stone-900 pb-2">
                  <h2 className="text-xl font-black">🧪 BOTICA OFICIAL DE POCIONES (20 POCIONES)</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {FQ_POTIONS_TABLE.map((p, idx) => (
                    <div key={idx} className="border border-stone-300 rounded-lg p-2.5 space-y-0.5">
                      <div className="font-black">{idx + 1}. {p.name}</div>
                      <div className="text-[11px] text-stone-700">{p.effect || p.desc}</div>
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
                          <span className="font-mono text-[10px]">{c.uses} · ☐ ☐ ☐</span>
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
                            <span className="font-mono text-[10px]">Usos: ☐ ☐ ☐</span>
                          </div>
                          <p className="text-[11px] text-stone-700 leading-relaxed">{sp.text}</p>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
