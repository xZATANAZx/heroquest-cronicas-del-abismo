import React, { useState, useEffect, useRef } from 'react';
import {
  Shield,
  Heart,
  Brain,
  Swords,
  Backpack,
  Sparkles,
  BookOpen,
  Coins,
  CheckCircle2,
  AlertTriangle,
  Dices,
  Gift,
  TrendingUp,
  UserPlus,
  RefreshCw,
  Building2,
} from 'lucide-react';
import {
  checkItemLevelRequirement,
  getHeroEffectiveLevel,
  getItemRequiredLevel,
} from '../data/levelGating';
import {
  getHeroProgressionAbilities,
  getSpellRequiredLevel,
  getNextLevelUnlockPreview,
} from '../data/heroProgressionV9';
import {
  ATTRIBUTES,
  CLASSES,
  RACES,
  LEVEL_TABLE,
  EQUIPMENT_CATALOG,
  SPELLS_CATALOG,
  SPELL_UPGRADE_TIERS,
  STATUS_CATALOG,
  COMBAT_TECHNIQUES,
  getHeroPillars,
  getHeroLoadoutConfig,
  getHeroActiveTechniques,
  getHeroUnlockedSpells,
  getUpgradedSpellView,
  CLASS_ACTIVE_POWERS,
  RACIAL_ACTIONS,
  UNLOCKABLE_CLASS_ABILITIES,
  PERK_ACTIVE_ABILITIES,
  ALIGNMENT_ACTIVE_ABILITIES,
  CLASS_PERSONAL_GUIDES,
  getModifier,
  formatMod,
} from '../data/characterSystem';
import CharacterForge from './CharacterForge';
import PuzzleModal from './PuzzleModal';
import { getRarityMeta } from '../data/lootCatalog';
import {
  MATERIALS_CATALOG,
  CRAFTING_RECIPES,
  getMaterialById,
  isQualifiedAlchemist,
  rollPotionCraftAttempt,
} from '../data/craftingSystem';
import {
  PROFESSIONS,
  TAVERN_FEASTS,
  FAMILIARS,
  getHeroFameTier,
  generatePersonalCityArrival,
  generatePersonalCityEvent,
} from '../data/citySystem';
import { OFFICIAL_ALCHEMY_DECK } from '../data/officialCards';
import { rollWindsOfMagic } from '../data/magicWinds';
import {
  FQ_HEROES,
  FQ_WINDS_OF_MAGIC,
  FQ_WINDS_OF_CHAOS,
  FQ_CHAOS_SPELLS_D20,
} from '../data/fetenquestData';
import {
  FQ_HERO_SHOWCASE_META,
  FQ_SPELL_SCHOOLS,
  FQ_HERO_RANKS,
  FQ_WEAPON_PROPERTIES_GLOSSARY,
  FQ_ARMORY_CATALOG,
} from '../data/fetenquestExtendedData';

// Enriquece automáticamente cualquier objeto usando la Armería oficial de FetenQuest 4.1
function enrichGearItem(raw) {
  const name = raw.name || 'Objeto';
  const low = name.toLowerCase().trim();
  const cleanLow = low.replace(/\s*\([^)]*\)/g, '').trim();

  // 1. Buscar coincidencia exacta en la Armería de FetenQuest 4.1 (ignora sufijos entre paréntesis)
  const fqMatch = FQ_ARMORY_CATALOG.find((it) => {
    const itLow = it.name.toLowerCase();
    const parts = itLow.split('/').map((p) => p.trim());
    return (
      itLow === cleanLow ||
      parts.includes(cleanLow) ||
      (cleanLow === 'yelmo' && it.id === 'def_yelmo')
    );
  });

  const hasRealEffect =
    (raw.effect && raw.effect !== 'Equipo inicial de clase') ||
    (raw.upgrade && raw.upgrade !== 'Equipo inicial de clase') ||
    (raw.special && raw.special !== 'Equipo inicial de clase') ||
    (raw.traits && raw.traits !== 'Equipo inicial de clase');

  if (fqMatch) {
    const type =
      raw.type ||
      (fqMatch.cat === 'Armadura'
        ? 'Armadura'
        : fqMatch.cat === 'Accesorio'
          ? 'Accesorio'
          : fqMatch.cat === 'Apoyo'
            ? 'Herramienta'
            : 'Arma');
    const dice = raw.dice || fqMatch.dc;
    const hands = raw.hands || fqMatch.hands;
    const material = raw.material || fqMatch.material || '';
    const rarity = raw.rarity || fqMatch.rarity || 'comun';
    const tags = (raw.properties?.length ? raw.properties : fqMatch.tags) || [];
    const restriction = raw.restriction || raw.usableBy || fqMatch.restrictions;
    const isCustomMagic = raw.rarity && raw.rarity !== 'comun' && hasRealEffect;
    const rawCustomText = raw.effect || raw.upgrade || raw.special || raw.traits || '';
    const effectText = isCustomMagic
      ? `${rawCustomText}${rawCustomText.toLowerCase().includes(fqMatch.traits.slice(0, 20).toLowerCase()) ? '' : ` · Regla base: ${fqMatch.traits}`}`
      : fqMatch.traits;
    const atkDiceMatch =
      type === 'Arma' || type === 'Artefacto' ? String(dice || name).match(/(\d+)\s*dc/i) : null;
    const defDiceMatch =
      type === 'Armadura' || type === 'Accesorio' ? String(dice || name).match(/\+(\d+)\s*def/i) : null;

    return {
      ...raw,
      type,
      dice,
      hands,
      material,
      rarity,
      properties: tags,
      restriction,
      usableBy: restriction,
      effect: effectText,
      effectText,
      isConsumable: fqMatch.dc === '1 uso' || type === 'Poción' || type === 'Pergamino' || type === 'Consumible',
      atkDiceVal: atkDiceMatch ? Number(atkDiceMatch[1]) : 0,
      defDiceVal: defDiceMatch ? Number(defDiceMatch[1]) : 0,
    };
  }

  let type = raw.type;
  let dice = raw.dice || '';
  let effect = hasRealEffect ? (raw.effect || raw.upgrade || raw.special || raw.traits) : '';
  const hands = raw.hands || '';
  const properties = raw.properties || [];
  const restriction = raw.restriction || raw.usableBy || '';
  let isConsumable = false;

  // Extraer dados entre paréntesis del nombre si no vienen en dice (ej: "Espada Ancha (3 DC)")
  if (!dice) {
    const paren = name.match(/\(([^)]+)\)/);
    if (paren) dice = paren[1];
  }

  if (low.includes('poción') || low.includes('pocion') || low.includes('antídoto') || low.includes('antidoto') || low.includes('agua bendita')) {
    type = 'Poción';
    isConsumable = true;
    if (!effect) {
      if (low.includes('curación mayor') || low.includes('curacion mayor')) {
        dice = dice || '+4 PC';
        effect = 'Acción gratuita: restaura hasta 4 Puntos de Cuerpo al beberla.';
      } else if (low.includes('curación') || low.includes('curacion')) {
        dice = dice || '+2 PC';
        effect = 'Acción gratuita: restaura 2 Puntos de Cuerpo (evita morir si llegas a 0 PC).';
      } else if (low.includes('clarividencia')) {
        dice = dice || '+2 PM';
        effect = 'Acción gratuita: restaura 2 Puntos de Mente y te saca del estado de Shock.';
      } else if (low.includes('agua bendita')) {
        dice = dice || '2 DC Mágico';
        effect = 'Arrojadiza: inflige 2 DC mágicos a No Muertos o Espectros.';
      } else {
        effect = 'Consumible de un solo uso con efecto inmediato.';
      }
    }
  } else if (low.includes('pergamino')) {
    type = 'Pergamino';
    isConsumable = true;
    if (!effect) effect = 'Un solo uso: lanza el hechizo escrito sin gastar tus PM.';
  } else if (low.includes('bomba de humo') || low.includes('abrojos') || low.includes('aceite')) {
    type = 'Consumible';
    isConsumable = true;
    if (!effect) {
      if (low.includes('humo')) effect = '1 uso: bloquea ataques de oportunidad de 1 enemigo durante 1 turno para escapar.';
      else if (low.includes('abrojos')) effect = '1 uso: frena a enemigos que te persigan (-3 casillas de movimiento).';
      else effect = '1 uso: recubre tu arma para ganar +2 DC contra una familia de monstruos.';
    }
  } else if (
    low.includes('escudo') ||
    low.includes('cota') ||
    low.includes('armadura') ||
    low.includes('placas') ||
    low.includes('yelmo') ||
    low.includes('túnica') ||
    low.includes('tunica') ||
    low.includes('capa')
  ) {
    type = 'Armadura';
    if (!effect) {
      if (low.includes('escudo')) {
        dice = dice || '+1 Def';
        effect = 'Mano secundaria: suma +1 Dado de Defensa al defender (no compatible con armas a 2 manos).';
      } else if (low.includes('placas')) {
        dice = dice || '+2 Def';
        effect = 'Armadura pesada: suma +2 Dados de Defensa (-2 casillas de movimiento).';
      } else if (low.includes('cota')) {
        dice = dice || '+1 Def';
        effect = 'Armadura media: suma +1 Dado de Defensa contra todos los ataques.';
      } else if (low.includes('cuero') || low.includes('túnica') || low.includes('tunica') || low.includes('capa')) {
        dice = dice || '+1 Def';
        effect = 'Protección ligera: suma +1 Dado de Defensa sin penalizar Sigilo ni movimiento.';
      }
    }
  } else if (
    low.includes('espada') ||
    low.includes('hacha') ||
    low.includes('daga') ||
    low.includes('bastón') ||
    low.includes('baston') ||
    low.includes('arco') ||
    low.includes('ballesta') ||
    low.includes('estoque') ||
    low.includes('varita') ||
    low.includes('maza') ||
    low.includes('lanza') ||
    low.includes('puño') ||
    low.includes('farol') ||
    type === 'Arma'
  ) {
    type = 'Arma';
    if (!effect) {
      const dcM = String(dice || name).match(/(\d+)\s*dc/i);
      const dcNum = dcM ? dcM[1] : '2';
      if (low.includes('diagonal')) {
        effect = `Ataca con ${dcNum} Dados de Combate y también puede golpear en diagonal.`;
      } else if (low.includes('distancia') || low.includes('arco') || low.includes('ballesta')) {
        effect = `Arma a distancia: ataca con ${dcNum} DC a enemigos visibles (sin enemigos pegados a ti).`;
      } else if (low.includes('plata') || low.includes('mágic') || low.includes('varita') || low.includes('farol')) {
        effect = `Arma mágica/plata (${dcNum} DC): daña normalmente a Espectros Etéreos y No Muertos.`;
      } else if (low.includes('arrojadiza') || low.includes('daga')) {
        effect = `Arma ligera (${dcNum} DC): cuerpo a cuerpo o arrojadiza hasta 4 casillas.`;
      } else {
        effect = `Arma cuerpo a cuerpo: tiras ${dcNum} Dados de Combate al atacar.`;
      }
    }
  } else if (low.includes('herramienta') || low.includes('bandolera') || low.includes('cuerda') || low.includes('estuche') || low.includes('reactivo')) {
    type = 'Herramienta';
    if (!effect) {
      if (low.includes('herramienta') || low.includes('bandolera')) {
        dice = dice || '+2 Trampas';
        effect = 'Otorga Ventaja y +2 en pruebas para detectar y desarmar trampas mecánicas.';
      } else if (low.includes('estuche') || low.includes('reactivo')) {
        dice = dice || 'Alquimia';
        effect = 'Ingrediente alquímico: úsalo desde Crafteo en cualquier momento (Calificados con Ventaja · Otros por Suerte).';
      } else if (low.includes('cuerda')) {
        dice = dice || 'Utilidad';
        effect = 'Ayuda a cruzar fosos o rescatar aliados caídos con Ventaja en Atletismo.';
      }
    }
  } else if (low.includes('grimorio') || low.includes('hechizo') || low.includes('canto') || low.includes('laúd') || low.includes('símbolo') || low.includes('carcaj')) {
    type = 'Accesorio';
    if (!effect) {
      if (low.includes('grimorio') || low.includes('hechizo') || low.includes('canto')) {
        effect = 'Foco arcano/espiritual: contiene tus hechizos listos para lanzar en la pestaña Poderes.';
      } else if (low.includes('carcaj')) {
        effect = 'Munición lista para tu arco o ballesta durante toda la misión.';
      } else {
        effect = 'Foco de clase que canaliza tus habilidades especiales.';
      }
    }
  } else if (!type || type === 'Equipo') {
    type = 'Accesorio';
    if (!effect) effect = 'Equipo útil de aventurero.';
  }

  const atkDiceMatch = type === 'Arma' || type === 'Artefacto' ? String(dice || name).match(/(\d+)\s*dc/i) : null;
  const defDiceMatch = type === 'Armadura' ? String(dice || name).match(/\+(\d+)\s*def/i) : null;

  return {
    ...raw,
    type,
    dice,
    hands,
    properties,
    restriction,
    usableBy: restriction,
    effect,
    effectText: effect,
    isConsumable: isConsumable || type === 'Poción' || type === 'Pergamino' || type === 'Consumible',
    atkDiceVal: atkDiceMatch ? Number(atkDiceMatch[1]) : 0,
    defDiceVal: defDiceMatch ? Number(defDiceMatch[1]) : 0,
  };
}

// Clasifica cada objeto equipable en su ranura real de equipo (Paperdoll RPG / FetenQuest 4.1)
function getEquipSlotInfo(item) {
  const nameLow = `${item.name || ''}`.toLowerCase();
  const typeLow = `${item.type || ''}`.toLowerCase();
  const handsLow = `${item.hands || ''}`.toLowerCase();
  const propsLow = (item.properties || []).join(' ').toLowerCase();
  const allTxt = `${nameLow} ${typeLow} ${handsLow} ${propsLow}`;

  // 1. Anillos (máx. 2)
  if (nameLow.includes('anillo') || nameLow.includes('sortija') || handsLow.includes('dedo') || typeLow.includes('anillo')) {
    return { slot: 'ring', label: 'Anillo (máx. 2)', icon: '💍', max: 2 };
  }
  // 2. Amuletos / Colgantes (máx. 1)
  if (
    nameLow.includes('amuleto') ||
    nameLow.includes('colgante') ||
    nameLow.includes('medallón') ||
    nameLow.includes('medallon') ||
    nameLow.includes('collar') ||
    nameLow.includes('talismán') ||
    nameLow.includes('talisman') ||
    handsLow.includes('cuello') ||
    typeLow.includes('amuleto')
  ) {
    return { slot: 'amulet', label: 'Amuleto (máx. 1)', icon: '📿', max: 1 };
  }
  // 3. Escudo / Mano Secundaria (no compatible con armas a 2 manos)
  if (nameLow.includes('escudo') || handsLow.includes('mano izq')) {
    return { slot: 'shield', label: 'Escudo (Mano Izq.)', icon: '🛡️', max: 1 };
  }
  // 4. Cabeza / Yelmo
  if (
    nameLow.includes('yelmo') ||
    nameLow.includes('casco') ||
    nameLow.includes('corona') ||
    nameLow.includes('diadema') ||
    nameLow.includes('capucha') ||
    handsLow.includes('cabeza')
  ) {
    return { slot: 'head', label: 'Cabeza / Yelmo', icon: '🪖', max: 1 };
  }
  // 5. Capa / Espalda
  if (nameLow.includes('capa') || nameLow.includes('manto') || handsLow.includes('capa') || handsLow.includes('espalda')) {
    return { slot: 'cloak', label: 'Capa / Espalda', icon: '🧥', max: 1 };
  }
  // 6. Brazales / Guantes / Muñequeras
  if (nameLow.includes('brazal') || nameLow.includes('guante') || nameLow.includes('muñequera') || nameLow.includes('munequera')) {
    return { slot: 'hands_armor', label: 'Brazales / Guantes', icon: '🧤', max: 1 };
  }
  // 7. Botas / Grebas
  if (nameLow.includes('bota') || nameLow.includes('greba')) {
    return { slot: 'boots', label: 'Botas', icon: '🥾', max: 1 };
  }
  // 8. Torso / Armadura Corporal (Cota, Placas, Cuero, Túnica, Coraza)
  if (
    typeLow.includes('armadura') ||
    nameLow.includes('cota') ||
    nameLow.includes('placas') ||
    nameLow.includes('cuero') ||
    nameLow.includes('armadura') ||
    nameLow.includes('coraza') ||
    nameLow.includes('túnica') ||
    nameLow.includes('tunica') ||
    handsLow.includes('torso')
  ) {
    return { slot: 'torso', label: 'Armadura (Torso)', icon: '🦺', max: 1 };
  }
  // 9. Armas (1 Mano vs 2 Manos)
  if (typeLow.includes('arma') || typeLow.includes('artefacto') || item.atkDiceVal > 0 || item.attack > 0) {
    const isTwoHanded =
      handsLow.includes('2 mano') ||
      handsLow.includes('dos mano') ||
      propsLow.includes('2 manos') ||
      propsLow.includes('dos manos') ||
      nameLow.includes('mandoble') ||
      nameLow.includes('hacha de batalla') ||
      nameLow.includes('gran martillo') ||
      nameLow.includes('alabarda') ||
      nameLow.includes('lanza') ||
      nameLow.includes('bastón') ||
      nameLow.includes('baston') ||
      nameLow.includes('báculo') ||
      nameLow.includes('baculo') ||
      nameLow.includes('guadaña') ||
      nameLow.includes('guadana') ||
      nameLow.includes('arcabuz') ||
      (nameLow.includes('arco') && !nameLow.includes('pistola')) ||
      (nameLow.includes('ballesta') && !nameLow.includes('pistola'));
    return isTwoHanded
      ? { slot: 'weapon_2h', label: 'Arma a 2 Manos', icon: '⚔️', max: 1 }
      : { slot: 'weapon_1h', label: 'Arma a 1 Mano', icon: '🗡️', max: 1 };
  }
  // 10. Cintura / Bandolera / Herramientas
  if (nameLow.includes('bandolera') || handsLow.includes('cintura')) {
    return { slot: 'belt', label: 'Bandolera / Cintura', icon: '🎒', max: 1 };
  }
  return { slot: 'misc', label: 'Equipo / Utilidad', icon: '🧰', max: 99 };
}

// Encuentra qué objetos equipados entran en conflicto al intentar equipar `targetItem`
function findEquipConflicts(targetItem, enrichedInventory, hero = null) {
  const targetSlot = getEquipSlotInfo(targetItem);
  const currentlyEquipped = enrichedInventory.filter((it) => it.equipped && it.id !== targetItem.id && !it.isConsumable);
  const fqId = (hero?.fqHeroId || '').toLowerCase();
  const canDualWield1H = fqId === 'fq_matador' || fqId === 'fq_cazador_brujas';

  if (targetSlot.slot === 'weapon_2h') {
    // Un arma a 2 manos reemplaza cualquier arma equipada Y también el escudo
    const conflicts = currentlyEquipped.filter((it) => {
      const s = getEquipSlotInfo(it).slot;
      return s === 'weapon_1h' || s === 'weapon_2h' || s === 'shield';
    });
    return { targetSlot, conflicts, pickOneToReplace: false };
  }

  if (targetSlot.slot === 'weapon_1h') {
    if (canDualWield1H) {
      // Matador (Doble Empuñadura) y Cazador de Brujas (Pistolero) pueden llevar 2 armas a 1 mano (sin escudo)
      const eq2h = currentlyEquipped.filter((it) => getEquipSlotInfo(it).slot === 'weapon_2h');
      const eq1h = currentlyEquipped.filter((it) => getEquipSlotInfo(it).slot === 'weapon_1h');
      const eqShield = currentlyEquipped.filter((it) => getEquipSlotInfo(it).slot === 'shield');
      if (eq2h.length > 0) return { targetSlot, conflicts: [...eq2h, ...eqShield], pickOneToReplace: false };
      if (eq1h.length >= 2) return { targetSlot, conflicts: eq1h, pickOneToReplace: true };
      if (eq1h.length === 1 && eqShield.length > 0) return { targetSlot, conflicts: eqShield, pickOneToReplace: false };
      return { targetSlot, conflicts: [], pickOneToReplace: false };
    }
    // Un arma a 1 mano reemplaza cualquier arma equipada (1M o 2M), pero conserva el escudo
    const conflicts = currentlyEquipped.filter((it) => {
      const s = getEquipSlotInfo(it).slot;
      return s === 'weapon_1h' || s === 'weapon_2h';
    });
    return { targetSlot, conflicts, pickOneToReplace: false };
  }

  if (targetSlot.slot === 'shield') {
    // Un escudo reemplaza otro escudo Y también un arma a 2 manos si la llevas puesta
    const conflicts = currentlyEquipped.filter((it) => {
      const s = getEquipSlotInfo(it).slot;
      return s === 'shield' || s === 'weapon_2h';
    });
    return { targetSlot, conflicts, pickOneToReplace: false };
  }

  if (targetSlot.slot === 'ring') {
    const equippedRings = currentlyEquipped.filter((it) => getEquipSlotInfo(it).slot === 'ring');
    if (equippedRings.length >= 2) {
      return { targetSlot, conflicts: equippedRings, pickOneToReplace: true };
    }
    return { targetSlot, conflicts: [], pickOneToReplace: false };
  }

  if (targetSlot.max === 1) {
    const conflicts = currentlyEquipped.filter((it) => getEquipSlotInfo(it).slot === targetSlot.slot);
    return { targetSlot, conflicts, pickOneToReplace: false };
  }

  return { targetSlot, conflicts: [], pickOneToReplace: false };
}

// Detecta si un objeto equipado tiene una habilidad activa utilizable (ej. Báculo de Ceniza Arcana: recargar 1 hechizo sin PM 1 vez/misión)
function getItemActivePower(item) {
  if (!item || item.isConsumable) return null;
  const txt = `${item.name || ''} ${item.effectText || ''} ${item.effect || ''} ${item.traits || ''} ${(item.properties || []).join(' ')}`.toLowerCase();
  if (
    txt.includes('recargar 1 uso') ||
    txt.includes('recarga 1 uso') ||
    txt.includes('recarga hechizo') ||
    txt.includes('báculo de ceniza') ||
    txt.includes('báculo mágico') ||
    txt.includes('baculo magico')
  ) {
    return {
      kind: 'recharge_spell',
      key: `item_active_${item.id}`,
      maxPerMission: 1,
      icon: '🪄',
      label: 'Recargar 1 Hechizo sin PM',
      badge: '1 vez por misión',
    };
  }
  if (txt.includes('robo de vida') || txt.includes('recuperas 1 punto de cuerpo')) {
    return {
      kind: 'heal_1pc',
      key: `item_active_${item.id}`,
      maxPerMission: null,
      icon: '🩸',
      label: 'Activar Robo de Vida (+1 PC al abatir)',
      badge: '1 vez por combate',
    };
  }
  if (
    txt.includes('1 vez por misión') ||
    txt.includes('1 vez por mision') ||
    txt.includes('1 vez por reto') ||
    txt.includes('una vez por misión') ||
    txt.includes('una vez por mision') ||
    txt.includes('una vez por reto')
  ) {
    return {
      kind: 'generic_once',
      key: `item_active_${item.id}`,
      maxPerMission: 1,
      icon: '⚡',
      label: 'Activar Habilidad de Equipo',
      badge: '1 vez por misión',
    };
  }
  return null;
}

// Verifica si un héroe (por su nivel y clase oficial de FetenQuest 4.1) puede equipar un objeto según sus restricciones
function checkCanEquip(item, heroOrClassId) {
  const heroObj = typeof heroOrClassId === 'object' && heroOrClassId !== null ? heroOrClassId : { classId: heroOrClassId };
  // 0. Verificar restricción de nivel del héroe (Armas, Armaduras, Accesorios, Artefactos)
  const lvlCheck = checkItemLevelRequirement(item, heroObj);
  if (!lvlCheck.ok) {
    return {
      ok: false,
      levelLocked: true,
      minLevel: lvlCheck.minLevel,
      reason: `Requiere Nv. ${lvlCheck.minLevel} (eres Nv. ${lvlCheck.heroLevel})`,
    };
  }
  const fqId = (heroObj.fqHeroId || '').toLowerCase();
  const classId = (heroObj.classId || '').toLowerCase();
  const className = (heroObj.className || '').toLowerCase();
  const txt = `${item.traits || ''} ${item.restriction || ''} ${item.usableBy || ''} ${(item.properties || []).join(' ')}`.toLowerCase();

  // Caso especial: Estrella del Blood Bowl no puede equipar armas convencionales ni escudo
  if (fqId === 'fq_bloodbowl' || className.includes('blood bowl')) {
    const slot = getEquipSlotInfo(item).slot;
    const isBall = `${item.name || ''}`.toLowerCase().includes('balón') || `${item.name || ''}`.toLowerCase().includes('balon');
    if (!isBall && (slot === 'weapon_1h' || slot === 'weapon_2h' || slot === 'shield')) {
      return { ok: false, reason: 'Estrella del Blood Bowl no usa armas ni escudo' };
    }
  }

  if (!txt.trim()) return { ok: true, reason: 'Compatible con tu clase' };

  const isMago = fqId === 'fq_mago' || (classId === 'mago' && !fqId);
  const isBrujo = fqId === 'fq_brujo' || (classId === 'brujo' && !fqId && !className.includes('caos'));
  const isOrco = fqId === 'fq_orco' || className.includes('orco');
  const isSacerdote = fqId === 'fq_sacerdote' || className.includes('sacerdote') || classId === 'clerigo';
  const isHerrero = fqId === 'fq_herrero_runico' || className.includes('herrero');
  const isEnano = fqId === 'fq_enano' || className.includes('enano');
  const isMatador = fqId === 'fq_matador' || className.includes('matador');
  const isLadron = fqId === 'fq_ladron' || className.includes('ladrón') || className.includes('ladron');
  const isPicaro = fqId === 'fq_picaro' || className.includes('pícaro') || className.includes('picaro') || (classId === 'picaro' && !isLadron);
  const isDruida = fqId === 'fq_druida' || className.includes('druida') || classId === 'druida';
  const isCazadorBrujas = fqId === 'fq_cazador_brujas' || className.includes('cazador de brujas');
  const isCazador = (fqId === 'fq_cazador' || (className.includes('cazador') && !isCazadorBrujas));
  const isExplorador = fqId === 'fq_explorador' || className.includes('explorador');
  const isElfo = fqId === 'fq_elfo' || className.includes('elfo');
  const isBerserker = fqId === 'fq_berserker' || className.includes('berserker');
  const isOgro = fqId === 'fq_ogro' || className.includes('ogro');
  const isGuerreroCaos = fqId === 'fq_guerrero_caos' || className.includes('guerrero del caos');
  const isSmallHero = isEnano || isHerrero || isMatador;

  // 1. Exclusivas ("EXCLUSIVA: Solo ...")
  if (txt.includes('solo mago') && !isMago) {
    return { ok: false, reason: 'Exclusivo de Mago / Maga' };
  }
  if (txt.includes('solo brujo') && !isBrujo) {
    return { ok: false, reason: 'Exclusivo de Brujo / Bruja' };
  }
  if (txt.includes('solo orco') && !isOrco) {
    return { ok: false, reason: 'Exclusivo de Orco' };
  }
  if ((txt.includes('solo pícaro') || txt.includes('solo picaro')) && !isPicaro && !isLadron) {
    return { ok: false, reason: 'Exclusivo de Pícaro o Ladrón' };
  }
  if (txt.includes('exclusivo estrella del blood bowl') && fqId !== 'fq_bloodbowl') {
    return { ok: false, reason: 'Exclusivo de Estrella del Blood Bowl' };
  }

  // 2. Prohibiciones oficiales de FetenQuest 4.1
  if (txt.includes('no mago') && isMago) {
    return { ok: false, reason: 'El Mago no puede equipar este objeto' };
  }
  if (txt.includes('no orco') && isOrco) {
    return { ok: false, reason: 'El Orco no puede equipar este objeto' };
  }
  if ((txt.includes('no sacerdote') || txt.includes('sin filo')) && isSacerdote) {
    return { ok: false, reason: 'El Sacerdote de Sigmar solo usa armas contundentes' };
  }
  if (txt.includes('no herrero') && isHerrero) {
    return { ok: false, reason: 'El Herrero Rúnico no puede equipar este objeto' };
  }
  if ((txt.includes('no ladrón') || txt.includes('no ladron')) && isLadron) {
    return { ok: false, reason: 'El Ladrón no puede equipar este objeto' };
  }
  if ((txt.includes('no pícaro') || txt.includes('no picaro')) && isPicaro) {
    return { ok: false, reason: 'El Pícaro no puede equipar este objeto' };
  }
  if (txt.includes('no matador') && isMatador) {
    return { ok: false, reason: 'El Matador no usa armadura ni escudo' };
  }
  if (txt.includes('no druida') && isDruida) {
    return { ok: false, reason: 'El Druida no usa equipo metálico ni armas de pólvora' };
  }
  if (txt.includes('no cazador de brujas') && isCazadorBrujas) {
    return { ok: false, reason: 'El Cazador de Brujas no puede equipar este objeto' };
  }
  if (txt.includes('no cazador,') || txt.endsWith('no cazador.')) {
    if (isCazador) return { ok: false, reason: 'El Cazador no puede equipar esta armadura pesada' };
  }
  if (txt.includes('no explorador') && isExplorador) {
    return { ok: false, reason: 'El Explorador no usa Armadura de Placas' };
  }
  if (txt.includes('no elfo') && isElfo) {
    return { ok: false, reason: 'El Elfo no usa armas de pólvora' };
  }
  if (txt.includes('no berserker') && isBerserker) {
    return { ok: false, reason: 'El Berserker no usa armas a distancia' };
  }
  if (txt.includes('no ogro') && isOgro) {
    return { ok: false, reason: 'El Ogro no usa armas a distancia' };
  }
  if (txt.includes('no guerrero caos') && isGuerreroCaos) {
    return { ok: false, reason: 'El Guerrero del Caos no usa arcos/ballestas' };
  }
  if ((txt.includes('no pequeños') || txt.includes('no utilizable por miniaturas pequeñas')) && isSmallHero) {
    return { ok: false, reason: 'Demasiado grande para miniaturas Pequeñas (Enano/Herrero/Matador)' };
  }

  return { ok: true, reason: 'Compatible con tu clase' };
}

export default function PlayerMobileView({ initialPlayerParam }) {
  const [heroId, setHeroId] = useState(initialPlayerParam);
  const [hero, setHero] = useState(null);
  const [allHeroes, setAllHeroes] = useState([]);
  const [tab, setTab] = useState('hero'); // 'hero' | 'gear' | 'skills' | 'guide'
  const [gearSubTab, setGearSubTab] = useState('equipped'); // 'equipped' | 'consumables' | 'backpack'
  const [liveAlert, setLiveAlert] = useState(null);
  const [loading, setLoading] = useState(true);
  // Cooldowns (turnos restantes) y Usos por Misión de habilidades del jugador
  const [cooldowns, setCooldowns] = useState({});
  const [usesLeft, setUsesLeft] = useState({});
  const [actionToast, setActionToast] = useState(null);
  const [levelUpModal, setLevelUpModal] = useState(null);
  const [rechargePickerOpen, setRechargePickerOpen] = useState(false);
  const [allyTargetId, setAllyTargetId] = useState('');
  const [tradeItemId, setTradeItemId] = useState(null);
  const [equipConfirmModal, setEquipConfirmModal] = useState(null); // { item, targetSlot, conflicts, pickOneToReplace }
  const [itemSpellRechargeModal, setItemSpellRechargeModal] = useState(null); // { item, power }
  const [lastActionUndo, setLastActionUndo] = useState(null); // Snapshot para revertir activaciones accidentales con sus penalizaciones
  // Estados interactivos de entrada a Ciudad (Vampiro: Sed de Sangre en Posada; Caos/No-Muerto: Guardia; Matador: 20 MO)
  const [citySpecialCheck, setCitySpecialCheck] = useState({ status: 'pending', logs: [], huntedBeasts: false });
  const [tradeTargetId, setTradeTargetId] = useState('');
  const [craftRollInput, setCraftRollInput] = useState('');
  const [craftOutcome, setCraftOutcome] = useState(null);
  const [windsResult, setWindsResult] = useState(null);
  const [spellRepeats, setSpellRepeats] = useState({});
  const [cityOpen, setCityOpen] = useState(false);
  const [cityModeMobile, setCityModeMobile] = useState('relaxed');
  const [cityVisitId, setCityVisitId] = useState(0);
  const [cityPhase, setCityPhase] = useState('gate'); // 'gate' | 'event' | 'districts'

  // Reiniciar el estado de guardia/expulsión SIEMPRE que la Ciudad se cierre o se vuelva a abrir (nueva visita)
  useEffect(() => {
    setCitySpecialCheck({ status: 'pending', logs: [], huntedBeasts: false });
  }, [cityOpen, cityVisitId]);
  const [arrivalStory, setArrivalStory] = useState('');
  const [personalCityEvent, setPersonalCityEvent] = useState(null);
  const [personalEventOutcome, setPersonalEventOutcome] = useState('');
  const lastCityVisitIdRef = useRef(0);
  const [cityContracts, setCityContracts] = useState([]);
  const [contractVotes, setContractVotes] = useState({});
  const [mobileCitySection, setMobileCitySection] = useState('posada'); // 'posada' | 'herreria' | 'alquimista' | 'gremio' | 'banco'
  const [mobileBankAmt, setMobileBankAmt] = useState(50);
  const [activePuzzle, setActivePuzzle] = useState(null);
  const dismissedPuzzleIdsRef = useRef(new Set());
  const [initiativeBanner, setInitiativeBanner] = useState(null);
  const [deathSaves, setDeathSaves] = useState({ successes: 0, failures: 0, lastRoll: null });
  const [mobileInboxQueue, setMobileInboxQueue] = useState([]);
  const [inboxHistoryOpen, setInboxHistoryOpen] = useState(false);
  const seenInboxIdsRef = useRef(new Set());
  const inboxInitializedForHeroRef = useRef(null);
  const localWriteLockUntilRef = useRef(0);
  const lastVersionRef = useRef(null);
  const prevStateRef = useRef({ level: null, invCount: null, gold: null, maxPC: null, maxPM: null });
  const mainScrollRef = useRef(null);

  const fetchLatest = async () => {
    try {
      const res = await fetch('/api/heroes', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      const list = data.heroes || [];
      const versionChanged = data.version === undefined || data.version !== lastVersionRef.current;

      if (versionChanged) {
        lastVersionRef.current = data.version;
        setAllHeroes(list);
      }

      if (heroId && heroId !== 'new' && heroId !== 'lobby') {
        const found = list.find((h) => h.id === heroId);
        // No sobrescribir el estado local mientras un guardado del jugador esté en curso (evita resets al refrescar)
        if (found && versionChanged && Date.now() >= localWriteLockUntilRef.current) {
          // Detectar subida de rango enviada por el DM
          const prev = prevStateRef.current;
          if (prev.level !== null && found.level > prev.level) {
            const hCls = CLASSES.find((c) => c.id === found.classId);
            const lvlInfo = LEVEL_TABLE.find((l) => l.level === found.level);
            const unlockedFeatures = [];
            for (let lv = prev.level + 1; lv <= found.level; lv += 1) {
              if (hCls?.progression?.[lv]) {
                unlockedFeatures.push({ level: lv, text: hCls.progression[lv] });
              }
            }
            setLevelUpModal({
              oldLevel: prev.level,
              newLevel: found.level,
              tier: lvlInfo?.tier || '',
              pcGain: prev.maxPC !== null ? Math.max(0, found.maxPC - prev.maxPC) : (hCls?.pcPerLevel || 0),
              pmGain: prev.maxPM !== null ? Math.max(0, found.maxPM - prev.maxPM) : (hCls?.pmPerLevel || 0),
              profBonus: found.profBonus,
              unlockedFeatures,
              subclass: found.level >= 3 && prev.level < 3 ? found.subclass : null,
            });
          }

          // Sincronizar cooldowns y usos persistidos en el héroe (para que no se reseteen al salir o refrescar)
          if (found.cooldowns && typeof found.cooldowns === 'object') {
            setCooldowns(found.cooldowns);
          }
          if (found.usesLeft && typeof found.usesLeft === 'object') {
            setUsesLeft(found.usesLeft);
          }
          if (found.spellRepeats && typeof found.spellRepeats === 'object') {
            setSpellRepeats(found.spellRepeats);
          }
          // Detectar mensajes nuevos del DM en hero.inbox (Botín exacto, Tesoros, Eventos, Viajes, Trampas)
          if (Array.isArray(found.inbox) && found.inbox.length > 0) {
            if (inboxInitializedForHeroRef.current !== found.id) {
              inboxInitializedForHeroRef.current = found.id;
              let storedSeen = [];
              try {
                storedSeen = JSON.parse(localStorage.getItem(`hq_seen_inbox_${found.id}`) || '[]');
              } catch {
                storedSeen = [];
              }
              const sSet = new Set(storedSeen);
              // Si es primera carga y no hay historial previo, solo mostrar mensajes recientes (<15s) y marcar antiguos como vistos
              const now = Date.now();
              const fresh = [];
              found.inbox.forEach((msg) => {
                if (!sSet.has(msg.uid)) {
                  if (now - (msg.ts || 0) < 20000) {
                    fresh.push(msg);
                  }
                  sSet.add(msg.uid);
                }
              });
              seenInboxIdsRef.current = sSet;
              try {
                localStorage.setItem(`hq_seen_inbox_${found.id}`, JSON.stringify([...sSet].slice(-60)));
              } catch {}
              if (fresh.length > 0) {
                setMobileInboxQueue((q) => [...q, ...fresh.reverse()]);
              }
            } else {
              const unseen = found.inbox.filter((msg) => !seenInboxIdsRef.current.has(msg.uid));
              if (unseen.length > 0) {
                unseen.forEach((m) => seenInboxIdsRef.current.add(m.uid));
                try {
                  localStorage.setItem(
                    `hq_seen_inbox_${found.id}`,
                    JSON.stringify([...seenInboxIdsRef.current].slice(-60))
                  );
                } catch {}
                setMobileInboxQueue((q) => [...q, ...unseen.reverse()]);
              }
            }
          } else if (inboxInitializedForHeroRef.current !== found.id) {
            inboxInitializedForHeroRef.current = found.id;
          }

          prevStateRef.current = {
            level: found.level,
            invCount: found.inventory?.length || 0,
            gold: found.gold,
            maxPC: found.maxPC,
            maxPM: found.maxPM,
          };
          setHero(found);
        }

        // Revisar si el DM abrió o cerró la Ciudad para los celulares
        try {
          const iRes = await fetch('/api/initiative', { cache: 'no-store' });
          if (iRes.ok) {
            const iData = await iRes.json();
            setInitiativeBanner(iData?.enabled ? iData : null);
          }
        } catch {
          // ignore initiative polling errors
        }

        try {
          const cRes = await fetch('/api/city-mode', { cache: 'no-store' });
          if (cRes.ok) {
            const cData = await cRes.json();
            const isOpen = Boolean(cData.cityOpen);
            const serverVisitId = Number(cData.visitId || 0);
            const serverMode = cData.cityMode || 'relaxed';
            setCityOpen(isOpen);
            setCityModeMobile(serverMode);
            if (!isOpen) {
              // El DM cerró la ciudad: limpiar estado para la próxima vez que la abra
              lastCityVisitIdRef.current = 0;
              setCityVisitId(0);
            } else if (serverVisitId && serverVisitId !== lastCityVisitIdRef.current) {
              lastCityVisitIdRef.current = serverVisitId;
              setCityVisitId(serverVisitId);
              // Verificar si ESTE héroe ya entró durante esta misma apertura de Ciudad
              let alreadyEntered = false;
              try {
                alreadyEntered =
                  localStorage.getItem(`hq_city_entered_${heroId}`) === String(serverVisitId);
              } catch {
                // ignore
              }
              if (alreadyEntered) {
                setCityPhase('districts');
              } else {
                setCityPhase('gate');
                setPersonalCityEvent(null);
                setPersonalEventOutcome('');
                setArrivalStory(
                  generatePersonalCityArrival(found || hero, serverMode)
                );
              }
            }
            if (isOpen) {
              const ctRes = await fetch('/api/contracts', { cache: 'no-store' });
              if (ctRes.ok) {
                const ctData = await ctRes.json();
                setCityContracts(ctData.contracts || []);
                setContractVotes(ctData.votes || {});
              }
            }
          }
        } catch {
          // ignore
        }

        // Revisar si el DM envió un Puzzle interactivo nuevo a este héroe
        try {
          const pRes = await fetch(`/api/puzzles?heroId=${encodeURIComponent(heroId)}`, { cache: 'no-store' });
          if (pRes.ok) {
            const pData = await pRes.json();
            const incoming = pData.activePuzzle;
            if (incoming && !dismissedPuzzleIdsRef.current.has(incoming.instanceId)) {
              setActivePuzzle((curr) =>
                curr?.instanceId === incoming.instanceId ? curr : incoming
              );
            }
          }
        } catch {
          // ignore
        }
      }
    } catch {
      // ignore offline hiccup
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLatest();
    const timer = setInterval(fetchLatest, 2000);
    return () => clearInterval(timer);
  }, [heroId]);

  const pushHeroUpdate = async (updatedHero) => {
    localWriteLockUntilRef.current = Date.now() + 3000;
    setHero(updatedHero);
    prevStateRef.current = {
      level: updatedHero.level,
      invCount: updatedHero.inventory?.length || 0,
      gold: updatedHero.gold,
      maxPC: updatedHero.maxPC,
      maxPM: updatedHero.maxPM,
    };
    try {
      const res = await fetch('/api/heroes/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hero: updatedHero }),
      });
      if (res.ok) {
        const d = await res.json();
        if (d?.version) lastVersionRef.current = d.version;
      }
    } catch {
      // ignore
    } finally {
      localWriteLockUntilRef.current = Date.now() + 800;
    }
  };

  const handleMobileCreateHero = async (newHero) => {
    try {
      await fetch('/api/heroes/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hero: newHero }),
      });
      localStorage.setItem('hq_my_hero_id', newHero.id);
    } catch {
      // ignore
    }
    const url = new URL(window.location.href);
    url.searchParams.set('player', newHero.id);
    window.history.replaceState({}, '', url.toString());
    prevStateRef.current = {
      level: newHero.level,
      invCount: newHero.inventory?.length || 0,
      gold: newHero.gold,
    };
    setHero(newHero);
    setHeroId(newHero.id);
  };

  // MODO CREACIÓN DE PERSONAJE DESDE EL CELULAR (?player=new)
  if (heroId === 'new') {
    return (
      <div className="min-h-screen bg-[#0f141e] text-slate-100 p-3 sm:p-6 max-w-4xl mx-auto space-y-4">
        <div className="grimoire-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
              HeroQuest: Crónicas del Abismo · Jugador Móvil
            </div>
            <h1 className="font-display text-xl font-black text-amber-200">
              Crea tu Héroe Personalizado
            </h1>
          </div>
          {allHeroes.length > 0 && (
            <button
              onClick={() => setHeroId('lobby')}
              className="px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-xs text-amber-300 font-bold cursor-pointer"
            >
              Ya tengo Héroe ({allHeroes.length})
            </button>
          )}
        </div>

        <CharacterForge
          heroes={allHeroes}
          setHeroes={() => {}}
          mobileCreateOnly
          onHeroCreatedMobile={handleMobileCreateHero}
        />
      </div>
    );
  }

  // LOBBY DE BIENVENIDA AL ESCANEAR EL QR (?player=lobby)
  if (heroId === 'lobby' || (!loading && !hero)) {
    return (
      <div className="min-h-screen bg-[#0f141e] text-slate-100 p-5 max-w-md mx-auto flex flex-col justify-center space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-block px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-[11px] font-extrabold uppercase tracking-widest text-amber-300">
            HeroQuest · Crónicas del Abismo
          </div>
          <h1 className="font-display text-3xl font-black text-white">
            ¡Bienvenido, Aventurero!
          </h1>
          <p className="text-xs text-slate-400">
            Elige si quieres forjar un personaje nuevo o entrar a tu hoja ya creada en la mesa.
          </p>
        </div>

        {/* Opción 1: Crear Personaje Nuevo */}
        <button
          onClick={() => setHeroId('new')}
          className="w-full py-4 px-5 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-white font-display font-black text-base flex items-center justify-center gap-2.5 cursor-pointer shadow-xl transition"
        >
          <UserPlus className="w-5 h-5" /> ✨ Crear Personaje Nuevo
        </button>

        {/* Opción 2: Elegir Personaje Existente */}
        <div className="space-y-2.5">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center justify-between px-1">
            <span>🛡️ Elegir Personaje Existente</span>
            <span className="text-amber-300">{allHeroes.length} en mesa</span>
          </div>

          {allHeroes.length === 0 ? (
            <div className="p-5 rounded-2xl grimoire-panel border-slate-800 text-center text-xs text-slate-400">
              Aún no hay personajes creados en esta campaña. Pulsa <strong>Crear Personaje Nuevo</strong> arriba para empezar.
            </div>
          ) : (
            <div className="space-y-2.5">
              {allHeroes.map((h) => (
                <button
                  key={h.id}
                  onClick={() => {
                    const url = new URL(window.location.href);
                    url.searchParams.set('player', h.id);
                    window.history.replaceState({}, '', url.toString());
                    setHeroId(h.id);
                    setHero(h);
                  }}
                  className="w-full p-4 rounded-2xl grimoire-panel border-slate-700 hover:border-amber-400 text-left flex items-center justify-between cursor-pointer transition"
                >
                  <div>
                    <div className="font-display font-bold text-lg text-amber-200">{h.name}</div>
                    <div className="text-xs text-slate-400">
                      {h.raceName} · {h.className} · Nv.{h.level}
                    </div>
                  </div>
                  <span className="px-3.5 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-extrabold text-xs shrink-0">
                    Elegir →
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (loading || !hero) {
    return (
      <div className="min-h-screen bg-[#0d0a0c] text-amber-200 flex items-center justify-center">
        <div className="text-center space-y-2">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-amber-400" />
          <p className="font-display text-sm">Conectando con la mesa del DM...</p>
        </div>
      </div>
    );
  }

  const clsData = CLASSES.find((c) => c.id === hero.classId);
  const raceData = RACES.find((r) => r.id === hero.raceId);
  const nextLvl = LEVEL_TABLE.find((l) => l.level === hero.level + 1);
  const hasFragileMind = (hero.flaws || []).some((f) => f.id === 'fragil_mente');
  const isShock = (hero.currentPM ?? hero.maxPM) <= (hasFragileMind ? 1 : 0);

  // Efectos activos (Buffs / Debuffs) + CÁLCULO REAL DE EQUIPO EQUIPADO (Armas, Armaduras, Escudos, Accesorios)
  const activeEffects = hero.activeEffects || [];
  const usedSpells = hero.usedSpells || [];
  const atkMod = activeEffects.reduce((acc, ef) => acc + (ef.attackMod || 0), 0);
  const defMod = activeEffects.reduce((acc, ef) => acc + (ef.defendMod || 0), 0);
  const spdMod = activeEffects.reduce((acc, ef) => acc + (ef.speedMod || 0), 0);

  const equippedItems = (hero.inventory || []).filter((it) => it && it.equipped);
  let equipWeaponMaxDC = 0;
  let equipAtkBonus = 0;
  let equipDefBonus = 0;
  let equipMovBonus = 0;
  let equipPCBonus = 0;
  let equipPMBonus = 0;

  equippedItems.forEach((it) => {
    const rawDice = String(it.dice || '');
    const rawText = `${it.name || ''} ${rawDice} ${it.effect || ''} ${it.traits || ''} ${it.notes || ''}`.toLowerCase();
    // Arma equipada: sustituye dados de ataque base si es mayor (ej. Espada Ancha 3 DC, Hacha Batalla 4 DC)
    if (it.type === 'Arma' || /\b\d+\s*dc\b/i.test(rawDice)) {
      const mAtk = it.attack ? Number(it.attack) : Number((rawDice.match(/(\d+)\s*dc/i) || [])[1] || 0);
      if (mAtk > equipWeaponMaxDC) equipWeaponMaxDC = mAtk;
    }
    // Bono explícito de ataque (+1 At / +1 DC) en accesorios o mejoras
    if (it.type !== 'Arma') {
      const mAtkPlus = rawText.match(/\+(\d+)\s*(dc\s*ataque|ataque|at\b)/i);
      if (mAtkPlus) equipAtkBonus += Number(mAtkPlus[1]);
    }
    // Defensa de Armaduras / Escudos / Yelmos / Accesorios (+1 Def, +2 Def)
    if (it.defense) {
      equipDefBonus += Number(it.defense);
    } else {
      const mDef = rawDice.match(/\+(\d+)\s*(def|defensa)/i) || rawText.match(/\+(\d+)\s*(dc\s*def|dado.*defensa|def\b)/i);
      if (mDef) equipDefBonus += Number(mDef[1]);
    }
    // Bonos o penalizaciones de Movimiento (+1 Mov, -2 casillas)
    const mMovPlus = rawText.match(/\+(\d+)\s*(mov|casilla)/i);
    if (mMovPlus) equipMovBonus += Number(mMovPlus[1]);
    const mMovMinus = rawText.match(/-(\d+)\s*(mov|casilla)/i);
    if (mMovMinus) equipMovBonus -= Number(mMovMinus[1]);
    // Bonos de PC / PM en accesorios
    const mPC = rawText.match(/\+(\d+)\s*pc\b/i);
    if (mPC && it.type !== 'Poción' && it.type !== 'Consumible') equipPCBonus += Number(mPC[1]);
    const mPM = rawText.match(/\+(\d+)\s*pm\b/i);
    if (mPM && it.type !== 'Poción' && it.type !== 'Consumible') equipPMBonus += Number(mPM[1]);
  });

  const baseAttack = hero.attackDice || clsData?.baseAttackDice || 2;
  const effectiveAttack = Math.max(1, Math.max(baseAttack, equipWeaponMaxDC) + equipAtkBonus + atkMod);
  const effectiveDefend = Math.max(0, (hero.defendDice || clsData?.baseDefendDice || 2) + equipDefBonus + defMod);
  const effectiveSpeed = Math.max(1, (hero.speed || 8) + equipMovBonus + spdMod);
  const effectiveMaxPC = Math.max(1, (hero.maxPC || 6) + equipPCBonus);
  const effectiveMaxPM = Math.max(0, (hero.maxPM || 3) + equipPMBonus);

  // Conteo real de piezas de Armadura Metálica (Hierro/Acero) y bonos a Vientos de la Magia
  const enrichedEquippedForMagic = (hero.inventory || [])
    .filter((it) => it && it.equipped)
    .map(enrichGearItem);
  const metallicArmorCount = enrichedEquippedForMagic.filter((it) => {
    const txt = `${it.material || ''} ${(it.properties || []).join(' ')} ${it.effectText || ''}`.toLowerCase();
    const isNonMetal = txt.includes('no metálica') || txt.includes('no metalica') || txt.includes('mithril') || txt.includes('aleación rúnica');
    if (isNonMetal) return false;
    return txt.includes('armadura metálica') || txt.includes('armadura metalica') || txt.includes('metal pesado');
  }).length;
  const windsBonusFromGear = enrichedEquippedForMagic.reduce((sum, it) => {
    const txt = `${it.dice || ''} ${(it.properties || []).join(' ')} ${it.effectText || ''}`.toLowerCase();
    const m = txt.match(/\+(\d+)\s*(?:automático a todas tus tiradas de )?vientos/);
    return sum + (m ? Number(m[1]) : 0);
  }, 0);

  const showToast = (msg) => {
    setActionToast(msg);
    setTimeout(() => setActionToast(null), 3000);
  };

  // Guarda un snapshot exacto del héroe antes de activar habilidades/hechizos/armas para poder deshacer cualquier clic accidental
  const saveUndoSnapshot = (label) => {
    if (!hero) return;
    setLastActionUndo({
      label,
      prevPC: hero.currentPC ?? effectiveMaxPC,
      prevPM: hero.currentPM ?? effectiveMaxPM,
      prevUsedSpells: [...(hero.usedSpells || [])],
      prevSpellRepeats: { ...(spellRepeats || {}) },
      prevUsesLeft: { ...(usesLeft || {}) },
      prevCooldowns: { ...(cooldowns || {}) },
      prevActiveEffects: [...(hero.activeEffects || [])],
    });
  };

  const undoLastAction = async () => {
    if (!lastActionUndo || !hero) return;
    const snap = lastActionUndo;
    setUsesLeft(snap.prevUsesLeft);
    setSpellRepeats(snap.prevSpellRepeats);
    setCooldowns(snap.prevCooldowns);
    setMobileInboxQueue([]);
    await pushHeroUpdate({
      ...hero,
      currentPC: snap.prevPC,
      currentPM: snap.prevPM,
      usedSpells: snap.prevUsedSpells,
      spellRepeats: snap.prevSpellRepeats,
      usesLeft: snap.prevUsesLeft,
      cooldowns: snap.prevCooldowns,
      activeEffects: snap.prevActiveEffects,
    });
    setLastActionUndo(null);
    showToast(`↩️ Deshecho: "${snap.label}" (usos, PC/PM y penalizaciones revertidos).`);
  };

  const notifyDMAction = async (payload) => {
    try {
      await fetch('/api/actions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: {
            heroId: hero.id,
            heroName: hero.name,
            heroClass: hero.className,
            ...payload,
          },
        }),
      });
    } catch {
      // ignore
    }
  };

  const toggleEquipItem = (itemId) => {
    const enrichedInv = (hero.inventory || []).map(enrichGearItem);
    const target = enrichedInv.find((it) => it.id === itemId);
    if (!target) return;

    // 1. Si ya está equipado -> guardarlo en la mochila directamente
    if (target.equipped) {
      const nextInv = (hero.inventory || []).map((it) =>
        it.id === itemId ? { ...it, equipped: false } : it
      );
      pushHeroUpdate({ ...hero, inventory: nextInv });
      showToast(`📦 Guardado en mochila: ${target.name}`);
      return;
    }

    // 2. Verificar restricciones oficiales de clase antes de equipar
    const compat = checkCanEquip(target, hero);
    if (!compat.ok) {
      showToast(`⚠️ No puedes equipar ${target.name}: ${compat.reason}`);
      return;
    }

    // 3. Verificar conflictos de ranuras (arma 1M/2M, escudo, torso, cabeza, capa, 2 anillos, 1 amuleto)
    const { targetSlot, conflicts, pickOneToReplace } = findEquipConflicts(target, enrichedInv, hero);
    if (conflicts.length > 0) {
      setEquipConfirmModal({
        item: target,
        targetSlot,
        conflicts,
        pickOneToReplace,
      });
      return;
    }

    // 4. Ranura libre -> equipar de inmediato
    const nextInv = (hero.inventory || []).map((it) =>
      it.id === itemId ? { ...it, equipped: true } : it
    );
    pushHeroUpdate({ ...hero, inventory: nextInv });
    showToast(`✅ Equipado (${targetSlot.label}): ${target.name}`);
  };

  const confirmReplaceEquip = (removeIds = []) => {
    if (!equipConfirmModal?.item) return;
    const removeSet = new Set(removeIds);
    const newItemId = equipConfirmModal.item.id;
    const nextInv = (hero.inventory || []).map((it) => {
      if (it.id === newItemId) return { ...it, equipped: true };
      if (removeSet.has(it.id)) return { ...it, equipped: false };
      return it;
    });
    pushHeroUpdate({ ...hero, inventory: nextInv });
    showToast(`🔄 Equipado: ${equipConfirmModal.item.name}`);
    setEquipConfirmModal(null);
  };

  // Activa la habilidad especial de un arma/objeto equipado (respetando límite de 1 vez por misión)
  const triggerEquippedItemPower = async (item, power) => {
    if (!item || !power) return;
    const rem = power.maxPerMission !== null
      ? (usesLeft[power.key] !== undefined ? usesLeft[power.key] : power.maxPerMission)
      : null;

    if (rem !== null && rem <= 0) {
      showToast(`⚠️ Ya usaste la habilidad de ${item.name} en esta misión (0/${power.maxPerMission}).`);
      return;
    }

    if (power.kind === 'recharge_spell') {
      const spentFq = Object.entries(spellRepeats || {}).filter(([, cnt]) => Number(cnt) > 0);
      const spentClassic = Array.isArray(hero.usedSpells) ? hero.usedSpells : [];
      if (spentFq.length === 0 && spentClassic.length === 0) {
        showToast('✨ Todos tus hechizos están al máximo todavía (no se gastó el uso del arma).');
        return;
      }
      setItemSpellRechargeModal({ item, power });
      return;
    }

    if (power.kind === 'heal_1pc') {
      const curPC = hero.currentPC ?? effectiveMaxPC;
      if (curPC >= effectiveMaxPC) {
        showToast('❤️ Ya tienes todos tus Puntos de Cuerpo al máximo.');
        return;
      }
      saveUndoSnapshot(`${item.name} (+1 PC)`);
      const nextPC = Math.min(effectiveMaxPC, curPC + 1);
      await pushHeroUpdate({ ...hero, currentPC: nextPC });
      notifyDMAction({
        kind: 'item_power',
        title: `${item.name}: +1 PC`,
        detail: `${hero.name} activó ${item.name} y recuperó +1 PC (${nextPC}/${effectiveMaxPC}).`,
      });
      showToast(`🩸 ${item.name}: recuperaste +1 PC (${nextPC}/${effectiveMaxPC}).`);
      return;
    }

    saveUndoSnapshot(`Habilidad de ${item.name}`);
    const nextUses = power.maxPerMission !== null ? { ...usesLeft, [power.key]: Math.max(0, rem - 1) } : usesLeft;
    if (power.maxPerMission !== null) setUsesLeft(nextUses);
    await pushHeroUpdate({ ...hero, usesLeft: nextUses });
    notifyDMAction({
      kind: 'item_power',
      title: `Habilidad de ${item.name}`,
      detail: `${hero.name} activó la habilidad de ${item.name} (${power.badge}).`,
    });
    showToast(`⚡ Activada habilidad de ${item.name} (${power.badge}).`);
  };

  const executeItemSpellRecharge = async (mode, spellKey, displayName) => {
    if (!itemSpellRechargeModal) return;
    const { item, power } = itemSpellRechargeModal;
    saveUndoSnapshot(`${item.name}: Recargar ${displayName}`);
    const rem = usesLeft[power.key] !== undefined ? usesLeft[power.key] : (power.maxPerMission || 1);
    const nextUses = { ...usesLeft, [power.key]: Math.max(0, rem - 1) };
    setUsesLeft(nextUses);

    if (mode === 'fq') {
      const cur = Number(spellRepeats[spellKey] || 0);
      const nextRep = { ...spellRepeats, [spellKey]: Math.max(0, cur - 1) };
      const lastUsedTag = `${spellKey}_${Math.max(0, cur - 1)}`;
      const nextUsed = (hero.usedSpells || []).filter((id) => id !== lastUsedTag);
      setSpellRepeats(nextRep);
      await pushHeroUpdate({ ...hero, usesLeft: nextUses, spellRepeats: nextRep, usedSpells: nextUsed });
    } else {
      const nextUsed = (hero.usedSpells || []).filter((id) => id !== spellKey);
      await pushHeroUpdate({ ...hero, usesLeft: nextUses, usedSpells: nextUsed });
    }

    notifyDMAction({
      kind: 'item_power',
      title: `${item.name}: Recarga sin PM`,
      detail: `${hero.name} usó ${item.name} (1/misión) para recargar 1 uso de "${displayName}" sin gastar PM.`,
    });
    showToast(`🪄 ¡${displayName} recargado (+1 uso sin gastar PM)! (${item.name}: 0/1 esta misión)`);
    setItemSpellRechargeModal(null);
  };

  const transferItemToAlly = async (itemId, targetId) => {
    if (!targetId) return;
    try {
      const res = await fetch('/api/heroes/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromHeroId: hero.id,
          toHeroId: targetId,
          itemId,
        }),
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.ok && data.fromHero) {
        setHero(data.fromHero);
        prevStateRef.current = {
          level: data.fromHero.level,
          invCount: data.fromHero.inventory?.length || 0,
          gold: data.fromHero.gold,
          maxPC: data.fromHero.maxPC,
          maxPM: data.fromHero.maxPM,
        };
        setTradeItemId(null);
        showToast(`🤝 Le pasaste "${data.itemName}" a ${data.toHeroName}`);
      }
    } catch {
      showToast('❌ No se pudo transferir el objeto. Intenta de nuevo.');
    }
  };

  const removeEffect = (effectId) => {
    pushHeroUpdate({
      ...hero,
      activeEffects: activeEffects.filter((ef) => ef.id !== effectId),
    });
  };

  const addQuickDebuff = (preset) => {
    const nextEffects = [...activeEffects.filter((e) => e.id !== preset.id), preset];
    pushHeroUpdate({ ...hero, activeEffects: nextEffects });
    showToast(`Estado aplicado: ${preset.label}`);
  };

  const consumeItem = async (itemId) => {
    const item = (hero.inventory || []).find((it) => it.id === itemId);
    if (!item) return;
    const text = `${item.name || ''} ${item.dice || ''} ${item.upgrade || ''} ${item.special || ''} ${item.traits || ''}`.toLowerCase();
    const hasDelicateStomach = (hero.flaws || []).some((f) => f.id === 'alergia_magia');

    let nextPC = hero.currentPC ?? hero.maxPC;
    let nextPM = hero.currentPM ?? hero.maxPM;
    let nextEffects = [...activeEffects];
    const notes = [];

    // Curación de PC (Bloqueada para No-Muertos: Vampiro / Guerrero de la Tumba)
    const pcMatch = text.match(/\+(\d+)\s*pc/);
    if (pcMatch || text.includes('curación') || text.includes('curacion') || text.includes('sanac')) {
      if (hero.fqHeroId === 'fq_vampiro' || hero.fqHeroId === 'fq_guerrero_tumba') {
        showToast('🩸 Eres No-Muerto: las pociones curativas normales no surten efecto sobre ti (usa Sangre / Nigromancia / Cementerio).');
        return;
      }
      let heal = pcMatch ? Number(pcMatch[1]) : text.includes('mayor') ? 4 : 2;
      if (hasDelicateStomach) heal = Math.max(1, heal - 1);
      nextPC = Math.min(effectiveMaxPC, nextPC + heal);
      notes.push(`+${heal} PC`);
    }

    // Restauración de PM
    const pmMatch = text.match(/\+(\d+)\s*pm/);
    if (pmMatch || text.includes('clarividencia') || text.includes('maná') || text.includes('mana')) {
      const pmHeal = pmMatch ? Number(pmMatch[1]) : 2;
      nextPM = Math.min(hero.maxPM, nextPM + pmHeal);
      notes.push(`+${pmHeal} PM`);
    }

    // Buffs de pociones (Fuerza, Defensa/Piel de Piedra, Velocidad, Heroísmo)
    if (text.includes('fuerza') || text.includes('heroísmo') || text.includes('heroismo') || text.includes('+2 dc ataque')) {
      nextEffects = [
        ...nextEffects.filter((e) => e.id !== 'pot_fuerza'),
        { id: 'pot_fuerza', label: '🧪 Poción de Fuerza (+2 DC Ataque)', type: 'buff', duration: 1, attackMod: 2, note: '+2 DC en tu próximo ataque.' },
      ];
      notes.push('+2 DC Ataque (1 turno)');
    }
    if (text.includes('defensa') || text.includes('piel de piedra') || text.includes('resistencia')) {
      nextEffects = [
        ...nextEffects.filter((e) => e.id !== 'pot_defensa'),
        { id: 'pot_defensa', label: '🧪 Piel Reforzada (+2 DC Defensa)', type: 'buff', duration: 2, defendMod: 2, note: '+2 DC en defensa por 2 turnos.' },
      ];
      notes.push('+2 DC Defensa (2 turnos)');
    }
    if (text.includes('velocidad') || text.includes('rapidez')) {
      nextEffects = [
        ...nextEffects.filter((e) => e.id !== 'pot_velocidad'),
        { id: 'pot_velocidad', label: '🧪 Velocidad (+4 Mov)', type: 'buff', duration: 1, speedMod: 4, note: '+4 casillas de movimiento este turno.' },
      ];
      notes.push('+4 Mov (1 turno)');
    }
    if (text.includes('antídoto') || text.includes('antidoto') || text.includes('veneno')) {
      nextEffects = nextEffects.filter((e) => e.type !== 'debuff');
      notes.push('Debuffs curados');
    }

    const nextInv = (hero.inventory || []).filter((it) => it.id !== itemId);
    await pushHeroUpdate({
      ...hero,
      currentPC: nextPC,
      currentPM: nextPM,
      activeEffects: nextEffects,
      inventory: nextInv,
    });

    const summary = notes.length > 0 ? notes.join(', ') : 'Consumido';
    showToast(`🧪 Usaste ${item.name} (${summary})`);
    notifyDMAction({
      abilityName: `Consumió: ${item.name}`,
      attackDice: 0,
      damageType: 'Poción / Objeto',
      isMagic: false,
      isFire: false,
      isRanged: false,
      description: `${item.name} — Efecto aplicado: ${summary}.`,
    });
  };

  // Construye las habilidades activables limpias del héroe (con costes reales de PM, buffs y rasgos raciales)
  const getHeroActiveAbilities = () => {
    const equippedWeapon = (hero.inventory || []).find(
      (it) => it.equipped && (it.type === 'Arma' || it.type === 'Artefacto')
    );
    const weaponDiceMatch = String(equippedWeapon?.dice || '').match(/(\d+)/);
    const baseWeaponDice = weaponDiceMatch ? Number(weaponDiceMatch[1]) : hero.attackDice || 2;
    const totalAttackDice = Math.max(1, baseWeaponDice + atkMod);
    const weaponText = `${equippedWeapon?.name || ''} ${equippedWeapon?.dice || ''} ${equippedWeapon?.special || ''}`.toLowerCase();
    const isFire = weaponText.includes('fuego') || weaponText.includes('brasa');
    const isMagic =
      weaponText.includes('mágic') ||
      weaponText.includes('plata') ||
      weaponText.includes('espiritual') ||
      equippedWeapon?.type === 'Artefacto' ||
      ['mago', 'brujo', 'exorcista'].includes(hero.classId);
    const isRanged = weaponText.includes('distancia') || weaponText.includes('arco') || weaponText.includes('ballesta');

    const list = [
      {
        id: 'basic_attack',
        name: `Atacar con ${equippedWeapon ? equippedWeapon.name : 'Arma Base'}`,
        kind: 'ataque',
        dice: totalAttackDice,
        damageType: isFire ? 'Fuego' : isMagic ? 'Mágico' : isRanged ? 'Proyectil' : 'Físico',
        isMagic,
        isFire,
        isRanged,
        isAttack: true,
        costPM: 0,
        maxUses: null,
        cooldownTurns: 0,
        desc: equippedWeapon?.special || `Ataque principal con ${totalAttackDice} Dados de Combate${atkMod !== 0 ? ` (incluye ${atkMod > 0 ? `+${atkMod}` : atkMod} por estados activos)` : ''}.`,
      },
    ];

    // Poder Activo de Clase limpio (sin texto de relleno)
    const clsPower = CLASS_ACTIVE_POWERS[hero.classId];
    if (clsPower) {
      const powerDice = clsPower.isAttack
        ? (clsPower.diceBonus ? totalAttackDice + clsPower.diceBonus : (clsPower.dice || totalAttackDice))
        : 0;
      list.push({
        id: 'class_core',
        name: clsPower.name,
        kind: 'habilidad',
        dice: powerDice,
        damageType: clsPower.damageType || 'Especial',
        isMagic: Boolean(clsPower.isMagic),
        isFire: Boolean(clsPower.isFire),
        isRanged: Boolean(clsPower.isRanged),
        isAttack: Boolean(clsPower.isAttack),
        costPM: clsPower.costPM || 0,
        maxUses: clsPower.maxUses ?? null,
        cooldownTurns: clsPower.cooldownTurns || 0,
        buff: clsPower.buff || null,
        healPC: clsPower.healPC || 0,
        healPM: clsPower.healPM || 0,
        canRechargeSpell: Boolean(clsPower.canRechargeSpell),
        desc: clsPower.desc,
      });
    }

    // Habilidades activables desbloqueadas por nivel de clase (ej: Proyectil Arcano Nv.1, Recuperación Arcana Nv.2, etc.)
    const unlockedExtras = (UNLOCKABLE_CLASS_ABILITIES[hero.classId] || []).filter(
      (u) => u.minLevel <= (hero.level || 1)
    );
    unlockedExtras.forEach((u) => {
      list.push({
        id: u.id,
        name: u.name,
        kind: 'progresion',
        dice: u.dice || 0,
        damageType: u.damageType || 'Especial',
        isMagic: Boolean(u.isMagic),
        isFire: Boolean(u.isFire),
        isRanged: Boolean(u.isRanged),
        isAttack: Boolean(u.isAttack),
        costPM: u.costPM || 0,
        maxUses: u.maxUses ?? null,
        cooldownTurns: u.cooldownTurns || 0,
        buff: u.buff || null,
        debuff: u.debuff || null,
        healPC: u.healPC || 0,
        healPM: u.healPM || 0,
        targetAlly: Boolean(u.targetAlly),
        supportHealPC: u.supportHealPC || 0,
        supportHealPM: u.supportHealPM || 0,
        desc: u.desc,
      });
    });

    // Técnicas de Combate Preparadas (intercambiables antes de cada misión para clases marciales)
    const activeTechniques = getHeroActiveTechniques(hero);
    activeTechniques.forEach((tech) => {
      list.push({
        id: tech.id,
        name: `${tech.icon} ${tech.name}`,
        kind: 'tecnica',
        dice: tech.dice || 0,
        damageType: tech.damageType || 'Técnica',
        isMagic: false,
        isFire: false,
        isRanged: false,
        isAttack: Boolean(tech.isAttack),
        costPM: 0,
        maxUses: tech.maxUses ?? 2,
        cooldownTurns: tech.cooldownTurns || 1,
        buff: tech.buff || null,
        targetAlly: Boolean(tech.targetAlly),
        supportHealPC: tech.supportHealPC || 0,
        desc: tech.desc,
      });
    });

    // Poder Racial Activable (solo si la raza tiene habilidad activable; las pasivas se muestran aparte)
    const raceAction = RACIAL_ACTIONS[hero.raceId];
    if (raceAction?.active) {
      const chosenEl = hero.dragonElement || (hero.raceName?.includes('Hielo') ? 'Hielo' : 'Fuego');
      list.push({
        id: 'race_trait',
        name: raceAction.chooseElement
          ? `${raceAction.name} (${chosenEl === 'Fuego' ? '🔥 Fuego' : '❄️ Hielo'})`
          : raceAction.name,
        kind: 'racial',
        dice: raceAction.dice || 0,
        damageType: raceAction.chooseElement ? chosenEl : (raceAction.damageType || 'Racial'),
        isMagic: Boolean(raceAction.isMagic),
        isFire: raceAction.chooseElement ? chosenEl === 'Fuego' : Boolean(raceAction.isFire),
        isRanged: Boolean(raceAction.isRanged),
        isAttack: Boolean(raceAction.isAttack),
        chooseElement: Boolean(raceAction.chooseElement),
        costPM: 0,
        maxUses: raceAction.maxUses ?? 1,
        cooldownTurns: raceAction.cooldownTurns || 0,
        buff: raceAction.buff || null,
        healPC: raceAction.healPC || 0,
        desc: raceAction.desc,
      });
    }

    return list;
  };

  const triggerAbilityToDM = async (ab) => {
    const cd = cooldowns[ab.id] || 0;
    const rem = usesLeft[ab.id] !== undefined ? usesLeft[ab.id] : ab.maxUses;
    const curPM = hero.currentPM ?? hero.maxPM;
    if (cd > 0) return;
    if (ab.maxUses !== null && rem <= 0) return;
    if ((ab.costPM || 0) > curPM) {
      showToast(`⚠️ Necesitas ${ab.costPM} PM para activar ${ab.name}.`);
      return;
    }

    const nextCooldowns = ab.cooldownTurns > 0 ? { ...cooldowns, [ab.id]: ab.cooldownTurns } : cooldowns;
    const nextUsesLeft = ab.maxUses !== null ? { ...usesLeft, [ab.id]: Math.max(0, rem - 1) } : usesLeft;
    if (ab.cooldownTurns > 0) setCooldowns(nextCooldowns);
    if (ab.maxUses !== null) setUsesLeft(nextUsesLeft);

    // Si es habilidad de apoyo a aliado (ej: Manos Sanadoras / Imposición de Manos)
    let supportEffect = null;
    let extraDesc = ab.desc;
    let selfSupportHealPC = 0;
    let selfSupportHealPM = 0;
    if (ab.targetAlly) {
      const chosenAllyId = allyTargetId || allHeroes.find((h) => h.id !== hero.id)?.id || hero.id;
      const chosenAlly = allHeroes.find((h) => h.id === chosenAllyId) || hero;
      if (chosenAlly.id === hero.id) {
        selfSupportHealPC = ab.supportHealPC || 0;
        selfSupportHealPM = ab.supportHealPM || 0;
        extraDesc = `${ab.name} usada sobre sí mismo (${selfSupportHealPC ? `+${selfSupportHealPC} PC` : ''}).`;
      } else {
        supportEffect = {
          targetHeroId: chosenAlly.id,
          targetHeroName: chosenAlly.name,
          healPC: ab.supportHealPC || 0,
          healPM: ab.supportHealPM || 0,
        };
        extraDesc = `Objetivo elegido: ${chosenAlly.name} (${ab.supportHealPC ? `+${ab.supportHealPC} PC` : ''}). ¡Pulsa Aplicar abajo para sumarle la curación!`;
      }
    }

    // Guardar SIEMPRE cooldowns, usos, costes de PM, curaciones y Buffs/Debuffs en el servidor para que nunca se reseteen
    let nextPC = hero.currentPC ?? effectiveMaxPC;
    let nextPM = Math.max(0, curPM - (ab.costPM || 0));
    let nextEffects = [...activeEffects];
    if (ab.healPC || selfSupportHealPC) {
      nextPC = Math.min(effectiveMaxPC, nextPC + (ab.healPC || 0) + selfSupportHealPC);
    }
    if (ab.healPM || selfSupportHealPM) {
      nextPM = Math.min(effectiveMaxPM, nextPM + (ab.healPM || 0) + selfSupportHealPM);
    }
    if (ab.buff) {
      nextEffects = [...nextEffects.filter((e) => e.id !== ab.buff.id), ab.buff];
    }
    if (ab.debuff) {
      nextEffects = [...nextEffects.filter((e) => e.id !== ab.debuff.id), ab.debuff];
    }
    await pushHeroUpdate({
      ...hero,
      currentPC: nextPC,
      currentPM: nextPM,
      activeEffects: nextEffects,
      cooldowns: nextCooldowns,
      usesLeft: nextUsesLeft,
    });

    await notifyDMAction({
      abilityName: ab.name,
      attackDice: ab.dice,
      damageType: ab.damageType,
      isMagic: ab.isMagic,
      isFire: ab.isFire,
      isRanged: ab.isRanged,
      supportEffect,
      description: extraDesc,
    });
    showToast(
      supportEffect
        ? `💚 ${ab.name} enviada al DM para curar a ${supportEffect.targetHeroName}`
        : `⚡ ${ab.name} activada${ab.costPM ? ` (-${ab.costPM} PM)` : ''}${ab.buff ? ' · Estado aplicado' : ''}`
    );
  };

  // Hechizos exactos según la clase y nivel del héroe, con su nivel de mejora aplicado
  const getHeroSpells = () =>
    getHeroUnlockedSpells(hero).map((sp) =>
      getUpgradedSpellView(sp, hero.spellLevels?.[sp.id] || 1)
    );

  const castSpell = async (sp) => {
    if (!sp.fqSpellKey && usedSpells.includes(sp.id)) return;
    const curPM = hero.currentPM ?? effectiveMaxPM;
    if ((sp.costPM || 0) > curPM) {
      showToast(`⚠️ Necesitas ${sp.costPM} PM para lanzar ${sp.name}.`);
      return;
    }
    saveUndoSnapshot(`Hechizo: ${sp.name}`);

    // ==================== VIENTOS DE LA MAGIA (REGLAS OFICIALES FETENQUEST 4.1) ====================
    // - En Shock (0 PM): solo tiras 1D6 en lugar de 2D6
    // - Penalizador: -1 por cada pieza de Armadura Metálica (Hierro/Acero) equipada
    // - Bono: +1 por objetos como Amuleto del Saber Arcano
    const inShock = curPM <= 0;
    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = inShock ? 0 : Math.floor(Math.random() * 6) + 1;
    const rawDiceSum = d1 + d2;
    const isDoubles = !inShock && d1 === d2;
    const isNaturalFumble = !inShock && rawDiceSum === 2;
    const isNaturalCrit = !inShock && rawDiceSum === 12;

    const isChaosCaster = hero.fqHeroId === 'fq_hechicero_caos';
    const isVampireNecro =
      hero.fqHeroId === 'fq_vampiro' && (sp.school || '').toLowerCase().includes('nigromancia');
    const effectiveMetalPenalty = isVampireNecro ? 0 : metallicArmorCount;
    const chaosDisformidadBonus = isChaosCaster ? 1 : 0;
    const totalMod = windsBonusFromGear + chaosDisformidadBonus - effectiveMetalPenalty;
    const finalWindsRoll = isNaturalFumble
      ? 2
      : isNaturalCrit
        ? 12
        : Math.max(2, Math.min(12, rawDiceSum + totalMod));

    const saberKey = (hero.magicSaber || '').toLowerCase().includes('divin')
      ? 'divino'
      : (hero.magicSaber || '').toLowerCase().includes('rún') || (hero.magicSaber || '').toLowerCase().includes('run')
        ? 'runico'
        : 'arcano';
    const saberLabel = saberKey === 'divino' ? 'Saber Divino' : saberKey === 'runico' ? 'Saber Rúnico' : 'Saber Arcano';

    const windRow =
      FQ_WINDS_OF_MAGIC.find((w) => finalWindsRoll >= w.min && finalWindsRoll <= w.max) || FQ_WINDS_OF_MAGIC[2];
    const windText = windRow[saberKey] || windRow.arcano;

    const isFumble = isNaturalFumble || finalWindsRoll <= 2 || (isChaosCaster && finalWindsRoll <= 3);
    const isCrit = isNaturalCrit || finalWindsRoll >= 12;
    const isUnstableArcane = !isFumble && saberKey === 'arcano' && finalWindsRoll >= 3 && finalWindsRoll <= 4;
    const isChaosDoubles = isChaosCaster && isDoubles;

    // ¿Cuándo se activan los Vientos del Caos (2D6 - 2)?
    // - Saber Rúnico NUNCA dispara Vientos del Caos.
    // - Pifia en Saber Arcano / Divino -> SÍ (2D6 - 2).
    // - Resultado 3-4 en Saber Arcano (si decide forzar el hechizo) -> SÍ (2D6 - 2).
    // - Hechicero del Caos al sacar DOBLES en 2D6 -> SÍ (2D6 - 2).
    let chaosOutcome = null;
    let chaosTriggerReason = '';
    if (saberKey !== 'runico' && (isFumble || isUnstableArcane || isChaosDoubles)) {
      const cd1 = Math.floor(Math.random() * 6) + 1;
      const cd2 = Math.floor(Math.random() * 6) + 1;
      const cRoll = Math.max(0, cd1 + cd2 - 2);
      chaosOutcome =
        FQ_WINDS_OF_CHAOS.find((c) => (cRoll <= 0 ? c.roll === '≤0' : c.roll === String(cRoll))) ||
        FQ_WINDS_OF_CHAOS[0];
      chaosTriggerReason = isFumble
        ? `Pifia en Vientos de la Magia (${finalWindsRoll})`
        : isChaosDoubles
          ? `Dobles (${d1}+${d2}) de Hechicero del Caos`
          : `Magia Inestable (${finalWindsRoll} en Saber Arcano)`;
      chaosOutcome = { ...chaosOutcome, diceText: `2D6 (${cd1}+${cd2}) − 2 = ${cRoll}`, reason: chaosTriggerReason };
    }

    // Si tiene Éter Canalizado activo y el hechizo es ofensivo, suma +1 DC y consume el buff
    const hasEtherBuff = activeEffects.some((e) => e.id === 'cls_eter');
    const spellDice = sp.dice > 0 ? sp.dice + (hasEtherBuff ? 1 : 0) : 0;

    let nextPC = hero.currentPC ?? effectiveMaxPC;
    // Regla oficial: Crítico 12 NO gasta PM ni fase; Pifia en Saber Rúnico tampoco gasta PM ni fase
    const keepPhaseAndPM = isCrit || (isFumble && saberKey === 'runico');
    let nextPM = keepPhaseAndPM ? curPM : Math.max(0, curPM - (sp.costPM || 0));
    let nextEffects = hasEtherBuff && sp.dice > 0
      ? activeEffects.filter((e) => e.id !== 'cls_eter')
      : [...activeEffects];

    const effectiveHealPC = !isFumble ? (sp.effectiveHealPC ?? sp.healPC ?? 0) : 0;
    const effectiveHealPM = !isFumble ? (sp.effectiveHealPM ?? sp.healPM ?? 0) : 0;
    const finalSpellDice = sp.effectiveDice ?? spellDice;

    if (effectiveHealPC) nextPC = Math.min(effectiveMaxPC, nextPC + effectiveHealPC);
    if (effectiveHealPM) nextPM = Math.min(effectiveMaxPM, nextPM + effectiveHealPM);
    if (!isFumble && sp.cleansesDebuffs) nextEffects = nextEffects.filter((e) => e.type !== 'debuff');
    if (!isFumble && sp.buff) {
      nextEffects = [...nextEffects.filter((e) => e.id !== sp.buff.id), sp.buff];
    }

    // Actualizar spellRepeats (FetenQuest) o usedSpells (Clásico / Caos) en una sola escritura atómica
    let nextSpellRepeats = spellRepeats;
    let nextUsedSpells = usedSpells;
    if (sp.fqSpellKey) {
      if (!keepPhaseAndPM) {
        const prevCount = Number(spellRepeats[sp.fqSpellKey] || 0);
        nextSpellRepeats = { ...spellRepeats, [sp.fqSpellKey]: prevCount + 1 };
        setSpellRepeats(nextSpellRepeats);
      }
    } else if (!keepPhaseAndPM) {
      nextUsedSpells = [...usedSpells, sp.id];
    }

    await pushHeroUpdate({
      ...hero,
      currentPC: nextPC,
      currentPM: nextPM,
      usedSpells: nextUsedSpells,
      spellRepeats: nextSpellRepeats,
      activeEffects: nextEffects,
    });

    const modParts = [];
    if (chaosDisformidadBonus > 0) modParts.push(`+${chaosDisformidadBonus} Disformidad`);
    if (effectiveMetalPenalty > 0) modParts.push(`−${effectiveMetalPenalty} Metal`);
    if (windsBonusFromGear > 0) modParts.push(`+${windsBonusFromGear} Equipo`);
    if (isVampireNecro && metallicArmorCount > 0) modParts.push(`(Sin penal. Metal por Nigromancia)`);
    const diceFormula = inShock
      ? `1D6 (Shock): ${d1}${modParts.length ? ` (${modParts.join(', ')})` : ''} = ${finalWindsRoll}`
      : `2D6 (${d1}+${d2})${modParts.length ? ` ${modParts.join(' ')}` : ''} = ${finalWindsRoll}`;

    await notifyDMAction({
      abilityName: `Hechizo [${sp.school}]: ${sp.name} (Vientos ${finalWindsRoll}${isCrit ? ' CRÍTICO' : isFumble ? ' PIFIA' : ''})`,
      attackDice: isFumble ? 0 : finalSpellDice,
      damageType: sp.isFire ? 'Fuego' : 'Mágico',
      isMagic: true,
      isFire: Boolean(sp.isFire),
      isRanged: true,
      description: `${isFumble ? '¡PIFIA! El hechizo falla.' : sp.desc} | Vientos (${diceFormula}): ${windText}${chaosOutcome ? ` | Vientos del Caos (${chaosOutcome.diceText}): ${chaosOutcome.text}` : ''}`,
    });

    setMobileInboxQueue((q) => [
      ...q,
      {
        uid: `wind-${Date.now()}`,
        kind: isFumble || chaosOutcome ? 'trap' : 'event',
        icon: isCrit ? '🌟' : isFumble ? '💀' : '✨',
        title: sp.name,
        badge: isCrit
          ? `🌟 ¡CRÍTICO 12! Lanzado SIN gastar uso ni PM`
          : isFumble
            ? `💀 ¡PIFIA! El hechizo falla (${saberLabel})`
            : `✨ Hechizo Lanzado · ${saberLabel}`,
        narrative: isFumble
          ? 'La energía mágica se descontrola entre tus manos y el conjuro no llega a manifestarse.'
          : sp.desc,
        windsBox: {
          saberLabel,
          diceFormula,
          text: windText,
          isCrit,
          isFumble,
        },
        chaosBox: chaosOutcome
          ? {
              reason: chaosOutcome.reason,
              diceText: chaosOutcome.diceText,
              text: chaosOutcome.text,
            }
          : null,
      },
    ]);
  };

  const rechargeSpellWithEther = async (spellId) => {
    const curPM = hero.currentPM ?? hero.maxPM;
    if (curPM < 1) {
      showToast('⚠️ Necesitas 1 PM para recargar un hechizo.');
      return;
    }
    const sp = SPELLS_CATALOG.find((s) => s.id === spellId);
    await pushHeroUpdate({
      ...hero,
      currentPM: curPM - 1,
      usedSpells: usedSpells.filter((id) => id !== spellId),
    });
    setRechargePickerOpen(false);
    showToast(`🔮 Gastaste 1 PM: ¡${sp?.name || 'Hechizo'} recargado!`);
  };

  const advanceMyTurn = () => {
    setCooldowns((prev) => {
      const next = {};
      Object.entries(prev).forEach(([k, v]) => {
        if (v > 1) next[k] = v - 1;
      });
      return next;
    });
    if (activeEffects.length > 0) {
      const ticked = activeEffects
        .map((ef) => (ef.duration ? { ...ef, duration: ef.duration - 1 } : ef))
        .filter((ef) => !ef.duration || ef.duration > 0);
      pushHeroUpdate({ ...hero, activeEffects: ticked });
    }
    showToast('🔄 Nuevo turno: enfriamientos y duraciones bajaron 1 turno.');
  };

  const resetMissionUses = () => {
    setCooldowns({});
    setUsesLeft({});
    pushHeroUpdate({ ...hero, usedSpells: [], activeEffects: [] });
    showToast('✨ Hechizos, usos, estados y enfriamientos reiniciados para nueva misión.');
  };

  // Resolución de Puzzle Interactivo enviado por el DM (aplica recompensa O penalización real y limpia del servidor)
  const resolvePuzzleAttempt = async (isSuccess) => {
    if (!activePuzzle) return;
    const puz = activePuzzle.puzzle;
    dismissedPuzzleIdsRef.current.add(activePuzzle.instanceId);

    // Limpiar inmediatamente en el servidor para que nunca vuelva a abrirse
    try {
      await fetch('/api/puzzles/clear', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ heroId: hero.id }),
      });
    } catch {
      // ignore
    }

    let nextPC = hero.currentPC ?? hero.maxPC;
    let nextPM = hero.currentPM ?? hero.maxPM;
    let nextGold = hero.gold || 0;
    let nextInv = [...(hero.inventory || [])];
    let nextEffects = [...activeEffects];

    if (isSuccess) {
      if (puz.rewardGold) nextGold += puz.rewardGold;
      if (puz.rewardHealPC) nextPC = Math.min(hero.maxPC, nextPC + puz.rewardHealPC);
      if (puz.rewardHealPM) nextPM = Math.min(hero.maxPM, nextPM + puz.rewardHealPM);
      if (puz.rewardLoot) {
        nextInv.push({
          ...puz.rewardLoot,
          id: `puz-loot-${Date.now()}`,
          equipped: false,
          qty: 1,
        });
      }
      if (puz.rewardBuff) {
        nextEffects = [...nextEffects.filter((e) => e.id !== puz.rewardBuff.id), puz.rewardBuff];
      }
    } else {
      if (puz.failDamagePC) nextPC = Math.max(0, nextPC - puz.failDamagePC);
      if (puz.failDamagePM) nextPM = Math.max(0, nextPM - puz.failDamagePM);
      if (puz.failDebuff) {
        nextEffects = [...nextEffects.filter((e) => e.id !== puz.failDebuff.id), puz.failDebuff];
      }
    }

    await pushHeroUpdate({
      ...hero,
      currentPC: nextPC,
      currentPM: nextPM,
      gold: nextGold,
      inventory: nextInv,
      activeEffects: nextEffects,
    });

    await notifyDMAction({
      abilityName: isSuccess ? `✅ PUZZLE RESUELTO: ${puz.title}` : `💥 PUZZLE FALLADO: ${puz.title}`,
      attackDice: 0,
      damageType: 'Puzzle',
      isMagic: false,
      isFire: false,
      isRanged: false,
      description: isSuccess
        ? `${hero.name} superó el desafío: ${puz.successText}`
        : `${hero.name} falló el desafío: ${puz.failText}`,
    });
  };

  const closeActivePuzzle = async () => {
    if (activePuzzle?.instanceId) {
      dismissedPuzzleIdsRef.current.add(activePuzzle.instanceId);
    }
    setActivePuzzle(null);
    try {
      await fetch('/api/puzzles/clear', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ heroId: hero.id }),
      });
    } catch {
      // ignore
    }
  };

  return (
    <div className="h-[100dvh] w-full max-w-lg mx-auto bg-[#0f141e] text-slate-100 flex flex-col overflow-hidden">
      {/* MODAL ÉPICO DE SUBIDA DE NIVEL */}
      {levelUpModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-gradient-to-b from-[#2a1d0f] via-[#1a1215] to-[#120d10] border-2 border-amber-400 shadow-2xl p-6 space-y-4 text-center">
            <div className="text-4xl">🏆✨</div>
            <div>
              <div className="text-xs font-black uppercase tracking-widest text-amber-400">
                ¡Felicidades, {hero.name}!
              </div>
              <h2 className="font-display text-3xl font-black text-amber-200 mt-1">
                ¡SUBISTE A NIVEL {levelUpModal.newLevel}!
              </h2>
              {levelUpModal.tier && (
                <div className="text-xs text-amber-300/80 font-semibold mt-0.5">
                  Rango: {levelUpModal.tier}
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-red-950/50 border border-red-700/60">
                <div className="text-[10px] text-red-300 uppercase font-bold">Vida (PC)</div>
                <div className="font-black text-base text-white">+{levelUpModal.pcGain} PC</div>
                <div className="text-[10px] text-emerald-300">Restaurada</div>
              </div>
              <div className="p-2.5 rounded-xl bg-cyan-950/50 border border-cyan-700/60">
                <div className="text-[10px] text-cyan-300 uppercase font-bold">Mente (PM)</div>
                <div className="font-black text-base text-white">+{levelUpModal.pmGain} PM</div>
                <div className="text-[10px] text-emerald-300">Restaurada</div>
              </div>
              <div className="p-2.5 rounded-xl bg-amber-950/50 border border-amber-700/60">
                <div className="text-[10px] text-amber-300 uppercase font-bold">Competencia</div>
                <div className="font-black text-base text-white">+{levelUpModal.profBonus}</div>
                <div className="text-[10px] text-stone-300">Bono d20</div>
              </div>
            </div>

            {levelUpModal.unlockedFeatures.length > 0 && (
              <div className="text-left space-y-2 bg-stone-950/80 border border-emerald-700/50 rounded-2xl p-3.5">
                <div className="text-[11px] font-black uppercase tracking-wider text-emerald-400">
                  ✨ Nuevos Poderes Desbloqueados:
                </div>
                {levelUpModal.unlockedFeatures.map((feat) => (
                  <div key={feat.level} className="text-xs text-stone-100 leading-snug">
                    <strong className="text-amber-300">Nivel {feat.level}:</strong> {feat.text}
                  </div>
                ))}
              </div>
            )}

            {levelUpModal.subclass && (
              <div className="text-left bg-purple-950/50 border border-purple-500/60 rounded-2xl p-3.5 text-xs text-purple-100">
                <div className="font-black text-purple-300 uppercase text-[10px]">
                  🌟 Subclase Desbloqueada
                </div>
                <div className="font-bold text-sm text-white mt-0.5">{levelUpModal.subclass.name}</div>
                <p className="mt-1">{levelUpModal.subclass.desc}</p>
              </div>
            )}

            <button
              onClick={() => setLevelUpModal(null)}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-display font-black text-sm cursor-pointer shadow-lg"
            >
              ⚔️ ¡Entendido, a la aventura!
            </button>
          </div>
        </div>
      )}

      {/* MODAL INTERACTIVO DE PUZZLE ENVIADO POR EL DM (6 mecánicas únicas) */}
      {activePuzzle && (
        <PuzzleModal
          heroName={hero.name}
          activePuzzle={activePuzzle}
          onResolve={resolvePuzzleAttempt}
          onClose={closeActivePuzzle}
        />
      )}

      {/* Encabezado Fijo Superior del Héroe (no se mueve al desplazar) */}
      <header
        className="shrink-0 px-4 py-3 border-b border-amber-800/40 bg-[#140e12] shadow-md z-20"
        style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse inline-block" />
              Sincronizado en Vivo con el DM
            </div>
            <h1 className="font-display text-xl font-black text-amber-200 leading-tight mt-0.5 truncate">
              {hero.name}
            </h1>
            <p className="text-[11px] text-stone-400 truncate">
              {hero.raceName} · {hero.className}
              {hero.subclass ? ` (${hero.subclass.name})` : ''}
            </p>
          </div>
          <div className="text-right shrink-0 flex flex-col items-end gap-1">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setInboxHistoryOpen(true)}
                className="px-2 py-1 rounded-lg bg-amber-950/70 hover:bg-amber-900/70 border border-amber-500/60 text-amber-200 text-[10px] font-bold cursor-pointer"
                title="Ver botines y eventos recibidos del DM"
              >
                📬 {(hero.inbox || []).length}
              </button>
              <button
                onClick={() => {
                  const url = new URL(window.location.href);
                  url.searchParams.set('player', 'lobby');
                  window.history.replaceState({}, '', url.toString());
                  prevStateRef.current = { level: null, invCount: null, gold: null, maxPC: null, maxPM: null };
                  setHero(null);
                  setHeroId('lobby');
                }}
                className="px-2 py-1 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-300 text-[10px] font-bold cursor-pointer"
                title="Cambiar a otro héroe"
              >
                🔄
              </button>
              <div className="px-2.5 py-1 rounded-xl bg-amber-600/20 border border-amber-500/60 text-amber-300 font-display font-black text-xs">
                Rango {hero.level}
              </div>
            </div>
            <div className="text-[10px] text-stone-400">
              {hero.xp} {nextLvl ? `/ ${nextLvl.xp} XP` : 'XP (MÁX)'}
            </div>
          </div>
        </div>

        {isShock && (
          <div className="mt-2 p-2 rounded-xl bg-cyan-950/70 border border-cyan-400 text-cyan-200 text-[11px] font-bold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            ¡ESTÁS EN SHOCK (0 PM)! Solo mueves 1d6, atacas con 1 DC y defiendes máx. 2 DC.
          </div>
        )}

        {/* Alerta en Tiempo Real del DM */}
        {liveAlert && (
          <div className="mt-2 p-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 text-black font-bold text-xs shadow-lg flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <Gift className="w-4 h-4 shrink-0" /> {liveAlert}
            </span>
            <button
              onClick={() => setLiveAlert(null)}
              className="px-2 py-0.5 rounded bg-black/20 font-black cursor-pointer shrink-0"
            >
              OK
            </button>
          </div>
        )}

        {/* Banner en vivo de Iniciativa Dinámica (sincronizado desde el DM) */}
        {initiativeBanner?.enabled && (() => {
          const card = initiativeBanner.currentCard;
          const isMyTurn = card?.kind === 'hero' && card?.heroId === hero?.id;
          const isZargon = card?.kind === 'zargon';
          const isTwist = card?.kind === 'twist';
          return (
            <div
              className={`mt-2 px-3 py-2 rounded-xl border text-xs font-bold shadow-lg flex items-center justify-between gap-2 ${
                isMyTurn
                  ? 'bg-gradient-to-r from-emerald-700 to-teal-700 border-emerald-300 text-white animate-pulse'
                  : isZargon
                  ? 'bg-gradient-to-r from-red-950 to-rose-900 border-red-500/80 text-red-100'
                  : isTwist
                  ? 'bg-gradient-to-r from-purple-950 to-indigo-900 border-purple-400/80 text-purple-100'
                  : 'bg-indigo-950/90 border-indigo-600/70 text-indigo-100'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-black/30">
                    ⚡ R{initiativeBanner.round || 1}
                  </span>
                  <span className="truncate font-black">
                    {isMyTurn
                      ? '🔥 ¡ES TU TURNO!'
                      : card
                      ? `${card.icon || '⚡'} ${card.name}`
                      : 'Esperando primera carta...'}
                  </span>
                </div>
                {isTwist && card?.subtitle && (
                  <div className="text-[11px] font-normal text-purple-200 mt-0.5 leading-snug">
                    {card.subtitle}
                  </div>
                )}
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/30 shrink-0">
                {initiativeBanner.remainingCount || 0} rest.
              </span>
            </div>
          );
        })()}

        {/* Notificación rápida de acciones (pociones, hechizos, habilidades, intercambio) */}
        {actionToast && (
          <div className="mt-2 p-2 rounded-xl bg-emerald-700/95 border border-emerald-400/60 text-white text-xs font-bold text-center shadow-lg">
            {actionToast}
          </div>
        )}
      </header>

      {/* Zona Central Desplazable Independiente (el header y menú inferior nunca se mueven) */}
      <main
        ref={mainScrollRef}
        className="flex-1 overflow-y-auto overscroll-contain px-3.5 py-3.5 pb-6 space-y-3.5"
      >
        {/* ==================== TAB 1: MI HÉROE ==================== */}
        {tab === 'hero' && (
          <>
            {/* Contadores Táctiles de PC, PM, Oro e Inspiración */}
            <div className="grid grid-cols-2 gap-3">
              <div className="grimoire-panel rounded-2xl p-3.5 text-center border-red-900/50">
                <div className="text-[11px] font-bold uppercase text-red-400 flex items-center justify-center gap-1">
                  <Heart className="w-3.5 h-3.5" /> Puntos de Cuerpo
                </div>
                <div className="flex items-center justify-center gap-3 mt-2">
                  <button
                    onClick={() =>
                      pushHeroUpdate({
                        ...hero,
                        currentPC: Math.max(0, (hero.currentPC ?? hero.maxPC) - 1),
                      })
                    }
                    className="w-9 h-9 rounded-xl bg-red-950 border border-red-700 text-red-200 font-black text-lg cursor-pointer"
                  >
                    -
                  </button>
                  <div className="font-display text-2xl font-black text-white">
                    {hero.currentPC ?? hero.maxPC}
                    <span className="text-xs text-stone-400">/{hero.maxPC}</span>
                  </div>
                  <button
                    onClick={() =>
                      pushHeroUpdate({
                        ...hero,
                        currentPC: Math.min(hero.maxPC, (hero.currentPC ?? hero.maxPC) + 1),
                      })
                    }
                    className="w-9 h-9 rounded-xl bg-emerald-950 border border-emerald-700 text-emerald-200 font-black text-lg cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="grimoire-panel rounded-2xl p-3.5 text-center border-cyan-900/50">
                <div className="text-[11px] font-bold uppercase text-cyan-400 flex items-center justify-center gap-1">
                  <Brain className="w-3.5 h-3.5" /> Puntos de Mente
                </div>
                <div className="flex items-center justify-center gap-3 mt-2">
                  <button
                    onClick={() =>
                      pushHeroUpdate({
                        ...hero,
                        currentPM: Math.max(0, (hero.currentPM ?? hero.maxPM) - 1),
                      })
                    }
                    className="w-9 h-9 rounded-xl bg-stone-900 border border-cyan-800 text-cyan-300 font-black text-lg cursor-pointer"
                  >
                    -
                  </button>
                  <div className="font-display text-2xl font-black text-white">
                    {hero.currentPM ?? hero.maxPM}
                    <span className="text-xs text-stone-400">/{hero.maxPM}</span>
                  </div>
                  <button
                    onClick={() =>
                      pushHeroUpdate({
                        ...hero,
                        currentPM: Math.min(hero.maxPM, (hero.currentPM ?? hero.maxPM) + 1),
                      })
                    }
                    className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-700 text-cyan-200 font-black text-lg cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* 💀 INCONSCIENTE · SALVACIONES DE MUERTE (D20) cuando PC === 0 */}
            {(hero.currentPC ?? hero.maxPC) <= 0 ? (
              <div className="rounded-2xl p-3.5 border-2 border-red-600/80 bg-gradient-to-b from-red-950/90 to-stone-950 space-y-2.5 shadow-xl">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-black uppercase tracking-wider text-red-300">
                      💀 Inconsciente · Salvación de Muerte (D20)
                    </div>
                    <div className="text-[11px] text-stone-300">
                      10–19: Éxito · 1–9: Fallo · 20: ¡Revives con 1 PC! (3 éxitos = estable · 3 fallos = muerto)
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-center text-xs">
                  <div className="p-2 rounded-xl bg-emerald-950/60 border border-emerald-700/60">
                    <div className="text-[10px] text-emerald-300 font-bold uppercase">Éxitos</div>
                    <div className="font-black text-base text-emerald-200">{deathSaves.successes} / 3</div>
                  </div>
                  <div className="p-2 rounded-xl bg-red-950/70 border border-red-700/60">
                    <div className="text-[10px] text-red-300 font-bold uppercase">Fallos</div>
                    <div className="font-black text-base text-red-200">{deathSaves.failures} / 3</div>
                  </div>
                </div>

                {deathSaves.lastRoll && (
                  <div className="text-center text-xs font-bold text-amber-200 bg-black/40 rounded-lg py-1.5 px-2">
                    {deathSaves.lastRoll}
                  </div>
                )}

                {deathSaves.failures >= 3 ? (
                  <div className="text-center text-xs font-black text-red-300 py-1">
                    ☠️ Has caído en combate. Solo una resurrección o intervención del DM puede devolverte.
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        const r = Math.floor(Math.random() * 20) + 1;
                        if (r === 20) {
                          setDeathSaves({ successes: 0, failures: 0, lastRoll: null });
                          await pushHeroUpdate({ ...hero, currentPC: 1 });
                          showToast('✨ ¡CRÍTICO 20 en Salvación de Muerte! Revives con 1 PC y puedes actuar.');
                          return;
                        }
                        if (r >= 10) {
                          const nextS = deathSaves.successes + 1;
                          if (nextS >= 3) {
                            setDeathSaves({ successes: 0, failures: 0, lastRoll: null });
                            await pushHeroUpdate({ ...hero, currentPC: 1 });
                            showToast(`💚 ¡D20=${r}! Alcanzaste 3 éxitos y recuperas la consciencia con 1 PC.`);
                          } else {
                            setDeathSaves({ ...deathSaves, successes: nextS, lastRoll: `🎲 D20 = ${r} → ✅ Éxito (${nextS}/3)` });
                          }
                        } else {
                          const nextF = deathSaves.failures + 1;
                          setDeathSaves({
                            ...deathSaves,
                            failures: nextF,
                            lastRoll: `🎲 D20 = ${r} → ❌ Fallo (${nextF}/3)`,
                          });
                        }
                      }}
                      className="flex-1 py-2.5 rounded-xl bg-red-700 hover:bg-red-600 text-white text-xs font-black cursor-pointer shadow"
                    >
                      🎲 Tirar Salvación D20
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        setDeathSaves({ successes: 0, failures: 0, lastRoll: null });
                        await pushHeroUpdate({ ...hero, currentPC: 1 });
                        showToast('🤝 Un aliado te ayudó a levantarte (+1 PC).');
                      }}
                      className="px-3 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                    >
                      🤝 Me levantan (+1 PC)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const nextF = Math.min(3, deathSaves.failures + 2);
                        setDeathSaves({
                          ...deathSaves,
                          failures: nextF,
                          lastRoll: `💥 Golpe recibido inconsciente (+2 fallos → ${nextF}/3)`,
                        });
                      }}
                      className="px-3 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-red-300 text-xs font-bold cursor-pointer"
                      title="Si un monstruo te golpea mientras estás inconsciente"
                    >
                      💥 Golpe (+2 fallos)
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* 🏕️ Acciones Tácticas Rápidas (Descanso Corto + Ayudar Aliado) */
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    const curPM = hero.currentPM ?? hero.maxPM;
                    const curPC = hero.currentPC ?? hero.maxPC;
                    if (curPM < hero.maxPM) {
                      const nextPM = Math.min(hero.maxPM, curPM + 1);
                      await pushHeroUpdate({ ...hero, currentPM: nextPM });
                      showToast(`🏕️ Descanso Corto: recuperaste +1 PM (${nextPM}/${hero.maxPM}).`);
                    } else if (curPC < hero.maxPC) {
                      const nextPC = Math.min(hero.maxPC, curPC + 1);
                      await pushHeroUpdate({ ...hero, currentPC: nextPC });
                      showToast(`🏕️ Segundo Aliento (Descanso Corto): recuperaste +1 PC (${nextPC}/${hero.maxPC}).`);
                    } else {
                      showToast('✨ Ya tienes tus PC y PM al máximo.');
                    }
                  }}
                  className="py-2 px-3 rounded-xl bg-indigo-950/70 hover:bg-indigo-900/80 border border-indigo-700/60 text-indigo-100 text-[11px] font-bold cursor-pointer text-left"
                  title="Fuera de combate: gasta tu turno para recuperar +1 PM (o +1 PC si PM están llenos)"
                >
                  <div>🏕️ Descanso Corto</div>
                  <div className="text-[10px] text-indigo-300/80 font-normal">Fuera de combate: +1 PM / +1 PC</div>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    showToast('🤝 Acción Ayudar: das +2 a la tirada D20 o +1 DC a un aliado adyacente.');
                    try {
                      await fetch('/api/actions', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          heroId: hero.id,
                          heroName: hero.name,
                          action: '🤝 Acción Ayudar (+2 D20 o +1 DC a un aliado adyacente)',
                        }),
                      });
                    } catch {
                      // ignore
                    }
                  }}
                  className="py-2 px-3 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/70 border border-emerald-700/60 text-emerald-100 text-[11px] font-bold cursor-pointer text-left"
                  title="Gasta tu acción para potenciar a un compañero adyacente"
                >
                  <div>🤝 Ayudar Aliado</div>
                  <div className="text-[10px] text-emerald-300/80 font-normal">+2 D20 o +1 DC a un compañero</div>
                </button>
              </div>
            )}

            {/* Stats de Combate HQ (actualizados en vivo con Buffs/Debuffs) */}
            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-red-950/30 border border-red-900/50">
                <div className="text-[10px] text-stone-400">ATAQUE</div>
                <div className="font-black text-lg text-red-300">
                  {effectiveAttack} DC
                </div>
                {atkMod !== 0 && (
                  <div className={`text-[10px] font-bold ${atkMod > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    ({atkMod > 0 ? `+${atkMod}` : atkMod})
                  </div>
                )}
              </div>
              <div className="p-2.5 rounded-xl bg-amber-950/30 border border-amber-900/50">
                <div className="text-[10px] text-stone-400">DEFENSA</div>
                <div className="font-black text-lg text-amber-200">
                  {effectiveDefend} DC
                </div>
                {defMod !== 0 && (
                  <div className={`text-[10px] font-bold ${defMod > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    ({defMod > 0 ? `+${defMod}` : defMod})
                  </div>
                )}
              </div>
              <div className="p-2.5 rounded-xl bg-sky-950/30 border border-sky-900/50">
                <div className="text-[10px] text-stone-400">MOVIMIENTO</div>
                <div className="font-black text-base text-sky-200 mt-0.5">
                  {effectiveSpeed} cas
                </div>
                {spdMod !== 0 && (
                  <div className={`text-[10px] font-bold ${spdMod > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    ({spdMod > 0 ? `+${spdMod}` : spdMod} mov)
                  </div>
                )}
              </div>
              <div className="p-2.5 rounded-xl bg-amber-900/20 border border-amber-700/50">
                <div className="text-[10px] text-stone-400">ORO</div>
                <div className="font-black text-sm text-amber-300 mt-0.5">
                  {hero.gold} MO
                </div>
              </div>
            </div>

            {/* Profesión, Rasgo (Quirk), Familiar y Seguidores */}
            {(hero.professionId || hero.quirk || hero.familiar || (hero.followers || []).length > 0) && (
              <div className="grimoire-panel rounded-2xl p-3.5 border-purple-700/50 space-y-2 text-[11px]">
                <div className="font-bold uppercase tracking-wider text-purple-300">
                  🛠️ Identidad de Ciudad y Compañeros
                </div>
                {hero.professionId && (() => {
                  const p = PROFESSIONS.find((x) => x.id === hero.professionId);
                  return p ? (
                    <div className="p-2 rounded-xl bg-stone-950/80 border border-stone-800">
                      <strong className="text-amber-300">{p.icon} Profesión ({p.name}):</strong>{' '}
                      <span className="text-emerald-300">{p.cityBonus}</span>{' '}
                      <span className="text-stone-300">{p.dungeonBonus}</span>
                    </div>
                  ) : null;
                })()}
                {hero.quirk && (
                  <div className="p-2 rounded-xl bg-stone-950/80 border border-stone-800">
                    <strong className="text-purple-300">{hero.quirk.icon} Rasgo ({hero.quirk.name}):</strong>{' '}
                    <span className="text-emerald-300">+ {hero.quirk.bonus}</span>{' '}
                    <span className="text-red-300">- {hero.quirk.drawback}</span>
                  </div>
                )}
                {hero.familiar && (
                  <div className="p-2 rounded-xl bg-purple-950/30 border border-purple-800/50">
                    <strong className="text-purple-200">{hero.familiar.icon} Familiar ({hero.familiar.name}):</strong>{' '}
                    <span className="text-stone-200">{hero.familiar.ability}</span>
                  </div>
                )}
                {(hero.followers || []).map((f) => (
                  <div key={f.id} className="p-2 rounded-xl bg-amber-950/30 border border-amber-800/50">
                    <strong className="text-amber-200">🛡️ Seguidor: {f.name}</strong> ({f.stats}) — {f.ability}
                  </div>
                ))}
              </div>
            )}

            {/* Estados Activos (Completo, Ilustrado e Informado) */}
            {(() => {
              const activeIds = new Set(activeEffects.map((e) => e.id));
              return (
                <div className="grimoire-panel rounded-2xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                      Estados Activos
                    </span>
                    <button
                      onClick={advanceMyTurn}
                      className="px-2.5 py-1 rounded-lg bg-sky-900/70 border border-sky-700 text-sky-200 text-[10px] font-bold cursor-pointer"
                    >
                      +1 Turno
                    </button>
                  </div>

                  {activeEffects.length === 0 ? (
                    <p className="text-[11px] text-slate-400">
                      Sin estados activos ahora mismo. Toca cualquier estado del catálogo para activarlo o ver su regla y cura.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {activeEffects.map((ef) => {
                        const meta = STATUS_CATALOG.find((s) => s.id === ef.id);
                        return (
                          <div
                            key={ef.id}
                            className={`p-2.5 rounded-xl border text-xs flex items-start justify-between gap-2 ${
                              meta?.color ||
                              (ef.type === 'debuff'
                                ? 'bg-red-950/60 border-red-600/70 text-red-100'
                                : 'bg-emerald-950/60 border-emerald-600/70 text-emerald-100')
                            }`}
                          >
                            <div className="space-y-0.5">
                              <div className="font-black">
                                {ef.label} {ef.duration && ef.duration < 90 ? `(${ef.duration}t)` : ''}
                              </div>
                              <div className="text-[11px] opacity-90 leading-snug">
                                {ef.note || meta?.effect}
                              </div>
                              {meta?.cure && (
                                <div className="text-[10px] opacity-80">
                                  <strong>Cura:</strong> {meta.cure}
                                </div>
                              )}
                            </div>
                            <button
                              onClick={() => removeEffect(ef.id)}
                              className="px-1.5 py-0.5 rounded bg-black/40 text-white text-xs cursor-pointer shrink-0"
                              title="Quitar estado"
                            >
                              ✕
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <details className="pt-1 border-t border-slate-800/80">
                    <summary className="text-[11px] font-bold text-purple-300 cursor-pointer select-none">
                      📋 Ver / Marcar todos los Estados ({STATUS_CATALOG.length})
                    </summary>
                    <div className="mt-2.5 space-y-2.5">
                      <div className="space-y-1">
                        <div className="text-[10px] font-black uppercase text-rose-300">Estados Negativos</div>
                        <div className="grid grid-cols-1 gap-1.5">
                          {STATUS_CATALOG.filter((s) => s.type === 'debuff').map((s) => {
                            const isOn = activeIds.has(s.id);
                            return (
                              <button
                                key={s.id}
                                type="button"
                                onClick={() =>
                                  isOn
                                    ? removeEffect(s.id)
                                    : addQuickDebuff({
                                        id: s.id,
                                        label: `${s.icon} ${s.name}`,
                                        type: 'debuff',
                                        duration: 99,
                                        note: s.effect,
                                      })
                                }
                                className={`p-2 rounded-xl border text-left transition cursor-pointer ${
                                  isOn ? `${s.color} ring-2 ring-white/50` : 'bg-slate-950/80 border-slate-800 text-slate-200 hover:border-rose-500/60'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2 text-xs font-black">
                                  <span>{s.icon} {s.name}</span>
                                  <span className="text-[10px]">{isOn ? '✓ ACTIVO' : '+ Marcar'}</span>
                                </div>
                                <div className="text-[10px] text-slate-300 mt-0.5 leading-snug">{s.effect}</div>
                                <div className="text-[10px] text-slate-400 leading-snug">Cura: {s.cure}</div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="text-[10px] font-black uppercase text-emerald-300">Estados Positivos (Buffs)</div>
                        <div className="grid grid-cols-1 gap-1.5">
                          {STATUS_CATALOG.filter((s) => s.type === 'buff').map((s) => {
                            const isOn = activeIds.has(s.id);
                            return (
                              <button
                                key={s.id}
                                type="button"
                                onClick={() =>
                                  isOn
                                    ? removeEffect(s.id)
                                    : addQuickDebuff({
                                        id: s.id,
                                        label: `${s.icon} ${s.name}`,
                                        type: 'buff',
                                        duration: 3,
                                        note: s.effect,
                                      })
                                }
                                className={`p-2 rounded-xl border text-left transition cursor-pointer ${
                                  isOn ? `${s.color} ring-2 ring-white/50` : 'bg-slate-950/80 border-slate-800 text-slate-200 hover:border-emerald-500/60'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2 text-xs font-black">
                                  <span>{s.icon} {s.name}</span>
                                  <span className="text-[10px]">{isOn ? '✓ ACTIVO' : '+ Marcar'}</span>
                                </div>
                                <div className="text-[10px] text-slate-300 mt-0.5 leading-snug">{s.effect}</div>
                                <div className="text-[10px] text-slate-400 leading-snug">{s.cure}</div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </details>
                </div>
              );
            })()}

            {/* Pilares del Héroe */}
            {(() => {
              const pillars = getHeroPillars(hero);
              return (
                <div className="grimoire-panel rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-black uppercase tracking-wider text-amber-400">
                      ⚡ Tus 4 Pilares (Bono a 1d20)
                    </h3>
                    <span className="text-[10px] text-slate-400">Fácil 10 · Media 12 · Difícil 15</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {ATTRIBUTES.map((a) => {
                      const val = pillars[a.id] ?? 1;
                      return (
                        <div key={a.id} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className={`text-xs font-black ${a.color || 'text-amber-300'}`}>
                              {a.icon} {a.name}
                            </span>
                            <span className="text-lg font-black text-white">{formatMod(val)}</span>
                          </div>
                          <p className="text-[10px] text-slate-400 leading-snug">{a.desc}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* Perfil Oficial y Restricciones del Héroe (Limpio y ordenado, sin rasgos/alineamiento viejos) */}
            {(() => {
              const fqH = hero.fqHeroId ? FQ_HEROES.find((h) => h.id === hero.fqHeroId) : null;
              const fqMeta = hero.fqHeroId ? FQ_HERO_SHOWCASE_META[hero.fqHeroId] : null;
              return (
                <div className="grimoire-panel rounded-2xl p-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2 border-b border-stone-800 pb-2">
                    <h3 className="font-bold uppercase tracking-wider text-amber-400">
                      📜 Perfil de tu Héroe
                    </h3>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-lg bg-amber-950/70 border border-amber-500/40 text-amber-200">
                      Rango {hero.level || 1} · {fqH?.size || 'Normal'}
                    </span>
                  </div>
                  {fqMeta?.summary && (
                    <p className="text-stone-200 leading-relaxed">{fqMeta.summary}</p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                    <div className="p-2.5 rounded-xl bg-stone-950/80 border border-stone-800">
                      <div className="text-[10px] font-black uppercase text-stone-400">⚔️ Clase y Saber</div>
                      <div className="text-stone-100 font-bold mt-0.5">
                        {fqH?.name || hero.className}
                        {hero.magicSaber ? ` · ${hero.magicSaber}` : ''}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-rose-950/35 border border-rose-800/50">
                      <div className="text-[10px] font-black uppercase text-rose-300">🚫 Restricciones de Equipo</div>
                      <div className="text-rose-100 mt-0.5 leading-snug">
                        {fqH?.restrictions || hero.restrictions || 'Sin restricciones especiales de clase.'}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </>
        )}

        {/* ==================== TAB 2: EQUIPO E INVENTARIO (ORGANIZADO) ==================== */}
        {tab === 'gear' && (() => {
          const enrichedAll = (hero.inventory || []).map(enrichGearItem);
          const equippedItems = enrichedAll.filter((it) => it.equipped && !it.isConsumable);
          const consumableItems = enrichedAll.filter((it) => it.isConsumable);
          const backpackItems = enrichedAll.filter((it) => !it.equipped && !it.isConsumable);

          const activeWeaponDice = equippedItems
            .filter((it) => it.type === 'Arma' || it.type === 'Artefacto')
            .reduce((max, it) => Math.max(max, it.atkDiceVal || 0), 0);
          const activeDefBonus = equippedItems
            .filter((it) => it.type === 'Armadura')
            .reduce((sum, it) => sum + (it.defDiceVal || 0), 0);

          const renderItemCard = (it) => {
            const lvlReq = checkItemLevelRequirement(it, hero);
            const compat = checkCanEquip(it, hero);
            const slotMeta = !it.isConsumable ? getEquipSlotInfo(it) : null;
            const rMeta = getRarityMeta(it.rarity || 'comun');
            // Comparador automático contra tu arma equipada actual
            let compareBadge = null;
            if (!it.equipped && (it.type === 'Arma' || it.type === 'Artefacto') && it.atkDiceVal > 0 && activeWeaponDice > 0) {
              const diff = it.atkDiceVal - activeWeaponDice;
              if (diff > 0) {
                compareBadge = { text: `⬆️ Mejor (+${diff} DC vs tu arma)`, cls: 'bg-emerald-600 text-black' };
              } else if (diff < 0) {
                compareBadge = { text: `⬇️ Menor (${diff} DC vs tu arma)`, cls: 'bg-stone-800 text-stone-400' };
              } else {
                compareBadge = { text: `= Mismo ataque (${it.atkDiceVal} DC)`, cls: 'bg-stone-800 text-stone-300' };
              }
            }

            return (
              <div
                key={it.id}
                className={`p-3.5 rounded-2xl border-2 space-y-2 ${rMeta.border} ${
                  it.equipped ? 'bg-emerald-950/25' : 'grimoire-panel'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${rMeta.badge}`}>
                        {rMeta.name}
                      </span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-stone-800 text-amber-300">
                        {it.type}
                      </span>
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded border ${
                          lvlReq.ok
                            ? 'bg-stone-900 border-stone-700 text-stone-300'
                            : 'bg-red-950/90 border-red-500/80 text-red-200'
                        }`}
                      >
                        {lvlReq.ok ? `Nv. ${lvlReq.minLevel}` : `🔒 Nv. ${lvlReq.minLevel}`}
                      </span>
                      {slotMeta && slotMeta.slot !== 'misc' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-200">
                          {slotMeta.icon} {slotMeta.label}
                        </span>
                      )}
                      {it.dice && (
                        <span className="text-[10px] font-black px-2 py-0.5 rounded bg-red-950/80 border border-red-700/60 text-red-200">
                          {it.dice}
                        </span>
                      )}
                      {it.equipped && (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-500 text-black">
                          ✓ EQUIPADO
                        </span>
                      )}
                      {compareBadge && (
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded ${compareBadge.cls}`}>
                          {compareBadge.text}
                        </span>
                      )}
                      {!compat.ok && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-red-900 text-red-200">
                          ⚠️ {compat.reason}
                        </span>
                      )}
                    </div>
                    <h4 className="font-display font-bold text-sm text-stone-100 mt-1.5">
                      {it.name}
                    </h4>
                    {(it.hands || it.material || (it.properties && it.properties.length > 0)) && (
                      <div className="flex flex-wrap items-center gap-1 mt-1">
                        {it.hands && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-800/90 border border-stone-600/60 text-stone-200">
                            ✋ {it.hands}
                          </span>
                        )}
                        {it.material && (
                          <span
                            className={`text-[10px] font-black px-2 py-0.5 rounded border ${
                              it.material.toLowerCase().includes('metal pesado')
                                ? 'bg-slate-900 border-slate-500 text-slate-200'
                                : it.material.toLowerCase().includes('rúnica') || it.material.toLowerCase().includes('mithril')
                                  ? 'bg-purple-950/80 border-purple-400/70 text-purple-200'
                                  : 'bg-emerald-950/70 border-emerald-600/60 text-emerald-200'
                            }`}
                          >
                            {it.material.toLowerCase().includes('metal pesado')
                              ? `⚙️ ${it.material}`
                              : it.material.toLowerCase().includes('rúnica') || it.material.toLowerCase().includes('mithril')
                                ? `✨ ${it.material}`
                                : `🧵 ${it.material}`}
                          </span>
                        )}
                        {(it.properties || []).map((prop, pIdx) => {
                          const pLow = String(prop).toLowerCase();
                          const pillCls = pLow.includes('contundente')
                            ? 'bg-amber-950/80 border-amber-500/70 text-amber-200'
                            : pLow.includes('diagonal') || pLow.includes('alcance')
                              ? 'bg-sky-950/80 border-sky-500/70 text-sky-200'
                              : pLow.includes('metálica') || pLow.includes('2 manos')
                                ? 'bg-rose-950/80 border-rose-500/70 text-rose-200'
                                : 'bg-indigo-950/80 border-indigo-500/70 text-indigo-200';
                          return (
                            <span
                              key={`${it.id}-prop-${pIdx}`}
                              className={`text-[10px] font-black px-2 py-0.5 rounded border ${pillCls}`}
                            >
                              {prop}
                            </span>
                          );
                        })}
                      </div>
                    )}
                    {(it.restriction || it.usableBy) && (
                      <div className="text-[11px] text-amber-200/85 mt-1">
                        👤 <strong>Quién puede usarla:</strong> {it.restriction || it.usableBy}
                      </div>
                    )}
                  </div>
                </div>

                {(it.effectText || it.effect || it.traits || it.notes) && (
                  <div className="text-xs text-emerald-100 bg-emerald-950/35 p-2.5 rounded-xl border border-emerald-800/40 leading-relaxed">
                    <strong>✨ Reglas y efecto:</strong> {it.effectText || it.effect || it.traits || it.notes}
                  </div>
                )}

                {it.flaw && (
                  <div className="text-xs text-red-200 bg-red-950/40 p-2.5 rounded-xl border border-red-800/50">
                    <strong>⚠️ Desventaja / Coste:</strong> {it.flaw}
                  </div>
                )}

                {it.equipped && (() => {
                  const activePower = getItemActivePower(it);
                  if (!activePower) return null;
                  const rem = activePower.maxPerMission !== null
                    ? (usesLeft[activePower.key] !== undefined ? usesLeft[activePower.key] : activePower.maxPerMission)
                    : null;
                  const exhausted = rem !== null && rem <= 0;
                  return (
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        disabled={exhausted}
                        onClick={() => triggerEquippedItemPower(it, activePower)}
                        className={`flex-1 py-2 px-3 rounded-xl text-xs font-black cursor-pointer transition ${
                          exhausted
                            ? 'bg-stone-900 border border-stone-700 text-stone-500 cursor-not-allowed'
                            : 'bg-purple-700 hover:bg-purple-600 text-white shadow'
                        }`}
                      >
                        {exhausted
                          ? `✓ ${activePower.label} — Usada (0/${activePower.maxPerMission})`
                          : `${activePower.icon} ${activePower.label} (${rem !== null ? `${rem}/${activePower.maxPerMission} · ` : ''}${activePower.badge})`}
                      </button>
                      {exhausted && (
                        <button
                          type="button"
                          onClick={async () => {
                            if (lastActionUndo && lastActionUndo.label.includes(it.name)) {
                              await undoLastAction();
                              return;
                            }
                            const nextUses = { ...usesLeft, [activePower.key]: activePower.maxPerMission };
                            setUsesLeft(nextUses);
                            await pushHeroUpdate({ ...hero, usesLeft: nextUses });
                            showToast(`↩️ Restaurada habilidad de ${it.name} (${activePower.maxPerMission}/${activePower.maxPerMission}).`);
                          }}
                          className="px-3 py-2 rounded-xl bg-amber-950/90 hover:bg-amber-800 border border-amber-500/60 text-amber-200 text-xs font-black cursor-pointer shrink-0"
                          title="Deshacer uso accidental de esta habilidad"
                        >
                          ↩️ Deshacer
                        </button>
                      )}
                    </div>
                  );
                })()}

                <div className="flex flex-wrap gap-2 pt-1">
                  {!it.isConsumable && compat.ok && (
                    <button
                      onClick={() => toggleEquipItem(it.id)}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                        it.equipped
                          ? 'bg-stone-800 hover:bg-stone-700 text-stone-200'
                          : 'bg-emerald-700 hover:bg-emerald-600 text-white'
                      }`}
                    >
                      {it.equipped ? 'Guardar en Mochila' : 'Equipar'}
                    </button>
                  )}
                  {it.isConsumable && (
                    <button
                      disabled={!lvlReq.ok}
                      onClick={() => {
                        if (!lvlReq.ok) {
                          showToast(`🔒 ${it.name} requiere Nivel ${lvlReq.minLevel} (eres Nv. ${lvlReq.heroLevel}).`);
                          return;
                        }
                        consumeItem(it.id);
                      }}
                      className={`flex-1 py-2 rounded-xl text-xs font-black ${
                        lvlReq.ok
                          ? 'bg-amber-500 hover:bg-amber-400 text-black cursor-pointer'
                          : 'bg-stone-800 border border-red-800/60 text-red-300 cursor-not-allowed'
                      }`}
                    >
                      {lvlReq.ok ? '🧪 Usar / Beber' : `🔒 Requiere Nv. ${lvlReq.minLevel}`}
                    </button>
                  )}
                  {allHeroes.filter((h) => h.id !== hero.id).length > 0 && (
                    <button
                      onClick={() => {
                        const others = allHeroes.filter((h) => h.id !== hero.id);
                        setTradeItemId(tradeItemId === it.id ? null : it.id);
                        if (!tradeTargetId && others[0]) setTradeTargetId(others[0].id);
                      }}
                      className="px-3 py-2 rounded-xl bg-sky-900/70 hover:bg-sky-800 border border-sky-600/60 text-sky-100 text-xs font-bold cursor-pointer"
                    >
                      🤝 Pasar
                    </button>
                  )}
                </div>

                {tradeItemId === it.id && allHeroes.filter((h) => h.id !== hero.id).length > 0 && (
                  <div className="p-2.5 rounded-xl bg-sky-950/50 border border-sky-700/60 flex flex-wrap items-center gap-2 text-xs">
                    <select
                      value={tradeTargetId || allHeroes.find((h) => h.id !== hero.id)?.id || ''}
                      onChange={(e) => setTradeTargetId(e.target.value)}
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-stone-950 border border-sky-700 text-stone-100"
                    >
                      {allHeroes
                        .filter((h) => h.id !== hero.id)
                        .map((h) => (
                          <option key={h.id} value={h.id}>
                            Dar a: {h.name} ({h.className})
                          </option>
                        ))}
                    </select>
                    <button
                      onClick={() =>
                        transferItemToAlly(
                          it.id,
                          tradeTargetId || allHeroes.find((h) => h.id !== hero.id)?.id
                        )
                      }
                      className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-black cursor-pointer"
                    >
                      Enviar →
                    </button>
                  </div>
                )}
              </div>
            );
          };

          return (
            <div className="space-y-3.5">
              {/* Resumen Compacto de Recursos y Bonos Activos */}
              <div className="grimoire-panel rounded-2xl p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-black text-amber-300">
                    <Coins className="w-4 h-4" /> {hero.gold} MO
                  </span>
                  <span className="text-stone-400 font-semibold">
                    Espacios: {enrichedAll.length}/10
                  </span>
                </div>
                <div className="pt-2 border-t border-stone-800 grid grid-cols-2 gap-2 text-center text-[11px]">
                  <div className="py-1.5 px-2 rounded-xl bg-red-950/35 border border-red-900/50 text-red-200 font-bold">
                    ⚔️ Arma: {activeWeaponDice > 0 ? `${activeWeaponDice} DC` : `${hero.attackDice} DC`}
                  </div>
                  <div className="py-1.5 px-2 rounded-xl bg-emerald-950/35 border border-emerald-900/50 text-emerald-200 font-bold">
                    🛡️ Armadura: +{activeDefBonus} Def
                  </div>
                </div>
              </div>

              {/* 4 Sub-Pestañas Limpias: Puesto, Uso, Mochila y Crafteo Digital */}
              <div className="grid grid-cols-4 gap-1 bg-stone-950/90 p-1 rounded-xl border border-stone-800 text-[10px] font-bold">
                <button
                  onClick={() => setGearSubTab('equipped')}
                  className={`py-2 rounded-lg cursor-pointer transition ${
                    gearSubTab === 'equipped'
                      ? 'bg-emerald-600 text-black shadow'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  🛡️ Equipado ({equippedItems.length})
                </button>
                <button
                  onClick={() => setGearSubTab('consumables')}
                  className={`py-2 rounded-lg cursor-pointer transition ${
                    gearSubTab === 'consumables'
                      ? 'bg-amber-500 text-black shadow'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  🧪 Uso ({consumableItems.length})
                </button>
                <button
                  onClick={() => setGearSubTab('backpack')}
                  className={`py-2 rounded-lg cursor-pointer transition ${
                    gearSubTab === 'backpack'
                      ? 'bg-sky-500 text-black shadow'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  🎒 Mochila ({backpackItems.length})
                </button>
                <button
                  onClick={() => setGearSubTab('craft')}
                  className={`py-2 rounded-lg cursor-pointer transition ${
                    gearSubTab === 'craft'
                      ? 'bg-purple-600 text-white shadow'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  ⚒️ Crafteo
                </button>
              </div>

              {enrichedAll.length === 0 && gearSubTab !== 'craft' ? (
                <div className="grimoire-panel rounded-2xl p-8 text-center text-stone-400 text-sm">
                  Tu mochila está vacía. Cuando encuentres tesoros, el DM te los enviará directo aquí.
                </div>
              ) : (
                <>
                  {gearSubTab === 'equipped' && (
                    <div className="space-y-2.5">
                      {/* Resumen Visual de Ranuras de Equipo */}
                      {(() => {
                        const eqBySlot = (slotKey) => equippedItems.filter((it) => getEquipSlotInfo(it).slot === slotKey);
                        const w2h = eqBySlot('weapon_2h')[0];
                        const w1h = eqBySlot('weapon_1h')[0];
                        const sh = eqBySlot('shield')[0];
                        const hd = eqBySlot('head')[0];
                        const tr = eqBySlot('torso')[0];
                        const cl = eqBySlot('cloak')[0];
                        const br = eqBySlot('hands_armor')[0];
                        const bt = eqBySlot('boots')[0];
                        const am = eqBySlot('amulet')[0];
                        const rings = eqBySlot('ring');
                        const slotBadges = [
                          { label: w2h ? `⚔️ 2M: ${w2h.name}` : w1h ? `🗡️ Arma: ${w1h.name}` : '🗡️ Arma: Vacío', active: Boolean(w2h || w1h) },
                          { label: w2h ? '🛡️ Escudo: Ocupado (2M)' : sh ? `🛡️ ${sh.name}` : '🛡️ Escudo: Vacío', active: Boolean(sh) },
                          { label: hd ? `🪖 ${hd.name}` : '🪖 Cabeza: Vacío', active: Boolean(hd) },
                          { label: tr ? `🦺 ${tr.name}` : '🦺 Torso: Vacío', active: Boolean(tr) },
                          { label: cl ? `🧥 ${cl.name}` : '🧥 Capa: Vacío', active: Boolean(cl) },
                          { label: br ? `🧤 ${br.name}` : '🧤 Brazales: Vacío', active: Boolean(br) },
                          { label: bt ? `🥾 ${bt.name}` : '🥾 Botas: Vacío', active: Boolean(bt) },
                          { label: `💍 Anillos: ${rings.length}/2`, active: rings.length > 0 },
                          { label: am ? `📿 ${am.name}` : '📿 Amuleto: 0/1', active: Boolean(am) },
                          ...(metallicArmorCount > 0
                            ? [{ label: `⚙️ Metal: −${metallicArmorCount} Vientos`, active: true, warn: true }]
                            : []),
                          ...(windsBonusFromGear > 0
                            ? [{ label: `✨ Vientos: +${windsBonusFromGear}`, active: true }]
                            : []),
                        ];
                        return (
                          <div className="p-2.5 rounded-2xl bg-stone-950/90 border border-stone-800 flex flex-wrap gap-1.5 text-[10px]">
                            {slotBadges.map((sb, idx) => (
                              <span
                                key={idx}
                                className={`px-2 py-1 rounded-lg font-bold border ${
                                  sb.warn
                                    ? 'bg-rose-950/70 border-rose-600/60 text-rose-200'
                                    : sb.active
                                      ? 'bg-emerald-950/70 border-emerald-600/50 text-emerald-200'
                                      : 'bg-stone-900/70 border-stone-800 text-stone-500'
                                }`}
                              >
                                {sb.label}
                              </span>
                            ))}
                          </div>
                        );
                      })()}

                      {equippedItems.length === 0 ? (
                        <div className="grimoire-panel rounded-2xl p-6 text-center text-stone-400 text-xs">
                          No llevas nada equipado aún. Ve a <strong>🎒 Mochila</strong> para equipar tu arma o armadura.
                        </div>
                      ) : (
                        equippedItems.map(renderItemCard)
                      )}
                    </div>
                  )}

                  {gearSubTab === 'consumables' && (
                    <div className="space-y-2.5">
                      {consumableItems.length === 0 ? (
                        <div className="grimoire-panel rounded-2xl p-6 text-center text-stone-400 text-xs">
                          No tienes pociones ni pergaminos en este momento.
                        </div>
                      ) : (
                        consumableItems.map(renderItemCard)
                      )}
                    </div>
                  )}

                  {gearSubTab === 'backpack' && (
                    <div className="space-y-2.5">
                      {backpackItems.length === 0 ? (
                        <div className="grimoire-panel rounded-2xl p-6 text-center text-stone-400 text-xs">
                          Todo tu equipo ya está puesto. Aquí aparecerán los tesoros nuevos que encuentres.
                        </div>
                      ) : (
                        backpackItems.map(renderItemCard)
                      )}
                    </div>
                  )}

                  {gearSubTab === 'craft' && (
                    <div className="space-y-3">
                      <div className="grimoire-panel rounded-2xl p-3.5 space-y-2">
                        <div className="text-xs font-bold text-purple-300">
                          🎒 Tu Bolsa de Materiales Digitales
                        </div>
                        <p className="text-[11px] text-stone-400">
                          Cuando el DM te envíe materiales de monstruos, muebles o trampas aparecerán aquí automáticamente.
                        </p>
                        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                          {MATERIALS_CATALOG.map((m) => {
                            const qty = Number(hero.materials?.[m.id] || 0);
                            return (
                              <div
                                key={m.id}
                                className={`px-2.5 py-1.5 rounded-lg border flex items-center justify-between ${
                                  qty > 0
                                    ? 'bg-stone-900 border-amber-700/60 text-stone-100'
                                    : 'bg-stone-950/60 border-stone-800/70 text-stone-500'
                                }`}
                              >
                                <span>{m.icon} {m.name}</span>
                                <strong className={qty > 0 ? 'text-amber-300' : ''}>×{qty}</strong>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grimoire-panel rounded-2xl p-3.5 space-y-2.5">
                        {(() => {
                          const qualified = isQualifiedAlchemist(hero);
                          const pillars = getHeroPillars(hero);
                          return (
                            <>
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="text-xs font-bold text-amber-300">
                                  🧪 Alquimia en Campo
                                </div>
                                <span
                                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                                    qualified
                                      ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-200'
                                      : 'bg-amber-950/70 border-amber-500/60 text-amber-200'
                                  }`}
                                >
                                  {qualified
                                    ? `✨ Calificado (Ventaja · +${Math.max(pillars.MEN, pillars.SUE) + 2})`
                                    : `🍀 Por Suerte (SUE ${formatMod(pillars.SUE)})`}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-300 leading-snug">
                                Cualquiera puede intentar destilar en cualquier momento: los <strong>Calificados</strong> (Alquimista, Mago, Druida, Clérigo, Gnomo o Prof. Alquimista/Escriba) tiran con <strong>Ventaja</strong>. Sin formación depende de tu <strong>Suerte</strong> (puede salir perfecto, volverse <em>Poción de Destino Imprevisible</em> o fallar).
                              </p>

                              {craftOutcome && (
                                <div
                                  className={`p-2.5 rounded-xl border text-xs space-y-1 ${
                                    craftOutcome.kind === 'crit'
                                      ? 'bg-amber-950/50 border-amber-400 text-amber-100'
                                      : craftOutcome.kind === 'ok'
                                      ? 'bg-emerald-950/45 border-emerald-500 text-emerald-100'
                                      : craftOutcome.kind === 'unstable'
                                      ? 'bg-purple-950/50 border-purple-500 text-purple-100'
                                      : 'bg-rose-950/55 border-rose-500 text-rose-100'
                                  }`}
                                >
                                  <div className="font-bold">{craftOutcome.title}</div>
                                  <div className="text-[11px]">{craftOutcome.text}</div>
                                </div>
                              )}

                              {CRAFTING_RECIPES.filter((r) => !r.onlyInCity && r.id !== 'rec_mejora_artefacto').map((r) => {
                                const canCraft = Object.entries(r.ingredients).every(
                                  ([mId, q]) => Number(hero.materials?.[mId] || 0) >= q
                                );
                                return (
                                  <div
                                    key={r.id}
                                    className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                                      canCraft
                                        ? 'bg-emerald-950/25 border-emerald-700/60'
                                        : 'bg-stone-950/70 border-stone-800 opacity-75'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <strong className="text-amber-200">{r.name}</strong>
                                      <span className="text-[10px] text-emerald-300 font-bold shrink-0">{r.dice}</span>
                                    </div>
                                    <p className="text-[11px] text-stone-300">{r.effect}</p>
                                    <div className="flex flex-wrap gap-1">
                                      {Object.entries(r.ingredients).map(([mId, q]) => {
                                        const mat = getMaterialById(mId);
                                        const have = Number(hero.materials?.[mId] || 0);
                                        return (
                                          <span
                                            key={mId}
                                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                              have >= q ? 'bg-emerald-900/60 text-emerald-200' : 'bg-red-950/60 text-red-300'
                                            }`}
                                          >
                                            {mat.icon} {mat.name} {have}/{q}
                                          </span>
                                        );
                                      })}
                                    </div>
                                    {canCraft && (
                                      <button
                                        onClick={async () => {
                                          const res = rollPotionCraftAttempt(hero, r);
                                          const nextMats = { ...(hero.materials || {}) };
                                          Object.entries(r.ingredients).forEach(([mId, q]) => {
                                            nextMats[mId] = Math.max(0, Number(nextMats[mId] || 0) - q);
                                          });
                                          const nextInv = [...(hero.inventory || [])];
                                          let nextPC = hero.currentPC ?? hero.maxPC;
                                          if (res.pcLoss) nextPC = Math.max(0, nextPC - res.pcLoss);
                                          if (res.item) {
                                            const copies = 1 + (res.qtyBonus || 0);
                                            for (let n = 0; n < copies; n++) {
                                              nextInv.push({
                                                id: `mob-craft-${Date.now()}-${n}`,
                                                ...res.item,
                                                traits: res.item.special,
                                                equipped: false,
                                                qty: 1,
                                              });
                                            }
                                          }
                                          const kindMap = {
                                            critico: 'crit',
                                            exito: 'ok',
                                            imprevisible: 'unstable',
                                            fallo: 'fail',
                                          };
                                          const outcomeObj = {
                                            kind: kindMap[res.outcome] || 'ok',
                                            title: res.title,
                                            text: res.text,
                                          };
                                          await pushHeroUpdate({
                                            ...hero,
                                            currentPC: nextPC,
                                            materials: nextMats,
                                            inventory: nextInv,
                                          });
                                          setCraftOutcome(outcomeObj);
                                          await notifyDMAction({
                                            abilityName: `🧪 Alquimia: ${r.name}`,
                                            attackDice: 0,
                                            damageType: 'Alquimia',
                                            description: `${outcomeObj.title} — ${outcomeObj.text}`,
                                          });
                                        }}
                                        className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-black text-[11px] cursor-pointer"
                                      >
                                        {qualified ? '✨ Destilar con Ventaja' : '🍀 Intentar por Suerte'}
                                      </button>
                                    )}
                                  </div>
                                );
                              })}
                            </>
                          );
                        })()}
                      </div>
                      <div className="p-2.5 rounded-xl bg-sky-950/35 border border-sky-700/50 text-[11px] text-sky-200">
                        🏛️ <strong>Forja de Armas y Armaduras:</strong> El equipo por rareza (Común → Legendario) solo puede forjarse visitando la <strong>Herrería de la Ciudad</strong> entre misiones.
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })()}

        {/* ==================== TAB 3: HABILIDADES Y MAGIA ==================== */}
        {tab === 'skills' && (() => {
          const fqHero = hero.fqHeroId ? FQ_HEROES.find((h) => h.id === hero.fqHeroId) : null;
          if (fqHero) {
            const fqMeta = FQ_HERO_SHOWCASE_META[fqHero.id] || { summary: '', schoolIds: [] };
            const heroEffLevel = getHeroEffectiveLevel(hero);
            const progAbilities = getHeroProgressionAbilities(hero);
            const nextLevelInfo = getNextLevelUnlockPreview(hero);
            const fqSchools = (fqMeta.schoolIds || [])
              .map((sid) => FQ_SPELL_SCHOOLS.find((s) => s.id === sid))
              .filter(Boolean);
            // Si es Vampiro y eligió hechizos con "Afín a la Nigromancia", mostrar SOLO los que él seleccionó
            const vampireNecroNames = Array.isArray(hero.vampireNecroSpells) ? hero.vampireNecroSpells : [];
            const necroSchoolLv1 = FQ_SPELL_SCHOOLS.find((s) => s.id === 'nigromancia1');
            const necroSchoolLv2 = FQ_SPELL_SCHOOLS.find((s) => s.id === 'nigromancia2');
            const vampireAvailableNecroSpells = [
              ...(necroSchoolLv1?.spells || []).map((sp) => ({ ...sp, level: 1 })),
              ...((hero.level || 1) >= 5 ? (necroSchoolLv2?.spells || []).map((sp) => ({ ...sp, level: 2 })) : []),
            ];
            if (fqHero.id === 'fq_vampiro' && vampireNecroNames.length > 0) {
              const chosenLv1 = (necroSchoolLv1?.spells || []).filter((sp) => vampireNecroNames.includes(sp.name));
              const chosenLv2 = (necroSchoolLv2?.spells || []).filter((sp) => vampireNecroNames.includes(sp.name));
              if (chosenLv1.length > 0 && necroSchoolLv1) {
                fqSchools.push({
                  ...necroSchoolLv1,
                  name: 'Nigromancia Nv.1 (Afín a la Nigromancia · Sin penal. Metal)',
                  spells: chosenLv1,
                });
              }
              if (chosenLv2.length > 0 && necroSchoolLv2) {
                fqSchools.push({
                  ...necroSchoolLv2,
                  name: 'Nigromancia Nv.2 (Afín a la Nigromancia · Sin penal. Metal)',
                  spells: chosenLv2,
                });
              }
            }
            const fqRanks = FQ_HERO_RANKS[fqHero.id] || [];
            const isChaosRoller = fqHero.id === 'fq_hechicero_caos' || fqHero.id === 'fq_guerrero_caos';
            const rolledChaos = Array.isArray(hero.rolledChaosSpells) ? hero.rolledChaosSpells : [];

            const rollChaosForPhone = async (count) => {
              const picked = [];
              const seen = new Set();
              let guard = 0;
              while (picked.length < count && guard < 100) {
                guard += 1;
                const r = Math.floor(Math.random() * 20) + 1;
                const sp = FQ_CHAOS_SPELLS_D20.find((x) => r >= x.min && r <= x.max) || FQ_CHAOS_SPELLS_D20[0];
                if (!seen.has(sp.name)) {
                  seen.add(sp.name);
                  let finalName = sp.name;
                  let finalDesc = sp.text;
                  if (r === 13) {
                    const pickUndead = Math.random() < 0.5;
                    finalName = pickUndead ? 'Invocar No-Muertos' : 'Invocar Orcos';
                    finalDesc = pickUndead
                      ? 'Conjura un grupo de Muertos Vivientes alrededor del lanzador (1D6): 1–2 = 4 Esqueletos · 3–4 = 3 Esqueletos y 2 Zombis · 5–6 = 2 Zombis y 2 Momias.'
                      : 'Conjura un grupo de Orcos alrededor del lanzador (1D6): 1–3 = 4 Orcos · 4–5 = 5 Orcos · 6 = 6 Orcos.';
                  }
                  picked.push({
                    id: `chaos_${sp.range}_${r}`,
                    name: finalName,
                    school: 'Magia del Caos',
                    spellLevel: sp.level === 'Nv.3' ? 3 : 2,
                    costPM: 0,
                    dice: 0,
                    desc: finalDesc,
                    usesLabel: sp.uses,
                    rolledD20: r,
                  });
                }
              }
              await pushHeroUpdate({ ...hero, rolledChaosSpells: picked });
              showToast(`🎲 Sorteados ${picked.length} Hechizos del Caos para esta misión.`);
            };

            return (
              <div className="space-y-4">
                {/* Habilidades Exactas de FetenQuest para este Héroe */}
                {/* Banner rápido de Deshacer última activación accidental */}
                {lastActionUndo && (
                  <div className="p-2.5 rounded-2xl bg-amber-950/55 border border-amber-500/70 flex items-center justify-between gap-2 text-xs">
                    <span className="text-amber-100 font-bold truncate">
                      ↩️ ¿Activaste sin querer? ({lastActionUndo.label})
                    </span>
                    <button
                      type="button"
                      onClick={undoLastAction}
                      className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[11px] cursor-pointer shrink-0"
                    >
                      Deshacer todo
                    </button>
                  </div>
                )}

                {/* 🏆 Tarjeta de Progresión: Próximo Nivel */}
                {nextLevelInfo && (
                  <div className="grimoire-panel rounded-2xl p-3.5 border-amber-600/50 bg-gradient-to-r from-amber-950/35 to-stone-950 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black text-amber-300 uppercase tracking-wider">
                        🏆 Nivel Actual: Nv. {nextLevelInfo.currentLevel}
                      </span>
                      {!nextLevelInfo.isMax && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-900/60 text-amber-200 border border-amber-600/50">
                          Faltan {nextLevelInfo.xpNeeded} XP → Nv. {nextLevelInfo.nextLevel}
                        </span>
                      )}
                    </div>
                    {nextLevelInfo.isMax ? (
                      <p className="text-[11px] text-emerald-300 font-bold">{nextLevelInfo.text}</p>
                    ) : (
                      <div className="text-[11px] text-stone-200 space-y-0.5">
                        {nextLevelInfo.nextAbility && (
                          <div>
                            ⚡ <strong className="text-emerald-300">Nueva Habilidad Nv.{nextLevelInfo.nextLevel}:</strong>{' '}
                            {nextLevelInfo.nextAbility.icon} {nextLevelInfo.nextAbility.name}
                          </div>
                        )}
                        <div className="text-stone-300">
                          🔓 <strong className="text-amber-200">Desbloqueas en Nv.{nextLevelInfo.nextLevel}:</strong>{' '}
                          {nextLevelInfo.tierHint}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="grimoire-panel rounded-2xl p-4 border-emerald-600/50 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-black uppercase tracking-wider text-emerald-300">
                      ⚡ Habilidades de {fqHero.name.split('/')[0].trim()} (Nv.1 · Nv.2 · Nv.4 · Nv.6)
                    </h3>
                    <button
                      type="button"
                      onClick={async () => {
                        setUsesLeft({});
                        setCooldowns({});
                        setSpellRepeats({});
                        await pushHeroUpdate({ ...hero, usesLeft: {}, cooldowns: {}, spellRepeats: {}, usedSpells: [] });
                        showToast('✨ Usos de habilidades, equipo y hechizos reiniciados para nueva misión.');
                      }}
                      className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-[10px] font-bold text-amber-300 cursor-pointer"
                    >
                      🔄 Nueva Misión
                    </button>
                  </div>

                  <div className="space-y-2">
                    {progAbilities.map((ab) => {
                      const abKey = `v9ab_${ab.id}`;
                      const isPassive = ab.kind === 'Pasiva' || ab.usesPerMission === null;
                      const maxUses = ab.usesPerMission || 1;
                      const rem = usesLeft[abKey] !== undefined ? usesLeft[abKey] : maxUses;
                      const spent = !isPassive && rem <= 0;

                      return (
                        <div
                          key={ab.id}
                          className={`p-3 rounded-xl border space-y-1.5 text-xs transition ${
                            !ab.unlocked
                              ? 'bg-stone-950/50 border-stone-800/80 opacity-65'
                              : spent
                              ? 'bg-slate-950/60 border-slate-800 opacity-65'
                              : ab.kind === 'Definitiva'
                              ? 'bg-gradient-to-br from-amber-950/40 to-stone-950 border-amber-500/60'
                              : 'bg-slate-950/90 border-emerald-800/50'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <div className="flex items-center gap-1.5">
                              <span>{ab.icon}</span>
                              <strong className={ab.unlocked ? 'text-emerald-200' : 'text-stone-400'}>
                                {ab.name}
                              </strong>
                            </div>
                            <div className="flex items-center gap-1 flex-wrap">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${
                                  ab.unlocked
                                    ? 'bg-emerald-950/80 border-emerald-600/50 text-emerald-200'
                                    : 'bg-red-950/80 border-red-600/60 text-red-200'
                                }`}
                              >
                                {ab.unlocked ? `Nv.${ab.minLevel}` : `🔒 Nv.${ab.minLevel}`}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-slate-900 border border-amber-500/40 text-amber-200 text-[10px] font-bold">
                                {isPassive ? 'Pasiva' : `${ab.kind} · ${rem}/${maxUses}`}
                              </span>
                            </div>
                          </div>

                          <p className="text-[11px] font-semibold text-amber-100/90 leading-snug">{ab.summary}</p>
                          <p className="text-[11px] text-slate-300 leading-snug">{ab.effect}</p>

                          {!ab.unlocked ? (
                            <div className="text-[10px] font-bold text-red-300 pt-1">
                              🔒 Se desbloquea automáticamente al alcanzar Nivel {ab.minLevel} (eres Nv. {heroEffLevel}).
                            </div>
                          ) : !isPassive && (
                            <div className="flex items-center gap-2 pt-1">
                              <button
                                type="button"
                                disabled={spent}
                                onClick={async () => {
                                  saveUndoSnapshot(`Habilidad: ${ab.name}`);
                                  const nextUses = { ...usesLeft, [abKey]: Math.max(0, rem - 1) };
                                  setUsesLeft(nextUses);
                                  const patch = { ...hero, usesLeft: nextUses };
                                  if (ab.healPC) {
                                    patch.currentPC = Math.min(hero.maxPC, (hero.currentPC ?? hero.maxPC) + ab.healPC);
                                  }
                                  if (ab.healPM) {
                                    patch.currentPM = Math.min(hero.maxPM, (hero.currentPM ?? hero.maxPM) + ab.healPM);
                                  }
                                  await pushHeroUpdate(patch);

                                  await notifyDMAction({
                                    abilityName: `${ab.icon} ${ab.name} (${fqHero.name.split('/')[0].trim()})`,
                                    attackDice: 0,
                                    description: ab.effect,
                                  });
                                  showToast(
                                    `⚡ Activaste ${ab.name}${ab.healPC ? ` (+${ab.healPC} PC)` : ''}${ab.healPM ? ` (+${ab.healPM} PM)` : ''}`
                                  );
                                }}
                                className={`flex-1 py-1.5 rounded-lg disabled:opacity-40 text-white font-black text-[11px] cursor-pointer ${
                                  ab.kind === 'Definitiva'
                                    ? 'bg-gradient-to-r from-amber-600 to-red-600 hover:from-amber-500 hover:to-red-500'
                                    : 'bg-emerald-700 hover:bg-emerald-600'
                                }`}
                              >
                                {spent ? '✓ Agotada esta misión' : `⚡ Activar (${rem}/${maxUses}) y Avisar al DM`}
                              </button>
                              {rem < maxUses && (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    if (lastActionUndo && lastActionUndo.label === `Habilidad: ${ab.name}`) {
                                      await undoLastAction();
                                      return;
                                    }
                                    const nextUses = { ...usesLeft, [abKey]: Math.min(maxUses, rem + 1) };
                                    setUsesLeft(nextUses);
                                    await pushHeroUpdate({ ...hero, usesLeft: nextUses });
                                    showToast(`↩️ ${ab.name} restaurada (${Math.min(maxUses, rem + 1)}/${maxUses}).`);
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-black font-black text-[10px] cursor-pointer shrink-0"
                                  title="Deshacer uso accidental"
                                >
                                  ↩️ Deshacer
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Selector Oficial de AFÍN A LA NIGROMANCIA (Vampiro: elige qué hechizos tomar sacrificando PC máx., mín. 4 PC máx.) */}
                {fqHero.id === 'fq_vampiro' && vampireAvailableNecroSpells.length > 0 && (() => {
                  const curPC = hero.currentPC ?? effectiveMaxPC;
                  const baseMaxPC = hero.maxPC || 6;
                  const sacrificedCount = vampireNecroNames.length;
                  const remainingSacrifices = Math.max(0, baseMaxPC - 4);
                  return (
                    <div className="grimoire-panel rounded-2xl p-4 border-purple-600/60 bg-purple-950/20 space-y-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-800/50 pb-2">
                        <div>
                          <div className="font-black uppercase tracking-wider text-purple-200">
                            💀 Afín a la Nigromancia (Antes de cada reto)
                          </div>
                          <div className="text-[11px] text-amber-200 font-bold mt-0.5">
                            PC Máximos actuales: {baseMaxPC} · Puedes sacrificar hasta {remainingSacrifices} PC más (mínimo 4 PC máx.)
                          </div>
                        </div>
                        {sacrificedCount > 0 && (
                          <button
                            type="button"
                            onClick={async () => {
                              await pushHeroUpdate({
                                ...hero,
                                maxPC: baseMaxPC + sacrificedCount,
                                currentPC: Math.min(baseMaxPC + sacrificedCount, curPC + sacrificedCount),
                                vampireNecroSpells: [],
                              });
                              showToast(`↩️ Restaurados +${sacrificedCount} PC máximos (hechizos de Nigromancia devueltos).`);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 text-[10px] font-black cursor-pointer"
                          >
                            ↩️ Reiniciar selección (+{sacrificedCount} PC máx.)
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed">
                        Renuncia a <strong>1 Punto de Cuerpo máximo</strong> por cada hechizo de Nigromancia que desees preparar para este reto. Solo los hechizos que selecciones aquí aparecerán en tu lista para lanzar (y <strong>no sufren penalizador por armadura metálica</strong> en Vientos de la Magia).
                      </p>
                      <div className="space-y-2">
                        {vampireAvailableNecroSpells.map((sp) => {
                          const already = vampireNecroNames.includes(sp.name);
                          return (
                            <div
                              key={sp.name}
                              className={`p-2.5 rounded-xl border space-y-1.5 ${
                                already
                                  ? 'bg-purple-950/60 border-purple-400/80'
                                  : 'bg-slate-950/85 border-slate-800'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <strong className="text-purple-200">
                                  {sp.name}{' '}
                                  <span className="text-[10px] text-amber-300 font-bold">(Nv.{sp.level})</span>
                                </strong>
                                {already ? (
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const nextList = vampireNecroNames.filter((n) => n !== sp.name);
                                      const nextMax = baseMaxPC + 1;
                                      await pushHeroUpdate({
                                        ...hero,
                                        maxPC: nextMax,
                                        currentPC: Math.min(nextMax, curPC + 1),
                                        vampireNecroSpells: nextList,
                                      });
                                      showToast(`↩️ Quitado "${sp.name}" (+1 PC máx. restaurado).`);
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-amber-200 text-[10px] font-black cursor-pointer shrink-0"
                                  >
                                    ✓ Elegido (Quitar)
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={remainingSacrifices <= 0}
                                    onClick={async () => {
                                      const nextMax = Math.max(4, baseMaxPC - 1);
                                      const nextCur = Math.min(nextMax, curPC);
                                      const nextList = [...vampireNecroNames, sp.name];
                                      await pushHeroUpdate({
                                        ...hero,
                                        maxPC: nextMax,
                                        currentPC: nextCur,
                                        vampireNecroSpells: nextList,
                                      });
                                      showToast(`💀 −1 PC máx. (${nextMax}) → "${sp.name}" preparado para el reto.`);
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-purple-700 hover:bg-purple-600 disabled:opacity-40 text-white text-[10px] font-black cursor-pointer shrink-0"
                                  >
                                    −1 PC máx. → Elegir
                                  </button>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-300 leading-snug">{sp.text}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                {/* Tirador de Hechizos del Caos (Hechicero del Caos / Guerrero del Caos Tzeentch) */}
                {isChaosRoller && (
                  <div className="grimoire-panel rounded-2xl p-4 border-rose-600/60 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs font-black uppercase text-rose-300">
                        💀 Hechizos del Caos ({fqHero.id === 'fq_hechicero_caos' ? '4D20' : '2D20 Tzeentch'})
                      </h3>
                      <button
                        type="button"
                        onClick={() => rollChaosForPhone(fqHero.id === 'fq_hechicero_caos' ? 4 : 2)}
                        className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-[11px] cursor-pointer"
                      >
                        🎲 Sortear Hechizos
                      </button>
                    </div>
                    {rolledChaos.length === 0 ? (
                      <p className="text-[11px] text-slate-400">
                        Pulsa Sortear al inicio de la misión para determinar tus Hechizos del Caos al azar.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {rolledChaos.map((sp) => {
                          const used = usedSpells.includes(sp.id);
                          const reqLvl = getSpellRequiredLevel({ roll: sp.rolledD20 });
                          const lvlLocked = heroEffLevel < reqLvl;
                          return (
                            <div key={sp.id} className={`p-3 rounded-xl border space-y-1 text-xs ${used || lvlLocked ? 'bg-slate-950/50 border-slate-800 opacity-60' : 'bg-rose-950/25 border-rose-700/50'}`}>
                              <div className="flex items-center justify-between gap-2">
                                <strong className="text-rose-200">[D20:{sp.rolledD20}] {sp.name}</strong>
                                <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${lvlLocked ? 'bg-red-950 text-red-200 border border-red-600/60' : 'bg-rose-950 text-amber-300'}`}>
                                  {lvlLocked ? `🔒 Req. Nv.${reqLvl}` : `Nv.${reqLvl}`}
                                </span>
                              </div>
                              <div className="text-[10px] text-sky-300 font-semibold">📊 {sp.usesLabel}</div>
                              <p className="text-[11px] text-slate-200 leading-snug">{sp.desc}</p>
                              <div className="flex gap-1.5 mt-1">
                                <button
                                  type="button"
                                  disabled={used || lvlLocked}
                                  onClick={() => castSpell(sp)}
                                  className="flex-1 py-1.5 rounded-lg bg-purple-700 hover:bg-purple-600 disabled:opacity-40 text-white font-black text-[11px] cursor-pointer"
                                >
                                  {lvlLocked
                                    ? `🔒 Requiere Nivel ${reqLvl} (eres Nv.${heroEffLevel})`
                                    : used
                                    ? '✓ Usado'
                                    : '✨ Lanzar (Vientos 2D6)'}
                                </button>
                                {used && (
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      if (lastActionUndo && lastActionUndo.label === `Hechizo: ${sp.name}`) {
                                        await undoLastAction();
                                        return;
                                      }
                                      const nextUsed = usedSpells.filter((id) => id !== sp.id);
                                      await pushHeroUpdate({ ...hero, usedSpells: nextUsed });
                                      showToast(`↩️ Devuelto uso a ${sp.name}.`);
                                    }}
                                    className="px-2.5 py-1.5 rounded-lg bg-amber-950/90 hover:bg-amber-800 border border-amber-500/60 text-amber-200 font-black text-[11px] cursor-pointer shrink-0"
                                    title="Deshacer lanzamiento accidental de este Hechizo del Caos"
                                  >
                                    ↩️
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Escuelas de Hechizos Oficiales de FetenQuest para este Héroe */}
                {fqSchools.length > 0 && (
                  <div className="grimoire-panel rounded-2xl p-4 border-purple-600/50 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-black uppercase text-purple-300">
                        ✨ Hechizos ({fqHero.magicSaber || 'Magia'})
                      </h3>
                      <span className="text-[10px] text-amber-300 font-bold">
                        Vientos 2D6 automáticos
                      </span>
                    </div>

                    {/* Acceso directo a habilidades de armas equipadas que recargan hechizos (ej. Báculo de Ceniza Arcana / Báculo Mágico) */}
                    {(() => {
                      const rechargeItems = (hero.inventory || [])
                        .map(enrichGearItem)
                        .filter((it) => it.equipped)
                        .map((it) => ({ it, power: getItemActivePower(it) }))
                        .filter(({ power }) => power && power.kind === 'recharge_spell');
                      if (rechargeItems.length === 0) return null;
                      return (
                        <div className="space-y-1.5">
                          {rechargeItems.map(({ it, power }) => {
                            const rem = usesLeft[power.key] !== undefined ? usesLeft[power.key] : power.maxPerMission;
                            const exhausted = rem <= 0;
                            return (
                              <div
                                key={it.id}
                                className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-500/60 flex flex-wrap items-center justify-between gap-2"
                              >
                                <div className="text-[11px]">
                                  <div className="font-black text-amber-200">🪄 {it.name}</div>
                                  <div className="text-[10px] text-stone-300">
                                    Recarga 1 uso gastado de cualquier hechizo sin gastar PM ({rem}/{power.maxPerMission} esta misión).
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  disabled={exhausted}
                                  onClick={() => triggerEquippedItemPower(it, power)}
                                  className={`px-3 py-1.5 rounded-lg text-[11px] font-black cursor-pointer ${
                                    exhausted
                                      ? 'bg-stone-900 text-stone-500 cursor-not-allowed'
                                      : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow'
                                  }`}
                                >
                                  {exhausted ? '✓ Usado (0/1)' : '✨ Recargar sin PM'}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}

                    {fqSchools.map((sc) => (
                      <div key={sc.id} className="space-y-1.5">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-1">
                          <strong className="text-xs text-purple-200">{sc.name}</strong>
                          <span className="text-[10px] text-amber-300 font-bold">Nv.{sc.level}</span>
                        </div>
                        {sc.spells.map((sp, spIdx) => {
                          const spId = `fqsp_${sc.id}_${sp.name}`;
                          const reqLvl = getSpellRequiredLevel(sp, spIdx, sc);
                          const lvlLocked = heroEffLevel < reqLvl;
                          const maxUses = sc.level === 1 ? 3 : sc.level === 2 ? 2 : 1;
                          const usedCount = Number(spellRepeats[spId] || 0);
                          const isExhausted = usedCount >= maxUses;
                          const needsPM = usedCount >= 1;
                          return (
                            <div key={spId} className={`p-2.5 rounded-xl border space-y-1 text-xs ${isExhausted || lvlLocked ? 'bg-slate-950/50 border-slate-800 opacity-55' : 'bg-slate-950/90 border-purple-900/50'}`}>
                              <div className="flex items-center justify-between gap-1.5">
                                <strong className={lvlLocked ? 'text-stone-400' : 'text-sky-200'}>{sp.name}</strong>
                                <div className="flex items-center gap-1 shrink-0">
                                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-black ${lvlLocked ? 'bg-red-950 text-red-200 border border-red-600/60' : 'bg-stone-800 text-stone-300'}`}>
                                    {lvlLocked ? `🔒 Nv.${reqLvl}` : `Nv.${reqLvl}`}
                                  </span>
                                  {!lvlLocked && (
                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-950 text-amber-200 font-bold">
                                      Usos: {maxUses - usedCount}/{maxUses}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <p className="text-[11px] text-slate-300 leading-snug">{sp.text}</p>
                              <div className="flex gap-1.5">
                                <button
                                  type="button"
                                  disabled={isExhausted || lvlLocked}
                                  onClick={async () => {
                                    if (lvlLocked) return;
                                    await castSpell({
                                      id: `${spId}_${usedCount}`,
                                      fqSpellKey: spId,
                                      name: sp.name,
                                      school: sc.name,
                                      spellLevel: sc.level,
                                      costPM: needsPM ? 1 : 0,
                                      dice: 0,
                                      desc: sp.text,
                                    });
                                  }}
                                  className="flex-1 py-1.5 rounded-lg bg-purple-700 hover:bg-purple-600 disabled:opacity-40 text-white font-black text-[11px] cursor-pointer"
                                >
                                  {lvlLocked
                                    ? `🔒 Requiere Nivel ${reqLvl} (eres Nv.${heroEffLevel})`
                                    : isExhausted
                                    ? '✓ Agotado este reto'
                                    : needsPM
                                      ? '✨ Repetir (1 PM · Vientos 2D6)'
                                      : '✨ Lanzar Gratis (Vientos 2D6)'}
                                </button>
                                {usedCount > 0 && (
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      if (lastActionUndo && lastActionUndo.label === `Hechizo: ${sp.name}`) {
                                        await undoLastAction();
                                        return;
                                      }
                                      const nextRep = { ...spellRepeats, [spId]: Math.max(0, usedCount - 1) };
                                      setSpellRepeats(nextRep);
                                      await pushHeroUpdate({ ...hero, spellRepeats: nextRep });
                                      showToast(`↩️ Devuelto 1 uso a ${sp.name}.`);
                                    }}
                                    className="px-2.5 py-1.5 rounded-lg bg-amber-950/90 hover:bg-amber-800 border border-amber-500/60 text-amber-200 font-black text-[11px] cursor-pointer shrink-0"
                                    title="Deshacer último lanzamiento accidental de este hechizo"
                                  >
                                    ↩️
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                )}

                {/* Progresión por Niveles (Nv. 1 → Nv. 10) */}
                <div className="grimoire-panel rounded-2xl p-4 space-y-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4" /> Camino de Niveles (Nivel Actual: Nv. {heroEffLevel})
                  </h3>
                  <div className="space-y-1.5 text-xs">
                    {LEVEL_TABLE.map((r) => {
                      const unlocked = r.level <= heroEffLevel;
                      const abAtLevel = progAbilities.find((a) => a.minLevel === r.level);
                      return (
                        <div
                          key={r.level}
                          className={`p-2.5 rounded-xl border flex items-start justify-between gap-2 ${
                            unlocked
                              ? 'bg-emerald-950/30 border-emerald-700/50 text-stone-100'
                              : 'bg-stone-950/60 border-stone-800/70 text-stone-400'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className={`font-bold ${unlocked ? 'text-emerald-300' : 'text-stone-400'}`}>
                              {unlocked ? '✓' : '🔒'} Nv.{r.level} · {r.rankTitle}
                            </div>
                            <div className="leading-snug text-[11px] text-stone-300 mt-0.5">
                              {abAtLevel
                                ? `⚡ Desbloquea: ${abAtLevel.icon} ${abAtLevel.name}`
                                : r.reward}
                            </div>
                          </div>
                          <span className="text-[10px] font-mono text-amber-300/90 shrink-0">
                            {r.xp} XP
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          }

          return (
          <div className="space-y-4">
            {/* Preparación de Misión: Intercambiar Escuelas de Hechizos o Técnicas de Combate */}
            {(() => {
              const loadout = getHeroLoadoutConfig(hero);
              const isSchools = loadout.mode === 'schools';
              const currentSelected = isSchools
                ? Array.isArray(hero.selectedSchools) && hero.selectedSchools.length > 0
                  ? hero.selectedSchools
                  : loadout.defaults
                : Array.isArray(hero.selectedTechniques) && hero.selectedTechniques.length > 0
                ? hero.selectedTechniques
                : loadout.defaults;

              const togglePick = async (val) => {
                const exists = currentSelected.includes(val);
                let next;
                if (exists) {
                  if (currentSelected.length <= 1) return; // Siempre mantener al menos 1
                  next = currentSelected.filter((x) => x !== val);
                } else {
                  if (currentSelected.length >= loadout.maxPicks) {
                    next = [...currentSelected.slice(1), val];
                  } else {
                    next = [...currentSelected, val];
                  }
                }
                await pushHeroUpdate(
                  isSchools
                    ? { ...hero, selectedSchools: next }
                    : { ...hero, selectedTechniques: next }
                );
                showToast(
                  isSchools
                    ? `🔮 Escuelas preparadas: ${next.join(', ')}`
                    : `⚔️ Técnicas preparadas actualizadas (${next.length}/${loadout.maxPicks})`
                );
              };

              const activeSummaryLabels = isSchools
                ? currentSelected
                : COMBAT_TECHNIQUES.filter((t) => currentSelected.includes(t.id)).map((t) => `${t.icon} ${t.name.split(' ')[0]}`);

              return (
                <details className="grimoire-panel rounded-2xl p-3 border-purple-600/50 space-y-2">
                  <summary className="cursor-pointer list-none flex items-center justify-between gap-2">
                    <div className="min-w-0 flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] font-black uppercase text-purple-300 shrink-0">
                        🎯 Preparado ({currentSelected.length}/{loadout.maxPicks}):
                      </span>
                      {activeSummaryLabels.map((lbl, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-purple-950/80 border border-purple-500/50 text-purple-100 font-bold"
                        >
                          {lbl}
                        </span>
                      ))}
                    </div>
                    <span className="text-[10px] font-black text-amber-300 shrink-0">Cambiar ▾</span>
                  </summary>

                  <div className="pt-2 border-t border-slate-800 space-y-2">
                    <div className="grid grid-cols-2 gap-1.5">
                      {isSchools
                        ? loadout.options.map((sch) => {
                            const on = currentSelected.includes(sch);
                            return (
                              <button
                                key={sch}
                                type="button"
                                onClick={() => togglePick(sch)}
                                className={`px-2.5 py-2 rounded-xl border text-xs font-bold text-left cursor-pointer transition flex items-center justify-between ${
                                  on
                                    ? 'bg-purple-700/80 border-purple-400 text-white'
                                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-purple-500/60'
                                }`}
                              >
                                <span>🔮 {sch}</span>
                                <span className="text-[10px]">{on ? '✓' : '+'}</span>
                              </button>
                            );
                          })
                        : COMBAT_TECHNIQUES.map((tech) => {
                            const on = currentSelected.includes(tech.id);
                            return (
                              <button
                                key={tech.id}
                                type="button"
                                onClick={() => togglePick(tech.id)}
                                className={`px-2.5 py-2 rounded-xl border text-left cursor-pointer transition flex items-center justify-between gap-1 ${
                                  on
                                    ? 'bg-amber-600/25 border-amber-400 text-amber-100'
                                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-amber-500/50'
                                }`}
                              >
                                <span className="text-[11px] font-bold truncate">
                                  {tech.icon} {tech.name.replace(/\s*\([^)]+\)/g, '')}
                                </span>
                                <span className="text-[10px] shrink-0">{on ? '✓' : '+'}</span>
                              </button>
                            );
                          })}
                    </div>

                    {!isSchools && (
                      <div className="p-2 rounded-xl bg-slate-950/90 border border-slate-800 space-y-1 text-[10px] text-slate-300">
                        {COMBAT_TECHNIQUES.filter((t) => currentSelected.includes(t.id)).map((t) => (
                          <div key={t.id} className="leading-snug">
                            <strong className="text-amber-300">{t.icon} {t.name}:</strong> {t.desc}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </details>
              );
            })()}

            {/* Botones de Activación de Habilidades con Cooldown / Usos (Notifican en Vivo al DM) */}
            <div className="grimoire-panel rounded-2xl p-4 space-y-3 border-amber-600/50">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <Swords className="w-4 h-4 text-red-400" /> Activar Acción / Habilidad (Avisa al DM)
                </h3>
                <div className="flex gap-1.5">
                  <button
                    onClick={advanceMyTurn}
                    className="px-2.5 py-1 rounded-lg bg-sky-800 hover:bg-sky-700 text-white text-[10px] font-bold cursor-pointer"
                  >
                    +1 Turno
                  </button>
                  <button
                    onClick={resetMissionUses}
                    className="px-2 py-1 rounded-lg bg-stone-800 text-stone-300 text-[10px] font-bold cursor-pointer"
                  >
                    Reiniciar
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {getHeroActiveAbilities().map((ab) => {
                  const cd = cooldowns[ab.id] || 0;
                  const rem = usesLeft[ab.id] !== undefined ? usesLeft[ab.id] : ab.maxUses;
                  const curPM = hero.currentPM ?? hero.maxPM;
                  const noPM = (ab.costPM || 0) > curPM;
                  const blocked = cd > 0 || (ab.maxUses !== null && rem <= 0) || noPM;
                  const chosenDragonEl = hero.dragonElement || (hero.raceName?.includes('Hielo') ? 'Hielo' : 'Fuego');
                  const usedLvl1Spells = getHeroSpells().filter((s) => s.level === 1 && usedSpells.includes(s.id));

                  return (
                    <div
                      key={ab.id}
                      className={`p-3 rounded-xl border space-y-2 ${
                        blocked
                          ? 'bg-stone-950/60 border-stone-800 opacity-65'
                          : 'bg-stone-900/90 border-amber-800/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-sm text-amber-200 flex flex-wrap items-center gap-1.5">
                            <span>{ab.name}</span>
                            {ab.costPM > 0 && (
                              <span className="text-[10px] font-black px-2 py-0.5 rounded bg-cyan-950 border border-cyan-700 text-cyan-200">
                                Coste: {ab.costPM} PM
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-stone-300 mt-0.5 leading-snug">{ab.desc}</div>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-950 text-red-200 shrink-0">
                          {ab.dice > 0 ? `${ab.dice} DC · ${ab.damageType}` : ab.damageType}
                        </span>
                      </div>

                      {/* Selector de elemento para Sangre de Dragón */}
                      {ab.chooseElement && (
                        <div className="flex items-center gap-1.5 text-[11px]">
                          <span className="text-stone-400">Elemento:</span>
                          {['Fuego', 'Hielo'].map((el) => (
                            <button
                              key={el}
                              type="button"
                              onClick={() => pushHeroUpdate({ ...hero, dragonElement: el })}
                              className={`px-2.5 py-0.5 rounded-lg font-bold border cursor-pointer ${
                                chosenDragonEl === el
                                  ? 'bg-amber-600 text-black border-amber-300'
                                  : 'bg-stone-950 text-stone-400 border-stone-700'
                              }`}
                            >
                              {el === 'Fuego' ? '🔥 Fuego' : '❄️ Hielo'}
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Selector de aliado objetivo para habilidades de curación (ej: Manos Sanadoras, Imposición de Manos) */}
                      {ab.targetAlly && allHeroes.length > 0 && (
                        <div className="flex items-center gap-2 text-[11px]">
                          <span className="text-emerald-300 font-bold shrink-0">💚 ¿A quién curas?:</span>
                          <select
                            value={allyTargetId || allHeroes.find((h) => h.id !== hero.id)?.id || hero.id}
                            onChange={(e) => setAllyTargetId(e.target.value)}
                            className="flex-1 px-2 py-1 rounded-lg bg-stone-950 border border-emerald-700/70 text-stone-100"
                          >
                            {allHeroes.map((h) => (
                              <option key={h.id} value={h.id}>
                                {h.name}{h.id === hero.id ? ' (Yo mismo)' : ''} ({h.currentPC ?? h.maxPC}/{h.maxPC} PC)
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-[11px] font-semibold text-stone-300">
                          {ab.maxUses === null
                            ? ab.costPM > 0
                              ? `🔮 Usa tus PM (${curPM}/${hero.maxPM})`
                              : '♾️ Uso libre (no se agota)'
                            : `Usos: ${rem}/${ab.maxUses} por misión`}
                          {cd > 0 && <span className="text-sky-400 ml-2">⏳ Cooldown: {cd}t</span>}
                        </div>
                        <div className="flex gap-1.5">
                          {ab.canRechargeSpell && usedLvl1Spells.length > 0 && (
                            <button
                              disabled={curPM < 1}
                              onClick={() => setRechargePickerOpen((v) => !v)}
                              className="px-2.5 py-1.5 rounded-lg bg-purple-800 hover:bg-purple-700 disabled:opacity-40 text-white text-[11px] font-bold cursor-pointer"
                            >
                              🔄 Recargar Hechizo (-1 PM)
                            </button>
                          )}
                          <button
                            disabled={blocked}
                            onClick={() => triggerAbilityToDM(ab)}
                            className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-red-700 to-amber-600 hover:from-red-600 hover:to-amber-500 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
                          >
                            {cd > 0
                              ? `Enfriando (${cd})`
                              : ab.maxUses !== null && rem <= 0
                              ? 'Agotado'
                              : noPM
                              ? 'Sin PM'
                              : '⚡ Activar'}
                          </button>
                        </div>
                      </div>

                      {ab.canRechargeSpell && rechargePickerOpen && usedLvl1Spells.length > 0 && (
                        <div className="p-2.5 rounded-xl bg-purple-950/50 border border-purple-700/60 space-y-1.5">
                          <div className="text-[10px] font-bold uppercase text-purple-300">
                            Elige un hechizo de Nivel 1 usado para recargarlo (-1 PM):
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {usedLvl1Spells.map((sp) => (
                              <button
                                key={sp.id}
                                onClick={() => rechargeSpellWithEther(sp.id)}
                                className="px-2.5 py-1 rounded-lg bg-purple-700 hover:bg-purple-600 text-white text-[11px] font-bold cursor-pointer"
                              >
                                ✨ {sp.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Si la raza es puramente PASIVA, mostrarla claramente como pasiva siempre activa */}
              {RACIAL_ACTIONS[hero.raceId] && !RACIAL_ACTIONS[hero.raceId].active && (
                <div className="p-3 rounded-xl bg-emerald-950/25 border border-emerald-800/50 text-xs">
                  <div className="font-bold text-emerald-300">
                    ✨ Rasgo Racial Pasivo (Siempre Activo): {raceData?.traitName || hero.raceName}
                  </div>
                  <p className="text-stone-300 mt-0.5 leading-snug">{raceData?.traitDesc || hero.raceTrait}</p>
                </div>
              )}
            </div>

            {/* Grimorio / Hechizos Interactivos (1 uso por misión + Repetir por Vientos de la Magia) */}
            {getHeroSpells().length > 0 && (
              <div className="grimoire-panel rounded-2xl p-4 space-y-2.5 border-purple-700/50">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-purple-300">
                    📜 Tus Hechizos / Cantos ({getHeroSpells().length - usedSpells.filter((id) => getHeroSpells().some((s) => s.id === id)).length}/{getHeroSpells().length} disponibles)
                  </h3>
                  <span className="text-[10px] text-stone-400">Repetir: -1 PM (2d6 Vientos)</span>
                </div>

                {windsResult && (
                  <div
                    className={`p-3 rounded-xl border text-xs space-y-1 ${
                      windsResult.outcome === 'critico' || windsResult.outcome === 'favorable'
                        ? 'bg-emerald-950/50 border-emerald-500 text-emerald-100'
                        : windsResult.outcome === 'pifia' || windsResult.outcome === 'inestable'
                        ? 'bg-rose-950/55 border-rose-500 text-rose-100'
                        : 'bg-purple-950/50 border-purple-500 text-purple-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-black">
                      <span>{windsResult.title}</span>
                      <button
                        onClick={() => setWindsResult(null)}
                        className="text-[10px] px-1.5 py-0.5 rounded bg-black/40 text-white cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                    <p className="text-[11px] leading-snug">{windsResult.text}</p>
                  </div>
                )}

                <div className="space-y-2 text-xs">
                  {getHeroSpells().map((sp) => {
                    const isUsed = usedSpells.includes(sp.id);
                    const curPM = hero.currentPM ?? hero.maxPM;
                    const noPM = (sp.costPM || 0) > curPM;
                    const maxRepeats = (sp.level || 1) === 1 ? 2 : (sp.level || 1) === 2 ? 1 : 0;
                    const usedReps = Number(spellRepeats[sp.id] || 0);
                    const canRepeat = isUsed && maxRepeats > 0 && usedReps < maxRepeats && curPM >= 1;

                    const repeatSpellByWinds = async () => {
                      const res = rollWindsOfMagic(isShock);
                      let nextPC = hero.currentPC ?? hero.maxPC;
                      let nextPM = Math.max(0, curPM - res.pmCost);
                      let nextEffects = [...(hero.activeEffects || [])];
                      if (res.chaos?.entry) {
                        const ce = res.chaos.entry;
                        if (typeof ce.pcSet === 'number') nextPC = Math.min(nextPC, ce.pcSet);
                        if (ce.pcDelta) nextPC = Math.max(0, Math.min(hero.maxPC, nextPC + ce.pcDelta));
                        if (ce.pmDelta) nextPM = Math.max(0, Math.min(hero.maxPM, nextPM + ce.pmDelta));
                        if (ce.buff) nextEffects = [...nextEffects.filter((e) => e.id !== ce.buff.id), ce.buff];
                        if (ce.debuff) nextEffects = [...nextEffects.filter((e) => e.id !== ce.debuff.id), ce.debuff];
                      }
                      if (res.castSuccess) {
                        if (sp.effectiveHealPC > 0) nextPC = Math.min(hero.maxPC, nextPC + sp.effectiveHealPC);
                        if (sp.effectiveHealPM > 0) nextPM = Math.min(hero.maxPM, nextPM + sp.effectiveHealPM);
                        if (sp.buff) nextEffects = [...nextEffects.filter((e) => e.id !== sp.buff.id), sp.buff];
                      }
                      if (res.consumeUse) {
                        setSpellRepeats((prev) => ({ ...prev, [sp.id]: (prev[sp.id] || 0) + 1 }));
                      }
                      await pushHeroUpdate({
                        ...hero,
                        currentPC: nextPC,
                        currentPM: nextPM,
                        activeEffects: nextEffects,
                      });
                      setWindsResult(res);
                      await notifyDMAction({
                        abilityName: `🌪️ Vientos (${res.total}): ${sp.name}`,
                        attackDice: res.castSuccess ? sp.effectiveDice || 0 : 0,
                        damageType: 'Mágico',
                        isMagic: true,
                        isFire: Boolean(sp.isFire),
                        description: `${res.title} — ${res.text}`,
                      });
                    };

                    return (
                      <div
                        key={sp.id}
                        className={`p-3 rounded-xl border transition space-y-1.5 ${
                          isUsed && !canRepeat
                            ? 'bg-stone-950/50 border-stone-800/80 opacity-55'
                            : 'bg-stone-950 border-purple-900/60'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className={`font-bold flex flex-wrap items-center gap-1.5 ${isUsed ? 'text-stone-400' : 'text-purple-200'}`}>
                              <span className={isUsed ? 'line-through' : ''}>[{sp.school}] {sp.name}</span>
                              <span className={`text-[10px] px-1.5 py-0.5 rounded font-black ${
                                (sp.spellLevel || 1) > 1
                                  ? 'bg-amber-500/25 text-amber-200 border border-amber-400/60'
                                  : 'bg-stone-800 text-stone-300 border border-stone-700'
                              }`}>
                                Nv.{sp.spellLevel || 1}
                              </span>
                              {sp.effectiveDice > 0 && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-950 text-rose-200 border border-rose-700/60">
                                  {sp.effectiveDice} DC
                                </span>
                              )}
                              {sp.effectiveHealPC > 0 && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-200 border border-emerald-700/60">
                                  +{sp.effectiveHealPC} PC
                                </span>
                              )}
                              {sp.costPM > 0 && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                                  -{sp.costPM} PM
                                </span>
                              )}
                            </div>
                            <p className="text-stone-300 mt-0.5 leading-snug">{sp.desc}</p>
                            {sp.upgradeBonusText && (
                              <p className="text-[10px] text-amber-300 mt-0.5 font-semibold">
                                ★ Mejora Nv.{sp.spellLevel} ({sp.upgradeTag}): {sp.upgradeBonusText}
                              </p>
                            )}
                          </div>
                          <div className="flex flex-col gap-1 shrink-0">
                            {!isUsed ? (
                              <button
                                disabled={noPM}
                                onClick={() => castSpell(sp)}
                                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                                  noPM
                                    ? 'bg-stone-800 text-red-300 cursor-not-allowed'
                                    : 'bg-purple-700 hover:bg-purple-600 text-white'
                                }`}
                              >
                                {noPM ? 'Sin PM' : '✨ Lanzar'}
                              </button>
                            ) : canRepeat ? (
                              <button
                                onClick={repeatSpellByWinds}
                                className="px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 text-[10px] font-black cursor-pointer"
                                title="Repetir hechizo gastando 1 PM y tirando 2d6 en Vientos de la Magia"
                              >
                                🌪️ Repetir ({maxRepeats - usedReps})
                              </button>
                            ) : (
                              <span className="px-2.5 py-1.5 rounded-lg bg-stone-800 text-stone-500 text-[10px] font-bold text-center">
                                ✓ Agotado
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {hero.subclass && (
              <div className="grimoire-panel rounded-2xl p-4 border-purple-700/50 text-xs text-purple-100">
                <div className="text-[10px] font-bold uppercase text-purple-300">Subclase Desbloqueada</div>
                <div className="font-bold text-sm text-white mt-0.5">{hero.subclass.name}</div>
                <p className="mt-1">{hero.subclass.desc}</p>
              </div>
            )}

            {/* Progresión de Clase: SOLO muestra hasta el nivel actual (niveles futuros son sorpresa) */}
            {clsData?.progression && (
              <div className="grimoire-panel rounded-2xl p-4 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4" /> Tu Progresión de Clase (Nivel {hero.level})
                </h3>
                <div className="space-y-1.5 text-xs">
                  {Object.entries(clsData.progression).map(([lvlNum, desc]) => {
                    const num = Number(lvlNum);
                    const unlocked = num <= hero.level;
                    return (
                      <div
                        key={lvlNum}
                        className={`p-2.5 rounded-xl border flex items-start gap-2 ${
                          unlocked
                            ? 'bg-emerald-950/30 border-emerald-700/50 text-stone-100'
                            : 'bg-stone-950/60 border-stone-800/70 text-stone-500'
                        }`}
                      >
                        <span className={`font-bold shrink-0 ${unlocked ? 'text-emerald-400' : 'text-stone-600'}`}>
                          {unlocked ? '✓' : '🔒'} Nv.{lvlNum}
                        </span>
                        <span className="leading-snug">
                          {unlocked ? (
                            desc.startsWith('[Activable]') ? (
                              <>
                                <span className="inline-block px-1.5 py-0.5 mr-1 rounded bg-amber-600/30 border border-amber-500/60 text-amber-200 text-[10px] font-bold">
                                  ⚡ Activable arriba
                                </span>
                                {desc.replace('[Activable]', '').trim()}
                              </>
                            ) : desc.startsWith('[Pasiva]') ? (
                              <>
                                <span className="inline-block px-1.5 py-0.5 mr-1 rounded bg-emerald-900/50 border border-emerald-600/60 text-emerald-200 text-[10px] font-bold">
                                  ✨ Pasiva
                                </span>
                                {desc.replace('[Pasiva]', '').trim()}
                              </>
                            ) : (
                              desc
                            )
                          ) : (
                            'Poder secreto — Se revelará automáticamente cuando el DM te suba de nivel.'
                          )}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          );
        })()}

        {/* ==================== TAB 4: GUÍA ÚNICA DE TU PERSONAJE Y REGLAS ==================== */}
        {tab === 'guide' && (
          <div className="space-y-4 text-xs leading-relaxed">
            {/* 1. TU HÉROE Y RESTRICCIONES */}
            {hero.fqHeroId && FQ_HERO_SHOWCASE_META[hero.fqHeroId] && (() => {
              const fqH = FQ_HEROES.find((h) => h.id === hero.fqHeroId);
              const meta = FQ_HERO_SHOWCASE_META[hero.fqHeroId];
              return (
                <div className="grimoire-panel rounded-2xl p-4 space-y-2 border-amber-500/60 bg-amber-950/20">
                  <h3 className="font-display text-base font-bold text-amber-300">
                    1. ⚔️ Tu Héroe: {fqH?.name || hero.className}
                  </h3>
                  <p className="text-stone-100 font-semibold">{meta.summary}</p>
                  <div className="p-2.5 rounded-xl bg-rose-950/40 border border-rose-700/50 text-rose-100">
                    <strong>🚫 Restricciones ({fqH?.size || 'Normal'}):</strong> {fqH?.restrictions || hero.restrictions}
                  </div>
                </div>
              );
            })()}

            {/* 2. RANURAS DE EQUIPO Y MATERIALES (METAL PESADO VS CUERO/TELA VS ALEACIONES RÚNICAS) */}
            <div className="grimoire-panel rounded-2xl p-4 space-y-2.5 border-emerald-600/50">
              <h3 className="font-display text-base font-bold text-emerald-300">
                2. 🛡️ Ranuras de Equipo y Materiales
              </h3>
              <p className="text-stone-300">
                Puedes equipar como máximo: <strong>1 Arma</strong> (1 Mano + <strong>1 Escudo</strong>, o <strong>1 Arma a 2 Manos sin Escudo</strong>), <strong>1 Cabeza</strong>, <strong>1 Torso</strong>, <strong>1 Capa</strong>, <strong>1 Brazales</strong>, <strong>1 Botas</strong>, <strong>2 Anillos</strong> y <strong>1 Amuleto</strong>.
              </p>
              <div className="space-y-1.5 text-[11px]">
                <div className="p-2 rounded-xl bg-slate-900/90 border border-slate-600/60 text-slate-200">
                  <strong>⚙️ Metales Pesados (Hierro / Acero — Armadura Metálica):</strong> Cada pieza metálica equipada aplica <strong>−1 a tus tiradas de Vientos de la Magia</strong> (y anula pasivas como <em>Ligero como una Pluma</em>). Prohibida para Mago, Druida y Matador.
                </div>
                <div className="p-2 rounded-xl bg-emerald-950/50 border border-emerald-600/50 text-emerald-100">
                  <strong>🧵 Tela y Cuero (No Metálicos):</strong> NO penalizan Vientos de la Magia ni movimiento. Ideales para lanzadores, Bardo, Druida, Cazador, Pícaro y Ladrón.
                </div>
                <div className="p-2 rounded-xl bg-purple-950/50 border border-purple-500/60 text-purple-100">
                  <strong>✨ Aleaciones Rúnicas y Materiales Mágicos (Mithril / Artefactos):</strong> Otorgan defensas o bonos especiales <strong>sin contar como metal</strong> ni penalizar magia ni movimiento.
                </div>
              </div>
            </div>

            {/* 3. VIENTOS DE LA MAGIA Y VIENTOS DEL CAOS */}
            <div className="grimoire-panel rounded-2xl p-4 space-y-2.5 border-indigo-500/60 bg-indigo-950/15">
              <h3 className="font-display text-base font-bold text-indigo-300">
                3. 🌬️ Vientos de la Magia y 🌀 Vientos del Caos
              </h3>
              <div className="space-y-1.5 text-[11px] text-slate-200">
                <p>• <strong>Cuándo se tiran:</strong> Automáticamente cada vez que lanzas un hechizo (2D6, o solo <strong>1D6 si estás en Shock con 0 PM</strong>).</p>
                <p>• <strong>Modificadores automáticos:</strong> <strong>−1</strong> por cada pieza de <strong>Armadura Metálica</strong> equipada y <strong>+1</strong> con objetos como el <em>Amuleto del Saber Arcano</em>.</p>
                <p>• <strong className="text-amber-300">🌟 Crítico (12):</strong> El hechizo se lanza perfecto <strong>sin gastar su uso ni PM</strong>.</p>
                <p>• <strong className="text-rose-300">💀 Pifia (2, o 2–3 en Hechicero del Caos):</strong> El hechizo falla. En Saber Rúnico no pasa nada más; en Saber Arcano/Divino dispara <strong>Vientos del Caos (2D6 − 2)</strong>.</p>
                <p>• <strong className="text-purple-300">🌀 Cuándo se activan los Vientos del Caos (2D6 − 2):</strong> Solo en <strong>Pifia</strong> (Arcano/Divino), en <strong>Inestabilidad (3–4 en Saber Arcano)</strong> o cuando un <strong>Hechicero del Caos saca Dobles</strong> (ej. 3+3, 4+4). El <strong>Saber Rúnico</strong> es inmune al Caos.</p>
                <p>• <strong>Fases de Uso:</strong> Hechizos Nv.1 = 3 usos (1º gratis + 2 repeticiones pagando 1 PM c/u) · Nv.2 = 2 usos · Nv.3 = 1 uso. Armas como el <em>Báculo de Ceniza Arcana</em> pueden recargar 1 uso gratis (1 vez por misión).</p>
              </div>
            </div>

            {/* 4. COMBATE, ARMAS CONTUNDENTES Y CRIATURAS GRANDES/JEFES */}
            <div className="grimoire-panel rounded-2xl p-4 space-y-2">
              <h3 className="font-display text-base font-bold text-amber-300 flex items-center gap-1.5">
                <Dices className="w-4 h-4" /> 4. ⚔️ Combate, Dados y Armas Contundentes
              </h3>
              <div className="space-y-1.5 text-stone-200 text-[11px]">
                <p>• <strong>💀 Calavera:</strong> 1 impacto al atacar con armas normales.</p>
                <p>• <strong>🛡️ Escudo Blanco:</strong> Bloquea 1 impacto cuando defiendes como héroe.</p>
                <p>• <strong>🖤 Escudo Negro:</strong> Defensa de monstruos (y hiere a Espectros Etéreos con armas normales).</p>
                <p>• <strong className="text-amber-200">🔨 Armas Contundentes (Maza, Martillo, Bastón, Mangual):</strong> Atacan con <strong>ESCUDOS en vez de Calaveras</strong> (Escudo Blanco = 1 daño; Escudo Negro = <strong>aturde 1 turno</strong>). <strong className="text-rose-300">Importante: las criaturas con nombre propio (Jefes) y las criaturas grandes son INMUNES al aturdimiento.</strong></p>
                <p>• <strong>🎲 Pruebas D20 (FUE · AGI · MEN · SUE):</strong> Fácil CD 10 · Media CD 13 · Difícil CD 16 · Legendaria CD 19. <strong>20 Natural = Crítico</strong> · <strong>1 Natural = Pifia</strong>.</p>
              </div>
              <div className="space-y-1.5 pt-1 border-t border-stone-800">
                {FQ_WEAPON_PROPERTIES_GLOSSARY.map((gp) => (
                  <div key={gp.tag} className="p-2 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px]">
                    <strong className="text-amber-200">{gp.tag}:</strong>{' '}
                    <span className="text-slate-300">{gp.desc}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 5. TURNO DEL HÉROE, QUÉ SÍ Y QUÉ NO PUEDES HACER */}
            <div className="grimoire-panel rounded-2xl p-4 space-y-2">
              <h3 className="font-display text-base font-bold text-sky-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> 5. 🧭 Tu Turno en la Mazmorra
              </h3>
              <ul className="list-disc list-inside space-y-1 text-stone-200 text-[11px]">
                <li><strong>Movimiento + 1 Acción Principal</strong> (en el orden que quieras) + <strong>Acciones Gratuitas</strong>.</li>
                <li><strong>Mover:</strong> <strong>2D6 casillas</strong> en combate (no en diagonal), o <strong>8 casillas fijas</strong> si no hay monstruos visibles.</li>
                <li><strong>Acción Principal:</strong> Atacar · Lanzar Hechizo/Pergamino · Buscar Tesoros/Trampas/Puertas Secretas (solo sin monstruos visibles) · Desactivar Trampa · Cambiar Equipo.</li>
                <li><strong>Acciones Gratuitas:</strong> Beber poción · Abrir puerta · Registrar mueble adyacente · Saltar foso (1 DC) · Pasar objeto a aliado adyacente.</li>
                <li><strong>Empujar:</strong> Al hacer daño cuerpo a cuerpo (sin diagonal/alcance), puedes empujar al enemigo 1 casilla y ocupar su lugar.</li>
                <li><strong>Estado de Shock (0 PM):</strong> Solo mueves 1D6, atacas con 1 DC, defiendes con 2 DC, no puedes buscar y tiras solo 1D6 en Vientos de la Magia.</li>
              </ul>
            </div>

            {/* 6. PROGRESIÓN, GUARIDAS, CIUDAD Y BOTÓN DESHACER */}
            <div className="grimoire-panel rounded-2xl p-4 space-y-2 border-purple-700/50">
              <h3 className="font-display text-base font-bold text-purple-300">
                6. 🏛️ Progresión por Rangos, Ciudad y Deshacer
              </h3>
              <ul className="list-disc list-inside space-y-1.5 text-stone-200 text-[11px]">
                <li><strong>⭐ Rangos (1 al 10 por XP):</strong> Ganas XP al derrotar monstruos y superar retos. La progresión está balanceada al ritmo de varios retos por Rango.</li>
                <li><strong>🏰 Guaridas Opcionales (Máx. 1 por misión):</strong> Salas secretas con puerta oculta, mobiliario, guardianes y botín único.</li>
                <li><strong>🏛️ Ciudad y Viajes:</strong> Entre misiones pueden viajar por caminos llenos de dilemas y acertijos hasta la Ciudad para comprar en la Armería, usar el Templo (resurrección 500 MO + Cicatrices 2D6), el Banco y el Crafteo.</li>
                <li><strong>↩️ Deshacer Activación Accidental:</strong> Si activas por error una habilidad, hechizo o poder de arma, usa el botón <strong>↩️ Deshacer</strong> para devolver el uso y revertir PC/PM y penalizaciones.</li>
              </ul>
            </div>
          </div>
        )}
        {/* ==================== TAB 5: CIUDAD INDIVIDUAL (SOLO CUANDO EL DM LA ABRE) ==================== */}
        {tab === 'city' && cityOpen && (() => {
          const totalRep = Number(hero.reputation || 0) + Number(hero.fame || 0);
          const fameTier = getHeroFameTier(totalRep);
          const myProf = PROFESSIONS.find((p) => p.id === hero.professionId);
          const calcMyPrice = (base, district) => {
            let disc = fameTier.discount;
            if (myProf?.districtId === district) disc += 0.2;
            return Math.max(0, Math.round(base * (1 - Math.min(0.45, disc))));
          };
          const innCost = fameTier.freeInn ? 0 : calcMyPrice(20, 'taberna');
          const sellRate = hero.professionId === 'mercader' ? 0.65 : 0.45;
          const getSellPrice = (item) => {
            const rar = `${item.rarity || 'comun'}`.toLowerCase();
            const baseVal =
              rar === 'legendario' ? 500 : rar === 'epico' ? 300 : rar === 'raro' ? 180 : rar === 'poco_comun' ? 90 : 35;
            return Math.max(10, Math.round(baseVal * sellRate));
          };

          const displayArrival =
            arrivalStory ||
            `Las grandes puertas de piedra de El Bastión se abren ante ti, ${hero.name}. Es tu momento de recorrer la ciudad a tu ritmo.`;

          // PASO 1 (INDIVIDUAL POR CELULAR): PORTADA NARRATIVA DE ENTRADA A LA CIUDAD (CON REGLAS OFICIALES DE CLASE)
          if (cityPhase === 'gate') {
            const isTombWarrior = hero.fqHeroId === 'fq_guerrero_tumba';
            const isChaosAgent = hero.fqHeroId === 'fq_guerrero_caos' || hero.fqHeroId === 'fq_hechicero_caos';
            const isSlayer = hero.fqHeroId === 'fq_matador';
            const rollCombatDie = () => {
              const r = Math.floor(Math.random() * 6) + 1;
              if (r <= 3) return { face: 'skull', label: '💀 Calavera' };
              if (r <= 5) return { face: 'white', label: '🛡️ Escudo Blanco' };
              return { face: 'black', label: '🖤 Escudo Negro' };
            };

            const enterCityNow = () => {
              if (cityVisitId) {
                try {
                  localStorage.setItem(`hq_city_entered_${hero.id}`, String(cityVisitId));
                } catch {
                  // ignore
                }
              }
              if (Math.random() < 0.25) {
                const ev = generatePersonalCityEvent(hero, cityModeMobile);
                setPersonalCityEvent(ev);
                setPersonalEventOutcome('');
                setCityPhase('event');
              } else {
                setPersonalCityEvent(null);
                setCityPhase('districts');
                showToast('🏛️ Llegada tranquila a La Ciudad (sin sucesos imprevistos).');
              }
            };

            const needsGuardRoll = (isChaosAgent || isTombWarrior) && citySpecialCheck.status === 'pending';
            const needsSlayerTax = isSlayer && citySpecialCheck.status !== 'allowed';
            const isExpelled = citySpecialCheck.status === 'expelled';

            return (
              <div className="space-y-4">
                <div className="grimoire-panel rounded-3xl p-5 border-amber-500/60 bg-gradient-to-b from-amber-950/35 to-slate-950 space-y-4 text-center shadow-2xl">
                  <div className="text-4xl">{isTombWarrior ? '⚰️' : isChaosAgent ? '💀' : '🏛️'}</div>
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                      El Bastión de los Héroes {cityModeMobile === 'survival' ? '· 🔥 Supervivencia' : ''}
                    </div>
                    <h2 className="font-display text-2xl font-black text-amber-100 mt-1">
                      Llegada a la Ciudad
                    </h2>
                  </div>
                  <p className="font-lore text-sm italic text-amber-50/95 leading-relaxed bg-black/35 p-4 rounded-2xl border border-amber-800/40 text-left">
                    “{displayArrival}”
                  </p>

                  {/* 💀 CONTROL DE GUARDIA PARA AGENTE DEL CAOS Y GUERRERO DE LA TUMBA */}
                  {(isChaosAgent || isTombWarrior) && (
                    <div className="p-4 rounded-2xl bg-purple-950/45 border-2 border-purple-500/70 text-left space-y-2.5 text-xs">
                      <div className="font-black uppercase tracking-wider text-purple-200">
                        {isTombWarrior ? '⚰️ Odiado — Control de la Guardia' : '💀 Agente del Caos — Control de la Guardia'}
                      </div>
                      <p className="text-slate-200 leading-relaxed">
                        Antes de entrar en la Ciudad debes lanzar <strong>1 Dado de Combate</strong> para ver si la guardia te identifica (<strong>🖤 Escudo Negro</strong> = descubierto y expulsado).
                      </p>
                      {citySpecialCheck.logs.map((ln, idx) => (
                        <div key={idx} className="p-2 rounded-lg bg-black/50 text-amber-200 font-bold text-[11px]">{ln}</div>
                      ))}
                      {needsGuardRoll && (
                        <button
                          type="button"
                          onClick={() => {
                            const die = rollCombatDie();
                            if (die.face === 'black') {
                              setCitySpecialCheck({
                                status: 'expelled',
                                logs: [`🚨 Tirada de Guardia: ${die.label} — ¡La guardia te ha identificado y expulsado de la Ciudad!`],
                                huntedBeasts: false,
                              });
                            } else {
                              setCitySpecialCheck({
                                status: 'allowed',
                                logs: [`✅ Tirada de Guardia: ${die.label} — Pasas desapercibido entre la multitud.`],
                                huntedBeasts: false,
                              });
                            }
                          }}
                          className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs cursor-pointer"
                        >
                          🎲 Lanzar 1 DC ante la Guardia
                        </button>
                      )}
                      {isTombWarrior && (
                        <button
                          type="button"
                          onClick={async () => {
                            await pushHeroUpdate({
                              ...hero,
                              currentPC: effectiveMaxPC,
                              currentPM: effectiveMaxPM,
                              usedSpells: [],
                              spellRepeats: {},
                              usesLeft: {},
                              cooldowns: {},
                            });
                            showToast('⚰️ Descansaste en el Cementerio: TODOS tus PC y PM recuperados gratis.');
                          }}
                          className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-black text-xs cursor-pointer"
                        >
                          ⚰️ Visitar Cementerio (Recuperar Full PC y PM GRATIS)
                        </button>
                      )}
                    </div>
                  )}

                  {/* 🪓 JURAMENTO DE MATADOR (20 MO EXTRA AL ENTRAR EN CIUDAD) */}
                  {isSlayer && needsSlayerTax && (
                    <div className="p-4 rounded-2xl bg-amber-950/45 border-2 border-amber-500/70 text-left space-y-2.5 text-xs">
                      <div className="font-black uppercase tracking-wider text-amber-300">
                        🍺 Juramento de Matador (20 MO de Excesos)
                      </div>
                      <p className="text-amber-100">
                        Al entrar en la Ciudad debes gastar <strong>20 MO adicionales</strong> en alcohol, tatuajes y fanfarronadas. Si no puedes pagarlo, no entras.
                      </p>
                      <button
                        type="button"
                        disabled={(hero.gold || 0) < 20}
                        onClick={async () => {
                          await pushHeroUpdate({ ...hero, gold: (hero.gold || 0) - 20 });
                          setCitySpecialCheck({ status: 'allowed', logs: ['🍺 Pagaste 20 MO en excesos de Matador.'], huntedBeasts: false });
                          showToast('🍺 ¡Por Grimnir! Pagaste 20 MO en tabernas y tatuajes.');
                        }}
                        className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-black text-xs cursor-pointer"
                      >
                        {(hero.gold || 0) < 20 ? '❌ No tienes 20 MO (No puedes entrar)' : '🍺 Pagar 20 MO y Entrar'}
                      </button>
                    </div>
                  )}

                  {!isExpelled && !needsGuardRoll && !needsSlayerTax && (
                    <button
                      type="button"
                      onClick={enterCityNow}
                      className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-display font-black text-base shadow-xl cursor-pointer"
                    >
                      🚪 Entrar a la Ciudad
                    </button>
                  )}
                </div>
              </div>
            );
          }

          // PASO 2 (INDIVIDUAL POR CELULAR): EVENTO PERSONAL INTERACTIVO DE ESTE HÉROE
          if (cityPhase === 'event' && personalCityEvent) {
            return (
              <div className="space-y-4">
                <div className="grimoire-panel rounded-3xl p-5 border-purple-500/70 bg-gradient-to-b from-purple-950/35 to-slate-950 space-y-4 shadow-2xl">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-purple-600/30 border border-purple-400/60 text-purple-200">
                      {personalCityEvent.tag}
                    </span>
                    <span className="text-[11px] font-bold text-amber-300">{hero.name}</span>
                  </div>
                  <h3 className="font-display text-xl font-black text-amber-100">
                    {personalCityEvent.title}
                  </h3>
                  <p className="text-xs text-slate-200 leading-relaxed bg-black/35 p-3.5 rounded-2xl border border-slate-800">
                    {personalCityEvent.story}
                  </p>

                  {!personalEventOutcome ? (
                    <div className="space-y-2 pt-1">
                      <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                        ¿Qué decides hacer?
                      </div>
                      {personalCityEvent.choices.map((ch, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={async () => {
                            const eff = ch.riskyCheck
                              ? Math.random() < (ch.riskyCheck.successChance ?? 0.35)
                                ? ch.riskyCheck.success
                                : ch.riskyCheck.fail
                              : ch;
                            const nextMats = { ...(hero.materials || {}) };
                            if (eff.materialId && eff.materialQty) {
                              nextMats[eff.materialId] =
                                Number(nextMats[eff.materialId] || 0) + Number(eff.materialQty);
                            }
                            let nextEffects = [...(hero.activeEffects || [])];
                            if (eff.buff) {
                              nextEffects = [
                                ...nextEffects.filter((e) => e.id !== eff.buff.id),
                                eff.buff,
                              ];
                            }
                            await pushHeroUpdate({
                              ...hero,
                              gold: Math.max(0, (hero.gold || 0) + (eff.goldDelta || 0)),
                              xp: (hero.xp || 0) + (eff.xpDelta || 0),
                              fame: Math.max(0, (hero.fame || 0) + (eff.fameDelta || 0)),
                              reputation: Math.max(0, (hero.reputation || 0) + (eff.repDelta || 0)),
                              currentPC: Math.max(
                                1,
                                Math.min(hero.maxPC, (hero.currentPC ?? hero.maxPC) + (eff.pcDelta || 0))
                              ),
                              currentPM: Math.max(
                                0,
                                Math.min(hero.maxPM, (hero.currentPM ?? hero.maxPM) + (eff.healPM || 0))
                              ),
                              materials: nextMats,
                              activeEffects: nextEffects,
                            });
                            setPersonalEventOutcome(eff.outcome);
                            showToast(`✨ Evento resuelto para ${hero.name}`);
                          }}
                          className="w-full py-3 px-3.5 rounded-xl bg-slate-900 hover:bg-amber-500/20 border border-amber-600/60 text-left text-xs font-bold text-amber-100 cursor-pointer transition"
                        >
                          {ch.label}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-3 pt-1">
                      <div className="p-3.5 rounded-2xl bg-emerald-950/45 border border-emerald-500/60 text-xs text-emerald-100 leading-relaxed">
                        <strong className="text-emerald-300">Resultado:</strong> {personalEventOutcome}
                      </div>
                      <button
                        type="button"
                        onClick={() => setCityPhase('districts')}
                        className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-display font-black text-sm cursor-pointer shadow-lg"
                      >
                        🏛️ Continuar a los Distritos
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          }

          // Si fue expulsado durante esta visita (ej. Vampiro descubierto en Sed de Sangre), bloquear servicios hasta que se cierre y reabra la Ciudad
          if (citySpecialCheck.status === 'expelled') {
            const curPC = hero.currentPC ?? effectiveMaxPC;
            const missingPC = Math.max(0, effectiveMaxPC - curPC);
            const rollDie = () => {
              const r = Math.floor(Math.random() * 6) + 1;
              return r <= 3
                ? { face: 'skull', label: '💀 Calavera' }
                : r <= 5
                  ? { face: 'white', label: '🛡️ Escudo Blanco' }
                  : { face: 'black', label: '🖤 Escudo Negro' };
            };
            return (
              <div className="grimoire-panel rounded-3xl p-5 border-2 border-rose-500/80 bg-rose-950/35 space-y-4 text-center">
                <div className="text-4xl">🚨</div>
                <h2 className="font-display text-xl font-black text-rose-200">
                  ¡Descubierto por la Guardia!
                </h2>
                <p className="text-xs text-rose-100 leading-relaxed">
                  Has tenido que huir de la Ciudad y no puedes usar ninguno de sus servicios durante esta visita. Cuando el DM cierre y vuelva a abrir la Ciudad podrás entrar de nuevo normalmente.
                </p>
                {citySpecialCheck.logs.length > 0 && (
                  <div className="p-2.5 rounded-xl bg-black/50 border border-rose-800/50 text-left space-y-1 text-[11px] text-stone-200">
                    {citySpecialCheck.logs.map((ln, idx) => (
                      <div key={idx}>{ln}</div>
                    ))}
                  </div>
                )}
                {hero.fqHeroId === 'fq_vampiro' && !citySpecialCheck.huntedBeasts && missingPC > 0 && (
                  <button
                    type="button"
                    onClick={async () => {
                      const rolls = Array.from({ length: missingPC }, () => rollDie());
                      const skulls = rolls.filter((r) => r.face === 'skull').length;
                      const nextPC = Math.min(effectiveMaxPC, curPC + skulls);
                      await pushHeroUpdate({ ...hero, currentPC: nextPC });
                      setCitySpecialCheck((prev) => ({
                        ...prev,
                        huntedBeasts: true,
                        logs: [
                          ...prev.logs,
                          `🐺 Alimañas fuera (${missingPC} DC): ${rolls.map((r) => r.label).join(', ')} → +${skulls} PC (${nextPC}/${effectiveMaxPC}).`,
                        ],
                      }));
                      showToast(`🐺 Caza de bestias fuera de la ciudad: +${skulls} PC.`);
                    }}
                    className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs cursor-pointer"
                  >
                    🐺 Cazar Bestias / Alimañas fuera ({missingPC} DC, +1 PC por Calavera)
                  </button>
                )}
              </div>
            );
          }

          return (
            <div className="space-y-4">
              {/* Perfil Unificado de Reputación del Héroe */}
              <div className="grimoire-panel rounded-2xl p-4 border-emerald-500/50 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-display font-bold text-base text-emerald-300 flex items-center gap-1.5">
                    <Building2 className="w-4 h-4" /> El Bastión — Tu Visita
                  </div>
                  <span className="text-xs font-black text-amber-300">{hero.gold || 0} MO</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900/90 border border-emerald-500/35 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="text-[10px] text-slate-400 uppercase font-bold">Tu Reputación en El Bastión</div>
                    <div className="font-black text-emerald-300">🏅 {totalRep} · {fameTier.rank}</div>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-600/50 text-emerald-200 font-bold">
                    {fameTier.discount > 0 ? `-${Math.round(fameTier.discount * 100)}% Ciudad` : 'Rango Base'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300">{fameTier.perk}</p>
                {myProf && (
                  <div className="text-[11px] text-purple-200 bg-purple-950/35 p-2 rounded-lg border border-purple-500/30">
                    <strong>{myProf.icon} {myProf.name}:</strong> {myProf.cityBonus}
                  </div>
                )}

                {/* Selector de Secciones de la Ciudad (1 sección a la vez, ordenado y sin amontonar) */}
                <div className="grid grid-cols-5 gap-1 pt-2 border-t border-slate-800">
                  {[
                    { id: 'posada', icon: '🍺', label: 'Posada' },
                    { id: 'herreria', icon: '⚒️', label: 'Herrería' },
                    { id: 'alquimista', icon: '🧪', label: 'Alquimia' },
                    { id: 'gremio', icon: '🐾', label: 'Gremio' },
                    { id: 'banco', icon: '🏦', label: 'Banco' },
                  ].map((sec) => (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => setMobileCitySection(sec.id)}
                      className={`py-2 px-1 rounded-xl text-[10px] font-black flex flex-col items-center gap-0.5 border cursor-pointer transition ${
                        mobileCitySection === sec.id
                          ? 'bg-amber-500 text-slate-950 border-amber-300 shadow'
                          : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:border-amber-600/60'
                      }`}
                    >
                      <span className="text-sm leading-none">{sec.icon}</span>
                      <span>{sec.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* ==================== SECCIÓN 1: POSADA, BANQUETES Y CONTRATOS ==================== */}
              {mobileCitySection === 'posada' && (
                <div className="space-y-4">
              {/* Tablón de Contratos de la Taberna (Votación en Vivo — Sin Spoilers) */}
              {cityContracts.length > 0 && (
                <div className="grimoire-panel rounded-2xl p-4 space-y-2.5 border-amber-500/50">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                      📜 Tablón de Contratos (Vota tu Próxima Aventura)
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Vota por el encargo que prefieras. El DM verá los votos del grupo en vivo para preparar el tablero.
                    </p>
                  </div>
                  <div className="space-y-2">
                    {cityContracts.map((ct) => {
                      const myVote = contractVotes?.[hero.id]?.contractId === ct.id;
                      const voters = Object.values(contractVotes || {}).filter((v) => v.contractId === ct.id);
                      return (
                        <div
                          key={ct.id}
                          className={`p-3 rounded-xl border space-y-1.5 text-xs ${
                            myVote
                              ? 'bg-emerald-950/40 border-emerald-400'
                              : 'bg-slate-900/85 border-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-amber-200">{ct.title}</span>
                            <span className="text-[10px] font-bold text-sky-300 shrink-0">
                              {ct.biomeIcon} Nv.{ct.recLevel}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-300 leading-snug line-clamp-3">
                            {ct.summary}
                          </div>
                          <div className="flex items-center justify-between gap-2 pt-1">
                            <span className="text-[10px] text-emerald-300 font-bold">
                              Recompensa: {ct.gold} MO · {ct.xp} XP {voters.length > 0 ? `· 🗳️ ${voters.length}` : ''}
                            </span>
                            <button
                              onClick={async () => {
                                try {
                                  const res = await fetch('/api/contracts/vote', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({
                                      heroId: hero.id,
                                      heroName: hero.name,
                                      contractId: ct.id,
                                    }),
                                  });
                                  if (res.ok) {
                                    const data = await res.json();
                                    setContractVotes(data.votes || {});
                                    showToast(`🗳️ Votaste por: ${ct.title}`);
                                  }
                                } catch {
                                  // ignore
                                }
                              }}
                              className={`px-3 py-1 rounded-lg font-bold text-[11px] cursor-pointer shrink-0 ${
                                myVote
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                              }`}
                            >
                              {myVote ? '✓ Tu Voto' : '🗳️ Votar'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Posada y Descanso + Canje de Reputación */}
              <div className="grimoire-panel rounded-2xl p-4 space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  {hero.fqHeroId === 'fq_vampiro'
                    ? '🩸 Sed de Sangre, Templo y Reputación'
                    : '🍺 Posada, Templo y Reputación'}
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {hero.fqHeroId === 'fq_vampiro' ? (
                    <button
                      type="button"
                      onClick={async () => {
                        const curPC = hero.currentPC ?? effectiveMaxPC;
                        if (curPC >= effectiveMaxPC) {
                          await pushHeroUpdate({
                            ...hero,
                            currentPM: effectiveMaxPM,
                            usedSpells: [],
                            spellRepeats: {},
                            usesLeft: {},
                            cooldowns: {},
                          });
                          setUsesLeft({});
                          setSpellRepeats({});
                          setCooldowns({});
                          showToast('🩸 Ya tienes tus PC al máximo (PM y hechizos restaurados).');
                          return;
                        }
                        const r = Math.floor(Math.random() * 6) + 1;
                        if (r === 6) {
                          setCitySpecialCheck((prev) => ({
                            ...prev,
                            status: 'expelled',
                            logs: [...prev.logs, '🚨 Sed de Sangre: 🖤 Escudo Negro — ¡La guardia te descubrió cazando y debes huir de la ciudad!'],
                          }));
                          showToast('🚨 ¡Escudo Negro! La guardia te descubrió y fuiste expulsado de la Ciudad.');
                        } else {
                          const faceLabel = r <= 3 ? '💀 Calavera' : '🛡️ Escudo Blanco';
                          const nextPC = Math.min(effectiveMaxPC, curPC + 1);
                          await pushHeroUpdate({
                            ...hero,
                            currentPC: nextPC,
                            currentPM: effectiveMaxPM,
                            usedSpells: [],
                            spellRepeats: {},
                            usesLeft: {},
                            cooldowns: {},
                          });
                          setUsesLeft({});
                          setSpellRepeats({});
                          setCooldowns({});
                          setCitySpecialCheck((prev) => ({
                            ...prev,
                            logs: [...prev.logs, `🩸 Sed de Sangre (${faceLabel}): +1 PC (${nextPC}/${effectiveMaxPC}).`],
                          }));
                          showToast(`🩸 Sed de Sangre (${faceLabel}): recuperas +1 PC (${nextPC}/${effectiveMaxPC}).`);
                        }
                      }}
                      className="py-2.5 px-3 rounded-xl bg-rose-700 hover:bg-rose-600 text-white font-black cursor-pointer shadow"
                    >
                      🩸 Sed de Sangre (1 DC → +1 PC)
                    </button>
                  ) : (
                    <button
                      onClick={async () => {
                        if ((hero.gold || 0) < innCost) {
                          showToast(`⚠️ Necesitas ${innCost} MO.`);
                          return;
                        }
                        const isUndeadInn = hero.fqHeroId === 'fq_guerrero_tumba';
                        await pushHeroUpdate({
                          ...hero,
                          gold: (hero.gold || 0) - innCost,
                          currentPC: isUndeadInn ? (hero.currentPC ?? effectiveMaxPC) : effectiveMaxPC,
                          currentPM: effectiveMaxPM,
                          usedSpells: [],
                          spellRepeats: {},
                          usesLeft: {},
                          cooldowns: {},
                          activeEffects: (hero.activeEffects || []).filter((e) => e.type !== 'debuff'),
                        });
                        setUsesLeft({});
                        setSpellRepeats({});
                        setCooldowns({});
                        showToast(
                          isUndeadInn
                            ? `⚰️ Descanso (${innCost} MO): PM y hechizos restaurados (PC se curan en Cementerio).`
                            : `🍺 Descansaste en la Posada (${innCost} MO): PC, PM y hechizos al máximo.`
                        );
                      }}
                      className="py-2.5 px-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-950 font-black cursor-pointer"
                    >
                      🛏️ Descansar ({innCost === 0 ? 'GRATIS' : `${innCost} MO`})
                    </button>
                  )}
                  <button
                    disabled={(hero.reputation || 0) < 1}
                    onClick={async () => {
                      await pushHeroUpdate({
                        ...hero,
                        reputation: Math.max(0, (hero.reputation || 0) - 1),
                        materials: {
                          ...(hero.materials || {}),
                          polvo_runico: Number(hero.materials?.polvo_runico || 0) + 1,
                          chatarra_acero: Number(hero.materials?.chatarra_acero || 0) + 2,
                        },
                      });
                      showToast('🏅 Canjeaste 1 Reputación: +2 Acero Templado y +1 Polvo Rúnico.');
                    }}
                    className="py-2.5 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-white font-bold cursor-pointer"
                  >
                    🏅 Canjear 1 Rep (+Mats)
                  </button>
                </div>

                {/* Banquetes con Raciones */}
                <div className="space-y-1.5 pt-1">
                  <div className="text-[11px] font-bold text-slate-300">
                    🍖 Banquetes (Tus Raciones: {Number(hero.materials?.racion_mazmorra || 0)})
                  </div>
                  {TAVERN_FEASTS.map((feast) => {
                    const fPrice = calcMyPrice(feast.goldCost, 'taberna');
                    const hasRations = Number(hero.materials?.racion_mazmorra || 0) >= feast.rationCost;
                    return (
                      <div key={feast.id} className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-2 text-xs">
                        <div>
                          <div className="font-bold text-amber-200">{feast.name}</div>
                          <div className="text-[10px] text-slate-400">{feast.effect}</div>
                        </div>
                        <button
                          disabled={!hasRations || (hero.gold || 0) < fPrice}
                          onClick={async () => {
                            await pushHeroUpdate({
                              ...hero,
                              gold: (hero.gold || 0) - fPrice,
                              materials: {
                                ...(hero.materials || {}),
                                racion_mazmorra: Math.max(0, Number(hero.materials?.racion_mazmorra || 0) - feast.rationCost),
                              },
                              activeEffects: [
                                ...(hero.activeEffects || []).filter((e) => !e.id?.startsWith('feast_')),
                                { id: feast.id, label: feast.buffLabel, type: 'buff', duration: 99 },
                              ],
                            });
                            showToast(`🍖 ¡Banquete comido! ${feast.buffLabel}`);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-500 disabled:opacity-40 text-slate-950 font-black text-[10px] cursor-pointer shrink-0"
                        >
                          {fPrice} MO + {feast.rationCost}🍖
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
                </div>
              )}

              {/* ==================== SECCIÓN 2: HERRERÍA (ARMERÍA + FORJA + VENDER) ==================== */}
              {mobileCitySection === 'herreria' && (
                <div className="space-y-4">
                  {/* Armería: Comprar Armas, Armaduras y Herramientas */}
                  <div className="grimoire-panel rounded-2xl p-4 space-y-2.5 border-amber-700/50">
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                      ⚔️ Armería (Armas, Armaduras y Herramientas)
                    </div>
                    <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                      {EQUIPMENT_CATALOG.filter((e) => e.price > 0).map((e) => {
                        const price = calcMyPrice(e.price, 'herreria');
                        const lvlReq = checkItemLevelRequirement(e, hero);
                        return (
                          <div key={e.id} className={`p-2.5 rounded-xl bg-slate-900/85 border flex items-center justify-between gap-2 text-xs ${lvlReq.ok ? 'border-slate-800' : 'border-red-900/60 opacity-75'}`}>
                            <div className="min-w-0">
                              <div className="font-bold text-slate-100 flex items-center gap-1.5 flex-wrap">
                                <span>{e.name}</span>
                                <span className="text-emerald-300">({e.dice})</span>
                                <span className={`text-[10px] font-black px-1.5 py-0.5 rounded ${lvlReq.ok ? 'bg-stone-800 text-stone-300' : 'bg-red-950 text-red-300 border border-red-700/60'}`}>
                                  {lvlReq.ok ? `Nv.${lvlReq.minLevel}` : `🔒 Nv.${lvlReq.minLevel}`}
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-400 leading-snug">{e.traits}</div>
                            </div>
                            <button
                              disabled={!lvlReq.ok || (hero.gold || 0) < price}
                              onClick={async () => {
                                if (!lvlReq.ok) return;
                                await pushHeroUpdate({
                                  ...hero,
                                  gold: (hero.gold || 0) - price,
                                  inventory: [
                                    ...(hero.inventory || []),
                                    {
                                      id: `mob-gear-${Date.now()}`,
                                      name: e.name,
                                      type: e.type,
                                      dice: e.dice,
                                      traits: e.traits,
                                      special: e.traits,
                                      minLevel: lvlReq.minLevel,
                                      equipped: false,
                                      qty: 1,
                                    },
                                  ],
                                });
                                showToast(`⚔️ Compraste ${e.name} por ${price} MO.`);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-black text-[10px] cursor-pointer shrink-0"
                            >
                              {lvlReq.ok ? `${price} MO` : `🔒 Nv.${lvlReq.minLevel}`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

              {/* Forja de Equipo por Rareza (Exclusivo de Ciudad) */}
              <div className="grimoire-panel rounded-2xl p-4 space-y-2.5 border-sky-700/50">
                <div className="text-xs font-bold uppercase tracking-wider text-sky-300">
                  ⚒️ Herrería: Forjar Equipo por Rareza (Solo Ciudad)
                </div>
                <div className="space-y-2">
                  {CRAFTING_RECIPES.filter((r) => r.onlyInCity).map((r) => {
                    const price = calcMyPrice(r.costGold || 0, 'herreria');
                    const hasMats = Object.entries(r.ingredients).every(
                      ([mId, q]) => Number(hero.materials?.[mId] || 0) >= q
                    );
                    const canBuy = hasMats && (hero.gold || 0) >= price;
                    return (
                      <div key={r.id} className="p-3 rounded-xl bg-slate-900/85 border border-slate-800 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <strong className="text-amber-200">{r.name}</strong>
                          <span className="text-[10px] font-bold text-sky-300">{r.dice}</span>
                        </div>
                        <p className="text-[11px] text-slate-300">{r.effect}</p>
                        <div className="flex flex-wrap gap-1">
                          {Object.entries(r.ingredients).map(([mId, q]) => {
                            const mat = getMaterialById(mId);
                            const have = Number(hero.materials?.[mId] || 0);
                            return (
                              <span key={mId} className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${have >= q ? 'bg-emerald-900/60 text-emerald-200' : 'bg-rose-950/60 text-rose-300'}`}>
                                {mat.icon} {mat.name} {have}/{q}
                              </span>
                            );
                          })}
                        </div>
                        <button
                          disabled={!canBuy}
                          onClick={async () => {
                            const nextMats = { ...(hero.materials || {}) };
                            Object.entries(r.ingredients).forEach(([mId, q]) => {
                              nextMats[mId] = Math.max(0, Number(nextMats[mId] || 0) - q);
                            });
                            await pushHeroUpdate({
                              ...hero,
                              gold: (hero.gold || 0) - price,
                              materials: nextMats,
                              inventory: [
                                ...(hero.inventory || []),
                                {
                                  id: `city-eq-${Date.now()}`,
                                  name: r.name,
                                  type: r.type,
                                  rarity: r.rarity,
                                  dice: r.dice,
                                  special: r.effect,
                                  traits: r.effect,
                                  equipped: false,
                                  qty: 1,
                                },
                              ],
                            });
                            showToast(`⚒️ ¡Forjaste ${r.name} por ${price} MO!`);
                          }}
                          className="w-full py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white font-black text-[11px] cursor-pointer"
                        >
                          ⚒️ Forjar ({price} MO)
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Mercado: Vender Botín Sobrante para Conseguir Oro */}
              <div className="grimoire-panel rounded-2xl p-4 space-y-2 border-amber-700/50">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    💰 Vender Botín Sobrante ({Math.round(sellRate * 100)}% valor)
                  </div>
                </div>
                {(hero.inventory || []).filter((it) => !it.equipped).length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic">
                    No tienes objetos sin equipar en tu mochila para vender (desequipa primero si quieres vender algo).
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {(hero.inventory || [])
                      .filter((it) => !it.equipped)
                      .map((it) => {
                        const val = getSellPrice(it);
                        return (
                          <div key={it.id} className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-2 text-xs">
                            <div className="min-w-0">
                              <div className="font-bold text-slate-100 truncate">{it.name}</div>
                              <div className="text-[10px] text-slate-400">{it.type || 'Objeto'} · {it.rarity || 'común'}</div>
                            </div>
                            <button
                              onClick={async () => {
                                await pushHeroUpdate({
                                  ...hero,
                                  gold: (hero.gold || 0) + val,
                                  inventory: (hero.inventory || []).filter((x) => x.id !== it.id),
                                });
                                showToast(`💰 Vendiste ${it.name} por +${val} MO.`);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[10px] cursor-pointer shrink-0"
                            >
                              Vender +{val} MO
                            </button>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
                </div>
              )}

              {/* ==================== SECCIÓN 3: TORRE DEL ALQUIMISTA (POCIONES + MEJORAR HECHIZOS) ==================== */}
              {mobileCitySection === 'alquimista' && (
                <div className="space-y-4">
                  {/* Botica Oficial de Alquimia (20 Pociones) */}
                  <div className="grimoire-panel rounded-2xl p-4 space-y-2.5 border-emerald-700/50">
                    <div className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                      🧪 Botica Oficial de Alquimia ({OFFICIAL_ALCHEMY_DECK.length} Pociones)
                    </div>
                    <div className="space-y-1.5 max-h-80 overflow-y-auto pr-1">
                      {OFFICIAL_ALCHEMY_DECK.map((pot) => {
                        const price = calcMyPrice(pot.price || 150, 'alquimista');
                        const lvlReq = checkItemLevelRequirement(pot, hero);
                        return (
                          <div key={pot.id} className={`p-2.5 rounded-xl bg-slate-900/85 border flex items-center justify-between gap-2 text-xs ${lvlReq.ok ? 'border-slate-800' : 'border-red-900/60 opacity-75'}`}>
                            <div className="min-w-0">
                              <div className="font-bold text-emerald-200 flex items-center gap-1.5 flex-wrap">
                                <span>{pot.name}</span>
                                <span className="text-amber-300 text-[10px]">({pot.dice || '1 uso'})</span>
                                <span className={`text-[10px] font-black px-1.5 py-0.5 rounded ${lvlReq.ok ? 'bg-stone-800 text-stone-300' : 'bg-red-950 text-red-300 border border-red-700/60'}`}>
                                  {lvlReq.ok ? `Nv.${lvlReq.minLevel}` : `🔒 Nv.${lvlReq.minLevel}`}
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-300 leading-snug">{pot.text}</div>
                            </div>
                            <button
                              disabled={!lvlReq.ok || (hero.gold || 0) < price}
                              onClick={async () => {
                                if (!lvlReq.ok) return;
                                await pushHeroUpdate({
                                  ...hero,
                                  gold: (hero.gold || 0) - price,
                                  inventory: [
                                    ...(hero.inventory || []),
                                    {
                                      id: `mob-pot-${Date.now()}`,
                                      name: pot.name,
                                      type: 'Poción',
                                      dice: pot.dice || '1 uso',
                                      traits: pot.text,
                                      special: pot.text,
                                      minLevel: lvlReq.minLevel,
                                      equipped: false,
                                      qty: 1,
                                    },
                                  ],
                                });
                                showToast(`🧪 Compraste ${pot.name} por ${price} MO.`);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-black text-[10px] cursor-pointer shrink-0"
                            >
                              {lvlReq.ok ? `${price} MO` : `🔒 Nv.${lvlReq.minLevel}`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

              {/* Torre del Alquimista: Mejorar Mis Hechizos (Tope = Mi Nivel de Héroe) */}
              {getHeroUnlockedSpells(hero).length > 0 && (() => {
                const maxAllowed = Math.min(5, Number(hero.level || 1));
                return (
                  <div className="grimoire-panel rounded-2xl p-4 space-y-2.5 border-cyan-600/50">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                        📖 Mejorar Mis Hechizos (Tope Actual: Nv.{maxAllowed})
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Sube el nivel de tus hechizos con Oro y Materiales Arcanos. Solo puedes subirlos hasta tu Nivel de Héroe (Nv.{hero.level || 1}).
                      </p>
                    </div>
                    <div className="space-y-2">
                      {getHeroUnlockedSpells(hero).map((baseSp) => {
                        const curLvl = Number(hero.spellLevels?.[baseSp.id] || 1);
                        const nextLvl = curLvl + 1;
                        const tier = SPELL_UPGRADE_TIERS[nextLvl];
                        const lockedByHeroLvl = nextLvl > maxAllowed;
                        const goldCost = tier ? calcMyPrice(tier.gold, 'alquimista') : 0;
                        const hasMats = tier
                          ? Object.entries(tier.ingredients).every(
                              ([mId, q]) => Number(hero.materials?.[mId] || 0) >= q
                            )
                          : false;
                        const canUp = Boolean(tier) && !lockedByHeroLvl && hasMats && (hero.gold || 0) >= goldCost;

                        return (
                          <div key={baseSp.id} className="p-3 rounded-xl bg-slate-900/85 border border-cyan-900/50 space-y-1.5 text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <strong className="text-cyan-200">[{baseSp.school}] {baseSp.name}</strong>
                              <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-200 font-black text-[10px]">
                                Nv.{curLvl}
                              </span>
                            </div>
                            {tier ? (
                              <>
                                <div className="text-[11px] text-slate-300">
                                  <strong>Nv.{nextLvl} ({tier.tag}):</strong> {tier.bonusText}
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {Object.entries(tier.ingredients).map(([mId, q]) => {
                                    const mat = getMaterialById(mId);
                                    const have = Number(hero.materials?.[mId] || 0);
                                    return (
                                      <span
                                        key={mId}
                                        className={`px-1.5 py-0.5 rounded border text-[10px] font-bold ${
                                          have >= q
                                            ? 'bg-emerald-950/60 border-emerald-700 text-emerald-200'
                                            : 'bg-red-950/50 border-red-800 text-red-300'
                                        }`}
                                      >
                                        {mat.icon} {mat.name} {have}/{q}
                                      </span>
                                    );
                                  })}
                                </div>
                                <button
                                  disabled={!canUp}
                                  onClick={async () => {
                                    if (!canUp) return;
                                    const nextMats = { ...(hero.materials || {}) };
                                    Object.entries(tier.ingredients).forEach(([mId, q]) => {
                                      nextMats[mId] = Math.max(0, Number(nextMats[mId] || 0) - q);
                                    });
                                    await pushHeroUpdate({
                                      ...hero,
                                      gold: (hero.gold || 0) - goldCost,
                                      materials: nextMats,
                                      spellLevels: {
                                        ...(hero.spellLevels || {}),
                                        [baseSp.id]: nextLvl,
                                      },
                                    });
                                    showToast(`📖 ¡${baseSp.name} subió a Nivel ${nextLvl} (${tier.tag})!`);
                                  }}
                                  className="w-full py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-slate-950 font-black text-[11px] cursor-pointer"
                                >
                                  {lockedByHeroLvl
                                    ? `🔒 Requiere Nivel ${nextLvl}`
                                    : `Subir a Nv.${nextLvl} (${goldCost} MO)`}
                                </button>
                              </>
                            ) : (
                              <div className="text-[11px] text-amber-300 font-bold">★ Maestría Máxima (Nv.5)</div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
                </div>
              )}

              {/* ==================== SECCIÓN 4: GREMIO (FAMILIARES) ==================== */}
              {mobileCitySection === 'gremio' && (
                <div className="space-y-4">
              {/* Familiares de Utilidad */}
              <div className="grimoire-panel rounded-2xl p-4 space-y-2.5">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-purple-300">
                    🐾 Adoptar Familiar de Utilidad (1 activo por héroe)
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Acompañantes entrenados que no estorban en el tablero ni mueren en combate, pero te dan una habilidad útil en cada misión.
                  </p>
                </div>
                <div className="space-y-2">
                  {FAMILIARS.map((fam) => {
                    const price = calcMyPrice(fam.cost, 'gremio');
                    const owned = hero.familiar?.id === fam.id;
                    const minRank = fam.minRank || (fam.cost >= 300 ? 6 : fam.cost >= 240 ? 4 : fam.cost >= 190 ? 3 : 2);
                    const lockedByRank = (hero.level || 1) < minRank;
                    return (
                      <div key={fam.id} className={`p-3 rounded-xl bg-slate-900/85 border space-y-1.5 text-xs ${lockedByRank ? 'border-slate-800 opacity-65' : 'border-purple-800/50'}`}>
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-amber-200 flex items-center gap-1.5">
                              <span>{fam.icon} {fam.name}</span>
                              <span className={`text-[9px] px-1.5 py-0.5 rounded font-black ${lockedByRank ? 'bg-rose-950 text-rose-300' : 'bg-emerald-950 text-emerald-300'}`}>
                                Rango {minRank}+
                              </span>
                            </div>
                            {fam.stats && (
                              <div className="text-[10px] text-sky-300 font-semibold">{fam.stats}</div>
                            )}
                          </div>
                          <button
                            disabled={owned || lockedByRank || (hero.gold || 0) < price}
                            onClick={async () => {
                              await pushHeroUpdate({
                                ...hero,
                                gold: (hero.gold || 0) - price,
                                familiar: fam,
                              });
                              showToast(`${fam.icon} ¡Adoptaste a ${fam.name}!`);
                            }}
                            className="px-3 py-1 rounded-lg bg-purple-700 hover:bg-purple-600 disabled:opacity-40 text-white font-bold text-[11px] cursor-pointer shrink-0"
                          >
                            {owned ? '✓ Tuyo' : lockedByRank ? `🔒 Rango ${minRank}` : `Adoptar (${price} MO)`}
                          </button>
                        </div>
                        <p className="text-[11px] text-slate-200 leading-snug">
                          <strong className="text-purple-300">Qué hace:</strong> {fam.ability || fam.effect}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
                </div>
              )}

              {/* ==================== SECCIÓN 5: BANCO DEL BASTIÓN ==================== */}
              {mobileCitySection === 'banco' && (
                <div className="grimoire-panel rounded-2xl p-4 space-y-3 border-amber-600/50 text-xs">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                      🏦 Banco del Bastión (Oro Seguro)
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Guarda tu oro para protegerlo de robos en Modo Supervivencia o retirarlo cuando vayas a comprar.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                      <div className="text-[10px] text-slate-400 uppercase font-bold">En Bolsillo</div>
                      <div className="text-base font-black text-amber-300">{hero.gold || 0} MO</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-900 border border-emerald-700/50">
                      <div className="text-[10px] text-slate-400 uppercase font-bold">En Banco</div>
                      <div className="text-base font-black text-emerald-300">{hero.bankedGold || 0} MO</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={10}
                      step={10}
                      value={mobileBankAmt}
                      onChange={(e) => setMobileBankAmt(Math.max(0, Number(e.target.value) || 0))}
                      className="w-24 px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-amber-200 font-bold text-center"
                    />
                    <button
                      disabled={(hero.gold || 0) <= 0 || mobileBankAmt <= 0}
                      onClick={async () => {
                        const amt = Math.min(hero.gold || 0, mobileBankAmt);
                        if (amt <= 0) return;
                        await pushHeroUpdate({
                          ...hero,
                          gold: (hero.gold || 0) - amt,
                          bankedGold: (hero.bankedGold || 0) + amt,
                        });
                        showToast(`🏦 Depositaste ${amt} MO en el Banco.`);
                      }}
                      className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-black cursor-pointer"
                    >
                      Depositar
                    </button>
                    <button
                      disabled={(hero.bankedGold || 0) <= 0 || mobileBankAmt <= 0}
                      onClick={async () => {
                        const amt = Math.min(hero.bankedGold || 0, mobileBankAmt);
                        if (amt <= 0) return;
                        await pushHeroUpdate({
                          ...hero,
                          gold: (hero.gold || 0) + amt,
                          bankedGold: (hero.bankedGold || 0) - amt,
                        });
                        showToast(`💰 Retiraste ${amt} MO del Banco.`);
                      }}
                      className="flex-1 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-black cursor-pointer"
                    >
                      Retirar
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })()}
      </main>

      {/* Navegación Inferior Anclada (4 pestañas en mazmorra; 5 cuando el DM abre la Ciudad) */}
      <nav
        className={`shrink-0 bg-[#111827]/95 backdrop-blur-xl border-t border-slate-700/80 grid ${
          cityOpen ? 'grid-cols-5' : 'grid-cols-4'
        } gap-1 px-2 pt-2 z-30 shadow-[0_-8px_24px_rgba(2,6,23,0.7)]`}
        style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
      >
        {[
          { id: 'hero', label: 'Héroe', icon: Shield },
          { id: 'gear', label: 'Equipo', icon: Backpack },
          { id: 'skills', label: 'Poderes', icon: Sparkles },
          ...(cityOpen ? [{ id: 'city', label: 'Ciudad', icon: Building2 }] : []),
          { id: 'guide', label: 'Reglas', icon: BookOpen },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setTab(item.id);
                mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`py-2.5 rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold cursor-pointer transition border ${
                active
                  ? 'bg-amber-600/25 border-amber-500/70 text-amber-200 shadow'
                  : 'bg-transparent border-transparent text-stone-400 active:bg-stone-800/60'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* ==================== MODAL GRANDE DE BOTÍN / EVENTO RECIBIDO DEL DM ==================== */}
      {mobileInboxQueue.length > 0 && (() => {
        const msg = mobileInboxQueue[0];
        const kindMap = {
          loot: { label: '⚔️ Botín de Combate', border: 'border-emerald-400', bg: 'from-emerald-950 via-stone-950 to-stone-950' },
          treasure: { label: '💎 Tesoro Encontrado', border: 'border-amber-400', bg: 'from-amber-950 via-stone-950 to-stone-950' },
          lair: { label: '👹 Guarida Descubierta', border: 'border-purple-400', bg: 'from-purple-950 via-stone-950 to-stone-950' },
          travel: { label: '🧭 Evento de Viaje', border: 'border-sky-400', bg: 'from-sky-950 via-stone-950 to-stone-950' },
          city: { label: '🏛️ Suceso en La Ciudad', border: 'border-amber-400', bg: 'from-amber-950 via-stone-950 to-stone-950' },
          trap: { label: '⚠️ Trampa / Peligro', border: 'border-rose-500', bg: 'from-rose-950 via-stone-950 to-stone-950' },
          quest: { label: '🏆 Recompensa de Misión', border: 'border-amber-400', bg: 'from-amber-950 via-stone-950 to-stone-950' },
          event: { label: '✨ Evento del Director', border: 'border-indigo-400', bg: 'from-indigo-950 via-stone-950 to-stone-950' },
        };
        const style = kindMap[msg.kind] || kindMap.event;
        return (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
            <div className={`w-full max-w-md max-h-[88vh] overflow-y-auto rounded-3xl bg-gradient-to-b ${style.bg} border-2 ${style.border} p-5 space-y-4 shadow-2xl`}>
              <div className="space-y-1 border-b border-white/10 pb-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-black uppercase tracking-wider text-amber-300">
                    {style.label}
                  </span>
                  {mobileInboxQueue.length > 1 && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500 text-black font-black">
                      +{mobileInboxQueue.length - 1} más
                    </span>
                  )}
                </div>
                <h3 className="font-display text-xl font-black text-white leading-tight">
                  {msg.icon} {msg.title}
                </h3>
                {msg.badge && <div className="text-xs font-bold text-amber-200/90">{msg.badge}</div>}
              </div>

              {msg.narrative && (
                <div className="p-3.5 rounded-2xl bg-black/45 border border-white/10 space-y-1">
                  <div className="text-[10px] font-black uppercase tracking-widest text-amber-300/90">
                    📖 {msg.windsBox ? 'Efecto del Hechizo' : 'Narrativa'}
                  </div>
                  <div className="text-sm text-stone-100 leading-relaxed">{msg.narrative}</div>
                </div>
              )}

              {/* Bloque SEPARADO de Vientos de la Magia */}
              {msg.windsBox && (
                <div
                  className={`p-3.5 rounded-2xl border space-y-1.5 text-xs ${
                    msg.windsBox.isCrit
                      ? 'bg-amber-950/45 border-amber-400/70'
                      : msg.windsBox.isFumble
                        ? 'bg-rose-950/45 border-rose-500/70'
                        : 'bg-indigo-950/45 border-indigo-400/60'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-200">
                      🌬️ Vientos de la Magia · {msg.windsBox.saberLabel}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-black/50 text-amber-200 font-black text-[11px]">
                      🎲 {msg.windsBox.diceFormula}
                    </span>
                  </div>
                  <div className="text-xs text-stone-100 leading-relaxed">{msg.windsBox.text}</div>
                </div>
              )}

              {/* Bloque SEPARADO de Vientos del Caos (SOLO cuando realmente se dispara) */}
              {msg.chaosBox && (
                <div className="p-3.5 rounded-2xl bg-rose-950/60 border-2 border-rose-500/80 space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-[10px] font-black uppercase tracking-widest text-rose-300">
                      🌀 ¡Vientos del Caos Activados!
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-black/50 text-rose-200 font-black text-[11px]">
                      🎲 {msg.chaosBox.diceText}
                    </span>
                  </div>
                  <div className="text-[11px] font-bold text-amber-200">Motivo: {msg.chaosBox.reason}</div>
                  <div className="text-xs text-rose-100 leading-relaxed">{msg.chaosBox.text}</div>
                </div>
              )}

              {/* Qué Ganaste / Qué Perdiste */}
              {(msg.goldDelta || msg.pcDelta || msg.pmDelta || msg.xpDelta || msg.fameDelta || msg.repDelta || (msg.materials?.length > 0) || msg.statusAdded) && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-black uppercase tracking-wider text-stone-400">
                    📊 Cambios Aplicados a tu Héroe:
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-xs font-black">
                    {msg.goldDelta !== 0 && (
                      <span className={`px-2.5 py-1 rounded-xl border ${msg.goldDelta > 0 ? 'bg-amber-950/80 border-amber-500 text-amber-200' : 'bg-rose-950/80 border-rose-500 text-rose-200'}`}>
                        💰 {msg.goldDelta > 0 ? `+${msg.goldDelta}` : msg.goldDelta} MO
                      </span>
                    )}
                    {msg.pcDelta !== 0 && (
                      <span className={`px-2.5 py-1 rounded-xl border ${msg.pcDelta > 0 ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200' : 'bg-rose-950/80 border-rose-500 text-rose-200'}`}>
                        ❤️ {msg.pcDelta > 0 ? `+${msg.pcDelta}` : msg.pcDelta} PC
                      </span>
                    )}
                    {msg.pmDelta !== 0 && (
                      <span className={`px-2.5 py-1 rounded-xl border ${msg.pmDelta > 0 ? 'bg-sky-950/80 border-sky-500 text-sky-200' : 'bg-rose-950/80 border-rose-500 text-rose-200'}`}>
                        🧠 {msg.pmDelta > 0 ? `+${msg.pmDelta}` : msg.pmDelta} PM
                      </span>
                    )}
                    {msg.xpDelta > 0 && (
                      <span className="px-2.5 py-1 rounded-xl bg-indigo-950/80 border border-indigo-500 text-indigo-200">
                        ✨ +{msg.xpDelta} XP
                      </span>
                    )}
                    {msg.fameDelta !== 0 && (
                      <span className="px-2.5 py-1 rounded-xl bg-amber-950/80 border border-amber-500 text-amber-200">
                        ⭐ {msg.fameDelta > 0 ? `+${msg.fameDelta}` : msg.fameDelta} Fama
                      </span>
                    )}
                    {msg.repDelta !== 0 && (
                      <span className="px-2.5 py-1 rounded-xl bg-emerald-950/80 border border-emerald-500 text-emerald-200">
                        🏅 {msg.repDelta > 0 ? `+${msg.repDelta}` : msg.repDelta} Reputación
                      </span>
                    )}
                    {(msg.materials || []).map((m, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-xl bg-purple-950/80 border border-purple-500 text-purple-200">
                        {m.icon} +{m.qty} {m.name}
                      </span>
                    ))}
                    {msg.statusAdded && (
                      <span className="px-2.5 py-1 rounded-xl bg-rose-950/90 border border-rose-400 text-rose-100">
                        ⚡ Estado: {msg.statusAdded.label}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Tarjetas Detalladas de Objetos Recibidos (1:1 con el DM) */}
              {msg.items && msg.items.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[10px] font-black uppercase tracking-wider text-emerald-300">
                    🎒 Objetos Guardados en tu Mochila ({msg.items.length}):
                  </div>
                  {msg.items.map((it, idx) => {
                    const rm = getRarityMeta ? getRarityMeta(it.rarity) : null;
                    return (
                      <div key={it.id || idx} className="p-3 rounded-2xl bg-stone-950/95 border border-amber-500/50 space-y-1.5 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <strong className="text-sm text-amber-200">{it.name}</strong>
                          {it.rarity && (
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${rm?.badge || 'bg-amber-900 text-amber-200'}`}>
                              {rm?.label || it.rarity}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                          {it.type && <span className="px-2 py-0.5 rounded bg-stone-900 text-stone-300">{it.type}</span>}
                          {it.attack ? <span className="px-2 py-0.5 rounded bg-red-950 text-red-200">⚔️ {it.attack} DC</span> : null}
                          {it.defense ? <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-200">🛡️ +{it.defense} Def</span> : null}
                          {it.price ? <span className="px-2 py-0.5 rounded bg-stone-900 text-amber-300">💰 {it.price} MO</span> : null}
                          {Array.isArray(it.properties) && it.properties.map((pr) => (
                            <span key={pr} className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-200">{pr}</span>
                          ))}
                        </div>
                        {(it.effect || it.notes || it.description) && (
                          <p className="text-stone-200 leading-snug pt-0.5">
                            {it.effect || it.notes || it.description}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={() => setMobileInboxQueue((q) => q.slice(1))}
                className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm cursor-pointer shadow-lg"
              >
                {mobileInboxQueue.length > 1 ? '✓ Entendido — Ver Siguiente →' : '✓ ¡Recibido y Guardado!'}
              </button>
            </div>
          </div>
        );
      })()}

      {/* ==================== MODAL HISTORIAL DEL BUZÓN (EVENTOS Y BOTINES RECIBIDOS) ==================== */}
      {/* ==================== MODAL DE RECARGA DE HECHIZO POR ARMA (EJ. BÁCULO DE CENIZA ARCANA · 1 VEZ/MISIÓN) ==================== */}
      {itemSpellRechargeModal && (() => {
        const resolveUsedSpellName = (rawId) => {
          const idStr = String(rawId || '');
          // 1. Hechizos del Caos (id: chaos_<range>_<roll>)
          if (idStr.startsWith('chaos_')) {
            const parts = idStr.split('_');
            const rangePart = parts[1] || '';
            const rollNum = Number(parts[2]);
            const foundChaos =
              FQ_CHAOS_SPELLS_D20.find((x) => x.range === rangePart) ||
              (!Number.isNaN(rollNum)
                ? FQ_CHAOS_SPELLS_D20.find((x) => rollNum >= x.min && rollNum <= x.max)
                : null);
            if (foundChaos) {
              return { name: `Hechizo del Caos: ${foundChaos.name}`, sub: foundChaos.text };
            }
          }
          // 2. Hechizos del catálogo / héroe clásico
          const heroSp = getHeroSpells().find((s) => s.id === idStr);
          if (heroSp) return { name: heroSp.name, sub: heroSp.desc || '' };
          const catSp = (SPELLS_CATALOG || []).find((s) => s.id === idStr);
          if (catSp) return { name: catSp.name, sub: catSp.desc || '' };
          return { name: idStr, sub: '' };
        };

        const spentFq = Object.entries(spellRepeats || {})
          .filter(([, cnt]) => Number(cnt) > 0)
          .map(([spKey, cnt]) => {
            const parts = spKey.split('_');
            const spellName = parts.length >= 3 ? parts.slice(2).join('_') : spKey;
            return { mode: 'fq', key: spKey, name: spellName, sub: `Usos gastados: ${cnt}`, spent: Number(cnt) };
          });

        const spentClassic = (hero.usedSpells || [])
          .filter((id) => !String(id || '').startsWith('fqsp_'))
          .map((id) => {
            const resolved = resolveUsedSpellName(id);
            return {
              mode: 'classic',
              key: id,
              name: resolved.name,
              sub: resolved.sub,
              spent: 1,
            };
          });
        const allSpent = [...spentFq, ...spentClassic];

        return (
          <div
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setItemSpellRechargeModal(null)}
          >
            <div
              className="w-full max-w-md max-h-[85vh] overflow-y-auto rounded-3xl bg-stone-950 border-2 border-purple-500/80 p-5 space-y-3.5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-2 border-b border-stone-800 pb-2.5">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-purple-300">
                    🪄 Habilidad de Arma · 1 vez por misión
                  </div>
                  <h3 className="font-display text-lg font-black text-white">
                    {itemSpellRechargeModal.item.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setItemSpellRechargeModal(null)}
                  className="px-2.5 py-1 rounded-lg bg-stone-800 text-stone-300 text-xs font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>
              <p className="text-xs text-stone-300">
                Elige el hechizo al que deseas devolverle <strong>+1 uso gratis sin gastar PM</strong>:
              </p>
              <div className="space-y-2">
                {allSpent.map((sp) => (
                  <button
                    key={sp.key}
                    type="button"
                    onClick={() => executeItemSpellRecharge(sp.mode, sp.key, sp.name)}
                    className="w-full py-2.5 px-3.5 rounded-xl bg-purple-700 hover:bg-purple-600 text-white text-left flex items-center justify-between gap-2 cursor-pointer shadow"
                  >
                    <div className="min-w-0">
                      <div className="font-black text-xs">✨ {sp.name}</div>
                      {sp.sub && (
                        <div className="text-[10px] text-purple-100/85 truncate mt-0.5">{sp.sub}</div>
                      )}
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-black/40 text-amber-200 font-black shrink-0">
                      +1 uso gratis
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setItemSpellRechargeModal(null)}
                className="w-full py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-bold cursor-pointer"
              >
                ✕ Cancelar
              </button>
            </div>
          </div>
        );
      })()}

      {/* ==================== MODAL DE CONFIRMACIÓN DE REEMPLAZO DE EQUIPO (RANURAS) ==================== */}
      {equipConfirmModal && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEquipConfirmModal(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-stone-950 border-2 border-amber-500/80 p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2 border-b border-stone-800 pb-3">
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                  {equipConfirmModal.targetSlot.icon} {equipConfirmModal.targetSlot.label}
                </div>
                <h3 className="font-display text-lg font-black text-white mt-0.5">
                  🔄 ¿Quieres reemplazar tu equipo?
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEquipConfirmModal(null)}
                className="px-2.5 py-1 rounded-lg bg-stone-800 text-stone-300 text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-emerald-950/40 border border-emerald-600/50 space-y-0.5 text-xs">
              <div className="text-[10px] font-black uppercase text-emerald-300">✨ Vas a equipar:</div>
              <div className="font-bold text-sm text-white">
                {equipConfirmModal.item.name}{' '}
                {equipConfirmModal.item.dice ? (
                  <span className="text-amber-300">({equipConfirmModal.item.dice})</span>
                ) : null}
              </div>
              {equipConfirmModal.targetSlot.slot === 'weapon_2h' &&
                equipConfirmModal.conflicts.some((c) => getEquipSlotInfo(c).slot === 'shield') && (
                  <div className="text-[11px] text-amber-200 mt-1">
                    ⚠️ Al ser un arma a <strong>2 Manos</strong>, también se desequipará tu Escudo.
                  </div>
                )}
              {equipConfirmModal.targetSlot.slot === 'shield' &&
                equipConfirmModal.conflicts.some((c) => getEquipSlotInfo(c).slot === 'weapon_2h') && (
                  <div className="text-[11px] text-amber-200 mt-1">
                    ⚠️ No puedes usar Escudo junto a un arma a <strong>2 Manos</strong>; tu arma actual pasará a la mochila.
                  </div>
                )}
            </div>

            {equipConfirmModal.pickOneToReplace ? (
              <div className="space-y-2">
                <div className="text-xs font-bold text-amber-200">
                  💍 Ya llevas 2 anillos equipados (máximo 2). Elige cuál guardar en la mochila:
                </div>
                {equipConfirmModal.conflicts.map((oldRing) => (
                  <button
                    key={oldRing.id}
                    type="button"
                    onClick={() => confirmReplaceEquip([oldRing.id])}
                    className="w-full py-2.5 px-3.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-950 font-black text-xs text-left flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span>🔄 Reemplazar: {oldRing.name}</span>
                    <span>→</span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setEquipConfirmModal(null)}
                  className="w-full py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-xs cursor-pointer"
                >
                  ✕ Cancelar
                </button>
              </div>
            ) : (
              <>
                <div className="p-3 rounded-2xl bg-rose-950/35 border border-rose-700/50 space-y-1 text-xs">
                  <div className="text-[10px] font-black uppercase text-rose-300">
                    📦 Se guardará en tu mochila:
                  </div>
                  {equipConfirmModal.conflicts.map((oldIt) => (
                    <div key={oldIt.id} className="font-bold text-stone-100">
                      • {oldIt.name} {oldIt.dice ? `(${oldIt.dice})` : ''}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEquipConfirmModal(null)}
                    className="py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-xs cursor-pointer"
                  >
                    ✕ Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => confirmReplaceEquip(equipConfirmModal.conflicts.map((c) => c.id))}
                    className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs cursor-pointer shadow"
                  >
                    ✅ Sí, Reemplazar
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {inboxHistoryOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setInboxHistoryOpen(false)}>
          <div className="w-full max-w-md max-h-[85vh] overflow-y-auto rounded-3xl bg-stone-950 border border-amber-500/60 p-5 space-y-3 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-stone-800 pb-2.5">
              <h3 className="font-display text-base font-black text-amber-200">
                📬 Historial de Botines y Eventos ({(hero.inbox || []).length})
              </h3>
              <button onClick={() => setInboxHistoryOpen(false)} className="px-2.5 py-1 rounded-lg bg-stone-800 text-stone-200 text-xs font-bold cursor-pointer">✕</button>
            </div>
            {(hero.inbox || []).length === 0 ? (
              <p className="text-xs text-stone-400 text-center py-6">
                Todavía no has recibido botines ni eventos del Director de Juego en esta sesión.
              </p>
            ) : (
              <div className="space-y-2.5">
                {(hero.inbox || []).map((m) => (
                  <button
                    key={m.uid}
                    type="button"
                    onClick={() => {
                      setInboxHistoryOpen(false);
                      setMobileInboxQueue([m]);
                    }}
                    className="w-full text-left p-3 rounded-2xl bg-stone-900/90 border border-stone-800 hover:border-amber-500/50 space-y-1 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-xs text-amber-200">{m.icon} {m.title}</strong>
                      <span className="text-[10px] text-stone-400">{m.badge}</span>
                    </div>
                    {m.narrative && <p className="text-[11px] text-stone-300 line-clamp-2">{m.narrative}</p>}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
