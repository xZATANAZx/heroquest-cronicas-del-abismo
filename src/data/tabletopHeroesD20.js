// ============================================================================
// SISTEMA MESA FÍSICA: FETENQUEST 4.1 LEGACY + CARACTERÍSTICAS D&D (D20)
// 25 Héroes Oficiales listos para presentar en mesa y rellenar a mano en papel
// ============================================================================
import { FQ_HEROES } from './fetenquestData';
import { FQ_HERO_SHOWCASE_META, FQ_SPELL_SCHOOLS } from './fetenquestExtendedData';

export const D20_STATS_META = [
  {
    key: 'FUE',
    name: 'Fuerza',
    icon: '💪',
    uses: 'Romper puertas, empujar, hazañas físicas, forja de armas/armaduras, resistir venenos/derribos.',
  },
  {
    key: 'AGI',
    name: 'Agilidad',
    icon: '🏃',
    uses: 'Desarmar trampas, saltar fosos, sigilo, robar, acrobacias, reflejos y disparos difíciles.',
  },
  {
    key: 'MEN',
    name: 'Mente',
    icon: '🧠',
    uses: 'Investigar muebles, acertijos, detectar secretos, alquimia/pociones, saber arcano y encantamientos.',
  },
  {
    key: 'VOL',
    name: 'Voluntad',
    icon: '❤️',
    uses: 'Resistir miedo/caos, salvaciones de muerte, negociar en Ciudad, plegarias divinas y liderazgo.',
  },
];

export const D20_TABLETOP_RULES = {
  cds: [
    { label: 'Fácil', cd: 10, desc: 'Tarea cotidiana bajo presión (forzar cerradura simple, trepar mesa).' },
    { label: 'Normal', cd: 13, desc: 'Estándar de mazmorra (detectar trampa, investigar mueble, forja común).' },
    { label: 'Difícil', cd: 16, desc: 'Desafío serio (acertijo arcano, resistir terror de jefe, forja rara).' },
    { label: 'Épica', cd: 19, desc: 'Hazaña legendaria (forjar reliquia épica, cerrar brecha del Caos).' },
  ],
  formula: 'Tira 1D20 físico + Modificador de Característica (FUE / AGI / MEN / VOL). Si igualas o superas la CD, tienes éxito.',
  critAndFumble: '20 Natural = Crítico (éxito brillante o +1 bono extra / Obra Maestra en crafteo). 1 Natural = Pifia (complicación narrativa o pierdes 1 material).',
  advantage: 'Ventaja: tira 2D20 y quédate el mayor. Desventaja: tira 2D20 y quédate el menor.',
  craftingRule: 'Forja (Armas/Armaduras): 1D20 + FUE · Accesorios Rúnicos y Pociones: 1D20 + MEN (CD 12 Común · CD 14 Raro · CD 16 Épico).',
};

// Características D&D (+0 a +4, o -1 en debilidad) + Rasgo D20 exclusivo para cada uno de los 25 Héroes FetenQuest
export const HERO_D20_PROFILES = {
  fq_barbaro: {
    role: 'Vanguardia Brutal',
    stats: { FUE: 4, AGI: 1, MEN: 0, VOL: 2 },
    d20Trait: 'Ventaja en D20 FUE para derribar puertas, levantar obstáculos o intimidar enemigos.',
  },
  fq_enano: {
    role: 'Tanque y Artificiero',
    stats: { FUE: 3, AGI: 2, MEN: 1, VOL: 2 },
    d20Trait: 'Ventaja en D20 AGI para desarmar trampas y +2 en D20 FUE al forjar armas/armaduras.',
  },
  fq_elfo: {
    role: 'Híbrido Acero y Magia',
    stats: { FUE: 1, AGI: 3, MEN: 2, VOL: 1 },
    d20Trait: 'Ventaja en D20 AGI para acrobacias/disparos y +1 en D20 MEN al investigar runas o magia.',
  },
  fq_mago: {
    role: 'Archimago Elemental',
    stats: { FUE: -1, AGI: 1, MEN: 4, VOL: 3 },
    d20Trait: 'Ventaja en D20 MEN para acertijos arcanos, investigar libreros y crear pociones.',
  },
  fq_bardo: {
    role: 'Apoyo y Encantamiento',
    stats: { FUE: 0, AGI: 2, MEN: 2, VOL: 4 },
    d20Trait: 'Ventaja en D20 VOL para negociar en Ciudad, persuadir NPCs e inspirar a un aliado (+2 a su D20).',
  },
  fq_berserker: {
    role: 'Daño Imparable',
    stats: { FUE: 4, AGI: 1, MEN: -1, VOL: 3 },
    d20Trait: 'Inmune a fallar pruebas de Miedo mientras esté herido y Ventaja en D20 FUE de combate.',
  },
  fq_brujo: {
    role: 'Mago de Sombras y Alquimia',
    stats: { FUE: 0, AGI: 1, MEN: 4, VOL: 2 },
    d20Trait: 'Ventaja en D20 MEN para destilar pociones/venenos y descifrar maldiciones oscuras.',
  },
  fq_caballero: {
    role: 'Defensor de Acero',
    stats: { FUE: 3, AGI: 0, MEN: 1, VOL: 3 },
    d20Trait: 'Ventaja en D20 VOL contra Miedo y para proteger a un aliado adyacente en pruebas de peligro.',
  },
  fq_cazador: {
    role: 'Tirador y Rastreador',
    stats: { FUE: 1, AGI: 4, MEN: 2, VOL: 1 },
    d20Trait: 'Ventaja en D20 AGI/MEN para rastrear monstruos, detectar emboscadas y fabricar flechas.',
  },
  fq_cazador_brujas: {
    role: 'Inquisidor Sagrado',
    stats: { FUE: 2, AGI: 2, MEN: 2, VOL: 3 },
    d20Trait: 'Ventaja en D20 VOL contra magia oscura/caos y +2 D20 MEN al detectar No-Muertos o sectarios.',
  },
  fq_druida: {
    role: 'Guardián Natural',
    stats: { FUE: 1, AGI: 2, MEN: 3, VOL: 2 },
    d20Trait: 'Ventaja en D20 MEN para recolectar hierbas, elaborar pociones naturales y calmar bestias.',
  },
  fq_bloodbowl: {
    role: 'Placador Imparable',
    stats: { FUE: 4, AGI: 3, MEN: -1, VOL: 1 },
    d20Trait: 'Ventaja en D20 FUE/AGI para placar, esquivar enemigos y saltar fosos en carrera.',
  },
  fq_explorador: {
    role: 'Maestro de Mazmorras',
    stats: { FUE: 1, AGI: 4, MEN: 3, VOL: 1 },
    d20Trait: 'Ventaja en D20 AGI/MEN al buscar puertas secretas, trampas y registrar muebles/cofres.',
  },
  fq_guerrero_tumba: {
    role: 'Campeón No-Muerto',
    stats: { FUE: 3, AGI: 0, MEN: 1, VOL: 3 },
    d20Trait: 'Éxito automático en D20 contra veneno/miedo; +2 en D20 VOL para intimidar enemigos vivos.',
  },
  fq_guerrero_caos: {
    role: 'Juggernaut Oscuro',
    stats: { FUE: 4, AGI: 0, MEN: 1, VOL: 3 },
    d20Trait: 'Ventaja en D20 FUE para hazañas brutales y +2 en D20 VOL frente a corrupción del Caos.',
  },
  fq_hechicero_caos: {
    role: 'Señor de la Disformidad',
    stats: { FUE: 0, AGI: 1, MEN: 4, VOL: 3 },
    d20Trait: 'Ventaja en D20 MEN para manipular portales, brechas disformes y artefactos del Caos.',
  },
  fq_herrero_runico: {
    role: 'Forjador de Runas',
    stats: { FUE: 3, AGI: 0, MEN: 3, VOL: 2 },
    d20Trait: 'Ventaja en D20 FUE/MEN al forjar armas, armaduras y accesorios rúnicos (crítico con 19–20).',
  },
  fq_ladron: {
    role: 'Sigilo y Saqueo',
    stats: { FUE: 0, AGI: 4, MEN: 2, VOL: 2 },
    d20Trait: 'Ventaja en D20 AGI para abrir cerraduras, robar botín y moverse sin ser detectado.',
  },
  fq_matador: {
    role: 'Cazador de Monstruos',
    stats: { FUE: 4, AGI: 2, MEN: -1, VOL: 3 },
    d20Trait: 'Inmune al Miedo; Ventaja en D20 FUE contra monstruos Grandes, Ogros y Jefes.',
  },
  fq_nigromante: {
    role: 'Amo de los Muertos',
    stats: { FUE: -1, AGI: 1, MEN: 4, VOL: 3 },
    d20Trait: 'Ventaja en D20 MEN al investigar tumbas/sarcófagos y comandar espíritus o no-muertos.',
  },
  fq_ogro: {
    role: 'Coloso Destructor',
    stats: { FUE: 5, AGI: -1, MEN: -1, VOL: 2 },
    d20Trait: 'Ventaja en D20 FUE para derribar muros/puertas y resistir empujones o aturdimiento.',
  },
  fq_orco: {
    role: 'Guerrero Salvaje',
    stats: { FUE: 4, AGI: 1, MEN: -1, VOL: 2 },
    d20Trait: 'Ventaja en D20 FUE al cargar en combate y saquear cadáveres enemigos.',
  },
  fq_picaro: {
    role: 'Duelista Ágil',
    stats: { FUE: 1, AGI: 4, MEN: 2, VOL: 1 },
    d20Trait: 'Ventaja en D20 AGI para esquivar trampas, flanquear y realizar ataques oportunos.',
  },
  fq_sacerdote: {
    role: 'Clérigo de Sigmar',
    stats: { FUE: 2, AGI: 0, MEN: 2, VOL: 4 },
    d20Trait: 'Ventaja en D20 VOL para curar, expulsar no-muertos y resistir maldiciones o caos.',
  },
  fq_vampiro: {
    role: 'Depredador Nocturno',
    stats: { FUE: 3, AGI: 3, MEN: 2, VOL: 2 },
    d20Trait: 'Ventaja en D20 AGI de sigilo nocturno y +2 en D20 VOL para seducir o intimidar.',
  },
};

export const formatModSigned = (n) => (n >= 0 ? `+${n}` : `${n}`);

/**
 * Devuelve los 25 Héroes completos de FetenQuest 4.1 enriquecidos con sus Características D20,
 * Escuelas de Magia completas y Habilidades Oficiales de FetenQuest.
 */
export function getAllTabletopHeroes() {
  return (FQ_HEROES || []).map((h) => {
    const profile = HERO_D20_PROFILES[h.id] || {
      role: 'Aventurero',
      stats: { FUE: 1, AGI: 1, MEN: 1, VOL: 1 },
      d20Trait: 'Equilibrado en todas las pruebas D20.',
    };
    const meta = FQ_HERO_SHOWCASE_META[h.id] || { summary: '', schoolIds: [] };
    const schools = (meta.schoolIds || [])
      .map((sid) => FQ_SPELL_SCHOOLS.find((s) => s.id === sid))
      .filter(Boolean);

    return {
      ...h,
      role: profile.role,
      d20Stats: profile.stats,
      d20Trait: profile.d20Trait,
      summary: meta.summary || h.notes || '',
      schools,
    };
  });
}
