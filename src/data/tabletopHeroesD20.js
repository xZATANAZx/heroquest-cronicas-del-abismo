// ============================================================================
// SISTEMA UNIFICADO: HEROQUEST × D&D 5e (D4–D20) + FETENQUEST 4.1 LEGACY
// Rangos por Retos Completados · 25 Héroes Oficiales · Portabilidad · Trampas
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
    uses: 'Ataques cuerpo a cuerpo (D20+FUE), romper puertas, empujar, forja de armas/armaduras, resistir venenos.',
  },
  {
    key: 'AGI',
    name: 'Agilidad',
    icon: '🏃',
    uses: 'Ataques a distancia (D20+AGI), sumar a CA ligera, desarmar trampas, sigilo, saltar fosos, esquivar.',
  },
  {
    key: 'MEN',
    name: 'Mente',
    icon: '🧠',
    uses: 'Hechizos ofensivos (D20+MEN), investigar muebles, acertijos, alquimia/pociones, saber arcano.',
  },
  {
    key: 'VOL',
    name: 'Voluntad',
    icon: '❤️',
    uses: 'Resistir miedo/caos, salvaciones de muerte, negociar en Ciudad, plegarias divinas y liderazgo.',
  },
];

export const POLYHEDRAL_DICE_GUIDE = [
  { die: 'D20', title: 'Ataques, Pruebas, Trampas y Salvaciones', desc: '1D20 + FUE/AGI/MEN/VOL vs CA o CD (10 Fácil · 15 Normal · 20 Difícil). 20 = Crítico (daño doble) · 1 = Pifia.' },
  { die: 'D4', title: 'Dagas, Agujas y Apoyo', desc: 'Dagas (1D4), trampas de aguja (1D4), Inspiración Bárdica (+1D4), Luz Sanadora (1D4), Agua de Vida (2D4+2 HP).' },
  { die: 'D6', title: 'Armas Ligeras, Fuego y Vientos', desc: 'Espada corta/Maza/Arco corto (1D6), Bola de Fuego (3D6), Foso (1D6), Vientos de la Magia (2D6).' },
  { die: 'D8', title: 'Armas Marciales y Magia Media', desc: 'Espada Larga/Martillo/Lanza/Ballesta/Arco Largo (1D8), Curar Heridas (1D8+MEN), Rayo (2D8).' },
  { die: 'D10', title: 'Armas de Asta y Tesoros', desc: 'Alabarda/Espada Bastarda (1D10), Descarga Oscura (1D10), Cofres de Oro (2D10 × 5 MO).' },
  { die: 'D12', title: 'Armas Colosales y Furia', desc: 'Gran Hacha/Mandoble/Gran Martillo (1D12), Dado de Golpe de Bárbaro/Berserker/Ogro al subir Rango.' },
];

export const D20_TABLETOP_RULES = {
  cds: [
    { label: 'Fácil', cd: 10, desc: 'Tarea cotidiana bajo presión (cerradura simple, trepar mueble).' },
    { label: 'Normal', cd: 15, desc: 'Estándar de mazmorra (detectar trampa, investigar mueble, forja común).' },
    { label: 'Difícil', cd: 20, desc: 'Desafío serio (acertijo arcano, resistir jefe, forja épica).' },
  ],
  formula: 'Ataque: 1D20 + FUE (CaC) / AGI (Distancia) / MEN (Magia) ≥ CA del objetivo. Si acierta, tira el dado de daño del arma (D4–D12) + Modificador.',
  critAndFumble: '20 Natural = Crítico (tira el doble de dados de daño / Obra Maestra en crafteo). 1 Natural = Pifia.',
  advantage: 'Ventaja: tira 2D20 y quédate el mayor. Desventaja: tira 2D20 y quédate el menor.',
  craftingRule: 'Forja (Armas/Armaduras): 1D20 + FUE · Accesorios Rúnicos y Pociones: 1D20 + MEN (CD 12 Común · CD 15 Raro · CD 18 Épico · 20 = Obra Maestra).',
};

export const SPELL_AND_ABILITY_USAGE_RULES = [
  '📜 Pergaminos de Hechizo: Son de UN SOLO USO; al lanzarlos se consumen y se descartan.',
  '🔮 Hechizos de Héroe / Rúnicos: Se recuperan entre misiones (al volver a Ciudad). Durante un reto solo pueden recargarse con objetos como Pócima de Recuerdo o Pócima de Sabiduría Ancestral.',
  '⚡ Habilidades de Héroe: Muchas están limitadas a 1 uso por misión (o tienen condiciones específicas para recargarse/activarse en el reto). Pueden recuperarse en plena misión con efectos como la Pócima de Sabiduría Ancestral (máx. 1 vez por misión).',
];

export const PORTABILITY_AND_EQUIP_RULES = [
  '✋ Manos: 1 Arma a 2 Manos (NO combinable con Escudo) O 1 Arma de 1 Mano + Escudo (+2 CA) / 2ª Arma ligera.',
  '🛡️ Armadura sin repetir piezas: máx. 1 Cabeza, 1 Torso, 1 Capa, 1 Brazales, 1 Botas, 2 Anillos y 1 Amuleto.',
  '⚙️ Metal Pesado (Hierro/Acero): Cada pieza metálica aplica −1 a Vientos de la Magia (2D6). Tela, Cuero y Mithril NO penalizan.',
  '🎒 Portabilidad (FetenQuest): Puedes llevar equipado tu equipo + hasta 8 objetos en Mochila (armas extra, pociones, herramientas, pergaminos). Con Bandolera llevas +3 pociones/dagas de acceso rápido.',
  '⚖️ Restricciones de Clase: Magos/Brujos/Nigromantes no usan armas pesadas ni metal pesado; Matador no usa armadura ni escudo; Estrella Blood Bowl no usa armas convencionales.',
];

// Convierte cualquier arma, armadura o poción de FetenQuest a su equivalente D&D (D4–D12 / CA / HP)
export function getArmoryDndMeta(item) {
  if (!item) return { tag: '—', dndRule: '' };
  const n = (item.name || '').toLowerCase();
  // Armas
  if (/mandoble|gran martillo|hacha de batalla/.test(n)) return { tag: '1D12 + FUE', dndRule: '2 Manos · Arma Colosal' };
  if (/alabarda|espada larga|gran hacha|arcabuz/.test(n)) return { tag: '1D10 + FUE/AGI', dndRule: '2 Manos · Pesada' };
  if (/espada ancha|martillo de guerra|lucero|lanza|ballesta|arco compuesto|arco$|pistola$|mangual/.test(n)) return { tag: '1D8 + FUE/AGI', dndRule: 'Marcial' };
  if (/espada corta|hacha|maza|martillo|cimitarra|estoque|rebanadora|guadaña|bastón|arco corto|pistola ballesta/.test(n)) return { tag: '1D6 + FUE/AGI', dndRule: '1 Mano / Ligera' };
  if (/daga|varita|báculo/.test(n)) return { tag: '1D4 + AGI/MEN', dndRule: 'Ligera / Canalizador Arcano' };
  // Armaduras y Escudos
  if (/armadura de placas|cota de mithril/.test(n)) return { tag: 'CA 16', dndRule: n.includes('mithril') ? 'Mithril (Sin penal. Vientos)' : 'Pesada (Metal)' };
  if (/cota de malla/.test(n)) return { tag: 'CA 14 + AGI (máx 1)', dndRule: 'Media (Metal)' };
  if (/armadura de cuero|túnica/.test(n)) return { tag: 'CA 12 + AGI (máx 2)', dndRule: 'Ligera (No metálica)' };
  if (/escudo pavés/.test(n)) return { tag: '+3 CA', dndRule: 'Escudo Pesado (Metal)' };
  if (/escudo/.test(n)) return { tag: '+2 CA', dndRule: 'Escudo (Mano Izquierda)' };
  if (/yelmo|capucha|diadema|capa|brazales|muñequeras|botas|grebas|anillo de protección|amuleto del guardián/.test(n)) {
    return { tag: '+1 CA', dndRule: item.material || 'Pieza de Armadura / Accesorio' };
  }
  return { tag: item.dice || 'Utilidad', dndRule: item.material || '' };
}

export function getPotionDndEffect(pot) {
  const n = (pot?.name || '').toLowerCase();
  if (n.includes('agua de vida')) return 'Recuperas 2D4 + 2 HP (aprox. 7 HP).';
  if (n.includes('curación') || n.includes('curacion')) return 'Recuperas 4D4 + 4 HP (aprox. 14 HP).';
  if (n.includes('restauración') || n.includes('restauracion')) return 'Recuperas 2D4 + 2 HP y +2 PM.';
  if (n.includes('clarividencia')) return 'Recuperas +2 PM perdidos.';
  if (n.includes('fuerza gélida')) return 'Tu próximo ataque hace daño DOBLE (como un crítico).';
  if (n.includes('fuerza')) return '+1D6 de daño extra en tu próximo ataque.';
  if (n.includes('resistencia mágica')) return 'Ventaja automática o inmunidad a 1 hechizo enemigo.';
  if (n.includes('resistencia') || n.includes('piel congelada')) return '+2 CA durante 2 turnos (o hasta acabar el combate).';
  if (n.includes('héroes') || n.includes('furia de combate')) return 'Realizas 2 ataques este turno.';
  return pot?.effect || pot?.desc || pot?.text || '';
}

// Perfiles D&D completos (HP, CA base, Dado de Golpe, 4 Características D20) para los 25 Héroes FetenQuest
export const HERO_D20_PROFILES = {
  fq_barbaro: { role: 'Vanguardia Brutal', dndHP: 28, dndAC: 13, hitDie: '1D12', stats: { FUE: 4, AGI: 1, MEN: 0, VOL: 2 }, d20Trait: 'Ventaja en D20 FUE para derribar puertas, levantar obstáculos o intimidar enemigos.' },
  fq_enano: { role: 'Tanque y Artificiero', dndHP: 26, dndAC: 15, hitDie: '1D10', stats: { FUE: 3, AGI: 2, MEN: 1, VOL: 2 }, d20Trait: 'Ventaja en D20 AGI para desarmar trampas y +2 en D20 FUE al forjar armas/armaduras.' },
  fq_elfo: { role: 'Híbrido Acero y Magia', dndHP: 22, dndAC: 14, hitDie: '1D8', stats: { FUE: 1, AGI: 3, MEN: 2, VOL: 1 }, d20Trait: 'Ventaja en D20 AGI para acrobacias/disparos y +1 en D20 MEN al investigar magia.' },
  fq_mago: { role: 'Archimago Elemental', dndHP: 18, dndAC: 11, hitDie: '1D6', stats: { FUE: -1, AGI: 1, MEN: 4, VOL: 3 }, d20Trait: 'Ventaja en D20 MEN para acertijos arcanos, investigar libreros y crear pociones.' },
  fq_bardo: { role: 'Apoyo y Encantamiento', dndHP: 20, dndAC: 13, hitDie: '1D8', stats: { FUE: 0, AGI: 2, MEN: 2, VOL: 4 }, d20Trait: 'Ventaja en D20 VOL para negociar en Ciudad e inspirar aliados (+1D4 a su tirada).' },
  fq_berserker: { role: 'Daño Imparable', dndHP: 28, dndAC: 12, hitDie: '1D12', stats: { FUE: 4, AGI: 1, MEN: -1, VOL: 3 }, d20Trait: 'Inmune a fallar pruebas de Miedo herido y Ventaja en D20 FUE de combate.' },
  fq_brujo: { role: 'Mago de Sombras y Alquimia', dndHP: 18, dndAC: 12, hitDie: '1D6', stats: { FUE: 0, AGI: 1, MEN: 4, VOL: 2 }, d20Trait: 'Ventaja en D20 MEN para destilar pociones/venenos y descifrar maldiciones.' },
  fq_caballero: { role: 'Defensor de Acero', dndHP: 28, dndAC: 16, hitDie: '1D10', stats: { FUE: 3, AGI: 0, MEN: 1, VOL: 3 }, d20Trait: 'Ventaja en D20 VOL contra Miedo y para proteger a un aliado adyacente.' },
  fq_cazador: { role: 'Tirador y Rastreador', dndHP: 22, dndAC: 14, hitDie: '1D8', stats: { FUE: 1, AGI: 4, MEN: 2, VOL: 1 }, d20Trait: 'Ventaja en D20 AGI/MEN para rastrear monstruos y detectar emboscadas.' },
  fq_cazador_brujas: { role: 'Inquisidor Sagrado', dndHP: 24, dndAC: 14, hitDie: '1D10', stats: { FUE: 2, AGI: 2, MEN: 2, VOL: 3 }, d20Trait: 'Ventaja en D20 VOL contra magia oscura/caos y +2 MEN vs No-Muertos.' },
  fq_druida: { role: 'Guardián Natural', dndHP: 20, dndAC: 13, hitDie: '1D8', stats: { FUE: 1, AGI: 2, MEN: 3, VOL: 2 }, d20Trait: 'Ventaja en D20 MEN para recolectar hierbas, elaborar pociones y calmar bestias.' },
  fq_bloodbowl: { role: 'Placador Imparable', dndHP: 26, dndAC: 14, hitDie: '1D10', stats: { FUE: 4, AGI: 3, MEN: -1, VOL: 1 }, d20Trait: 'Ventaja en D20 FUE/AGI para placar, esquivar enemigos y saltar fosos.' },
  fq_explorador: { role: 'Maestro de Mazmorras', dndHP: 22, dndAC: 14, hitDie: '1D8', stats: { FUE: 1, AGI: 4, MEN: 3, VOL: 1 }, d20Trait: 'Ventaja en D20 AGI/MEN al buscar puertas secretas, trampas y registrar muebles.' },
  fq_guerrero_tumba: { role: 'Campeón No-Muerto', dndHP: 26, dndAC: 15, hitDie: '1D10', stats: { FUE: 3, AGI: 0, MEN: 1, VOL: 3 }, d20Trait: 'Inmune a veneno/miedo; +2 en D20 VOL para intimidar enemigos vivos.' },
  fq_guerrero_caos: { role: 'Juggernaut Oscuro', dndHP: 28, dndAC: 16, hitDie: '1D10', stats: { FUE: 4, AGI: 0, MEN: 1, VOL: 3 }, d20Trait: 'Ventaja en D20 FUE para hazañas brutales y +2 VOL frente a corrupción.' },
  fq_hechicero_caos: { role: 'Señor de la Disformidad', dndHP: 20, dndAC: 13, hitDie: '1D8', stats: { FUE: 0, AGI: 1, MEN: 4, VOL: 3 }, d20Trait: 'Ventaja en D20 MEN para manipular portales, brechas y artefactos del Caos.' },
  fq_herrero_runico: { role: 'Forjador de Runas', dndHP: 26, dndAC: 16, hitDie: '1D10', stats: { FUE: 3, AGI: 0, MEN: 3, VOL: 2 }, d20Trait: 'Ventaja en D20 FUE/MEN al forjar armas, armaduras y runas (crítico con 19–20).' },
  fq_ladron: { role: 'Sigilo y Saqueo', dndHP: 20, dndAC: 14, hitDie: '1D8', stats: { FUE: 0, AGI: 4, MEN: 2, VOL: 2 }, d20Trait: 'Ventaja en D20 AGI para abrir cerraduras, robar botín y sigilo.' },
  fq_matador: { role: 'Cazador de Monstruos', dndHP: 28, dndAC: 12, hitDie: '1D12', stats: { FUE: 4, AGI: 2, MEN: -1, VOL: 3 }, d20Trait: 'Inmune al Miedo; Ventaja en D20 FUE contra monstruos Grandes y Jefes.' },
  fq_nigromante: { role: 'Amo de los Muertos', dndHP: 18, dndAC: 11, hitDie: '1D6', stats: { FUE: -1, AGI: 1, MEN: 4, VOL: 3 }, d20Trait: 'Ventaja en D20 MEN al investigar tumbas y comandar no-muertos.' },
  fq_ogro: { role: 'Coloso Destructor', dndHP: 32, dndAC: 13, hitDie: '1D12', stats: { FUE: 5, AGI: -1, MEN: -1, VOL: 2 }, d20Trait: 'Ventaja en D20 FUE para derribar muros/puertas y resistir aturdimiento.' },
  fq_orco: { role: 'Guerrero Salvaje', dndHP: 26, dndAC: 13, hitDie: '1D10', stats: { FUE: 4, AGI: 1, MEN: -1, VOL: 2 }, d20Trait: 'Ventaja en D20 FUE al cargar en combate y saquear cadáveres.' },
  fq_picaro: { role: 'Duelista Ágil', dndHP: 22, dndAC: 14, hitDie: '1D8', stats: { FUE: 1, AGI: 4, MEN: 2, VOL: 1 }, d20Trait: 'Ventaja en D20 AGI para esquivar trampas y flanquear enemigos.' },
  fq_sacerdote: { role: 'Clérigo de Sigmar', dndHP: 24, dndAC: 15, hitDie: '1D8', stats: { FUE: 2, AGI: 0, MEN: 2, VOL: 4 }, d20Trait: 'Ventaja en D20 VOL para curar, expulsar no-muertos y resistir maldiciones.' },
  fq_vampiro: { role: 'Depredador Nocturno', dndHP: 26, dndAC: 14, hitDie: '1D10', stats: { FUE: 3, AGI: 3, MEN: 2, VOL: 2 }, d20Trait: 'Ventaja en D20 AGI de sigilo nocturno y +2 en D20 VOL para seducir/intimidar.' },
};

export const formatModSigned = (n) => (n >= 0 ? `+${n}` : `${n}`);

export function getAllTabletopHeroes() {
  return (FQ_HEROES || []).map((h) => {
    const profile = HERO_D20_PROFILES[h.id] || {
      role: 'Aventurero',
      dndHP: 22,
      dndAC: 13,
      hitDie: '1D8',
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
      role: profile.role,
      dndHP: profile.dndHP,
      dndAC: profile.dndAC,
      hitDie: profile.hitDie,
      d20Stats: profile.stats,
      d20Trait: profile.d20Trait,
      summary: meta.summary || h.notes || '',
      schools,
      officialRanks,
    };
  });
}
