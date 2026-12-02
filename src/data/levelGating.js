// ============================================================================
// MOTOR DE NIVELES DESACTIVADO (v11.0 — Modo Mesa Física FetenQuest + D20)
// Armas, Armaduras, Accesorios, Pociones, Hechizos y Habilidades SIN candados de nivel
// ============================================================================
import { LEVEL_TABLE } from './characterSystem';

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

// Sin restricciones de nivel para armas, armaduras, accesorios ni pociones
export function getItemRequiredLevel() {
  return 1;
}

export function checkItemLevelRequirement(item, hero) {
  return {
    ok: true,
    minLevel: 1,
    heroLevel: getHeroEffectiveLevel(hero),
    reason: '',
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
    trait: 'Mirada Aterradora: Al verla por primera vez, D20 VOL CD 13 o atacas con -1 DC ese turno.',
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
