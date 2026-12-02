import React, { useState } from 'react';
import {
  Building2,
  Hammer,
  FlaskConical,
  Sparkles,
  Shield,
  Coins,
  Award,
  ScrollText,
  Users,
  Landmark,
  Flame,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Play,
  Briefcase,
  Heart,
} from 'lucide-react';
import {
  CITY_MODES,
  CITY_DISTRICTS,
  TAVERN_FEASTS,
  TEMPLE_SERVICES,
  REPUTATION_FAVORS,
  PROFESSIONS,
  UNIQUE_FOLLOWERS,
  FAMILIARS,
  rollTownEvent,
} from '../data/citySystem';
import {
  MATERIAL_BRANCHES,
  MATERIALS_CATALOG,
  CRAFTING_RECIPES,
  ARTIFACT_LEVEL_BONUSES,
  getMaterialById,
  resolveExperimentalMix,
  rollTonicSideEffect,
} from '../data/craftingSystem';
import { FQ_BATTLE_SCARS } from '../data/fetenquestData';
import { FQ_WEAPON_PROPERTIES_GLOSSARY } from '../data/fetenquestExtendedData';
import { MERCENARIES } from '../data/decks';
import {
  EQUIPMENT_CATALOG,
  SPELL_UPGRADE_TIERS,
  getHeroUnlockedSpells,
  getUpgradedSpellView,
} from '../data/characterSystem';
import { OFFICIAL_ALCHEMY_DECK } from '../data/officialCards';
import { generateContractBoard } from '../data/proceduralEngine';
import { checkItemLevelRequirement } from '../data/levelGating';

export default function CityHubPanel({
  heroes = [],
  onUpdateHeroes,
  fame = 1,
  setFame,
  reputation = 1,
  setReputation,
  cityMode = 'relaxed',
  setCityMode,
  partyLevel = 1,
  partySize = 4,
  nemeses = [],
  onLaunchProceduralQuest,
  showToast,
}) {
  const [activeDistrict, setActiveDistrict] = useState('taberna');
  const [selectedHeroId, setSelectedHeroId] = useState(heroes[0]?.id || '');
  const [townEvent, setTownEvent] = useState(null);
  const [townEventLog, setTownEventLog] = useState('');
  const [contracts, setContracts] = useState(() =>
    generateContractBoard(partyLevel, partySize, nemeses)
  );
  const [contractVotes, setContractVotes] = useState({});

  // Publicar contratos SIN SPOILERS al servidor para que los jugadores voten desde su celular
  React.useEffect(() => {
    if (!contracts || contracts.length === 0) return;
    const publicContracts = contracts.map((q) => ({
      id: q.id,
      title: q.title,
      biomeName: q.biome?.name || 'Mazmorra',
      biomeIcon: q.biome?.icon || '🗺️',
      plotName: q.plot?.name || 'Encargo',
      plotIcon: q.plot?.icon || '⚔️',
      summary: q.readAloudIntro || q.plot?.objective || '',
      recLevel: q.partyLevel || partyLevel,
      gold: q.rewards?.gold || 100,
      xp: q.rewards?.xp || 200,
    }));
    fetch('/api/contracts/publish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contracts: publicContracts }),
    }).catch(() => {});
  }, [contracts]);

  // Escuchar votos en tiempo real desde los celulares
  React.useEffect(() => {
    const fetchVotes = async () => {
      try {
        const res = await fetch('/api/contracts', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          setContractVotes(data.votes || {});
        }
      } catch {
        // ignore
      }
    };
    fetchVotes();
    const timer = setInterval(fetchVotes, 2500);
    return () => clearInterval(timer);
  }, []);

  // Estado de Crafteo y Experimentación
  const [craftBranch, setCraftBranch] = useState('alquimia');
  const [expSelectedMats, setExpSelectedMats] = useState([]);
  const [expArcanaRoll, setExpArcanaRoll] = useState(14);
  const [expResult, setExpResult] = useState(null);
  const [tonicRollResult, setTonicRollResult] = useState(null);

  // Banco
  const [bankAmount, setBankAmount] = useState(50);

  // Mejora de Artefacto
  const [upgradeItemId, setUpgradeItemId] = useState('');

  const activeHero = heroes.find((h) => h.id === selectedHeroId) || heroes[0] || null;
  const modeCfg = CITY_MODES[cityMode] || CITY_MODES.relaxed;

  const getDiscountMult = (districtId) => {
    if (!activeHero?.professionId) return 1;
    const prof = PROFESSIONS.find((p) => p.id === activeHero.professionId);
    const hasQuirkDiscount = activeHero.quirk?.id === 'manos_de_oro' ? 0.1 : 0;
    const profDisc = prof?.districtId === districtId ? 0.2 : 0;
    return Math.max(0.6, 1 - profDisc - hasQuirkDiscount);
  };

  const calcPrice = (baseCost, districtId) =>
    Math.max(0, Math.round(baseCost * getDiscountMult(districtId)));

  const updateHeroById = (heroId, updater) => {
    onUpdateHeroes((prev) => prev.map((h) => (h.id === heroId ? updater(h) : h)));
  };

  const getHeroMatQty = (hero, matId) => Number(hero?.materials?.[matId] || 0);

  const hasRecipeIngredients = (hero, recipe) => {
    if (!hero) return false;
    return Object.entries(recipe.ingredients || {}).every(
      ([mId, qty]) => getHeroMatQty(hero, mId) >= qty
    );
  };

  const RANDOM_TOWN_POTIONS = [
    'Poción de Curación Mayor (+4 PC)',
    'Poción de Velocidad (+4 Mov)',
    'Elixir de Piel de Piedra (+2 Def)',
    'Poción de Valor (+2 Atq)',
    'Elixir de Claridad (+2 PM)',
  ];

  // Resolver acción interactiva de Evento de Ciudad (1 héroe o todo el grupo)
  const handleResolveTownEventAction = (ev, action) => {
    const isAll = ev.target === 'all';
    if (!isAll && !activeHero) {
      showToast('Selecciona un héroe en el selector superior primero.');
      return;
    }
    if (isAll && heroes.length === 0) {
      showToast('No hay héroes en el grupo.');
      return;
    }

    const goldCost = action.goldDelta < 0 ? Math.abs(action.goldDelta) : 0;
    if (!isAll && goldCost > 0 && (activeHero.gold || 0) < goldCost) {
      showToast(`${activeHero.name} no tiene suficientes MO (necesita ${goldCost} MO).`);
      return;
    }

    const chosenRandomMat = action.randomMaterialChoice
      ? action.randomMaterialChoice[Math.floor(Math.random() * action.randomMaterialChoice.length)]
      : null;
    const chosenRandomPotion = action.randomPotion
      ? RANDOM_TOWN_POTIONS[Math.floor(Math.random() * RANDOM_TOWN_POTIONS.length)]
      : null;

    const applyToHero = (h) => {
      const nextMats = { ...(h.materials || {}) };
      if (action.materials) {
        action.materials.forEach((m) => {
          nextMats[m.id] = (nextMats[m.id] || 0) + m.qty;
        });
      }
      if (chosenRandomMat) {
        nextMats[chosenRandomMat] = (nextMats[chosenRandomMat] || 0) + 1;
      }

      const nextPotions = [...(h.potions || [])];
      if (action.lootItem) nextPotions.push(action.lootItem);
      if (chosenRandomPotion) nextPotions.push(chosenRandomPotion);

      const maxPC = h.maxPC || h.currentPC || 8;
      const maxPM = h.maxPM || h.currentPM || 4;
      let nextPC = h.currentPC ?? maxPC;
      let nextPM = h.currentPM ?? maxPM;
      if (action.fullHeal) {
        nextPC = maxPC;
        nextPM = maxPM;
      } else {
        if (action.fullPm) nextPM = maxPM;
        if (action.pcDelta) nextPC = Math.max(1, Math.min(maxPC, nextPC + action.pcDelta));
        if (action.pmDelta) nextPM = Math.max(0, Math.min(maxPM, nextPM + action.pmDelta));
      }

      return {
        ...h,
        gold: Math.max(0, (h.gold || 0) + (action.goldDelta || 0)),
        xp: Math.max(0, (h.xp || 0) + (action.xpDelta || 0)),
        currentPC: nextPC,
        currentPM: nextPM,
        fame: Math.max(0, (h.fame || 0) + (action.fameDelta || 0)),
        reputation: Math.max(0, (h.reputation || 0) + (action.repDelta || 0)),
        materials: nextMats,
        potions: nextPotions,
      };
    };

    if (isAll) {
      onUpdateHeroes((prev) => prev.map(applyToHero));
    } else {
      updateHeroById(activeHero.id, applyToHero);
    }

    if (action.fameDelta && setFame) setFame((f) => Math.max(0, f + action.fameDelta));
    if (action.repDelta && setReputation) setReputation((r) => Math.max(0, r + action.repDelta));

    const extras = [];
    if (chosenRandomMat) {
      const matObj = getMaterialById(chosenRandomMat);
      extras.push(`${matObj?.icon || '💎'} ${matObj?.name || chosenRandomMat}`);
    }
    if (chosenRandomPotion) extras.push(`🧪 ${chosenRandomPotion}`);

    const targetLabel = isAll ? 'Todo el Grupo' : activeHero.name;
    const summary = `[${targetLabel}] ${action.note || action.label}${
      extras.length > 0 ? ` — Obtenido: ${extras.join(' + ')}` : ''
    }`;
    setTownEventLog(summary);
    showToast(summary);
  };

  // Descanso grupal en la Posada
  const handlePartyRest = () => {
    if (heroes.length === 0) {
      showToast('Crea al menos un héroe primero.');
      return;
    }
    const costPerHero = modeCfg.upkeepPerHero;
    onUpdateHeroes((prev) =>
      prev.map((h) => {
        const profDisc = h.professionId === 'mercader' ? 0.8 : 1;
        const finalCost = Math.round(costPerHero * profDisc);
        return {
          ...h,
          gold: Math.max(0, (h.gold || 0) - finalCost),
          currentPC: h.maxPC,
          currentPM: h.maxPM,
          usedSpells: [],
          activeEffects: (h.activeEffects || []).filter((e) => e.persistInTown),
        };
      })
    );
    const ev = rollTownEvent();
    setTownEvent(ev);
    setTownEventLog('');
    showToast(`🍺 Grupo descansado en El Grifo Dorado. Evento de Ciudad: ${ev.title}`);
  };

  // Banquete de Taberna
  const handleBuyFeast = (feast) => {
    if (!activeHero) return;
    const price = calcPrice(feast.goldCost, 'taberna');
    const rations = getHeroMatQty(activeHero, 'racion_mazmorra');
    if (rations < feast.rationsCost) {
      showToast(`❌ ${activeHero.name} necesita ${feast.rationsCost} Ración de Mazmorra.`);
      return;
    }
    if ((activeHero.gold || 0) < price) {
      showToast(`❌ ${activeHero.name} necesita ${price} MO.`);
      return;
    }
    updateHeroById(activeHero.id, (h) => ({
      ...h,
      gold: (h.gold || 0) - price,
      materials: {
        ...(h.materials || {}),
        racion_mazmorra: getHeroMatQty(h, 'racion_mazmorra') - feast.rationsCost,
      },
      activeEffects: [
        ...(h.activeEffects || []).filter((e) => !e.id?.startsWith('feast_')),
        {
          id: feast.id,
          label: feast.buffLabel,
          type: 'buff',
          persistInTown: true,
          note: feast.effect,
        },
      ],
    }));
    showToast(`🍖 ${activeHero.name} disfrutó "${feast.name}" para la próxima misión.`);
  };

  // Craftear Receta
  const handleCraftRecipe = (recipe, districtId) => {
    if (!activeHero) return;
    if (recipe.id === 'rec_mejora_artefacto') {
      showToast('Usa la sección "Nivelación de Artefactos" justo abajo para elegir qué objeto mejorar.');
      return;
    }
    const price = calcPrice(recipe.costGold, districtId);
    if (!hasRecipeIngredients(activeHero, recipe)) {
      showToast('❌ Faltan materiales de crafteo en la bolsa de este héroe.');
      return;
    }
    if ((activeHero.gold || 0) < price) {
      showToast(`❌ Necesitas ${price} MO para fabricar ${recipe.name}.`);
      return;
    }
    updateHeroById(activeHero.id, (h) => {
      const nextMats = { ...(h.materials || {}) };
      Object.entries(recipe.ingredients).forEach(([mId, qty]) => {
        nextMats[mId] = Math.max(0, (nextMats[mId] || 0) - qty);
      });
      return {
        ...h,
        gold: (h.gold || 0) - price,
        materials: nextMats,
        inventory: [
          ...(h.inventory || []),
          {
            id: `craft-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            name: recipe.name,
            type: recipe.type,
            rarity: recipe.rarity,
            dice: recipe.dice,
            special: recipe.effect,
            traits: recipe.effect,
            equipped: false,
            qty: 1,
          },
        ],
      };
    });
    showToast(`✨ ${activeHero.name} fabricó: ${recipe.name} (enviado a su celular).`);
  };

  // Nivelación de Artefactos (Lv 1 -> 5)
  const handleUpgradeArtifact = () => {
    if (!activeHero || !upgradeItemId) return;
    const item = (activeHero.inventory || []).find((i) => i.id === upgradeItemId);
    if (!item) return;
    const currLv = item.artifactLevel || 1;
    if (currLv >= 5) {
      showToast('Ese objeto ya alcanzó el Nivel 5 (Legendario).');
      return;
    }
    const costGold = calcPrice(80 * currLv, 'herreria');
    if (
      getHeroMatQty(activeHero, 'gema_abismal') < 1 ||
      getHeroMatQty(activeHero, 'chatarra_acero') < 2 ||
      getHeroMatQty(activeHero, 'polvo_runico') < 1
    ) {
      showToast('❌ Necesitas 1 Gema Abismal, 2 Acero Templado y 1 Polvo Rúnico.');
      return;
    }
    if ((activeHero.gold || 0) < costGold) {
      showToast(`❌ Necesitas ${costGold} MO.`);
      return;
    }
    const nextLv = currLv + 1;
    updateHeroById(activeHero.id, (h) => ({
      ...h,
      gold: (h.gold || 0) - costGold,
      materials: {
        ...(h.materials || {}),
        gema_abismal: getHeroMatQty(h, 'gema_abismal') - 1,
        chatarra_acero: getHeroMatQty(h, 'chatarra_acero') - 2,
        polvo_runico: getHeroMatQty(h, 'polvo_runico') - 1,
      },
      inventory: (h.inventory || []).map((it) =>
        it.id === item.id
          ? {
              ...it,
              artifactLevel: nextLv,
              name: it.name.replace(/\s*\(Nv\.\d\)/, '') + ` (Nv.${nextLv})`,
              special: `${it.special || it.traits || ''} | ${ARTIFACT_LEVEL_BONUSES[nextLv]}`.trim(),
            }
          : it
      ),
    }));
    showToast(`🔥 ¡${item.name} subió a Nivel ${nextLv}! ${ARTIFACT_LEVEL_BONUSES[nextLv]}`);
  };

  // Mezcla Experimental
  const handleExperimentalMix = () => {
    if (!activeHero || expSelectedMats.length < 2) {
      showToast('Selecciona 2 o 3 materiales que tenga el héroe.');
      return;
    }
    const profBonus = activeHero.professionId === 'alquimista' ? 3 : 0;
    const totalRoll = Number(expArcanaRoll || 10) + profBonus;
    const res = resolveExperimentalMix(expSelectedMats, totalRoll);
    setExpResult({ ...res, totalRoll, profBonus });

    updateHeroById(activeHero.id, (h) => {
      const nextMats = { ...(h.materials || {}) };
      expSelectedMats.forEach((mId) => {
        nextMats[mId] = Math.max(0, (nextMats[mId] || 0) - 1);
      });
      const nextInv = res.item
        ? [
            ...(h.inventory || []),
            {
              ...res.item,
              id: `exp-${Date.now()}`,
              traits: res.item.special,
              equipped: false,
              qty: 1,
            },
          ]
        : h.inventory || [];
      return {
        ...h,
        materials: nextMats,
        currentPC: res.damagePC ? Math.max(1, (h.currentPC ?? h.maxPC) - res.damagePC) : h.currentPC,
        inventory: nextInv,
      };
    });
    setExpSelectedMats([]);
  };

  // Comprar equipo estándar en Herrería
  const handleBuyGear = (gear) => {
    if (!activeHero) return;
    const price = calcPrice(gear.price || 50, 'herreria');
    if ((activeHero.gold || 0) < price) {
      showToast(`❌ ${activeHero.name} necesita ${price} MO.`);
      return;
    }
    updateHeroById(activeHero.id, (h) => ({
      ...h,
      gold: (h.gold || 0) - price,
      inventory: [
        ...(h.inventory || []),
        {
          id: `shop-${Date.now()}`,
          name: gear.name,
          type: gear.type,
          dice: gear.dice,
          traits: gear.traits,
          special: gear.traits,
          equipped: false,
          qty: 1,
        },
      ],
    }));
    showToast(`⚔️ ${activeHero.name} compró ${gear.name} por ${price} MO.`);
  };

  // Servicios del Templo
  const handleTempleService = (srv) => {
    if (!activeHero) return;
    const price = calcPrice(srv.goldCost, 'templo');
    if (srv.repCost > 0 && reputation < srv.repCost) {
      showToast('❌ El grupo no tiene suficientes Fichas de Reputación.');
      return;
    }
    if (price > 0 && (activeHero.gold || 0) < price) {
      showToast(`❌ ${activeHero.name} necesita ${price} MO.`);
      return;
    }
    if (srv.repCost > 0) setReputation((r) => Math.max(0, r - srv.repCost));
    updateHeroById(activeHero.id, (h) => ({
      ...h,
      gold: (h.gold || 0) - price,
      debt: (h.debt || 0) + (srv.addsDebt || 0),
      currentPC: srv.id.includes('resurrect') ? h.maxPC : h.currentPC,
      currentPM: srv.id.includes('resurrect') || srv.id === 'temple_cleanse' ? h.maxPM : h.currentPM,
      activeEffects:
        srv.id === 'temple_cleanse'
          ? (h.activeEffects || []).filter((e) => e.type !== 'debuff')
          : srv.id === 'temple_bless'
          ? [
              ...(h.activeEffects || []),
              {
                id: 'temple_bless',
                label: '⛪ Bendición de la Luz (+2 DC vs No Muertos/Caos)',
                type: 'buff',
                persistInTown: true,
                note: srv.effect,
              },
            ]
          : h.activeEffects || [],
    }));
    showToast(`⛪ Servicio aplicado a ${activeHero.name}: ${srv.name}`);
  };

  // Profesión, Seguidores y Familiares
  const handleSelectProfession = (prof) => {
    if (!activeHero) return;
    updateHeroById(activeHero.id, (h) => ({
      ...h,
      professionId: prof.id,
      professionName: prof.name,
    }));
    showToast(`🛠️ ${activeHero.name} ahora tiene la profesión: ${prof.name}`);
  };

  const handleRecruitFollower = (fol) => {
    if (!activeHero) return;
    if (fame < fol.fameRequired) {
      showToast(`❌ Necesitas Fama ${fol.fameRequired} para atraer a ${fol.name}.`);
      return;
    }
    const price = calcPrice(fol.hireCost, 'gremio');
    if ((activeHero.gold || 0) < price) {
      showToast(`❌ Necesitas ${price} MO.`);
      return;
    }
    updateHeroById(activeHero.id, (h) => ({
      ...h,
      gold: (h.gold || 0) - price,
      followers: [...(h.followers || []).filter((f) => f.id !== fol.id), fol],
    }));
    showToast(`🛡️ ¡${fol.name} se unió a ${activeHero.name} por ${price} MO!`);
  };

  const handleAdoptFamiliar = (fam) => {
    if (!activeHero) return;
    const price = calcPrice(fam.cost, 'gremio');
    if ((activeHero.gold || 0) < price) {
      showToast(`❌ Necesitas ${price} MO.`);
      return;
    }
    updateHeroById(activeHero.id, (h) => ({
      ...h,
      gold: (h.gold || 0) - price,
      familiar: fam,
    }));
    showToast(`${fam.icon} ${activeHero.name} adoptó a ${fam.name}!`);
  };

  // Banco
  const handleBankDeposit = () => {
    if (!activeHero) return;
    const amt = Math.min(activeHero.gold || 0, Math.max(0, Number(bankAmount) || 0));
    if (amt <= 0) return;
    updateHeroById(activeHero.id, (h) => ({
      ...h,
      gold: (h.gold || 0) - amt,
      bankedGold: (h.bankedGold || 0) + amt,
    }));
    showToast(`🏦 ${activeHero.name} depositó ${amt} MO a salvo en el Banco.`);
  };

  const handleBankWithdraw = () => {
    if (!activeHero) return;
    const amt = Math.min(activeHero.bankedGold || 0, Math.max(0, Number(bankAmount) || 0));
    if (amt <= 0) return;
    updateHeroById(activeHero.id, (h) => ({
      ...h,
      gold: (h.gold || 0) + amt,
      bankedGold: (h.bankedGold || 0) - amt,
    }));
    showToast(`💰 ${activeHero.name} retiró ${amt} MO del Banco.`);
  };

  const handleSpendReputationFavor = (favor) => {
    if (reputation < favor.repCost) {
      showToast('❌ No hay suficientes Fichas de Reputación.');
      return;
    }
    setReputation((r) => Math.max(0, r - favor.repCost));
    if (favor.id === 'rep_artifact_gift' && activeHero) {
      updateHeroById(activeHero.id, (h) => ({
        ...h,
        materials: {
          ...(h.materials || {}),
          gema_abismal: getHeroMatQty(h, 'gema_abismal') + 1,
          polvo_runico: getHeroMatQty(h, 'polvo_runico') + 2,
        },
      }));
    }
    showToast(`🏅 Favor de Reputación activado: ${favor.name}`);
  };

  // Regalo rápido de materiales para pruebas / recompensas del DM
  const giveQuickMaterial = (matId) => {
    if (!activeHero) return;
    updateHeroById(activeHero.id, (h) => ({
      ...h,
      materials: {
        ...(h.materials || {}),
        [matId]: getHeroMatQty(h, matId) + 1,
      },
    }));
    const m = getMaterialById(matId);
    showToast(`📦 +1 ${m.icon} ${m.name} añadido a ${activeHero.name}`);
  };

  // Reciclaje / Desmantelar equipo viejo en la Herrería para recuperar Materiales de Crafteo
  const handleSalvageGear = (item) => {
    if (!activeHero || !item) return;
    const rar = `${item.rarity || 'comun'}`.toLowerCase();
    let yieldMats = { chatarra_acero: 1 };
    if (rar === 'poco_comun') yieldMats = { chatarra_acero: 2, aceite_alquitran: 1 };
    else if (rar === 'raro') yieldMats = { chatarra_acero: 2, polvo_runico: 1 };
    else if (rar === 'epico' || rar === 'legendario') {
      yieldMats = { chatarra_acero: 3, polvo_runico: 2, gema_abismal: 1 };
    }

    updateHeroById(activeHero.id, (h) => {
      const nextMats = { ...(h.materials || {}) };
      Object.entries(yieldMats).forEach(([mId, q]) => {
        nextMats[mId] = Number(nextMats[mId] || 0) + q;
      });
      return {
        ...h,
        materials: nextMats,
        inventory: (h.inventory || []).filter((it) => it.id !== item.id),
      };
    });

    const summary = Object.entries(yieldMats)
      .map(([mId, q]) => `+${q} ${getMaterialById(mId).name}`)
      .join(', ');
    showToast(`♻️ ${item.name} desmantelado: ${summary}`);
  };

  return (
    <div className="space-y-6">
      {/* Encabezado de Ciudad Viva + Fama + Reputación + Modo */}
      <div className="grimoire-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
              Fase Entre Misiones · 100% Digital
            </div>
            <h2 className="font-display text-2xl font-black text-amber-200 flex items-center gap-2">
              <Building2 className="w-6 h-6 text-amber-400" /> El Bastión de los Héroes (Ciudad Viva y Crafteo)
            </h2>
            <p className="text-xs text-stone-400 mt-0.5">
              Descansa en la Posada, equipa armas y pociones por Nivel en Herrería/Alquimia, o visita el Templo.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Reputación Unificada del Grupo */}
            <div className="px-3 py-1.5 rounded-xl bg-emerald-950/50 border border-emerald-700/60 text-xs flex items-center gap-2">
              <span className="text-emerald-300 font-bold">🏅 Reputación: {reputation}</span>
              <button
                onClick={() => {
                  const next = Math.max(0, reputation - 1);
                  setReputation(next);
                  setFame?.(next);
                }}
                className="px-1.5 rounded bg-stone-900 text-stone-300 cursor-pointer"
              >
                -
              </button>
              <button
                onClick={() => {
                  const next = reputation + 1;
                  setReputation(next);
                  setFame?.(next);
                }}
                className="px-1.5 rounded bg-stone-900 text-emerald-300 cursor-pointer"
              >
                +
              </button>
            </div>

            {/* Toggle Modo Relajado vs Supervivencia */}
            <button
              onClick={() => setCityMode(cityMode === 'relaxed' ? 'survival' : 'relaxed')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                cityMode === 'survival'
                  ? 'bg-red-950/60 border-red-500 text-red-200'
                  : 'bg-sky-950/60 border-sky-500 text-sky-200'
              }`}
              title={modeCfg.summary}
            >
              {cityMode === 'survival' ? '🔥 Modo Supervivencia' : '🛡️ Modo Relajado'}
            </button>
          </div>
        </div>

        {/* Selector de Héroe Activo + Resumen de Oro y Materiales */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-stone-800">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-stone-400 font-bold">Héroe comprando / crafteando:</span>
            {heroes.length === 0 ? (
              <span className="text-xs text-red-300">Crea héroes en la pestaña "Héroes" primero.</span>
            ) : (
              heroes.map((h) => (
                <button
                  key={h.id}
                  onClick={() => setSelectedHeroId(h.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                    activeHero?.id === h.id
                      ? 'bg-amber-600 text-black border-amber-300'
                      : 'bg-stone-900 border-stone-700 text-stone-300 hover:border-amber-500'
                  }`}
                >
                  {h.name} · 💰 {h.gold || 0} MO
                </button>
              ))
            )}
          </div>

        </div>

        {/* Regla del Modo Activo */}
        <div className="text-[11px] text-stone-300 bg-stone-950/70 border border-stone-800 rounded-xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong className="text-amber-300">{modeCfg.name}:</strong> {modeCfg.summary} — {modeCfg.deathRule}
          </span>
        </div>
      </div>

      {/* Navegación de los 6 Distritos */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {CITY_DISTRICTS.filter((d) => ['taberna', 'herreria', 'alquimista', 'templo'].includes(d.id)).map((d) => {
          const locked = fame < d.fameRequired;
          const active = activeDistrict === d.id;
          return (
            <button
              key={d.id}
              onClick={() => {
                if (locked) return;
                setActiveDistrict(d.id);
                if (d.id === 'herreria' && !['forja', 'equipo'].includes(craftBranch)) {
                  setCraftBranch('forja');
                } else if (d.id === 'alquimista' && !['alquimia', 'arcano'].includes(craftBranch)) {
                  setCraftBranch('alquimia');
                }
              }}
              disabled={locked}
              className={`p-3 rounded-2xl border text-left transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                active
                  ? 'bg-amber-950/40 border-amber-400 shadow-lg'
                  : 'grimoire-panel border-stone-800 hover:border-stone-600'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xl">{d.icon}</span>
                {d.fameRequired > 0 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-stone-900 text-amber-400 font-bold">
                    ⭐ {d.fameRequired}
                  </span>
                )}
              </div>
              <div className="font-display font-bold text-xs text-stone-100 mt-1.5 leading-snug">
                {d.name.split('"')[0]}
              </div>
            </button>
          );
        })}
      </div>

      {/* ==================================================================== */}
      {/* DISTRITO 1: TABERNA, DESCANSO, BANQUETES, EVENTO DE CIUDAD Y TABLÓN */}
      {/* ==================================================================== */}
      {activeDistrict === 'taberna' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Posada + Evento de Ciudad */}
            <div className="grimoire-panel rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold text-amber-300">
                  🍺 Posada "El Grifo Dorado" ({modeCfg.upkeepPerHero} MO/héroe)
                </h3>
                <button
                  onClick={handlePartyRest}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-black font-bold text-xs cursor-pointer"
                >
                  Descansar Grupo + Tirar Evento
                </button>
              </div>
              <p className="text-xs text-stone-400">
                Descansar restaura al 100% los PC, PM y Hechizos de todos los héroes y dispara 1 Evento de Ciudad automático.
              </p>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setTownEvent(rollTownEvent());
                    setTownEventLog('');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-700 hover:border-amber-500 text-xs text-amber-200 font-bold cursor-pointer"
                >
                  🎲 Tirar Evento de Ciudad Manual
                </button>
              </div>

              {townEvent && (
                <div
                  className={`p-4 rounded-xl border space-y-2.5 ${
                    townEvent.tone === 'peligro'
                      ? 'bg-red-950/35 border-red-600/60'
                      : townEvent.tone === 'positivo'
                      ? 'bg-emerald-950/35 border-emerald-600/60'
                      : 'bg-amber-950/35 border-amber-600/60'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
                      Evento de Ciudad · {townEvent.tone}
                    </span>
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                        townEvent.target === 'all'
                          ? 'bg-sky-950/70 border-sky-500/60 text-sky-200'
                          : 'bg-purple-950/70 border-purple-500/60 text-purple-200'
                      }`}
                    >
                      {townEvent.target === 'all'
                        ? `👥 Afecta a Todo el Grupo (${heroes.length})`
                        : `👤 Afecta a 1 Héroe: ${activeHero?.name || 'Selecciona arriba'}`}
                    </span>
                  </div>
                  <h4 className="font-display font-bold text-base text-white">
                    {townEvent.title}
                  </h4>
                  <p className="text-xs text-stone-200 leading-relaxed">
                    {townEventLog
                      ? townEvent.effect
                      : `${String(townEvent.effect || '').split(':')[0].trim()}. ¿Qué deciden hacer?`}
                  </p>

                  {townEvent.actions && townEvent.actions.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1.5 border-t border-white/10">
                      {townEvent.actions.map((act) => {
                        const btnStyle =
                          act.style === 'emerald'
                            ? 'bg-emerald-700 hover:bg-emerald-600 text-white border-emerald-500/50'
                            : act.style === 'amber'
                            ? 'bg-amber-600 hover:bg-amber-500 text-slate-950 border-amber-400/60'
                            : act.style === 'rose'
                            ? 'bg-rose-800 hover:bg-rose-700 text-rose-50 border-rose-500/50'
                            : act.style === 'sky'
                            ? 'bg-sky-700 hover:bg-sky-600 text-white border-sky-500/50'
                            : 'bg-stone-800 hover:bg-stone-700 text-stone-200 border-stone-600';
                        return (
                          <button
                            key={act.id}
                            onClick={() => handleResolveTownEventAction(townEvent, act)}
                            className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer transition ${btnStyle}`}
                          >
                            {act.label}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {townEventLog && (
                    <div className="p-2 rounded-lg bg-black/40 border border-emerald-500/40 text-[11px] text-emerald-200 font-semibold">
                      ✅ {townEventLog}
                    </div>
                  )}
                </div>
              )}

              {/* Banquetes */}
              <div className="pt-3 border-t border-stone-800 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  🍖 Banquetes de Mazmorra (Requieren Ración de Mazmorra)
                </h4>
                <div className="space-y-2">
                  {TAVERN_FEASTS.map((f) => {
                    const price = calcPrice(f.goldCost, 'taberna');
                    return (
                      <div
                        key={f.id}
                        className="p-3 rounded-xl bg-stone-900/80 border border-stone-800 flex items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <div className="font-bold text-stone-100">{f.name}</div>
                          <div className="text-stone-400">{f.effect}</div>
                        </div>
                        <button
                          onClick={() => handleBuyFeast(f)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold whitespace-nowrap cursor-pointer"
                        >
                          {f.rationsCost}🍖 + {price} MO
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Favores de Reputación */}
            <div className="grimoire-panel rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-emerald-300 flex items-center gap-2">
                  <Award className="w-5 h-5" /> Favores de Reputación (Fichas: {reputation})
                </h3>
              </div>
              <p className="text-xs text-stone-400">
                Gana Fichas de Reputación completando Objetivos Secundarios, rescatando NPCs o devolviendo reliquias. Gástalas aquí para ventajas estratégicas.
              </p>
              <div className="space-y-2.5">
                {REPUTATION_FAVORS.map((fav) => (
                  <div
                    key={fav.id}
                    className="p-3 rounded-xl bg-stone-900/80 border border-stone-800 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-emerald-200">{fav.name}</div>
                      <div className="text-stone-400 mt-0.5">{fav.effect}</div>
                    </div>
                    <button
                      onClick={() => handleSpendReputationFavor(fav)}
                      disabled={reputation < fav.repCost}
                      className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-white font-bold whitespace-nowrap cursor-pointer"
                    >
                      Canjear ({fav.repCost} 🏅)
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      )}

      {/* ==================================================================== */}
      {/* DISTRITO 2 (HERRERÍA: Forja, Equipo, Armería, Artefactos, Reciclaje) */}
      {/* Y DISTRITO 3 (TORRE ALQUIMISTA: Pociones, Venenos, Runas, Experimentos) */}
      {/* ==================================================================== */}
      {activeDistrict === 'herreria' && (
        <div className="space-y-5">
          {/* Crafteo de Armas, Armaduras y Accesorios (D20 + FUE / MEN) */}
          <div className="grimoire-panel rounded-2xl p-5 space-y-3 border-amber-700/50">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-800 pb-2">
              <div>
                <h3 className="font-display text-lg font-bold text-amber-300 flex items-center gap-2">
                  <Hammer className="w-5 h-5" /> Forja y Crafteo (Armas, Armaduras y Accesorios)
                </h3>
                <p className="text-xs text-stone-400">
                  Tirada física en mesa: <strong>1D20 + FUE</strong> (Armas/Armaduras) o <strong>1D20 + MEN</strong> (Accesorios Rúnicos) · CD 12 Común · CD 14 Raro · CD 16 Épico (20 = Obra Maestra).
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-80 overflow-y-auto pr-1">
              {CRAFTING_RECIPES.filter((r) => r.branch === 'forja' || r.branch === 'equipo' || r.onlyInCity).map((r) => {
                const price = calcPrice(r.costGold || 0, 'herreria');
                return (
                  <div key={r.id} className="p-3 rounded-xl bg-stone-950/85 border border-stone-800 space-y-1.5 text-xs flex flex-col justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-amber-200">{r.name}</strong>
                        <span className="text-[10px] font-bold text-emerald-300 shrink-0">{r.dice}</span>
                      </div>
                      <p className="text-[11px] text-stone-300 leading-snug">{r.effect}</p>
                      <div className="text-[10px] text-stone-400">
                        <strong>Materiales:</strong>{' '}
                        {Object.entries(r.ingredients || {})
                          .map(([mId, q]) => `${getMaterialById(mId).name} ×${q}`)
                          .join(' · ')}{' '}
                        · <strong className="text-amber-300">{price} MO</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grimoire-panel rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-lg font-bold text-amber-300">
              ⚔️ Armería del Bastión (Sin candados de nivel)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[460px] overflow-y-auto pr-1">
              {EQUIPMENT_CATALOG.filter((e) => e.price > 0).map((e) => {
                const price = calcPrice(e.price, 'herreria');
                return (
                  <div
                    key={e.id}
                    className="p-2.5 rounded-xl bg-stone-900/80 border border-stone-800 flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <strong className="text-stone-100">{e.name}</strong>{' '}
                      <span className="text-emerald-300">({e.dice})</span>
                      <div className="text-[11px] text-stone-400">{e.traits}</div>
                    </div>
                    <span className="px-3 py-1.5 rounded-lg bg-amber-600/20 border border-amber-500/60 text-amber-200 font-bold whitespace-nowrap">
                      {price} MO
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeDistrict === 'alquimista' && (
        <div className="space-y-5">
          {/* Crafteo de Pociones (D20 + MEN) */}
          <div className="grimoire-panel rounded-2xl p-5 space-y-3 border-emerald-700/50">
            <div className="border-b border-stone-800 pb-2">
              <h3 className="font-display text-lg font-bold text-emerald-300 flex items-center gap-2">
                <FlaskConical className="w-5 h-5" /> Alambique · Creación de Pociones y Tónicos (D20 + MEN)
              </h3>
              <p className="text-xs text-stone-400">
                Tirada física en mesa: <strong>1D20 + MEN</strong> (Mago, Brujo y Druida tiran con Ventaja · CD 12 Común · CD 14 Raro · 20 = Destilas 2 frascos).
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-80 overflow-y-auto pr-1">
              {CRAFTING_RECIPES.filter((r) => r.branch === 'alquimia' || r.branch === 'arcano').map((r) => {
                const price = calcPrice(r.costGold || 0, 'alquimista');
                return (
                  <div key={r.id} className="p-3 rounded-xl bg-stone-950/85 border border-emerald-900/50 space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-emerald-200">{r.name}</strong>
                      <span className="text-[10px] font-bold text-amber-300">{price} MO</span>
                    </div>
                    <p className="text-[11px] text-stone-300 leading-snug">{r.effect}</p>
                    <div className="text-[10px] text-stone-400">
                      <strong>Materiales:</strong>{' '}
                      {Object.entries(r.ingredients || {})
                        .map(([mId, q]) => `${getMaterialById(mId).name} ×${q}`)
                        .join(' · ')}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grimoire-panel rounded-2xl p-5 space-y-4">
            <div className="border-b border-stone-800 pb-2">
              <h3 className="font-display text-lg font-bold text-emerald-300 flex items-center gap-2">
                <FlaskConical className="w-5 h-5" /> Botica Oficial de Alquimia ({OFFICIAL_ALCHEMY_DECK.length} Pociones)
              </h3>
              <p className="text-xs text-stone-400">
                Sin candados de nivel: los jugadores anotan la poción en su hoja y tachan el oro.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[460px] overflow-y-auto pr-1">
              {OFFICIAL_ALCHEMY_DECK.map((pot) => {
                const price = calcPrice(pot.price || 150, 'alquimista');
                return (
                  <div
                    key={pot.id}
                    className="p-3 rounded-xl bg-stone-950/80 border border-stone-800 flex flex-col justify-between gap-2 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-emerald-200">{pot.name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-stone-800 text-amber-300 font-bold whitespace-nowrap">
                          {price} MO
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-300 leading-snug">{pot.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* DISTRITO 4: EL TEMPLO (RESURRECCIÓN Y CICATRICES DE BATALLA — FETENQUEST) */}
      {/* ==================================================================== */}
      {activeDistrict === 'templo' && (
        <div className="grimoire-panel rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-800 pb-3">
            <div>
              <h3 className="font-display text-xl font-bold text-sky-300 flex items-center gap-2">
                <Heart className="w-5 h-5" /> El Templo (Resurrección y Cicatrices de Batalla)
              </h3>
              <p className="text-xs text-stone-400 mt-0.5">
                Resucitar a un héroe caído cuesta <strong>500 MO</strong> y requiere tirar <strong>2D6</strong> en la Tabla de Cicatrices de Batalla. También puedes purificar maldiciones por 100 MO.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!activeHero || (activeHero.gold || 0) < 100}
                onClick={() => {
                  updateHeroById(activeHero.id, (h) => ({
                    ...h,
                    gold: (h.gold || 0) - 100,
                    activeEffects: (h.activeEffects || []).filter((e) => e.type !== 'debuff'),
                    currentPC: h.maxPC,
                    currentPM: h.maxPM,
                  }));
                  showToast(`✨ ${activeHero.name} fue purificado en El Templo (−100 MO).`);
                }}
                className="px-3.5 py-2 rounded-xl bg-sky-700 hover:bg-sky-600 disabled:opacity-40 text-white font-bold text-xs cursor-pointer"
              >
                ✨ Purificar Maldiciones (100 MO)
              </button>
              <button
                type="button"
                disabled={!activeHero || (activeHero.gold || 0) < 500}
                onClick={() => {
                  const r = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;
                  const scar =
                    FQ_BATTLE_SCARS.find((s) =>
                      s.roll === '6 u 8' ? r === 6 || r === 8 : s.roll === String(r)
                    ) || FQ_BATTLE_SCARS[6];
                  updateHeroById(activeHero.id, (h) => ({
                    ...h,
                    gold: (h.gold || 0) - 500,
                    currentPC: h.maxPC,
                    currentPM: h.maxPM,
                  }));
                  showToast(`⛪ Resurrección (2D6 = ${r} · ${scar.name}): ${scar.text}`);
                }}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-black text-xs cursor-pointer shadow"
              >
                🎲 Resucitar y Tirar Cicatrices 2D6 (500 MO)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
            {FQ_BATTLE_SCARS.map((sc) => (
              <div key={sc.roll} className="p-3 rounded-xl bg-stone-950/85 border border-stone-800 space-y-0.5">
                <div className="font-bold text-amber-300">
                  [{sc.roll}] {sc.name}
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
