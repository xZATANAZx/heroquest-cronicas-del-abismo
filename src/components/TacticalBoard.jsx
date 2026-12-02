import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Compass,
  Package,
  AlertTriangle,
  MapPin,
  Swords,
  BookOpen,
  Sparkles,
  CheckCircle2,
  Eye,
  EyeOff,
  Skull,
  Shield,
  Zap,
  Armchair,
  Gem,
  Gift,
  Maximize2,
  Minimize2,
  Dices,
  QrCode,
  Building2,
  Minus,
  Plus,
  X,
} from 'lucide-react';
import {
  BOARD_COLS,
  BOARD_ROWS,
  HQ_ROOMS,
  PIECE_TYPES,
  OFFICIAL_QUEST_MAPS,
  ROOM_READ_ALOUD,
  MISSION_CONTEXT_EVENTS,
  GENERIC_DUNGEON_EVENTS,
  generateDynamicMissionEvent,
  resolveMissionEventPool,
  generateEpicSceneTwist,
  getRoomAt,
  getRoomObj,
  getRoomCells,
} from '../data/officialBoardMaps';
import {
  FurnitureSVG,
  StairsSVG,
  DoorSVG,
  BlockedWallSVG,
  TrapSVG,
  MonsterIconSVG,
  getPieceIconSrc,
} from './BoardPiecesSVG';
import { MONSTERS, scaleMonster } from '../data/bestiary';
import { OFFICIAL_DREAD_SPELLS } from '../data/officialCards';
import { rollBodyLoot, rollTreasureProbability } from '../data/lootProbabilities';
import {
  ABISMO_TREASURE_DECK_V7,
  ABISMO_EVENTS_AND_LAIRS_V7,
  ABISMO_HALLWAY_EVENTS_V7,
  ABISMO_BIOME_EVENTS_V7,
  ABISMO_CLUE_EVENTS_V7,
  ABISMO_EPIC_TWISTS_V7,
  ABISMO_EXTRA_ENCHANTMENTS_V76,
  ABISMO_FURNITURE_ENCOUNTERS_V76,
  cleanNarrativeText,
  drawUniqueProceduralCard,
} from '../data/abismoEventsV7';
import {
  D20_DIFFICULTY_CLASSES,
  D20_SKILLS_EXTENDED,
  getHeroPillars,
} from '../data/characterSystem';
import { FQ_DUNGEON_ENCHANTMENTS } from '../data/fetenquestData';
import { rollRandomSpellScroll } from '../data/magicWinds';
import { QUESTS } from '../data/quests';
import { FURNITURE_DECK, TREASURE_TRAP_DECK } from '../data/decks';
import {
  generateProceduralFurniture,
  generateHintCard,
  ZARGON_COUNTER_TYPES,
} from '../data/proceduralEngine';
import { rollMaterialDrop } from '../data/craftingSystem';
import { DIGITAL_LOOT_CATALOG, generateProceduralLoot, getRarityMeta } from '../data/lootCatalog';
import { DUNGEON_NPCS, generateProceduralPuzzle } from '../data/puzzlesAndNpcs';
import { buildInitiativeDeck } from '../data/zargonAndInitiative';
import { MONSTER_TACTICAL_TRAITS } from '../data/levelGating';
import ZargonSkillsModal from './ZargonSkillsModal';
import InitiativeModal from './InitiativeModal';

const COL_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const CELL = 32; // px por casilla en el plano SVG oficial
const MARGIN_LEFT = 24;
const MARGIN_TOP = 22;
const SVG_W = MARGIN_LEFT + BOARD_COLS * CELL + 8;
const SVG_H = MARGIN_TOP + BOARD_ROWS * CELL + 8;

const coordLabel = (x, y) => `${COL_LETTERS[x]}${y + 1}`;

// Reglas claras de las trampas del tablero (4 Pilares HQ-D20 v6: AGI / MEN / FUE / SUE)
const TRAP_RULES = {
  trap_pit: {
    name: 'Trampa de Foso Oculto',
    detect: 'Mente (MEN CD 12 / 14 en Supervivencia) al buscar trampas sin enemigos visibles.',
    disarm: 'Agilidad (AGI CD 12 / 14 en Supervivencia) para desarmar o saltar.',
    effect: 'Si un héroe pisa esta casilla sin verla, cae al foso: sufre 1 PC de daño, termina su turno y ataca/defiende con -1 DC hasta salir.',
    disarmMaterial: null,
  },
  trap_spear: {
    name: 'Trampa de Lanza / Aguja',
    detect: 'Mente (MEN CD 12 / 14 en Supervivencia) al buscar trampas o revisar el cofre.',
    disarm: 'Agilidad (AGI CD 13 / 15 en Supervivencia — Enano/Pícaro/Cerrajero con Ventaja).',
    effect: 'Si se activa, dispara una lanza o aguja: Agilidad (AGI CD 13) o recibe 1 PC (si es aguja envenenada, queda Envenenado -1 DC Ataque).',
    disarmMaterial: null,
  },
  trap_falling_rock: {
    name: 'Trampa de Bloque Cayendo',
    detect: 'Mente (MEN CD 13 / 15 en Supervivencia) buscando grietas en el techo.',
    disarm: 'Agilidad (AGI CD 13 / 15 en Supervivencia — Enano/Ingeniero con Ventaja).',
    effect: 'Cae un bloque de piedra: 3 DC de daño (no defendible), pierde el turno y la casilla queda bloqueada como Muro.',
    disarmMaterial: null,
  },
  trap_rolling_boulder: {
    name: 'Trampa de Roca Rodante',
    detect: 'Mente (MEN CD 13) notando surcos profundos en las losas del pasillo.',
    disarm: 'Agilidad (AGI CD 14) trabando el mecanismo del muro.',
    effect: 'Cae una roca colosal (3 DC no defendible y pierde el turno). En cada turno de Zargon avanza 1d6 casillas en línea recta: toda miniatura arrollada sufre 5 DC no defendibles.',
    disarmMaterial: null,
  },
  trap_pendulum_axe: {
    name: 'Trampa de Hacha Pendular',
    detect: 'Mente (MEN CD 12) observando ranuras ocultas en el techo.',
    disarm: 'Agilidad (AGI CD 13 — Enano/Pícaro con Ventaja).',
    effect: 'Un péndulo de acero barre 2 casillas en línea: todo héroe en su trayectoria sufre 2 DC defendibles y la trampa queda desactivada.',
    disarmMaterial: null,
  },
};

// Detecta si un evento/tesoro/mueble menciona un monstruo o trampa para poder invocarlo en el tablero con 1 clic
function detectSpawnable(disc, currentMap) {
  if (!disc || disc.isBodyLoot) return { monsterType: null, monsterLabel: null, trapType: null };
  const txt = `${disc.title || ''} ${disc.badge || ''} ${disc.text || ''}`.toLowerCase();

  let monsterType = null;
  if (txt.includes('mímico') || txt.includes('mimico')) monsterType = 'mimic';
  else if (txt.includes('asesino')) monsterType = 'assassin';
  else if (txt.includes('espectro')) monsterType = 'specter';
  else if (txt.includes('momia')) monsterType = 'mummy';
  else if (txt.includes('esqueleto') || txt.includes('manos esqueléticas')) monsterType = 'skeleton';
  else if (txt.includes('zombi')) monsterType = 'zombie';
  else if (txt.includes('goblin')) monsterType = 'goblin';
  else if (txt.includes('abominación') || txt.includes('abominacion')) monsterType = 'abomination';
  else if (txt.includes('guerrero del terror')) monsterType = 'dread_warrior';
  else if (txt.includes('orco')) monsterType = 'orc';
  else if (txt.includes('monstruo errante') || txt.includes('emboscada') || txt.includes('patrulla')) {
    const w = (currentMap?.wanderingMonster || 'Orco').toLowerCase();
    if (w.includes('momia')) monsterType = 'mummy';
    else if (w.includes('asesino')) monsterType = 'assassin';
    else if (w.includes('goblin')) monsterType = 'goblin';
    else if (w.includes('esqueleto')) monsterType = 'skeleton';
    else monsterType = 'orc';
  }

  let trapType = null;
  if (txt.includes('foso') || txt.includes('hoyo')) trapType = 'trap_pit';
  else if (
    txt.includes('trampa') ||
    txt.includes('aguja') ||
    txt.includes('lanza') ||
    txt.includes('dardo') ||
    txt.includes('cable') ||
    txt.includes('campana')
  ) {
    trapType = 'trap_spear';
  }

  return {
    monsterType,
    monsterLabel: monsterType ? PIECE_TYPES[monsterType]?.label : null,
    trapType,
  };
}

// Guía rápida de reglas tácticas para cada mueble que aparezca en la sala (Fetenquest + HQ-D20)
const FURNITURE_QUICK_RULES = {
  table: 'Altura pequeña: subir cuesta +1 mov y otorga Ventaja (ataque y defensa). Si te empujan desde la mesa sufres 1 DC indefendible. Volcar mesa (gratis, FUE CD 11) da cobertura.',
  alchemy_bench: 'Examinar (gratis adyacente): guarda ingredientes frescos (Hierbas, Veneno o Polvo Rúnico) o 1 Poción al azar. Las pociones se destilan desde el celular en cualquier momento.',
  bookcase: 'Examinar (gratis adyacente): puede revelar 1 de los 20 Pergaminos de Hechizo, mapas de puertas secretas o pistas de jefes (MEN CD 12).',
  weapon_rack: 'Examinar (gratis adyacente): puede contener dagas, hachas de mano, escudos, lanzas o piedra de afilar (+1 DC próximo ataque).',
  chest: 'Revisar Trampas primero (AGI/MEN CD 12). Abrir sin revisar puede activar aguja/gas o despertar un Mímico.',
  tomb: 'Examinar (gratis adyacente): puede guardar tesoros o despertar un Esqueleto, Zombi o Momia.',
  sorcerer_table: 'Mesa del Brujo: si conoces hechizos puede recargar 1 uso gastado, darte 1 Pergamino de Hechizo o causar 1 daño de PM si fallas MEN CD 12.',
  throne: 'Altura pequeña con respaldo: subir cuesta +1 mov y da Ventaja de altura; nadie puede atacarte por la espalda. MEN CD 12 puede revelar palancas ocultas.',
  cupboard: 'Armario: puede esconder tesoros, pociones o emboscadas de arañas.',
  fireplace: 'Chimenea: al examinar puede ocultar un tesoro o brindar calor (+1 PC a todos los héroes en la sala).',
  torture_rack: 'Altura pequeña: puede subirse (+1 mov → Ventaja; si te empujan sufres 1 DC indefendible). Puede guardar llaves del carcelero.',
};

// Construye los Disparadores / Eventos ESPECÍFICOS de la sala actual con CUÁNDO y PARA QUÉ claros
function buildRoomTriggers(currentMap, selectedRoomId, roomItems) {
  const triggers = [];
  const biomeId = currentMap?.biomeId;
  const typesInRoom = new Set(roomItems.map((it) => it.type));
  const hasMonster = roomItems.some((it) => it.info?.monsterId);
  const hasUndead = ['skeleton', 'zombie', 'mummy', 'specter'].some((t) => typesInRoom.has(t));
  const hasTrap = roomItems.some((it) => it.type === 'trap_pit' || it.type === 'trap_spear');
  const hasLockedOrTrappedDoor = roomItems.some((it) =>
    ['cerrada', 'atrancada', 'trampa_aguja'].includes(it.doorState)
  );
  const hasPuzzleDoor = roomItems.some((it) => it.doorState === 'sello_puzzle');
  const hasSecretDoor = typesInRoom.has('secret_door');
  const npcItem = roomItems.find((it) => it.type === 'npc');
  const isBossRoom = selectedRoomId === 'R11';

  // 1. Sala de Peligro (Hazard Room) — con CUÁNDO exacto según tipo de peligro
  const hazard = currentMap?.hazardRooms?.[selectedRoomId];
  if (hazard) {
    const hazardWhenMap = {
      haz_gas: 'Al terminar el turno de cualquier héroe dentro de esta sala.',
      haz_inundada: 'Mientras los héroes se muevan o ataquen con fuego/pólvora aquí.',
      haz_hongos: 'En el instante en que un héroe cruce la puerta y entre a esta sala.',
      haz_inestable: 'Si cualquier ataque saca 3+ calaveras o estalla una bomba/hechizo fuerte.',
      haz_runas: 'Cada vez que se lance un hechizo aquí (o si alguien saca un 1 Natural).',
      haz_telaranas: 'Al entrar o intentar moverse a través de las casillas de esta sala.',
      haz_bruma: 'Durante todo el combate mientras estén dentro de la sala.',
      haz_braseros: 'Cuando alguien empuje a un enemigo contra un muro o brasero.',
    };
    triggers.push({
      id: 'hazard',
      icon: hazard.icon || '⚠️',
      badge: 'PELIGRO DE SALA',
      title: hazard.name,
      color: 'bg-orange-950/35 border-orange-500/50 text-orange-200',
      badgeColor: 'bg-orange-600 text-white',
      when: hazardWhenMap[hazard.id] || 'Al entrar o combatir dentro de esta sala.',
      purpose: hazard.rule,
    });
  }

  // 2. Puerta con Sello Rúnico / Puzzle (o Clímax con Twist de Puzzle en R11)
  const twistHasPuzzle = `${currentMap?.twist || ''}`.toLowerCase().includes('puzzle');
  if (hasPuzzleDoor || (isBossRoom && twistHasPuzzle)) {
    triggers.push({
      id: 'puzzle_door',
      icon: '🧩',
      badge: 'PUZZLE DE PUERTA',
      title: isBossRoom ? 'Sello Rúnico de la Cámara Central' : 'Cerradura Rúnica Interactiva',
      color: 'bg-fuchsia-950/35 border-fuchsia-500/50 text-fuchsia-100',
      badgeColor: 'bg-fuchsia-600 text-white',
      when: 'Cuando un héroe examine la puerta sellada para abrirla sin forzarla.',
      purpose:
        'Envía el minijuego al celular del héroe. Si lo resuelve, abre el paso limpiamente; si la fuerzan a golpes, el Reloj del Caos sube +2 y los enemigos entran en ALERTA.',
      actionLabel: '🧩 Enviar Puzzle al Celular',
      actionType: 'puzzle',
    });
  }

  // 3. Efecto de Bioma — SOLO en las salas clave donde realmente aplica (nunca repetido sin sentido)
  if (biomeId === 'catacumbas' && (typesInRoom.has('tomb') || hasUndead)) {
    triggers.push({
      id: 'biome_rule',
      icon: '⚰️',
      badge: 'EFECTO DE BIOMA',
      title: 'Frío Sepulcral (Sala con Tumbas / No Muertos)',
      color: 'bg-purple-950/35 border-purple-500/45 text-purple-100',
      badgeColor: 'bg-purple-700 text-white',
      when: 'Al defender ataques contra No Muertos que estén junto a una Tumba aquí.',
      purpose:
        'Los No Muertos ganan +1 DC de Defensa. Las armas de Fuego o Plata Sagrada ignoran este bono.',
    });
  } else if (biomeId === 'fortaleza_orca' && (hasTrap || hasLockedOrTrappedDoor)) {
    triggers.push({
      id: 'biome_rule',
      icon: '🪓',
      badge: 'EFECTO DE BIOMA',
      title: 'Trampas Sucias (Sala con Trampas / Cerraduras)',
      color: 'bg-emerald-950/35 border-emerald-500/45 text-emerald-100',
      badgeColor: 'bg-emerald-700 text-white',
      when: 'Cuando un héroe intente desarmar la trampa o abrir la cerradura de esta sala.',
      purpose:
        'La dificultad sube +1 CD, pero si la desarman con éxito obtienen +1 Acero Templado o Pólvora Negra para crafteo.',
    });
  } else if (biomeId === 'abismo_caos' && (typesInRoom.has('dread_warrior') || typesInRoom.has('gargoyle') || typesInRoom.has('fireplace') || isBossRoom)) {
    triggers.push({
      id: 'biome_rule',
      icon: '🔥',
      badge: 'EFECTO DE BIOMA',
      title: 'Calor Abrasador del Caos',
      color: 'bg-rose-950/35 border-rose-500/45 text-rose-100',
      badgeColor: 'bg-rose-700 text-white',
      when: 'Cuando ataquen Guerreros del Terror aquí o cualquier héroe saque 1 Natural.',
      purpose:
        'Guerreros del Terror ganan +1 DC Ataque en esta cámara. Sacar 1 Natural sube +2 el Reloj del Caos en vez de +1.',
    });
  } else if (biomeId === 'cripta_espectral' && (typesInRoom.has('specter') || typesInRoom.has('sorcerer') || isBossRoom)) {
    triggers.push({
      id: 'biome_rule',
      icon: '👻',
      badge: 'EFECTO DE BIOMA',
      title: 'Velo Etéreo (Sala Espectral)',
      color: 'bg-cyan-950/35 border-cyan-500/45 text-cyan-100',
      badgeColor: 'bg-cyan-700 text-white',
      when: 'Al entrar en combate contra los Espectros o lanzadores de esta cámara.',
      purpose:
        'Visibilidad máx. 6 casillas. Armas físicas normales solo hieren Espectros con Escudos Negros (Magia, Plata y Runas hieren normal).',
    });
  } else if (biomeId === 'cavernas_hielo' && hasMonster) {
    triggers.push({
      id: 'biome_rule',
      icon: '❄️',
      badge: 'EFECTO DE BIOMA',
      title: 'Suelo Helado (Sala de Combate)',
      color: 'bg-sky-950/35 border-sky-500/45 text-sky-100',
      badgeColor: 'bg-sky-700 text-white',
      when: 'Si un héroe mueve más de 6 casillas en combate o lanza un ataque de Fuego.',
      purpose:
        'Mover >6 casillas pide Agilidad (AGI CD 11) o cae Derribado. Hechizos de Fuego y Fuego Griego ganan +1 DC extra aquí.',
    });
  } else if (biomeId === 'laboratorio_alquimico' && (typesInRoom.has('alchemy_bench') || typesInRoom.has('sorcerer_table'))) {
    triggers.push({
      id: 'biome_rule',
      icon: '⚗️',
      badge: 'EFECTO DE BIOMA',
      title: 'Gases Volátiles del Laboratorio',
      color: 'bg-teal-950/35 border-teal-500/45 text-teal-100',
      badgeColor: 'bg-teal-700 text-white',
      when: 'Al examinar muebles alquímicos o al usar Fuego/Bombas dentro de esta sala.',
      purpose:
        'Examinar los estantes otorga DOBLE drop de ingredientes de crafteo. Usar Fuego provoca una chispa extra (+1 DC en 2×2).',
    });
  }

  // 4. NPC / Prisionero en esta sala
  if (npcItem) {
    const isPrisoner = `${npcItem.label || npcItem.note || ''}`.toLowerCase().includes('prisionero') ||
      `${npcItem.label || npcItem.note || ''}`.toLowerCase().includes('ragnar');
    triggers.push({
      id: 'npc_room',
      icon: isPrisoner ? '⛓️' : '🧙',
      badge: isPrisoner ? 'OBJETIVO DE RESCATE' : 'ENCUENTRO NPC',
      title: npcItem.label || npcItem.note || 'Personaje en la Sala',
      color: 'bg-sky-950/35 border-sky-500/50 text-sky-100',
      badgeColor: 'bg-sky-600 text-white',
      when: isPrisoner
        ? 'En cuanto abran su celda o liberen sus cadenas.'
        : 'Cuando un héroe se acerque a hablar o curarlo.',
      purpose: isPrisoner
        ? 'Libera al prisionero (escoltarlo a R14) y dispara la alarma / patrulla de persecución.'
        : 'Si lo curan (Mente MEN CD 12 o 1 poción), otorga +1 🏅 Reputación y revela 1 trampa o puerta secreta cercana.',
    });
  }

  // 5. Puerta Secreta en esta sala (con botón conectado para entregar materiales al héroe que la descubra)
  if (hasSecretDoor) {
    triggers.push({
      id: 'secret_door',
      icon: '🗝️',
      badge: 'SECRETO OCULTO',
      title: 'Puerta Secreta en esta Sala',
      color: 'bg-amber-950/30 border-amber-500/45 text-amber-100',
      badgeColor: 'bg-amber-600 text-slate-950',
      when: 'SOLO si un héroe gasta su acción en Buscar Puertas Secretas (MEN CD 12) sin monstruos.',
      purpose: 'Revela un atajo o almacén secreto con +2 Materiales de Crafteo para quien la descubra.',
      rewardMaterial: { id: 'polvo_runico', qty: 2, label: '✨ Entregar +2 Polvo Rúnico' },
    });
  }

  // 6. Clímax y Fase 2 del Jefe en R11
  if (isBossRoom) {
    triggers.push({
      id: 'boss_climax',
      icon: '🔥',
      badge: 'CLÍMAX Y FASE 2',
      title: `Jefe: ${currentMap?.bossName || 'Guardián de la Cámara Central'}`,
      color: 'bg-rose-950/40 border-rose-500/60 text-rose-100',
      badgeColor: 'bg-rose-600 text-white',
      when: 'Al abrir R11 (Clímax) y en el instante en que el Jefe baje al 50% de sus PC (Fase 2).',
      purpose: `${currentMap?._questRef?.bossPhase2 || 'Fase 2: Recupera 2 PC, gana +1 DC Ataque y empuja 1 casilla a todos los adyacentes.'}${currentMap?.twist ? ` | ⚡ Giro secreto: ${currentMap.twist}` : ''}`,
    });
  }

  return triggers;
}

// Evalúa qué Rasgos de Héroe (v6.1) se disparan en la sala actual para avisar al DM
function evaluateRoomQuirks(heroes = [], roomItems = [], roomMonstersScaled = []) {
  if (!Array.isArray(heroes) || heroes.length === 0) return [];
  const types = new Set(roomItems.map((it) => it.type));
  const hasChestOrTomb = types.has('chest') || types.has('tomb');
  const hasTrap = types.has('trap_pit') || types.has('trap_spear') || types.has('trap_falling_rock');
  const hasDoor = types.has('door') || types.has('secret_door');
  const hasMagic = types.has('sorcerer_table') || roomMonstersScaled.some((m) => m.item?.info?.monsterId === 'sorcerer');
  const hasMonsters = roomMonstersScaled.length > 0;

  const alerts = [];
  heroes.forEach((h) => {
    const q = h?.quirk;
    if (!q?.id) return;
    if (q.id === 'corazon_de_hierro' && hasMonsters) {
      alerts.push({
        key: `${h.id}-${q.id}`,
        heroName: h.name,
        icon: q.icon || '🛡️',
        quirkName: q.name,
        trigger: 'Ventaja en FUE contra Sangrado/Veneno; recuerda -1 en sigilo (AGI) aquí.',
        bonus: q.bonus,
        drawback: q.drawback,
        urgent: false,
      });
    } else if (q.id === 'instinto_cazador' && hasMonsters) {
      alerts.push({
        key: `${h.id}-${q.id}`,
        heroName: h.name,
        icon: q.icon || '🏹',
        quirkName: q.name,
        trigger: '+1 DC al atacar enemigos ya heridos; si saca 0 calaveras queda -1 DC Defensa 1 turno.',
        bonus: q.bonus,
        drawback: q.drawback,
        urgent: false,
      });
    } else if (q.id === 'sangre_arcana' && (hasMagic || hasMonsters)) {
      alerts.push({
        key: `${h.id}-${q.id}`,
        heroName: h.name,
        icon: q.icon || '✨',
        quirkName: q.name,
        trigger: hasMagic
          ? 'Ventaja en Mente (MEN) contra hechizos/puzzles aquí; sufre +1 daño ante golpes de 3+ calaveras.'
          : 'Sufre +1 daño extra si un enemigo saca 3+ calaveras contra él.',
        bonus: q.bonus,
        drawback: q.drawback,
        urgent: hasMagic,
      });
    } else if (q.id === 'manos_de_oro' && (hasChestOrTomb || hasMonsters)) {
      alerts.push({
        key: `${h.id}-${q.id}`,
        heroName: h.name,
        icon: q.icon || '🪙',
        quirkName: q.name,
        trigger: hasChestOrTomb
          ? '+25% más oro automático si revisa el cofre/cuerpos de esta sala.'
          : 'Enemigos en estado Venganza lo eligen primero como objetivo.',
        bonus: q.bonus,
        drawback: q.drawback,
        urgent: hasChestOrTomb,
      });
    } else if (q.id === 'paso_fantasma' && (hasTrap || hasDoor || hasMonsters)) {
      alerts.push({
        key: `${h.id}-${q.id}`,
        heroName: h.name,
        icon: q.icon || '🌑',
        quirkName: q.name,
        trigger: hasTrap
          ? '¡Trampa en sala! Tiene Ventaja en Agilidad (AGI) para evitarla.'
          : 'Ignora Zona de Control al retirarse; -1 en FUE si intenta forzar puertas.',
        bonus: q.bonus,
        drawback: q.drawback,
        urgent: hasTrap,
      });
    } else if (q.id === 'vanguardia_implacable' && hasMonsters) {
      alerts.push({
        key: `${h.id}-${q.id}`,
        heroName: h.name,
        icon: q.icon || '⚔️',
        quirkName: q.name,
        trigger: 'Si entra primero a esta sala: +1 DC en su primer ataque, pero -1 DC Defensa en ronda 1.',
        bonus: q.bonus,
        drawback: q.drawback,
        urgent: true,
      });
    } else if (q.id === 'alma_inquebrantable' && hasMonsters) {
      alerts.push({
        key: `${h.id}-${q.id}`,
        heroName: h.name,
        icon: q.icon || '🕯️',
        quirkName: q.name,
        trigger: 'Inmune a Miedo y evita caer en Shock 1 vez por misión (se queda en 1 PM).',
        bonus: q.bonus,
        drawback: q.drawback,
        urgent: false,
      });
    } else if (q.id === 'tactico_de_campo' && hasMonsters) {
      alerts.push({
        key: `${h.id}-${q.id}`,
        heroName: h.name,
        icon: q.icon || '🧭',
        quirkName: q.name,
        trigger: 'Puede ceder +1 DC de Ataque o Defensa a un aliado visible (1 vez/combate).',
        bonus: q.bonus,
        drawback: q.drawback,
        urgent: false,
      });
    }
  });
  return alerts;
}

export default function TacticalBoard({
  partyLevel = 1,
  setPartyLevel,
  partySize = 4,
  setPartySize = null,
  chaosClock = 0,
  setChaosClock = null,
  onTriggerChaosCrisis = null,
  onOpenDice = null,
  onOpenConnect = null,
  cityOpenToPhones = false,
  onToggleCityForPhones = null,
  onAwardXP,
  onAwardQuestRewards = null,
  onStartTravelToCity = null,
  heroes = [],
  onUpdateHeroes = null,
  onSendLootToHero,
  onSendMaterialToHero,
  onDispatchHeroEvent = null,
  onAdvanceGlobalTurn = null,
  proceduralQuests = [],
  activeProceduralQuest = null,
  activeOfficialMapRequest = null,
  zargonCounters = null,
  setZargonCounters = null,
  onRegisterNemesis = null,
  cityMode = 'relaxed',
  setCityMode = null,
  showToast = null,
}) {
  const isSurvivalMode = cityMode === 'survival';
  const allAvailableMaps = useMemo(() => {
    const procMaps = (proceduralQuests || [])
      .filter((q) => q?.mapData)
      .map((q) => ({
        ...q.mapData,
        expansion: `Procedural · ${q.biome?.name || 'Abismo'}`,
        specialAlert: `${q.biome?.globalRule || ''} ${q.twist ? `| ⚡ Giro: ${q.twist}` : ''}`,
        _questRef: q,
      }));
    return [...procMaps, ...OFFICIAL_QUEST_MAPS];
  }, [proceduralQuests]);

  const [selectedMapId, setSelectedMapId] = useState(
    activeProceduralQuest?.mapData?.id || OFFICIAL_QUEST_MAPS[0].id
  );
  const currentMap =
    allAvailableMaps.find((m) => m.id === selectedMapId) || allAvailableMaps[0] || OFFICIAL_QUEST_MAPS[0];

  React.useEffect(() => {
    if (activeProceduralQuest?.mapData?.id) {
      setSelectedMapId(activeProceduralQuest.mapData.id);
      setSelectedRoomId(activeProceduralQuest.mapData.startRoom || 'R14');
      setRevealedRooms(new Set([activeProceduralQuest.mapData.startRoom || 'R14']));
      setDynamicItems([]);
      setDisarmedTraps(new Set());
      setQuickHP({});
    }
  }, [activeProceduralQuest?.mapData?.id]);

  React.useEffect(() => {
    if (activeOfficialMapRequest?.mapId) {
      const target = OFFICIAL_QUEST_MAPS.find((m) => m.id === activeOfficialMapRequest.mapId);
      if (target) {
        setSelectedMapId(target.id);
        setSelectedRoomId(target.startRoom || 'R14');
        setRevealedRooms(new Set([target.startRoom || 'R14']));
        setDynamicItems([]);
        setDisarmedTraps(new Set());
        setQuickHP({});
      }
    }
  }, [activeOfficialMapRequest?.ts]);

  const [selectedRoomId, setSelectedRoomId] = useState(currentMap.startRoom || 'R14');
  const [selectedMonsterKey, setSelectedMonsterKey] = useState(null);
  const [selectedTrapKey, setSelectedTrapKey] = useState(null);

  // ==================== MOTOR EN TABLERO 2D: TURNOS, D20, MAZO ÚNICO TESOROS, MISIONES NPC Y REJUGABILIDAD ====================
  const [turnPhase, setTurnPhase] = useState('heroes'); // 'heroes' | 'dm'
  const [roundNum, setRoundNum] = useState(1);
  const [monsterAttackHeroId, setMonsterAttackHeroId] = useState('');
  const [v7EventModal, setV7EventModal] = useState(null);
  const [v7HeroTarget, setV7HeroTarget] = useState('ALL');
  const [v7LairUsed, setV7LairUsed] = useState(false);
  const [selectedLairRoomId, setSelectedLairRoomId] = useState('');
  const [unlockedLairRooms, setUnlockedLairRooms] = useState([]); // Salas oscuras habilitadas por una Guarida
  const [pendingBoardPlacement, setPendingBoardPlacement] = useState(null); // { kind, type, label, questData? }
  const [dmPlacedTokens, setDmPlacedTokens] = useState([]); // [{ uid, x, y, kind, type, label, questData?, roomId? }]
  const [pendingNextBonus, setPendingNextBonus] = useState(null); // { target, goldBonus, materialId, materialQty, label }
  const usedProceduralIdsRef = useRef(new Set());
  const [d20ModalOpen, setD20ModalOpen] = useState(false);
  const [d20HeroId, setD20HeroId] = useState('');
  const [d20SkillId, setD20SkillId] = useState('percepcion');
  const [d20Cd, setD20Cd] = useState(13);
  const [d20Mode, setD20Mode] = useState('normal'); // 'normal' | 'adv' | 'dis'
  const [d20Result, setD20Result] = useState(null);

  // ==================== PODERES SECRETOS DE ZARGON (31) + INICIATIVA DINÁMICA (AGS) ====================
  const [zargonSkillsOpen, setZargonSkillsOpen] = useState(false);
  const [draftedZargonSkills, setDraftedZargonSkills] = useState(() => {
    try {
      const saved = localStorage.getItem('hq_zargon_skills_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('hq_zargon_skills_v1', JSON.stringify(draftedZargonSkills));
    } catch {
      // ignore storage quota
    }
  }, [draftedZargonSkills]);

  const [initiativeOpen, setInitiativeOpen] = useState(false);
  const [tabletopNamesInput, setTabletopNamesInput] = useState(() => {
    try {
      return localStorage.getItem('hq_tabletop_players_v1') || 'Bárbaro, Enano, Elfo, Mago';
    } catch {
      return 'Bárbaro, Enano, Elfo, Mago';
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('hq_tabletop_players_v1', tabletopNamesInput);
    } catch {
      // ignore
    }
  }, [tabletopNamesInput]);

  const getInitiativeActors = () => {
    const manualNames = tabletopNamesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (manualNames.length > 0) {
      return manualNames.map((name, i) => ({
        id: `tbl_${i}_${name.toLowerCase().replace(/\s+/g, '_')}`,
        name,
        className: 'Mesa Física',
      }));
    }
    return heroes;
  };

  const [initiative, setInitiative] = useState({
    enabled: false,
    round: 1,
    currentCard: null,
    deck: [],
    acted: [],
    zargonWaveCount: 1,
    includeTwistCard: false,
  });

  const syncInitiativeToServer = (nextState) => {
    fetch('/api/initiative', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        enabled: nextState.enabled,
        round: nextState.round,
        currentCard: nextState.currentCard,
        remainingCount: nextState.deck.length,
        totalCount: nextState.deck.length + nextState.acted.length + (nextState.currentCard ? 1 : 0),
        actedNames: nextState.acted.map((c) => c.name),
      }),
    }).catch(() => {});
  };

  const toggleInitiativeEnabled = (nextEnabled) => {
    setInitiative((prev) => {
      if (!nextEnabled) {
        const off = { ...prev, enabled: false, round: 1, currentCard: null, deck: [], acted: [] };
        syncInitiativeToServer(off);
        return off;
      }
      const freshDeck = buildInitiativeDeck(getInitiativeActors(), { zargonWaveCount: prev.zargonWaveCount });
      const [firstCard, ...rest] = freshDeck;
      const next = {
        ...prev,
        enabled: true,
        round: 1,
        currentCard: firstCard || null,
        deck: rest,
        acted: [],
      };
      syncInitiativeToServer(next);
      if (firstCard) {
        showToast?.(`${firstCard.icon} Ronda 1 · Turno de ${firstCard.name}`);
      }
      return next;
    });
  };

  const updateInitiativeConfig = (patch) => {
    setInitiative((prev) => {
      const merged = { ...prev, ...patch };
      if (merged.enabled) {
        const fresh = buildInitiativeDeck(getInitiativeActors(), { zargonWaveCount: merged.zargonWaveCount });
        const [firstCard, ...rest] = fresh;
        merged.currentCard = firstCard || null;
        merged.deck = rest;
        merged.acted = [];
      }
      syncInitiativeToServer(merged);
      return merged;
    });
  };

  const drawNextInitiativeCard = () => {
    setInitiative((prev) => {
      if (!prev.enabled) return prev;
      if (prev.deck.length === 0) return prev;
      const [nextCard, ...rest] = prev.deck;
      const nextActed = prev.currentCard ? [...prev.acted, prev.currentCard] : prev.acted;
      const next = {
        ...prev,
        currentCard: nextCard,
        deck: rest,
        acted: nextActed,
      };
      syncInitiativeToServer(next);
      if (nextCard.kind === 'zargon') {
        setTurnPhase('dm');
      } else if (nextCard.kind === 'hero') {
        setTurnPhase('heroes');
      }
      showToast?.(`${nextCard.icon} Ronda ${prev.round}: ${nextCard.name}`);
      return next;
    });
  };

  const startNewInitiativeRound = () => {
    setInitiative((prev) => {
      const nextRound = prev.round + 1;
      const freshDeck = buildInitiativeDeck(getInitiativeActors(), {
        zargonWaveCount: prev.zargonWaveCount,
      });
      const [firstCard, ...rest] = freshDeck;
      const next = {
        ...prev,
        round: nextRound,
        currentCard: firstCard || null,
        deck: rest,
        acted: [],
      };
      syncInitiativeToServer(next);
      setRoundNum(nextRound);
      onAdvanceGlobalTurn?.(nextRound);
      showToast?.(
        firstCard
          ? `🔄 Ronda ${nextRound} · Inicia: ${firstCard.icon} ${firstCard.name}`
          : `🔄 Ronda ${nextRound} iniciada.`
      );
      return next;
    });
  };

  const moveUpcomingInitiativeCard = (idx, dir) => {
    setInitiative((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.deck.length) return prev;
      const nextDeck = [...prev.deck];
      [nextDeck[idx], nextDeck[target]] = [nextDeck[target], nextDeck[idx]];
      const next = { ...prev, deck: nextDeck };
      syncInitiativeToServer(next);
      return next;
    });
  };

  const resetInitiativeDeck = () => {
    setInitiative((prev) => {
      const freshDeck = buildInitiativeDeck(getInitiativeActors(), {
        zargonWaveCount: prev.zargonWaveCount,
        includeTwistCard: prev.includeTwistCard,
      });
      const next = {
        ...prev,
        round: 1,
        currentCard: null,
        deck: freshDeck,
        acted: [],
      };
      syncInitiativeToServer(next);
      setRoundNum(1);
      showToast?.('♻️ Iniciativa reiniciada a Ronda 1.');
      return next;
    });
  };

  const handleActivateZargonSkill = (skill) => {
    showToast?.(`😈 Poder de Zargon activado: ${skill.name}`);
    if (onDispatchHeroEvent) {
      onDispatchHeroEvent('ALL', {
        kind: 'trap',
        icon: skill.icon || '😈',
        title: `😈 Poder de Zargon: ${skill.name}`,
        badge: skill.actionType || 'Zargon Skill',
        narrative: skill.heroBroadcast || skill.effect,
      });
    }
  };

  const zargonReadyCount = draftedZargonSkills.filter((d) => !d.used).length;

  const toggleTurnPhase = () => {
    if (turnPhase === 'heroes') {
      setTurnPhase('dm');
      showToast?.(`💀 Ronda ${roundNum}: Turno del Director de Juego (Mueven y atacan los monstruos).`);
    } else {
      const nextR = roundNum + 1;
      setRoundNum(nextR);
      setTurnPhase('heroes');
      onAdvanceGlobalTurn?.(nextR);
    }
  };

  const hasHeroPayload = (obj) => {
    if (!obj) return false;
    return Boolean(
      (obj.goldDelta && obj.goldDelta !== 0) ||
        (obj.pcDelta && obj.pcDelta !== 0) ||
        (obj.pmDelta && obj.pmDelta !== 0) ||
        (obj.fameDelta && obj.fameDelta !== 0) ||
        (obj.repDelta && obj.repDelta !== 0) ||
        (Array.isArray(obj.items) && obj.items.length > 0) ||
        (Array.isArray(obj.materials) && obj.materials.length > 0) ||
        obj.statusAdded
    );
  };

  const buildRandomNpcQuestData = () => {
    const pool = [
      {
        icon: '📜',
        title: 'Misión NPC: El Relicario Perdido',
        sourceLabel: 'Misión Secundaria de NPC en Tablero',
        d20Check: { skill: 'Percepción / Investigación', pillar: 'MEN', cd: 13 },
        narrative: 'Un erudito herido escondido tras un pilar te pide recuperar su relicario sellado antes de que los esbirros lo destruyan. Prueba de Mente (CD 13) para hallar el compartimento oculto.',
        successOutcome: { goldDelta: 65, fameDelta: 1, narrative: '¡Recuperas el relicario intacto! El erudito te entrega 65 MO y +1 Fama.' },
        failOutcome: { pcDelta: -1, narrative: 'Al forzar el compartimento se dispara un sello arcano (−1 PC).' },
      },
      {
        icon: '📜',
        title: 'Misión NPC: Prisionero del Calabozo',
        sourceLabel: 'Misión Secundaria de NPC en Tablero',
        d20Check: { skill: 'Trampas y Cerraduras', pillar: 'AGI', cd: 13 },
        narrative: 'Un explorador imperial encadenado promete revelar un alijo de pociones si logras forzar sus grilletes sin hacer ruido (AGI CD 13).',
        successOutcome: { goldDelta: 40, items: [{ name: 'Pócima de Curación', type: 'Poción', rarity: 'comun', price: 200, effect: 'Acción gratuita: restaura 4 PC.' }], narrative: '¡Lo liberas en silencio! Recibes +40 MO y 1 Pócima de Curación.' },
        failOutcome: { pcDelta: 0, narrative: 'El candado se atasca y el ruido alerta a la mazmorra (sin recompensa).' },
      },
      {
        icon: '📜',
        title: 'Misión NPC: El Mercader Acorralado',
        sourceLabel: 'Misión Secundaria de NPC en Tablero',
        d20Check: { skill: 'Persuasión / Negociación', pillar: 'SUE', cd: 12 },
        narrative: 'Un comerciante enano quedó atrapado con su carreta rota. Si lo escoltas o negocias un trato (SUE CD 12), te recompensa con acero templado y oro.',
        successOutcome: { goldDelta: 50, materials: [{ id: 'acero_templado', qty: 1 }], narrative: '¡Trato cerrado! Recibes +50 MO y 1× Acero Templado.' },
        failOutcome: { goldDelta: 15, narrative: 'Solo te entrega 15 MO por el susto y sale corriendo.' },
      },
    ];
    return pool[Math.floor(Math.random() * pool.length)];
  };

  // Conjuntos de casillas oscuras (excluyendo salas ya desbloqueadas por Guarida), muros bloqueados, piezas ocupadas y puertas existentes
  const getBoardOccupancySets = () => {
    const unlockedSet = new Set(unlockedLairRooms);
    const darkSet = new Set(
      (currentMap.darkCells || []).filter((ck) => {
        const [x, y] = ck.split(',').map(Number);
        return !unlockedSet.has(getRoomAt(x, y));
      })
    );
    const blockedSet = new Set();
    const occupiedSet = new Set();
    const doorEdgeSet = new Set();

    (allMapItems || []).forEach((it) => {
      const info = PIECE_TYPES[it.type];
      const w = it.w || info?.defaultW || 1;
      const h = it.h || info?.defaultH || 1;
      if (it.type === 'door' || it.type === 'secret_door') {
        doorEdgeSet.add(`${it.x},${it.y},${it.edge || 'N'}`);
        return;
      }
      for (let dx = 0; dx < w; dx += 1) {
        for (let dy = 0; dy < h; dy += 1) {
          const key = `${it.x + dx},${it.y + dy}`;
          occupiedSet.add(key);
          if (it.type === 'blocked' || it.type === 'blocked_double') {
            blockedSet.add(key);
          }
        }
      }
    });

    dmPlacedTokens.forEach((tk) => {
      if (tk.kind === 'door' || tk.kind === 'secret_door') {
        doorEdgeSet.add(`${tk.x},${tk.y},${tk.edge || 'N'}`);
        return;
      }
      const w = tk.w || 1;
      const h = tk.h || 1;
      for (let dx = 0; dx < w; dx += 1) {
        for (let dy = 0; dy < h; dy += 1) {
          occupiedSet.add(`${tk.x + dx},${tk.y + dy}`);
        }
      }
    });

    return { darkSet, blockedSet, occupiedSet, doorEdgeSet };
  };

  // BFS real desde la sala de inicio: devuelve TODAS las casillas a las que los héroes pueden llegar sin paredes bloqueadas ni callejones sellados
  const computeReachableCells = () => {
    const { darkSet, blockedSet, doorEdgeSet } = getBoardOccupancySets();
    const startRoomObj = getRoomObj(currentMap.startRoom || 'R14');
    const startCells = startRoomObj
      ? getRoomCells(startRoomObj).filter((c) => !darkSet.has(`${c.x},${c.y}`) && !blockedSet.has(`${c.x},${c.y}`))
      : [];
    const visited = new Set();
    const queue = [];
    startCells.forEach((c) => {
      const k = `${c.x},${c.y}`;
      visited.add(k);
      queue.push(c);
    });

    const dirs = [
      { edge: 'N', dx: 0, dy: -1, opp: 'S' },
      { edge: 'S', dx: 0, dy: 1, opp: 'N' },
      { edge: 'E', dx: 1, dy: 0, opp: 'W' },
      { edge: 'W', dx: -1, dy: 0, opp: 'E' },
    ];

    let head = 0;
    while (head < queue.length) {
      const cur = queue[head++];
      const curRoom = getRoomAt(cur.x, cur.y);
      for (const d of dirs) {
        const nx = cur.x + d.dx;
        const ny = cur.y + d.dy;
        if (nx < 0 || nx >= BOARD_COLS || ny < 0 || ny >= BOARD_ROWS) continue;
        const nKey = `${nx},${ny}`;
        if (visited.has(nKey) || darkSet.has(nKey) || blockedSet.has(nKey)) continue;
        const nextRoom = getRoomAt(nx, ny);
        if (nextRoom !== curRoom) {
          // Cruzar muro requiere una puerta real en el borde compartido
          const hasDoorBetween =
            doorEdgeSet.has(`${cur.x},${cur.y},${d.edge}`) ||
            doorEdgeSet.has(`${nx},${ny},${d.opp}`);
          if (!hasDoorBetween) continue;
        }
        visited.add(nKey);
        queue.push({ x: nx, y: ny });
      }
    }
    return visited;
  };

  // Verifica si una sala ya tiene alguna puerta (nativa o del DM) conectada a cualquiera de sus muros
  const roomHasAnyDoor = (roomId, doorEdgeSet) => {
    const room = getRoomObj(roomId);
    if (!room) return false;
    const cells = getRoomCells(room);
    const dirs = [
      { edge: 'N', dx: 0, dy: -1, opp: 'S' },
      { edge: 'S', dx: 0, dy: 1, opp: 'N' },
      { edge: 'E', dx: 1, dy: 0, opp: 'W' },
      { edge: 'W', dx: -1, dy: 0, opp: 'E' },
    ];
    for (const c of cells) {
      for (const d of dirs) {
        if (doorEdgeSet.has(`${c.x},${c.y},${d.edge}`)) return true;
        const nx = c.x + d.dx;
        const ny = c.y + d.dy;
        if (nx >= 0 && nx < BOARD_COLS && ny >= 0 && ny < BOARD_ROWS) {
          if (doorEdgeSet.has(`${nx},${ny},${d.opp}`)) return true;
        }
      }
    }
    return false;
  };

  // Encuentra un borde de muro TÁCTICAMENTE VÁLIDO para colocar una puerta en una sala (NUNCA al borde exterior, NUNCA tapado por muebles ni muros bloqueados)
  const findValidDoorEdgeForRoom = (roomId, { allowDarkInterior = false, reachableSet = null } = {}) => {
    const room = getRoomObj(roomId);
    if (!room) return null;
    const { darkSet, blockedSet, occupiedSet, doorEdgeSet } = getBoardOccupancySets();
    const cells = getRoomCells(room);
    const dirs = [
      { edge: 'N', dx: 0, dy: -1, opp: 'S' },
      { edge: 'S', dx: 0, dy: 1, opp: 'N' },
      { edge: 'E', dx: 1, dy: 0, opp: 'W' },
      { edge: 'W', dx: -1, dy: 0, opp: 'E' },
    ];
    const candidates = [];

    for (const c of cells) {
      const cKey = `${c.x},${c.y}`;
      if (blockedSet.has(cKey)) continue;
      if (!allowDarkInterior && darkSet.has(cKey)) continue;
      for (const d of dirs) {
        const nx = c.x + d.dx;
        const ny = c.y + d.dy;
        // Prohibido salir fuera del tablero
        if (nx < 0 || nx >= BOARD_COLS || ny < 0 || ny >= BOARD_ROWS) continue;
        const nKey = `${nx},${ny}`;
        // El lado EXTERIOR de la puerta SIEMPRE debe ser transitable, iluminado y sin bloqueos ni muebles que tapen el paso
        if (darkSet.has(nKey) || blockedSet.has(nKey) || occupiedSet.has(nKey)) continue;
        if (reachableSet && reachableSet.size > 0 && !reachableSet.has(nKey)) continue;
        const neighborRoom = getRoomAt(nx, ny);
        if (neighborRoom === roomId) continue; // Es pared interior de la misma sala
        if (doorEdgeSet.has(`${c.x},${c.y},${d.edge}`) || doorEdgeSet.has(`${nx},${ny},${d.opp}`)) continue;

        let score = 0;
        if (neighborRoom === 'CORRIDOR') score += 120; // Prioridad 1: conecta directo a pasillo alcanzable
        else if (revealedRooms.has(neighborRoom)) score += 80; // Prioridad 2: conecta a sala ya revelada
        else score += 50; // Prioridad 3: conecta a otra sala activa alcanzable
        if (!occupiedSet.has(cKey)) score += 15;

        candidates.push({ x: c.x, y: c.y, edge: d.edge, neighborRoom, score });
      }
    }

    if (candidates.length === 0) return null;
    candidates.sort((a, b) => b.score - a.score);
    return candidates[0];
  };

  // Calcula el borde válido para una puerta colocada manualmente con clic (evita puertas flotando o hacia fuera del mapa)
  const computeBestDoorEdgeAtCell = (gx, gy) => {
    const { darkSet, blockedSet, doorEdgeSet } = getBoardOccupancySets();
    const myRoom = getRoomAt(gx, gy);
    const dirs = [
      { edge: 'N', dx: 0, dy: -1, opp: 'S' },
      { edge: 'S', dx: 0, dy: 1, opp: 'N' },
      { edge: 'E', dx: 1, dy: 0, opp: 'W' },
      { edge: 'W', dx: -1, dy: 0, opp: 'E' },
    ];
    const validHere = [];

    for (const d of dirs) {
      const nx = gx + d.dx;
      const ny = gy + d.dy;
      if (nx < 0 || nx >= BOARD_COLS || ny < 0 || ny >= BOARD_ROWS) continue;
      const nKey = `${nx},${ny}`;
      if (darkSet.has(nKey) || blockedSet.has(nKey)) continue;
      const nRoom = getRoomAt(nx, ny);
      if (nRoom === myRoom) continue;
      if (doorEdgeSet.has(`${gx},${gy},${d.edge}`) || doorEdgeSet.has(`${nx},${ny},${d.opp}`)) continue;
      validHere.push({ x: gx, y: gy, edge: d.edge, neighborRoom: nRoom, score: nRoom === 'CORRIDOR' ? 100 : 60 });
    }

    if (validHere.length > 0) {
      validHere.sort((a, b) => b.score - a.score);
      return validHere[0];
    }

    // Si hizo clic en medio de una sala, ajustamos automáticamente al muro válido más táctico de esa sala
    if (myRoom !== 'CORRIDOR') {
      const roomDoor = findValidDoorEdgeForRoom(myRoom);
      if (roomDoor) return roomDoor;
    }

    // Fallback seguro hacia el interior del tablero (nunca hacia el borde exterior)
    const safeEdge = gy === 0 ? 'S' : gy === BOARD_ROWS - 1 ? 'N' : gx === 0 ? 'E' : gx === BOARD_COLS - 1 ? 'W' : 'N';
    return { x: gx, y: gy, edge: safeEdge, neighborRoom: 'CORRIDOR' };
  };

  // Lista de salas candidatas para instalar una Guarida:
  // PRIORIDAD ESTRICTA: salas EN OSCURO (no usadas en la misión) o 100% VACÍAS SIN PUERTAS ni objetos, con acceso real alcanzable desde el mapa
  const getLairCandidateRooms = () => {
    const { darkSet, blockedSet, occupiedSet, doorEdgeSet } = getBoardOccupancySets();
    const reachableSet = computeReachableCells();

    const evaluateRooms = (requireNoDoors) =>
      HQ_ROOMS.filter((r) => {
        if (r.id === currentMap.startRoom) return false;
        const cells = getRoomCells(r);
        const nonBlockedCells = cells.filter((c) => !blockedSet.has(`${c.x},${c.y}`));
        if (nonBlockedCells.length < 4) return false;

        // NUNCA elegir una sala que ya tenga monstruos, muebles o tokens
        const hasNativeItems = (allMapItems || []).some(
          (it) => getRoomAt(it.x, it.y) === r.id && it.type !== 'door' && it.type !== 'secret_door'
        );
        const hasDmTokens = dmPlacedTokens.some((tk) => tk.roomId === r.id);
        if (hasNativeItems || hasDmTokens) return false;

        // Exigir que la sala NO tenga puertas previas
        const hasDoors = roomHasAnyDoor(r.id, doorEdgeSet);
        if (requireNoDoors && hasDoors) return false;

        // Exigir que exista al menos 1 muro de acceso tácticamente válido y alcanzable desde startRoom
        return Boolean(findValidDoorEdgeForRoom(r.id, { allowDarkInterior: true, reachableSet }));
      })
        .map((r) => {
          const cells = getRoomCells(r);
          const darkCount = cells.filter((c) => darkSet.has(`${c.x},${c.y}`)).length;
          const isDarkRoom = darkCount >= Math.ceil(cells.length * 0.5);
          const freeCount = cells.filter((c) => !blockedSet.has(`${c.x},${c.y}`) && !occupiedSet.has(`${c.x},${c.y}`)).length;
          const doorPreview = findValidDoorEdgeForRoom(r.id, { allowDarkInterior: true, reachableSet });
          return {
            id: r.id,
            name: r.name,
            isDarkRoom,
            isEmpty: true,
            hasDoors: roomHasAnyDoor(r.id, doorEdgeSet),
            freeCount,
            totalCount: cells.length,
            accessLabel:
              doorPreview?.neighborRoom === 'CORRIDOR'
                ? 'Acceso desde Pasillo'
                : `Acceso desde Sala ${doorPreview?.neighborRoom}`,
          };
        })
        .sort((a, b) => {
          // 1º Salas en oscuro sin puertas · 2º Salas vacías sin puertas · 3º Acceso desde pasillo · 4º Más espacio
          if (a.isDarkRoom !== b.isDarkRoom) return a.isDarkRoom ? -1 : 1;
          const aCor = a.accessLabel.includes('Pasillo') ? 1 : 0;
          const bCor = b.accessLabel.includes('Pasillo') ? 1 : 0;
          if (aCor !== bCor) return bCor - aCor;
          return b.freeCount - a.freeCount;
        });

    const strictNoDoors = evaluateRooms(true);
    if (strictNoDoors.length > 0) return strictNoDoors;
    // Solo si un mapa no tiene ni una sola sala vacía sin puertas, permitir salas 100% vacías sin monstruos ni muebles
    return evaluateRooms(false);
  };

  // Instala automáticamente una Guarida completa en la sala vacía/oscura elegida: desoscurece la sala + Puerta Secreta alcanzable + Mobiliario + Monstruos clicables + Objetivo de Recompensa
  const deployLairInRoom = (roomId, lairEvent) => {
    if (!roomId || !lairEvent?.lairSetup) return;
    const room = getRoomObj(roomId);
    if (!room) return;
    const reachableSet = computeReachableCells();
    const doorSpot = findValidDoorEdgeForRoom(roomId, { allowDarkInterior: true, reachableSet });
    if (!doorSpot) {
      showToast?.(`⚠️ La sala ${roomId} no tiene un muro transitable y alcanzable para puerta. Elige otra sala.`);
      return;
    }

    const { blockedSet, occupiedSet } = getBoardOccupancySets();
    const localUsed = new Set(occupiedSet);
    // Reservar la casilla justo dentro de la puerta para que los héroes puedan entrar sin bloqueo
    localUsed.add(`${doorSpot.x},${doorSpot.y}`);

    // Como habilitamos la sala oscura para la Guarida, todas sus casillas no bloqueadas están disponibles
    const roomCells = getRoomCells(room).filter((c) => !blockedSet.has(`${c.x},${c.y}`));
    const roomCellSet = new Set(roomCells.map((c) => `${c.x},${c.y}`));
    const lairGroupId = `lair-${Date.now()}`;
    const newTokens = [];

    const lairQuestData = {
      icon: lairEvent.icon || '🏆',
      title: `${lairEvent.title} (Sala ${roomId})`,
      sourceLabel: `🏰 Guarida Activa en Sala ${roomId}`,
      narrative: lairEvent.lairSetup.arrivalNarrative || lairEvent.narrative,
      goldDelta: lairEvent.goldDelta || 0,
      fameDelta: lairEvent.fameDelta || 0,
      items: lairEvent.items || [],
      materials: lairEvent.materials || [],
      isLairReward: true,
      lairGroupId,
      roomId,
    };

    // 1. Puerta Secreta (o puerta pedida) en muro tácticamente válido
    const doorUid = `${lairGroupId}-door`;
    newTokens.push({
      uid: doorUid,
      x: doorSpot.x,
      y: doorSpot.y,
      edge: doorSpot.edge,
      roomId,
      kind: lairEvent.lairSetup.doorType || 'secret_door',
      type: lairEvent.lairSetup.doorType || 'secret_door',
      icon: '🚪',
      label: lairEvent.lairSetup.doorLabel || `Puerta Secreta (${lairEvent.title})`,
      lairGroupId,
      questData: { ...lairQuestData, tokenUid: doorUid },
    });

    // Helper para reservar espacio de w × h dentro de la sala
    const claimRect = (w, h) => {
      for (const c of roomCells) {
        let fits = true;
        for (let dx = 0; dx < w; dx += 1) {
          for (let dy = 0; dy < h; dy += 1) {
            const k = `${c.x + dx},${c.y + dy}`;
            if (!roomCellSet.has(k) || localUsed.has(k)) {
              fits = false;
              break;
            }
          }
          if (!fits) break;
        }
        if (fits) {
          for (let dx = 0; dx < w; dx += 1) {
            for (let dy = 0; dy < h; dy += 1) {
              localUsed.add(`${c.x + dx},${c.y + dy}`);
            }
          }
          return { x: c.x, y: c.y, w, h };
        }
      }
      return null;
    };

    // 2. Mobiliario / Aditamentos temáticos de la guarida
    (lairEvent.lairSetup.furniture || []).forEach((f, idx) => {
      const pInfo = PIECE_TYPES[f.type];
      const defW = pInfo?.defaultW || 1;
      const defH = pInfo?.defaultH || 1;
      const spot = claimRect(defW, defH) || claimRect(defH, defW) || claimRect(1, 1);
      if (spot) {
        newTokens.push({
          uid: `${lairGroupId}-furn-${idx}`,
          x: spot.x,
          y: spot.y,
          w: spot.w,
          h: spot.h,
          roomId,
          kind: 'furniture',
          type: f.type,
          shortCode: pInfo?.code || 'OBJ',
          icon: '🪑',
          label: f.label || pInfo?.label || 'Mobiliario de Guarida',
          lairGroupId,
        });
      }
    });

    // 3. Monstruos de la guarida (100% interactivos con ficha completa)
    let firstMonsterUid = null;
    (lairEvent.lairSetup.monsters || []).forEach((mSpec, idx) => {
      const spot = claimRect(1, 1);
      if (spot) {
        const mUid = `${lairGroupId}-mon-${idx}`;
        if (!firstMonsterUid) firstMonsterUid = mUid;
        newTokens.push({
          uid: mUid,
          x: spot.x,
          y: spot.y,
          roomId,
          kind: 'monster',
          type: mSpec.type || 'orc',
          monsterId: mSpec.monsterId || PIECE_TYPES[mSpec.type]?.monsterId || 'orco',
          isBoss: Boolean(mSpec.isBoss),
          icon: mSpec.isBoss ? '👑' : '👹',
          label: mSpec.label || 'Guardián de Guarida',
          lairGroupId,
        });
      }
    });

    // 4. Marcador de Recompensa / Resolución de Guarida dentro de la sala
    const rewardSpot = claimRect(1, 1) || { x: doorSpot.x, y: doorSpot.y };
    const rewardUid = `${lairGroupId}-reward`;
    newTokens.push({
      uid: rewardUid,
      x: rewardSpot.x,
      y: rewardSpot.y,
      roomId,
      kind: 'npc_quest',
      type: 'npc',
      icon: '🏆',
      label: `Recompensa: ${lairEvent.title}`,
      lairGroupId,
      questData: { ...lairQuestData, tokenUid: rewardUid },
    });

    setUnlockedLairRooms((prev) => (prev.includes(roomId) ? prev : [...prev, roomId]));
    setDmPlacedTokens((prev) => [...prev, ...newTokens]);
    setSelectedRoomId(roomId);
    if (firstMonsterUid) {
      setSelectedMonsterKey(`dm:${firstMonsterUid}`);
    }
    setV7EventModal(null);
    showToast?.(
      `🏰 ¡Guarida instalada en Sala ${roomId}! Puerta Secreta (${doorSpot.edge}), mobiliario, monstruos con ficha completa y cofre de recompensa listos.`
    );
  };

  // Encuentra una casilla interior LIBRE dentro de una sala REAL activa del mapa actual (nunca en muros ni zonas oscuras)
  const findValidRoomSpot = (excludeRooms = []) => {
    const darkSet = new Set(currentMap.darkCells || []);
    const occupied = new Set();
    (allMapItems || []).forEach((it) => {
      const info = PIECE_TYPES[it.type];
      const w = it.w || info?.defaultW || 1;
      const h = it.h || info?.defaultH || 1;
      for (let dx = 0; dx < w; dx += 1) {
        for (let dy = 0; dy < h; dy += 1) {
          occupied.add(`${it.x + dx},${it.y + dy}`);
        }
      }
    });
    dmPlacedTokens.forEach((tk) => occupied.add(`${tk.x},${tk.y}`));

    const validRooms = HQ_ROOMS.filter((r) => {
      if (r.id === currentMap.startRoom || excludeRooms.includes(r.id)) return false;
      // Comprobar que la sala no esté totalmente oscurecida
      const cx = Math.floor((r.x1 + r.x2) / 2);
      const cy = Math.floor((r.y1 + r.y2) / 2);
      return !darkSet.has(`${cx},${cy}`);
    });

    const shuffledRooms = [...validRooms].sort(() => Math.random() - 0.5);
    for (const r of shuffledRooms) {
      const freeCells = [];
      for (let x = r.x1; x <= r.x2; x += 1) {
        for (let y = r.y1; y <= r.y2; y += 1) {
          const key = `${x},${y}`;
          if (!darkSet.has(key) && !occupied.has(key)) {
            freeCells.push({ x, y, roomId: r.id });
          }
        }
      }
      if (freeCells.length > 0) {
        return freeCells[Math.floor(Math.random() * freeCells.length)];
      }
    }
    return { x: 12, y: 9, roomId: 'R10' };
  };

  const placeObjectiveInRealRoom = (objData) => {
    if (!objData) return null;
    const spot = findValidRoomSpot();
    const uid = `obj-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const enrichedQuest = {
      ...objData,
      sourceLabel: `📍 Objetivo en Sala ${spot.roomId}`,
      title: `${objData.title} (Sala ${spot.roomId})`,
      tokenUid: uid,
    };
    setDmPlacedTokens((prev) => [
      ...prev,
      {
        uid,
        x: spot.x,
        y: spot.y,
        roomId: spot.roomId,
        kind: 'npc_quest',
        type: 'npc',
        icon: objData.icon || '📍',
        label: enrichedQuest.title,
        questData: enrichedQuest,
      },
    ]);
    return spot.roomId;
  };

  const randomizeScenarioVariability = (silent = false) => {
    const npcQ = buildRandomNpcQuestData();
    const spotNpc = findValidRoomSpot();
    const uidNpc = `var-npc-${Date.now()}`;
    const npcWithRoom = {
      ...npcQ,
      sourceLabel: `📜 Misión NPC en Sala ${spotNpc.roomId}`,
      tokenUid: uidNpc,
    };
    setDmPlacedTokens((prev) => [
      ...prev.filter((t) => !t.isScenarioVar),
      {
        uid: uidNpc,
        x: spotNpc.x,
        y: spotNpc.y,
        roomId: spotNpc.roomId,
        kind: 'npc_quest',
        type: 'npc',
        icon: '📜',
        label: `${npcQ.title} (Sala ${spotNpc.roomId})`,
        questData: npcWithRoom,
        isScenarioVar: true,
      },
    ]);
    if (!silent) {
      showToast?.(`🎲 Escenario variado: Misión NPC (📜) colocada en Sala ${spotNpc.roomId}.`);
    }
  };

  // Auto-inyectar variación ordenada en una sala real al cargar cualquier misión oficial
  useEffect(() => {
    setV7LairUsed(false);
    setUnlockedLairRooms([]);
    setRoundNum(1);
    setTurnPhase('heroes');
    setPendingNextBonus(null);
    randomizeScenarioVariability(true);
  }, [selectedMapId]);

  const openV7RandomFrom = (categoryOrPool, sourceLabel, kind = 'event') => {
    let category = categoryOrPool;
    if (Array.isArray(categoryOrPool)) {
      if (categoryOrPool === ABISMO_EVENTS_AND_LAIRS_V7) category = 'event_lair';
      else if (categoryOrPool === ABISMO_HALLWAY_EVENTS_V7) category = 'hallway';
      else if (categoryOrPool === ABISMO_BIOME_EVENTS_V7) category = 'biome';
      else if (categoryOrPool === ABISMO_CLUE_EVENTS_V7) category = 'clue';
      else category = 'twist';
    }
    const picked = drawUniqueProceduralCard(category, usedProceduralIdsRef.current, v7LairUsed);
    if (!picked) return;
    if (picked.type === 'Guarida') setV7LairUsed(true);
    setV7HeroTarget(picked.defaultAllHeroes ? 'ALL' : heroes[0]?.id || 'ALL');
    setV7EventModal({
      ...picked,
      category,
      sourceLabel,
      modalKind: picked.type === 'Guarida' ? 'lair' : kind,
    });
  };

  const fulfillPendingNextBonus = (heroIdForBonus) => {
    if (!pendingNextBonus) return;
    const targetId = heroIdForBonus || heroes[0]?.id || 'ALL';
    if (onDispatchHeroEvent) {
      onDispatchHeroEvent(targetId, {
        kind: 'treasure',
        icon: '✨',
        title: `¡Bono Cumplido!: ${pendingNextBonus.label}`,
        badge: 'Pista / Evento anterior cumplido',
        narrative: `Tal como indicaba la pista anterior, al revisar encuentras: ${pendingNextBonus.label}.`,
        goldDelta: pendingNextBonus.goldBonus || 0,
        materials:
          pendingNextBonus.materialId && pendingNextBonus.materialQty
            ? [{ id: pendingNextBonus.materialId, qty: pendingNextBonus.materialQty }]
            : [],
      });
    }
    setPendingNextBonus(null);
  };

  const drawV7Treasure = () => {
    const picked = drawUniqueProceduralCard('treasure', usedProceduralIdsRef.current, v7LairUsed);
    if (!picked) return;
    if (pendingNextBonus) {
      fulfillPendingNextBonus(heroes[0]?.id || 'ALL');
    }
    if (picked.kind === 'event') {
      openV7RandomFrom('event_lair', '💎 Mazo de Tesoros · ¡Suceso / Guarida!', 'event');
      return;
    }
    setV7HeroTarget(heroes[0]?.id || 'ALL');
    setV7EventModal({
      ...picked,
      category: 'treasure',
      sourceLabel: '💎 Mazo de Tesoros',
      modalKind: picked.kind === 'negative' ? 'trap' : 'treasure',
    });
  };

  const dispatchV7Outcome = (outcomeObj, isFail = false) => {
    if (!v7EventModal) return;
    const base = outcomeObj || v7EventModal;
    // 1. Si el resultado activa un bono para el próximo mueble/cofre, guardarlo de verdad
    if (base.nextBonus) {
      setPendingNextBonus(base.nextBonus);
      showToast?.(`✨ Bono activado: ${base.nextBonus.label}`);
    }
    // 2. Si el resultado marca un objetivo real en otra sala del mapa, colocarlo automáticamente en una sala válida
    if (base.spawnMapObjective) {
      const roomPlaced = placeObjectiveInRealRoom(base.spawnMapObjective);
      showToast?.(`📍 Objetivo marcado en el tablero: Sala ${roomPlaced} (haz clic al llegar).`);
    }
    // 3. Si el evento era un marcador del tablero ya completado, retirarlo (o desactivar cobro duplicado en Guaridas/Puertas)
    if (v7EventModal.isLairReward && v7EventModal.lairGroupId) {
      setDmPlacedTokens((prev) =>
        prev
          .filter((t) => !(t.lairGroupId === v7EventModal.lairGroupId && t.kind === 'npc_quest'))
          .map((t) =>
            t.lairGroupId === v7EventModal.lairGroupId && (t.kind === 'secret_door' || t.kind === 'door')
              ? { ...t, questData: undefined, label: `${t.label} (Completada)` }
              : t
          )
      );
    } else if (v7EventModal.tokenUid) {
      setDmPlacedTokens((prev) =>
        prev
          .map((t) =>
            t.uid === v7EventModal.tokenUid && (t.kind === 'secret_door' || t.kind === 'door')
              ? { ...t, questData: undefined, label: `${t.label} (Resuelta)` }
              : t
          )
          .filter((t) => !(t.uid === v7EventModal.tokenUid && t.kind !== 'secret_door' && t.kind !== 'door'))
      );
    }
    // 4. Enviar al celular SOLO si hay cambios reales (oro, objetos, PC/PM, fama, materiales o estado)
    if (onDispatchHeroEvent && hasHeroPayload(base)) {
      onDispatchHeroEvent(v7EventModal.defaultAllHeroes ? 'ALL' : v7HeroTarget || 'ALL', {
        kind: isFail ? 'trap' : v7EventModal.modalKind || 'event',
        icon: v7EventModal.icon || '✨',
        title: v7EventModal.title,
        badge: v7EventModal.badge || v7EventModal.sourceLabel || 'Mazmorra',
        narrative: cleanNarrativeText(base.narrative || v7EventModal.narrative || ''),
        goldDelta: base.goldDelta || 0,
        pcDelta: base.pcDelta || 0,
        pmDelta: base.pmDelta || 0,
        fameDelta: base.fameDelta || 0,
        repDelta: base.repDelta || 0,
        items: base.items || [],
        materials: base.materials || [],
        statusAdded: base.statusAdded || null,
      });
    }

    // 5. Si el resultado (o el fallo / invocación directa) invoca un monstruo, puerta o NPC en el tablero,
    // activar AUTOMÁTICAMENTE el modo colocación después de aplicar penalizaciones/recompensas!
    const hasInteractiveFlow =
      Boolean(v7EventModal.d20Check && v7EventModal.successOutcome) ||
      Boolean(v7EventModal.combatCheck && v7EventModal.successOutcome) ||
      Boolean(v7EventModal.puzzle) ||
      Boolean(v7EventModal.choices?.length);
    const spawnToPlace =
      base.boardSpawn ||
      (isFail && v7EventModal.boardSpawn ? v7EventModal.boardSpawn : null) ||
      (!hasInteractiveFlow && !v7EventModal.lairSetup && v7EventModal.boardSpawn ? v7EventModal.boardSpawn : null);

    if (spawnToPlace) {
      const attachedQuestData =
        spawnToPlace.kind === 'monster'
          ? undefined
          : {
              icon: v7EventModal.icon || '📍',
              title: v7EventModal.title,
              sourceLabel: `📍 Encuentro en Tablero · ${spawnToPlace.label}`,
              narrative: cleanNarrativeText(
                v7EventModal.arrivalNarrative || base.narrative || v7EventModal.narrative
              ),
              goldDelta: base.goldDelta,
              fameDelta: base.fameDelta,
              items: base.items,
            };
      setPendingBoardPlacement({ ...spawnToPlace, questData: attachedQuestData });
      showToast?.(`📍 Haz clic en el tablero para colocar: ${spawnToPlace.label}`);
    } else if (!hasHeroPayload(base) && !base.nextBonus && !base.spawnMapObjective && base.narrative) {
      showToast?.(`${v7EventModal.icon || '✨'} ${cleanNarrativeText(base.narrative)}`);
    }

    setV7EventModal(null);
  };

  const executeD20Check = () => {
    const hero = heroes.find((h) => h.id === (d20HeroId || heroes[0]?.id)) || null;
    const skill = D20_SKILLS_EXTENDED.find((s) => s.id === d20SkillId) || D20_SKILLS_EXTENDED[0];
    const pillars = hero ? getHeroPillars(hero) : { FUE: 1, AGI: 1, MEN: 1, SUE: 1 };
    const mod = Number(pillars[skill.pillar] || 0);
    const r1 = Math.floor(Math.random() * 20) + 1;
    const r2 = Math.floor(Math.random() * 20) + 1;
    const die = d20Mode === 'adv' ? Math.max(r1, r2) : d20Mode === 'dis' ? Math.min(r1, r2) : r1;
    const total = die + mod;
    const isCrit = die === 20;
    const isFumble = die === 1;
    const passed = isCrit || (!isFumble && total >= d20Cd);
    setD20Result({
      heroName: hero?.name || 'Aventurero',
      skill,
      r1,
      r2,
      die,
      mod,
      total,
      cd: d20Cd,
      isCrit,
      isFumble,
      passed,
    });
  };
  const [rightTab, setRightTab] = useState('setup'); // 'setup' | 'actions' | 'notes'
  const [dynamicItems, setDynamicItems] = useState([]);
  const [disarmedTraps, setDisarmedTraps] = useState(() => new Set());
  const [revealedRooms, setRevealedRooms] = useState(() => new Set([currentMap.startRoom || 'R14']));
  const [showFogOverlay, setShowFogOverlay] = useState(true);
  const [quickHP, setQuickHP] = useState({});

  // Resultados en vivo de Examinar Mueble / Buscar Tesoro / Evento de Misión + envío directo al Héroe
  const [roomDiscovery, setRoomDiscovery] = useState(null);
  const [targetHeroId, setTargetHeroId] = useState(heroes[0]?.id || '');
  const [quickSendOpen, setQuickSendOpen] = useState(false);
  const [quickCat, setQuickCat] = useState('Todos');
  const [quickLootId, setQuickLootId] = useState(DIGITAL_LOOT_CATALOG[0]?.id || '');
  const [puzzleOpen, setPuzzleOpen] = useState(false);
  const [selectedPuzzleId, setSelectedPuzzleId] = useState('random');
  const [puzzleSentToast, setPuzzleSentToast] = useState(null);

  const [showIntro, setShowIntro] = useState(true);
  // Oleada actual si la misión es de Defensa por Oleadas
  const [currentWave, setCurrentWave] = useState(1);
  // Modo Pantalla Completa (Mesa de Juego DM) + Modal Grande de Descubrimientos/Eventos
  const [isFullscreenMode, setIsFullscreenMode] = useState(false);

  const toggleFullscreenMode = () => {
    setIsFullscreenMode((prev) => {
      const next = !prev;
      if (next) {
        setShowIntro(false);
        try {
          if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen().catch(() => {});
          }
        } catch {
          // ignore
        }
      } else {
        try {
          if (document.fullscreenElement && document.exitFullscreen) {
            document.exitFullscreen().catch(() => {});
          }
        } catch {
          // ignore
        }
      }
      return next;
    });
  };

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreenMode(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (roomDiscovery) {
          setRoomDiscovery(null);
        } else if (isFullscreenMode && !document.fullscreenElement) {
          setIsFullscreenMode(false);
        }
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [roomDiscovery, isFullscreenMode]);

  const effectiveHeroId = targetHeroId || heroes[0]?.id || '';

  // Historial sin repetición (Shuffle Bag) para que eventos, muebles y tesoros nunca se repitan seguido
  const seenHistoryRef = useRef({
    room: new Set(),
    corridor: new Set(),
    furniture: new Set(),
    treasure: new Set(),
    npc: new Set(),
    puzzle: new Set(),
  });

  const pickWithoutRepeat = (bucket, items, getKey) => {
    if (!items || items.length === 0) return null;
    const seen = seenHistoryRef.current[bucket];
    let available = items.filter((it) => !seen.has(getKey(it)));
    if (available.length === 0) {
      // Al agotar toda la baraja, reinicia evitando repetir el último salido
      const lastKey = Array.from(seen).pop();
      seen.clear();
      available = items.filter((it) => getKey(it) !== lastKey);
      if (available.length === 0) available = items;
    }
    const chosen = available[Math.floor(Math.random() * available.length)];
    seen.add(getKey(chosen));
    return chosen;
  };

  const triggerContextualRoomEvent = (mode = 'auto') => {
    const missionPool = resolveMissionEventPool(currentMap);
    const isCorridor = mode === 'corridor' || (mode === 'auto' && selectedRoomId === 'CORRIDOR');
    const bucket = isCorridor ? 'corridor' : 'room';

    // Prioriza los eventos exclusivos de ESTA misión (70%) y mezcla con eventos dinámicos/genéricos sin repetir
    const missionList = missionPool ? (isCorridor ? missionPool.corridor : missionPool.room) || [] : [];
    const roll = Math.random();
    let chosen;
    if (missionList.length > 0 && roll < 0.6) {
      chosen = pickWithoutRepeat(bucket, missionList, (ev) => `${currentMap.id}:${ev.title}`);
    } else if (roll < 0.85) {
      chosen = generateDynamicMissionEvent(currentMap, isCorridor, partyLevel);
    } else {
      const genericList = isCorridor ? GENERIC_DUNGEON_EVENTS.corridor : GENERIC_DUNGEON_EVENTS.room;
      chosen = pickWithoutRepeat(bucket, genericList, (ev) => ev.title);
    }
    if (!chosen) return;
    setRoomDiscovery({
      source: isCorridor ? `Pasillo · ${currentMap.title.split(':')[0]}` : `Evento · ${selectedRoomId}`,
      title: chosen.title,
      badge: chosen.badge || 'Evento de Misión',
      text: chosen.text,
      rewardLoot: chosen.rewardLoot || null,
      rewardGold: chosen.rewardGold || 0,
    });
  };

  const triggerEpicSceneTwist = () => {
    const twist = generateEpicSceneTwist(currentMap, selectedRoomId, roomMonstersScaled, partyLevel);
    if (!twist) return;
    setRoomDiscovery({
      source: `Giro Épico · ${selectedRoomId}`,
      title: twist.title,
      badge: twist.badge || 'Momento Épico',
      text: twist.text,
      rewardLoot: twist.rewardLoot || null,
      rewardGold: twist.rewardGold || 0,
    });
  };

  const examineFurnitureHere = (furnitureKey) => {
    if (pendingNextBonus) {
      fulfillPendingNextBonus(effectiveHeroId || heroes[0]?.id || 'ALL');
    }

    // 1. Prioridad a encuentros ricos de mobiliario (acertijos, dilemas, retos DC e invocaciones reales de monstruos) sin repetir
    const fLow = String(furnitureKey || '').toLowerCase();
    const specialPool = ABISMO_FURNITURE_ENCOUNTERS_V76.filter((ev) => {
      if (usedProceduralIdsRef.current.has(ev.id)) return false;
      return (ev.furniture || []).some((fn) => {
        const low = fn.toLowerCase();
        return low === 'genérico' || fLow.includes(low) || low.includes(fLow);
      });
    });

    if (specialPool.length > 0 && Math.random() < 0.72) {
      const picked = specialPool[Math.floor(Math.random() * specialPool.length)];
      usedProceduralIdsRef.current.add(picked.id);
      setV7HeroTarget(effectiveHeroId || heroes[0]?.id || 'ALL');
      setV7EventModal({
        ...picked,
        sourceLabel: `🪑 Registro de Mobiliario · ${furnitureKey}`,
        modalKind: picked.boardSpawn ? 'trap' : 'treasure',
      });
      return;
    }

    const pool = FURNITURE_DECK.filter(
      (c) => c.furniture === furnitureKey || c.furniture === 'Genérico'
    );
    const useProcedural = Math.random() < 0.55;
    const card = useProcedural
      ? generateProceduralFurniture(furnitureKey, partyLevel)
      : pickWithoutRepeat('furniture', pool, (c) => c.id || c.title);

    // Si la carta ya trae un objeto o moneda exacta (ej. Venda de Campaña, Daga, Capa), úsalo directo!
    let rewardLoot = card.rewardLoot || null;
    let rewardGold = card.rewardGold || 0;
    const kindStr = `${card.type || ''}`.toLowerCase();
    const txtLow = `${card.title || ''} ${card.text || ''}`.toLowerCase();

    if (!rewardLoot && txtLow.includes('venda')) {
      rewardLoot = {
        name: 'Venda de Campaña (+1 PC)',
        type: 'Poción',
        rarity: 'comun',
        dice: '+1 PC',
        upgrade: 'Acción gratuita: aplica la venda para recuperar 1 PC en cualquier momento.',
        special: 'Consumible: restaura 1 PC.',
        restriction: 'Todas las clases',
      };
    } else if (!rewardLoot && txtLow.includes('daga')) {
      rewardLoot = {
        name: 'Daga Arrojadiza (1 DC)',
        type: 'Arma',
        rarity: 'comun',
        dice: '1 DC',
        upgrade: 'Arrojadiza hasta 4 casillas o cuerpo a cuerpo.',
        special: 'Ligera y arrojadiza.',
        restriction: 'Todas las clases',
      };
    } else if (!rewardLoot && txtLow.includes('capa')) {
      rewardLoot = {
        name: 'Capa de Viaje (+1 Sigilo)',
        type: 'Armadura',
        rarity: 'comun',
        dice: '+1 Sigilo',
        upgrade: 'Otorga +1 a pruebas de Sigilo y protección ligera.',
        special: '+1 Sigilo.',
        restriction: 'Todas las clases',
      };
    } else if (!rewardLoot && txtLow.includes('llaves del carcelero')) {
      rewardLoot = {
        name: 'Llaves del Carcelero',
        type: 'Herramienta',
        rarity: 'poco_comun',
        dice: 'Ventaja Trampas',
        upgrade: 'Ventaja en las próximas 2 pruebas de Desarmar Trampas o abrir cerraduras.',
        special: '2 usos.',
        restriction: 'Todas las clases',
      };
    } else if (!rewardLoot && (kindStr.includes('tesoro') || kindStr.includes('alquimia'))) {
      if (Math.random() < 0.65) {
        rewardLoot = generateProceduralLoot('auto', partyLevel);
      } else {
        rewardGold = 15 + partyLevel * 5;
      }
    }

    // Conexión coherente por tipo de mueble: garantiza materiales y pergaminos reales entregables al héroe
    let materialId = null;
    let materialQty = 0;
    const fKeyLow = `${furnitureKey || ''}`.toLowerCase();
    if (fKeyLow.includes('alquim') || fKeyLow.includes('alchemy')) {
      const alqPool = ['hierba_lunar', 'glandula_veneno', 'polvo_runico', 'aceite_alquitran'];
      materialId = alqPool[Math.floor(Math.random() * alqPool.length)];
      materialQty = Math.random() < 0.35 ? 2 : 1;
    } else if (fKeyLow.includes('librer') || fKeyLow.includes('book') || fKeyLow.includes('brujo') || fKeyLow.includes('sorcerer')) {
      materialId = 'polvo_runico';
      materialQty = 1;
      if (!rewardLoot && Math.random() < 0.45) {
        rewardLoot = rollRandomSpellScroll();
      }
    } else if (fKeyLow.includes('armer') || fKeyLow.includes('weapon')) {
      materialId = 'chatarra_acero';
      materialQty = 1;
    } else if (fKeyLow.includes('mesa') || fKeyLow.includes('chimenea') || fKeyLow.includes('armario')) {
      materialId = 'racion_mazmorra';
      materialQty = 1;
    }

    setRoomDiscovery({
      source: `Mueble: ${furnitureKey}`,
      title: rewardLoot?.type === 'Pergamino' ? `📜 ${rewardLoot.name}` : card.title,
      badge: card.type || 'Mobiliario',
      text: rewardLoot?.type === 'Pergamino' ? `${card.text} — Hallas: ${rewardLoot.name} (${rewardLoot.special})` : card.text,
      rewardLoot,
      rewardGold,
      materialId,
      materialQty,
    });
  };

  const searchRoomTreasure = () => {
    const activeSearcher = heroes.find((h) => h.id === effectiveHeroId) || heroes[0] || null;
    const res = rollTreasureProbability({ partyLevel, hero: activeSearcher });
    setRoomDiscovery({
      source: activeSearcher ? `Tesoro (${activeSearcher.name})` : 'Búsqueda de Tesoro',
      title: res.title,
      badge: res.badge,
      text: res.text,
      rewardLoot: res.rewardLoot,
      rewardGold: res.rewardGold,
      materialId: res.materialId,
      materialQty: res.materialQty,
      heroBonusNotes: res.heroBonusNotes,
    });
  };

  const switchQuestMap = (mapId) => {
    const found = allAvailableMaps.find((m) => m.id === mapId);
    if (!found) return;
    setSelectedMapId(mapId);
    setSelectedRoomId(found.startRoom || 'R14');
    setSelectedMonsterKey(null);
    setSelectedTrapKey(null);
    setDynamicItems([]);
    setDisarmedTraps(new Set());
    setRoomDiscovery(null);
    setRevealedRooms(new Set([found.startRoom || 'R14']));
    setQuickHP({});
  };

  // Mapas oficiales SIEMPRE conservan 100% de sus miniaturas en sus casillas exactas del Libro de Misiones.
  // Solo los mapas procedurales filtran escoltas en partidas de 1–2 jugadores.
  const allMapItems = useMemo(() => {
    const baseItems = currentMap.items || [];
    const isProcedural = Boolean(currentMap._questRef || currentMap.isProcedural);
    if (!isProcedural || partySize >= 3) {
      return [...baseItems, ...dynamicItems];
    }

    const monsterCountByRoom = {};
    const filtered = baseItems.filter((it) => {
      const info = PIECE_TYPES[it.type];
      if (!info?.monsterId) return true; // Nunca quitar puertas, cofres, muebles, trampas ni NPCs
      const rId = getRoomAt(it.x, it.y);
      const isBoss =
        Boolean(it.isBoss) ||
        Boolean(info.isBoss) ||
        `${it.note || it.label || ''}`.toUpperCase().includes('JEFE');

      if (isBoss) return true; // El Jefe siempre permanece

      const cur = monsterCountByRoom[rId] || 0;
      if (partySize === 1) {
        // En Modo 1 Jugador: en la sala del Jefe (R11) no hay escoltas; en el resto máx. 1 monstruo
        if (rId === 'R11') return false;
        if (cur >= 1) return false;
      } else if (partySize === 2) {
        // En Modo 2 Jugadores: máx. 1 escolta en R11, máx. 2 monstruos en salas normales
        if (rId === 'R11' && cur >= 1) return false;
        if (cur >= 2) return false;
      }
      monsterCountByRoom[rId] = cur + 1;
      return true;
    });

    return [...filtered, ...dynamicItems];
  }, [currentMap, dynamicItems, partySize]);

  const getMonsterKey = (it) => `${currentMap.id}-${it.x}-${it.y}-${it.type}${it.dynId ? `-${it.dynId}` : ''}`;
  const getTrapKey = (it) => `trap-${currentMap.id}-${it.x}-${it.y}-${it.type}${it.dynId ? `-${it.dynId}` : ''}`;

  const setMonsterHPDirect = (key, hpVal) => {
    setQuickHP((prev) => ({ ...prev, [key]: Math.max(0, hpVal) }));
  };

  const toggleDisarmTrap = (tKey) => {
    setDisarmedTraps((prev) => {
      const next = new Set(prev);
      if (next.has(tKey)) next.delete(tKey);
      else next.add(tKey);
      return next;
    });
  };

  // Encuentra una casilla inteligente dentro de la sala actual (o pasillo) según el tipo de pieza
  // - monster (Errante): junto a una puerta o acceso libre, separado de otros enemigos
  // - trap: en casilla estratégica frente a puerta, cofre o centro de paso
  // - npc: en casilla libre apartada de enemigos y puertas
  const findFreeCellInRoom = (roomId, kind = 'monster') => {
    const occupied = new Set();
    const roomDoors = [];
    const roomChests = [];
    const roomAllies = [];

    allMapItems.forEach((it) => {
      if (it.type === 'door' || it.type === 'secret_door') {
        const ox = it.edge === 'W' ? it.x - 1 : it.edge === 'E' ? it.x + 1 : it.x;
        const oy = it.edge === 'N' ? it.y - 1 : it.edge === 'S' ? it.y + 1 : it.y;
        if (getRoomAt(it.x, it.y) === roomId) roomDoors.push({ x: it.x, y: it.y });
        if (getRoomAt(ox, oy) === roomId) roomDoors.push({ x: ox, y: oy });
        return;
      }
      const info = PIECE_TYPES[it.type];
      const w = it.w || info?.defaultW || 1;
      const h = it.h || info?.defaultH || 1;
      for (let yy = it.y; yy < it.y + h; yy++) {
        for (let xx = it.x; xx < it.x + w; xx++) {
          occupied.add(`${xx},${yy}`);
        }
      }
      if (getRoomAt(it.x, it.y) === roomId) {
        if (it.type === 'chest') roomChests.push({ x: it.x, y: it.y });
        if (info?.monsterId) roomAllies.push({ x: it.x, y: it.y });
      }
    });

    const rObj = getRoomObj(roomId);
    if (rObj) {
      const cells = getRoomCells(rObj).filter((c) => !occupied.has(`${c.x},${c.y}`));
      if (cells.length === 0) return { x: rObj.x1, y: rObj.y1 };

      const cx = (rObj.x1 + rObj.x2) / 2;
      const cy = (rObj.y1 + rObj.y2) / 2;

      let best = cells[0];
      let bestScore = -999;
      for (const c of cells) {
        const doorDist =
          roomDoors.length > 0
            ? Math.min(...roomDoors.map((d) => Math.hypot(c.x - d.x, c.y - d.y)))
            : 2;
        const allyDist =
          roomAllies.length > 0
            ? Math.min(...roomAllies.map((a) => Math.hypot(c.x - a.x, c.y - a.y)))
            : 2.5;
        const chestDist =
          roomChests.length > 0
            ? Math.min(...roomChests.map((ch) => Math.hypot(c.x - ch.x, c.y - ch.y)))
            : 4;
        const centerDist = Math.hypot(c.x - cx, c.y - cy);

        let score = 0;
        if (kind === 'monster') {
          // Monstruo Errante: entra cerca de una puerta (distancia 1-2) y separado de aliados
          score = (3 - Math.abs(doorDist - 1.2)) * 2.2 + Math.min(allyDist, 3) * 1.6 - centerDist * 0.2;
        } else if (kind === 'trap') {
          // Trampa: protege un cofre (distancia 1), una puerta (distancia 1) o el centro de paso
          const nearChest = chestDist <= 1.5 ? 4 : 0;
          const nearDoor = doorDist <= 1.5 ? 3 : 0;
          score = nearChest + nearDoor - centerDist * 0.5;
        } else {
          // NPC: protegido lejos de puertas y monstruos
          score = doorDist * 1.3 + Math.min(allyDist, 3) * 1.2;
        }
        if (score > bestScore) {
          bestScore = score;
          best = c;
        }
      }
      return best;
    }

    // Pasillo: buscar una casilla libre adyacente a una puerta activa del corredor
    const corridorDoors = allMapItems.filter((it) => it.type === 'door' || it.type === 'secret_door');
    for (const d of corridorDoors) {
      const ox = d.edge === 'W' ? d.x - 1 : d.edge === 'E' ? d.x + 1 : d.x;
      const oy = d.edge === 'N' ? d.y - 1 : d.edge === 'S' ? d.y + 1 : d.y;
      if (getRoomAt(ox, oy) === 'CORRIDOR' && !occupied.has(`${ox},${oy}`)) {
        return { x: ox, y: oy };
      }
    }
    for (let y = 6; y <= 14; y++) {
      for (let x = 8; x <= 18; x++) {
        if (getRoomAt(x, y) === 'CORRIDOR' && !occupied.has(`${x},${y}`)) {
          return { x, y };
        }
      }
    }
    return { x: 9, y: 9 };
  };

  const spawnDynamicPiece = (pieceType, customNote, customTrapDesc = '') => {
    const kind =
      PIECE_TYPES[pieceType]?.monsterId
        ? 'monster'
        : pieceType === 'npc'
        ? 'npc'
        : 'trap';
    const pos = findFreeCellInRoom(selectedRoomId, kind);
    const dynId = Date.now().toString(36);
    const newItem = {
      x: pos.x,
      y: pos.y,
      type: pieceType,
      note: customNote || PIECE_TYPES[pieceType]?.label || 'Invocado',
      customTrapDesc,
      dynId,
    };
    setDynamicItems((prev) => [...prev, newItem]);
    if (PIECE_TYPES[pieceType]?.monsterId) {
      setSelectedTrapKey(null);
      setSelectedMonsterKey(getMonsterKey(newItem));
    } else if (pieceType === 'trap_pit' || pieceType === 'trap_spear' || pieceType === 'trap_falling_rock') {
      setSelectedMonsterKey(null);
      setSelectedTrapKey(getTrapKey(newItem));
    }
  };

  const spawnNpcQuestInRoom = () => {
    const npc = pickWithoutRepeat('npc', DUNGEON_NPCS, (n) => n.id);
    if (!npc) return;
    spawnDynamicPiece('npc', `${npc.icon} ${npc.name}`);
    setRoomDiscovery({
      source: `NPC en ${selectedRoomId}`,
      title: `${npc.icon} ${npc.name} (${npc.role})`,
      badge: 'NPC + Mini-Misión',
      text: `${npc.dialogue} — ${npc.miniQuest} ${npc.rewardText}`,
      rewardLoot: npc.rewardLoot || null,
      rewardGold: npc.rewardGold || 0,
    });
    setRightTab('actions');
  };

  const sendPuzzleToHeroPhone = async () => {
    if (!effectiveHeroId) return;
    // Genera un puzzle procedural completamente nuevo y retador cada vez
    const chosen = generateProceduralPuzzle(partyLevel, selectedPuzzleId);
    const targetHero = heroes.find((h) => h.id === effectiveHeroId);
    try {
      await fetch('/api/puzzles/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ heroId: effectiveHeroId, puzzle: chosen }),
      });
      setPuzzleSentToast(`📲 Puzzle nuevo "${chosen.title}" enviado a ${targetHero?.name || 'Héroe'}!`);
      setTimeout(() => setPuzzleSentToast(null), 3500);
    } catch {
      // ignore
    }
  };

  const adjustQuickHP = (key, maxPC, delta) => {
    setQuickHP((prev) => {
      const current = prev[key] !== undefined ? prev[key] : maxPC;
      return { ...prev, [key]: Math.max(0, Math.min(maxPC + 5, current + delta)) };
    });
  };

  const toggleRevealRoom = (roomId) => {
    setRevealedRooms((prev) => {
      const next = new Set(prev);
      if (next.has(roomId)) next.delete(roomId);
      else next.add(roomId);
      return next;
    });
  };

  const revealAllRooms = () => {
    setRevealedRooms(new Set([...HQ_ROOMS.map((r) => r.id), 'CORRIDOR']));
  };

  // Checklist agrupado de piezas físicas a sacar de la caja
  const groupedChecklist = useMemo(() => {
    const groups = { Estructura: {}, Mobiliario: {}, Monstruos: {} };
    (currentMap.items || []).forEach((it) => {
      const info = PIECE_TYPES[it.type];
      if (!info) return;
      const bucket =
        info.category === 'Monstruo' || info.category === 'Jefe' || info.category === 'NPC'
          ? 'Monstruos'
          : info.category === 'Mobiliario'
          ? 'Mobiliario'
          : 'Estructura';
      if (!groups[bucket][it.type]) {
        groups[bucket][it.type] = { type: it.type, count: 0, info };
      }
      groups[bucket][it.type].count += 1;
    });
    return groups;
  }, [currentMap]);

  // Elementos dentro de la habitación seleccionada (incluyendo muebles y monstruos colocados por Guaridas/Eventos)
  const roomItems = useMemo(() => {
    const nativeItems = allMapItems
      .filter((it) => getRoomAt(it.x, it.y) === selectedRoomId)
      .map((it) => ({
        ...it,
        coord: coordLabel(it.x, it.y),
        info: PIECE_TYPES[it.type],
      }));

    const dmRoomItems = dmPlacedTokens
      .filter((tk) => (tk.kind === 'furniture' || tk.kind === 'monster') && (tk.roomId === selectedRoomId || getRoomAt(tk.x, tk.y) === selectedRoomId))
      .map((tk) => {
        const baseInfo = PIECE_TYPES[tk.type] || (tk.kind === 'furniture' ? PIECE_TYPES.chest : PIECE_TYPES.orc);
        return {
          x: tk.x,
          y: tk.y,
          w: tk.w || baseInfo?.defaultW || 1,
          h: tk.h || baseInfo?.defaultH || 1,
          type: tk.type,
          note: tk.label,
          dmTokenUid: tk.uid,
          coord: coordLabel(tk.x, tk.y),
          info: {
            ...baseInfo,
            label: tk.label || baseInfo?.label,
            monsterId: tk.kind === 'monster' ? (tk.monsterId || baseInfo?.monsterId) : undefined,
            isBoss: Boolean(tk.isBoss || baseInfo?.isBoss),
          },
        };
      });

    return [...nativeItems, ...dmRoomItems];
  }, [allMapItems, dmPlacedTokens, selectedRoomId]);

  // Monstruos de la sala auto-escalados al nivel actual del grupo
  const roomMonstersScaled = useMemo(() => {
    return roomItems
      .filter((it) => it.info?.monsterId)
      .map((it) => {
        const base = MONSTERS.find((m) => m.id === it.info.monsterId);
        if (!base) return null;
        return {
          item: it,
          scaled: scaleMonster(base, partyLevel, 4, !!it.info.isBoss, false, isSurvivalMode),
        };
      })
      .filter(Boolean);
  }, [roomItems, partyLevel, isSurvivalMode]);

  const totalRoomXP = useMemo(() => {
    return roomMonstersScaled.reduce((acc, { scaled }) => acc + (scaled.scaledXP || 0), 0);
  }, [roomMonstersScaled]);

  const [triggeredQuirks, setTriggeredQuirks] = useState({});
  const [monsterDreadSpells, setMonsterDreadSpells] = useState({});
  const [lootedBodies, setLootedBodies] = useState(() => new Set());
  const [bodyLootResults, setBodyLootResults] = useState({});
  const roomQuirkAlerts = useMemo(
    () => evaluateRoomQuirks(heroes, roomItems, roomMonstersScaled, selectedRoomId === 'CORRIDOR'),
    [heroes, roomItems, roomMonstersScaled, selectedRoomId]
  );

  // Monstruo actualmente seleccionado al hacer clic en el tablero (incluye monstruos nativos Y monstruos invocados por eventos/guaridas)
  const selectedMonsterObj = useMemo(() => {
    if (!selectedMonsterKey) return null;

    // 1. Monstruo invocado por Evento / Giro Épico / Tesoro / Guarida (dm:<uid>)
    if (selectedMonsterKey.startsWith('dm:')) {
      const dmUid = selectedMonsterKey.slice(3);
      const tk = dmPlacedTokens.find((t) => t.uid === dmUid && t.kind === 'monster');
      if (!tk) return null;
      const pieceInfo = PIECE_TYPES[tk.type] || PIECE_TYPES.orc;
      const resolvedMonsterId = tk.monsterId || pieceInfo.monsterId || 'orco';
      const base = MONSTERS.find((m) => m.id === resolvedMonsterId) || MONSTERS[1];
      const isBossFlag = Boolean(
        tk.isBoss || pieceInfo.isBoss || String(tk.label || '').toLowerCase().includes('jefe')
      );
      const scaled = scaleMonster(base, partyLevel, 4, isBossFlag, false, isSurvivalMode);
      const currentPC =
        quickHP[selectedMonsterKey] !== undefined ? quickHP[selectedMonsterKey] : scaled.scaledPC;
      return {
        key: selectedMonsterKey,
        isDmSpawned: true,
        dmTokenUid: tk.uid,
        label: tk.label,
        item: {
          x: tk.x,
          y: tk.y,
          type: tk.type,
          note: tk.label,
          coord: coordLabel(tk.x, tk.y),
          info: { ...pieceInfo, monsterId: resolvedMonsterId, isBoss: isBossFlag },
        },
        scaled,
        currentPC,
      };
    }

    // 2. Monstruo nativo del mapa
    const foundItem = allMapItems.find(
      (it) => PIECE_TYPES[it.type]?.monsterId && getMonsterKey(it) === selectedMonsterKey
    );
    if (!foundItem) return null;
    const info = PIECE_TYPES[foundItem.type];
    const base = MONSTERS.find((m) => m.id === info.monsterId);
    if (!base) return null;
    const scaled = scaleMonster(base, partyLevel, 4, !!info.isBoss, false, isSurvivalMode);
    const currentPC =
      quickHP[selectedMonsterKey] !== undefined ? quickHP[selectedMonsterKey] : scaled.scaledPC;
    return {
      key: selectedMonsterKey,
      isDmSpawned: false,
      item: { ...foundItem, coord: coordLabel(foundItem.x, foundItem.y), info },
      scaled,
      currentPC,
    };
  }, [selectedMonsterKey, allMapItems, dmPlacedTokens, partyLevel, isSurvivalMode, quickHP]);

  // Trampa actualmente seleccionada al hacer clic en ▲ ! en el tablero
  const selectedTrapObj = useMemo(() => {
    if (!selectedTrapKey) return null;
    const foundItem = allMapItems.find(
      (it) =>
        (it.type === 'trap_pit' || it.type === 'trap_spear' || it.type === 'trap_falling_rock') &&
        getTrapKey(it) === selectedTrapKey
    );
    if (!foundItem) return null;
    const rules = TRAP_RULES[foundItem.type] || TRAP_RULES.trap_spear;
    return {
      key: selectedTrapKey,
      item: { ...foundItem, coord: coordLabel(foundItem.x, foundItem.y), info: PIECE_TYPES[foundItem.type] },
      rules,
      disarmed: disarmedTraps.has(selectedTrapKey),
    };
  }, [selectedTrapKey, allMapItems, disarmedTraps]);

  // Pre-calcular paredes gruesas oficiales del tablero 26×19
  const wallSegments = useMemo(() => {
    const segs = [];
    for (let y = 0; y < BOARD_ROWS; y++) {
      for (let x = 0; x < BOARD_COLS; x++) {
        const r = getRoomAt(x, y);
        const px = MARGIN_LEFT + x * CELL;
        const py = MARGIN_TOP + y * CELL;
        if (y === 0 || getRoomAt(x, y - 1) !== r) {
          segs.push({ x1: px, y1: py, x2: px + CELL, y2: py });
        }
        if (y === BOARD_ROWS - 1) {
          segs.push({ x1: px, y1: py + CELL, x2: px + CELL, y2: py + CELL });
        }
        if (x === 0 || getRoomAt(x - 1, y) !== r) {
          segs.push({ x1: px, y1: py, x2: px, y2: py + CELL });
        }
        if (x === BOARD_COLS - 1) {
          segs.push({ x1: px + CELL, y1: py, x2: px + CELL, y2: py + CELL });
        }
      }
    }
    return segs;
  }, []);

  const selectedRoomObj = getRoomObj(selectedRoomId);
  const roomNotes = (currentMap.notes || []).filter((n) => n.room === selectedRoomId);

  // Salas que SÍ participan en esta misión:
  // Si el mapa tiene darkCells oficiales (<dark> del Libro de Misiones), una sala está activa
  // si y solo si NO está cubierta por darkCells (coincidencia 100% exacta con el libro oficial).
  const activeMissionRooms = useMemo(() => {
    const set = new Set(unlockedLairRooms);
    if (Array.isArray(currentMap.darkCells) && currentMap.darkCells.length > 0) {
      const darkSet = new Set(currentMap.darkCells);
      for (const r of HQ_ROOMS) {
        const cells = getRoomCells(r);
        if (cells.some((c) => !darkSet.has(`${c.x},${c.y}`))) {
          set.add(r.id);
        }
      }
      return set;
    }
    if (currentMap.startRoom) set.add(currentMap.startRoom);
    (allMapItems || []).forEach((it) => {
      const rA = getRoomAt(it.x, it.y);
      if (rA !== 'CORRIDOR') set.add(rA);
      if (it.type === 'door' || it.type === 'secret_door') {
        const ox = it.edge === 'W' ? it.x - 1 : it.edge === 'E' ? it.x + 1 : it.x;
        const oy = it.edge === 'N' ? it.y - 1 : it.edge === 'S' ? it.y + 1 : it.y;
        const rB = getRoomAt(ox, oy);
        if (rB !== 'CORRIDOR') set.add(rB);
      }
    });
    return set;
  }, [allMapItems, currentMap, unlockedLairRooms]);
  const readAloud =
    ROOM_READ_ALOUD[selectedRoomId] ||
    'Al abrir la puerta, la luz de sus antorchas revela el interior de esta cámara silenciosa...';

  const linkedOfficialQuest = useMemo(
    () => QUESTS.find((q) => q.officialMapId === currentMap.id) || null,
    [currentMap.id]
  );
  const missionIntroText =
    currentMap._questRef?.readAloudIntro ||
    linkedOfficialQuest?.intro ||
    currentMap.specialAlert ||
    '';
  const missionObjectives =
    currentMap._questRef?.plot?.objective
      ? [`Principal: ${currentMap._questRef.plot.objective}`]
      : linkedOfficialQuest?.objectives || [];

  return (
    <div className={isFullscreenMode ? 'fixed inset-0 z-40 bg-[#0b0f17] flex flex-col overflow-hidden' : 'space-y-3'}>
      {/* ==================== BARRA SUPERIOR: MODO PANTALLA COMPLETA vs MODO NORMAL ==================== */}
      {isFullscreenMode ? (
        <div className="shrink-0 bg-[#111827]/95 border-b border-slate-800 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs shadow-lg">
          {/* Izquierda: Misión, Nivel y Modo */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-display font-black text-amber-300 pr-1">
              <Compass className="w-4 h-4 text-amber-400" /> MESA DM
            </span>
            <select
              value={selectedMapId}
              onChange={(e) => switchQuestMap(e.target.value)}
              className="max-w-[230px] px-2.5 py-1 rounded-lg bg-stone-950 border border-amber-500/70 text-amber-200 font-bold text-xs cursor-pointer truncate"
            >
              {allAvailableMaps.map((m) => (
                <option key={m.id} value={m.id} className="bg-stone-900">
                  [{m.expansion}] {m.title}
                </option>
              ))}
            </select>
            {setPartyLevel && (
              <select
                value={partyLevel}
                onChange={(e) => setPartyLevel(Number(e.target.value))}
                className="px-2 py-1 rounded-lg bg-stone-950 border border-stone-700 text-amber-300 font-bold text-xs cursor-pointer"
                title="Nivel del Grupo"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((l) => (
                  <option key={l} value={l} className="bg-stone-900">
                    Nv.{l}
                  </option>
                ))}
              </select>
            )}
            {setCityMode && (
              <button
                type="button"
                onClick={() => setCityMode(isSurvivalMode ? 'relaxed' : 'survival')}
                className={`px-2 py-1 rounded-lg text-[11px] font-extrabold border cursor-pointer ${
                  isSurvivalMode
                    ? 'bg-red-950/80 border-red-500 text-red-200'
                    : 'bg-sky-950/70 border-sky-600/60 text-sky-200'
                }`}
              >
                {isSurvivalMode ? '🔥 Supervivencia' : '🛡️ Relajado'}
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowFogOverlay((v) => !v)}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold border flex items-center gap-1 cursor-pointer ${
                showFogOverlay
                  ? 'bg-slate-900 border-slate-700 text-slate-300'
                  : 'bg-emerald-900/60 border-emerald-500 text-emerald-200'
              }`}
              title="Mostrar u ocultar sombreado de salas sin revelar"
            >
              {showFogOverlay ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              Niebla
            </button>
          </div>

          {/* Derecha: Reloj del Caos + Accesos Rápidos DM + Salir Fullscreen */}
          <div className="flex flex-wrap items-center gap-1.5">
            {setChaosClock && (
              <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-950/70 border border-purple-500/50">
                <span className="font-bold text-purple-200 text-[11px]">Caos</span>
                <button
                  onClick={() => setChaosClock(Math.max(0, chaosClock - 1))}
                  className="p-0.5 hover:text-amber-300 cursor-pointer"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className={`font-black min-w-[28px] text-center ${chaosClock >= 8 ? 'text-rose-400 animate-pulse' : chaosClock >= 5 ? 'text-amber-300' : 'text-purple-200'}`}>
                  {chaosClock}/10
                </span>
                <button
                  onClick={() => {
                    const next = Math.min(10, chaosClock + 1);
                    setChaosClock(next);
                    if ((next === 5 || next === 10) && onTriggerChaosCrisis) {
                      onTriggerChaosCrisis(next);
                    }
                  }}
                  className="p-0.5 hover:text-rose-400 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                </button>
                {onTriggerChaosCrisis && (
                  <button
                    onClick={() => onTriggerChaosCrisis(Math.max(5, chaosClock))}
                    className={`ml-1 px-1.5 py-0.5 rounded font-black text-[10px] cursor-pointer ${
                      chaosClock >= 5 ? 'bg-rose-600 hover:bg-rose-500 text-white' : 'bg-purple-900 hover:bg-purple-800 text-purple-200'
                    }`}
                  >
                    ⚡ Crisis
                  </button>
                )}
              </div>
            )}

            {missionIntroText && (
              <button
                onClick={() => setShowIntro((s) => !s)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border flex items-center gap-1 cursor-pointer ${
                  showIntro
                    ? 'bg-amber-500 text-slate-950 border-amber-300'
                    : 'bg-slate-900 border-amber-700/60 hover:border-amber-400 text-amber-200'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" /> Narrativa
              </button>
            )}

            {onOpenDice && (
              <button
                onClick={onOpenDice}
                className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-[11px] flex items-center gap-1 cursor-pointer"
              >
                <Dices className="w-3.5 h-3.5" /> Dados
              </button>
            )}

            {onOpenConnect && (
              <button
                onClick={onOpenConnect}
                className="px-2.5 py-1 rounded-lg bg-purple-700 hover:bg-purple-600 text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5" /> QR
              </button>
            )}

            {onToggleCityForPhones && (
              <button
                onClick={onToggleCityForPhones}
                className={`px-2.5 py-1 rounded-lg font-bold text-[11px] flex items-center gap-1 cursor-pointer border ${
                  cityOpenToPhones
                    ? 'bg-emerald-600 border-emerald-400 text-white'
                    : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                }`}
                title="Abrir o cerrar pestaña Ciudad en los celulares"
              >
                <Building2 className="w-3.5 h-3.5" />
                {cityOpenToPhones ? 'Ciudad ON' : 'Ciudad'}
              </button>
            )}

            {onStartTravelToCity && (
              <button
                onClick={onStartTravelToCity}
                className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-[11px] cursor-pointer"
                title="Iniciar viaje narrativo de regreso a la Ciudad"
              >
                🧭 Viajar
              </button>
            )}

            <button
              type="button"
              onClick={() => setZargonSkillsOpen(true)}
              className="px-2.5 py-1 rounded-lg bg-red-800 hover:bg-red-700 text-white font-bold text-[11px] cursor-pointer border border-red-500/60"
              title="Poderes Secretos de Zargon (31 habilidades del DM)"
            >
              😈 Zargon{draftedZargonSkills.length > 0 ? ` (${zargonReadyCount}/${draftedZargonSkills.length})` : ''}
            </button>

            {!initiative.enabled ? (
              <button
                type="button"
                onClick={() => toggleInitiativeEnabled(true)}
                className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 border border-indigo-400 text-white font-black text-[11px] cursor-pointer"
                title="Iniciar turnos rápidos por Iniciativa"
              >
                ⚡ Iniciar Turnos
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={initiative.deck.length > 0 ? drawNextInitiativeCard : startNewInitiativeRound}
                  className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] cursor-pointer shadow"
                  title="Avanzar al siguiente turno"
                >
                  {initiative.currentCard ? `${initiative.currentCard.icon} ${initiative.currentCard.name}` : `R${initiative.round}`} · {initiative.deck.length > 0 ? `Siguiente (${initiative.deck.length}) ▶` : `Ronda ${initiative.round + 1} 🔄`}
                </button>
                <button
                  type="button"
                  onClick={() => setInitiativeOpen(true)}
                  className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-indigo-200 font-bold text-[11px] cursor-pointer"
                  title="Configurar / Reordenar Iniciativa"
                >
                  ⚙️
                </button>
              </>
            )}

            <button
              type="button"
              onClick={toggleFullscreenMode}
              className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-black text-[11px] flex items-center gap-1 cursor-pointer shadow"
              title="Salir de Pantalla Completa (ESC)"
            >
              <Minimize2 className="w-3.5 h-3.5" /> Salir
            </button>
          </div>
        </div>
      ) : (
        <div className="grimoire-panel rounded-2xl p-3.5 space-y-3">
          {/* Fila 1: Cabecera de Misión + Apartado Separado de Pantalla Completa arriba a la derecha */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-stone-800/80">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-display font-bold text-amber-300 pr-1">
                <Compass className="w-4 h-4 text-amber-400" /> Tablero
              </span>
              <select
                value={selectedMapId}
                onChange={(e) => switchQuestMap(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-stone-950 border border-amber-500/70 text-amber-200 font-bold text-xs cursor-pointer"
              >
                {allAvailableMaps.map((m) => (
                  <option key={m.id} value={m.id} className="bg-stone-900">
                    [{m.expansion}] {m.title}
                  </option>
                ))}
              </select>
              {setPartyLevel && (
                <label className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-stone-950 border border-stone-700 text-xs">
                  <span className="text-stone-400">Nv:</span>
                  <select
                    value={partyLevel}
                    onChange={(e) => setPartyLevel(Number(e.target.value))}
                    className="bg-transparent text-amber-300 font-bold cursor-pointer focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((l) => (
                      <option key={l} value={l} className="bg-stone-900">
                        Nv.{l}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {setCityMode && (
                <button
                  type="button"
                  onClick={() => setCityMode(isSurvivalMode ? 'relaxed' : 'survival')}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer transition ${
                    isSurvivalMode
                      ? 'bg-red-950/70 border-red-500 text-red-200 shadow'
                      : 'bg-sky-950/60 border-sky-600/60 text-sky-200 hover:border-sky-400'
                  }`}
                  title={
                    isSurvivalMode
                      ? 'Modo Supervivencia: Monstruos +1 PC, Jefes Élite, Trampas +2 CD, +25% XP y +20% Oro'
                      : 'Modo Relajado: Balance estándar HQ-D20 (clic para activar Supervivencia)'
                  }
                >
                  {isSurvivalMode ? '🔥 Supervivencia (+25% XP)' : '🛡️ Relajado'}
                </button>
              )}
            </div>

            {/* Apartado dedicado y separado: Pantalla Completa */}
            <div className="flex items-center pl-2 border-l border-stone-800">
              <button
                type="button"
                onClick={toggleFullscreenMode}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-md"
                title="Abre el Modo Mesa en Pantalla Completa con tablero gigante y notificaciones en vivo"
              >
                <Maximize2 className="w-3.5 h-3.5" /> Pantalla Completa
              </button>
            </div>
          </div>

          {/* Fila 2: Controles de Partida (Turnos / Zargon / Viaje / Narrativa) */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {!initiative.enabled ? (
                <button
                  type="button"
                  onClick={() => toggleInitiativeEnabled(true)}
                  className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 border border-indigo-400 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-md"
                  title="Inicia los turnos por Iniciativa y avisa al primer héroe en su celular"
                >
                  ⚡ Iniciar Turnos (Iniciativa)
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={initiative.deck.length > 0 ? drawNextInitiativeCard : startNewInitiativeRound}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-md border ${
                      initiative.currentCard?.kind === 'zargon'
                        ? 'bg-rose-700 hover:bg-rose-600 border-rose-400 text-white'
                        : 'bg-emerald-600 hover:bg-emerald-500 border-emerald-400 text-white'
                    }`}
                    title="Pulsa para pasar al siguiente turno de Iniciativa"
                  >
                    <span>
                      R{initiative.round} · {initiative.currentCard ? `${initiative.currentCard.icon} ${initiative.currentCard.name}` : 'Listo'}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-black/25 text-[11px]">
                      {initiative.deck.length > 0 ? `Siguiente (${initiative.deck.length}) ▶` : `Ronda ${initiative.round + 1} 🔄`}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setInitiativeOpen(true)}
                    className="px-2.5 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 border border-indigo-700/60 text-indigo-200 text-xs font-bold cursor-pointer"
                    title="Configurar Oleadas / Espiar / Reordenar Turnos"
                  >
                    ⚙️
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => setZargonSkillsOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-red-900 hover:bg-red-800 border border-red-600/70 text-red-100 text-xs font-black flex items-center gap-1.5 cursor-pointer shadow"
                title="Poderes Secretos de Zargon (31 habilidades del DM)"
              >
                😈 Poderes Zargon{draftedZargonSkills.length > 0 ? ` (${zargonReadyCount}/${draftedZargonSkills.length})` : ''}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onStartTravelToCity && (
                <button
                  type="button"
                  onClick={onStartTravelToCity}
                  className="px-3 py-1.5 rounded-xl bg-sky-700 hover:bg-sky-600 text-white text-xs font-black cursor-pointer shadow"
                  title="Viaje narrativo hacia la Misión antes de entrar a la mazmorra"
                >
                  🧭 Viaje a Misión
                </button>
              )}
              {missionIntroText && (
                <button
                  onClick={() => setShowIntro((s) => !s)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 cursor-pointer ${
                    showIntro
                      ? 'bg-amber-600 text-slate-950 border-amber-300'
                      : 'bg-stone-900 border-amber-700/60 hover:border-amber-400 text-amber-200'
                  }`}
                  title="Mostrar u ocultar la narrativa inicial que el DM lee en voz alta antes de empezar"
                >
                  <BookOpen className="w-3.5 h-3.5" /> Narrativa
                </button>
              )}
            </div>
          </div>

          {/* Barra de Oleadas (Solo aparece en misiones de Defensa del Bastión / Caravana) */}
          {currentMap._questRef?.plot?.id === 'defensa_oleadas' && (
            <div className="p-2.5 rounded-xl bg-rose-950/40 border border-rose-500/50 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-display font-black text-rose-300">
                  🛡️ DEFENSA POR OLEADAS — Oleada {currentWave}/5
                </span>
                <span className="text-slate-300 ml-2">
                  {currentWave <= 2
                    ? 'Exploradores y hostigadores por 1 puerta.'
                    : currentWave <= 4
                    ? 'Élite y flanqueo por 2 puertas simultáneas.'
                    : '¡OLEADA FINAL! Llega el Comandante con Fase 2.'}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setCurrentWave((w) => Math.max(1, w - 1))}
                  className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 font-bold cursor-pointer"
                >
                  -1
                </button>
                <button
                  onClick={() => setCurrentWave((w) => Math.min(5, w + 1))}
                  className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-black cursor-pointer"
                >
                  Siguiente Oleada →
                </button>
              </div>
            </div>
          )}

          {/* Narrativa de Inicio de Misión (Visible y clara para leer en voz alta) */}
          {showIntro && missionIntroText && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/50 via-slate-900/90 to-slate-900/90 border border-amber-500/60 shadow-lg space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-black text-amber-300 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-amber-400" />
                  Leer en voz alta — {currentMap.title}
                </span>
                <button
                  onClick={() => setShowIntro(false)}
                  className="text-xs px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-bold cursor-pointer"
                >
                  Ocultar ✕
                </button>
              </div>
              <p className="text-sm sm:text-[15px] text-amber-50 italic leading-relaxed">“{missionIntroText}”</p>
              {missionObjectives.length > 0 && (
                <div className="pt-2 border-t border-amber-800/40 flex flex-wrap gap-x-4 gap-y-1 text-xs text-amber-200 font-medium">
                  {missionObjectives.map((obj, i) => (
                    <span key={i}>• {obj}</span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Cinta Táctica Compacta (Solo datos esenciales de mesa) */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-stone-950/80 border border-stone-800 text-[11px]">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-red-300 font-bold">
                👹 Errante: <span className="text-stone-100">{currentMap.wanderingMonster}</span>
              </span>
              {partySize === 1 && (
                <span className="px-2 py-0.5 rounded-md bg-emerald-950/70 border border-emerald-600/50 text-emerald-300 font-bold">
                  🛡️ Solitario: +1 PC al limpiar sala · Trampas -1 daño
                </span>
              )}
              {currentMap.hazardRooms?.[selectedRoomId] && (
                <span className="px-2 py-0.5 rounded-md bg-red-950/80 border border-red-600/60 text-red-200 font-bold">
                  ⚠️ Peligro ({selectedRoomId}): {currentMap.hazardRooms[selectedRoomId].icon}{' '}
                  {currentMap.hazardRooms[selectedRoomId].name} — {currentMap.hazardRooms[selectedRoomId].rule}
                </span>
              )}
            </div>
            {onRegisterNemesis && currentMap._questRef?.bossName && (
              <button
                onClick={() =>
                  onRegisterNemesis(
                    currentMap._questRef.bossName,
                    currentMap._questRef.biome?.name || currentMap.title
                  )
                }
                className="px-2.5 py-1 rounded-lg bg-red-900/60 border border-red-600/60 hover:bg-red-800 text-red-100 text-[11px] font-bold cursor-pointer shrink-0"
                title="Registra al Jefe como Némesis recurrente si logra escapar"
              >
                💨 Jefe Escapó (Némesis)
              </button>
            )}
          </div>
        </div>
      )}

      {/* Cuerpo Principal: Plano Pergamino SVG + Guía de Montaje por Sala */}
      <div
        className={
          isFullscreenMode
            ? 'flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden'
            : 'grid grid-cols-1 xl:grid-cols-12 gap-5 items-start'
        }
      >
        {/* PLANO PERGAMINO ESTILO LIBRO DE MISIONES MODERNO 2021 */}
        <div
          className={
            isFullscreenMode
              ? 'flex-1 min-w-0 min-h-0 flex flex-col p-2 sm:p-3 gap-2 overflow-hidden'
              : 'xl:col-span-8 parchment-sheet rounded-2xl p-3 sm:p-4 overflow-x-auto shadow-2xl'
          }
        >
          <div
            className={
              isFullscreenMode
                ? 'flex-1 min-h-0 parchment-sheet rounded-2xl p-2 sm:p-3 flex flex-col shadow-2xl overflow-hidden'
                : ''
            }
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5 px-1 shrink-0">
              <div className="flex items-center gap-2">
                <span className="font-display font-black text-sm text-stone-900 uppercase tracking-wider">
                  {currentMap.title}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-900/15 border border-amber-900/30 text-[10px] font-black text-amber-950">
                  Salas: {revealedRooms.size}/{HQ_ROOMS.length}
                </span>
                {isFullscreenMode && (
                  <span className="px-2 py-0.5 rounded-full bg-red-900/15 border border-red-900/30 text-[10px] font-black text-red-950">
                    👹 Errante: {currentMap.wanderingMonster}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {!isFullscreenMode && (
                  <button
                    type="button"
                    onClick={toggleFullscreenMode}
                    className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-black flex items-center gap-1 cursor-pointer shadow"
                    title="Abrir tablero en Pantalla Completa (Modo Mesa DM)"
                  >
                    <Maximize2 className="w-3.5 h-3.5" /> Pantalla Completa
                  </button>
                )}
                <span className="text-[11px] font-bold text-amber-950">
                  Toca una sala, monstruo o trampa para inspeccionar
                </span>
              </div>
            </div>

            <div className={isFullscreenMode ? 'flex-1 min-h-0 flex items-center justify-center overflow-hidden' : ''}>
              <svg
                viewBox={`0 0 ${SVG_W} ${SVG_H}`}
                preserveAspectRatio="xMidYMid meet"
                className={
                  isFullscreenMode
                    ? 'w-full h-full max-w-full max-h-full rounded-lg border-2 border-[#3b2c1e] bg-[#e7dbc0]'
                    : 'w-full min-w-[740px] h-auto rounded-lg border-2 border-[#3b2c1e] bg-[#e7dbc0]'
                }
              >
            {/* Coordenadas A–Z */}
            {COL_LETTERS.map((letter, idx) => (
              <text
                key={letter}
                x={MARGIN_LEFT + idx * CELL + CELL / 2}
                y={15}
                textAnchor="middle"
                fontSize="10"
                fontWeight="800"
                fill="#4a3826"
              >
                {letter}
              </text>
            ))}

            {/* Coordenadas 1–19 */}
            {Array.from({ length: BOARD_ROWS }, (_, rowIdx) => (
              <text
                key={rowIdx}
                x={MARGIN_LEFT - 6}
                y={MARGIN_TOP + rowIdx * CELL + CELL / 2 + 4}
                textAnchor="end"
                fontSize="10"
                fontWeight="800"
                fill="#4a3826"
              >
                {rowIdx + 1}
              </text>
            ))}

            {/* Fondo de Pasillos (Tablero Moderno 2021 — Piedra beige cálida) */}
            <rect
              x={MARGIN_LEFT}
              y={MARGIN_TOP}
              width={BOARD_COLS * CELL}
              height={BOARD_ROWS * CELL}
              fill={selectedRoomId === 'CORRIDOR' ? '#e7dac2' : '#dfd2bc'}
              onClick={() => setSelectedRoomId('CORRIDOR')}
              className="cursor-pointer"
            />

            {/* Las 22 Habitaciones Oficiales Moderno 2021 (salas no usadas en esta misión atenuadas estilo Libro Oficial) */}
            {HQ_ROOMS.map((r) => {
              const cells = getRoomCells(r);
              const rx = MARGIN_LEFT + r.x1 * CELL;
              const ry = MARGIN_TOP + r.y1 * CELL;
              const isSelected = r.id === selectedRoomId;
              const isRevealed = revealedRooms.has(r.id);
              const isUsedInQuest = activeMissionRooms.has(r.id);

              return (
                <g
                  key={r.id}
                  onClick={() => isUsedInQuest && setSelectedRoomId(r.id)}
                  className={isUsedInQuest ? 'cursor-pointer' : 'cursor-default'}
                >
                  {cells.map((c) => {
                    const cx = MARGIN_LEFT + c.x * CELL;
                    const cy = MARGIN_TOP + c.y * CELL;
                    return (
                      <g key={`${c.x}-${c.y}`}>
                        <rect
                          x={cx}
                          y={cy}
                          width={CELL}
                          height={CELL}
                          fill={
                            !isUsedInQuest
                              ? '#b5aa99'
                              : r.id === 'R11'
                              ? '#efe2c8'
                              : '#f7f2e8'
                          }
                        />
                        {isUsedInQuest && showFogOverlay && !isRevealed && (
                          <rect
                            x={cx}
                            y={cy}
                            width={CELL}
                            height={CELL}
                            fill="rgba(48, 24, 18, 0.18)"
                          />
                        )}
                        {isUsedInQuest && isSelected && (
                          <rect
                            x={cx + 0.5}
                            y={cy + 0.5}
                            width={CELL - 1}
                            height={CELL - 1}
                            fill="rgba(217, 155, 38, 0.24)"
                          />
                        )}
                      </g>
                    );
                  })}
                  {/* Etiqueta sutil del número de sala (solo en salas activas de la misión) */}
                  {isUsedInQuest && (
                    <text
                      x={rx + 4}
                      y={ry + 11}
                      fontSize="8"
                      fontWeight="800"
                      fill="rgba(59, 22, 22, 0.55)"
                    >
                      {r.id}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Celdas Oscurecidas Oficiales (<dark> del Libro de Misiones — cubre salas y pasillos cerrados; se desoscurecen si se instala una Guarida) */}
            {(currentMap.darkCells || []).map((cellKey) => {
              const [dx, dy] = cellKey.split(',').map(Number);
              if (Number.isNaN(dx) || Number.isNaN(dy)) return null;
              if (unlockedLairRooms.includes(getRoomAt(dx, dy))) return null;
              return (
                <rect
                  key={`dk-${cellKey}`}
                  x={MARGIN_LEFT + dx * CELL}
                  y={MARGIN_TOP + dy * CELL}
                  width={CELL}
                  height={CELL}
                  fill="rgba(42, 34, 28, 0.52)"
                  pointerEvents="none"
                />
              );
            })}

            {/* Cuadrícula fina estilo Libro de Misiones Moderno 2021 (26×19) */}
            {Array.from({ length: BOARD_COLS + 1 }, (_, x) => (
              <line
                key={`vx-${x}`}
                x1={MARGIN_LEFT + x * CELL}
                y1={MARGIN_TOP}
                x2={MARGIN_LEFT + x * CELL}
                y2={MARGIN_TOP + BOARD_ROWS * CELL}
                stroke="rgba(74, 25, 25, 0.28)"
                strokeWidth="0.75"
              />
            ))}
            {Array.from({ length: BOARD_ROWS + 1 }, (_, y) => (
              <line
                key={`hy-${y}`}
                x1={MARGIN_LEFT}
                y1={MARGIN_TOP + y * CELL}
                x2={MARGIN_LEFT + BOARD_COLS * CELL}
                y2={MARGIN_TOP + y * CELL}
                stroke="rgba(74, 25, 25, 0.28)"
                strokeWidth="0.75"
              />
            ))}

            {/* Paredes Gruesas Oficiales del Tablero Moderno 2021 (Borgoña Oscuro) */}
            {wallSegments.map((s, idx) => (
              <line
                key={idx}
                x1={s.x1}
                y1={s.y1}
                x2={s.x2}
                y2={s.y2}
                stroke="#3b1616"
                strokeWidth="3.2"
                strokeLinecap="square"
              />
            ))}

            {/* PLANOS DE MOBILIARIO, ESTRUCTURA, TRAMPAS Y MONSTRUOS (Arte Vectorial HQ 2021) */}
            {allMapItems.map((item, idx) => {
              const info = PIECE_TYPES[item.type];
              if (!info) return null;
              const px = MARGIN_LEFT + item.x * CELL;
              const py = MARGIN_TOP + item.y * CELL;
              const w = (item.w || info.defaultW || 1) * CELL;
              const h = (item.h || info.defaultH || 1) * CELL;
              const roomId = getRoomAt(item.x, item.y);

              // 1. Escaleras 2×2 (Espiral HQ 2021)
              if (item.type === 'stairs') {
                return (
                  <g key={idx} onClick={() => setSelectedRoomId(roomId)} className="cursor-pointer">
                    <StairsSVG px={px} py={py} w={w} h={h} />
                  </g>
                );
              }

              // 2. Puerta / Puerta Secreta oficial apoyada sobre el muro (edge: N | S | E | W)
              if (item.type === 'door' || item.type === 'secret_door') {
                return (
                  <g key={idx} onClick={() => setSelectedRoomId(roomId)} className="cursor-pointer">
                    <title>{item.note || info.label}</title>
                    <DoorSVG type={item.type} px={px} py={py} cell={CELL} edge={item.edge || 'N'} />
                  </g>
                );
              }

              // 3. Pared Bloqueada (1×1 o 2×1 estilo oficial HeroQuest 2021)
              if (item.type === 'blocked' || item.type === 'blocked_double') {
                return (
                  <g key={idx} onClick={() => setSelectedRoomId(roomId)} className="cursor-pointer">
                    <BlockedWallSVG type={item.type} px={px} py={py} w={w} h={h} />
                  </g>
                );
              }

              // 4. Trampas (Foso, Lanza, Bloque Cayendo — clicables para desarmar)
              if (item.type === 'trap_pit' || item.type === 'trap_spear' || item.type === 'trap_falling_rock') {
                const tKey = getTrapKey(item);
                const isSelTrap = selectedTrapKey === tKey;
                const isDisarmed = disarmedTraps.has(tKey);
                return (
                  <g
                    key={idx}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedRoomId(roomId);
                      setSelectedMonsterKey(null);
                      setSelectedTrapKey(tKey);
                    }}
                    className="cursor-pointer"
                  >
                    <TrapSVG type={item.type} px={px} py={py} cell={CELL} isDisarmed={isDisarmed} isSelected={isSelTrap} />
                  </g>
                );
              }

              // 5. Mobiliario (Arte vectorial Top-Down HQ 2021 con dimensiones exactas)
              if (info.category === 'Mobiliario') {
                return (
                  <g key={idx} onClick={() => setSelectedRoomId(roomId)} className="cursor-pointer">
                    <title>{item.note || info.label}</title>
                    <FurnitureSVG type={item.type} px={px} py={py} w={w} h={h} label={info.code} />
                  </g>
                );
              }

              // 6. Monstruos, Jefes y NPCs (Iconos representativos HQ 2021 — clicables)
              const mKey = info.monsterId ? getMonsterKey(item) : null;
              const isSelectedMon = mKey && selectedMonsterKey === mKey;
              const isDeadMon = mKey && quickHP[mKey] !== undefined && quickHP[mKey] <= 0;

              return (
                <g
                  key={idx}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedRoomId(roomId);
                    if (mKey) {
                      setSelectedTrapKey(null);
                      setSelectedMonsterKey(mKey);
                    }
                  }}
                  className="cursor-pointer"
                >
                  <title>{item.note || info.label}</title>
                  <MonsterIconSVG
                    type={item.type}
                    px={px}
                    py={py}
                    cell={CELL}
                    info={info}
                    isSelected={isSelectedMon}
                    isDead={isDeadMon}
                  />
                </g>
              );
            })}

            {/* Insignias de Notas Oficiales (A, B, C, D, E, X, XX) en su casilla exacta del Libro de Misiones */}
            {(currentMap.notes || []).map((n, nIdx) => {
              let bx;
              let by;
              if (typeof n.x === 'number' && typeof n.y === 'number') {
                bx = MARGIN_LEFT + n.x * CELL + CELL / 2;
                by = MARGIN_TOP + n.y * CELL + CELL / 2;
              } else {
                const r = getRoomObj(n.room);
                if (!r) return null;
                bx = MARGIN_LEFT + (r.x2 + 1) * CELL - 12;
                by = MARGIN_TOP + r.y1 * CELL + 12;
              }
              return (
                <g
                  key={`${n.code}-${nIdx}`}
                  onClick={() => setSelectedRoomId(n.room || 'CORRIDOR')}
                  className="cursor-pointer"
                >
                  <title>{`${n.code}: ${n.title}`}</title>
                  <circle cx={bx} cy={by} r="10.5" fill="#991b1b" stroke="#fde047" strokeWidth="2" />
                  <text x={bx} y={by + 3.5} textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#fef08a">
                    {n.code.slice(0, 2)}
                  </text>
                </g>
              );
            })}
            {/* FICHAS COLOCADAS EN EL TABLERO (NUNCA se borran por clic accidental; clic abre su detalle/acción) */}
            {dmPlacedTokens.map((tk) => {
              const px = MARGIN_LEFT + tk.x * CELL;
              const py = MARGIN_TOP + tk.y * CELL;
              return (
                <g
                  key={tk.uid}
                  className="cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    // 1. Monstruo invocado -> Abrir FICHA COMPLETA de combate igual que cualquier monstruo del mapa
                    if (tk.kind === 'monster') {
                      setSelectedMonsterKey(`dm:${tk.uid}`);
                      setSelectedTrapKey(null);
                      return;
                    }
                    // 2. Objetivo, NPC, Puerta Secreta de misión o Recompensa de Guarida -> Abrir narrativa interactiva + resolución
                    if (tk.questData) {
                      setV7HeroTarget(heroes[0]?.id || 'ALL');
                      setV7EventModal({
                        ...tk.questData,
                        tokenUid: tk.uid,
                        isBoardPlacedMission: true,
                        modalKind: tk.questData.isLairReward ? 'lair' : 'event',
                      });
                      return;
                    }
                    // 3. Mobiliario u otro marcador decorativo del DM
                    setV7EventModal({
                      icon: tk.icon || (tk.kind === 'furniture' ? '🪑' : tk.kind === 'secret_door' ? '🚪' : tk.kind === 'trap' ? '⚠️' : '📍'),
                      title: tk.label,
                      sourceLabel: tk.roomId ? `Elemento en Sala ${tk.roomId}` : 'Elemento del DM en Tablero',
                      narrative:
                        tk.kind === 'furniture'
                          ? `Mobiliario/aditamento colocado en la sala (${tk.label}). Los héroes pueden registrarlo al acercarse.`
                          : `Elemento colocado en el tablero (${tk.label}). Puedes mantenerlo o retirarlo cuando se resuelva.`,
                      tokenUid: tk.uid,
                      isBoardTokenInfo: true,
                      modalKind: 'event',
                    });
                  }}
                >
                  <title>{tk.label} (Clic para inspeccionar)</title>
                  {tk.kind === 'trap' ? (
                    <TrapSVG type={tk.type} px={px} py={py} cell={CELL} />
                  ) : tk.kind === 'secret_door' || tk.kind === 'door' ? (
                    <DoorSVG type={tk.type || 'secret_door'} px={px} py={py} cell={CELL} edge={tk.edge || 'N'} />
                  ) : tk.kind === 'furniture' ? (
                    <FurnitureSVG
                      type={tk.type}
                      px={px}
                      py={py}
                      w={(tk.w || 1) * CELL}
                      h={(tk.h || 1) * CELL}
                      label={tk.shortCode || ''}
                    />
                  ) : tk.kind === 'npc_quest' || tk.kind === 'npc' ? (
                    <g>
                      <circle cx={px + CELL / 2} cy={py + CELL / 2} r={CELL * 0.44} fill="#b45309" stroke="#fde047" strokeWidth="2.2" />
                      <text x={px + CELL / 2} y={py + CELL / 2 + 4.5} textAnchor="middle" fontSize="13">{tk.icon || '📜'}</text>
                    </g>
                  ) : (() => {
                    const dmKey = `dm:${tk.uid}`;
                    const dmHp = quickHP[dmKey];
                    const isDead = dmHp !== undefined && dmHp <= 0;
                    const isSel = selectedMonsterKey === dmKey;
                    return (
                      <g opacity={isDead ? 0.35 : 1}>
                        {isSel && (
                          <circle
                            cx={px + CELL / 2}
                            cy={py + CELL / 2}
                            r={CELL * 0.52}
                            fill="none"
                            stroke="#fbbf24"
                            strokeWidth="2.5"
                            strokeDasharray="4,2"
                          />
                        )}
                        <MonsterIconSVG
                          type={tk.type}
                          px={px}
                          py={py}
                          cell={CELL}
                          info={{ isBoss: Boolean(tk.isBoss || String(tk.label || '').toLowerCase().includes('jefe')) }}
                        />
                        {dmHp !== undefined && (
                          <g>
                            <rect x={px + CELL - 14} y={py + 1} width="13" height="11" rx="3" fill={isDead ? '#44403c' : '#991b1b'} stroke="#fef08a" strokeWidth="0.8" />
                            <text x={px + CELL - 7.5} y={py + 9} textAnchor="middle" fontSize="8" fontWeight="900" fill="#fff">
                              {dmHp}
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  })()}
                </g>
              );
            })}

            {/* CAPA DE CLIC LIBRE PARA COLOCAR EN CUALQUIER CASILLA DEL TABLERO */}
            {pendingBoardPlacement && (
              <rect
                x={MARGIN_LEFT}
                y={MARGIN_TOP}
                width={BOARD_COLS * CELL}
                height={BOARD_ROWS * CELL}
                fill="rgba(245, 158, 11, 0.08)"
                stroke="#f59e0b"
                strokeWidth="2.5"
                strokeDasharray="6,4"
                className="cursor-crosshair"
                onClick={(e) => {
                  const svg = e.currentTarget.ownerSVGElement;
                  const pt = svg.createSVGPoint();
                  pt.x = e.clientX;
                  pt.y = e.clientY;
                  const loc = pt.matrixTransform(svg.getScreenCTM().inverse());
                  const gx = Math.max(0, Math.min(BOARD_COLS - 1, Math.floor((loc.x - MARGIN_LEFT) / CELL)));
                  const gy = Math.max(0, Math.min(BOARD_ROWS - 1, Math.floor((loc.y - MARGIN_TOP) / CELL)));
                  const newUid = `dm-${Date.now()}`;
                  const targetRoomId = getRoomAt(gx, gy);

                  if (pendingBoardPlacement.kind === 'secret_door' || pendingBoardPlacement.kind === 'door') {
                    const doorPos = computeBestDoorEdgeAtCell(gx, gy);
                    const doorRoom = getRoomAt(doorPos.x, doorPos.y);
                    const tokenObj = {
                      uid: newUid,
                      ...pendingBoardPlacement,
                      x: doorPos.x,
                      y: doorPos.y,
                      edge: doorPos.edge,
                      roomId: doorRoom !== 'CORRIDOR' ? doorRoom : doorPos.neighborRoom,
                      questData: pendingBoardPlacement.questData
                        ? { ...pendingBoardPlacement.questData, tokenUid: newUid }
                        : undefined,
                    };
                    setDmPlacedTokens((prev) => [...prev, tokenObj]);
                    showToast?.(
                      `🚪 Puerta colocada tácticamente en muro válido (${doorPos.x + 1}, ${doorPos.y + 1} · borde ${doorPos.edge}). Haz clic en ella cuando lleguen los héroes.`
                    );
                    setPendingBoardPlacement(null);
                    return;
                  }

                  const tokenObj = {
                    uid: newUid,
                    ...pendingBoardPlacement,
                    x: gx,
                    y: gy,
                    roomId: targetRoomId !== 'CORRIDOR' ? targetRoomId : undefined,
                    questData: pendingBoardPlacement.questData
                      ? { ...pendingBoardPlacement.questData, tokenUid: newUid }
                      : undefined,
                  };
                  setDmPlacedTokens((prev) => [...prev, tokenObj]);
                  if (tokenObj.kind === 'monster') {
                    setSelectedMonsterKey(`dm:${newUid}`);
                    setSelectedTrapKey(null);
                    showToast?.(`👹 "${tokenObj.label}" colocado en (${gx + 1}, ${gy + 1}) — Ficha de combate abierta.`);
                  } else {
                    showToast?.(`📍 Colocado "${tokenObj.label}" en (${gx + 1}, ${gy + 1}). Haz clic al llegar para resolverlo.`);
                  }
                  setPendingBoardPlacement(null);
                }}
              />
            )}
            </svg>
            </div>

            {/* BANNER DE COLOCACIÓN LIBRE DEL DM (MONSTRUOS, TRAMPAS SECRETAS, PUERTAS SECRETAS, NPCS) */}
            {pendingBoardPlacement && (
              <div className="mb-2 p-2.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs flex flex-wrap items-center justify-between gap-2 shadow-lg animate-pulse">
                <span>
                  📍 MODO COLOCACIÓN LIBRE: Haz clic en CUALQUIER casilla del tablero para colocar → {pendingBoardPlacement.label}
                </span>
                <button
                  type="button"
                  onClick={() => setPendingBoardPlacement(null)}
                  className="px-2.5 py-1 rounded-lg bg-slate-950 text-amber-300 font-black text-[11px] cursor-pointer"
                >
                  ✕ Cancelar
                </button>
              </div>
            )}

            {/* BONO ACTIVO PROMETIDO EN PRÓXIMO MUEBLE / TESORO */}
            {pendingNextBonus && (
              <div className="mb-2 px-3 py-2 rounded-xl bg-emerald-950/80 border border-emerald-500/70 text-emerald-200 text-xs font-bold flex items-center justify-between gap-2">
                <span>✨ Bono pendiente en próximo mueble o tesoro: <strong>{pendingNextBonus.label}</strong></span>
                <button
                  type="button"
                  onClick={() => setPendingNextBonus(null)}
                  className="px-2 py-0.5 rounded bg-slate-900 text-slate-300 text-[10px] cursor-pointer"
                >
                  ✕
                </button>
              </div>
            )}

            {/* BARRA RÁPIDA DEL DM (LIMPIA, SIN D20 INNECESARIO Y 100% CONECTADA) */}
            <div className="mb-2.5 p-2 rounded-xl bg-slate-950/90 border border-amber-500/40 flex flex-wrap items-center gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={drawV7Treasure}
                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black cursor-pointer"
                title="Mazo único de Tesoros: Oro, Pócimas, Equipo, Trampas, Monstruos Errantes, Eventos y Guaridas"
              >
                💎 Robar Tesoro
              </button>
              <button
                type="button"
                onClick={() => openV7RandomFrom('hallway', '🚪 Evento de Pasillo', 'event')}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-200 font-bold cursor-pointer"
              >
                🚪 Pasillo
              </button>
              <button
                type="button"
                onClick={() => openV7RandomFrom('biome', '🌲 Evento de Bioma', 'event')}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-200 font-bold cursor-pointer"
              >
                🌲 Bioma
              </button>
              <button
                type="button"
                onClick={() => openV7RandomFrom('clue', '🔍 Pista de Mazmorra', 'event')}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-200 font-bold cursor-pointer"
              >
                🔍 Pista
              </button>
              <button
                type="button"
                onClick={() => openV7RandomFrom('twist', '⚡ Giro Épico', 'event')}
                className="px-2.5 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-600 text-white font-black cursor-pointer"
              >
                ⚡ Giro Épico
              </button>
              <button
                type="button"
                onClick={() => {
                  const allEnchantments = [...FQ_DUNGEON_ENCHANTMENTS, ...ABISMO_EXTRA_ENCHANTMENTS_V76];
                  let avail = allEnchantments.filter((e) => !usedProceduralIdsRef.current.has(`enc_${e.roll}`));
                  if (avail.length === 0) {
                    allEnchantments.forEach((e) => usedProceduralIdsRef.current.delete(`enc_${e.roll}`));
                    avail = allEnchantments;
                  }
                  const enc = avail[Math.floor(Math.random() * avail.length)];
                  usedProceduralIdsRef.current.add(`enc_${enc.roll}`);
                  setV7EventModal({
                    icon: '🌀',
                    title: `Encantamiento de Mazmorra: ${enc.name}`,
                    sourceLabel: `🌀 Encantamiento #${enc.roll} de ${allEnchantments.length}`,
                    narrative: `Las paredes de la fortaleza vibran con magia oscura. Un encantamiento de "${enc.name}" envuelve toda la mazmorra.`,
                    mechanicNote: enc.text,
                    modalKind: 'event',
                  });
                }}
                className="px-2.5 py-1.5 rounded-lg bg-purple-800 hover:bg-purple-700 text-purple-100 font-black cursor-pointer"
                title="Roba un Encantamiento de Mazmorra único (35 variaciones sin repetir)"
              >
                🌀 Encantamiento
              </button>
              <button
                type="button"
                onClick={randomizeScenarioVariability}
                className="px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-black cursor-pointer"
                title="Agrega Misión NPC interactiva (📜) y Puerta Secreta aleatoria para que cada partida en este mapa sea distinta"
              >
                🎲 Variar Escenario
              </button>
              <span className="text-slate-600">|</span>
              <span className="text-[10px] font-bold text-slate-400">📍 Colocar:</span>
              {[
                { kind: 'monster', type: 'orc', label: 'Monstruo (Orco)' },
                { kind: 'trap', type: 'trap_pit', label: 'Trampa Secreta' },
                { kind: 'secret_door', type: 'secret_door', label: 'Puerta Secreta' },
                { kind: 'npc_quest', type: 'npc', label: 'Misión NPC', dynamicQuest: true },
              ].map((pl) => (
                <button
                  key={pl.label}
                  type="button"
                  onClick={() =>
                    setPendingBoardPlacement(
                      pl.dynamicQuest
                        ? { ...pl, questData: buildRandomNpcQuestData() }
                        : pl
                    )
                  }
                  className="px-2 py-1 rounded-lg bg-amber-950/70 hover:bg-amber-900 border border-amber-600/50 text-amber-200 font-bold cursor-pointer"
                >
                  +{pl.label.split(' ')[0]}
                </button>
              ))}
              {dmPlacedTokens.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDmPlacedTokens([])}
                  className="px-2 py-1 rounded-lg bg-rose-950 text-rose-300 font-bold cursor-pointer"
                  title="Limpiar fichas colocadas manualmente"
                >
                  🗑️ ({dmPlacedTokens.length})
                </button>
              )}
            </div>

            {/* Leyenda Visual (oculta en Fullscreen para dar 100% de tamaño al tablero) */}
            {!isFullscreenMode && (
              <div className="mt-3 pt-2 border-t border-amber-900/30 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-semibold text-stone-800">
                {[
                  ['door', 'Puerta'],
                  ['secret_door', 'Secreta'],
                  ['trap_pit', 'Foso'],
                  ['trap_spear', 'Lanza'],
                  ['goblin', 'Goblin'],
                  ['orc', 'Orco'],
                  ['abomination', 'Abominación'],
                  ['skeleton', 'Esqueleto'],
                  ['zombie', 'Zombi'],
                  ['mummy', 'Momia'],
                  ['dread_warrior', 'Guerrero Terror'],
                  ['gargoyle', 'Gárgola'],
                  ['sorcerer', 'Hechicero'],
                ].map(([typeKey, lbl]) => {
                  const src = getPieceIconSrc(typeKey);
                  return (
                    <span key={typeKey} className="inline-flex items-center gap-1">
                      {src && (
                        <img
                          src={src}
                          alt={lbl}
                          className="w-4 h-4 object-contain inline-block"
                        />
                      )}
                      <span>{lbl}</span>
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* PANEL DERECHO: HÉROES EN VIVO (Fullscreen) + MONSTRUO/TRAMPA + GUÍA DE SALA */}
        <div
          className={
            isFullscreenMode
              ? 'w-full lg:w-[390px] xl:w-[430px] shrink-0 overflow-y-auto border-t lg:border-t-0 lg:border-l border-slate-800 bg-[#0f141e] p-3 space-y-3'
              : 'xl:col-span-4 space-y-4'
          }
        >
          {/* Tira compacta de Héroes en Vivo en Modo Fullscreen */}
          {isFullscreenMode && heroes.length > 0 && (
            <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>🛡️ Héroes en Misión ({heroes.length})</span>
                <span className="text-emerald-400">En vivo</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {heroes.map((h) => {
                  const curPC = h.currentPC ?? h.maxPC;
                  const lowHP = curPC <= Math.max(2, Math.floor((h.maxPC || 6) / 3));
                  return (
                    <div
                      key={h.id}
                      className={`px-2 py-1.5 rounded-lg border text-[11px] flex items-center justify-between gap-1 ${
                        lowHP
                          ? 'bg-rose-950/50 border-rose-500/60'
                          : 'bg-slate-900/90 border-slate-800'
                      }`}
                    >
                      <span className="font-bold text-slate-100 truncate">{h.name}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        {onUpdateHeroes && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateHeroes((prev) =>
                                prev.map((x) =>
                                  x.id === h.id
                                    ? { ...x, currentPC: Math.max(0, (x.currentPC ?? x.maxPC) - 1) }
                                    : x
                                )
                              )
                            }
                            className="w-5 h-5 rounded bg-rose-900/90 hover:bg-rose-700 text-rose-100 font-black text-[10px] cursor-pointer"
                            title={`Restar 1 PC a ${h.name}`}
                          >
                            -
                          </button>
                        )}
                        <span className="font-mono text-[10px] font-black">
                          <span className={lowHP ? 'text-rose-400' : 'text-emerald-300'}>❤️{curPC}/{h.maxPC}</span>
                          <span className="text-sky-300 ml-1">💧{h.currentPM ?? h.maxPM}</span>
                        </span>
                        {onUpdateHeroes && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateHeroes((prev) =>
                                prev.map((x) =>
                                  x.id === h.id
                                    ? { ...x, currentPC: Math.min(x.maxPC, (x.currentPC ?? x.maxPC) + 1) }
                                    : x
                                )
                              )
                            }
                            className="w-5 h-5 rounded bg-emerald-900/90 hover:bg-emerald-700 text-emerald-100 font-black text-[10px] cursor-pointer"
                            title={`Curar 1 PC a ${h.name}`}
                          >
                            +
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {/* TARJETA RÁPIDA DEL MONSTRUO CLICADO EN EL TABLERO */}
          {selectedMonsterObj && (
            <div
              className={`rounded-2xl p-4 border-2 space-y-3 shadow-xl ${
                selectedMonsterObj.currentPC <= 0
                  ? 'bg-stone-950/90 border-stone-700'
                  : 'bg-gradient-to-b from-red-950/80 to-stone-950 border-amber-400'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1">
                    <Skull className="w-3.5 h-3.5" />
                    Monstruo Seleccionado · Casilla {selectedMonsterObj.item.coord}
                  </div>
                  <h4 className="font-display text-lg font-black text-white leading-tight mt-0.5">
                    {selectedMonsterObj.item.note || selectedMonsterObj.scaled.name}
                    {selectedMonsterObj.currentPC <= 0 && (
                      <span className="ml-2 text-xs px-2 py-0.5 rounded bg-red-900 text-red-200">
                        💀 DERROTADO
                      </span>
                    )}
                  </h4>
                  <div className="text-[11px] text-stone-400">
                    {selectedMonsterObj.scaled.family} · Escalado a Nv.{partyLevel}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {selectedMonsterObj.isDmSpawned && (
                    <button
                      type="button"
                      onClick={() => {
                        setDmPlacedTokens((prev) => prev.filter((t) => t.uid !== selectedMonsterObj.dmTokenUid));
                        setSelectedMonsterKey(null);
                        showToast?.('🗑️ Criatura retirada del tablero.');
                      }}
                      className="text-[11px] px-2 py-1 rounded-lg bg-rose-950/90 hover:bg-rose-800 border border-rose-700/70 text-rose-200 font-bold cursor-pointer"
                      title="Quitar esta criatura invocada del tablero"
                    >
                      🗑️ Retirar
                    </button>
                  )}
                  <button
                    onClick={() => setSelectedMonsterKey(null)}
                    className="text-xs px-2 py-1 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-300 font-bold cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-1.5 text-center text-xs">
                <div className="p-1.5 rounded-lg bg-amber-950/60 border border-amber-800/60">
                  <div className="text-[9px] text-stone-400">CA</div>
                  <div className="font-black text-amber-200">{selectedMonsterObj.scaled.dndAC ?? (10 + selectedMonsterObj.scaled.scaledDef)}</div>
                </div>
                <div className="p-1.5 rounded-lg bg-red-950/60 border border-red-800/60">
                  <div className="text-[9px] text-stone-400">ATQ</div>
                  <div className="font-black text-red-300">+{selectedMonsterObj.scaled.dndAtkBonus ?? (2 + selectedMonsterObj.scaled.scaledAt)}</div>
                </div>
                <div className="p-1.5 rounded-lg bg-rose-950/60 border border-rose-800/60">
                  <div className="text-[9px] text-stone-400">DAÑO</div>
                  <div className="font-black text-rose-200 text-[11px]">{selectedMonsterObj.scaled.dndDmgDice || '1D6+2'}</div>
                </div>
                <div className="p-1.5 rounded-lg bg-stone-900 border border-stone-700">
                  <div className="text-[9px] text-stone-400">MOV</div>
                  <div className="font-black text-stone-100">{selectedMonsterObj.scaled.mov}</div>
                </div>
                <div className="p-1.5 rounded-lg bg-emerald-950/50 border border-emerald-700/60">
                  <div className="text-[9px] text-stone-400">HP</div>
                  <div className="font-black text-white">
                    {selectedMonsterObj.currentPC}/{selectedMonsterObj.scaled.scaledPC}
                  </div>
                </div>
              </div>

              {selectedMonsterObj.scaled.activeAbilities?.length > 0 && (
                <div className="text-[11px] text-amber-100 bg-black/40 p-2.5 rounded-xl border border-amber-900/50 leading-snug space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-amber-300 font-black uppercase">
                    <span>⚡ Habilidades ({selectedMonsterObj.scaled.difficultyTag})</span>
                    <span>+{selectedMonsterObj.scaled.scaledXP} XP</span>
                  </div>
                  {selectedMonsterObj.scaled.activeAbilities.map((ab, abIdx) => (
                    <div key={abIdx} className="leading-snug">• {ab}</div>
                  ))}
                  <div className="mt-1.5 pt-1.5 border-t border-amber-900/40 text-[10px] text-purple-200 leading-snug space-y-1">
                    <div>
                      <strong className="text-purple-300">🛡️ Resistencia:</strong>{' '}
                      {selectedMonsterObj.scaled.resistGuide}
                    </div>
                    {(selectedMonsterObj.scaled.isStunImmune ||
                      selectedMonsterObj.item?.info?.isBoss ||
                      String(selectedMonsterObj.label || '').toLowerCase().includes('jefe')) && (
                      <div className="text-amber-200 font-bold">
                        💫 <strong>Inmune al Aturdimiento:</strong> Las criaturas con nombre propio (Jefes) y las criaturas grandes no pueden ser aturdidas.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Hechizo del Terror Aleatorio (Solo si el monstruo tiene habilidad de Hechizo del Terror, ej. Abominación / Hechicero) */}
              {(() => {
                const abilitiesJoined = (selectedMonsterObj.scaled.activeAbilities || []).join(' ').toLowerCase();
                const hasDreadAbility =
                  abilitiesJoined.includes('hechizo del terror') ||
                  abilitiesJoined.includes('hechizos del terror') ||
                  selectedMonsterObj.item?.info?.monsterId === 'sorcerer';
                if (!hasDreadAbility) return null;
                const isOneInThree = abilitiesJoined.includes('1 de cada 3');
                const mKey = selectedMonsterObj.key;
                const entry = monsterDreadSpells[mKey];

                const drawDreadCard = (forceSuccess = false) => {
                  if (isOneInThree && !forceSuccess) {
                    const roll = Math.floor(Math.random() * 3) + 1;
                    if (roll < 3) {
                      setMonsterDreadSpells((prev) => ({
                        ...prev,
                        [mKey]: { checked: true, hasSpell: false, spell: null, used: false },
                      }));
                      showToast?.(`🎲 Afinidad Arcana (${roll}/3): Esta criatura NO tiene Hechizo del Terror.`);
                      return;
                    }
                  }
                  const picked = OFFICIAL_DREAD_SPELLS[Math.floor(Math.random() * OFFICIAL_DREAD_SPELLS.length)];
                  setMonsterDreadSpells((prev) => ({
                    ...prev,
                    [mKey]: { checked: true, hasSpell: true, spell: picked, used: false },
                  }));
                  showToast?.(`💀 ¡Hechizo del Terror asignado: ${picked.name}!`);
                };

                return (
                  <div className="p-2.5 rounded-xl bg-purple-950/45 border border-purple-500/60 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-purple-200 flex items-center gap-1">
                        💀 Hechizo del Terror {isOneInThree ? '(Afinidad 1 de 3)' : '(Lanzador)'}
                      </span>
                      {!entry ? (
                        <button
                          type="button"
                          onClick={() => drawDreadCard(false)}
                          className="px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-black text-[11px] cursor-pointer"
                        >
                          {isOneInThree ? '🎲 Tirar Afinidad (1/3)' : '💀 Robar Carta Random'}
                        </button>
                      ) : !entry.hasSpell ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] text-stone-400">Sin hechizo</span>
                          <button
                            type="button"
                            onClick={() => drawDreadCard(true)}
                            className="px-2 py-0.5 rounded bg-purple-900/70 hover:bg-purple-700 text-purple-200 text-[10px] font-bold cursor-pointer"
                            title="Forzar asignación de un Hechizo del Terror aleatorio"
                          >
                            Forzar carta
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setMonsterDreadSpells((prev) => ({
                                ...prev,
                                [mKey]: { ...prev[mKey], used: !prev[mKey].used },
                              }))
                            }
                            className={`px-2 py-0.5 rounded text-[10px] font-black cursor-pointer ${
                              entry.used
                                ? 'bg-stone-800 text-stone-400'
                                : 'bg-rose-600 hover:bg-rose-500 text-white'
                            }`}
                          >
                            {entry.used ? '✓ Usado' : '⚡ Lanzar'}
                          </button>
                          <button
                            type="button"
                            onClick={() => drawDreadCard(true)}
                            className="px-2 py-0.5 rounded bg-stone-800 hover:bg-stone-700 text-amber-300 text-[10px] font-bold cursor-pointer"
                            title="Robar otro Hechizo del Terror al azar"
                          >
                            🔄
                          </button>
                        </div>
                      )}
                    </div>
                    {entry?.hasSpell && entry.spell && (
                      <div
                        className={`p-2 rounded-lg border ${
                          entry.used
                            ? 'bg-stone-950/60 border-stone-800 opacity-55'
                            : 'bg-rose-950/40 border-rose-500/60'
                        }`}
                      >
                        <div className="font-display font-bold text-rose-200 flex items-center justify-between gap-2">
                          <span>{entry.spell.name}</span>
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-black/50 text-amber-300">
                            {entry.spell.expansion}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-200 mt-1 leading-snug">{entry.spell.text}</p>
                      </div>
                    )}
                  </div>
                );
              })()}

              {(() => {
                const tTrait = MONSTER_TACTICAL_TRAITS[selectedMonsterObj.monster?.id];
                if (!tTrait) return null;
                return (
                  <div className="p-2.5 rounded-xl bg-stone-950/90 border border-amber-700/50 space-y-1 text-[11px]">
                    {tTrait.vulnerable && (
                      <div className="text-orange-300">
                        <strong>🔥 Vulnerable:</strong> {tTrait.vulnerable}
                      </div>
                    )}
                    {tTrait.immune && (
                      <div className="text-sky-300">
                        <strong>🛡️ Inmune:</strong> {tTrait.immune}
                      </div>
                    )}
                    {tTrait.trait && (
                      <div className="text-amber-200">
                        <strong>⚡ Rasgo Táctico:</strong> {tTrait.trait}
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() =>
                    adjustQuickHP(selectedMonsterObj.key, selectedMonsterObj.scaled.scaledPC, -1)
                  }
                  className="flex-1 py-2 rounded-xl bg-red-900/80 hover:bg-red-800 text-white font-black text-xs cursor-pointer"
                >
                  -1 PC
                </button>
                <button
                  onClick={() =>
                    adjustQuickHP(selectedMonsterObj.key, selectedMonsterObj.scaled.scaledPC, -2)
                  }
                  className="flex-1 py-2 rounded-xl bg-red-950 hover:bg-red-900 border border-red-700 text-red-200 font-black text-xs cursor-pointer"
                >
                  -2 HP
                </button>
                <button
                  onClick={() =>
                    adjustQuickHP(selectedMonsterObj.key, selectedMonsterObj.scaled.scaledPC, -5)
                  }
                  className="flex-1 py-2 rounded-xl bg-rose-950 hover:bg-rose-900 border border-rose-600 text-rose-100 font-black text-xs cursor-pointer"
                >
                  -5 HP
                </button>
                <button
                  onClick={() =>
                    adjustQuickHP(selectedMonsterObj.key, selectedMonsterObj.scaled.scaledPC, 1)
                  }
                  className="px-3 py-2 rounded-xl bg-emerald-900/70 hover:bg-emerald-800 text-emerald-100 font-black text-xs cursor-pointer"
                >
                  +1
                </button>
                {selectedMonsterObj.currentPC > 0 ? (
                  <button
                    onClick={() => {
                      setMonsterHPDirect(selectedMonsterObj.key, 0);
                      if (onAwardXP && selectedMonsterObj.scaled.scaledXP) {
                        onAwardXP(selectedMonsterObj.scaled.scaledXP);
                      }
                    }}
                    className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black text-xs cursor-pointer shadow"
                    title="Abate al monstruo y reparte su XP al grupo"
                  >
                    💀 Abatir (+{selectedMonsterObj.scaled.scaledXP} XP)
                  </button>
                ) : (
                  <button
                    onClick={() =>
                      setMonsterHPDirect(selectedMonsterObj.key, selectedMonsterObj.scaled.scaledPC)
                    }
                    className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-black font-black text-xs cursor-pointer"
                  >
                    ↩️ Revivir
                  </button>
                )}
              </div>

              {/* ATACAR HÉROE DESDE ESTE MONSTRUO (Refleja el daño al instante en el celular del Héroe) */}
              {selectedMonsterObj.currentPC > 0 && heroes.length > 0 && onDispatchHeroEvent && (
                <div className="p-2.5 rounded-xl bg-rose-950/35 border border-rose-700/50 space-y-2 text-xs">
                  <div className="font-black text-rose-300 text-[11px]">
                    ⚔️ Atacar a un Héroe (Envía el daño directo a su celular):
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <select
                      value={monsterAttackHeroId || heroes[0]?.id || ''}
                      onChange={(e) => setMonsterAttackHeroId(e.target.value)}
                      className="flex-1 px-2 py-1.5 rounded-lg bg-stone-950 border border-rose-700/70 text-[11px] text-white font-bold"
                    >
                      {heroes.map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.name} ({h.currentPC ?? h.maxPC}/{h.maxPC} PC)
                        </option>
                      ))}
                    </select>
                    {[1, 2, 3, 4].map((dmg) => (
                      <button
                        key={dmg}
                        type="button"
                        onClick={() => {
                          const targetId = monsterAttackHeroId || heroes[0]?.id;
                          if (!targetId) return;
                          onDispatchHeroEvent(targetId, {
                            kind: 'trap',
                            icon: '⚔️',
                            title: `¡Ataque de ${selectedMonsterObj.scaled.name}!`,
                            badge: `Combate · Daño recibido: −${dmg} PC`,
                            narrative: `${selectedMonsterObj.scaled.name} te acertó un golpe en combate y pierdes ${dmg} Punto${dmg > 1 ? 's' : ''} de Cuerpo.`,
                            pcDelta: -dmg,
                          });
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-600 text-white font-black text-[11px] cursor-pointer"
                      >
                        −{dmg} PC
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Revisar Cuerpo del Monstruo Abatido (Resultado inline aquí mismo + Entrega Automática al Héroe) */}
              {selectedMonsterObj.currentPC <= 0 && (() => {
                const alreadyLooted = lootedBodies.has(selectedMonsterObj.key);
                const lootRes = bodyLootResults[selectedMonsterObj.key] || null;
                return (
                  <div className="p-2.5 rounded-xl bg-emerald-950/35 border border-emerald-600/60 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-emerald-300">
                        🔍 Revisar Cuerpo {alreadyLooted ? '(Ya revisado ✓)' : ''}
                      </span>
                      {lootRes?.badge && (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-900/80 text-emerald-200">
                          {lootRes.badge}
                        </span>
                      )}
                    </div>
                    {!alreadyLooted ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {heroes.length > 0 && (
                          <select
                            value={effectiveHeroId}
                            onChange={(e) => setTargetHeroId(e.target.value)}
                            className="flex-1 px-2 py-1.5 rounded-lg bg-stone-950 border border-emerald-700/70 text-[11px] text-stone-100"
                          >
                            {heroes.map((h) => (
                              <option key={h.id} value={h.id}>
                                Revisa: {h.name}
                              </option>
                            ))}
                          </select>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            const searcher = heroes.find((h) => h.id === effectiveHeroId) || heroes[0] || null;
                            const res = rollBodyLoot({
                              monsterName: selectedMonsterObj.scaled.name,
                              isBoss: !!selectedMonsterObj.item?.info?.isBoss,
                              isElite: !!selectedMonsterObj.scaled?.isElite,
                              partyLevel,
                              hero: searcher,
                            });
                            setLootedBodies((prev) => {
                              const next = new Set(prev);
                              next.add(selectedMonsterObj.key);
                              return next;
                            });
                            let deliveredTo = '';
                            if (searcher && !res.isEmpty) {
                              if (onDispatchHeroEvent) {
                                onDispatchHeroEvent(searcher.id, {
                                  kind: 'loot',
                                  icon: res.rewardLoot ? '⚔️' : '💰',
                                  title: res.title,
                                  badge: `Botín de ${selectedMonsterObj.scaled.name} · ${res.rarityLabel || 'Común'}`,
                                  narrative: res.text,
                                  goldDelta: res.rewardGold || 0,
                                  items: res.rewardLoot ? [res.rewardLoot] : [],
                                  materials:
                                    res.materialId && res.materialQty > 0
                                      ? [{ id: res.materialId, qty: res.materialQty }]
                                      : [],
                                });
                              } else {
                                if ((res.rewardLoot || res.rewardGold > 0) && onSendLootToHero) {
                                  onSendLootToHero(searcher.id, res.rewardLoot, res.rewardGold);
                                }
                                if (res.materialId && res.materialQty > 0 && onSendMaterialToHero) {
                                  onSendMaterialToHero(searcher.id, res.materialId, res.materialQty);
                                }
                              }
                              deliveredTo = searcher.name;
                            }
                            const matSummary =
                              res.materialId && res.materialQty > 0
                                ? `${res.materialQty}× ${getMaterialById(res.materialId).icon} ${getMaterialById(res.materialId).name}`
                                : '';
                            setBodyLootResults((prev) => ({
                              ...prev,
                              [selectedMonsterObj.key]: {
                                title: res.title,
                                text: res.text,
                                badge: res.rarityLabel,
                                deliveredTo,
                                heroBonusNotes: res.heroBonusNotes || [],
                                matSummary,
                                isEmpty: res.isEmpty,
                              },
                            }));
                            showToast?.(
                              res.isEmpty
                                ? `🔍 ${selectedMonsterObj.scaled.name}: no llevaba nada útil.`
                                : deliveredTo
                                ? `✅ Entregado a ${deliveredTo}: ${res.title}`
                                : `🔍 Hallazgo en ${selectedMonsterObj.scaled.name}: ${res.title}`
                            );
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] cursor-pointer shrink-0"
                        >
                          🔍 Revisar y Entregar
                        </button>
                      </div>
                    ) : lootRes ? (
                      <div className="p-2 rounded-lg bg-black/40 border border-emerald-800/60 space-y-1 text-[11px]">
                        <div className="font-bold text-amber-200">{lootRes.title}</div>
                        <p className="text-stone-200 leading-snug">{lootRes.text}</p>
                        {lootRes.matSummary && (
                          <div className="text-emerald-300 font-bold">🎒 Material: {lootRes.matSummary}</div>
                        )}
                        {lootRes.heroBonusNotes?.length > 0 && (
                          <div className="text-purple-200">
                            {lootRes.heroBonusNotes.map((bn, i) => (
                              <div key={i}>✨ {bn}</div>
                            ))}
                          </div>
                        )}
                        {lootRes.deliveredTo && (
                          <div className="text-emerald-300 font-bold">
                            ✅ Enviado automáticamente a {lootRes.deliveredTo}.
                          </div>
                        )}
                      </div>
                    ) : null}
                  </div>
                );
              })()}
            </div>
          )}

          {/* TARJETA RÁPIDA DE LA TRAMPA CLICADA EN EL TABLERO (▲ !) */}
          {selectedTrapObj && (
            <div
              className={`rounded-2xl p-4 border-2 space-y-2.5 shadow-xl text-xs ${
                selectedTrapObj.disarmed
                  ? 'bg-emerald-950/40 border-emerald-600/70'
                  : 'bg-gradient-to-b from-orange-950/85 to-stone-950 border-orange-400'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-orange-300 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Trampa en Tablero · Casilla {selectedTrapObj.item.coord}
                  </div>
                  <h4 className="font-display text-base font-black text-white mt-0.5">
                    {selectedTrapObj.item.note || selectedTrapObj.rules.name}
                    {selectedTrapObj.disarmed && (
                      <span className="ml-2 text-[10px] px-2 py-0.5 rounded bg-emerald-700 text-white">
                        ✓ DESARMADA
                      </span>
                    )}
                  </h4>
                </div>
                <button
                  onClick={() => setSelectedTrapKey(null)}
                  className="text-xs px-2 py-1 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-300 font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {selectedTrapObj.item.customTrapDesc ? (
                <p className="text-orange-100 leading-snug bg-black/35 p-2.5 rounded-xl border border-orange-800/50">
                  {selectedTrapObj.item.customTrapDesc}
                </p>
              ) : (
                <div className="space-y-1 bg-black/35 p-2.5 rounded-xl border border-orange-800/50 text-stone-200">
                  <p><strong className="text-amber-300">👁️ Detectar:</strong> {selectedTrapObj.rules.detect}</p>
                  <p><strong className="text-sky-300">🔧 Desarmar:</strong> {selectedTrapObj.rules.disarm}</p>
                  <p><strong className="text-red-300">💥 Si se activa:</strong> {selectedTrapObj.rules.effect}</p>
                </div>
              )}

              <button
                onClick={() => toggleDisarmTrap(selectedTrapObj.key)}
                className={`w-full py-2 rounded-xl font-black text-xs cursor-pointer ${
                  selectedTrapObj.disarmed
                    ? 'bg-stone-800 hover:bg-stone-700 text-stone-200'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                }`}
              >
                {selectedTrapObj.disarmed ? '↩️ Reactivar Trampa' : '✓ Marcar como Desarmada / Activada'}
              </button>

              {/* Botón de Material al Desarmar (SOLO si esta trampa otorga materiales) */}
              {selectedTrapObj.disarmed && selectedTrapObj.rules.disarmMaterial && onSendMaterialToHero && heroes.length > 0 && (
                <div className="pt-2 border-t border-emerald-700/50 flex flex-wrap items-center gap-1.5">
                  <select
                    value={effectiveHeroId}
                    onChange={(e) => setTargetHeroId(e.target.value)}
                    className="flex-1 px-2 py-1.5 rounded-lg bg-slate-950 border border-emerald-700/70 text-[11px] text-slate-100"
                  >
                    {heroes.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name} ({h.className})
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => {
                      onSendMaterialToHero(effectiveHeroId, selectedTrapObj.rules.disarmMaterial.id, 1);
                      setSelectedTrapKey(null);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[11px] cursor-pointer"
                  >
                    📦 Dar {selectedTrapObj.rules.disarmMaterial.label}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* PANEL ORGANIZADO EN 3 PESTAÑAS LIMPIAS */}
          <div className="grimoire-panel rounded-2xl p-4 space-y-3.5">
            {/* Encabezado de Sala Seleccionada */}
            <div className="flex items-center justify-between gap-2 border-b border-stone-800 pb-3">
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
                  Sala Seleccionada ({selectedRoomId})
                </div>
                <h4 className="font-display text-base font-bold text-stone-100 flex items-center gap-1.5 truncate">
                  <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                  {selectedRoomObj ? selectedRoomObj.name : 'Pasillos'}
                </h4>
              </div>
              <button
                onClick={() => toggleRevealRoom(selectedRoomId)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border flex items-center gap-1 cursor-pointer shrink-0 ${
                  revealedRooms.has(selectedRoomId)
                    ? 'bg-emerald-800 border-emerald-400 text-white'
                    : 'bg-stone-900 border-stone-700 text-stone-300 hover:border-emerald-500'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {revealedRooms.has(selectedRoomId) ? 'Revelada' : 'Abrir Sala'}
              </button>
            </div>

            {/* Selector de 3 Pestañas del Panel DM */}
            <div className="grid grid-cols-3 gap-1.5 bg-slate-950/90 p-1 rounded-xl border border-slate-800 text-[11px] font-bold">
              <button
                onClick={() => setRightTab('setup')}
                className={`py-1.5 rounded-lg cursor-pointer transition ${
                  rightTab === 'setup'
                    ? 'bg-amber-500 text-slate-950 shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                📍 Sala ({roomItems.length})
              </button>
              <button
                onClick={() => setRightTab('actions')}
                className={`py-1.5 rounded-lg cursor-pointer transition ${
                  rightTab === 'actions'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                🎲 Eventos
              </button>
              <button
                onClick={() => setRightTab('notes')}
                className={`py-1.5 rounded-lg cursor-pointer transition ${
                  rightTab === 'notes'
                    ? 'bg-purple-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                🗺️ Notas ({(currentMap.notes || []).length})
              </button>
            </div>

            {/* ==================== SUB-TAB 1: SALA COMPLETA (HISTORIA + TRIGGERS + PIEZAS + RESULTADO) ==================== */}
            {rightTab === 'setup' && (() => {
              const roomTriggers = buildRoomTriggers(currentMap, selectedRoomId, roomItems);
              return (
              <div className="space-y-3">
                {/* 1. HISTORIA / ESCENA O PANEL DE PASILLOS CON VIDA */}
                {selectedRoomId === 'CORRIDOR' ? (
                  <div className="p-3.5 rounded-xl bg-sky-950/30 border border-sky-500/45 space-y-2.5">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-sky-300">
                      🧱 Pasillos con Vida (Acciones para que no sea solo caminar)
                    </div>
                    <p className="text-xs text-slate-300 leading-snug">
                      Cuando los héroes avancen por corredores largos o duden en un cruce, dispara un suceso de pasillo para mantener la tensión:
                    </p>
                    <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                      <button
                        onClick={() => triggerContextualRoomEvent('corridor')}
                        className="py-2 px-2.5 rounded-lg bg-purple-700 hover:bg-purple-600 text-white font-bold cursor-pointer"
                      >
                        🕯️ Suceso de Pasillo
                      </button>
                      <button
                        onClick={() => {
                          const h = generateHintCard(currentMap.biomeId || 'catacumbas');
                          setRoomDiscovery({
                            source: `Cruce de Pasillo · ${h.biomeName}`,
                            title: `${h.biomeIcon} ${h.title}`,
                            badge: 'Pista de Pasillo',
                            text: `“${h.clue}” | ✓ Ventaja: ${h.reward} | ⚠️ Riesgo: ${h.consequence}`,
                          });
                        }}
                        className="py-2 px-2.5 rounded-lg bg-sky-700 hover:bg-sky-600 text-white font-bold cursor-pointer"
                      >
                        🔍 Pista de Cruce
                      </button>
                      <button
                        onClick={() =>
                          setRoomDiscovery({
                            source: 'Pasillo · Escuchar tras la Puerta',
                            title: '👂 Escuchar tras la Puerta (Prueba D20: Mente CD 12)',
                            badge: 'Acción Táctica · 1 Héroe junto a puerta cerrada',
                            text: 'El héroe pega el oído a una puerta cerrada y tira 1D20 + su Pilar de Mente (CD 12). • Si SUPERA (12 o más): el DM le dice cuántos enemigos escucha dentro y el grupo ataca con Ventaja al abrir. • Si FALLA por 5 o más (7 o menos): hace ruido y los enemigos se preparan (+1 al Reloj del Caos).',
                          })
                        }
                        className="py-2 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-amber-200 font-bold cursor-pointer"
                      >
                        👂 Escuchar Puerta
                      </button>
                      <button
                        onClick={() =>
                          setRoomDiscovery({
                            source: 'Pasillo · Ladrillo Suelto',
                            title: '🧱 Alijo Oculto en el Muro',
                            badge: 'Hallazgo',
                            text: 'Mente MEN CD 12: tras un ladrillo flojo encuentran 15 MO y 1 Venda de Campaña (+1 PC).',
                            rewardGold: 15,
                            rewardLoot: {
                              name: 'Venda de Campaña (+1 PC)',
                              type: 'Poción',
                              rarity: 'comun',
                              dice: '+1 PC',
                              special: 'Restaura 1 PC en cualquier momento.',
                              restriction: 'Todas las clases',
                            },
                          })
                        }
                        className="py-2 px-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                      >
                        🧱 Alijo en Muro
                      </button>
                    </div>
                  </div>
                ) : currentMap.storyBeats?.[selectedRoomId] ? (
                  <div className="p-3.5 rounded-xl bg-amber-950/35 border-l-4 border-amber-400 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-extrabold uppercase tracking-widest text-amber-300">
                      <span className="flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5" /> {currentMap.storyBeats[selectedRoomId].title}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-200">
                        {currentMap.storyBeats[selectedRoomId].stage}
                      </span>
                    </div>
                    <p className="font-lore text-sm italic text-amber-100 leading-relaxed">
                      “{currentMap.storyBeats[selectedRoomId].readAloud}”
                    </p>
                    {currentMap.storyBeats[selectedRoomId].dmTip && (
                      <div className="text-[11px] text-sky-200 bg-slate-950/75 p-2 rounded-lg border border-sky-500/30">
                        <strong>🔒 Guía DM:</strong> {currentMap.storyBeats[selectedRoomId].dmTip}
                      </div>
                    )}
                  </div>
                ) : selectedRoomId === 'R14' && currentMap.readAloudIntro ? (
                  <div className="p-3 rounded-xl bg-amber-950/25 border-l-4 border-amber-400 space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-amber-400 flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5" /> Historia de Inicio (Leer en Voz Alta):
                    </div>
                    <p className="font-lore text-sm italic text-amber-100 leading-relaxed">
                      “{currentMap.readAloudIntro}”
                    </p>
                  </div>
                ) : null}

                {/* 2. DISPARADORES Y EVENTOS ESPECÍFICOS DE ESTA SALA (SOLO LOS QUE APLICAN AQUÍ) */}
                {roomTriggers.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300 flex items-center justify-between">
                      <span>🎬 Eventos y Reglas Activas en {selectedRoomId} ({roomTriggers.length})</span>
                      <span className="text-slate-400 font-normal">Solo lo que ocurre aquí</span>
                    </div>
                    {roomTriggers.map((tr) => (
                      <div key={tr.id} className={`p-3 rounded-xl border text-xs space-y-1.5 ${tr.color}`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-white flex items-center gap-1.5">
                            <span>{tr.icon}</span> {tr.title}
                          </span>
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase shrink-0 ${tr.badgeColor}`}>
                            {tr.badge}
                          </span>
                        </div>
                        <div className="text-[11px] leading-snug text-slate-200">
                          <strong className="text-amber-300">⏱️ CUÁNDO:</strong> {tr.when}
                        </div>
                        <div className="text-[11px] leading-snug text-slate-200">
                          <strong className="text-emerald-300">🎯 PARA QUÉ / EFECTO:</strong> {tr.purpose}
                        </div>
                        {tr.actionType === 'puzzle' && (
                          <div className="pt-1">
                            <button
                              onClick={() => setPuzzleOpen((v) => !v)}
                              className="px-2.5 py-1.5 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-bold text-[11px] cursor-pointer"
                            >
                              {tr.actionLabel}
                            </button>
                          </div>
                        )}
                        {false && tr.rewardMaterial && onSendMaterialToHero && heroes.length > 0 && (
                          <div className="pt-1.5 flex flex-wrap items-center gap-1.5 border-t border-white/10">
                            <select
                              value={effectiveHeroId}
                              onChange={(e) => setTargetHeroId(e.target.value)}
                              className="flex-1 px-2 py-1 rounded-lg bg-slate-950 border border-amber-700/60 text-[11px] text-slate-100"
                            >
                              {heroes.map((h) => (
                                <option key={h.id} value={h.id}>
                                  Para: {h.name}
                                </option>
                              ))}
                            </select>
                            <button
                              onClick={() => onSendMaterialToHero(effectiveHeroId, tr.rewardMaterial.id, tr.rewardMaterial.qty)}
                              className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[11px] cursor-pointer shrink-0"
                            >
                              {tr.rewardMaterial.label}
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Selector Inline de Puzzle (se despliega aquí mismo sin cambiar de pestaña) */}
                {puzzleOpen && (
                  <div className="p-3 rounded-xl bg-fuchsia-950/40 border border-fuchsia-500/60 space-y-2 text-xs">
                    <div className="font-bold text-fuchsia-200 flex items-center justify-between">
                      <span>🧩 Enviar Puzzle de {selectedRoomId} al Celular</span>
                      <button
                        onClick={() => setPuzzleOpen(false)}
                        className="text-[10px] text-slate-400 hover:text-white cursor-pointer"
                      >
                        Cerrar
                      </button>
                    </div>
                    {heroes.length === 0 ? (
                      <p className="text-[11px] text-slate-400">Crea al menos un héroe para mandarle un puzzle.</p>
                    ) : (
                      <>
                        <select
                          value={effectiveHeroId}
                          onChange={(e) => setTargetHeroId(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-fuchsia-700/60 text-slate-100"
                        >
                          {heroes.map((h) => (
                            <option key={h.id} value={h.id}>
                              Resolverá: {h.name} ({h.className})
                            </option>
                          ))}
                        </select>
                        <select
                          value={selectedPuzzleId}
                          onChange={(e) => setSelectedPuzzleId(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100"
                        >
                          <option value="random">🎲 Procedural Aleatorio</option>
                          <option value="timing_bar">✂️ Precisión en Movimiento (Trampa)</option>
                          <option value="dial_lock">🔐 Bóveda Numérica</option>
                          <option value="memory_runes">🧠 Memoria de Runas (Simón Dice)</option>
                          <option value="balance_scales">⚖️ Balanza de Reliquias</option>
                          <option value="sequence">✨ Sello Lógico de 4 Runas</option>
                          <option value="riddle">🗣️ Acertijo Oscuro</option>
                        </select>
                        <button
                          onClick={sendPuzzleToHeroPhone}
                          className="w-full py-2 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-black cursor-pointer"
                        >
                          📲 Mandar Puzzle Ahora al Celular
                        </button>
                      </>
                    )}
                  </div>
                )}

                {puzzleSentToast && (
                  <div className="p-2 rounded-xl bg-fuchsia-800/90 border border-fuchsia-400 text-white text-xs font-bold text-center">
                    {puzzleSentToast}
                  </div>
                )}

                {/* Resultado en Vivo (Examinar mueble, Tesoro, Pista o Evento — CON STATS DE MONSTRUO INVOCADO) */}
                {roomDiscovery && (() => {
                  const spawn = detectSpawnable(roomDiscovery, currentMap);
                  const discTxtLow = `${roomDiscovery.title || ''} ${roomDiscovery.text || ''}`.toLowerCase();
                  const spawnedMonsterId = !roomDiscovery.isBodyLoot
                    ? (spawn.monsterType && PIECE_TYPES[spawn.monsterType]?.monsterId) ||
                      (discTxtLow.includes('araña') ? 'arana_gigante' : null)
                    : null;
                  const spawnedBase = spawnedMonsterId ? MONSTERS.find((m) => m.id === spawnedMonsterId) : null;
                  const spawnedScaled = spawnedBase
                    ? scaleMonster(spawnedBase, partyLevel, 4, false, false, isSurvivalMode)
                    : null;
                  return (
                    <div className="p-3.5 rounded-xl bg-emerald-950/40 border-2 border-emerald-500/70 space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-700 text-white">
                          {roomDiscovery.source} · {roomDiscovery.badge}
                        </span>
                        <button
                          onClick={() => setRoomDiscovery(null)}
                          className="text-slate-400 hover:text-white text-[11px] font-bold cursor-pointer"
                        >
                          Cerrar ✕
                        </button>
                      </div>
                      <div className="font-display font-bold text-sm text-amber-200">{roomDiscovery.title}</div>
                      <p className="text-slate-200 leading-snug">{roomDiscovery.text}</p>
                      {spawnedScaled && (
                        <div className="p-2.5 rounded-xl bg-rose-950/55 border border-rose-500/60 space-y-1 text-[11px]">
                          <div className="flex items-center justify-between font-black text-rose-200">
                            <span>👹 {spawnedScaled.name} (Nv.{partyLevel})</span>
                            <span className="text-emerald-300">+{spawnedScaled.scaledXP} XP</span>
                          </div>
                          <div className="font-mono text-amber-200 font-bold">
                            MOV {spawnedScaled.mov} · AT {spawnedScaled.scaledAt} DC · DEF {spawnedScaled.scaledDef} DC · PC {spawnedScaled.scaledPC} · PM {spawnedScaled.pm} · CD {spawnedScaled.saveDC}
                          </div>
                          {spawnedScaled.activeAbilities?.[0] && (
                            <div className="text-rose-100 leading-snug">⚡ {spawnedScaled.activeAbilities[0]}</div>
                          )}
                        </div>
                      )}
                      {(spawn.monsterType || spawn.trapType) && (
                        <div className="pt-2 border-t border-emerald-800/60 flex flex-wrap gap-1.5">
                          {spawn.monsterType && (
                            <button
                              onClick={() => spawnDynamicPiece(spawn.monsterType, `${spawn.monsterLabel} (Evento)`)}
                              className="flex-1 py-1.5 px-2.5 rounded-lg bg-rose-700 hover:bg-rose-600 text-white font-black text-[11px] cursor-pointer"
                            >
                              👹 Poner {spawn.monsterLabel} en Tablero
                            </button>
                          )}
                          {spawn.trapType && (
                            <button
                              onClick={() => spawnDynamicPiece(spawn.trapType, roomDiscovery.title, roomDiscovery.text)}
                              className="flex-1 py-1.5 px-2.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-black text-[11px] cursor-pointer"
                            >
                              ▲ Poner Trampa en Tablero
                            </button>
                          )}
                        </div>
                      )}
                      {(roomDiscovery.rewardLoot || roomDiscovery.rewardGold > 0) && onSendLootToHero && heroes.length > 0 && (
                        <div className="pt-2 border-t border-emerald-800/60 flex flex-wrap items-center gap-2">
                          <select
                            value={effectiveHeroId}
                            onChange={(e) => setTargetHeroId(e.target.value)}
                            className="flex-1 px-2 py-1.5 rounded-lg bg-slate-950 border border-emerald-700 text-xs text-slate-100"
                          >
                            {heroes.map((h) => (
                              <option key={h.id} value={h.id}>
                                {h.name} ({h.className})
                              </option>
                            ))}
                          </select>
                          <button
                            onClick={() => {
                              onSendLootToHero(effectiveHeroId, roomDiscovery.rewardLoot, roomDiscovery.rewardGold);
                              setRoomDiscovery(null);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-1 cursor-pointer"
                          >
                            <Gift className="w-3.5 h-3.5" /> Mandar Botín
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* 3. Notas Especiales y Recompensas de Esta Sala */}
                {roomNotes.length > 0 && (
                  <div className="space-y-2">
                    {roomNotes.map((n) => (
                      <div key={n.code} className="p-3 rounded-xl bg-purple-950/35 border border-purple-500/50 text-xs space-y-2">
                        <div className="font-bold text-amber-300 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" /> [{n.code}] {n.title}
                        </div>
                        <p className="text-slate-200 leading-relaxed">{n.text}</p>
                        {n.rewards && n.rewards.length > 0 && (
                          <div className="pt-2 border-t border-purple-800/60 space-y-1.5">
                            {heroes.length > 0 && (
                              <select
                                value={effectiveHeroId}
                                onChange={(e) => setTargetHeroId(e.target.value)}
                                className="w-full px-2 py-1 rounded-lg bg-slate-950 border border-purple-700/70 text-[11px] text-slate-100"
                              >
                                {heroes.map((h) => (
                                  <option key={h.id} value={h.id}>
                                    Enviar hallazgo a: {h.name} ({h.className})
                                  </option>
                                ))}
                              </select>
                            )}
                            <div className="flex flex-wrap gap-1.5">
                              {n.rewards.map((rw, rIdx) => (
                                <button
                                  key={rIdx}
                                  onClick={() => {
                                    if (rw.xp && onAwardXP) {
                                      onAwardXP(rw.xp);
                                    } else if (onSendLootToHero && effectiveHeroId) {
                                      onSendLootToHero(effectiveHeroId, rw.loot || null, rw.gold || 0);
                                    }
                                  }}
                                  disabled={!rw.xp && heroes.length === 0}
                                  className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-black text-[11px] flex items-center gap-1 cursor-pointer"
                                >
                                  <Gift className="w-3.5 h-3.5" />
                                  {rw.xp ? `Repartir ${rw.label}` : `Mandar ${rw.label}`}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* 4. Montaje Separado por Categoría (Monstruos / Muebles / Puertas y Trampas) */}
                {roomItems.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">No hay piezas en esta sala.</p>
                ) : (
                  <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                    {/* 1) Monstruos */}
                    {roomItems.filter((it) => it.info?.monsterId).length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-black uppercase tracking-wider text-rose-400">
                          👹 Monstruos (toca para ver stats / vida)
                        </div>
                        {roomItems
                          .filter((it) => it.info?.monsterId)
                          .map((it, idx) => {
                            const mKey = getMonsterKey(it);
                            const isDead = quickHP[mKey] !== undefined && quickHP[mKey] <= 0;
                            const isSel = selectedMonsterKey === mKey;
                            return (
                              <button
                                key={idx}
                                onClick={() => {
                                  setSelectedTrapKey(null);
                                  setSelectedMonsterKey(mKey);
                                }}
                                className={`w-full text-left p-2.5 rounded-xl border text-xs flex items-center justify-between gap-2 cursor-pointer transition ${
                                  isSel
                                    ? 'bg-rose-950/70 border-amber-400'
                                    : isDead
                                    ? 'bg-slate-950/60 border-slate-800 opacity-55'
                                    : 'bg-rose-950/25 border-rose-900/50 hover:border-amber-500'
                                }`}
                              >
                                <div className="min-w-0">
                                  <span
                                    className="inline-block px-1.5 py-0.5 rounded text-[10px] font-black text-white mr-1.5"
                                    style={{ backgroundColor: isDead ? '#57534e' : it.info?.fill }}
                                  >
                                    {it.info?.code}
                                  </span>
                                  <strong className={isDead ? 'line-through text-slate-500' : 'text-slate-100'}>
                                    {it.label || it.note || it.info?.label}
                                  </strong>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <span className={`text-[10px] font-bold ${isDead ? 'text-rose-400' : 'text-emerald-400'}`}>
                                    {isDead ? '💀' : '🎯 Stats'}
                                  </span>
                                  <span className="font-mono font-bold text-amber-400">{it.coord}</span>
                                </div>
                              </button>
                            );
                          })}
                      </div>
                    )}

                    {/* 2B) Alertas Dinámicas de Rasgos de Personalidad (Quirks) del Grupo en Esta Sala */}
                    {roomQuirkAlerts.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-black uppercase tracking-wider text-purple-300">
                          🎭 Manías y Rasgos Activos Aquí ({roomQuirkAlerts.length})
                        </div>
                        {roomQuirkAlerts.map((qa) => {
                          const qKey = `${selectedMapId}-${selectedRoomId}-${qa.key}`;
                          const done = !!triggeredQuirks[qKey];
                          return (
                            <div
                              key={qa.key}
                              className={`p-2.5 rounded-xl border text-xs space-y-1 transition ${
                                done
                                  ? 'bg-stone-950/60 border-stone-800 opacity-60'
                                  : qa.urgent
                                  ? 'bg-purple-950/35 border-purple-500/70'
                                  : 'bg-slate-900/70 border-purple-800/50'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-purple-200">
                                  {qa.icon} {qa.heroName} · {qa.quirkName}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setTriggeredQuirks((prev) => ({ ...prev, [qKey]: !prev[qKey] }));
                                    if (!done) {
                                      showToast?.(`🎭 Manía activada (${qa.heroName}): ${qa.trigger}`);
                                    }
                                  }}
                                  className={`px-2 py-0.5 rounded-lg text-[10px] font-black cursor-pointer shrink-0 ${
                                    done
                                      ? 'bg-stone-800 text-stone-400'
                                      : 'bg-purple-600 hover:bg-purple-500 text-white'
                                  }`}
                                >
                                  {done ? '✓ Resuelta' : '⚡ Activar'}
                                </button>
                              </div>
                              <p className="text-[11px] text-amber-100 leading-snug">{qa.trigger}</p>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* 2) Muebles Interactivos (Examinar muestra resultado aquí mismo!) */}
                    {roomItems.filter((it) => it.info?.furnitureKey).length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-black uppercase tracking-wider text-amber-400">
                          🪑 Muebles (toca Examinar sin salir de esta vista)
                        </div>
                        {roomItems
                          .filter((it) => it.info?.furnitureKey)
                          .map((it, idx) => (
                            <div
                              key={idx}
                              className="p-2.5 rounded-xl bg-amber-950/20 border border-amber-900/50 text-xs flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <strong className="text-slate-100">{it.info?.label}</strong>
                                {(it.w > 1 || it.h > 1) && (
                                  <span className="text-sky-300 text-[10px] ml-1">({it.w}×{it.h})</span>
                                )}
                                <span className="font-mono text-[11px] text-amber-400 ml-1.5">{it.coord}</span>
                                {it.note && <div className="text-[10px] text-amber-300/90 truncate">★ {it.note}</div>}
                              </div>
                              <button
                                onClick={() => examineFurnitureHere(it.info.furnitureKey)}
                                className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[10px] font-black cursor-pointer shrink-0"
                              >
                                🪑 Examinar
                              </button>
                            </div>
                          ))}
                      </div>
                    )}

                    {/* 3) Puertas, Trampas y Estructura */}
                    {roomItems.filter((it) => !it.info?.monsterId && !it.info?.furnitureKey).length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-black uppercase tracking-wider text-sky-400">
                          🚪 Puertas, Trampas y Estructura
                        </div>
                        {roomItems
                          .filter((it) => !it.info?.monsterId && !it.info?.furnitureKey)
                          .map((it, idx) => {
                            const isTrap = it.type === 'trap_pit' || it.type === 'trap_spear';
                            const tKey = isTrap ? getTrapKey(it) : null;
                            const isDisarmed = tKey && disarmedTraps.has(tKey);
                            return (
                              <div
                                key={idx}
                                onClick={() => {
                                  if (tKey) {
                                    setSelectedMonsterKey(null);
                                    setSelectedTrapKey(tKey);
                                  }
                                }}
                                className={`p-2 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                                  isTrap
                                    ? isDisarmed
                                      ? 'bg-emerald-950/30 border-emerald-800/60 cursor-pointer'
                                      : 'bg-orange-950/35 border-orange-600/60 cursor-pointer hover:border-amber-400'
                                    : 'bg-slate-900/80 border-slate-800'
                                }`}
                              >
                                <div className="min-w-0">
                                  <span
                                    className="inline-block px-1.5 py-0.5 rounded text-[10px] font-black text-white mr-1.5"
                                    style={{ backgroundColor: isDisarmed ? '#15803d' : it.info?.fill }}
                                  >
                                    {it.info?.code}
                                  </span>
                                  <strong className={isDisarmed ? 'line-through text-slate-400' : 'text-slate-100'}>
                                    {it.label || it.info?.label}
                                  </strong>
                                  {it.edge && (
                                    <span className="text-amber-300 text-[10px] ml-1">[Muro {it.edge}]</span>
                                  )}
                                  {isTrap && (
                                    <span className="ml-1.5 text-[10px] font-bold text-orange-300">
                                      {isDisarmed ? '✓ Desarmada' : '▲ Ver qué hace'}
                                    </span>
                                  )}
                                </div>
                                <span className="font-mono font-bold text-amber-400 shrink-0">{it.coord}</span>
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                )}

              </div>
              );
            })()}

            {/* ==================== SUB-TAB 2: EVENTOS Y ACCIONES DEL DM ==================== */}
            {rightTab === 'actions' && (
              <div className="space-y-3">
                <p className="text-[11px] text-slate-400">
                  Dispara eventos, tesoros, giros o puzzles en el momento adecuado de la partida:
                </p>

                <div className="space-y-2">
                  {[
                    {
                      label: '💎 Robar Tesoro (Mazo Único)',
                      when: 'Cuándo: un héroe gasta su acción en Buscar Tesoro (sin enemigos visibles).',
                      does: 'Incluye Oro, Pócimas, Equipo detallado, Trampas, Monstruos Errantes, Eventos y Guaridas.',
                      cls: 'bg-emerald-950/60 hover:bg-emerald-900/70 border-emerald-600/60 text-emerald-200',
                      onClick: drawV7Treasure,
                    },
                    {
                      label: '✨ Evento de Sala',
                      when: 'Cuándo: al entrar a una sala clave o cuando el Reloj del Caos llega a 10.',
                      does: 'Saca un suceso contextual coherente con la misión oficial o bioma actual.',
                      cls: 'bg-purple-950/60 hover:bg-purple-900/70 border-purple-600/60 text-purple-200',
                      onClick: () => triggerContextualRoomEvent('room'),
                    },
                    {
                      label: '🕯️ Evento de Pasillo',
                      when: 'Cuándo: al cruzar un pasillo largo o tras 2 turnos tranquilos sin combate.',
                      does: 'Genera patrullas, rastros, trampas ligeras o tensión ambiental de corredor.',
                      cls: 'bg-stone-900/90 hover:bg-stone-800 border-stone-600 text-amber-200',
                      onClick: () => triggerContextualRoomEvent('corridor'),
                    },
                    {
                      label: '🔥 Giro Épico',
                      when: 'Cuándo: 1–2 veces por misión en salas importantes o contra el Jefe.',
                      does: 'Añade puertas con puzzle, cofres mímicos, NPCs o terreno interactivo sin alterar el mapa oficial.',
                      cls: 'bg-gradient-to-r from-amber-950/80 to-rose-950/80 hover:from-amber-900 hover:to-rose-900 border-amber-500/70 text-amber-100',
                      onClick: triggerEpicSceneTwist,
                    },
                    {
                      label: '🎁 Dar Botín Manual',
                      when: 'Cuándo: recompensa especial del libro de misiones o hallazgo narrativo.',
                      does: 'Abre el selector para enviar oro o equipo directo al celular de un héroe.',
                      cls: quickSendOpen
                        ? 'bg-amber-500 text-black border-amber-300'
                        : 'bg-amber-950/50 hover:bg-amber-900/60 border-amber-700/70 text-amber-200',
                      onClick: () => setQuickSendOpen((v) => !v),
                    },
                    {
                      label: '🧙 Invocar NPC en Sala',
                      when: 'Cuándo: quieres añadir un encuentro narrativo o rescate improvisado.',
                      does: 'Coloca un NPC en la sala actual con mini-misión (+1 Ficha de Reputación).',
                      cls: 'bg-sky-950/60 hover:bg-sky-900/70 border-sky-600/60 text-sky-200',
                      onClick: spawnNpcQuestInRoom,
                    },
                    {
                      label: '🧩 Puzzle al Celular',
                      when: 'Cuándo: puerta sellada por runas, cofre con candado o mecanismo antiguo.',
                      does: 'Envía un minijuego interactivo en vivo al celular del héroe elegido.',
                      cls: puzzleOpen
                        ? 'bg-fuchsia-500 text-black border-fuchsia-300'
                        : 'bg-fuchsia-950/50 hover:bg-fuchsia-900/60 border-fuchsia-600/60 text-fuchsia-200',
                      onClick: () => setPuzzleOpen((v) => !v),
                    },
                  ].map((btn) => (
                    <button
                      key={btn.label}
                      type="button"
                      onClick={btn.onClick}
                      className={`w-full p-2.5 rounded-xl border text-left transition cursor-pointer space-y-0.5 ${btn.cls}`}
                    >
                      <div className="font-black text-xs">{btn.label}</div>
                      <div className="text-[10px] opacity-90 leading-snug">{btn.when}</div>
                      <div className="text-[10px] opacity-75 leading-snug">{btn.does}</div>
                    </button>
                  ))}
                </div>

                {puzzleSentToast && (
                  <div className="p-2.5 rounded-xl bg-fuchsia-800/90 border border-fuchsia-400 text-white text-xs font-bold text-center">
                    {puzzleSentToast}
                  </div>
                )}

                {puzzleOpen && (
                  <div className="p-3 rounded-xl bg-fuchsia-950/35 border border-fuchsia-600/60 space-y-2 text-xs">
                    <div className="font-bold text-fuchsia-300 flex items-center justify-between">
                      <span>🧩 Mandar Puzzle Interactivo al Celular</span>
                      <button
                        onClick={() => setPuzzleOpen(false)}
                        className="text-[10px] text-stone-400 hover:text-white cursor-pointer"
                      >
                        Cerrar
                      </button>
                    </div>
                    {heroes.length === 0 ? (
                      <p className="text-[11px] text-stone-400">Crea al menos un héroe para mandarle un puzzle.</p>
                    ) : (
                      <>
                        <select
                          value={effectiveHeroId}
                          onChange={(e) => setTargetHeroId(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-stone-950 border border-fuchsia-700/60 text-stone-100"
                        >
                          {heroes.map((h) => (
                            <option key={h.id} value={h.id}>
                              Resolverá: {h.name} ({h.className})
                            </option>
                          ))}
                        </select>
                        <select
                          value={selectedPuzzleId}
                          onChange={(e) => setSelectedPuzzleId(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-stone-950 border border-stone-700 text-stone-100"
                        >
                          <option value="random">🎲 Procedural Aleatorio (Infinito y Difícil)</option>
                          <option value="timing_bar">✂️ Precisión en Movimiento (Trampa)</option>
                          <option value="dial_lock">🔐 Bóveda Numérica Procedural</option>
                          <option value="memory_runes">🧠 Memoria de 5-6 Runas (Simón Dice)</option>
                          <option value="balance_scales">⚖️ Balanza de Reliquias Procedural</option>
                          <option value="sequence">✨ Sello Lógico de 4 Runas</option>
                          <option value="riddle">🗣️ Acertijo Oscuro Difícil</option>
                        </select>
                        <button
                          onClick={sendPuzzleToHeroPhone}
                          className="w-full py-2 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-black cursor-pointer"
                        >
                          📲 Mandar Puzzle Ahora al Celular
                        </button>
                      </>
                    )}
                  </div>
                )}

                {/* Resultado Activo (con botón 1 clic para Mandar Botín, Invocar Monstruo o Colocar Trampa en el Tablero) */}
                {roomDiscovery ? (
                  (() => {
                    const spawn = roomDiscovery.isBodyLoot
                      ? { monsterType: null, trapType: null }
                      : detectSpawnable(roomDiscovery, currentMap);
                    return (
                      <div className="p-3.5 rounded-xl bg-emerald-950/35 border-2 border-emerald-500/70 space-y-2.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-700 text-white">
                            {roomDiscovery.source} · {roomDiscovery.badge}
                          </span>
                          <button
                            onClick={() => setRoomDiscovery(null)}
                            className="text-stone-400 hover:text-white text-[11px] font-bold cursor-pointer"
                          >
                            Cerrar
                          </button>
                        </div>
                        <div className="font-display font-bold text-sm text-amber-200">{roomDiscovery.title}</div>
                        <p className="text-stone-200 leading-snug">{roomDiscovery.text}</p>
                        {roomDiscovery.heroBonusNotes?.length > 0 && (
                          <div className="p-2 rounded-lg bg-purple-950/50 border border-purple-500/60 text-[11px] text-purple-200 space-y-0.5">
                            {roomDiscovery.heroBonusNotes.map((bn, bi) => (
                              <div key={bi}>✨ <strong>Bono aplicado:</strong> {bn}</div>
                            ))}
                          </div>
                        )}
                        {roomDiscovery.materialId && roomDiscovery.materialQty > 0 && (() => {
                          const matObj = getMaterialById(roomDiscovery.materialId);
                          return (
                            <div className="text-[11px] font-bold text-emerald-300">
                              🎒 Material incluido: {roomDiscovery.materialQty}× {matObj.icon} {matObj.name}
                            </div>
                          );
                        })()}

                        {/* Invocar Monstruo o Trampa directamente en el tablero */}
                        {(spawn.monsterType || spawn.trapType) && (
                          <div className="pt-2 border-t border-emerald-800/60 flex flex-wrap gap-1.5">
                            {spawn.monsterType && (
                              <button
                                onClick={() =>
                                  spawnDynamicPiece(
                                    spawn.monsterType,
                                    `${spawn.monsterLabel} (Evento)`
                                  )
                                }
                                className="flex-1 py-1.5 px-2.5 rounded-lg bg-red-700 hover:bg-red-600 text-white font-black text-[11px] cursor-pointer"
                              >
                                👹 Poner {spawn.monsterLabel} en Tablero
                              </button>
                            )}
                            {spawn.trapType && (
                              <button
                                onClick={() =>
                                  spawnDynamicPiece(
                                    spawn.trapType,
                                    roomDiscovery.title,
                                    roomDiscovery.text
                                  )
                                }
                                className="flex-1 py-1.5 px-2.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-black text-[11px] cursor-pointer"
                              >
                                ▲ Poner Trampa en Tablero
                              </button>
                            )}
                          </div>
                        )}

                        {roomDiscovery.alreadyDeliveredTo && (
                          <div className="p-2 rounded-lg bg-emerald-900/50 border border-emerald-500/70 text-[11px] font-bold text-emerald-200">
                            ✅ Enviado automáticamente a la mochila de {roomDiscovery.alreadyDeliveredTo}.
                          </div>
                        )}

                        {/* Enviar Botín / Oro / Material al Celular del Héroe */}
                        {!roomDiscovery.alreadyDeliveredTo && (roomDiscovery.rewardLoot || roomDiscovery.rewardGold > 0 || (roomDiscovery.materialId && roomDiscovery.materialQty > 0)) && onSendLootToHero && (
                          <div className="pt-2 border-t border-emerald-800/60 flex flex-wrap items-center gap-2">
                            {heroes.length === 0 ? (
                              <span className="text-[11px] text-amber-300">
                                Crea al menos un héroe para enviarle este botín.
                              </span>
                            ) : (
                              <>
                                <select
                                  value={effectiveHeroId}
                                  onChange={(e) => setTargetHeroId(e.target.value)}
                                  className="flex-1 px-2 py-1.5 rounded-lg bg-stone-950 border border-emerald-700 text-xs text-stone-100"
                                >
                                  {heroes.map((h) => (
                                    <option key={h.id} value={h.id}>
                                      {h.name} ({h.className})
                                    </option>
                                  ))}
                                </select>
                                <button
                                  onClick={() => {
                                    if (roomDiscovery.rewardLoot || roomDiscovery.rewardGold) {
                                      onSendLootToHero(
                                        effectiveHeroId,
                                        roomDiscovery.rewardLoot,
                                        roomDiscovery.rewardGold
                                      );
                                    }
                                    if (roomDiscovery.materialId && roomDiscovery.materialQty > 0 && onSendMaterialToHero) {
                                      onSendMaterialToHero(
                                        effectiveHeroId,
                                        roomDiscovery.materialId,
                                        roomDiscovery.materialQty
                                      );
                                    }
                                    setRoomDiscovery(null);
                                  }}
                                  className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-black text-xs flex items-center gap-1 cursor-pointer"
                                >
                                  <Gift className="w-3.5 h-3.5" /> Mandar a Inventario
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()
                ) : (
                  <p className="text-xs text-stone-400 text-center py-3 bg-stone-950/60 rounded-xl border border-stone-800">
                    Pulsa un botón arriba para sacar un Tesoro, Evento de Sala o Pasillo. Si aparece un monstruo o trampa, podrás ponerlo en el tablero en 1 clic.
                  </p>
                )}

                {/* Envío Rápido de Armas, Pociones, Pergaminos, Accesorios u Oro */}
                {quickSendOpen && (
                  <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-600/60 space-y-2 text-xs">
                    <div className="font-bold text-amber-300 flex items-center justify-between">
                      <span>🎁 Enviar rápido al celular de un Héroe</span>
                      <button
                        onClick={() => setQuickSendOpen(false)}
                        className="text-[10px] text-stone-400 hover:text-white cursor-pointer"
                      >
                        Cerrar
                      </button>
                    </div>
                    {heroes.length === 0 ? (
                      <p className="text-[11px] text-stone-400">Crea al menos un héroe en Forja y Hojas.</p>
                    ) : (
                      <>
                        <select
                          value={effectiveHeroId}
                          onChange={(e) => setTargetHeroId(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-stone-950 border border-amber-700/60 text-stone-100"
                        >
                          {heroes.map((h) => (
                            <option key={h.id} value={h.id}>
                              Para: {h.name} ({h.className})
                            </option>
                          ))}
                        </select>
                        <div className="flex flex-wrap gap-1">
                          {['Todos', 'Arma', 'Armadura', 'Poción', 'Pergamino', 'Accesorio', 'Artefacto'].map((cat) => (
                            <button
                              key={cat}
                              onClick={() => {
                                setQuickCat(cat);
                                const first = DIGITAL_LOOT_CATALOG.find(
                                  (it) => cat === 'Todos' || it.type === cat
                                );
                                if (first) setQuickLootId(first.id);
                              }}
                              className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                                quickCat === cat
                                  ? 'bg-amber-500 text-black'
                                  : 'bg-stone-900 text-stone-300 border border-stone-700'
                              }`}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>
                        <div className="flex gap-1.5">
                          <select
                            value={quickLootId}
                            onChange={(e) => setQuickLootId(e.target.value)}
                            className="flex-1 px-2 py-1.5 rounded-lg bg-stone-950 border border-stone-700 text-stone-100 text-[11px]"
                          >
                            {DIGITAL_LOOT_CATALOG.filter(
                              (it) => quickCat === 'Todos' || it.type === quickCat
                            ).map((it) => (
                              <option key={it.id} value={it.id}>
                                [{getRarityMeta(it.rarity).name}] {it.name} {it.dice ? `(${it.dice})` : ''}
                              </option>
                            ))}
                          </select>
                          <button
                            onClick={() => {
                              const found = DIGITAL_LOOT_CATALOG.find((it) => it.id === quickLootId);
                              if (found && onSendLootToHero) {
                                onSendLootToHero(effectiveHeroId, found, 0);
                              }
                            }}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] cursor-pointer shrink-0"
                          >
                            Enviar
                          </button>
                        </div>
                        <div className="flex items-center gap-1.5 pt-1 border-t border-amber-900/40">
                          <span className="text-[10px] text-stone-400">Oro rápido:</span>
                          {[25, 50, 100].map((amt) => (
                            <button
                              key={amt}
                              onClick={() => onSendLootToHero && onSendLootToHero(effectiveHeroId, null, amt)}
                              className="px-2 py-0.5 rounded bg-amber-900/50 hover:bg-amber-700/70 border border-amber-600/60 text-amber-200 font-bold text-[10px] cursor-pointer"
                            >
                              +{amt} MO
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ==================== SUB-TAB 3: ÍNDICE DE SALAS CON NOTAS ==================== */}
            {rightTab === 'notes' && (
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                <p className="text-[11px] text-stone-400">
                  Toca cualquier nota para saltar directo a esa sala en el mapa:
                </p>
                {(currentMap.notes || []).map((n) => (
                  <button
                    key={n.code}
                    onClick={() => {
                      setSelectedRoomId(n.room);
                      setRightTab('setup');
                    }}
                    className={`w-full text-left p-2.5 rounded-xl border text-xs cursor-pointer transition ${
                      selectedRoomId === n.room
                        ? 'bg-purple-950/50 border-amber-400'
                        : 'bg-stone-900/80 hover:bg-stone-800 border-stone-800'
                    }`}
                  >
                    <span className="inline-block px-1.5 py-0.5 rounded bg-red-900 text-amber-200 font-bold text-[10px] mr-1.5">
                      {n.code}
                    </span>
                    <strong className="text-stone-100">{n.title}</strong>{' '}
                    <span className="text-stone-400">({n.room})</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Checklist Agrupado de Piezas Físicas a Sacar de la Caja (oculto en Fullscreen para máxima limpieza) */}
      {!isFullscreenMode && (
      <div className="grimoire-panel rounded-2xl p-5 space-y-4">
        <h4 className="font-display font-bold text-base text-amber-300 flex items-center gap-2">
          <Package className="w-5 h-5 text-emerald-400" /> Preparación Previa: Todo lo que debes sacar de tu caja física
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {['Estructura', 'Mobiliario', 'Monstruos'].map((groupName) => {
            const entries = Object.values(groupedChecklist[groupName] || {});
            return (
              <div key={groupName} className="p-3.5 rounded-xl bg-stone-950/70 border border-stone-800 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  {groupName}
                </div>
                <div className="flex flex-wrap gap-2">
                  {entries.map(({ type, count, info }) => {
                    const iconSrc = getPieceIconSrc(type);
                    return (
                      <span
                        key={type || info.label}
                        className="px-2.5 py-1.5 rounded-xl bg-stone-900 border border-stone-700 text-xs text-stone-200 flex items-center gap-2"
                      >
                        {iconSrc ? (
                          <span className="w-7 h-7 rounded-lg bg-[#f7f2e8] border border-amber-900/40 flex items-center justify-center p-0.5 shrink-0">
                            <img
                              src={iconSrc}
                              alt={info.label}
                              className="max-w-full max-h-full object-contain"
                            />
                          </span>
                        ) : (
                          <span
                            className="w-3 h-3 rounded-full inline-block shrink-0"
                            style={{ backgroundColor: info.fill }}
                          />
                        )}
                        <span>
                          <strong className="text-amber-300">{count}×</strong> {info.label}
                        </span>
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      )}

      {/* ==================== VENTANA GRANDE DE NARRATIVA EN FULLSCREEN ==================== */}
      {isFullscreenMode && showIntro && missionIntroText && (
        <div
          className="fixed inset-0 z-[45] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          onClick={() => setShowIntro(false)}
        >
          <div
            className="w-full max-w-2xl rounded-3xl bg-gradient-to-b from-amber-950/95 via-slate-950 to-slate-950 border-2 border-amber-400/70 p-6 sm:p-8 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-amber-800/60 pb-4">
              <div>
                <div className="text-xs font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" /> Leer en Voz Alta a los Héroes
                </div>
                <h3 className="font-display text-2xl font-black text-white mt-1">
                  {currentMap.title}
                </h3>
              </div>
              <button
                onClick={() => setShowIntro(false)}
                className="p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="font-lore text-lg sm:text-xl italic text-amber-50 leading-relaxed">
              “{missionIntroText}”
            </p>
            {missionObjectives.length > 0 && (
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-amber-700/50 space-y-1.5">
                <div className="text-xs font-black uppercase tracking-wider text-amber-300">
                  🎯 Objetivos de la Misión
                </div>
                {missionObjectives.map((obj, i) => (
                  <div key={i} className="text-sm text-amber-100">• {obj}</div>
                ))}
              </div>
            )}
            <button
              onClick={() => setShowIntro(false)}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm cursor-pointer shadow-lg"
            >
              ✓ Comenzar Aventura en el Tablero
            </button>
          </div>
        </div>
      )}

      {/* ==================== VENTANA MODAL GRANDE PARA TESOROS, EVENTOS, MUEBLES Y PISTAS ==================== */}
      {roomDiscovery && (() => {
        const spawn = detectSpawnable(roomDiscovery, currentMap);
        const discTxtLow = `${roomDiscovery.source || ''} ${roomDiscovery.badge || ''} ${roomDiscovery.title || ''} ${roomDiscovery.text || ''}`.toLowerCase();
        const spawnedMonsterId = !roomDiscovery.isBodyLoot
          ? (spawn.monsterType && PIECE_TYPES[spawn.monsterType]?.monsterId) ||
            (discTxtLow.includes('araña') ? 'arana_gigante' : null)
          : null;
        const spawnedBase = spawnedMonsterId ? MONSTERS.find((m) => m.id === spawnedMonsterId) : null;
        const spawnedScaled = spawnedBase
          ? scaleMonster(spawnedBase, partyLevel, 4, false, false, isSurvivalMode)
          : null;

        const isDanger = Boolean(spawn.monsterType || spawn.trapType || discTxtLow.includes('trampa') || discTxtLow.includes('emboscada') || discTxtLow.includes('mímico'));
        const isTreasure = discTxtLow.includes('tesoro') || Boolean(roomDiscovery.rewardLoot || roomDiscovery.rewardGold > 0);
        const isEvent = discTxtLow.includes('evento') || discTxtLow.includes('giro') || discTxtLow.includes('pasillo');

        const themeClass = isDanger
          ? 'from-rose-950/95 via-slate-950 to-slate-950 border-rose-500/80'
          : isTreasure
          ? 'from-emerald-950/95 via-slate-950 to-slate-950 border-amber-400/80'
          : isEvent
          ? 'from-purple-950/95 via-slate-950 to-slate-950 border-purple-400/80'
          : 'from-sky-950/95 via-slate-950 to-slate-950 border-sky-400/80';

        const badgeBg = isDanger
          ? 'bg-rose-600 text-white'
          : isTreasure
          ? 'bg-amber-500 text-slate-950'
          : isEvent
          ? 'bg-purple-600 text-white'
          : 'bg-sky-600 text-white';

        const bigIcon = isDanger ? '⚠️' : isTreasure ? '💎' : isEvent ? '✨' : '🔍';

        return (
          <div
            className="fixed inset-0 z-[45] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
            onClick={() => setRoomDiscovery(null)}
          >
            <div
              className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-gradient-to-b border-2 p-6 sm:p-7 space-y-5 shadow-2xl ${themeClass}`}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Cabecera Grande */}
              <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${badgeBg}`}>
                      {bigIcon} {roomDiscovery.source || 'Descubrimiento'}
                    </span>
                    {roomDiscovery.badge && (
                      <span className="px-2.5 py-1 rounded-full bg-white/10 text-slate-200 text-xs font-bold">
                        {roomDiscovery.badge}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-black text-amber-100 leading-tight">
                    {roomDiscovery.title}
                  </h3>
                </div>
                <button
                  onClick={() => setRoomDiscovery(null)}
                  className="p-2 rounded-xl bg-slate-900/90 border border-slate-700 text-slate-300 hover:text-white cursor-pointer shrink-0"
                  title="Cerrar (ESC)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Texto Principal Grande y Legible para el DM */}
              <div className="p-5 rounded-2xl bg-black/40 border border-white/10">
                <p className="text-base sm:text-lg text-slate-100 leading-relaxed whitespace-pre-line">
                  {roomDiscovery.text}
                </p>
              </div>

              {/* Ficha Ampliada si el Evento/Tesoro invoca un Monstruo */}
              {spawnedScaled && (
                <div className="p-4 rounded-2xl bg-rose-950/55 border border-rose-500/70 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-lg font-black text-rose-200">
                      👹 {spawnedScaled.name} (Nv.{partyLevel})
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-600/30 border border-emerald-400/50 text-emerald-200 text-xs font-black">
                      +{spawnedScaled.scaledXP} XP
                    </span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
                    <div className="p-2 rounded-xl bg-black/45 border border-rose-800/60">
                      <div className="text-[10px] text-slate-400">ATQ</div>
                      <div className="font-black text-rose-300 text-sm">{spawnedScaled.scaledAt} DC</div>
                    </div>
                    <div className="p-2 rounded-xl bg-black/45 border border-amber-800/60">
                      <div className="text-[10px] text-slate-400">DEF</div>
                      <div className="font-black text-amber-200 text-sm">{spawnedScaled.scaledDef} DC</div>
                    </div>
                    <div className="p-2 rounded-xl bg-black/45 border border-slate-700">
                      <div className="text-[10px] text-slate-400">MOV</div>
                      <div className="font-black text-white text-sm">{spawnedScaled.mov}</div>
                    </div>
                    <div className="p-2 rounded-xl bg-black/45 border border-emerald-800/60">
                      <div className="text-[10px] text-slate-400">VIDA</div>
                      <div className="font-black text-emerald-300 text-sm">{spawnedScaled.scaledPC} PC</div>
                    </div>
                    <div className="p-2 rounded-xl bg-black/45 border border-sky-800/60">
                      <div className="text-[10px] text-slate-400">PM</div>
                      <div className="font-black text-sky-300 text-sm">{spawnedScaled.pm}</div>
                    </div>
                    <div className="p-2 rounded-xl bg-black/45 border border-purple-800/60">
                      <div className="text-[10px] text-slate-400">CD</div>
                      <div className="font-black text-purple-200 text-sm">{spawnedScaled.saveDC}</div>
                    </div>
                  </div>
                  {spawnedScaled.activeAbilities?.[0] && (
                    <div className="text-sm text-rose-100 leading-snug bg-black/30 p-2.5 rounded-xl">
                      ⚡ {spawnedScaled.activeAbilities[0]}
                    </div>
                  )}
                </div>
              )}

              {/* Botones Grandes para Invocar Monstruo o Trampa al Tablero */}
              {(spawn.monsterType || spawn.trapType) && (
                <div className="flex flex-wrap gap-2.5">
                  {spawn.monsterType && (
                    <button
                      onClick={() => {
                        spawnDynamicPiece(spawn.monsterType, `${spawn.monsterLabel} (Evento)`);
                        setRoomDiscovery(null);
                      }}
                      className="flex-1 py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-sm cursor-pointer shadow-lg"
                    >
                      👹 Poner {spawn.monsterLabel} en el Tablero
                    </button>
                  )}
                  {spawn.trapType && (
                    <button
                      onClick={() => {
                        spawnDynamicPiece(spawn.trapType, roomDiscovery.title, roomDiscovery.text);
                        setRoomDiscovery(null);
                      }}
                      className="flex-1 py-3 px-4 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-black text-sm cursor-pointer shadow-lg"
                    >
                      ▲ Poner Trampa en el Tablero
                    </button>
                  )}
                </div>
              )}

              {/* Estado de Entrega Automática o Selector para Mandar Botín/Oro/Material al Celular */}
              {roomDiscovery.alreadyDeliveredTo && (
                <div className="p-3.5 rounded-2xl bg-emerald-900/50 border border-emerald-400/70 text-sm font-bold text-emerald-100 text-center">
                  ✅ Enviado automáticamente a la mochila de {roomDiscovery.alreadyDeliveredTo}.
                </div>
              )}

              {!roomDiscovery.alreadyDeliveredTo &&
                (roomDiscovery.rewardLoot ||
                  roomDiscovery.rewardGold > 0 ||
                  (roomDiscovery.materialId && roomDiscovery.materialQty > 0)) &&
                onSendLootToHero && (
                  <div className="p-4 rounded-2xl bg-emerald-950/50 border border-emerald-500/60 space-y-3">
                    <div className="text-xs font-black uppercase tracking-wider text-emerald-300">
                      🎁 Entregar Botín al Celular del Héroe
                    </div>
                    {heroes.length === 0 ? (
                      <p className="text-xs text-amber-300">
                        Crea al menos un héroe en la pestaña Héroes para enviarle este botín.
                      </p>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2.5">
                        <select
                          value={effectiveHeroId}
                          onChange={(e) => setTargetHeroId(e.target.value)}
                          className="flex-1 min-w-[180px] px-3 py-2.5 rounded-xl bg-slate-950 border border-emerald-600 text-sm text-white font-bold"
                        >
                          {heroes.map((h) => (
                            <option key={h.id} value={h.id}>
                              {h.name} ({h.className})
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={() => {
                            if (roomDiscovery.rewardLoot || roomDiscovery.rewardGold) {
                              onSendLootToHero(
                                effectiveHeroId,
                                roomDiscovery.rewardLoot,
                                roomDiscovery.rewardGold
                              );
                            }
                            if (roomDiscovery.materialId && roomDiscovery.materialQty > 0 && onSendMaterialToHero) {
                              onSendMaterialToHero(
                                effectiveHeroId,
                                roomDiscovery.materialId,
                                roomDiscovery.materialQty
                              );
                            }
                            setRoomDiscovery(null);
                          }}
                          className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm flex items-center gap-2 cursor-pointer shadow-lg"
                        >
                          <Gift className="w-4 h-4" /> Mandar a Inventario
                        </button>
                      </div>
                    )}
                  </div>
                )}

              {/* Pie con Acciones Rápidas (Volver a tirar o Cerrar) */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-white/10">
                <div className="flex flex-wrap gap-2">
                  {isTreasure && (
                    <button
                      type="button"
                      onClick={searchRoomTreasure}
                      className="px-3.5 py-2 rounded-xl bg-emerald-800/80 hover:bg-emerald-700 text-emerald-100 font-bold text-xs cursor-pointer"
                    >
                      💎 Sacar Otro Tesoro
                    </button>
                  )}
                  {isEvent && (
                    <button
                      type="button"
                      onClick={() => triggerContextualRoomEvent(selectedRoomId === 'CORRIDOR' ? 'corridor' : 'room')}
                      className="px-3.5 py-2 rounded-xl bg-purple-800/80 hover:bg-purple-700 text-purple-100 font-bold text-xs cursor-pointer"
                    >
                      ✨ Sacar Otro Evento
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setRoomDiscovery(null)}
                  className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-black text-sm cursor-pointer ml-auto"
                >
                  ✓ Cerrar y Volver al Tablero
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ==================== MODAL TIRADA D20 ESTILO D&D (EN EL TABLERO 2D) ==================== */}
      {d20ModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setD20ModalOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-3xl bg-slate-950 border-2 border-indigo-400/80 p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-display text-xl font-black text-indigo-200 flex items-center gap-2">
                <Dices className="w-5 h-5 text-indigo-400" /> Tirada de Habilidad D20 (Estilo D&D)
              </h3>
              <button
                type="button"
                onClick={() => setD20ModalOpen(false)}
                className="p-1.5 rounded-xl bg-slate-900 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400">Héroe que tira:</label>
                <select
                  value={d20HeroId || heroes[0]?.id || ''}
                  onChange={(e) => setD20HeroId(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-bold"
                >
                  {heroes.length === 0 ? (
                    <option value="">Aventurero genérico (+1)</option>
                  ) : (
                    heroes.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name} ({h.className})
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400">Habilidad D20:</label>
                <select
                  value={d20SkillId}
                  onChange={(e) => setD20SkillId(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-amber-200 font-bold"
                >
                  {D20_SKILLS_EXTENDED.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.icon} {s.name} [{s.pillar}]
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap gap-1.5">
                {D20_DIFFICULTY_CLASSES.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setD20Cd(d.cd)}
                    className={`px-2.5 py-1.5 rounded-xl font-black cursor-pointer border ${
                      d20Cd === d.cd
                        ? 'bg-amber-500 text-slate-950 border-amber-300'
                        : 'bg-slate-900 text-slate-300 border-slate-700'
                    }`}
                  >
                    {d.label} (CD {d.cd})
                  </button>
                ))}
              </div>
              <div className="flex gap-1">
                {[
                  { id: 'normal', label: 'Normal' },
                  { id: 'adv', label: 'Ventaja' },
                  { id: 'dis', label: 'Desvent.' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setD20Mode(m.id)}
                    className={`px-2.5 py-1.5 rounded-xl font-bold cursor-pointer ${
                      d20Mode === m.id ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={executeD20Check}
              className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-sm cursor-pointer shadow-lg"
            >
              🎲 Lanzar 1D20 ahora
            </button>

            {d20Result && (
              <div
                className={`p-4 rounded-2xl border-2 text-center space-y-1 ${
                  d20Result.isCrit
                    ? 'bg-amber-950/60 border-amber-400'
                    : d20Result.isFumble
                      ? 'bg-rose-950/70 border-rose-500'
                      : d20Result.passed
                        ? 'bg-emerald-950/50 border-emerald-500'
                        : 'bg-rose-950/50 border-rose-500'
                }`}
              >
                <div className="text-xs font-bold text-slate-300">
                  {d20Result.heroName} · {d20Result.skill.icon} {d20Result.skill.name} (CD {d20Result.cd})
                </div>
                <div className="text-3xl font-black text-white">
                  {d20Result.total}{' '}
                  <span className="text-sm font-bold text-amber-300">
                    (Dado {d20Result.die} + {d20Result.mod})
                  </span>
                </div>
                <div className="text-sm font-black uppercase">
                  {d20Result.isCrit
                    ? '🌟 ¡CRÍTICO NATURAL (20)! Éxito Épico'
                    : d20Result.isFumble
                      ? '💀 ¡PIFIA NATURAL (1)! Fallo Catastrófico'
                      : d20Result.passed
                        ? '✅ ¡PRUEBA SUPERADA!'
                        : '❌ PRUEBA FALLADA'}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== MODAL UNIFICADO DE TESOROS / EVENTOS / PISTAS / GIROS (NARRATIVA GRANDE Y CERO TEXTOS TÉCNICOS) ==================== */}
      {v7EventModal && (() => {
        const formatDeltaSummary = (o) => {
          if (!o) return '';
          const parts = [];
          if (o.goldDelta) parts.push(`${o.goldDelta > 0 ? '+' : ''}${o.goldDelta} MO`);
          if (o.pcDelta) parts.push(`${o.pcDelta > 0 ? '+' : ''}${o.pcDelta} PC`);
          if (o.pmDelta) parts.push(`${o.pmDelta > 0 ? '+' : ''}${o.pmDelta} PM`);
          if (o.fameDelta) parts.push(`+${o.fameDelta} Fama`);
          if (o.items?.length) parts.push(...o.items.map((it) => `🎁 ${it.name}`));
          if (o.materials?.length) parts.push(...o.materials.map((m) => `🎒 +${m.qty} Material`));
          if (o.statusAdded) parts.push(`⚡ ${o.statusAdded.label}`);
          if (o.nextBonus) parts.push(`✨ ${o.nextBonus.label}`);
          if (o.spawnMapObjective) parts.push(`📍 Marca objetivo en el mapa`);
          if (o.boardSpawn) parts.push(`${o.boardSpawn.kind === 'monster' ? '👹 Invoca' : '🚪 Coloca'}: ${o.boardSpawn.label}`);
          return parts.join(' · ');
        };
        const hasD20 = !!v7EventModal.d20Check && !!v7EventModal.successOutcome;
        const hasCombatCheck = !!v7EventModal.combatCheck && !!v7EventModal.successOutcome;
        const hasPuzzle = !!v7EventModal.puzzle && Array.isArray(v7EventModal.puzzle.options);
        const hasChoices = Array.isArray(v7EventModal.choices) && v7EventModal.choices.length > 0;
        const anyPayload =
          hasHeroPayload(v7EventModal) ||
          hasHeroPayload(v7EventModal.successOutcome) ||
          hasHeroPayload(v7EventModal.failOutcome) ||
          (hasChoices && v7EventModal.choices.some((c) => hasHeroPayload(c.outcome))) ||
          (hasPuzzle && v7EventModal.puzzle.options.some((o) => hasHeroPayload(o.outcome)));

        return (
          <div
            className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setV7EventModal(null)}
          >
            <div
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 border-2 border-amber-400/80 p-6 space-y-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Cabecera */}
              <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <div className="text-[11px] font-black uppercase tracking-widest text-amber-300">
                    {v7EventModal.sourceLabel}
                  </div>
                  <h3 className="font-display text-2xl font-black text-white mt-0.5">
                    {v7EventModal.icon} {v7EventModal.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setV7EventModal(null)}
                  className="p-2 rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700 cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Narrativa 100% PURA para leer en voz alta (SIN tiradas, CD ni stats mezclados) */}
              <div className="p-5 rounded-2xl bg-black/50 border border-amber-500/25 space-y-1.5">
                <div className="text-[10px] font-black uppercase tracking-widest text-amber-400/90">
                  📖 Narrativa (Leer en voz alta)
                </div>
                <div className="text-lg sm:text-xl text-amber-50 leading-relaxed">
                  {cleanNarrativeText(v7EventModal.narrative)}
                </div>
              </div>

              {/* Regla / Efecto Mecánico APARTE de la narrativa */}
              {v7EventModal.mechanicNote && (
                <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-sky-500/50 text-xs text-sky-100 leading-relaxed">
                  <strong className="text-sky-300 uppercase tracking-wider text-[10px] block mb-1">
                    📋 Regla / Efecto Mecánico
                  </strong>
                  {v7EventModal.mechanicNote}
                </div>
              )}

              {/* Prueba D20 destacada (solo si aplica) */}
              {v7EventModal.d20Check && (
                <div className="p-3.5 rounded-2xl bg-indigo-950/75 border-2 border-indigo-400/80 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-indigo-300">
                      🎲 Tirada Requerida (D20)
                    </div>
                    <div className="text-base font-black text-white">
                      {v7EventModal.d20Check.skill} ({v7EventModal.d20Check.pillar})
                    </div>
                  </div>
                  <div className="px-4 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-black text-base shadow">
                    CD {v7EventModal.d20Check.cd}
                  </div>
                </div>
              )}

              {/* Reto de Dados de Combate (Alternativa dinámica a D20) */}
              {hasCombatCheck && (
                <div className="p-3.5 rounded-2xl bg-amber-950/60 border-2 border-amber-500/80 space-y-1">
                  <div className="text-[10px] font-black uppercase tracking-widest text-amber-300">
                    ⚔️ Reto de Dados de Combate (HeroQuest)
                  </div>
                  <div className="text-sm font-black text-white">{v7EventModal.combatCheck.diceText}</div>
                </div>
              )}

              {/* Puzzle / Acertijo Interactivo (Sin D20 — responde directo en pantalla) */}
              {hasPuzzle && (
                <div className="p-4 rounded-2xl bg-indigo-950/45 border-2 border-indigo-400/75 space-y-2.5">
                  <div className="text-xs font-black uppercase tracking-wider text-indigo-300">
                    🧩 {v7EventModal.puzzle.prompt}
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {v7EventModal.puzzle.options.map((opt, oIdx) => (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => {
                          showToast?.(
                            opt.correct
                              ? `✅ ¡Acertijo resuelto!: ${opt.outcome?.narrative || ''}`
                              : `❌ Respuesta incorrecta: ${opt.outcome?.narrative || ''}`
                          );
                          dispatchV7Outcome(opt.outcome || {}, !opt.correct);
                        }}
                        className="w-full text-left px-4 py-3 rounded-xl bg-slate-900/95 hover:bg-indigo-700 border border-indigo-500/50 text-sm font-bold text-white cursor-pointer transition"
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Dilema / Decisiones Tácticas (Sin D20 — elige consecuencia directa) */}
              {hasChoices && (
                <div className="p-4 rounded-2xl bg-emerald-950/30 border-2 border-emerald-500/55 space-y-2.5">
                  <div className="text-xs font-black uppercase tracking-wider text-emerald-300">
                    ⚖️ Decisión Táctica del Grupo
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {v7EventModal.choices.map((ch, cIdx) => (
                      <button
                        key={cIdx}
                        type="button"
                        onClick={() => {
                          showToast?.(`⚖️ Decisión tomada: ${ch.outcome?.narrative || ch.label}`);
                          dispatchV7Outcome(ch.outcome || {}, Boolean(ch.outcome?.pcDelta < 0 && !ch.outcome?.goldDelta));
                        }}
                        className="w-full text-left px-4 py-3 rounded-xl bg-slate-900/95 hover:bg-emerald-800/80 border border-emerald-600/50 space-y-1 cursor-pointer transition"
                      >
                        <div className="text-sm font-black text-white">{ch.label}</div>
                        {ch.effectTag && (
                          <div className="text-[11px] font-bold text-amber-300">✨ {ch.effectTag}</div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Vista previa limpia de resultados (SIN frases técnicas tontas) */}
              {(hasD20 || hasCombatCheck) ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-emerald-950/35 border border-emerald-600/50 space-y-1.5">
                    <div className="font-black text-emerald-300 text-sm">
                      {hasD20 ? `✅ Si Superan (≥ ${v7EventModal.d20Check.cd})` : '✅ Si lo Logran'}
                    </div>
                    {formatDeltaSummary(v7EventModal.successOutcome) && (
                      <div className="text-amber-200 font-black">{formatDeltaSummary(v7EventModal.successOutcome)}</div>
                    )}
                    <p className="text-xs text-slate-200 leading-relaxed">{cleanNarrativeText(v7EventModal.successOutcome.narrative)}</p>
                  </div>
                  {v7EventModal.failOutcome && (
                    <div className="p-3.5 rounded-xl bg-rose-950/35 border border-rose-600/50 space-y-1.5">
                      <div className="font-black text-rose-300 text-sm">
                        {hasD20 ? `❌ Si Fallan (< ${v7EventModal.d20Check.cd})` : '❌ Si Fallan'}
                      </div>
                      {formatDeltaSummary(v7EventModal.failOutcome) && (
                        <div className="text-rose-200 font-black">{formatDeltaSummary(v7EventModal.failOutcome)}</div>
                      )}
                      <p className="text-xs text-slate-200 leading-relaxed">{cleanNarrativeText(v7EventModal.failOutcome.narrative)}</p>
                    </div>
                  )}
                </div>
              ) : !hasPuzzle && !hasChoices && formatDeltaSummary(v7EventModal) ? (
                <div className="p-4 rounded-xl bg-emerald-950/35 border border-emerald-600/50 text-xs space-y-2">
                  <div className="text-base font-black text-amber-200">{formatDeltaSummary(v7EventModal)}</div>
                  {(v7EventModal.items || []).map((it, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-950/85 border border-amber-500/40 space-y-1 text-xs">
                      <div className="font-black text-amber-200">{it.name} · <span className="text-sky-300">{it.type}</span></div>
                      {it.usableBy && <div className="text-rose-300">👤 Quién puede usarlo: {it.usableBy}</div>}
                      <div className="text-slate-200 leading-relaxed">{it.effect}</div>
                    </div>
                  ))}
                </div>
              ) : null}

              {/* Selector de Héroe (SOLO si hay algo real que entregar/quitar) */}
              {heroes.length > 0 && anyPayload && !v7EventModal.defaultAllHeroes && (
                <div className="flex flex-wrap items-center gap-2 text-xs bg-slate-900/70 p-2.5 rounded-xl border border-slate-800">
                  <span className="font-bold text-slate-300">🎯 Héroe:</span>
                  <select
                    value={v7HeroTarget}
                    onChange={(e) => setV7HeroTarget(e.target.value)}
                    className="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl bg-slate-950 border border-amber-500/50 text-amber-200 font-bold"
                  >
                    {heroes.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name} ({h.className})
                      </option>
                    ))}
                    <option value="ALL">Todo el Grupo</option>
                  </select>
                </div>
              )}

              {/* Selector de Sala Vacía para GUARIDAS (Máx. 1 por reto — instala puerta válida + muebles + monstruos + recompensa) */}
              {v7EventModal.lairSetup && !v7EventModal.isBoardPlacedMission && (() => {
                const candidateRooms = getLairCandidateRooms();
                const activeRoomId =
                  candidateRooms.some((r) => r.id === selectedLairRoomId)
                    ? selectedLairRoomId
                    : candidateRooms[0]?.id || '';
                return (
                  <div className="p-4 rounded-2xl bg-purple-950/45 border-2 border-purple-500/70 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-[10px] font-black uppercase tracking-widest text-purple-300">
                          🏰 Instalación Automática de Guarida en Sala Vacía
                        </div>
                        <div className="text-xs text-slate-200 mt-0.5">
                          Elige la sala del tablero: se colocarán automáticamente la <strong>Puerta Secreta en un muro transitable</strong>, el <strong>mobiliario</strong>, los <strong>monstruos clicables</strong> y el <strong>cofre de recompensa</strong>.
                        </div>
                      </div>
                    </div>

                    {candidateRooms.length > 0 ? (
                      <>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 max-h-36 overflow-y-auto pr-1">
                          {candidateRooms.slice(0, 12).map((rm) => {
                            const isSelected = rm.id === activeRoomId;
                            return (
                              <button
                                key={rm.id}
                                type="button"
                                onClick={() => setSelectedLairRoomId(rm.id)}
                                className={`px-2.5 py-2 rounded-xl text-left border text-xs cursor-pointer transition ${
                                  isSelected
                                    ? 'bg-amber-500 text-slate-950 border-amber-300 font-black shadow'
                                    : 'bg-slate-950/80 text-slate-200 border-slate-700 hover:border-purple-400'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span className="font-black">Sala {rm.id}</span>
                                  <span
                                    className={`text-[9px] px-1.5 py-0.5 rounded font-black ${
                                      rm.isDarkRoom
                                        ? isSelected
                                          ? 'bg-purple-950 text-purple-200'
                                          : 'bg-purple-950/90 text-purple-200'
                                        : isSelected
                                          ? 'bg-emerald-900 text-emerald-200'
                                          : 'bg-emerald-950 text-emerald-300'
                                    }`}
                                  >
                                    {rm.isDarkRoom ? '🌑 Oscura' : '✨ Vacía'}
                                  </span>
                                </div>
                                <div className={`text-[10px] truncate ${isSelected ? 'text-slate-900' : 'text-slate-400'}`}>
                                  {rm.accessLabel} · {rm.freeCount} cas.
                                </div>
                              </button>
                            );
                          })}
                        </div>
                        <button
                          type="button"
                          onClick={() => deployLairInRoom(activeRoomId, v7EventModal)}
                          className="w-full py-3 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-sm cursor-pointer shadow-lg"
                        >
                          🏰 Instalar Guarida Completa en Sala {activeRoomId}
                        </button>
                      </>
                    ) : (
                      <div className="text-xs text-amber-200">
                        No se detectaron salas vacías libres en este mapa; puedes colocar la Puerta Secreta manualmente abajo.
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Botones Principales Limpios */}
              <div className="space-y-2.5 pt-1">
                {v7EventModal.isBoardTokenInfo ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setV7EventModal(null)}
                      className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-black text-xs cursor-pointer"
                    >
                      ✓ Mantener en Tablero
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDmPlacedTokens((prev) => prev.filter((t) => t.uid !== v7EventModal.tokenUid));
                        setV7EventModal(null);
                      }}
                      className="w-full py-3 rounded-xl bg-rose-700 hover:bg-rose-600 text-white font-black text-xs cursor-pointer"
                    >
                      🗑️ Retirar del Tablero
                    </button>
                  </div>
                ) : (hasD20 || hasCombatCheck) ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => dispatchV7Outcome(v7EventModal.successOutcome, false)}
                      className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm cursor-pointer shadow"
                    >
                      {v7EventModal.successOutcome?.boardSpawn
                        ? `✅ ¡Lo Lograron! (+ Colocar ${v7EventModal.successOutcome.boardSpawn.label})`
                        : '✅ ¡Lo Lograron!'}
                    </button>
                    {v7EventModal.failOutcome && (
                      <button
                        type="button"
                        onClick={() => dispatchV7Outcome(v7EventModal.failOutcome, true)}
                        className="w-full py-3 px-4 rounded-xl bg-rose-700 hover:bg-rose-600 text-white font-black text-sm cursor-pointer shadow"
                      >
                        {v7EventModal.failOutcome.boardSpawn || v7EventModal.boardSpawn
                          ? `❌ Fallaron (+ Invocar ${(v7EventModal.failOutcome.boardSpawn || v7EventModal.boardSpawn).label})`
                          : '❌ Fallaron'}
                      </button>
                    )}
                  </div>
                ) : (hasPuzzle || hasChoices) ? null : v7EventModal.isBoardPlacedMission ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => dispatchV7Outcome(v7EventModal, false)}
                      className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm cursor-pointer shadow"
                    >
                      ✅ ¡Completada! Entregar Recompensa
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (v7EventModal.tokenUid) {
                          setDmPlacedTokens((prev) => prev.filter((t) => t.uid !== v7EventModal.tokenUid));
                        }
                        showToast?.('Marcador cerrado sin recompensa.');
                        setV7EventModal(null);
                      }}
                      className="w-full py-3 px-4 rounded-xl bg-rose-800 hover:bg-rose-700 text-white font-black text-sm cursor-pointer"
                    >
                      ❌ No la superaron / Cerrar
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => dispatchV7Outcome(v7EventModal, v7EventModal.kind === 'negative')}
                    className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm cursor-pointer shadow"
                  >
                    {v7EventModal.boardSpawn && !v7EventModal.lairSetup
                      ? `${v7EventModal.boardSpawn.kind === 'monster' ? '👹' : '📍'} ${anyPayload ? 'Aplicar y Colocar' : 'Colocar en Tablero'}: ${v7EventModal.boardSpawn.label}`
                      : anyPayload || v7EventModal.spawnMapObjective || v7EventModal.nextBonus
                        ? '✓ Aplicar'
                        : '✓ Cerrar'}
                  </button>
                )}

                {v7EventModal.isBoardPlacedMission && v7EventModal.tokenUid && (
                  <button
                    type="button"
                    onClick={() => {
                      setDmPlacedTokens((prev) => prev.filter((t) => t.uid !== v7EventModal.tokenUid));
                      setV7EventModal(null);
                    }}
                    className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-400 text-xs font-bold cursor-pointer"
                  >
                    🗑️ Quitar marcador del tablero (aún no resuelto)
                  </button>
                )}

                {!v7EventModal.isBoardTokenInfo && !v7EventModal.isBoardPlacedMission && v7EventModal.category && (
                  <button
                    type="button"
                    onClick={() => {
                      if (v7EventModal.category === 'treasure') drawV7Treasure();
                      else openV7RandomFrom(v7EventModal.category, v7EventModal.sourceLabel, v7EventModal.modalKind);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-200 font-bold text-xs cursor-pointer"
                  >
                    🎲 Sacar Otra Carta
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      <ZargonSkillsModal
        open={zargonSkillsOpen}
        onClose={() => setZargonSkillsOpen(false)}
        heroes={heroes}
        draftedSkills={draftedZargonSkills}
        setDraftedSkills={setDraftedZargonSkills}
        onActivateSkill={handleActivateZargonSkill}
        onOpenInitiative={() => setInitiativeOpen(true)}
      />

      <InitiativeModal
        open={initiativeOpen}
        onClose={() => setInitiativeOpen(false)}
        heroes={heroes}
        tabletopNamesInput={tabletopNamesInput}
        setTabletopNamesInput={setTabletopNamesInput}
        initiative={initiative}
        onToggleEnabled={toggleInitiativeEnabled}
        onUpdateConfig={updateInitiativeConfig}
        onDrawNext={drawNextInitiativeCard}
        onNewRound={startNewInitiativeRound}
        onMoveUpcomingCard={moveUpcomingInitiativeCard}
        onResetInitiative={resetInitiativeDeck}
      />
    </div>
  );
}
