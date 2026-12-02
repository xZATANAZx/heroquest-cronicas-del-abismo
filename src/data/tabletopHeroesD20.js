// ============================================================================
// SISTEMA UNIFICADO DE MESA FÍSICA: HEROQUEST (DADOS DE COMBATE) + DADO D20
// Rangos por Retos Completados · 25 Héroes · Portabilidad · Trampas · Crafteo
// ============================================================================
import { FQ_HEROES } from './fetenquestData';
import {
  FQ_HERO_SHOWCASE_META,
  FQ_SPELL_SCHOOLS,
  FQ_RANK_PROGRESSION,
  FQ_HERO_RANKS,
} from './fetenquestExtendedData';

export const D20_STATS_META = [
  {
    key: 'FUE',
    name: 'Fuerza',
    icon: '💪',
    uses: 'Derribar puertas, empujar, hazañas físicas, forja de armas/armaduras y resistir venenos.',
  },
  {
    key: 'AGI',
    name: 'Agilidad',
    icon: '🏃',
    uses: 'Desarmar trampas, sigilo, saltar fosos, acrobacias, abrir cerraduras y esquivar peligros.',
  },
  {
    key: 'MEN',
    name: 'Mente',
    icon: '🧠',
    uses: 'Investigar muebles, acertijos, buscar secretos, alquimia/pociones, runas y saber arcano.',
  },
  {
    key: 'VOL',
    name: 'Voluntad',
    icon: '❤️',
    uses: 'Resistir miedo o caos, salvaciones de muerte, negociar en Ciudad, plegarias y liderazgo.',
  },
];

export const D20_TABLETOP_RULES = {
  cds: [
    { label: 'Fácil', cd: 10, desc: 'Tarea cotidiana bajo presión (cerradura simple, trepar mueble).' },
    { label: 'Normal', cd: 15, desc: 'Estándar de mazmorra (detectar/desarmar trampa, investigar mueble, forja común).' },
    { label: 'Difícil', cd: 20, desc: 'Desafío serio (acertijo arcano, resistir jefe, forja épica).' },
  ],
  formula: 'Combate con Dados de Combate HeroQuest (ATQ DC vs DEF DC, PC y PM). Para pruebas, trampas, acertijos, crafteo y salvaciones: tira 1D20 + Modificador (FUE/AGI/MEN/VOL) ≥ CD.',
  critAndFumble: '20 Natural = Crítico (éxito épico / Obra Maestra en crafteo). 1 Natural = Pifia.',
  advantage: 'Ventaja: tira 2D20 y quédate el mayor. Desventaja: tira 2D20 y quédate el menor.',
  craftingRule: 'Forja (Armas/Armaduras): 1D20 + FUE · Accesorios Rúnicos y Pociones: 1D20 + MEN (CD 12 Común · CD 15 Raro · CD 18 Épico · 20 = Obra Maestra).',
};

export const SPELL_AND_ABILITY_USAGE_RULES = [
  '📜 Pergaminos de Hechizo: Son de UN SOLO USO; al lanzarlos se consumen y se descartan.',
  '🔮 Hechizos de Héroe / Rúnicos: Se recuperan entre misiones (al volver a Ciudad). Durante un reto solo pueden recargarse con objetos como Pócima de Recuerdo o Pócima de Sabiduría Ancestral.',
  '⚡ Habilidades de Héroe: Muchas están limitadas a 1 uso por misión (o tienen condiciones específicas para recargarse o activarse durante el reto). Pueden recuperarse en plena misión con efectos como la Pócima de Sabiduría Ancestral (máx. 1 vez por misión).',
];

export const PORTABILITY_AND_EQUIP_RULES = [
  '✋ Manos: 1 Arma a 2 Manos (NO combinable con Escudo) O 1 Arma de 1 Mano + Escudo (+1 DC Def) / 2ª Arma ligera.',
  '🛡️ Armadura sin repetir piezas: máx. 1 Cabeza, 1 Torso, 1 Capa, 1 Brazales, 1 Botas, 2 Anillos y 1 Amuleto.',
  '⚙️ Metal Pesado (Hierro/Acero): Cada pieza metálica aplica −1 a Vientos de la Magia (2D6). Tela, Cuero y Mithril NO penalizan.',
  '🎒 Portabilidad: Puedes llevar equipado tu equipo + hasta 8 objetos en Mochila (armas extra, pociones, herramientas, pergaminos). Con Bandolera llevas +3 pociones/dagas de acceso rápido.',
  '⚖️ Restricciones de Clase: Magos/Brujos/Nigromantes no usan armas pesadas ni metal pesado; Matador no usa armadura ni escudo; Estrella Blood Bowl no usa armas convencionales.',
];

// Perfiles D20 (4 Características + Rasgo D20) para los 25 Héroes
export const HERO_D20_PROFILES = {
  fq_barbaro: { role: 'Vanguardia Brutal', stats: { FUE: 4, AGI: 1, MEN: 0, VOL: 2 }, d20Trait: 'Ventaja en D20 FUE para derribar puertas, levantar obstáculos o intimidar enemigos.' },
  fq_enano: { role: 'Tanque y Artificiero', stats: { FUE: 3, AGI: 2, MEN: 1, VOL: 2 }, d20Trait: 'Ventaja en D20 AGI para desarmar trampas y +2 en D20 FUE al forjar armas/armaduras.' },
  fq_elfo: { role: 'Híbrido Acero y Magia', stats: { FUE: 1, AGI: 3, MEN: 2, VOL: 1 }, d20Trait: 'Ventaja en D20 AGI para acrobacias y +1 en D20 MEN al investigar magia o secretos.' },
  fq_mago: { role: 'Archimago Elemental', stats: { FUE: -1, AGI: 1, MEN: 4, VOL: 3 }, d20Trait: 'Ventaja en D20 MEN para acertijos arcanos, investigar libreros y crear pociones.' },
  fq_bardo: { role: 'Apoyo y Encantamiento', stats: { FUE: 0, AGI: 2, MEN: 2, VOL: 4 }, d20Trait: 'Ventaja en D20 VOL para negociar en Ciudad e inspirar a un aliado (+2 a su D20).' },
  fq_berserker: { role: 'Daño Imparable', stats: { FUE: 4, AGI: 1, MEN: -1, VOL: 3 }, d20Trait: 'Inmune a fallar pruebas de Miedo herido y Ventaja en D20 FUE de fuerza bruta.' },
  fq_brujo: { role: 'Mago de Sombras y Alquimia', stats: { FUE: 0, AGI: 1, MEN: 4, VOL: 2 }, d20Trait: 'Ventaja en D20 MEN para destilar pociones/venenos y descifrar maldiciones.' },
  fq_caballero: { role: 'Defensor de Acero', stats: { FUE: 3, AGI: 0, MEN: 1, VOL: 3 }, d20Trait: 'Ventaja en D20 VOL contra Miedo y para proteger a un aliado adyacente.' },
  fq_cazador: { role: 'Tirador y Rastreador', stats: { FUE: 1, AGI: 4, MEN: 2, VOL: 1 }, d20Trait: 'Ventaja en D20 AGI/MEN para rastrear monstruos y detectar emboscadas.' },
  fq_cazador_brujas: { role: 'Inquisidor Sagrado', stats: { FUE: 2, AGI: 2, MEN: 2, VOL: 3 }, d20Trait: 'Ventaja en D20 VOL contra magia oscura/caos y +2 MEN frente a No-Muertos.' },
  fq_druida: { role: 'Guardián Natural', stats: { FUE: 1, AGI: 2, MEN: 3, VOL: 2 }, d20Trait: 'Ventaja en D20 MEN para recolectar hierbas, elaborar pociones y calmar bestias.' },
  fq_bloodbowl: { role: 'Placador Imparable', stats: { FUE: 4, AGI: 3, MEN: -1, VOL: 1 }, d20Trait: 'Ventaja en D20 FUE/AGI para placar, esquivar enemigos y saltar fosos.' },
  fq_explorador: { role: 'Maestro de Mazmorras', stats: { FUE: 1, AGI: 4, MEN: 3, VOL: 1 }, d20Trait: 'Ventaja en D20 AGI/MEN al buscar puertas secretas, trampas y registrar muebles.' },
  fq_guerrero_tumba: { role: 'Campeón No-Muerto', stats: { FUE: 3, AGI: 0, MEN: 1, VOL: 3 }, d20Trait: 'Inmune a veneno/miedo; +2 en D20 VOL para intimidar enemigos vivos.' },
  fq_guerrero_caos: { role: 'Juggernaut Oscuro', stats: { FUE: 4, AGI: 0, MEN: 1, VOL: 3 }, d20Trait: 'Ventaja en D20 FUE para hazañas brutales y +2 VOL frente a corrupción.' },
  fq_hechicero_caos: { role: 'Señor de la Disformidad', stats: { FUE: 0, AGI: 1, MEN: 4, VOL: 3 }, d20Trait: 'Ventaja en D20 MEN para manipular portales, brechas y artefactos del Caos.' },
  fq_herrero_runico: { role: 'Forjador de Runas', stats: { FUE: 3, AGI: 0, MEN: 3, VOL: 2 }, d20Trait: 'Ventaja en D20 FUE/MEN al forjar armas, armaduras y runas (crítico con 19–20).' },
  fq_ladron: { role: 'Sigilo y Saqueo', stats: { FUE: 0, AGI: 4, MEN: 2, VOL: 2 }, d20Trait: 'Ventaja en D20 AGI para abrir cerraduras, robar botín y sigilo.' },
  fq_matador: { role: 'Cazador de Monstruos', stats: { FUE: 4, AGI: 2, MEN: -1, VOL: 3 }, d20Trait: 'Inmune al Miedo; Ventaja en D20 FUE contra monstruos Grandes y Jefes.' },
  fq_nigromante: { role: 'Amo de los Muertos', stats: { FUE: -1, AGI: 1, MEN: 4, VOL: 3 }, d20Trait: 'Ventaja en D20 MEN al investigar tumbas y comandar no-muertos.' },
  fq_ogro: { role: 'Coloso Destructor', stats: { FUE: 5, AGI: -1, MEN: -1, VOL: 2 }, d20Trait: 'Ventaja en D20 FUE para derribar muros/puertas y resistir aturdimiento.' },
  fq_orco: { role: 'Guerrero Salvaje', stats: { FUE: 4, AGI: 1, MEN: -1, VOL: 2 }, d20Trait: 'Ventaja en D20 FUE al cargar en combate y saquear cadáveres.' },
  fq_picaro: { role: 'Duelista Ágil', stats: { FUE: 1, AGI: 4, MEN: 2, VOL: 1 }, d20Trait: 'Ventaja en D20 AGI para esquivar trampas y flanquear enemigos.' },
  fq_sacerdote: { role: 'Clérigo de Sigmar', stats: { FUE: 2, AGI: 0, MEN: 2, VOL: 4 }, d20Trait: 'Ventaja en D20 VOL para curar, expulsar no-muertos y resistir maldiciones.' },
  fq_vampiro: { role: 'Depredador Nocturno', stats: { FUE: 3, AGI: 3, MEN: 2, VOL: 2 }, d20Trait: 'Ventaja en D20 AGI de sigilo nocturno y +2 en D20 VOL para seducir/intimidar.' },
};

export const formatModSigned = (n) => (n >= 0 ? `+${n}` : `${n}`);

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
    const officialRanks = (FQ_RANK_PROGRESSION || []).map((r, idx) => ({
      ...r,
      heroReward: (FQ_HERO_RANKS[h.id] || [])[idx] || '',
    }));

    return {
      ...h,
      at: h.at ?? 2,
      def: h.def ?? 2,
      pc: h.pc ?? 6,
      pm: h.pm ?? 4,
      role: profile.role,
      d20Stats: profile.stats,
      d20Trait: profile.d20Trait,
      summary: meta.summary || h.notes || '',
      schools,
      officialRanks,
    };
  });
}
