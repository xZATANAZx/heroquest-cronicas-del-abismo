import React, { useState } from 'react';
import {
  Building2,
  Beer,
  Hammer,
  FlaskConical,
  ScrollText,
  Sparkles,
  Dices,
  Shield,
} from 'lucide-react';
import { FQ_BATTLE_SCARS, FQ_POTIONS_TABLE } from '../data/fetenquestData';
import {
  FQ_ARMORY_CATALOG,
  FQ_CITY_EVENTS,
  FQ_SCROLLS_DETAILED,
  FQ_SPELL_SCHOOLS,
} from '../data/fetenquestExtendedData';
import { CRAFTING_RECIPES, MATERIALS_CATALOG, getMaterialById } from '../data/craftingSystem';
import { MERCENARIES } from '../data/decks';
import {
  D20_TABLETOP_RULES,
  PORTABILITY_AND_EQUIP_RULES,
  getArmoryDndMeta,
  getPotionDndEffect,
} from '../data/tabletopHeroesD20';

const FQ_DISTRICTS = [
  { id: 'posada', icon: '🍺', name: 'Posada y Eventos', desc: 'Descanso, Eventos FetenQuest (30), Guardia y Mercenarios' },
  { id: 'herreria', icon: '⚒️', name: 'Herrería y Crafteo', desc: 'Armería FetenQuest (D4–D12 / CA) y Forja D20' },
  { id: 'alquimista', icon: '🧪', name: 'Alquimista y Botica', desc: '20 Pociones (HP D&D) y Alambique D20 + MEN' },
  { id: 'libreria', icon: '📜', name: 'Librería y Pergaminos', desc: '20 Pergaminos Mágicos Oficiales y Escuelas' },
  { id: 'templo', icon: '⛪', name: 'Templo y Cicatrices', desc: 'Resurrección y Tabla Oficial de Cicatrices de Batalla' },
];

export default function CityHubPanel({ showToast }) {
  const [activeDistrict, setActiveDistrict] = useState('posada');
  const [cityEventRolled, setCityEventRolled] = useState(null);
  const [armorySearch, setArmorySearch] = useState('');

  const rollOfficialCityEvent = () => {
    const pool = FQ_CITY_EVENTS || [];
    if (pool.length === 0) return;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    setCityEventRolled(picked);
    showToast?.(`🎲 Evento de Ciudad: ${picked.title || picked.name || 'Encuentro en la Ciudad'}`);
  };

  const filteredArmory = (FQ_ARMORY_CATALOG || []).filter((it) => {
    const q = armorySearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (it.name || '').toLowerCase().includes(q) ||
      (it.material || '').toLowerCase().includes(q) ||
      (it.notes || it.effect || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      {/* Cabecera Oficial Ciudad FetenQuest (SIN Fama) */}
      <div className="grimoire-panel rounded-2xl p-5 space-y-3 border-amber-700/50">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-black text-amber-300 flex items-center gap-2">
              <Building2 className="w-6 h-6 text-amber-400" /> Ciudad de FetenQuest 4.1 (Entre Retos)
            </h2>
            <p className="text-xs text-stone-300 mt-0.5">
              Toda la Ciudad oficial adaptada a Mesa Física (Papel y Lápiz + D&D D4–D20): Posada, Eventos, Herrería, Crafteo, Botica, 20 Pergaminos, Mercenarios y Templo.
            </p>
          </div>
          <button
            type="button"
            onClick={rollOfficialCityEvent}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer shadow"
          >
            <Dices className="w-4 h-4" /> Tirar Evento de Ciudad ({(FQ_CITY_EVENTS || []).length})
          </button>
        </div>

        {/* Navegación de los 5 Distritos Oficiales */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2 border-t border-stone-800">
          {FQ_DISTRICTS.map((d) => {
            const active = activeDistrict === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setActiveDistrict(d.id)}
                className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                  active
                    ? 'bg-amber-950/45 border-amber-400 shadow-lg'
                    : 'bg-stone-950/70 border-stone-800 hover:border-stone-600'
                }`}
              >
                <div className="text-lg">{d.icon}</div>
                <div className="font-bold text-xs text-stone-100 mt-1">{d.name}</div>
                <div className="text-[10px] text-stone-400 leading-tight mt-0.5">{d.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Resultado de Evento de Ciudad */}
      {cityEventRolled && (
        <div className="grimoire-panel rounded-2xl p-4 border-2 border-amber-400 bg-amber-950/30 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-amber-300">
              🏙️ Evento Oficial de Ciudad: {cityEventRolled.title || cityEventRolled.name || `Evento #${cityEventRolled.roll || ''}`}
            </span>
            <button
              type="button"
              onClick={() => setCityEventRolled(null)}
              className="px-2 py-0.5 rounded bg-stone-800 text-stone-300 text-xs font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>
          <p className="text-xs text-stone-100 leading-relaxed">
            {cityEventRolled.text || cityEventRolled.desc || cityEventRolled.effect}
          </p>
        </div>
      )}

      {/* ==================== 1. POSADA, GUARDIA Y MERCENARIOS ==================== */}
      {activeDistrict === 'posada' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="grimoire-panel rounded-2xl p-5 space-y-3 border-amber-700/40">
            <h3 className="font-display text-lg font-bold text-amber-300 flex items-center gap-2">
              <Beer className="w-5 h-5" /> Posada y Reglas Oficiales de Entrada (FetenQuest)
            </h3>
            <div className="space-y-2 text-xs text-stone-200">
              <div className="p-3 rounded-xl bg-stone-950/80 border border-stone-800">
                <strong className="text-emerald-300">🛏️ Descanso en Posada (20 MO por héroe):</strong> Recupera TODOS tus HP y PM máximos y recarga todos los usos de habilidades y hechizos para el siguiente reto.
              </div>
              <div className="p-3 rounded-xl bg-rose-950/35 border border-rose-800/60">
                <strong className="text-rose-300">🩸 Vampiro (Sed de Sangre):</strong> No recupera HP durmiendo. Caza sangre humana antes de visitar locales (tira 1D6 por víctima: con 2–6 cura +1D6 HP; con 1 la guardia lo descubre y huye de la ciudad). Fuera de ciudad caza bestias (4–6 cura +1D4 HP).
              </div>
              <div className="p-3 rounded-xl bg-purple-950/35 border border-purple-800/60">
                <strong className="text-purple-300">⚔️ Caos / No-Muertos (Guardia de la Ciudad):</strong> Al entrar, tira D20 VOL o Sigilo CD 13 (o 1D6: 4+ pasa). Si falla, la guardia lo expulsa de la ciudad esta visita (el Guerrero de la Tumba puede descansar gratis en el Cementerio).
              </div>
              <div className="p-3 rounded-xl bg-amber-950/35 border border-amber-800/60">
                <strong className="text-amber-300">🪓 Matador (Juramento):</strong> Debe gastar 20 MO extra en alcohol y tatuajes al entrar en la Ciudad.
              </div>
            </div>
          </div>

          <div className="grimoire-panel rounded-2xl p-5 space-y-3 border-sky-700/40">
            <h3 className="font-display text-lg font-bold text-sky-300 flex items-center gap-2">
              <Shield className="w-5 h-5" /> Mercenarios Disponibles (Contratación para 1 Reto)
            </h3>
            <p className="text-xs text-stone-400">
              Útiles si el grupo es pequeño (1–2 jugadores). El héroe paga su coste en oro y lo anota en su hoja para el siguiente reto.
            </p>
            <div className="space-y-2">
              {(MERCENARIES || []).map((m) => (
                <div key={m.id || m.name} className="p-3 rounded-xl bg-stone-950/80 border border-stone-800 text-xs flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-stone-100">{m.name}</div>
                    <div className="text-[11px] text-stone-400 mt-0.5">{m.stats || m.desc || m.special}</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-amber-900/50 border border-amber-600/50 text-amber-200 font-black whitespace-nowrap">
                    {m.cost || m.price || 75} MO
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== 2. HERRERÍA, ARMERÍA D&D Y CRAFTEO ==================== */}
      {activeDistrict === 'herreria' && (
        <div className="space-y-5">
          {/* Crafteo de Armas, Armaduras y Accesorios */}
          <div className="grimoire-panel rounded-2xl p-5 space-y-3 border-amber-700/50">
            <div className="border-b border-stone-800 pb-2">
              <h3 className="font-display text-lg font-bold text-amber-300 flex items-center gap-2">
                <Hammer className="w-5 h-5" /> Forja y Crafteo D20 (Armas, Armaduras y Accesorios)
              </h3>
              <p className="text-xs text-stone-300 mt-0.5">{D20_TABLETOP_RULES.craftingRule}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-80 overflow-y-auto pr-1">
              {CRAFTING_RECIPES.filter((r) => r.branch === 'forja' || r.branch === 'equipo' || r.onlyInCity).map((r) => (
                <div key={r.id} className="p-3 rounded-xl bg-stone-950/85 border border-stone-800 space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-amber-200">{r.name}</strong>
                    <span className="text-[10px] font-bold text-emerald-300 shrink-0">{r.costGold || 0} MO</span>
                  </div>
                  <p className="text-[11px] text-stone-300 leading-snug">{r.effect}</p>
                  <div className="text-[10px] text-stone-400">
                    <strong>Materiales:</strong>{' '}
                    {Object.entries(r.ingredients || {})
                      .map(([mId, q]) => `${getMaterialById(mId).name} ×${q}`)
                      .join(' · ')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Armería Completa FetenQuest 4.1 (64 piezas) con Dados D4–D12 y CA */}
          <div className="grimoire-panel rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-amber-300">
                ⚔️ Armería Oficial FetenQuest ({filteredArmory.length} objetos · D4–D12 y CA)
              </h3>
              <input
                type="text"
                value={armorySearch}
                onChange={(e) => setArmorySearch(e.target.value)}
                placeholder="Buscar arma, armadura, anillo..."
                className="px-3 py-1.5 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-100 placeholder-stone-500 w-60 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[460px] overflow-y-auto pr-1">
              {filteredArmory.map((it, idx) => {
                const dnd = getArmoryDndMeta(it);
                return (
                  <div key={idx} className="p-2.5 rounded-xl bg-stone-900/80 border border-stone-800 flex items-start justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <strong className="text-stone-100">{it.name}</strong>
                        <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700/60">
                          {dnd.tag}
                        </span>
                      </div>
                      <div className="text-[10px] text-amber-300/90 mt-0.5">
                        {dnd.dndRule} {it.hands ? `· ${it.hands}` : ''}
                      </div>
                      <div className="text-[11px] text-stone-400 leading-snug mt-0.5">
                        {it.notes || it.effect || it.special || ''}
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-amber-600/20 border border-amber-500/60 text-amber-200 font-bold whitespace-nowrap shrink-0">
                      {it.price || it.gold || '—'} MO
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-stone-800 space-y-1 text-[11px] text-stone-300">
              <strong className="text-amber-300">🎒 Reglas de Limitaciones de Equipo y Portabilidad:</strong>
              {PORTABILITY_AND_EQUIP_RULES.map((r, i) => (
                <div key={i}>• {r}</div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== 3. ALQUIMISTA Y BOTICA (20 POCIONES) ==================== */}
      {activeDistrict === 'alquimista' && (
        <div className="space-y-5">
          <div className="grimoire-panel rounded-2xl p-5 space-y-3 border-emerald-700/50">
            <div className="border-b border-stone-800 pb-2">
              <h3 className="font-display text-lg font-bold text-emerald-300 flex items-center gap-2">
                <FlaskConical className="w-5 h-5" /> Alambique · Creación de Pociones (1D20 + MEN)
              </h3>
              <p className="text-xs text-stone-300 mt-0.5">
                Tira <strong>1D20 + MEN</strong> (Mago, Brujo y Druida tiran con Ventaja · CD 12 Común · CD 15 Raro · 20 Natural = obtienes 2 pociones).
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto pr-1">
              {CRAFTING_RECIPES.filter((r) => r.branch === 'alquimia' || r.branch === 'arcano').map((r) => (
                <div key={r.id} className="p-3 rounded-xl bg-stone-950/85 border border-emerald-900/50 space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-emerald-200">{r.name}</strong>
                    <span className="text-[10px] font-bold text-amber-300">{r.costGold || 0} MO</span>
                  </div>
                  <p className="text-[11px] text-stone-300 leading-snug">{r.effect}</p>
                  <div className="text-[10px] text-stone-400">
                    <strong>Materiales:</strong>{' '}
                    {Object.entries(r.ingredients || {})
                      .map(([mId, q]) => `${getMaterialById(mId).name} ×${q}`)
                      .join(' · ')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grimoire-panel rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-lg font-bold text-emerald-300">
              🧪 Botica Oficial de FetenQuest (20 Pociones adaptadas a HP D&D)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[460px] overflow-y-auto pr-1">
              {(FQ_POTIONS_TABLE || []).map((pot, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-stone-950/80 border border-stone-800 space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-emerald-200">{idx + 1}. {pot.name}</strong>
                    <span className="text-[10px] font-bold text-amber-300 shrink-0">{pot.price || 150} MO</span>
                  </div>
                  <p className="text-[11px] text-stone-300 leading-snug">{getPotionDndEffect(pot)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== 4. LIBRERÍA Y 20 PERGAMINOS MÁGICOS ==================== */}
      {activeDistrict === 'libreria' && (
        <div className="grimoire-panel rounded-2xl p-5 space-y-4 border-purple-700/50">
          <div className="border-b border-stone-800 pb-2">
            <h3 className="font-display text-lg font-bold text-purple-300 flex items-center gap-2">
              <ScrollText className="w-5 h-5" /> Librería Arcana · 20 Pergaminos Mágicos Oficiales (FetenQuest 4.1)
            </h3>
            <p className="text-xs text-stone-300 mt-0.5">
              <strong>Pergaminos:</strong> son de 1 solo uso (al lanzarlos se consumen y se descartan). <strong>Hechizos / Runas / Habilidades:</strong> se recuperan entre misiones; en plena misión solo con Pócima de Recuerdo o Pócima de Sabiduría Ancestral (máx. 1/misión).
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[540px] overflow-y-auto pr-1">
            {(FQ_SCROLLS_DETAILED || []).map((sc, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-stone-950/85 border border-purple-900/50 space-y-1 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-purple-200">[D20: {sc.roll || idx + 1}] {sc.name}</strong>
                  <span className="text-[10px] font-bold text-amber-300 shrink-0">{sc.price || 150} MO</span>
                </div>
                <p className="text-[11px] text-stone-300 leading-snug">{sc.effect || sc.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== 5. TEMPLO Y CICATRICES DE BATALLA ==================== */}
      {activeDistrict === 'templo' && (
        <div className="grimoire-panel rounded-2xl p-5 space-y-4 border-sky-700/50">
          <div className="border-b border-stone-800 pb-2">
            <h3 className="font-display text-lg font-bold text-sky-300 flex items-center gap-2">
              <Sparkles className="w-5 h-5" /> Templo de Sigmar · Resurrección y Cicatrices de Batalla
            </h3>
            <p className="text-xs text-stone-300 mt-0.5">
              Resucitar a un héroe caído (o curar maldiciones/enfermedades graves) cuesta <strong>200 MO</strong>. Si un héroe cayó en combate y sobrevivió, tira en la tabla oficial de Cicatrices de Batalla:
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(FQ_BATTLE_SCARS || []).map((sc, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-stone-950/85 border border-sky-900/50 text-xs space-y-1">
                <div className="font-bold text-amber-300">
                  [{sc.roll || idx + 1}] {sc.name}
                </div>
                <p className="text-[11px] text-stone-300 leading-snug">{sc.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
