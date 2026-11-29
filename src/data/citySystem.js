// ============================================================================
// HEROQUEST: CRÓNICAS DEL ABISMO (Sistema HQ-D20)
// SISTEMA DE CIUDAD VIVA ("El Bastión de los Héroes")
// Basado en Advanced HeroQuest Enhanced + HQ Homebrew (100% Digital)
// ============================================================================

export const CITY_MODES = {
  relaxed: {
    id: 'relaxed',
    name: 'Modo Relajado (Aventura Heroica)',
    upkeepPerHero: 10,
    robberyRisk: false,
    xpMultiplier: 1.0,
    goldMultiplier: 1.0,
    trapDCBonus: 0,
    monsterPCBonus: 0,
    deathRule: 'Si un héroe cae a 0 PC en misión, queda Inconsciente y el Templo lo cura al volver por 25 MO (o gratis con 1 Ficha de Reputación).',
    summary: 'Partidas ágiles: 10 MO de posada, cero robos en ciudad, escalado estándar de monstruos y trampas CD 12.',
  },
  survival: {
    id: 'survival',
    name: 'Modo Supervivencia (Desafío Táctico)',
    upkeepPerHero: 25,
    robberyRisk: true,
    xpMultiplier: 1.25,
    goldMultiplier: 1.2,
    trapDCBonus: 2,
    monsterPCBonus: 1,
    deathRule: 'Si un héroe muere sin Poción de Curación, requiere Resurrección en el Templo (150 MO, 1 Ficha de Reputación o Deuda Imperial).',
    summary: 'Alta tensión en Ciudad y Mazmorra: 25 MO posada, riesgo de robo sin Banco, monstruos oficiales +1 PC, trampas CD +2 y Jefes Élite (+25% XP y +20% Oro).',
  },
};

// ============================================================================
// 6 DISTRITOS DE LA CIUDAD (Se desbloquean y mejoran con Fama del Grupo)
// ============================================================================
export const CITY_DISTRICTS = [
  {
    id: 'taberna',
    name: 'Taberna y Posada "El Grifo Dorado"',
    icon: '🍺',
    fameRequired: 0,
    professionDiscountId: 'mercader',
    summary: 'Descansa (restaura todos los PC, PM y hechizos), cocina Banquetes con Raciones de Mazmorra y revisa el Tablón de Contratos.',
  },
  {
    id: 'herreria',
    name: 'Herrería y Taller de Ingeniería',
    icon: '⚒️',
    fameRequired: 0,
    professionDiscountId: 'herrero',
    summary: 'Compra armas/armaduras, fabrica bombas y trampas, y sube el nivel de tus Artefactos (Nv.1 → Nv.5).',
  },
  {
    id: 'alquimista',
    name: 'Torre del Alquimista y Escriba',
    icon: '🧪',
    fameRequired: 0,
    professionDiscountId: 'alquimista',
    summary: 'Destila pociones, tónicos arriesgados, venenos de hoja, runas grabables y haz Mezclas Experimentales.',
  },
  {
    id: 'templo',
    name: 'Templo de la Luz y Sanador',
    icon: '⛪',
    fameRequired: 1,
    professionDiscountId: 'sacerdote',
    summary: 'Cura maldiciones, compra bendiciones de misión o resucita héroes caídos (oro, Ficha de Reputación o Deuda).',
  },
  {
    id: 'gremio',
    name: 'Gremio de Aventureros y Cuartel',
    icon: '🛡️',
    fameRequired: 2,
    professionDiscountId: 'explorador',
    summary: 'Aprende Profesiones, contrata Mercenarios, recluta Seguidores Únicos por Fama y adopta Familiares.',
  },
  {
    id: 'banco',
    name: 'Banco del Prestamista Imperial',
    icon: '🏦',
    fameRequired: 0,
    professionDiscountId: 'mercader',
    summary: 'Guarda tu oro a salvo de robos en la posada (Modo Supervivencia) o solicita un préstamo de emergencia.',
  },
];

// ============================================================================
// BANQUETES DE TABERNA (Usan Raciones de Mazmorra para bonos en la próxima misión)
// ============================================================================
export const TAVERN_FEASTS = [
  {
    id: 'feast_guerrero',
    name: 'Estofado del Bárbaro',
    rationsCost: 1,
    goldCost: 15,
    buffLabel: '🍖 Banquete: +2 PC Temporales',
    effect: 'Empiezas la siguiente misión con +2 PC temporales (absorben los primeros 2 daños).',
  },
  {
    id: 'feast_explorador',
    name: 'Asado de Caza Élfico',
    rationsCost: 1,
    goldCost: 15,
    buffLabel: '🍖 Banquete: +2 Mov y +1 DC 1er ataque',
    effect: 'Empiezas la misión bien descansado: +2 casillas de movimiento y +1 DC en tu primer combate.',
  },
  {
    id: 'feast_sabio',
    name: 'Vino Especiado de la Torre',
    rationsCost: 1,
    goldCost: 20,
    buffLabel: '🍖 Banquete: +1 PM y Ventaja Mental',
    effect: 'Empiezas la siguiente misión con +1 PM temporal y Ventaja en tu primera salvación de Mente.',
  },
];

// ============================================================================
// SERVICIOS DEL TEMPLO Y FAVORES DE REPUTACIÓN
// ============================================================================
export const TEMPLE_SERVICES = [
  {
    id: 'temple_bless',
    name: 'Bendición de la Luz',
    goldCost: 30,
    repCost: 0,
    effect: 'Durante la próxima misión, tu primer ataque contra No Muertos o Caos suma +2 DC mágicos.',
  },
  {
    id: 'temple_cleanse',
    name: 'Purificación Total',
    goldCost: 25,
    repCost: 0,
    effect: 'Elimina cualquier maldición, veneno crónico, cicatriz de Shock o efecto negativo persistente.',
  },
  {
    id: 'temple_resurrect_gold',
    name: 'Resurrección Sagrada (Oro)',
    goldCost: 150,
    repCost: 0,
    effect: 'Devuelve a la vida a un héroe caído con todos sus PC y PM intactos.',
  },
  {
    id: 'temple_resurrect_rep',
    name: 'Resurrección por Favor Heroico (Reputación)',
    goldCost: 0,
    repCost: 1,
    effect: 'Gasta 1 Ficha de Reputación del grupo: el Templo resucita gratis a un héroe caído por sus servicios al Imperio.',
  },
  {
    id: 'temple_resurrect_debt',
    name: 'Resurrección a Crédito (Deuda Imperial)',
    goldCost: 0,
    repCost: 0,
    addsDebt: 180,
    effect: 'El héroe revive de inmediato sin pagar ahora, pero contrae una Deuda de 180 MO con el Templo.',
  },
];

export const REPUTATION_FAVORS = [
  {
    id: 'rep_decree',
    name: 'Decreto Real de Recompensa',
    repCost: 1,
    effect: 'El Consejo paga +50% de oro extra en la próxima misión completada.',
  },
  {
    id: 'rep_follower',
    name: 'Escolta Gratuita del Gremio',
    repCost: 1,
    effect: 'Un Seguidor Único o Mercenario acompaña al grupo GRATIS durante toda la próxima misión.',
  },
  {
    id: 'rep_intel',
    name: 'Planos Secretos de la Mazmorra',
    repCost: 1,
    effect: 'Al iniciar la próxima misión, el DM revela la ubicación de 1 Puerta Secreta o la Sala del Jefe y otorga 2 Pistas gratis.',
  },
  {
    id: 'rep_artifact_gift',
    name: 'Reliquia de la Armería Real',
    repCost: 2,
    effect: 'El grupo recibe 1 Gema Abismal + 2 Polvos Rúnicos para mejorar sus artefactos.',
  },
];

// ============================================================================
// RANGOS INDIVIDUALES DE FAMA Y PROFESIONES MEJORADAS (HQ-D20 v2)
// Cada héroe gana su propia Fama (⭐) y Reputación (🏅) con efectos reales en Ciudad
// ============================================================================
export function getHeroFameTier(heroFame = 0) {
  const f = Number(heroFame || 0);
  if (f >= 6) {
    return {
      rank: 'Leyenda del Bastión',
      discount: 0.2,
      freeInn: true,
      perk: '-20% en toda la Ciudad, Posada GRATIS y acceso a todos los Seguidores.',
    };
  }
  if (f >= 3) {
    return {
      rank: 'Héroe Reconocido',
      discount: 0.1,
      freeInn: false,
      perk: '-10% en toda la Ciudad y desbloquea Seguidores Únicos.',
    };
  }
  if (f >= 1) {
    return {
      rank: 'Aventurero Prometedor',
      discount: 0.05,
      freeInn: false,
      perk: '-5% en Ciudad y reputación creciente en la Taberna.',
    };
  }
  return {
    rank: 'Forastero Novato',
    discount: 0,
    freeInn: false,
    perk: 'Completa misiones y hazañas para ganar Fama individual y descuentos.',
  };
}

// ============================================================================
// PROFESIONES ACTIVAS EN MAZMORRA Y CIUDAD (Inspirado en HQ Homebrew p.228)
// Cada oficio brilla en habitaciones/muebles específicos y es fácil de recordar
// ============================================================================
export const PROFESSIONS = [
  {
    id: 'herrero',
    name: 'Herrero de Batalla',
    icon: '⚒️',
    districtId: 'herreria',
    cityBonus: '-20% al Forjar Equipo y +1 Acero al reciclar.',
    dungeonBonus: 'En Armerías o Forjas: reparas/afilas gratis (+1 DC al próximo combate de un aliado) y extraes +1 Acero extra.',
  },
  {
    id: 'alquimista',
    name: 'Herbolario Alquimista',
    icon: '🧪',
    districtId: 'alquimista',
    cityBonus: '-20% en pociones/tónicos y +1 Hierba Lunar al visitar Ciudad.',
    dungeonBonus: 'Ventaja permanente al destilar pociones en cualquier lugar (sin necesitar mesa) y empiezas cada misión con 1 Venda (+1 PC).',
  },
  {
    id: 'sacerdote',
    name: 'Acólito del Templo',
    icon: '⛪',
    districtId: 'templo',
    cityBonus: '-20% en curas, bendiciones y resurrecciones del Templo.',
    dungeonBonus: 'En Altares o Tumbas: consagras el lugar (+1 PM al grupo) y estabilizas aliados a 0 PC automáticamente.',
  },
  {
    id: 'explorador',
    name: 'Rastreador de Pasillos',
    icon: '🧭',
    districtId: 'gremio',
    cityBonus: '-20% al contratar Seguidores o adoptar Familiares.',
    dungeonBonus: 'En Pasillos: Ventaja en AGI para detectar trampas/emboscadas y 1 vez por misión escuchas qué hay tras una puerta sin abrirla.',
  },
  {
    id: 'minero',
    name: 'Cerrajero e Ingeniero',
    icon: '🗝️',
    districtId: 'herreria',
    cityBonus: '-20% en bombas, pólvora y forja de equipo.',
    dungeonBonus: 'En Puertas Cerradas y Cofres: +2 AGI para abrir/desarmar sin subir el Reloj del Caos y doblas Acero/Pólvora de trampas.',
  },
  {
    id: 'escriba',
    name: 'Escriba Rúnico',
    icon: '📜',
    districtId: 'alquimista',
    cityBonus: '-20% en Pergaminos, Runas y Nivelación de Artefactos.',
    dungeonBonus: 'En Bibliotecas y Puertas con Puzzle: +1 Polvo Rúnico automático, Ventaja en MEN y 1 pista extra gratis en Puzzles.',
  },
  {
    id: 'mercader',
    name: 'Tabernero / Mercader',
    icon: '💰',
    districtId: 'taberna',
    cityBonus: 'Posada y Banquetes al 50% y vendes botín con +25% oro extra.',
    dungeonBonus: 'En Mesas o Chimeneas: hallas +1 Ración o +20% más MO en cofres y tienes Ventaja en SUE al negociar.',
  },
  {
    id: 'cazador',
    name: 'Cazador de Trofeos',
    icon: '🏹',
    districtId: 'gremio',
    cityBonus: '-20% en venenos de hoja y servicios del Gremio.',
    dungeonBonus: 'Al revisar cuerpos de Jefes o Élites: siempre extraes +1 Material raro extra y revelas sus PC y debilidades.',
  },
];

// ============================================================================
// SEGUIDORES ÚNICOS POR FAMA (Inspirados en Advanced HeroQuest Enhanced)
// ============================================================================
export const UNIQUE_FOLLOWERS = [
  {
    id: 'fol_capitan',
    name: 'Capitán Imperial Marcus',
    role: 'Vanguardia / Estratega',
    fameRequired: 2,
    hireCost: 180,
    stats: 'Mov 6 · At 3 DC · Def 4 DC · PC 4',
    ability: 'Grito de Formación: 1 vez por combate, todos los héroes en la misma sala ganan +1 DC de Defensa por 1 ronda.',
  },
  {
    id: 'fol_matatrolls',
    name: 'Snorri el Matatrolls',
    role: 'Berserker Enano',
    fameRequired: 3,
    hireCost: 220,
    stats: 'Mov 6 · At 4 DC · Def 2 DC · PC 5',
    ability: 'Juramento de Muerte: +2 DC contra Jefes, Trolls, Minotauros y Gárgolas. Nunca sufre Miedo.',
  },
  {
    id: 'fol_bailarin',
    name: 'Liriel, Bailarina Guerrera',
    role: 'Acróbata Élfica',
    fameRequired: 4,
    hireCost: 260,
    stats: 'Mov 9 · At 3 DC (2 ataques) · Def 3 DC · PC 3',
    ability: 'Danza de Espadas: Ignora Zona de Control y puede atacar a 2 enemigos adyacentes en el mismo turno.',
  },
  {
    id: 'fol_aprendiz',
    name: 'Vaelen, Aprendiz Arcano',
    role: 'Soporte Mágico',
    fameRequired: 3,
    hireCost: 210,
    stats: 'Mov 7 · At 2 DC Mágico · Def 2 DC · PC 3 · PM 5',
    ability: 'Chispa de Apoyo: Lleva 1 Bola de Fuego, 1 Curación (+3 PC) y 1 Luz Reveladora por misión.',
  },
];

// ============================================================================
// DOMADOR DE BESTIAS Y FAMILIARES (Exploración y Combate — Fetenquest 4.1)
// ============================================================================
export const FAMILIARS = [
  {
    id: 'fam_cuervo',
    name: 'Cuervo Vigía',
    icon: '🐦‍⬛',
    cost: 160,
    stats: 'Mov 12 · At 1 · Def 1 · PC 1',
    ability: 'Asoma por puertas: 1 vez por misión revela qué monstruos hay tras una puerta cerrada sin abrirla.',
  },
  {
    id: 'fam_huron',
    name: 'Hurón Ladronzuelo',
    icon: '🦡',
    cost: 175,
    stats: 'Mov 8 · At 0 · Def 1 · PC 1',
    ability: 'Tamaño pequeño (atraviesa enemigos y fosos): 1 vez por misión recoge 1 llave, moneda o material a 3 casillas sin activar trampas.',
  },
  {
    id: 'fam_sabueso',
    name: 'Sabueso de Caza',
    icon: '🐕',
    cost: 190,
    stats: 'Mov 10 · At 2 · Def 1 · PC 2',
    ability: 'Olfato infalible (+1 MEN contra emboscadas) y 1 vez por combate muerde al objetivo (-1 DC Defensa enemigo).',
  },
  {
    id: 'fam_buho',
    name: 'Búho Rúnico',
    icon: '🦉',
    cost: 210,
    stats: 'Mov 12 · At 1 · Def 1 · PC 1',
    ability: 'Ojo Arcano: +1 a pruebas de Mente (MEN) y te avisa si un cofre es un Mímico antes de abrirlo.',
  },
  {
    id: 'fam_ave_rapaz',
    name: 'Ave Rapaz de Presa',
    icon: '🦅',
    cost: 280,
    stats: 'Mov 12 · At 1 DC · Def 1 · PC 1',
    ability: 'Ignora Áreas de Influencia enemigas: puede atravesar enemigos, atacar con 1 DC y continuar su movimiento.',
  },
  {
    id: 'fam_murcielago',
    name: 'Murciélago Vampiro',
    icon: '🦇',
    cost: 340,
    stats: 'Mov 10 · At 1 DC · Def 1 · PC 2',
    ability: 'Ataca sin interrumpir su movimiento; por cada PC de daño que cause recupera +1 PC (hasta 3 PC máx.).',
  },
  {
    id: 'fam_lobo',
    name: 'Lobo de Guerra',
    icon: '🐺',
    cost: 480,
    stats: 'Mov 10 · At 2 DC · Def 1 · PC 3',
    ability: 'Puede atacar en diagonal y saltar trampas detectadas automáticamente.',
  },
  {
    id: 'fam_raptor',
    name: 'Raptor Cazador',
    icon: '🦖',
    cost: 680,
    stats: 'Mov 8 · At 2 DC · Def 2 · PC 3',
    ability: 'Puede atacar sin interrumpir su movimiento, abrir puertas normales y ser montado.',
  },
  {
    id: 'fam_dientes_sable',
    name: 'Tigre Dientes de Sable',
    icon: '🐅',
    cost: 820,
    stats: 'Mov 10 · At 3 DC · Def 3 · PC 5',
    ability: 'Ataca en diagonal y puede ser montado (en exteriores o salas grandes da Ventaja al jinete).',
  },
  {
    id: 'fam_oso',
    name: 'Oso de Combate',
    icon: '🐻',
    cost: 900,
    stats: 'Mov 8 · At 3 DC · Def 3 · PC 5',
    ability: 'Compañero blindado que puede ser montado y cargar hasta 2 objetos extra del héroe.',
  },
];

// ============================================================================
// EVENTOS DE CIUDAD (16 Eventos Ricos combinando AHQ Enhanced + HQ-D20)
// ============================================================================
export const TOWN_EVENTS_TABLE = [
  {
    id: 'te_1',
    title: 'Festival del Sol Imperial',
    tone: 'positivo',
    target: 'all',
    effect: 'Las calles celebran una gran victoria. Todos recuperan PC/PM al máximo, ganan +1 Fama y el grupo recibe 1 Ración de Mazmorra cada uno.',
    actions: [
      {
        id: 'claim_festival',
        label: '🎉 Aplicar Beneficio al Grupo (+PC/PM, +1 Ración, +1 Fama)',
        style: 'emerald',
        fullHeal: true,
        fameDelta: 1,
        materials: [{ id: 'racion_mazmorra', qty: 1 }],
        note: 'Todos celebran: PC/PM restaurados, +1 Ración de Mazmorra y +1 Fama.',
      },
    ],
  },
  {
    id: 'te_2',
    title: 'Caravana de Mercaderes Exóticos',
    tone: 'oportunidad',
    target: 'single',
    effect: 'Un mercader del Este vende un lote raro de suministros por 25 MO: contiene 2 Hierbas Lunares + 1 Polvo Rúnico.',
    actions: [
      {
        id: 'buy_caravan',
        label: '💰 Comprar Lote (-25 MO → 2 Hierbas + 1 Polvo Rúnico)',
        style: 'amber',
        goldDelta: -25,
        materials: [
          { id: 'hierba_lunar', qty: 2 },
          { id: 'polvo_runico', qty: 1 },
        ],
        note: 'Lote exótico comprado: +2 Hierbas Lunares y +1 Polvo Rúnico.',
      },
      {
        id: 'skip_caravan',
        label: '🚫 Pasar de largo',
        style: 'slate',
        note: 'El héroe deja pasar la caravana.',
      },
    ],
  },
  {
    id: 'te_3',
    title: 'Bolsillos Ligeros en la Taberna',
    tone: 'peligro',
    target: 'single',
    effect: 'Un ladrón intenta robar al héroe seleccionado. Tira MEN CD 13 en mesa: si falla pierde 15 MO; si lo atrapa recupera 10 MO y gana +1 Reputación.',
    actions: [
      {
        id: 'catch_thief',
        label: '✅ Éxito CD 13 (+10 MO y +1 Reputación)',
        style: 'emerald',
        goldDelta: 10,
        repDelta: 1,
        note: '¡Ladrón atrapado! +10 MO de recompensa y +1 Reputación.',
      },
      {
        id: 'robbed',
        label: '❌ Fallo CD 13 (-15 MO)',
        style: 'rose',
        goldDelta: -15,
        note: 'El carterista escapa con 15 MO.',
      },
    ],
  },
  {
    id: 'te_4',
    title: 'Herrero Ambulante Enano',
    tone: 'oportunidad',
    target: 'single',
    effect: 'Un maestro herrero ofrece afilar y reforzar el equipo de 1 héroe por 15 MO (entrega 1 Piedra de Afilar Enana + 1 Acero Templado).',
    actions: [
      {
        id: 'hire_smith',
        label: '⚒️ Pagar Afilado (-15 MO → +1 Acero + Piedra de Afilar)',
        style: 'amber',
        goldDelta: -15,
        materials: [{ id: 'chatarra_acero', qty: 1 }],
        lootItem: 'Piedra de Afilar Enana (+1 DC próximo combate)',
        note: 'El herrero entrega Acero Templado y Piedra de Afilar Enana.',
      },
      {
        id: 'skip_smith',
        label: '🚫 Rechazar',
        style: 'slate',
        note: 'El herrero sigue su camino.',
      },
    ],
  },
  {
    id: 'te_5',
    title: 'Fiebre de los Muelles',
    tone: 'peligro',
    target: 'all',
    effect: 'Una plaga leve azota el barrio bajo. Cada héroe tira FUE CD 12 en mesa: quienes fallen pagan 15 MO en el Templo o sufren -2 PC.',
    actions: [
      {
        id: 'pay_temple_all',
        label: '⛪ Pagar Cura en Templo (-15 MO a todos)',
        style: 'amber',
        goldDelta: -15,
        note: 'Todos pagan 15 MO en el Templo y evitan la fiebre.',
      },
      {
        id: 'suffer_fever',
        label: '🤒 Fallaron CON (-2 PC a todos)',
        style: 'rose',
        pcDelta: -2,
        note: 'La fiebre debilita al grupo (-2 PC).',
      },
      {
        id: 'resist_fever',
        label: '✅ Todos superaron FUE CD 12',
        style: 'emerald',
        note: 'El grupo resiste la plaga sin consecuencias.',
      },
    ],
  },
  {
    id: 'te_6',
    title: 'Rumor de Reliquia Olvidada',
    tone: 'oportunidad',
    target: 'single',
    effect: 'Un informante vende un mapa parcial por 20 MO: otorga +35 XP al héroe y 1 Pergamino Virgen.',
    actions: [
      {
        id: 'buy_map',
        label: '📜 Comprar Mapa (-20 MO → +35 XP y +1 Pergamino Virgen)',
        style: 'sky',
        goldDelta: -20,
        xpDelta: 35,
        materials: [{ id: 'pergamino_virgen', qty: 1 }],
        note: 'Mapa adquirido: +35 XP y +1 Pergamino Virgen.',
      },
      {
        id: 'skip_map',
        label: '🚫 Ignorar rumor',
        style: 'slate',
        note: 'El informante se marcha.',
      },
    ],
  },
  {
    id: 'te_7',
    title: 'Inquisidor en la Plaza',
    tone: 'mixto',
    target: 'single',
    effect: 'Los clérigos inspeccionan magia oscura. Tira SUE CD 12: si fallas pagas 15 MO de diezmo; si triunfas recibes Agua Bendita gratis (+1 Reputación).',
    actions: [
      {
        id: 'pass_inq',
        label: '✅ Éxito CD 12 (+Agua Bendita y +1 Rep)',
        style: 'emerald',
        repDelta: 1,
        lootItem: 'Frasco de Agua Bendita (2 daño a No-Muertos)',
        note: 'El Inquisidor bendice al héroe: +Agua Bendita y +1 Reputación.',
      },
      {
        id: 'fail_inq',
        label: '❌ Fallo CD 12 (Pagar 15 MO de diezmo)',
        style: 'rose',
        goldDelta: -15,
        note: 'El héroe paga 15 MO de diezmo obligatorio.',
      },
    ],
  },
  {
    id: 'te_8',
    title: 'Torneo de la Guardia',
    tone: 'oportunidad',
    target: 'single',
    effect: 'Un héroe puede inscribirse por 15 MO y tirar FUE (CD 14): si gana obtiene 45 MO (+30 netos) y +1 Fama; si pierde, solo pierde la apuesta.',
    actions: [
      {
        id: 'win_tourney',
        label: '🏆 Ganó Torneo (+30 MO netos y +1 Fama)',
        style: 'emerald',
        goldDelta: 30,
        fameDelta: 1,
        note: '¡Campeón de la arena! +30 MO netos y +1 Fama.',
      },
      {
        id: 'lose_tourney',
        label: '❌ Perdió Torneo (-15 MO)',
        style: 'rose',
        goldDelta: -15,
        note: 'Derrota honorable: -15 MO de inscripción.',
      },
      {
        id: 'skip_tourney',
        label: '🚫 No participar',
        style: 'slate',
        note: 'El héroe observa desde las gradas.',
      },
    ],
  },
  {
    id: 'te_9',
    title: 'Incendio en el Almacén Alquímico',
    tone: 'mixto',
    target: 'single',
    effect: 'Un héroe puede ayudar a apagar el fuego (FUE CD 13): éxito otorga 2 Hierbas Lunares + 1 Polvo Rúnico + 1 Reputación; fallo causa -2 PC por quemaduras.',
    actions: [
      {
        id: 'help_fire_ok',
        label: '✅ Éxito CD 13 (+2 Hierbas, +1 Polvo Rúnico, +1 Rep)',
        style: 'emerald',
        repDelta: 1,
        materials: [
          { id: 'hierba_lunar', qty: 2 },
          { id: 'polvo_runico', qty: 1 },
        ],
        note: '¡Almacén salvado! +2 Hierbas Lunares, +1 Polvo Rúnico y +1 Reputación.',
      },
      {
        id: 'help_fire_fail',
        label: '🔥 Fallo CD 13 (-2 PC por quemaduras)',
        style: 'rose',
        pcDelta: -2,
        note: 'El humo y las llamas hieren al héroe (-2 PC).',
      },
    ],
  },
  {
    id: 'te_10',
    title: 'Emboscada en el Callejón',
    tone: 'peligro',
    target: 'single',
    effect: 'Matones locales acorralan a un héroe. Tira FUE o AGI CD 13: éxito obtiene 15 MO y +20 XP; fallo sufre -2 PC y pierde 10 MO.',
    actions: [
      {
        id: 'beat_ambush',
        label: '⚔️ Éxito CD 13 (+15 MO y +20 XP)',
        style: 'emerald',
        goldDelta: 15,
        xpDelta: 20,
        note: '¡Emboscada repelida! +15 MO y +20 XP.',
      },
      {
        id: 'fail_ambush',
        label: '🩸 Fallo CD 13 (-2 PC y -10 MO)',
        style: 'rose',
        pcDelta: -2,
        goldDelta: -10,
        note: 'El héroe escapa herido (-2 PC y -10 MO).',
      },
    ],
  },
  {
    id: 'te_11',
    title: 'Agradecimiento del Concejo',
    tone: 'positivo',
    target: 'all',
    effect: 'Por sus hazañas recientes, la ciudad recompensa a cada héroe con +20 MO y +1 Fama.',
    actions: [
      {
        id: 'claim_council',
        label: '🏅 Cobrar Recompensa (+20 MO a cada héroe y +1 Fama)',
        style: 'emerald',
        goldDelta: 20,
        fameDelta: 1,
        note: 'El Concejo entrega +20 MO a cada héroe y +1 Fama.',
      },
    ],
  },
  {
    id: 'te_12',
    title: 'Subasta del Mercado Negro',
    tone: 'oportunidad',
    target: 'single',
    effect: 'Un encapuchado ofrece una caja misteriosa por 40 MO: contiene 1 Gema Abismal o 1 Esencia Espectral + 1 Poción aleatoria.',
    actions: [
      {
        id: 'buy_mystery_box',
        label: '🎁 Comprar Caja Misteriosa (-40 MO → Material Raro + Poción)',
        style: 'amber',
        goldDelta: -40,
        randomMaterialChoice: ['gema_abismal', 'esencia_espectral'],
        randomPotion: true,
        note: '¡Caja abierta! Se agregó 1 material raro y 1 poción aleatoria al héroe.',
      },
      {
        id: 'skip_mystery_box',
        label: '🚫 Rechazar oferta',
        style: 'slate',
        note: 'El encapuchado desaparece entre la niebla.',
      },
    ],
  },
  {
    id: 'te_13',
    title: 'Tormenta de Ceniza',
    tone: 'mixto',
    target: 'all',
    effect: 'Cae ceniza volcánica sobre la ciudad. Tiren MEN CD 12: si tienen éxito recolectan 1 Pólvora Negra por héroe; si fallan pagan 10 MO en reparaciones.',
    actions: [
      {
        id: 'ash_success',
        label: '✅ Éxito CD 12 (+1 Pólvora Negra a cada héroe)',
        style: 'emerald',
        materials: [{ id: 'polvora_negra', qty: 1 }],
        note: 'Ceniza aprovechada: +1 Pólvora Negra para cada héroe.',
      },
      {
        id: 'ash_fail',
        label: '❌ Fallo CD 12 (-10 MO a cada héroe)',
        style: 'rose',
        goldDelta: -10,
        note: 'Gastos de limpieza y refugio: -10 MO a cada héroe.',
      },
    ],
  },
  {
    id: 'te_14',
    title: 'Canto del Bardo Viajero',
    tone: 'positivo',
    target: 'all',
    effect: 'Las baladas sobre el grupo elevan el ánimo: todos recuperan todos sus PM y ganan +15 XP y +1 Fama.',
    actions: [
      {
        id: 'claim_bard',
        label: '🎵 Escuchar Balada (PM al máximo, +15 XP y +1 Fama)',
        style: 'emerald',
        fullPm: true,
        xpDelta: 15,
        fameDelta: 1,
        note: 'Todos recuperan PM al máximo, ganan +15 XP y +1 Fama.',
      },
    ],
  },
  {
    id: 'te_15',
    title: 'Impuesto de Guerra Imperial',
    tone: 'peligro',
    target: 'all',
    effect: 'La corona recauda fondos contra el Caos: cada héroe paga 15 MO (o acepta perder -1 Reputación por negarse).',
    actions: [
      {
        id: 'pay_tax',
        label: '💰 Pagar Impuesto (-15 MO a cada héroe)',
        style: 'amber',
        goldDelta: -15,
        note: 'Impuesto pagado: -15 MO por héroe.',
      },
      {
        id: 'refuse_tax',
        label: '🚫 Negarse (-1 Reputación)',
        style: 'rose',
        repDelta: -1,
        note: 'Los recaudadores anotan sus nombres (-1 Reputación).',
      },
    ],
  },
  {
    id: 'te_16',
    title: 'Visita de un Maestro Retirado',
    tone: 'positivo',
    target: 'all',
    effect: 'Un veterano comparte técnicas de combate en el Gremio antes de partir.',
    actions: [
      {
        id: 'claim_master',
        label: '🎓 Recibir Entrenamiento (+40 XP a cada héroe)',
        style: 'emerald',
        xpDelta: 40,
        note: 'Cada héroe recibe +40 XP del Maestro Retirado.',
      },
    ],
  },
  {
    id: 'te_17',
    title: 'Subasta Clandestina en los Muelles',
    tone: 'especial',
    target: 'all',
    effect: 'Un contrabandista abre un cofre sellado con emblemas de una torre destruida y ofrece pujar a ciegas.',
    actions: [
      {
        id: 'bid_auction',
        label: '🪙 Pujar 40 MO por el lote misterioso (+1 Polvo Rúnico y +75 MO en reliquias)',
        style: 'amber',
        goldDelta: 35,
        note: '¡Gran negocio! El contenido valía mucho más de lo pagado (+35 MO netas por héroe).',
      },
      {
        id: 'report_auction',
        label: '🛡️ Avisar a la Guardia del Bastión (+2 Reputación)',
        style: 'emerald',
        repDelta: 2,
        note: 'La guardia confisca el contrabando y premia vuestra lealtad (+2 Reputación).',
      },
    ],
  },
  {
    id: 'te_18',
    title: 'Torneo Relámpago en la Arena',
    tone: 'positivo',
    target: 'all',
    effect: 'Las gradas rugen: el campeón de la plaza reta a los recién llegados a un duelo amistoso con armas romas.',
    actions: [
      {
        id: 'join_arena',
        label: '⚔️ Subir a la arena (+50 MO y +35 XP)',
        style: 'emerald',
        goldDelta: 50,
        xpDelta: 35,
        note: 'El público ovaciona vuestra técnica (+50 MO y +35 XP).',
      },
      {
        id: 'watch_arena',
        label: '👀 Estudiar las guardias desde la grada (+25 XP)',
        style: 'slate',
        xpDelta: 25,
        note: 'Aprendéis trucos nuevos sin arriesgar un rasguño (+25 XP).',
      },
    ],
  },
  {
    id: 'te_19',
    title: 'El Acertijo del Oráculo Ciego',
    tone: 'especial',
    target: 'all',
    effect: 'En la plaza del templo, una anciana ciega susurra: "Quien responde qué se rompe con solo decir su nombre recibe mi bendición."',
    actions: [
      {
        id: 'ans_silence',
        label: '🤫 Responder: "El Silencio" (+2 Reputación y +40 XP)',
        style: 'emerald',
        repDelta: 2,
        xpDelta: 40,
        note: 'El oráculo sonríe y traza una runa dorada sobre vuestras frentes.',
      },
      {
        id: 'ans_glass',
        label: '🪞 Responder: "El Cristal" (Sin efecto)',
        style: 'slate',
        note: 'La anciana niega con dulzura y vuelve a su silencio.',
      },
    ],
  },
  {
    id: 'te_20',
    title: 'Caravana de Especias y Alquimistas',
    tone: 'positivo',
    target: 'all',
    effect: 'Mercaderes del sur llegan cargados de frascos exóticos buscando escoltas con buena fama.',
    actions: [
      {
        id: 'trade_caravan',
        label: '🧪 Intercambiar relatos de mazmorra (+35 MO y +1 Reputación)',
        style: 'emerald',
        goldDelta: 35,
        repDelta: 1,
        note: 'Los mercaderes agradecen vuestras advertencias sobre los caminos.',
      },
    ],
  },
  {
    id: 'te_21',
    title: 'Deuda de un Noble Agradecido',
    tone: 'positivo',
    target: 'all',
    effect: 'Un mensajero con librea azul os alcanza en la plaza: un familiar que salvasteis en misiones pasadas envía su gratitud.',
    actions: [
      {
        id: 'accept_noble_gold',
        label: '💰 Aceptar la bolsa de recompensa (+60 MO)',
        style: 'amber',
        goldDelta: 60,
        note: 'Recibís una generosa bolsa con sello nobiliario (+60 MO).',
      },
      {
        id: 'refuse_noble_gold',
        label: '👑 Rechazar el oro por honor (+3 Reputación)',
        style: 'emerald',
        repDelta: 3,
        note: 'Vuestro gesto corre de boca en boca por toda la ciudad (+3 Reputación).',
      },
    ],
  },
  {
    id: 'te_22',
    title: 'Fuego Nocturno en los Establos',
    tone: 'mixto',
    target: 'all',
    effect: 'Las campanas tañen a medianoche: un incendio amenaza los establos junto a vuestra posada.',
    actions: [
      {
        id: 'help_fire',
        label: '🔥 Ayudar a sacar los caballos y apagar las llamas (+2 Reputación y +30 XP)',
        style: 'emerald',
        repDelta: 2,
        xpDelta: 30,
        note: 'Los vecinos os aclaman como héroes del barrio (+2 Reputación, +30 XP).',
      },
      {
        id: 'guard_gear',
        label: '🎒 Proteger vuestro equipo dentro de la posada (Sin cambios)',
        style: 'slate',
        note: 'Vuestras pertenencias quedan a salvo mientras la guardia controla el fuego.',
      },
    ],
  },
];

export function rollTownEvent() {
  const raw = TOWN_EVENTS_TABLE[Math.floor(Math.random() * TOWN_EVENTS_TABLE.length)];
  return {
    ...raw,
    // Ocultar spoilers de recompensas/fallos en los botones de acción hasta que el grupo elija
    actions: (raw.actions || []).map((a) => ({
      ...a,
      label: stripChoiceSpoilers(a.label),
    })),
  };
}

// ============================================================================
// ENTRADA NARRATIVA + EVENTOS PERSONALES INDEPENDIENTES DE CIUDAD (CELULAR)
// Adaptados a Rasgo (Quirk), Profesión, Clase, Raza y Modo Supervivencia
// ============================================================================
export function generatePersonalCityArrival(hero, cityMode = 'relaxed') {
  const name = hero?.name || 'Aventurero';
  const isSurv = cityMode === 'survival';
  const scenes = isSurv
    ? [
        `Las puertas de hierro de El Bastión chirrían bajo una lluvia fría. Los guardias revisan cada capa con recelo y el aire huele a hierro y carbón. ${name}, en Modo Supervivencia cada moneda cuenta y las sombras de los callejones observan...`,
        `Las antorchas parpadean en la plaza empedrada mientras las campanas anuncian el toque de queda. Mercaderes nerviosos cierran sus puestos temprano. ${name}, cruzar las murallas hoy exige astucia y mantener tu oro a salvo.`,
      ]
    : [
        `Las grandes puertas de piedra de El Bastión se abren ante ti. El aroma a pan recién horneado, acero templado y especias alquímicas llena la avenida principal. ${name}, el murmullo de la taberna y el brillo de la forja te dan la bienvenida.`,
        `Banderines dorados ondean sobre las torres del Bastión mientras los bardos afinan sus laúdes en la plaza. Al reconocerte por tus hazañas, varios ciudadanos apartan el paso con admiración. ¿Qué te espera hoy en las calles, ${name}?`,
        `La niebla del camino queda atrás y las farolas cálidas iluminan el mercado del Bastión. Herreros golpean el yunque al compás de las risas en El Grifo Dorado. Es tu momento de recorrer la ciudad a tu ritmo, ${name}.`,
      ];
  return scenes[Math.floor(Math.random() * scenes.length)];
}

export function stripChoiceSpoilers(label = '') {
  return String(label)
    .replace(/\s*\([^)]*(?:MO|XP|PC|PM|Fama|Rep|Reputación|Acero|Polvo|Hierba|Aceite|Ración|Esencia|Pólvora|Huesos|Glándula|DC|temp|combate|gratis)[^)]*\)/gi, '')
    .trim();
}

export function generatePersonalCityEvent(hero, cityMode = 'relaxed') {
  const isSurv = cityMode === 'survival';
  const quirkId = hero?.quirk?.id || '';
  const profId = hero?.professionId || '';
  const clsId = hero?.classId || '';
  const raceId = hero?.raceId || '';
  const gold = Number(hero?.gold || 0);

  const personalPool = [];

  // --- 1. EVENTOS POR RASGO DEL HÉROE (8 Rasgos v6.1) ---
  if (quirkId === 'corazon_de_hierro' || quirkId === 'vanguardia_implacable') {
    personalPool.push({
      id: 'pe_quirk_vanguardia',
      tag: '🛡️ Tu Rasgo en Acción',
      title: 'Desafío en el Patio de Armas',
      story: 'El capitán de la Guardia Imperial busca a alguien capaz de aguantar un intercambio real con escudo y acero frente a los reclutas.',
      choices: [
        {
          label: '⚔️ Subir al círculo y demostrar tu temple',
          goldDelta: 25,
          xpDelta: 25,
          materialId: 'chatarra_acero',
          materialQty: 1,
          outcome: 'Tu firmeza deja sin palabras al instructor: recibes 25 MO, +25 XP y 1 Acero Templado.',
        },
        {
          label: '🛡️ Entrenar tu postura defensiva con los veteranos',
          buff: { id: 'city_postura', label: '🛡️ Postura Férrea (+1 DC Def 1er combate)', type: 'buff', duration: 99, defendMod: 1 },
          outcome: 'Afianzaste tu guardia: entras a la próxima misión con +1 DC de Defensa en el primer combate.',
        },
      ],
    });
  }
  if (quirkId === 'instinto_cazador' || quirkId === 'paso_fantasma') {
    personalPool.push({
      id: 'pe_quirk_caza',
      tag: '🏹 Tu Rasgo en Acción',
      title: 'Rastro Nocturno en los Tejados',
      story: 'Al caer la tarde notas huellas frescas de un espía enemigo cruzando los tejados cerca de la armería del Bastión.',
      choices: [
        {
          label: '🌑 Seguir el rastro en silencio y emboscarlo',
          goldDelta: 30,
          materialId: 'glandula_veneno',
          materialQty: 1,
          outcome: 'Lo interceptas antes de que escape: recuperas 30 MO y 1 Glándula de Veneno.',
        },
        {
          label: '🏅 Entregar su mapa de vigilancia a la Guardia',
          repDelta: 1,
          xpDelta: 25,
          outcome: 'El capitán asegura las murallas gracias a ti (+1 Reputación y +25 XP).',
        },
      ],
    });
  }
  if (quirkId === 'sangre_arcana' || quirkId === 'alma_inquebrantable') {
    personalPool.push({
      id: 'pe_quirk_arcano',
      tag: '✨ Tu Rasgo en Acción',
      title: 'La Grieta de Éter en la Plaza',
      story: 'Una reliquia maldita incautada por los clérigos empieza a vibrar con energía oscura en medio del mercado.',
      choices: [
        {
          label: '🔮 Contener el pulso arcano con tu voluntad',
          materialId: 'polvo_runico',
          materialQty: 1,
          healPM: 4,
          repDelta: 1,
          outcome: 'Estabilizas la reliquia sin que nadie salga herido: obtienes 1 Polvo Rúnico, PM al máximo y +1 Reputación.',
        },
        {
          label: '📖 Estudiar sus runas antes de sellarla',
          xpDelta: 35,
          outcome: 'Descifras un patrón antiguo de Zargon (+35 XP).',
        },
      ],
    });
  }
  if (quirkId === 'manos_de_oro' || quirkId === 'tactico_de_campo') {
    personalPool.push({
      id: 'pe_quirk_fortuna',
      tag: '🪙 Tu Rasgo en Acción',
      title: 'La Subasta Cerrada del Puerto',
      story: 'Un mercader nervioso subasta un lote sellado de suministros imperiales antes de que cierre el puerto.',
      choices: [
        {
          label: '🤝 Negociar el lote con astucia',
          goldDelta: 35,
          materialId: 'racion_mazmorra',
          materialQty: 1,
          outcome: 'Cierras un trato brillante: ganas 35 MO de ganancia neta y 1 Ración de Mazmorra.',
        },
        {
          label: '🧭 Organizar el reparto para el Gremio',
          repDelta: 1,
          xpDelta: 20,
          outcome: 'El Gremio valora tu liderazgo (+1 Reputación y +20 XP).',
        },
      ],
    });
  }

  // --- 2. EVENTOS POR PROFESIÓN ---
  if (profId === 'herrero' || profId === 'minero') {
    personalPool.push({
      id: 'pe_prof_forja',
      tag: '⚒️ Tu Profesión en Acción',
      title: 'Encargo Urgente de la Guardia',
      story: 'El sargento necesita reparar bisagras y hebillas de escudo antes del cambio de guardia.',
      choices: [
        {
          label: '⚒️ Hacer el trabajo rápido (+30 MO y +1 Acero Templado)',
          goldDelta: 30,
          materialId: 'chatarra_acero',
          materialQty: 1,
          outcome: 'Trabajo impecable: te pagan 30 MO y te quedas con 1 Acero Templado sobrante.',
        },
        {
          label: '🏅 Hacerlo gratis por la ciudad (+1 Reputación)',
          repDelta: 1,
          outcome: 'La guardia recuerda tu gesto generoso (+1 Reputación).',
        },
      ],
    });
  } else if (profId === 'alquimista' || profId === 'escriba') {
    personalPool.push({
      id: 'pe_prof_arcano',
      tag: '🧪 Tu Profesión en Acción',
      title: 'Consulta en la Torre del Sabio',
      story: 'Un erudito te pide ayuda para estabilizar una tinta rúnica y clasificar hierbas recién traídas de Elethorn.',
      choices: [
        {
          label: '✨ Estabilizar la fórmula (+1 Polvo Rúnico y +1 Hierba Lunar)',
          materialId: 'polvo_runico',
          materialQty: 1,
          goldDelta: 15,
          outcome: 'Tu precisión evita un desastre: recibes 15 MO y 1 Polvo Rúnico.',
        },
        {
          label: '📜 Copiar notas secretas (+30 XP)',
          xpDelta: 30,
          outcome: 'Aprendes secretos de antiguos conjuros (+30 XP).',
        },
      ],
    });
  } else if (profId === 'sacerdote' || profId === 'cazador' || profId === 'explorador' || profId === 'mercader') {
    personalPool.push({
      id: 'pe_prof_gremio',
      tag: '🧭 Tu Profesión en Acción',
      title: 'Rumor Valioso en el Gremio',
      story: 'Un mensajero agotado llega desde las fronteras con noticias sobre las hordas de Zargon y busca a alguien con tu oficio.',
      choices: [
        {
          label: '🗺️ Ayudarlo y cobrar la tarifa (+25 MO y +1 Ración)',
          goldDelta: 25,
          materialId: 'racion_mazmorra',
          materialQty: 1,
          outcome: 'Te entrega 25 MO y provisiones frescas para tu próxima incursión.',
        },
        {
          label: '🎯 Estudiar sus mapas tácticos (+25 XP y +1 Fama)',
          xpDelta: 25,
          fameDelta: 1,
          outcome: 'Compartes inteligencia clave con el Bastión (+25 XP y +1 Fama).',
        },
      ],
    });
  }

  // --- 3. EVENTOS POR CLASE / RAZA ---
  if (['mago', 'brujo', 'nigromante', 'mago_batalla', 'exorcista'].includes(clsId)) {
    personalPool.push({
      id: 'pe_cls_arcano',
      tag: '🔮 Resonancia de tu Clase Mágica',
      title: 'El Cristal Vibrante de la Fuente',
      story: 'Al pasar junto a la fuente central, tu sensibilidad arcana detecta un eco mágico latente bajo el agua.',
      choices: [
        {
          label: '✨ Absorber la chispa (+1 Polvo Rúnico y PM al máximo)',
          materialId: 'polvo_runico',
          materialQty: 1,
          healPM: 6,
          outcome: 'La energía arcana fluye por tus venas: recuperas PM y recoges 1 Polvo Rúnico.',
        },
        {
          label: '📖 Compartir el hallazgo con el Escriba (+25 MO y +20 XP)',
          goldDelta: 25,
          xpDelta: 20,
          outcome: 'El Escriba documenta la anomalía y te recompensa con 25 MO y +20 XP.',
        },
      ],
    });
  } else if (['picaro', 'explorador', 'tirador_asedio'].includes(clsId) || ['elfo_oscuro', 'mediano', 'feliniano'].includes(raceId)) {
    personalPool.push({
      id: 'pe_cls_sombras',
      tag: '🗡️ Oportunidad en los Callejones',
      title: 'El Susurro del Mercado Nocturno',
      story: 'Un contacto encapuchado te reconoce y te ofrece información o suministros discretos.',
      choices: [
        {
          label: '🧪 Comprar toxina barata (-15 MO → +1 Glándula de Veneno)',
          goldDelta: -15,
          materialId: 'glandula_veneno',
          materialQty: 1,
          outcome: 'Consigues una Glándula de Veneno de primera calidad a precio de calle.',
        },
        {
          label: '🎲 Apostar a los dados cargados (+25 MO)',
          goldDelta: 25,
          outcome: 'Notas su truco antes que él y le ganas 25 MO limpiamente.',
        },
      ],
    });
  } else {
    personalPool.push({
      id: 'pe_cls_vanguardia',
      tag: '🛡️ Orgullo de Guerrero',
      title: 'Aclamación en la Plaza de Armas',
      story: 'Un grupo de jóvenes reclutas te pide consejos para enfrentarse a Orcos y No Muertos.',
      choices: [
        {
          label: '⚔️ Darles una clase rápida (+25 XP y +1 Fama)',
          xpDelta: 25,
          fameDelta: 1,
          outcome: 'Los reclutas te ovacionan; tu nombre corre por toda la ciudad (+25 XP, +1 Fama).',
        },
        {
          label: '🛡️ Aceptar su tributo de gratitud (+20 MO)',
          goldDelta: 20,
          outcome: 'Reúnen 20 MO para agradecer tu tiempo y consejos.',
        },
      ],
    });
  }

  // --- 4. EVENTOS DE MODO SUPERVIVENCIA (SI ESTÁ ACTIVO — PÉRDIDA PROPORCIONAL AL ORO EN BOLSILLO) ---
  const survivalPool = [];
  if (isSurv) {
    const pctLoss = (pct, minAmt, maxAmt) => {
      if (gold <= 0) return 0;
      return Math.min(gold, Math.max(minAmt, Math.min(maxAmt, Math.round(gold * pct))));
    };
    const stolenAmt = pctLoss(0.18, 10, 45);
    const taxAmt = pctLoss(0.15, 10, 40);
    const ambushLoss = pctLoss(0.22, 15, 55);
    const escapeLoss = pctLoss(0.14, 10, 35);
    const upkeepLoss = pctLoss(0.12, 10, 30);

    // 4A. Inevitable: Carterista Experto (si usó el Banco, no le quitan nada!)
    survivalPool.push({
      id: 'pe_surv_carterista',
      tag: '🔥 Supervivencia · Inevitable',
      title: 'Manos Rápidas en la Multitud',
      story: 'Al cruzar el bullicio del mercado sientes un tirón fugaz en tu cinturón. Cuando volteas, el ladrón ya desapareció entre las capas y carretas.',
      choices: [
        {
          label: '😣 Revisar tu bolsa de monedas',
          goldDelta: -stolenAmt,
          outcome:
            stolenAmt > 0
              ? `¡Te vaciaron parte del cinturón! Perdiste ${stolenAmt} MO. (Consejo: guarda tu oro en el Banco antes de salir).`
              : '¡Tuviste suerte! Al no cargar oro suelto fuera del Banco, el carterista se fue con las manos vacías.',
        },
      ],
    });

    // 4B. Inevitable: Impuesto de Guerra Imperial
    survivalPool.push({
      id: 'pe_surv_impuesto',
      tag: '🔥 Supervivencia · Inevitable',
      title: 'Peaje de Guerra en las Murallas',
      story: 'Los recaudadores de la Guardia Imperial cierran el paso con alabardas y exigen el tributo obligatorio de defensa contra las hordas de Zargon.',
      choices: [
        {
          label: '🪙 Entregar el tributo a los guardias',
          goldDelta: -taxAmt,
          outcome:
            taxAmt > 0
              ? `Pagaste ${taxAmt} MO de peaje de guerra para cruzar las murallas del Bastión.`
              : 'Al ver tu bolsa vacía, el capitán te deja pasar con una advertencia severa.',
        },
      ],
    });

    // 4C. Complicado de superar: Emboscada en el Callejón (difícil)
    survivalPool.push({
      id: 'pe_surv_callejon',
      tag: '🔥 Supervivencia · Alto Riesgo',
      title: 'Emboscada en el Callejón Neblinoso',
      story: 'Tres rufianes armados con cachiporras te cierran el paso en un atajo oscuro hacia la posada y exigen tu bolsa.',
      choices: [
        {
          label: '⚔️ Plantar cara e intentar abrirte paso',
          riskyCheck: {
            successChance: ['guerrero', 'barbaro', 'caballero', 'paladin', 'picaro', 'monje', 'maestro_armas', 'caballero_runico'].includes(clsId) ? 0.42 : 0.30,
            success: {
              xpDelta: 25,
              outcome: '¡Contra todo pronóstico logras desarmar al líder y los rufianes huyen! Conservas todo tu oro y ganas +25 XP.',
            },
            fail: {
              goldDelta: -ambushLoss,
              pcDelta: -2,
              outcome: `Te superan en número: recibes un golpe fuerte (-2 PC)${ambushLoss > 0 ? ` y te arrebatan ${ambushLoss} MO antes de escapar` : ' antes de lograr zafarte'}.`,
            },
          },
        },
        {
          label: '🏃 Lanzar monedas al suelo y correr',
          goldDelta: -escapeLoss,
          outcome:
            escapeLoss > 0
              ? `Mientras se pelean por las ${escapeLoss} MO en el suelo, escapas ileso hacia la avenida principal.`
              : 'Logras escabullirte entre la niebla sin sufrir heridas.',
        },
      ],
    });

    // 4D. Inevitable: Mantenimiento de Emergencia
    survivalPool.push({
      id: 'pe_surv_asedio',
      tag: '🔥 Supervivencia · Escasez',
      title: 'Escasez de Suministros en El Bastión',
      story: 'El asedio encareció el cuero, las correas y las provisiones básicas. Tu equipo necesita reparaciones inmediatas para no fallar en la próxima mazmorra.',
      choices: [
        {
          label: '🛠️ Pagar el mantenimiento de emergencia',
          goldDelta: -upkeepLoss,
          pcDelta: 1,
          outcome:
            upkeepLoss > 0
              ? `Gastaste ${upkeepLoss} MO en reparaciones y vendas de emergencia (+1 PC).`
              : 'El artesano te fía un remiendo básico al verte sin monedas (+1 PC).',
        },
      ],
    });
  }

  // --- 5. EVENTOS GENERALES DRAMÁTICOS Y EMOCIONANTES (SIN SPOILERS) ---
  const generalPool = [
    {
      id: 'pe_gen_duelo_callejon',
      tag: '⚔️ Tensión en El Bastión',
      title: 'El Reto del Mercenario Borracho',
      story:
        'Un mercenario veterano con cicatrices cruza su espada frente a ti en la puerta de El Grifo Dorado: "¡Así que tú eres uno de los supuestos héroes! Si no eres capaz de desarmarme en tres segundos, me pagas la ronda de toda la mesa."',
      choices: [
        {
          label: '⚔️ Aceptar el cruce de aceros ante la multitud',
          riskyCheck: {
            successChance: 0.62,
            success: {
              xpDelta: 30,
              repDelta: 1,
              goldDelta: 25,
              outcome:
                '¡Lo desarmas con un giro impecable! La taberna estalla en aplausos: el mercenario te lanza su bolsa de apuesta (+25 MO, +30 XP y +1 Reputación).',
            },
            fail: {
              goldDelta: -15,
              pcDelta: -1,
              outcome:
                'Su golpe de empuñadura te toma desprevenido (-1 PC). Entre risas de la posada cumples tu palabra y pagas la ronda (-15 MO).',
            },
          },
        },
        {
          label: '🍺 Invitarle una jarra y sacarle secretos de la mazmorra',
          goldDelta: -10,
          xpDelta: 25,
          materialId: 'racion_mazmorra',
          materialQty: 1,
          outcome:
            'El mercenario baja la guardia, te cuenta puntos ciegos de las patrullas de Zargon (+25 XP) y te comparte provisiones secas (-10 MO).',
        },
      ],
    },
    {
      id: 'pe_gen_caja_acertijo',
      tag: '🔐 Misterio en el Mercado',
      title: 'La Caja de Latón del Relojero',
      story:
        'Un anciano relojero apoya un cubo metálico con tres diales frente a ti: "Nadie en la plaza ha podido abrirlo sin activar la chispa. Si aciertas el truco, lo que hay dentro es tuyo... si fallas, pagarás la pólvora."',
      choices: [
        {
          label: '🧠 Analizar el clic de los engranajes y girar los diales',
          riskyCheck: {
            successChance: 0.58,
            success: {
              goldDelta: 30,
              materialId: 'polvo_runico',
              materialQty: 1,
              outcome:
                '¡Clic perfecto! La tapa salta revelando monedas antiguas y un frasco de Polvo Rúnico (+30 MO y +1 Polvo Rúnico).',
            },
            fail: {
              pcDelta: -1,
              goldDelta: -10,
              outcome:
                '¡BUM! Una chispa te chamusca los dedos (-1 PC) y el relojero cobra 10 MO por recargar el mecanismo.',
            },
          },
        },
        {
          label: '🍀 Probar una combinación al azar confiando en tu instinto',
          riskyCheck: {
            successChance: 0.45,
            success: {
              goldDelta: 45,
              xpDelta: 20,
              outcome:
                '¡Increíble golpe de suerte! El relojero queda boquiabierto mientras recoges 45 MO y +20 XP.',
            },
            fail: {
              pcDelta: -1,
              outcome:
                'El cubo escupe humo verde a tu cara (-1 PC) y se bloquea hasta el día siguiente.',
            },
          },
        },
      ],
    },
    {
      id: 'pe_gen_sospechoso_culto',
      tag: '🕯️ Intriga en las Sombras',
      title: 'El Encapuchado de la Fuente',
      story:
        'Al anochecer ves a un encapuchado deslizar un frasco oscuro hacia el pozo del barrio bajo. Al escuchar tus pasos gira bruscamente con una daga en la mano.',
      choices: [
        {
          label: '⚡ Lanzarte a interceptarlo antes de que suelte el frasco',
          riskyCheck: {
            successChance: 0.65,
            success: {
              repDelta: 1,
              materialId: 'glandula_veneno',
              materialQty: 1,
              goldDelta: 20,
              outcome:
                '¡Evitaste que envenenara el agua! El espía huye dejando el veneno sellado y la guardia te recompensa (+20 MO, +1 Glándula de Veneno y +1 Reputación).',
            },
            fail: {
              pcDelta: -2,
              outcome:
                'Te lanza humo a los ojos y logra rozarte con su hoja al escapar (-2 PC), aunque al menos el frasco se rompió fuera del pozo.',
            },
          },
        },
        {
          label: '🗣️ Gritar la alarma para que acuda la Guardia Imperial',
          repDelta: 1,
          xpDelta: 15,
          outcome:
            'El encapuchado salta la tapia al oír las botas de la guardia. El sargento te agradece la alerta (+1 Reputación y +15 XP).',
        },
      ],
    },
    {
      id: 'pe_gen_incendio_taller',
      tag: '🔥 Emergencia en la Avenida',
      title: 'Chispas en el Carro de Pólvora',
      story:
        '¡Un eje roto hace saltar chispas sobre una carreta cargada de barriles de pólvora frente a la Herrería! La gente corre gritando en todas direcciones.',
      choices: [
        {
          label: '💪 Empujar el barril ardiendo hacia la fuente antes de que estalle',
          riskyCheck: {
            successChance: 0.60,
            success: {
              goldDelta: 30,
              materialId: 'polvora_negra',
              materialQty: 1,
              repDelta: 1,
              outcome:
                '¡Héroe del día! El barril cae al agua chisporroteando y el maestro herrero te regala 30 MO, +1 Pólvora Negra y +1 Reputación.',
            },
            fail: {
              pcDelta: -2,
              materialId: 'chatarra_acero',
              materialQty: 1,
              outcome:
                'La explosión menor te lanza contra un muro (-2 PC), pero salvaste la calle y rescatas 1 Acero Templado entre los restos.',
            },
          },
        },
        {
          label: '🛡️ Cubrir a los civiles cercanos y apartarlos del peligro',
          repDelta: 1,
          xpDelta: 20,
          outcome:
            'Un barril estalla dañando un toldo, pero nadie sale herido gracias a ti (+1 Reputación y +20 XP).',
        },
      ],
    },
  ];

  // En Modo Supervivencia: 45% probabilidad de disparar un evento duro de Supervivencia (más alto si lleva mucho oro suelto)
  const survChance = isSurv ? (gold >= 80 ? 0.55 : 0.40) : 0;
  let rawEv;
  if (isSurv && survivalPool.length > 0 && Math.random() < survChance) {
    rawEv = survivalPool[Math.floor(Math.random() * survivalPool.length)];
  } else {
    const usePersonal = personalPool.length > 0 && Math.random() < 0.72;
    const chosenPool = usePersonal ? personalPool : generalPool;
    rawEv = chosenPool[Math.floor(Math.random() * chosenPool.length)];
  }
  // Limpiar cualquier spoiler de recompensas/costes en los botones: el jugador elige por pura narrativa y descubre el resultado después
  return {
    ...rawEv,
    choices: (rawEv.choices || []).map((ch) => ({
      ...ch,
      label: stripChoiceSpoilers(ch.label),
    })),
  };
}
