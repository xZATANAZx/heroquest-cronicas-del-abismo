import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Skull,
  Sparkles,
  Dices,
  Plus,
  Minus,
  RotateCcw,
  X,
  Shield,
  ScrollText,
  Layers,
  Trash2,
  Search,
  HeartPulse,
  Crown,
  Users,
} from 'lucide-react';
import {
  FQ_HEROES,
  FQ_DARK_SPELLS,
  FQ_DUNGEON_ENCHANTMENTS,
  FQ_WINDS_OF_MAGIC,
  FQ_WINDS_OF_CHAOS,
  FQ_FURNITURE_TABLE,
  FQ_POTIONS_TABLE,
  FQ_CHAOS_SPELLS_D20,
  FQ_BATTLE_SCARS,
  FQ_TREASURE_DECK,
  FQ_EVENTS_DECK,
  FQ_SCREEN_MONSTERS,
} from '../data/fetenquestData';
import {
  FQ_RULES_GUIDE,
  FQ_WEAPON_PROPERTIES_GLOSSARY,
  FQ_ARMORY_CATALOG,
  FQ_SPELL_SCHOOLS,
  FQ_SCROLLS_DETAILED,
  FQ_RANK_PROGRESSION,
  FQ_HERO_RANKS,
  FQ_DECKS_GUIDE,
  FQ_CITY_EVENTS,
  FQ_HERO_SHOWCASE_META,
  FQ_TRAPS_RULES,
  FQ_BOARD_TRAPS,
  FQ_TREASURE_TRAPS,
  FQ_BALANCED_DECK_PRESETS,
  FQ_CHAOS_MARKS,
  FQ_CHAOS_ARTIFACTS_D6,
  FQ_TOMB_RECOMPOSE_2D6,
  FQ_THIEF_STEAL_2D6,
  FQ_OGRE_BRUTALITY_D6,
  FQ_SLAYER_FURY_D6,
} from '../data/fetenquestExtendedData';

const MB_STORAGE_KEY = 'hq_fetenquest_mb_v41';

function shuffle(arr) {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

function getUsageBadgeClass(usageType) {
  switch (usageType) {
    case 'passive':
      return 'bg-emerald-950/90 border-emerald-600/60 text-emerald-200';
    case 'unlimited':
      return 'bg-sky-950/90 border-sky-600/60 text-sky-200';
    case 'per_turn':
      return 'bg-cyan-950/90 border-cyan-600/60 text-cyan-200';
    case 'per_quest_recharge':
      return 'bg-amber-950/90 border-amber-500/60 text-amber-200';
    case 'per_quest':
      return 'bg-rose-950/90 border-rose-500/60 text-rose-200';
    case 'resource':
      return 'bg-purple-950/90 border-purple-500/60 text-purple-200';
    default:
      return 'bg-indigo-950/90 border-indigo-500/60 text-indigo-200';
  }
}

export default function FetenQuestHub({ showToast = null }) {
  // 6 Pestañas principales ultra-organizadas (empieza en Galería de los 25 Héroes)
  const [subTab, setSubTab] = useState('heroes'); // 'heroes' | 'rules' | 'abilities_spells' | 'city' | 'mb_screen' | 'decks'

  // ==================== ESTADO: GALERÍA DE PRESENTACIÓN DE LOS 25 HÉROES ====================
  const [heroFilter, setHeroFilter] = useState('Todos'); // 'Todos' | 'Clásico' | 'Extra'
  const [activeHeroId, setActiveHeroId] = useState(FQ_HEROES[0].id);
  const activeHero = FQ_HEROES.find((h) => h.id === activeHeroId) || FQ_HEROES[0];

  // ==================== ESTADO: HABILIDADES, HECHIZOS Y PERGAMINOS ====================
  const [catalogTab, setCatalogTab] = useState('abilities'); // 'abilities' | 'spells' | 'scrolls'
  const [catalogSearch, setCatalogSearch] = useState('');

  // ==================== ESTADO: LA CIUDAD ====================
  const [cityTab, setCityTab] = useState('events'); // 'events' | 'armory' | 'alchemy' | 'ranks' | 'temple'
  const [rankHeroId, setRankHeroId] = useState(FQ_HEROES[0].id);
  const [useHasbroHalfPrice, setUseHasbroHalfPrice] = useState(false);
  const [armoryCat, setArmoryCat] = useState('Todas');
  const [cityEventRoll, setCityEventRoll] = useState(null);
  const [templeNegPC, setTempleNegPC] = useState(0);
  const [templeRollRes, setTempleRollRes] = useState(null);

  const fmtPrice = (p) => (useHasbroHalfPrice ? Math.ceil(p / 2) : p);

  // ==================== ESTADO: GRIMORIO & PANTALLA DEL MB SUPREMO ====================
  const loadMB = () => {
    try {
      const raw = localStorage.getItem(MB_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };
  const savedMB = loadMB();
  const [heroCount, setHeroCount] = useState(savedMB?.heroCount || 4);
  const [mbHand, setMbHand] = useState(savedMB?.mbHand || []);
  const [enchantCounters, setEnchantCounters] = useState(savedMB?.enchantCounters || 0);
  const [activeEnchantments, setActiveEnchantments] = useState(savedMB?.activeEnchantments || []);
  const [darkUpgradesNote, setDarkUpgradesNote] = useState(savedMB?.darkUpgradesNote || '');
  const [completedQuestsCount, setCompletedQuestsCount] = useState(savedMB?.completedQuestsCount || 0);
  const [screenTab, setScreenTab] = useState('winds');
  const [windsRoll, setWindsRoll] = useState(null);
  const [chaosWindsRoll, setChaosWindsRoll] = useState(null);
  const [furnitureRollResult, setFurnitureRollResult] = useState(null);
  const [tableRollPopup, setTableRollPopup] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        MB_STORAGE_KEY,
        JSON.stringify({
          heroCount,
          mbHand,
          enchantCounters,
          activeEnchantments,
          darkUpgradesNote,
          completedQuestsCount,
        })
      );
    } catch {
      // ignore
    }
  }, [heroCount, mbHand, enchantCounters, activeEnchantments, darkUpgradesNote, completedQuestsCount]);

  const maxHandSize = heroCount + 1;
  const enchantmentCost = Math.max(2, 10 - heroCount);
  const negCardsInHand = mbHand.filter((c) => c.isNegative).length;

  const addCardToMBHand = (isNegative, label) => {
    setMbHand((prev) => {
      const next = [...prev, { id: `mbc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, isNegative, label }];
      if (next.length > maxHandSize) {
        showToast?.(`⚠️ Mano del MB llena (máx. ${maxHandSize}). Descarta el exceso al mazo.`);
      }
      return next;
    });
  };

  const castDarkSpell = (spell) => {
    const totalNeeded = spell.costAny + spell.costNeg;
    if (mbHand.length < totalNeeded || negCardsInHand < spell.costNeg) {
      showToast?.(`❌ Necesitas ${spell.costLabel} en tu mano del MB para lanzar ${spell.name}.`);
      return;
    }
    let remNeg = spell.costNeg;
    let remAny = spell.costAny;
    const afterNeg = [];
    for (const c of mbHand) {
      if (c.isNegative && remNeg > 0) remNeg -= 1;
      else afterNeg.push(c);
    }
    const afterPos = [];
    for (const c of afterNeg) {
      if (!c.isNegative && remAny > 0) remAny -= 1;
      else afterPos.push(c);
    }
    const finalHand = [];
    for (const c of afterPos) {
      if (remAny > 0) remAny -= 1;
      else finalHand.push(c);
    }
    setMbHand(finalHand);
    if (spell.addsCounter) setEnchantCounters((v) => v + 1);
    setTableRollPopup({
      title: `💀 Hechizo Oscuro: ${spell.name}`,
      badge: `Coste pagado: ${spell.costLabel}`,
      text: spell.effect,
    });
  };

  const rollDungeonEnchantment = () => {
    const r = Math.floor(Math.random() * 20) + 1;
    const picked = FQ_DUNGEON_ENCHANTMENTS[r - 1] || FQ_DUNGEON_ENCHANTMENTS[0];
    setEnchantCounters((v) => Math.max(0, v - enchantmentCost));
    setActiveEnchantments((prev) => [{ ...picked, uid: Date.now() }, ...prev]);
    setTableRollPopup({
      title: `🌀 Encantamiento de Mazmorra (${r}/20): ${picked.name}`,
      badge: 'Activo durante todo el reto',
      text: picked.text,
    });
  };

  // ==================== ESTADO: MAZOS FETENQUEST ====================
  const [decksSubTab, setDecksSubTab] = useState('events'); // 'events' | 'potions' | 'traps' | 'compare'
  const [lairUsedThisQuest, setLairUsedThisQuest] = useState(false);
  const [heroChaosRolled, setHeroChaosRolled] = useState([]);
  const [fqTreasureDeck, setFqTreasureDeck] = useState(() => shuffle(FQ_TREASURE_DECK));

  const rollChaosSpellByD20 = (r) =>
    FQ_CHAOS_SPELLS_D20.find((x) => r >= x.min && r <= x.max) || FQ_CHAOS_SPELLS_D20[0];

  const rollChaosSpellsSet = (count) => {
    const picked = [];
    const usedNames = new Set();
    let guard = 0;
    while (picked.length < count && guard < 100) {
      guard += 1;
      const r = Math.floor(Math.random() * 20) + 1;
      const sp = rollChaosSpellByD20(r);
      if (!usedNames.has(sp.name)) {
        usedNames.add(sp.name);
        picked.push({ ...sp, rolledD20: r });
      }
    }
    setHeroChaosRolled(picked);
  };
  const [fqEventsDeck, setFqEventsDeck] = useState(() => shuffle(FQ_EVENTS_DECK));
  const [fqDiscardedCount, setFqDiscardedCount] = useState(0);
  const [deckModal, setDeckModal] = useState(null);

  const drawFQTreasure = (forMB = false) => {
    let deck = fqTreasureDeck;
    if (deck.length === 0) {
      deck = shuffle(FQ_TREASURE_DECK);
      setFqDiscardedCount(0);
    }
    const [drawn, ...rest] = deck;
    if (forMB) {
      setFqTreasureDeck(rest);
      addCardToMBHand(drawn.kind === 'negative', drawn.title);
      showToast?.(`🧙 MB robó: ${drawn.title}`);
      return;
    }
    if (drawn.kind === 'negative') {
      setFqTreasureDeck(shuffle([...rest, drawn]));
      setDeckModal({
        kind: 'negative',
        header: 'Mazo de Tesoros FetenQuest',
        badge: 'Carta Negativa 💀 (Vuelve al mazo y se baraja)',
        icon: drawn.icon,
        title: drawn.title,
        text: drawn.text,
      });
    } else if (drawn.kind === 'event') {
      setFqTreasureDeck(rest);
      setFqDiscardedCount((c) => c + 1);
      drawFQEvent(true);
    } else {
      setFqTreasureDeck(rest);
      setFqDiscardedCount((c) => c + 1);
      setDeckModal({
        kind: 'positive',
        header: 'Mazo de Tesoros FetenQuest',
        badge: 'Carta Positiva (Se descarta hasta el próximo reto)',
        icon: drawn.icon,
        title: drawn.title,
        text: drawn.text,
      });
    }
  };

  const drawFQEvent = (fromTreasure = false) => {
    let deck = [...fqEventsDeck];
    if (deck.length === 0) deck = shuffle(FQ_EVENTS_DECK);

    let skippedLair = false;
    let picked = null;
    while (deck.length > 0) {
      const candidate = deck.shift();
      if (candidate.type === 'Guarida' && lairUsedThisQuest) {
        skippedLair = true;
        continue;
      }
      picked = candidate;
      break;
    }

    if (!picked) {
      deck = shuffle(FQ_EVENTS_DECK.filter((e) => !lairUsedThisQuest || e.type !== 'Guarida'));
      picked = deck.shift();
    }

    setFqEventsDeck(deck);
    if (picked.type === 'Guarida') setLairUsedThisQuest(true);

    setDeckModal({
      kind: picked.type === 'Guarida' ? 'lair' : 'event',
      header: fromTreasure
        ? '¡Carta ❓ Evento disparada desde Tesoros!'
        : skippedLair
          ? 'Mazo de Eventos (Guarida extra saltada · máx. 1/reto)'
          : 'Mazo de Eventos y Guaridas (FetenQuest)',
      badge:
        picked.type === 'Guarida'
          ? '👹 Evento (Guarida Opcional · Máx. 1 por reto — Marcada como usada)'
          : skippedLair
            ? '✨ Evento (Suceso) · Se saltó otra Guarida automáticamente'
            : '✨ Evento (Suceso de Mazmorra)',
      icon: picked.icon,
      title: picked.title,
      text: picked.text,
    });
  };

  const rollRandomPotion = (mode = 'all') => {
    const commons = FQ_POTIONS_TABLE.filter((p) => p.tier === 'Común');
    const uncommons = FQ_POTIONS_TABLE.filter((p) => p.tier === 'Infrecuente');
    let pool = FQ_POTIONS_TABLE;
    let diceLabel = '1D20';
    if (mode === 'common') {
      pool = commons;
      diceLabel = '1D12 Común';
    } else if (mode === 'uncommon') {
      pool = uncommons;
      diceLabel = '1D8 Infrecuente';
    }
    const idx = Math.floor(Math.random() * pool.length);
    const p = pool[idx];
    const rollNum = mode === 'uncommon' ? idx + 1 : p.d20;
    setTableRollPopup({
      title: `🧪 ${p.name} (${diceLabel} = ${rollNum})`,
      badge: `${p.tier} · Valor: ${p.price} MO (Venta: ${Math.floor(p.price / 2)} MO) · Acción Gratuita al beber`,
      text: p.effect,
    });
  };

  const rollRandomTrap = (kind = 'board') => {
    const pool = kind === 'board' ? FQ_BOARD_TRAPS : FQ_TREASURE_TRAPS;
    const idx = Math.floor(Math.random() * pool.length);
    const tr = pool[idx];
    setTableRollPopup({
      title: `${tr.icon} ${tr.name} (1D${pool.length} = ${idx + 1})`,
      badge: kind === 'board' ? `Trampa de Tablero · ${tr.persistence} · Daño: ${tr.damage}` : 'Trampa del Mazo de Tesoros (Carta Negativa 💀)',
      text: tr.text,
    });
  };

  const filteredHeroes = FQ_HEROES.filter((h) => heroFilter === 'Todos' || h.category === heroFilter);
  const qLow = catalogSearch.trim().toLowerCase();

  return (
    <div className="space-y-5">
      {/* ==================== CABECERA Y NAVEGACIÓN PRINCIPAL EN 6 PESTAÑAS CLARAS ==================== */}
      <div className="no-print grimoire-panel rounded-2xl p-4 border-amber-500/40 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-black text-amber-200 flex items-center gap-2">
              <ScrollText className="w-5 h-5 text-amber-400" /> FetenQuest 4.1 Legacy — Centro Completo del DM
            </h2>
            <p className="text-xs text-slate-400">
              Presentación completa de los 25 Héroes (Clásicos y Extra), Reglas paso a paso, Habilidades/Hechizos/Pergaminos, La Ciudad (con Templo y Salones), Pantalla DM y Mazos.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5">
          {[
            { id: 'heroes', label: '🛡️ Héroes (25)', sub: '4 Clásicos + 21 Extra' },
            { id: 'rules', label: '📖 Reglas y Orden', sub: 'Qué y cuándo usar' },
            { id: 'abilities_spells', label: '⚔️ Hab. y Magia', sub: 'Catálogo y Pergaminos' },
            { id: 'city', label: '🏛️ La Ciudad', sub: 'Armería, Rangos, Templo' },
            { id: 'mb_screen', label: '💀 Pantalla DM', sub: 'Grimorio MB y Tablas' },
            { id: 'decks', label: '🃏 Mazos y Tablas', sub: 'Eventos, Pócimas, Trampas' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3 py-2 rounded-xl text-left cursor-pointer transition border ${
                subTab === t.id
                  ? 'bg-amber-500 text-slate-950 border-amber-300 shadow'
                  : 'bg-slate-900/90 border-slate-800 text-slate-200 hover:border-amber-500/50'
              }`}
            >
              <div className="text-xs font-black leading-tight">{t.label}</div>
              <div className={`text-[10px] truncate mt-0.5 ${subTab === t.id ? 'text-slate-900 font-semibold' : 'text-slate-400'}`}>
                {t.sub}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ==================== TAB 1: REGLAS ORDENADAS (QUÉ USAR, CUÁNDO Y CÓMO CREAR HOJAS) ==================== */}
      {subTab === 'rules' && (
        <div className="no-print space-y-4">
          {/* Guía Rápida: Cómo presentar y llevar el control de cada Aventurero en mesa */}
          <div className="grimoire-panel rounded-2xl p-5 border-emerald-500/40 space-y-3">
            <h3 className="font-display text-base font-black text-emerald-300 flex items-center gap-2">
              <Crown className="w-5 h-5" /> Cómo Presentar y Escalar a los Aventureros en Mesa
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs text-slate-200">
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                <div className="font-black text-amber-300">1. Presenta los 25 Héroes</div>
                <p>Abre <strong>🛡️ Héroes (25)</strong> y muéstrale a cada amigo su clase: ahí viene de qué va, sus dados, PC, PM, arma inicial, habilidades y ramas de hechizos.</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                <div className="font-black text-amber-300">2. Anota en su Ficha Física</div>
                <p>Cada jugador apunta en su hoja física (o libreta) sus 4 stats, su arma inicial y sus habilidades/hechizos con casillas de uso (☐☐☐).</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                <div className="font-black text-amber-300">3. Equipo en La Ciudad</div>
                <p>Al terminar una misión, abren <strong>🏛️ La Ciudad</strong> para tirar Evento 1D100 y comprar nuevas armas, armaduras o pociones.</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                <div className="font-black text-amber-300">4. Sube de Rango (c/7 Retos)</div>
                <p>Cada <strong>7 retos completados</strong> pagan 500 MO (300 MO con mazo Hasbro) y revisas la tabla exacta de Rangos 1–10 de su héroe.</p>
              </div>
            </div>
          </div>

          {/* Las 7 Fases Completas de Reglas de FetenQuest 4.1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {FQ_RULES_GUIDE.map((sec) => (
              <div key={sec.id} className="grimoire-panel rounded-2xl p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2">
                  <div>
                    <h4 className="font-display text-sm font-black text-amber-200">
                      {sec.icon} {sec.step}
                    </h4>
                    <div className="text-[11px] text-sky-300 font-semibold">⏱️ Cuándo: {sec.when}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-600/50 text-emerald-300 text-[10px] font-bold shrink-0">
                    {sec.recommended}
                  </span>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-200 leading-relaxed">
                  {sec.bullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-amber-400 font-black">•</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== TAB 1: GALERÍA DE PRESENTACIÓN DE LOS 25 HÉROES (CLÁSICOS + EXTRA) ==================== */}
      {subTab === 'heroes' && (() => {
        const meta = FQ_HERO_SHOWCASE_META[activeHero.id] || { summary: '', schoolIds: [] };
        const heroSchools = (meta.schoolIds || [])
          .map((sid) => FQ_SPELL_SCHOOLS.find((s) => s.id === sid))
          .filter(Boolean);
        const heroRanks = FQ_HERO_RANKS[activeHero.id] || [];

        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* COLUMNA IZQUIERDA: LISTA DE LOS 25 HÉROES (CLÁSICOS Y EXTRA) */}
            <div className="lg:col-span-4 grimoire-panel rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-sm font-black text-amber-200 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-amber-400" /> Elige un Héroe ({filteredHeroes.length})
                </span>
                <div className="flex gap-1 text-[11px]">
                  {['Todos', 'Clásico', 'Extra'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setHeroFilter(cat)}
                      className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                        heroFilter === cat
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-slate-900 text-slate-300 border border-slate-700'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5 max-h-[640px] overflow-y-auto pr-1">
                {filteredHeroes.map((h) => {
                  const isSel = h.id === activeHero.id;
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => setActiveHeroId(h.id)}
                      className={`w-full text-left p-2.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-2 ${
                        isSel
                          ? 'bg-gradient-to-r from-amber-500/25 to-amber-600/10 border-amber-400 text-amber-100 shadow'
                          : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-xs truncate">{h.name}</div>
                        <div className="text-[10px] text-slate-400 truncate">{h.role}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <span
                          className={`text-[9px] px-1.5 py-0.5 rounded font-black uppercase ${
                            h.category === 'Clásico'
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-purple-500/20 text-purple-300'
                          }`}
                        >
                          {h.category}
                        </span>
                        <div className="font-mono text-[10px] text-slate-400 mt-0.5">
                          AT{h.at} DF{h.def} PC{h.pc} PM{h.pm}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* COLUMNA DERECHA: FICHA DE PRESENTACIÓN COMPLETA DEL HÉROE */}
            <div className="lg:col-span-8 space-y-4">
              {/* Encabezado + De qué va + Estadísticas + Equipo Inicial */}
              <div className="grimoire-panel rounded-2xl p-5 border-amber-500/50 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          activeHero.category === 'Clásico'
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-purple-600 text-white'
                        }`}
                      >
                        Héroe {activeHero.category}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-sky-300 text-[10px] font-bold">
                        {activeHero.role}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-bold">
                        Tamaño: {activeHero.size}
                      </span>
                      {activeHero.magicSaber && (
                        <span className="px-2.5 py-0.5 rounded-full bg-indigo-950 border border-indigo-500/60 text-indigo-200 text-[10px] font-bold">
                          ✨ {activeHero.magicSaber}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-2xl font-black text-amber-100 mt-2">
                      {activeHero.name}
                    </h3>
                  </div>
                </div>

                {/* Resumen "De qué va este personaje" para leerle al jugador */}
                <div className="p-3.5 rounded-xl bg-amber-950/30 border-l-4 border-amber-400 text-sm text-amber-50 leading-relaxed">
                  {meta.summary}
                </div>

                {/* 4 Estadísticas Iniciales + Movimiento */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
                  <div className="p-2.5 rounded-xl bg-red-950/45 border border-red-800/60">
                    <div className="text-[10px] text-slate-400 font-bold uppercase">Ataque</div>
                    <div className="text-xl font-black text-red-300">{activeHero.at} DC</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-amber-950/45 border border-amber-800/60">
                    <div className="text-[10px] text-slate-400 font-bold uppercase">Defensa</div>
                    <div className="text-xl font-black text-amber-200">{activeHero.def} DC</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-emerald-950/45 border border-emerald-700/60">
                    <div className="text-[10px] text-slate-400 font-bold uppercase">Cuerpo (PC)</div>
                    <div className="text-xl font-black text-emerald-300">{activeHero.pc}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-sky-950/45 border border-sky-700/60">
                    <div className="text-[10px] text-slate-400 font-bold uppercase">Mente (PM)</div>
                    <div className="text-xl font-black text-sky-300">{activeHero.pm}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 col-span-2 sm:col-span-1">
                    <div className="text-[10px] text-slate-400 font-bold uppercase">Movimiento</div>
                    <div className="text-base font-black text-white mt-0.5">2D6 (8)</div>
                  </div>
                </div>

                {/* Equipo Inicial Detallado (con Propiedades del Arma) y Restricciones */}
                {(() => {
                  const gearLow = (activeHero.startingGear || '').toLowerCase();
                  const matchedGear = FQ_ARMORY_CATALOG.filter((it) => {
                    const baseName = it.name.split('/')[0].trim().toLowerCase();
                    return gearLow.includes(baseName);
                  });
                  return (
                    <div className="space-y-2.5 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div className="p-3 rounded-xl bg-slate-950/80 border border-emerald-800/50 space-y-1.5">
                          <div className="text-[10px] font-black uppercase text-emerald-400">
                            ⚔️ Equipo Inicial (Qué lleva al empezar)
                          </div>
                          <div className="font-bold text-white">{activeHero.startingGear}</div>
                          {matchedGear.length > 0 && (
                            <div className="pt-1.5 border-t border-slate-800 space-y-1.5">
                              {matchedGear.map((mg) => (
                                <div key={mg.id} className="space-y-1">
                                  <div className="flex flex-wrap items-center gap-1">
                                    <span className="font-bold text-amber-300">{mg.name}</span>
                                    <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-200 text-[10px] font-bold">
                                      {mg.dc} · {mg.hands}
                                    </span>
                                    {(mg.tags || []).map((tg) => (
                                      <span
                                        key={tg}
                                        className="px-1.5 py-0.5 rounded bg-amber-950/80 border border-amber-600/50 text-amber-200 text-[10px] font-bold"
                                      >
                                        {tg}
                                      </span>
                                    ))}
                                  </div>
                                  <p className="text-[11px] text-slate-300 leading-snug">{mg.traits}</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="p-3 rounded-xl bg-slate-950/80 border border-rose-800/40 space-y-1">
                          <div className="text-[10px] font-black uppercase text-rose-400">
                            🚫 Restricciones de Equipo y Tamaño
                          </div>
                          <div className="text-slate-200 leading-relaxed">{activeHero.restrictions}</div>
                          {activeHero.size === 'Pequeño' && (
                            <div className="text-[11px] text-amber-300 pt-1">
                              ⚠️ Tamaño Pequeño: no puede usar Mandoble.
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Habilidades Especiales del Héroe */}
              <div className="grimoire-panel rounded-2xl p-5 space-y-3">
                <h4 className="font-display text-sm font-black text-emerald-300 uppercase tracking-wider">
                  ⚡ Habilidades Especiales de {activeHero.name.split('/')[0].trim()} ({activeHero.abilities.length})
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                  {activeHero.abilities.map((ab, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-950/80 border border-emerald-800/40 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <div className="font-black text-emerald-200">• {ab.name}</div>
                        {ab.usage && (
                          <span
                            className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${getUsageBadgeClass(
                              ab.usageType
                            )}`}
                          >
                            {ab.usage}
                          </span>
                        )}
                      </div>
                      <p className="text-slate-200 leading-relaxed">{ab.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rama y Escuelas de Hechizos de Este Héroe (si usa magia) */}
              {(heroSchools.length > 0 || activeHero.startingSpells.length > 0) && (
                <div className="grimoire-panel rounded-2xl p-5 border-purple-500/40 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-display text-sm font-black text-purple-300 uppercase tracking-wider">
                      ✨ Ramas y Hechizos de {activeHero.name.split('/')[0].trim()}
                    </h4>
                    <span className="text-[11px] text-purple-200 font-bold">
                      {activeHero.magicSaber || 'Magia Especial'}
                    </span>
                  </div>
                  {activeHero.startingSpells.length > 0 && (
                    <div className="p-3 rounded-xl bg-purple-950/35 border border-purple-700/50 text-xs space-y-1">
                      <div className="text-[10px] font-black uppercase text-amber-300">Cómo empieza:</div>
                      {activeHero.startingSpells.map((sp, i) => (
                        <div key={i} className="text-purple-100">
                          <strong>[Nv.{sp.level}] {sp.name}:</strong> {sp.note}
                        </div>
                      ))}
                    </div>
                  )}
                  {heroSchools.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                      {heroSchools.map((sc) => (
                        <div key={sc.id} className="p-3 rounded-xl bg-slate-950/85 border border-purple-800/50 space-y-2">
                          <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-1">
                            <strong className="text-purple-200">{sc.name}</strong>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-950 text-amber-300 font-bold">
                              Nv.{sc.level} · {sc.saber}
                            </span>
                          </div>
                          {sc.usesLabel && (
                            <div className="px-2 py-1 rounded-lg bg-amber-950/40 border border-amber-600/40 text-[10px] text-amber-200 font-bold">
                              📊 {sc.usesLabel}
                            </div>
                          )}
                          <div className="space-y-1.5">
                            {sc.spells.map((sp) => (
                              <div key={sp.name} className="text-[11px] leading-snug">
                                <strong className="text-sky-300">{sp.name}:</strong>{' '}
                                {sp.usage && (
                                  <span className="inline-block mr-1 px-1.5 py-0.2 rounded bg-purple-950 border border-purple-500/50 text-[9px] text-purple-200 font-bold">
                                    {sp.usage}
                                  </span>
                                )}
                                <span className="text-slate-300">{sp.text}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TABLAS Y TIRADAS ESPECIALES PROPIAS DE ESTE HÉROE (SI APLICA) */}
              {activeHero.id === 'fq_hechicero_caos' && (
                <div className="grimoire-panel rounded-2xl p-5 border-rose-500/50 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                    <div>
                      <h4 className="font-display text-sm font-black text-rose-300 uppercase tracking-wider">
                        🎲 Hechizos del Caos al Azar (4D20 al iniciar cada reto)
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        Tira 4D20 para determinar tus 4 hechizos del reto (sin repetidos). Puedes cambiar cualquier Nv.3 por un Nv.2 o por 1 hechizo elemental a elección.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => rollChaosSpellsSet(4)}
                        className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs cursor-pointer shadow"
                      >
                        🎲 Tirar 4D20 (Reto)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const r = Math.floor(Math.random() * 20) + 1;
                          const sp = rollChaosSpellByD20(r);
                          setTableRollPopup({
                            title: `💀 ${sp.name} (1D20 = ${r})`,
                            badge: `${sp.level} · ${sp.uses}`,
                            text: sp.text,
                          });
                        }}
                        className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-200 font-bold text-xs cursor-pointer"
                      >
                        🎲 1D20
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const r = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;
                          const found = FQ_WINDS_OF_CHAOS.find((c) => c.roll === String(r)) || FQ_WINDS_OF_CHAOS[0];
                          setTableRollPopup({
                            title: `🌀 Conjurar el Caos — Vientos del Caos (2D6 = ${r})`,
                            badge: 'Recuerda: puedes sacrificar 1 PM (+2) o PC (+1 c/u, máx +4) ANTES de tirar',
                            text: found.text,
                          });
                        }}
                        className="px-3 py-2 rounded-xl bg-purple-700 hover:bg-purple-600 text-white font-bold text-xs cursor-pointer"
                      >
                        🌀 Vientos Caos (2D6)
                      </button>
                    </div>
                  </div>

                  {heroChaosRolled.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-rose-950/35 border border-rose-500/50 space-y-2">
                      <div className="text-[11px] font-black uppercase text-amber-300">
                        ✨ Tus Hechizos del Caos Sorteados para Este Reto ({heroChaosRolled.length}):
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                        {heroChaosRolled.map((sp) => (
                          <div key={sp.name} className="p-2.5 rounded-xl bg-slate-950/90 border border-rose-700/50 space-y-1">
                            <div className="flex items-center justify-between gap-1.5">
                              <strong className="text-rose-200">
                                [D20: {sp.rolledD20}] {sp.name}
                              </strong>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-950 text-amber-300 font-bold">
                                {sp.level}
                              </span>
                            </div>
                            <div className="text-[10px] text-amber-200/90 font-semibold">📊 {sp.uses}</div>
                            <p className="text-[11px] text-slate-200 leading-snug">{sp.text}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <div className="text-[11px] font-black uppercase text-slate-300">
                      📖 Tabla Completa de los 14 Hechizos del Caos (1D20):
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                      {FQ_CHAOS_SPELLS_D20.map((cs) => (
                        <div key={cs.range} className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <strong className="text-amber-300">
                              [{cs.range}] {cs.name}
                            </strong>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-950 text-rose-200 font-bold">
                              {cs.level}
                            </span>
                          </div>
                          <div className="text-[10px] text-sky-300 font-semibold">📊 {cs.uses}</div>
                          <p className="text-[11px] text-slate-300 leading-snug">{cs.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeHero.id === 'fq_guerrero_caos' && (
                <div className="grimoire-panel rounded-2xl p-5 border-rose-500/50 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                    <h4 className="font-display text-sm font-black text-rose-300 uppercase tracking-wider">
                      🩸 Las 4 Marcas del Caos y Artefactos (1D6)
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => rollChaosSpellsSet(2)}
                        className="px-3 py-1.5 rounded-xl bg-purple-700 hover:bg-purple-600 text-white font-black text-xs cursor-pointer"
                      >
                        🔮 Tirar 2D20 (Tzeentch)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const r = Math.floor(Math.random() * 6) + 1;
                          const art = FQ_CHAOS_ARTIFACTS_D6[r - 1];
                          setTableRollPopup({
                            title: `⚔️ Artefacto del Caos (1D6 = ${r}): ${art.name}`,
                            badge: 'Ofrenda de 1300 MO entre misiones (no vendible ni intercambiable)',
                            text: art.text,
                          });
                        }}
                        className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs cursor-pointer"
                      >
                        🎲 Artefacto Caos (1D6)
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                    {FQ_CHAOS_MARKS.map((m) => (
                      <div key={m.id} className="p-3 rounded-xl bg-slate-950/85 border border-rose-800/40 space-y-1">
                        <div className="font-black text-amber-200">{m.god}</div>
                        <p className="text-[11px] text-slate-200 leading-snug">{m.ability}</p>
                      </div>
                    ))}
                  </div>

                  {heroChaosRolled.length > 0 && (
                    <div className="p-3 rounded-xl bg-purple-950/35 border border-purple-500/50 space-y-2 text-xs">
                      <div className="text-[11px] font-black text-amber-300">
                        🔮 Hechizos Sorteados para Marca de Tzeentch:
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {heroChaosRolled.slice(0, 2).map((sp) => (
                          <div key={sp.name} className="p-2.5 rounded-xl bg-slate-950/90 border border-purple-700/50 space-y-1">
                            <strong className="text-purple-200">
                              [D20: {sp.rolledD20}] {sp.name} ({sp.level})
                            </strong>
                            <div className="text-[10px] text-amber-200">📊 {sp.uses}</div>
                            <p className="text-[11px] text-slate-200 leading-snug">{sp.text}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {FQ_CHAOS_ARTIFACTS_D6.map((a) => (
                      <div key={a.roll} className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
                        <strong className="text-rose-300">[{a.roll}] {a.name}:</strong>{' '}
                        <span className="text-[11px] text-slate-300">{a.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeHero.id === 'fq_guerrero_tumba' && (
                <div className="grimoire-panel rounded-2xl p-5 border-sky-500/40 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-display text-sm font-black text-sky-300 uppercase tracking-wider">
                      💀 Tabla de Recomposición — Imperecedero (2D6 al caer a 0 PC)
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        const r = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;
                        const row = FQ_TOMB_RECOMPOSE_2D6.find((x) => r >= x.min && r <= x.max);
                        setTableRollPopup({
                          title: `💀 Recomposición (2D6 = ${r})`,
                          badge: 'Efectos acumulativos durante el reto; desaparecen al acabar',
                          text: row?.text || '',
                        });
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-black text-xs cursor-pointer"
                    >
                      🎲 Tirar Recomposición (2D6)
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {FQ_TOMB_RECOMPOSE_2D6.map((row) => (
                      <div key={row.roll} className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
                        <strong className="text-amber-300">[{row.roll}]</strong>{' '}
                        <span className="text-slate-200">{row.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeHero.id === 'fq_ladron' && (
                <div className="grimoire-panel rounded-2xl p-5 border-amber-500/40 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-display text-sm font-black text-amber-300 uppercase tracking-wider">
                      💰 Tabla de Robar (2D6 tras pasar la tirada de 1 DC)
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        const r = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;
                        const row = FQ_THIEF_STEAL_2D6.find((x) => r >= x.min && r <= x.max);
                        setTableRollPopup({
                          title: `💰 Botín de Robo (2D6 = ${r})`,
                          badge: '1 vez por cada humanoide enemigo (si NO salió Escudo Negro en 1 DC)',
                          text: row?.text || '',
                        });
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs cursor-pointer"
                    >
                      🎲 Tirar Botín de Robo (2D6)
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    {FQ_THIEF_STEAL_2D6.map((row) => (
                      <div key={row.roll} className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-center">
                        <div className="font-black text-amber-300">{row.roll}</div>
                        <div className="text-slate-200 text-[11px]">{row.text}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeHero.id === 'fq_ogro' && (
                <div className="grimoire-panel rounded-2xl p-5 border-orange-500/40 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-display text-sm font-black text-orange-300 uppercase tracking-wider">
                      🪓 Tabla del Dado de Brutalidad (1D6 con cada ataque)
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        const r = Math.floor(Math.random() * 6) + 1;
                        const row =
                          r === 1
                            ? FQ_OGRE_BRUTALITY_D6[0]
                            : r <= 3
                              ? FQ_OGRE_BRUTALITY_D6[1]
                              : r <= 5
                                ? FQ_OGRE_BRUTALITY_D6[2]
                                : FQ_OGRE_BRUTALITY_D6[3];
                        setTableRollPopup({
                          title: `🪓 Dado de Brutalidad (1D6 = ${r}): ${row.name}`,
                          badge: 'Se lanza junto a los dados de ataque (y con dobles en movimiento por Cabeza Hueca)',
                          text: row.text,
                        });
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-black text-xs cursor-pointer"
                    >
                      🎲 Tirar Brutalidad (1D6)
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {FQ_OGRE_BRUTALITY_D6.map((row) => (
                      <div key={row.roll} className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
                        <strong className="text-orange-300">{row.name}:</strong>{' '}
                        <span className="text-slate-200">{row.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeHero.id === 'fq_matador' && (
                <div className="grimoire-panel rounded-2xl p-5 border-red-500/40 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-display text-sm font-black text-red-300 uppercase tracking-wider">
                      🔥 Tabla del Dado de Furia (1D6 junto a cada ataque)
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const r = Math.floor(Math.random() * 6) + 1;
                          const msg = r >= 5 ? '+1 Calavera adicional garantizada.' : 'Ataque normal (sin bonus extra).';
                          setTableRollPopup({
                            title: `🔥 Dado de Furia (1D6 = ${r})`,
                            badge: 'Vs monstruo normal',
                            text: msg,
                          });
                        }}
                        className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black text-xs cursor-pointer"
                      >
                        🎲 Dado Furia (1D6)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const base = Math.floor(Math.random() * 6) + 1;
                          const tot = base + 1;
                          const msg =
                            tot >= 7
                              ? '¡+2 Calaveras adicionales garantizadas!'
                              : tot >= 5
                                ? '+1 Calavera adicional garantizada.'
                                : 'Ataque normal (sin bonus extra).';
                          setTableRollPopup({
                            title: `🔥 Dado de Furia vs Jefe (1D6 [${base}] + 1 = ${tot})`,
                            badge: '+1 automático contra enemigos con nombre propio',
                            text: msg,
                          });
                        }}
                        className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs cursor-pointer"
                      >
                        🎲 vs Jefe (+1)
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    {FQ_SLAYER_FURY_D6.map((row) => (
                      <div key={row.range} className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
                        <strong className="text-red-300">[{row.range}]</strong>{' '}
                        <span className="text-slate-200">{row.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Progresión Completa de Rangos (1 al 10) de Este Héroe */}
              <div className="grimoire-panel rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-display text-sm font-black text-amber-300 uppercase tracking-wider">
                    🏰 Evolución por Rangos (1 al 10) — Cada 7 Retos
                  </h4>
                  <span className="text-[11px] text-slate-400">500 MO (300 MO con mazo Hasbro)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {FQ_RANK_PROGRESSION.map((r, idx) => (
                    <div key={r.rank} className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-0.5">
                      <div className="flex items-center justify-between">
                        <strong className="text-amber-200">
                          Rango {r.rank}: {r.title}
                        </strong>
                        <span className="text-[10px] text-sky-300 font-bold">{r.questsReq} retos</span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-snug">{heroRanks[idx]}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ==================== TAB 3: HABILIDADES DE LOS 25 HÉROES + 16 ESCUELAS + 20 PERGAMINOS ==================== */}
      {subTab === 'abilities_spells' && (
        <div className="no-print space-y-4">
          <div className="grimoire-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5 text-xs">
              {[
                { id: 'abilities', label: '⚔️ Habilidades de los 25 Héroes' },
                { id: 'spells', label: '✨ 16 Escuelas de Hechizos' },
                { id: 'scrolls', label: '📜 20 Pergaminos Mágicos' },
              ].map((ct) => (
                <button
                  key={ct.id}
                  type="button"
                  onClick={() => setCatalogTab(ct.id)}
                  className={`px-3.5 py-2 rounded-xl font-black cursor-pointer ${
                    catalogTab === ct.id ? 'bg-amber-500 text-slate-950' : 'bg-slate-900 text-slate-300 border border-slate-700'
                  }`}
                >
                  {ct.label}
                </button>
              ))}
            </div>
            <div className="relative min-w-[220px] flex-1 max-w-xs">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder="Buscar héroe, habilidad o hechizo..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
              />
            </div>
          </div>

          {/* 3A. HABILIDADES DE TODOS LOS 25 HÉROES (CON RECOMENDACIONES) */}
          {catalogTab === 'abilities' && (
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-sky-950/35 border border-sky-500/40 text-xs text-sky-100 leading-relaxed">
                <strong>💡 Cómo repartir y usar las Habilidades:</strong> Cada héroe comienza automáticamente con TODAS las habilidades de su grupo (incluidas las marcadas como <em>Opcional</em> si tu mesa quiere que Bárbaro/Enano/Mago tengan el mismo brillo que los héroes extra). Las habilidades de <em>1 uso/reto</em> se recargan al completar la misión o con las condiciones indicadas (ej. 2 Escudos Blancos/Negros).
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {FQ_HEROES.filter(
                  (h) =>
                    !qLow ||
                    h.name.toLowerCase().includes(qLow) ||
                    h.abilities.some((a) => a.name.toLowerCase().includes(qLow) || a.text.toLowerCase().includes(qLow))
                ).map((h) => (
                  <div key={h.id} className="grimoire-panel rounded-2xl p-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
                      <div>
                        <strong className="font-display text-sm text-amber-200">{h.name}</strong>
                        <div className="text-[10px] text-slate-400">
                          {h.role} · AT {h.at} · DF {h.def} · PC {h.pc} · PM {h.pm}
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] font-bold text-slate-300">
                        {h.category}
                      </span>
                    </div>
                    <div className="px-2.5 py-1.5 rounded-lg bg-rose-950/35 border border-rose-800/40 text-[11px] text-rose-100">
                      <strong className="text-rose-300">🚫 Restricciones:</strong> {h.restrictions}
                    </div>
                    <div className="space-y-1.5">
                      {h.abilities.map((ab, idx) => (
                        <div key={idx} className="p-2 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <div className="font-bold text-emerald-300">{ab.name}</div>
                            {ab.usage && (
                              <span
                                className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${getUsageBadgeClass(
                                  ab.usageType
                                )}`}
                              >
                                {ab.usage}
                              </span>
                            )}
                          </div>
                          <p className="text-slate-300 leading-snug">{ab.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3B. LAS 16 ESCUELAS DE HECHIZOS */}
          {catalogTab === 'spells' && (
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-purple-950/35 border border-purple-500/40 text-xs text-purple-100 leading-relaxed">
                <strong>✨ Regla de Reparto y Fases de Uso:</strong> Los hechizos <strong>Nivel 1</strong> se pueden usar hasta 3 veces (1 gratis + 2 repeticiones pagando 1 PM c/u); los de <strong>Nivel 2</strong> hasta 2 veces (1 gratis + 1 repetición pagando 1 PM); los de <strong>Nivel 3</strong> 1 sola vez. Siempre se tira <strong>2D6 en Vientos de la Magia</strong> según el Saber (Arcano, Divino o Rúnico).
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {FQ_SPELL_SCHOOLS.filter(
                  (sc) =>
                    !qLow ||
                    sc.name.toLowerCase().includes(qLow) ||
                    sc.who.toLowerCase().includes(qLow) ||
                    sc.spells.some((sp) => sp.name.toLowerCase().includes(qLow) || sp.text.toLowerCase().includes(qLow))
                ).map((sc) => (
                  <div key={sc.id} className="grimoire-panel rounded-2xl p-4 space-y-2 text-xs">
                    <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2">
                      <div>
                        <strong className="font-display text-sm text-purple-200">{sc.name}</strong>
                        <div className="text-[10px] text-amber-300">Para: {sc.who}</div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-purple-950 border border-purple-600/60 text-purple-200 text-[10px] font-black shrink-0">
                        Nv.{sc.level} · {sc.saber}
                      </span>
                    </div>
                    {sc.usesLabel && (
                      <div className="px-2.5 py-1 rounded-lg bg-amber-950/40 border border-amber-600/40 text-[10px] text-amber-200 font-bold">
                        📊 {sc.usesLabel}
                      </div>
                    )}
                    <div className="space-y-1.5">
                      {sc.spells.map((sp) => (
                        <div key={sp.name} className="p-2 rounded-xl bg-slate-950/70 border border-slate-800 space-y-0.5">
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <strong className="text-sky-300">{sp.name}</strong>
                            {sp.usage && (
                              <span className="px-2 py-0.5 rounded-full bg-purple-950 border border-purple-500/50 text-[9px] text-purple-200 font-bold">
                                {sp.usage}
                              </span>
                            )}
                          </div>
                          <div className="text-slate-200 leading-snug">{sp.text}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3C. LOS 20 PERGAMINOS MÁGICOS DETALLADOS */}
          {catalogTab === 'scrolls' && (
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-amber-950/35 border border-amber-500/40 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-100">
                <div>
                  <strong>📜 Regla de Pergaminos:</strong> Cualquier héroe puede leer un pergamino tirando 2D6 en Vientos de la Magia (Saber Arcano). Si NO es lanzador de hechizos, resta <strong>−1 por cada pieza de armadura metálica</strong> equipada (Yelmo, Cota de Malla, Placas). Con Crítico (12) el pergamino NO se consume.
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const p = FQ_SCROLLS_DETAILED[Math.floor(Math.random() * FQ_SCROLLS_DETAILED.length)];
                    setTableRollPopup({
                      title: `📜 Pergamino (1D20 = ${p.d20}): ${p.name}`,
                      badge: `Origen: ${p.origin}`,
                      text: p.text,
                    });
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black cursor-pointer shrink-0"
                >
                  🎲 Tirar Pergamino (1D20)
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                {FQ_SCROLLS_DETAILED.filter(
                  (p) => !qLow || p.name.toLowerCase().includes(qLow) || p.text.toLowerCase().includes(qLow)
                ).map((p) => (
                  <div key={p.d20} className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <strong className="text-amber-200">
                        [{p.d20}] {p.name}
                      </strong>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] px-2 py-0.5 rounded bg-rose-950 border border-rose-500/50 text-rose-200 font-bold">
                          1 solo uso (salvo 12)
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 text-sky-300 font-bold">
                          {p.origin}
                        </span>
                      </div>
                    </div>
                    <p className="text-slate-300 leading-snug">{p.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 4: LA CIUDAD (EVENTOS 1D100, ARMERÍA, ALQUIMISTA, SALONES Y EL TEMPLO) ==================== */}
      {subTab === 'city' && (
        <div className="no-print space-y-4">
          <div className="grimoire-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5 text-xs">
              {[
                { id: 'events', label: '🎲 Eventos Ciudad (1D100)' },
                { id: 'armory', label: '⚔️ Armería' },
                { id: 'alchemy', label: '🧪 Alquimista' },
                { id: 'ranks', label: '🏰 Salones Imperiales (Rangos)' },
                { id: 'temple', label: '⛪ El Templo' },
              ].map((ct) => (
                <button
                  key={ct.id}
                  type="button"
                  onClick={() => setCityTab(ct.id)}
                  className={`px-3 py-2 rounded-xl font-black cursor-pointer ${
                    cityTab === ct.id ? 'bg-amber-500 text-slate-950' : 'bg-slate-900 text-slate-300 border border-slate-700'
                  }`}
                >
                  {ct.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setUseHasbroHalfPrice((v) => !v)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
                useHasbroHalfPrice
                  ? 'bg-emerald-700 border-emerald-400 text-white'
                  : 'bg-slate-900 border-slate-700 text-amber-200'
              }`}
              title="Regla Pág. 10: Si juegas con el Mazo de Tesoros Oficial de Hasbro, divide los precios entre 2"
            >
              {useHasbroHalfPrice ? '✓ Precios ÷2 (Mazo Hasbro)' : 'Precios Estándar (Mazo FetenQuest)'}
            </button>
          </div>

          {/* 4A. EVENTOS DE CIUDAD 1D100 */}
          {cityTab === 'events' && (
            <div className="grimoire-panel rounded-2xl p-5 space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <strong className="text-amber-200 text-sm">🏛️ Entrada a la Ciudad ({fmtPrice(10)} MO por héroe)</strong>
                  <p className="text-slate-400 mt-0.5">
                    Al entrar recuperan todos los PC, PM, hechizos y curan enfermedades. Antes de comprar, cada héroe tira 1D100 aquí (61–100 = Jornada tranquila).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const r = Math.floor(Math.random() * 100) + 1;
                    const ev = FQ_CITY_EVENTS.find((e) => r >= e.min && r <= e.max) || FQ_CITY_EVENTS[FQ_CITY_EVENTS.length - 1];
                    setCityEventRoll({ r, ev });
                  }}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black flex items-center gap-1.5 cursor-pointer shadow"
                >
                  <Dices className="w-4 h-4" /> Tirar Evento de Ciudad (1D100)
                </button>
              </div>
              {cityEventRoll && (
                <div className="p-4 rounded-2xl bg-amber-950/40 border-2 border-amber-400 space-y-1">
                  <div className="text-amber-300 font-black text-sm">
                    🎲 Resultado 1D100 = {cityEventRoll.r} · {cityEventRoll.ev.title}
                  </div>
                  <p className="text-sm text-amber-50 leading-relaxed">{cityEventRoll.ev.text}</p>
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-96 overflow-y-auto pr-1">
                {FQ_CITY_EVENTS.map((ev) => (
                  <div key={ev.title} className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
                    <strong className="text-amber-300">{ev.title}:</strong>{' '}
                    <span className="text-slate-300">{ev.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4B. ARMERÍA COMPLETA (CON DICCIONARIO DE PROPIEDADES, ETIQUETAS Y QUIÉN PUEDE USAR CADA ARMA) */}
          {cityTab === 'armory' && (
            <div className="space-y-4 text-xs">
              {/* Diccionario de Propiedades de Armas y Armaduras */}
              <div className="grimoire-panel rounded-2xl p-4 border-amber-500/40 space-y-2.5">
                <div className="font-display text-sm font-black text-amber-300">
                  📖 Propiedades Especiales de Armas y Armaduras (Qué significa cada etiqueta)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {FQ_WEAPON_PROPERTIES_GLOSSARY.map((prop) => (
                    <div key={prop.tag} className={`p-2.5 rounded-xl border ${prop.color} space-y-1`}>
                      <div className="font-black text-xs">{prop.tag}</div>
                      <p className="text-[11px] leading-snug opacity-95">{prop.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grimoire-panel rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {['Todas', 'Arma', 'Distancia', 'Armadura', 'Apoyo'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setArmoryCat(c)}
                        className={`px-3 py-1 rounded-lg font-bold cursor-pointer ${
                          armoryCat === c ? 'bg-amber-500 text-slate-950' : 'bg-slate-900 text-slate-300 border border-slate-700'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                  <span className="text-slate-400">Venta de equipo usado: 50% del precio marcado.</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {FQ_ARMORY_CATALOG.filter((it) => armoryCat === 'Todas' || it.cat === armoryCat).map((it) => (
                    <div key={it.id} className="p-3.5 rounded-xl bg-slate-950/85 border border-slate-800 space-y-1.5 flex flex-col justify-between">
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <strong className="text-amber-200 text-sm leading-tight">{it.name}</strong>
                          <span className="font-black text-amber-400 shrink-0">{fmtPrice(it.price)} MO</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1">
                          <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-700/60 text-emerald-300 font-black text-[10px]">
                            {it.dc}
                          </span>
                          {it.hands && (
                            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-200 font-bold text-[10px]">
                              {it.hands}
                            </span>
                          )}
                          {(it.tags || []).map((tg) => (
                            <span
                              key={tg}
                              className="px-1.5 py-0.5 rounded bg-amber-950/80 border border-amber-600/50 text-amber-200 text-[10px] font-bold"
                            >
                              {tg}
                            </span>
                          ))}
                        </div>
                        <p className="text-[11px] text-slate-200 leading-snug">{it.traits}</p>
                      </div>
                      <div className="pt-1.5 border-t border-slate-800/80 text-[10.5px] text-rose-300/95">
                        <strong>Quién puede usarla:</strong> <span className="text-slate-300">{it.restrictions}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 4C. TIENDA DEL ALQUIMISTA */}
          {cityTab === 'alchemy' && (
            <div className="grimoire-panel rounded-2xl p-5 space-y-3 text-xs">
              <p className="text-slate-300">
                Las <strong>12 Pócimas Comunes</strong> se compran libremente aquí. Las <strong>8 Infrecuentes</strong> no se venden en tienda (solo se consiguen en mazmorra o eventos).
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {FQ_POTIONS_TABLE.map((p) => (
                  <div key={p.d20} className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-start justify-between gap-2">
                    <div>
                      <strong className={p.tier === 'Infrecuente' ? 'text-indigo-300' : 'text-emerald-300'}>
                        {p.name}
                      </strong>{' '}
                      <span className="text-[10px] text-slate-400">({p.tier})</span>
                      <div className="text-[11px] text-slate-300 mt-0.5">{p.effect}</div>
                    </div>
                    <span className="font-black text-amber-400 shrink-0">{fmtPrice(p.price)} MO</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4D. SALONES IMPERIALES (RANGOS 1–10 EXACTOS PARA CADA UNO DE LOS 25 HÉROES) */}
          {cityTab === 'ranks' && (() => {
            const selHero = FQ_HEROES.find((h) => h.id === rankHeroId) || FQ_HEROES[0];
            const heroBenefits = FQ_HERO_RANKS[selHero.id] || [];
            return (
              <div className="grimoire-panel rounded-2xl p-5 space-y-4 text-xs">
                <div className="p-3 rounded-xl bg-amber-950/35 border border-amber-500/40 text-amber-100">
                  <strong>🏰 Salones Imperiales:</strong> Cada <strong>7 retos completados</strong>, el héroe puede pagar{' '}
                  <strong>{useHasbroHalfPrice ? '300 MO' : '500 MO'}</strong> para subir 1 Rango (máx. 1 rango por visita). Cada héroe tiene su propia progresión exacta — elige un héroe abajo:
                </div>

                {/* Selector de los 25 Héroes */}
                <div className="flex flex-wrap gap-1.5">
                  {FQ_HEROES.map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => setRankHeroId(h.id)}
                      className={`px-2.5 py-1.5 rounded-lg font-bold cursor-pointer transition border ${
                        h.id === selHero.id
                          ? 'bg-amber-500 text-slate-950 border-amber-300 shadow'
                          : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-amber-500/50'
                      }`}
                    >
                      {h.name.split('/')[0].trim()}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
                  <div>
                    <strong className="font-display text-base text-amber-200">
                      Tabla de Rangos de {selHero.name}
                    </strong>
                    <div className="text-[11px] text-slate-400">
                      Inicio: AT {selHero.at} DC · DEF {selHero.def} DC · PC {selHero.pc} · PM {selHero.pm} · {selHero.role}
                    </div>
                  </div>
                  <span className="text-[11px] text-emerald-300 font-bold">
                    Todos los beneficios de rango son acumulativos
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {FQ_RANK_PROGRESSION.map((r, idx) => (
                    <div key={r.rank} className="p-3 rounded-xl bg-slate-950/85 border border-slate-800 space-y-1">
                      <div className="flex items-center justify-between">
                        <strong className="text-amber-200 text-sm">
                          Rango {r.rank}: {r.title}
                        </strong>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 text-sky-300 font-bold">
                          {r.questsReq} retos
                        </span>
                      </div>
                      <p className="text-slate-200 leading-snug">
                        {heroBenefits[idx] || 'Beneficio de rango.'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* 4E. EL TEMPLO (RESURRECCIÓN Y CICATRICES DE BATALLA) */}
          {cityTab === 'temple' && (
            <div className="grimoire-panel rounded-2xl p-5 space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <strong className="text-rose-300 text-sm flex items-center gap-1.5">
                    <HeartPulse className="w-4 h-4" /> El Templo — Resurrección ({fmtPrice(500)} MO)
                  </strong>
                  <p className="text-slate-300 mt-0.5">
                    Si sus compañeros trajeron el cuerpo del héroe caído, paga {fmtPrice(500)} MO y tira <strong>2D6 menos los PC negativos</strong> con los que murió en la tabla de Cicatrices de Batalla.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-700">
                    <span className="text-slate-400">PC negativos:</span>
                    <input
                      type="number"
                      min={0}
                      max={10}
                      value={templeNegPC}
                      onChange={(e) => setTempleNegPC(Math.max(0, Number(e.target.value)))}
                      className="w-12 bg-transparent text-rose-300 font-black text-center"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const raw = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;
                      const total = raw - templeNegPC;
                      const found =
                        total <= 1
                          ? FQ_BATTLE_SCARS[0]
                          : total === 6 || total === 8
                          ? FQ_BATTLE_SCARS.find((s) => s.roll === '6 u 8')
                          : FQ_BATTLE_SCARS.find((s) => s.roll === String(total)) || FQ_BATTLE_SCARS[FQ_BATTLE_SCARS.length - 1];
                      setTempleRollRes({ raw, total, found });
                    }}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black cursor-pointer"
                  >
                    🎲 Tirar Resurrección
                  </button>
                </div>
              </div>
              {templeRollRes && (
                <div className="p-4 rounded-2xl bg-rose-950/50 border-2 border-rose-400 space-y-1">
                  <div className="font-black text-amber-200 text-sm">
                    2D6 ({templeRollRes.raw}) − {templeNegPC} = {templeRollRes.total} → {templeRollRes.found.name}
                  </div>
                  <p className="text-sm text-rose-50">{templeRollRes.found.text}</p>
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {FQ_BATTLE_SCARS.map((sc) => (
                  <div key={sc.roll} className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
                    <strong className="text-amber-300">[{sc.roll}] {sc.name}:</strong>{' '}
                    <span className="text-slate-300">{sc.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 5: GRIMORIO & PANTALLA DEL MALVADO BRUJO SUPREMO ==================== */}
      {subTab === 'mb_screen' && (
        <div className="no-print space-y-5">
          {/* GRIMORIO INTERACTIVO (FichaMB.pdf) */}
          <div className="grimoire-panel rounded-2xl p-5 border-purple-500/50 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-display text-base font-black text-purple-200 flex items-center gap-2">
                  <Skull className="w-5 h-5 text-rose-400" /> Grimorio del Malvado Brujo Supremo
                </h3>
                <p className="text-xs text-slate-400">
                  1) Sin monstruos → roba carta (máx. {maxHandSize}) · 2) Activa monstruos · 3) Gasta cartas en Hechizos Oscuros y Acumular Poder.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700">
                  <span className="text-slate-400">Héroes:</span>
                  <select
                    value={heroCount}
                    onChange={(e) => setHeroCount(Number(e.target.value))}
                    className="bg-transparent text-amber-300 font-black cursor-pointer"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n} className="bg-slate-900">{n}</option>
                    ))}
                  </select>
                </label>
                <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-purple-700/60 text-purple-200 font-bold">
                  Mano: {mbHand.length}/{maxHandSize} · Encantamiento: {enchantCounters}/{enchantmentCost}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-7 p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-black text-amber-200">
                    ✋ Mano del MB ({mbHand.length}/{maxHandSize}) · Negativas 💀: {negCardsInHand}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <button type="button" onClick={() => drawFQTreasure(true)} className="px-2.5 py-1 rounded-lg bg-purple-700 hover:bg-purple-600 text-white font-black text-[11px] cursor-pointer">
                      🎲 Robar Mazo FQ
                    </button>
                    <button type="button" onClick={() => addCardToMBHand(false, 'Carta Normal')} className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 font-bold text-[11px] cursor-pointer">
                      + Normal
                    </button>
                    <button type="button" onClick={() => addCardToMBHand(true, 'Carta Negativa 💀')} className="px-2.5 py-1 rounded-lg bg-rose-900 hover:bg-rose-800 text-rose-100 font-bold text-[11px] cursor-pointer">
                      + Negativa 💀
                    </button>
                  </div>
                </div>
                {mbHand.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">Mano vacía. Roba 1 carta en cada turno de Zargon sin monstruos en el tablero.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {mbHand.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setMbHand((prev) => prev.filter((x) => x.id !== c.id))}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border flex items-center gap-1.5 cursor-pointer ${
                          c.isNegative ? 'bg-rose-950/80 border-rose-500/70 text-rose-200' : 'bg-slate-900 border-slate-700 text-slate-200'
                        }`}
                      >
                        <span>{c.label}</span>
                        <span className="opacity-60">✕</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 p-4 rounded-2xl bg-purple-950/30 border border-purple-700/50 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-purple-200">🌀 Encantamientos de Mazmorra</span>
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => setEnchantCounters((v) => Math.max(0, v - 1))} className="p-1 rounded bg-slate-900 border border-slate-700 cursor-pointer"><Minus className="w-3 h-3" /></button>
                    <span className="font-mono font-black text-sm text-amber-300">{enchantCounters}/{enchantmentCost}</span>
                    <button type="button" onClick={() => setEnchantCounters((v) => v + 1)} className="p-1 rounded bg-slate-900 border border-slate-700 cursor-pointer"><Plus className="w-3 h-3" /></button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={rollDungeonEnchantment}
                  className={`w-full py-2 rounded-xl font-black text-xs cursor-pointer ${
                    enchantCounters >= enchantmentCost ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 animate-pulse' : 'bg-purple-800/80 hover:bg-purple-700 text-white'
                  }`}
                >
                  🎲 Activar Encantamiento (1D20)
                </button>
                {activeEnchantments.length > 0 && (
                  <div className="space-y-1 max-h-24 overflow-y-auto">
                    {activeEnchantments.map((en) => (
                      <div key={en.uid} className="p-2 rounded-lg bg-slate-950/80 border border-purple-600/40 text-[11px] flex items-start justify-between gap-2">
                        <div><strong className="text-amber-300">{en.name}:</strong> <span className="text-slate-300">{en.text}</span></div>
                        <button type="button" onClick={() => setActiveEnchantments((prev) => prev.filter((x) => x.uid !== en.uid))} className="text-slate-400 hover:text-rose-400 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {FQ_DARK_SPELLS.map((sp) => {
                const canAfford = mbHand.length >= sp.costAny + sp.costNeg && negCardsInHand >= sp.costNeg;
                return (
                  <div key={sp.id} className={`p-3 rounded-xl border text-xs space-y-1.5 flex flex-col justify-between ${canAfford ? 'bg-slate-900/90 border-purple-500/60' : 'bg-slate-950/70 border-slate-800 opacity-75'}`}>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-amber-200">{sp.name}</strong>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-rose-950 border border-rose-700/60 text-rose-200 font-bold">{sp.costLabel}</span>
                      </div>
                      <div className="text-[10px] text-purple-300 font-semibold">⏱️ {sp.timing}</div>
                      <p className="text-[11px] text-slate-300 leading-snug">{sp.effect}</p>
                    </div>
                    <button type="button" onClick={() => castDarkSpell(sp)} className={`w-full py-1.5 rounded-lg font-black text-[11px] cursor-pointer mt-1 ${canAfford ? 'bg-purple-600 hover:bg-purple-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
                      ⚡ Lanzar {sp.name}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-800 text-xs">
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-amber-200">Retos Completados</div>
                  <div className="text-[10px] text-slate-400">Cada 7 retos = Mejoras Oscuras</div>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setCompletedQuestsCount((v) => Math.max(0, v - 1))} className="px-2 py-1 rounded bg-slate-800 cursor-pointer">-</button>
                  <span className="font-mono font-black text-base text-white">{completedQuestsCount}</span>
                  <button type="button" onClick={() => setCompletedQuestsCount((v) => v + 1)} className="px-2 py-1 rounded bg-slate-800 cursor-pointer">+</button>
                </div>
              </div>
              <div className="md:col-span-2">
                <input
                  type="text"
                  value={darkUpgradesNote}
                  onChange={(e) => setDarkUpgradesNote(e.target.value)}
                  placeholder="Anota tus Mejoras Oscuras activas..."
                  className="w-full h-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100"
                />
              </div>
            </div>
          </div>

          {/* PANTALLA RÁPIDA DEL DM (Pantalla_MB.pdf) */}
          <div className="grimoire-panel rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <h3 className="font-display text-base font-black text-amber-200 flex items-center gap-2">
                <Shield className="w-5 h-5 text-amber-400" /> Pantalla del Malvado Brujo (Consultas Rápidas)
              </h3>
              <div className="flex flex-wrap gap-1.5 text-xs">
                {[
                  { id: 'winds', label: '✨ Vientos Magia / Caos' },
                  { id: 'furniture', label: '🪑 Revisar Mueble (1D6)' },
                  { id: 'chaos', label: '💀 Hechizos del Caos (1D20)' },
                  { id: 'monsters', label: '👹 Bestiario Pantalla' },
                ].map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setScreenTab(st.id)}
                    className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${
                      screenTab === st.id ? 'bg-amber-500 text-slate-950' : 'bg-slate-900 text-slate-300 border border-slate-700'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            {screenTab === 'winds' && (
              <div className="space-y-4 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => setWindsRoll(Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2)} className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-black cursor-pointer flex items-center gap-1.5">
                    <Dices className="w-4 h-4" /> Tirar Vientos Magia (2D6)
                  </button>
                  <button type="button" onClick={() => setChaosWindsRoll(Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2)} className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black cursor-pointer flex items-center gap-1.5">
                    <Dices className="w-4 h-4" /> Tirar Vientos Caos (2D6)
                  </button>
                  {windsRoll !== null && <span className="px-3 py-1.5 rounded-lg bg-sky-950 border border-sky-400 text-sky-200 font-black">Magia: {windsRoll}</span>}
                  {chaosWindsRoll !== null && <span className="px-3 py-1.5 rounded-lg bg-rose-950 border border-rose-400 text-rose-200 font-black">Caos: {chaosWindsRoll}</span>}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border border-slate-800 text-left">
                    <thead className="bg-slate-900 text-amber-300">
                      <tr>
                        <th className="p-2 border-b border-slate-800">2D6</th>
                        <th className="p-2 border-b border-slate-800">Saber Arcano</th>
                        <th className="p-2 border-b border-slate-800">Saber Divino</th>
                        <th className="p-2 border-b border-slate-800">Saber Rúnico</th>
                      </tr>
                    </thead>
                    <tbody>
                      {FQ_WINDS_OF_MAGIC.map((row) => {
                        const hl = windsRoll !== null && windsRoll >= row.min && windsRoll <= row.max;
                        return (
                          <tr key={row.roll} className={hl ? 'bg-sky-900/50 text-white font-bold' : 'border-b border-slate-800/70 text-slate-300'}>
                            <td className="p-2 font-black text-amber-300 whitespace-nowrap">{row.roll}</td>
                            <td className="p-2">{row.arcano}</td>
                            <td className="p-2">{row.divino}</td>
                            <td className="p-2">{row.runico}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {FQ_WINDS_OF_CHAOS.map((c) => {
                    const hl = chaosWindsRoll !== null && String(chaosWindsRoll) === c.roll;
                    return (
                      <div key={c.roll} className={`p-2.5 rounded-xl border ${hl ? 'bg-rose-900/60 border-rose-400 text-white' : 'bg-slate-950/70 border-slate-800 text-slate-300'}`}>
                        <strong className="text-rose-300">[{c.roll}]</strong> {c.text}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {screenTab === 'furniture' && (
              <div className="space-y-3 text-xs">
                {furnitureRollResult && (
                  <div className="p-3.5 rounded-xl bg-amber-950/50 border border-amber-400 text-amber-100 font-bold flex items-center justify-between">
                    <span>{furnitureRollResult}</span>
                    <button onClick={() => setFurnitureRollResult(null)} className="text-xs px-2 py-0.5 rounded bg-slate-900 cursor-pointer">✕</button>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {FQ_FURNITURE_TABLE.map((f) => (
                    <div key={f.id} className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <strong className="text-amber-200">{f.name}</strong>
                          <span className="text-[10px] text-slate-400">{f.height}</span>
                        </div>
                        <p className="text-[11px] text-slate-300 mt-1 leading-snug">{f.rule}</p>
                      </div>
                      {f.rollable && (
                        <button
                          type="button"
                          onClick={() => {
                            const r = Math.floor(Math.random() * 6) + 1;
                            setFurnitureRollResult(`🪑 ${f.name} (1D6 = ${r}): ${f.rollMap(r)}`);
                          }}
                          className="w-full py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[11px] cursor-pointer"
                        >
                          🎲 Tirar 1D6 ({f.name})
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {screenTab === 'chaos' && (
              <div className="space-y-3 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    const r = Math.floor(Math.random() * 20) + 1;
                    const found = rollChaosSpellByD20(r);
                    setTableRollPopup({
                      title: `💀 Hechizo del Caos (1D20 = ${r}): ${found.name}`,
                      badge: `${found.level} · ${found.uses}`,
                      text: found.text,
                    });
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-600 text-white font-black cursor-pointer"
                >
                  🎲 Tirar Hechizo del Caos al Azar (1D20)
                </button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {FQ_CHAOS_SPELLS_D20.map((cs) => (
                    <div key={cs.range} className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-amber-300">
                          [{cs.range}] {cs.name}
                        </strong>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-950 text-rose-200 font-bold">
                          {cs.level}
                        </span>
                      </div>
                      <div className="text-[10px] text-sky-300 font-semibold">📊 {cs.uses}</div>
                      <p className="text-[11px] text-slate-300 leading-snug">{cs.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {screenTab === 'monsters' && (
              <div className="space-y-2.5">
                <div className="p-2.5 rounded-xl bg-amber-950/45 border border-amber-600/50 text-xs text-amber-200">
                  <strong>💫 Regla de Criaturas (FetenQuest 4.1):</strong> Las criaturas con <strong>nombre propio (Jefes)</strong> y las{' '}
                  <strong>criaturas grandes</strong> son <strong>inmunes al aturdimiento</strong>.
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs max-h-96 overflow-y-auto pr-1">
                  {FQ_SCREEN_MONSTERS.map((m) => {
                    const isStunImmune = /gárgola|ogro|troll|minotauro|conde vampiro|liche/i.test(m.name);
                    return (
                      <div key={m.name} className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                        <div className="flex items-center justify-between gap-1.5 flex-wrap">
                          <strong className="text-amber-200">{m.name}</strong>
                          <div className="flex items-center gap-1">
                            {isStunImmune && (
                              <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-amber-950/90 border border-amber-500/60 text-amber-200">
                                💫 Inmune a Aturdir
                              </span>
                            )}
                            <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 text-slate-400">{m.group}</span>
                          </div>
                        </div>
                        <div className="font-mono text-[11px] text-slate-200">
                          MV <strong>{m.mv}</strong> · AT <strong className="text-red-300">{m.at}</strong> · DF{' '}
                          <strong className="text-amber-300">{m.df}</strong> · PC{' '}
                          <strong className="text-emerald-300">{m.pc}</strong> · PM{' '}
                          <strong className="text-sky-300">{m.pm}</strong>
                        </div>
                        <div className="text-[11px] text-slate-400 leading-snug">{m.special}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 6: MAZOS, ALEATORIZACIÓN, PÓCIMAS AL AZAR Y TRAMPAS ==================== */}
      {subTab === 'decks' && (
        <div className="no-print space-y-4">
          {/* Sub-navegación limpia en 4 bloques */}
          <div className="grimoire-panel rounded-2xl p-3.5 flex flex-wrap gap-1.5 text-xs">
            {[
              { id: 'events', label: '🎲 Aleatorización y Eventos' },
              { id: 'potions', label: '🧪 Pócimas al Azar (20)' },
              { id: 'traps', label: '⚠️ Sistema de Trampas' },
              { id: 'compare', label: '⚖️ Oficial vs FetenQuest' },
            ].map((dt) => (
              <button
                key={dt.id}
                type="button"
                onClick={() => setDecksSubTab(dt.id)}
                className={`px-3.5 py-2 rounded-xl font-black cursor-pointer transition ${
                  decksSubTab === dt.id
                    ? 'bg-amber-500 text-slate-950 shadow'
                    : 'bg-slate-900 text-slate-300 border border-slate-700 hover:border-amber-500/50'
                }`}
              >
                {dt.label}
              </button>
            ))}
          </div>

          {/* 6A. ALEATORIZACIÓN, MAZO DE TESOROS Y MAZO DE EVENTOS / GUARIDAS */}
          {decksSubTab === 'events' && (
            <div className="space-y-4">
              {/* Simulador Interactivo de ambos mazos */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="grimoire-panel rounded-2xl p-5 border-emerald-500/50 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-black text-emerald-300 flex items-center gap-2">
                      <Layers className="w-5 h-5" /> 1. Mazo de Tesoros FetenQuest
                    </h3>
                    <span className="text-xs font-bold text-slate-300">
                      Quedan {fqTreasureDeck.length} · Desc. {fqDiscardedCount}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Incluye <strong>Positivas</strong> (oro 25–125 MO, pócimas, pergaminos — se descartan),{' '}
                    <strong>Negativas 💀</strong> (trampas y monstruos errantes — vuelven al mazo) y{' '}
                    <strong>5 cartas ❓ Evento</strong> que disparan automáticamente el Mazo de Eventos.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => drawFQTreasure(false)}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs cursor-pointer shadow"
                    >
                      💎 Robar Carta de Tesoro
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFqTreasureDeck(shuffle(FQ_TREASURE_DECK));
                        setFqDiscardedCount(0);
                        showToast?.('🔄 Mazo de Tesoros FetenQuest barajado.');
                      }}
                      className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Barajar
                    </button>
                  </div>
                </div>

                <div className="grimoire-panel rounded-2xl p-5 border-purple-500/50 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-black text-purple-300 flex items-center gap-2">
                      <Sparkles className="w-5 h-5" /> 2. Mazo de Eventos y Guaridas
                    </h3>
                    <span className="text-xs font-bold text-slate-300">Quedan {fqEventsDeck.length}</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px]">
                    <span className={lairUsedThisQuest ? 'text-amber-300 font-bold' : 'text-emerald-300 font-bold'}>
                      {lairUsedThisQuest
                        ? '👹 Guarida del reto: YA SALIÓ (las demás Guaridas se saltan solas)'
                        : '👹 Guarida del reto: Disponible (máx. 1 por reto)'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setLairUsedThisQuest((v) => !v)}
                      className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[10px] cursor-pointer"
                    >
                      {lairUsedThisQuest ? 'Reiniciar Guarida' : 'Marcar usada'}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => drawFQEvent(false)}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs cursor-pointer shadow"
                    >
                      ❓ Robar Evento / Guarida
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFqEventsDeck(shuffle(FQ_EVENTS_DECK));
                        setLairUsedThisQuest(false);
                        showToast?.('🔄 Mazo de Eventos barajado y Guarida reiniciada para nuevo reto.');
                      }}
                      className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Nuevo Reto
                    </button>
                  </div>
                </div>
              </div>

              {/* EXPLICACIÓN ULTRA-CLARA: ALEATORIZACIÓN, EVENTOS Y EVENTOS (GUARIDA) */}
              <div className="grimoire-panel rounded-2xl p-5 border-amber-500/50 space-y-4">
                <div className="border-b border-slate-800 pb-2.5">
                  <h3 className="font-display text-base font-black text-amber-200 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-amber-400" /> Cómo Funciona: Aleatorización, Eventos y Eventos (Guarida) (Págs. 99–106)
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Explicado en 3 pasos simples para que nunca te confundas en mesa.
                  </p>
                </div>

                {/* Paso 1: Los 3 tipos de cartas */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-700/50 space-y-1">
                    <div className="font-black text-emerald-300">🟢 1. Cartas Positivas</div>
                    <p className="text-slate-200 leading-relaxed">
                      Oro, pócimas, equipo o eventos favorables. <strong>Se descartan</strong> al jugarlas hasta terminar la misión.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-700/50 space-y-1">
                    <div className="font-black text-rose-300">🔴 2. Cartas Negativas 💀</div>
                    <p className="text-slate-200 leading-relaxed">
                      Trampas, Monstruos Errantes, venenos o Vientos del Caos. <strong>Vuelven al mazo</strong> (se barajan) y son la “gasolina” del Malvado Brujo Supremo.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-sky-950/30 border border-sky-700/50 space-y-1">
                    <div className="font-black text-sky-300">❓ 3. Cartas Neutrales / Aleatorización</div>
                    <p className="text-slate-200 leading-relaxed">
                      Cartas “Nada” o cartas con interrogación <strong>❓ Evento</strong>. Se descartan al jugarse y sirven para meter variedad sin romper el equilibrio de oro ni trampas.
                    </p>
                  </div>
                </div>

                {/* Paso 2: ¿Qué es la Aleatorización? */}
                <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-500/40 text-xs space-y-2">
                  <div className="font-display text-sm font-black text-indigo-200">
                    🎲 ¿Qué es la ALEATORIZACIÓN y por qué usar 2 mazos separados? (Pág. 104)
                  </div>
                  <p className="text-slate-200 leading-relaxed">
                    Si metieras todas las cartas de Evento directo en el Mazo de Tesoros, el mazo pasaría de 40 cartas y se volvería impredecible o pobre en oro. La solución de FetenQuest es la <strong>Aleatorización</strong>:
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    <div className="p-2.5 rounded-lg bg-slate-950/75 border border-slate-800">
                      <strong className="text-amber-300">1) Armas tu Mazo de Tesoros (30–36 cartas, máx. 40):</strong> sustituyes 4 o 5 cartas neutrales (“Nada”) por cartas comodín <strong>❓ Evento</strong>. Así NO alteras el total de oro ni el porcentaje de trampas.
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-950/75 border border-slate-800">
                      <strong className="text-purple-300">2) Armas aparte el Mazo de Eventos:</strong> metes ahí todas tus cartas de <em>Evento (Suceso)</em> y <em>Evento (Guarida)</em> barajadas (puedes quitar las que no te gusten). Cuando alguien roba una <strong>❓</strong> en Tesoros, roba 1 carta de este mazo aparte.
                    </div>
                  </div>
                </div>

                {/* Paso 3: Diferencia EXACTA entre Evento (Suceso) y Evento (Guarida) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
                  <div className="p-4 rounded-xl bg-slate-950/85 border border-sky-700/50 space-y-2">
                    <div className="font-display text-sm font-black text-sky-300">
                      ✨ Evento (Suceso) — Escena Rápida
                    </div>
                    <p className="text-slate-200 leading-relaxed">
                      Plantea una situación narrativa corta en la sala actual con una decisión, tirada de dados o encuentro (ej. <em>Altar de Sigmar</em>, <em>Mercader Perdido</em>, <em>Fuente Arcana</em>, <em>Alijo de Contrabandistas</em>).
                    </p>
                    <ul className="space-y-1 text-slate-300">
                      <li>• Se resuelve en el mismo turno del buscador.</li>
                      <li>• Puede salir cualquier cantidad de Sucesos durante una misión.</li>
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-950/85 border border-purple-600/60 space-y-2">
                    <div className="font-display text-sm font-black text-purple-300">
                      👹 Evento (Guarida) — Mini-Jefe Opcional (5 Reglas de Oro)
                    </div>
                    <ul className="space-y-1.5 text-slate-200 leading-snug">
                      <li><strong>1. Máximo 1 Guarida por reto:</strong> si ya salió una Guarida y vuelve a salir otra, <strong>se descarta y se roba la siguiente</strong> del Mazo de Eventos.</li>
                      <li><strong>2. Puerta Secreta hacia Sala Vacía:</strong> el DM coloca una <strong>puerta secreta cerrada y accesible</strong> que conecte con una sala del tablero que NO tenga contenido del Libro de Retos (así tiene sentido lógico que nadie la viera antes).</li>
                      <li><strong>3. Es 100% Opcional:</strong> los héroes deciden si abrir esa puerta secreta para retar al jefe o ignorarla y seguir la misión normal.</li>
                      <li><strong>4. Jefe Legendario con Nombre Propio:</strong> dentro aguarda un monstruo poderoso + esbirros que escalan según la dificultad del grupo.</li>
                      <li><strong>5. Recompensa Especial / Artefacto:</strong> al limpiar la Guarida obtienen su gran botín (oro alto, pócimas infrecuentes, pergaminos) o el DM puede entregar un <strong>Artefacto temático</strong> sustituyendo uno de los cofres (ej. <em>Filo de Disformidad de Arek</em> o <em>Sangre de Troll de Rockgut</em>).</li>
                    </ul>
                  </div>
                </div>

                {/* Paso 4: Los 4 Mazos Equilibrados Oficiales */}
                <div className="space-y-2">
                  <div className="text-xs font-black uppercase text-amber-300">
                    📚 Los 4 Mazos Equilibrados Oficiales del Manual (Págs. 101–103)
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                    {FQ_BALANCED_DECK_PRESETS.map((pr) => (
                      <div
                        key={pr.id}
                        className={`p-3 rounded-xl border space-y-1 ${
                          pr.recommended
                            ? 'bg-emerald-950/35 border-emerald-500/60'
                            : 'bg-slate-950/80 border-slate-800'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <strong className={pr.recommended ? 'text-emerald-300' : 'text-amber-200'}>
                            {pr.name}
                          </strong>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 text-sky-300 font-bold">
                            {pr.cards}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-snug">{pr.breakdown}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 6B. SISTEMA DE PÓCIMAS AL AZAR (Pág. 134 — 12 Comunes + 8 Infrecuentes) */}
          {decksSubTab === 'potions' && (
            <div className="space-y-4">
              <div className="grimoire-panel rounded-2xl p-5 border-emerald-500/50 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-black text-emerald-300">
                      🧪 Sistema de Pócimas al Azar (Pág. 134 — FetenQuest 4.1)
                    </h3>
                    <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                      Cuando una carta de tesoro, evento o Banco del Alquimista otorgue una pócima al azar, usa estos botones. <strong>Beber una pócima es Acción Gratuita</strong> y se consume tras usarla. En La Ciudad solo se pueden comprar hasta <strong>3 Pócimas Comunes</strong> por reto; las <strong>8 Infrecuentes</strong> NO se venden en tienda (solo se hallan en mazmorra, aunque sí pueden venderse a mitad de precio).
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => rollRandomPotion('common')}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs cursor-pointer shadow"
                  >
                    🎲 Pócima Común (1D12)
                  </button>
                  <button
                    type="button"
                    onClick={() => rollRandomPotion('uncommon')}
                    className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs cursor-pointer shadow"
                  >
                    ✨ Pócima Infrecuente (1D8)
                  </button>
                  <button
                    type="button"
                    onClick={() => rollRandomPotion('all')}
                    className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs cursor-pointer shadow"
                  >
                    🎰 Cualquier Pócima (1D20: 1–12 Común · 13–20 Infrec.)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                {/* 12 Comunes */}
                <div className="grimoire-panel rounded-2xl p-4 border-emerald-800/50 space-y-2.5">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <strong className="font-display text-sm text-emerald-300">🧪 Pócimas Comunes (1D12 · 1–12 en 1D20)</strong>
                    <span className="text-[10px] text-slate-400">Se compran en Alquimista</span>
                  </div>
                  <div className="space-y-2">
                    {FQ_POTIONS_TABLE.filter((p) => p.tier === 'Común').map((p) => (
                      <div key={p.d20} className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <strong className="text-emerald-200">
                            [{p.d20}] {p.name}
                          </strong>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-amber-950 text-amber-300 font-bold">
                            {p.price} MO
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-snug">{p.effect}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 8 Infrecuentes */}
                <div className="grimoire-panel rounded-2xl p-4 border-purple-700/50 space-y-2.5">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <strong className="font-display text-sm text-purple-300">✨ Pócimas Infrecuentes (1D8 · 13–20 en 1D20)</strong>
                    <span className="text-[10px] text-rose-300 font-bold">Solo hallazgo (NO en tienda)</span>
                  </div>
                  <div className="space-y-2">
                    {FQ_POTIONS_TABLE.filter((p) => p.tier === 'Infrecuente').map((p, idx) => (
                      <div key={p.d20} className="p-2.5 rounded-xl bg-slate-950/80 border border-purple-900/50 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <strong className="text-purple-200">
                            [1D8: {idx + 1} · 1D20: {p.d20}] {p.name}
                          </strong>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-amber-950 text-amber-300 font-bold">
                            Valor {p.price} MO (Venta {Math.floor(p.price / 2)})
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-snug">{p.effect}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 6C. SISTEMA COMPLETO DE TRAMPAS (Págs. 49–51 y 107–109) */}
          {decksSubTab === 'traps' && (
            <div className="space-y-4">
              <div className="grimoire-panel rounded-2xl p-5 border-rose-500/50 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-black text-rose-300">
                      ⚠️ Sistema Completo de Trampas (FetenQuest 4.1 — Págs. 49–51 y 107–109)
                    </h3>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Todas las reglas de cómo buscar, desactivar, saltar y resolver cada trampa del tablero y del mazo de tesoros, más tiradores al azar para el DM.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => rollRandomTrap('board')}
                      className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs cursor-pointer shadow"
                    >
                      🎲 Trampa Tablero (1D5)
                    </button>
                    <button
                      type="button"
                      onClick={() => rollRandomTrap('treasure')}
                      className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs cursor-pointer shadow"
                    >
                      💀 Trampa Tesoro (1D6)
                    </button>
                  </div>
                </div>

                {/* Las 4 reglas clave */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {FQ_TRAPS_RULES.map((r) => (
                    <div key={r.id} className="p-3.5 rounded-xl bg-slate-950/85 border border-slate-800 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <strong className="text-amber-200">
                          {r.icon} {r.title}
                        </strong>
                        <span className="px-2 py-0.5 rounded-full bg-rose-950/80 border border-rose-600/50 text-rose-200 text-[10px] font-bold">
                          {r.badge}
                        </span>
                      </div>
                      <p className="text-slate-200 leading-relaxed">{r.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Las 5 Trampas Oficiales de Tablero */}
              <div className="grimoire-panel rounded-2xl p-5 space-y-3">
                <h4 className="font-display text-sm font-black text-amber-200 uppercase tracking-wider">
                  🗺️ Los 5 Tipos Oficiales de Trampas de Tablero (Págs. 107–109)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {FQ_BOARD_TRAPS.map((bt) => (
                    <div key={bt.id} className="p-3.5 rounded-xl bg-slate-950/85 border border-rose-800/40 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-slate-800 pb-1.5">
                        <strong className="text-sm text-rose-200">
                          {bt.icon} {bt.name}
                        </strong>
                        <span className="px-2 py-0.5 rounded bg-slate-900 text-amber-300 text-[10px] font-bold">
                          {bt.persistence}
                        </span>
                      </div>
                      <div className="text-[11px] font-bold text-rose-300">💥 Daño: {bt.damage}</div>
                      <p className="text-slate-200 leading-relaxed">{bt.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Las 6 Trampas de Cartas de Tesoro */}
              <div className="grimoire-panel rounded-2xl p-5 space-y-3">
                <h4 className="font-display text-sm font-black text-rose-300 uppercase tracking-wider">
                  🃏 Las 6 Trampas del Mazo de Tesoros FetenQuest (Cartas Negativas 💀)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                  {FQ_TREASURE_TRAPS.map((tt) => (
                    <div key={tt.id} className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                      <strong className="text-amber-200">
                        {tt.icon} {tt.name}
                      </strong>
                      <p className="text-[11px] text-slate-300 leading-snug">{tt.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 6D. GUÍA CLARA: TESOROS OFICIALES vs FETENQUEST */}
          {decksSubTab === 'compare' && (
            <div className="grimoire-panel rounded-2xl p-5 border-amber-500/45 space-y-4">
              <div className="border-b border-slate-800 pb-2.5">
                <h3 className="font-display text-base font-black text-amber-200 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-amber-400" /> Guía de Mazos: Tesoros Oficiales vs FetenQuest (Cuándo y Cómo usar cada uno)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Reglas claras para saber exactamente qué mazo elegir, en qué momento robar y qué NO mezclar para mantener el juego equilibrado.
                </p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
                {FQ_DECKS_GUIDE.map((g) => (
                  <div key={g.id} className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5">
                    <div className="font-display font-black text-sm text-amber-200">
                      {g.icon} {g.title}
                    </div>
                    <div className="text-[11px] text-sky-300 font-semibold">
                      ⏱️ Cuándo: {g.when}
                    </div>
                    <p className="text-slate-200 leading-relaxed whitespace-pre-line">{g.how}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== MODAL GRANDE PARA CARTAS Y TIRADAS ==================== */}
      {(deckModal || tableRollPopup) && (
        <div
          className="no-print fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          onClick={() => {
            setDeckModal(null);
            setTableRollPopup(null);
          }}
        >
          <div
            className="w-full max-w-xl rounded-3xl bg-gradient-to-b from-purple-950/95 via-slate-950 to-slate-950 border-2 border-amber-400/80 p-6 sm:p-8 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
              <div className="space-y-1">
                {deckModal?.header && (
                  <div className="text-xs font-black uppercase tracking-widest text-amber-300">
                    {deckModal.icon} {deckModal.header}
                  </div>
                )}
                <h3 className="font-display text-2xl font-black text-white">
                  {deckModal ? deckModal.title : tableRollPopup.title}
                </h3>
                <div className="text-xs font-bold text-purple-200">
                  {deckModal ? deckModal.badge : tableRollPopup.badge}
                </div>
              </div>
              <button
                onClick={() => {
                  setDeckModal(null);
                  setTableRollPopup(null);
                }}
                className="p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 rounded-2xl bg-black/40 border border-white/10">
              <p className="text-base sm:text-lg text-slate-100 leading-relaxed">
                {deckModal ? deckModal.text : tableRollPopup.text}
              </p>
            </div>
            <div className="flex justify-end gap-2">
              {deckModal && (
                <button
                  type="button"
                  onClick={() => (deckModal.kind === 'event' || deckModal.kind === 'lair' ? drawFQEvent(false) : drawFQTreasure(false))}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs cursor-pointer"
                >
                  🎲 Sacar Otra Carta
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setDeckModal(null);
                  setTableRollPopup(null);
                }}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-black text-sm cursor-pointer"
              >
                ✓ Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
