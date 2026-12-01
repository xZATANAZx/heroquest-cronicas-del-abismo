// ============================================================================
// MOTOR UNIFICADO DE RESTRICCIÓN DE NIVEL (v9.0)
// Aplica minLevel balanceado a Armas, Armaduras, Accesorios, Pociones y Artefactos
// ============================================================================
import { LEVEL_TABLE } from './characterSystem';

const norm = (s = '') =>
  String(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

/**
 * Calcula el nivel real del héroe a partir de su XP o hero.level
 */
export function getHeroEffectiveLevel(hero) {
  if (!hero) return 1;
  const xp = Number(hero.xp || 0);
  let fromXp = 1;
  if (Array.isArray(LEVEL_TABLE) && LEVEL_TABLE.length > 0) {
    for (const row of LEVEL_TABLE) {
      if (xp >= (row.xp || 0)) fromXp = row.level;
    }
  }
  return Math.max(1, Number(hero.level) || 1, fromXp);
}

// Mapa explícito para ítems clave de Armería, Botín y Pociones (garantiza progresión clara Nv.1 → Nv.8)
const EXPLICIT_MIN_LEVEL_RULES = [
  // === MÍTICOS (Nv. 8) ===
  { match: /rompe-abismos|corona del eclipse/i, level: 8 },

  // === LEGENDARIOS / ARTEFACTOS SUPREMOS (Nv. 6) ===
  { match: /devorador de almas|elixir de vida|cota de mithril|botas runicas de mithril/i, level: 6 },

  // === ÉPICOS / ALEACIONES RÚNICAS / ARMAS 4 DC PESADAS (Nv. 4–5) ===
  { match: /mandoble|gran martillo|baculo de la tormenta|filo del fantasma|vara de telekinesis|anillo de hechizos|brazaletes del duelista|hacha de batalla/i, level: 4 },
  { match: /armadura de placas|yelmo de mithril|brazales runicos|botas elficas|capa magica|capa de sombras|baculo magico|baculo de ceniza|arcabuz/i, level: 4 },
  { match: /pocima de furia de combate|pocima de fuerza gelida|pocima de sabiduria ancestral|pocima de aptitudes magicas|pocima de piel congelada/i, level: 4 },

  // === VETERANO / RAROS / ARMAS MARCIALES AVANZADAS / JOYERÍA (Nv. 3) ===
  { match: /escudo paves|cota de malla|anillo de proteccion|anillo de mente clara|anillo de fortaleza|amuleto del saber|amuleto del guardian|amuleto de vitalidad|capa del velo/i, level: 3 },
  { match: /hacha de las brasas|arco largo|arco compuesto|espada larga|alabarda|ballesta|pistola|brazales de mago/i, level: 3 },
  { match: /pocima de heroes|pocion heroica|pocima de resistencia magica|pocima de recuerdo|pocima de restauracion|pocima de vision/i, level: 3 },

  // === AVENTURERO / POCO COMÚN / ARMAS 3 DC BÁSICAS / CUERO REFORZADO (Nv. 2) ===
  { match: /espada ancha|gran hacha|martillo de guerra|lucero del alba|lanza|cimitarra|estoque|mangual|arco corto|pistola ballesta|rebanadora/i, level: 2 },
  { match: /capucha de cuero|diadema de tela|tunica de erudito|botas de cuero|grebas de acero|botas de sombra|anillo de claridad|daga de colmillo|brazaletes de cuero/i, level: 2 },
  { match: /pocima de curacion|pocima de fuerza|pocima de batalla|pocima de resistencia|pocima de agilidad|pocima de velocidad|pocion de velocidad|pocion de defensa|pocima de clarividencia/i, level: 2 },

  // === INICIADO (Nv. 1) ===
  { match: /daga|hacha de mano|baston|varita|guadana|maza|martillo|espada corta|hacha enana|escudo|yelmo de hierro|armadura de cuero|capa de viajero|munequeras|brazales de hierro/i, level: 1 },
  { match: /agua de vida|antidoto|agua bendita|carcaj|polvora|abrojos|bomba de humo|herramientas|cuerda|bandolera|estuche/i, level: 1 },
];

/**
 * Devuelve el Nivel Mínimo requerido (1..8) para equipar, comprar o beber cualquier objeto/poción.
 */
export function getItemRequiredLevel(item) {
  if (!item) return 1;
  if (typeof item.minLevel === 'number' && item.minLevel >= 1) {
    return Math.floor(item.minLevel);
  }

  const nameClean = norm(item.name || '');
  const rarityClean = norm(item.rarity || '');
  const materialClean = norm(item.material || '');
  const cost = Number(item.cost ?? item.price ?? item.gold ?? 0);

  // 1. Rareza suprema manda si es mítico o legendario
  if (rarityClean === 'mitico') return 8;
  if (rarityClean === 'legendario') return 6;

  // 2. Reglas explícitas por nombre
  for (const rule of EXPLICIT_MIN_LEVEL_RULES) {
    if (rule.match.test(nameClean)) {
      return rule.level;
    }
  }

  // 3. Fallback por material y rareza
  if (materialClean.includes('mithril') || rarityClean === 'epico') return 5;
  if (materialClean.includes('runic') || rarityClean === 'raro') return 3;
  if (rarityClean === 'poco_comun') return 2;

  // 4. Fallback por precio en oro
  if (cost >= 800) return 5;
  if (cost >= 450) return 4;
  if (cost >= 250) return 3;
  if (cost >= 130) return 2;

  return 1;
}

/**
 * Valida si un héroe cumple el nivel mínimo de un objeto o poción.
 */
export function checkItemLevelRequirement(item, hero) {
  const minLevel = getItemRequiredLevel(item);
  const heroLevel = getHeroEffectiveLevel(hero);
  if (heroLevel >= minLevel) {
    return { ok: true, minLevel, heroLevel, reason: '' };
  }
  return {
    ok: false,
    minLevel,
    heroLevel,
    reason: `Requiere Nivel ${minLevel} (eres Nv. ${heroLevel}). Puedes guardarlo en tu mochila hasta subir de nivel.`,
  };
}

// ============================================================================
// VULNERABILIDADES Y RASGOS TÁCTICOS DE MONSTRUOS (Adaptación D&D 5e → HQ)
// ============================================================================
export const MONSTER_TACTICAL_TRAITS = {
  esqueleto: {
    vulnerable: 'Contundente (+1 DC con Mazas/Martillos)',
    immune: 'Veneno, Miedo, Sueño',
  },
  zombi: {
    vulnerable: 'Fuego / Sagrado',
    immune: 'Veneno, Miedo, Hechizos Mentales',
    trait: 'Fortaleza No-Muerta: Al llegar a 0 PC tira 1 DC; con Escudo Negro sobrevive con 1 PC (salvo fuego/sagrado).',
  },
  momia: {
    vulnerable: 'Fuego (+1 DC contra hechizos/armas ígneas)',
    immune: 'Veneno, Parálisis, Miedo',
    trait: 'Mirada Aterradora: Al verla por primera vez, MEN CD 12 o atacas con -1 DC ese turno.',
  },
  goblin: {
    vulnerable: null,
    immune: null,
    trait: 'Escape Ágil: Puede colarse por casillas ocupadas por héroes sin quedar trabado.',
  },
  orco: {
    vulnerable: null,
    immune: null,
    trait: 'Agresivo: Puede intentar empujar a un héroe en puerta (1D6: 5–6 pasa; 1–4 sufre golpe gratis).',
  },
  abominacion: {
    vulnerable: null,
    immune: null,
    trait: 'Emboscada de Pantano: +1 DC en su primer ataque si sale de una sala oscura.',
  },
  guerrero_terror: {
    vulnerable: null,
    immune: 'Miedo, Encantamiento',
    trait: 'Resistencia Oscura: +1 dado de defensa contra hechizos ofensivos.',
  },
  gargola: {
    vulnerable: null,
    immune: 'Veneno, Petrifacción, Aturdimiento',
    trait: 'Apariencia Falsa: Parece una estatua inerte hasta activarse.',
  },
};
