// ============================================================================
// PODERES SECRETOS DE ZARGON (31 Zargon Skills · HeroQuest Hausregeln)
// + SISTEMA DE INICIATIVA DINÁMICA (Estilo AGS)
// ============================================================================

export const ZARGON_SKILLS_31 = [
  // ==================== PODERES GENERALES DE ZARGON (DM) ====================
  {
    id: 'z_monster_level_up',
    name: 'Subir Nivel a Monstruo',
    icon: '⬆️',
    category: 'general',
    actionType: 'Acción Especial',
    reusable: false,
    canStack: true,
    monsters: ['Zargon (DM)'],
    trigger: 'Al colocar cualquier monstruo en el tablero.',
    effect:
      'Aumenta en +1 los Puntos de Cuerpo (PC) o los Puntos de Mente (PM) de ese monstruo y anuncia sus nuevos atributos a los héroes. Puede elegirse varias veces al inicio de la misión.',
    heroBroadcast:
      '¡Zargon infunde energía oscura en un monstruo recién aparecido (+1 PC o +1 PM)!',
  },
  {
    id: 'z_sweaty_hands',
    name: 'Manos Sudorosas',
    icon: '💦',
    category: 'general',
    actionType: 'Acción Especial',
    reusable: false,
    monsters: ['Zargon (DM)'],
    trigger: 'Justo cuando un héroe no saca ninguna Calavera en su tirada de ataque.',
    effect:
      'El arma se le resbala de las manos y no puede volver a atacar. Al inicio de sus siguientes turnos, lanza 1D6 por cada Punto de Mente (PM): si saca al menos un 6, recupera su arma y termina el efecto.',
    heroBroadcast:
      '¡Manos Sudorosas! Tu arma resbala al fallar el ataque. Al inicio de tu turno tira 1D6 por cada PM (necesitas un 6 para recuperarla).',
  },
  {
    id: 'z_heal_monsters',
    name: 'Curación Oscura',
    icon: '🩸',
    category: 'general',
    actionType: 'Acción Especial',
    reusable: false,
    monsters: ['Zargon (DM)'],
    trigger: 'En cualquier momento durante el turno de Zargon.',
    effect:
      'Lanza 1D6 y reparte esos puntos para curar a cualquier monstruo en el tablero (sin superar sus PC iniciales).',
    heroBroadcast:
      '¡Zargon canaliza magia oscura y cura a sus criaturas heridas en el tablero (1D6 PC repartidos)!',
  },
  {
    id: 'z_stumble',
    name: 'Tropezón Ruidoso',
    icon: '🦶',
    category: 'general',
    actionType: 'Acción Especial',
    reusable: false,
    monsters: ['Zargon (DM)'],
    trigger: 'Cuando un héroe saca menos de 6 en su tirada de movimiento.',
    effect:
      'El héroe no se mueve y lanza 1D6 por cada PM. Si no saca ningún 6, tropieza haciendo ruido y atrae a 2 Monstruos Errantes inmediatamente.',
    heroBroadcast:
      '¡Tropezón! Lanza 1D6 por cada PM: si no sacas ningún 6, el ruido atrae a 2 Monstruos Errantes.',
  },
  {
    id: 'z_stair_walker',
    name: 'Cambia-Escaleras',
    icon: '🪜',
    category: 'general',
    actionType: 'Acción Especial',
    reusable: false,
    monsters: ['Zargon (DM)'],
    trigger: 'En el turno de Zargon, si ningún héroe tiene línea de visión a la escalera.',
    effect:
      'Mueve la loseta de Escalera a 4 casillas vacías en cualquier zona explorada (sin dejar atrapados a los héroes sin salida).',
    heroBroadcast:
      '¡La mazmorra se retuerce! Las escaleras han cambiado de lugar en la oscuridad.',
  },
  {
    id: 'z_confusion',
    name: 'Confusión',
    icon: '🌀',
    category: 'general',
    actionType: 'Acción Especial',
    reusable: false,
    monsters: ['Zargon (DM)'],
    trigger: 'En cualquier momento durante el turno de Zargon.',
    effect:
      'Zargon decide inmediatamente el orden de turno (Iniciativa) de los héroes para la siguiente ronda.',
    heroBroadcast:
      '¡Confusión Arcana! Zargon altera y decide el orden de turno de los héroes en la próxima ronda.',
  },
  {
    id: 'z_door_puzzle',
    name: 'Puerta con Acertijo',
    icon: '🔐',
    category: 'general',
    actionType: 'Acción Especial',
    reusable: true,
    monsters: ['Zargon (DM)'],
    trigger: 'En cuanto un héroe pide abrir una puerta.',
    effect:
      'El héroe lanza 1D6 por cada PM. Si no saca ningún 6, la puerta sigue cerrada, pierde 1 PC y Zargon recupera este poder (solo utilizable en esa misma puerta).',
    heroBroadcast:
      '¡Puerta Sellada por Acertijo! Tira 1D6 por cada PM: si no sacas un 6, sigue cerrada y sufres -1 PC.',
  },
  {
    id: 'z_collapse',
    name: 'Derrumbe',
    icon: '🪨',
    category: 'general',
    actionType: 'Acción Especial',
    reusable: false,
    monsters: ['Zargon (DM)'],
    trigger: 'En cualquier momento del turno de Zargon.',
    effect:
      'Elige una sala explorada y anuncia que el techo está colapsando. Al inicio del próximo turno de Zargon, TODOS los héroes y monstruos que sigan en esa sala pierden 3 PC y 2 PM.',
    heroBroadcast:
      '¡ALERTA DE DERRUMBE! El techo de la sala va a colapsar en el próximo turno de Zargon (-3 PC y -2 PM a quien siga adentro). ¡Salgan de ahí!',
  },
  {
    id: 'z_flammable',
    name: 'Chimenea Inflamable',
    icon: '🔥',
    category: 'general',
    actionType: 'Acción Especial',
    reusable: true,
    monsters: ['Zargon (DM)'],
    trigger: 'Cuando un héroe termina su turno adyacente a una chimenea/hoguera.',
    effect:
      'El héroe lanza 1D6 por cada PM: si no saca ningún 6, una llamarada lo alcanza y pierde 1 PC. (Zargon conserva este poder toda la misión).',
    heroBroadcast:
      '¡Llamarada de la Chimenea! Lanza 1D6 por cada PM: si no sacas ningún 6, pierdes 1 PC.',
  },
  {
    id: 'z_one_last_challenge',
    name: 'Una Última Prueba',
    icon: '⚔️',
    category: 'general',
    actionType: 'Acción Especial',
    reusable: false,
    monsters: ['Zargon (DM)'],
    trigger: 'En vez de Patrulla, si no hay monstruos en el tablero y nadie ve la escalera.',
    effect:
      'Coloca 1 miniatura de cualquier monstruo de la caja justo al lado de la escalera de salida.',
    heroBroadcast:
      '¡Un último guardián bloquea la salida cerca de las escaleras!',
  },
  {
    id: 'z_rotating_bookcase',
    name: 'Librero Giratorio',
    icon: '📚',
    category: 'general',
    actionType: 'Acción Especial',
    reusable: true,
    monsters: ['Zargon (DM)'],
    trigger: 'Cuando un héroe se mueve adyacente a una estantería/librero.',
    effect:
      'Su movimiento termina de inmediato y lanza 1D6 por cada PM. Si no saca ningún 6, el librero gira y lo teletransporta a la casilla de la Escalera. Si saca 6, Zargon recupera este poder.',
    heroBroadcast:
      '¡Trampa de Librero Giratorio! Tu movimiento se detiene. Tira 1D6 por cada PM o serás enviado de vuelta a las escaleras.',
  },

  // ==================== PODERES DE CUALQUIER MONSTRUO (?) ====================
  {
    id: 'z_terrify',
    name: 'Aterrorizar',
    icon: '😱',
    category: 'monster',
    actionType: 'Acción',
    reusable: false,
    monsters: ['Cualquier monstruo'],
    trigger: 'En el turno del monstruo elegido (en vez de atacar).',
    effect:
      'Lanza tantos Dados de Combate como su valor de Ataque. Cada héroe en su línea de visión pierde 1 PM por cada Calavera obtenida.',
    heroBroadcast:
      '¡Grito Aterrador! Todos los héroes en línea de visión pierden 1 PM por cada Calavera que saque el monstruo.',
  },
  {
    id: 'z_climb',
    name: 'Trepar Mueble',
    icon: '🧗',
    category: 'monster',
    actionType: 'Acción Libre',
    reusable: false,
    monsters: ['Cualquier monstruo'],
    trigger: 'En el turno de un monstruo adyacente a una mesa, librero, armario o potro.',
    effect:
      'Coloca al monstruo sobre el mueble. Se considera adyacente a todas las casillas alrededor del mueble y gana +1 Dado de Combate en Ataque y Defensa mientras esté arriba.',
    heroBroadcast:
      '¡Un monstruo trepa sobre el mobiliario! Obtiene posición elevada (+1 dado en Ataque y Defensa).',
  },
  {
    id: 'z_loot_rack',
    name: 'Saquear Armero',
    icon: '🗡️',
    category: 'monster',
    actionType: 'Acción Libre',
    reusable: false,
    monsters: ['Cualquier monstruo'],
    trigger: 'Cuando un monstruo está junto a un Armero (Weapon Rack).',
    effect:
      'El monstruo toma un Escudo (+1 Def), una Lanza (3 DC en diagonal) o una Ballesta (3 DC a distancia). Incluso monstruos que normalmente no los usan pueden equiparlos así.',
    heroBroadcast:
      '¡Un monstruo saquea el armero y se equipa con mejor armamento!',
  },
  {
    id: 'z_plead',
    name: 'Suplicar Piedad',
    icon: '🙏',
    category: 'monster',
    actionType: 'Acción',
    reusable: false,
    monsters: ['Cualquier monstruo'],
    trigger: 'En el turno del monstruo elegido.',
    effect:
      'A partir de ahora, cualquier héroe que quiera atacar a este monstruo debe lanzar 1D6 por cada PM: si no saca ningún 6, duda y su ataque falla automáticamente (0 calaveras).',
    heroBroadcast:
      '¡La criatura suplica clemencia! Para atacarla, primero debes sacar al menos un 6 lanzando 1D6 por cada PM.',
  },

  // ==================== PODERES DE MONSTRUOS ESPECÍFICOS ====================
  {
    id: 'z_gargoyle_fly',
    name: 'Vuelo de Gárgola',
    icon: '🦇',
    category: 'monster',
    actionType: 'Acción Especial',
    reusable: false,
    monsters: ['Gárgola'],
    trigger: 'Al colocar una Gárgola en el tablero.',
    effect:
      'Anuncia que esta Gárgola puede volar: al moverse puede atravesar héroes, trampas y muebles (debe aterrizar en una casilla vacía).',
    heroBroadcast:
      '¡La Gárgola despliega sus alas de piedra! Ahora puede volar sobre héroes, trampas y muebles.',
  },
  {
    id: 'z_goblin_gang',
    name: 'Banda Goblin',
    icon: '👺',
    category: 'monster',
    actionType: 'Acción',
    reusable: true,
    monsters: ['Goblin'],
    trigger: 'Durante el ataque de un Goblin.',
    effect:
      'Ataca con 1 Dado de Combate por CADA Goblin presente en la misma sala (incluyéndose). Zargon recupera este poder al inicio de su próximo turno.',
    heroBroadcast:
      '¡Ataque en Manada! Los Goblins de la sala atacan coordinados (+1 dado por cada Goblin en la sala).',
  },
  {
    id: 'z_throw_furniture',
    name: 'Lanzar Mueble',
    icon: '🪑',
    category: 'monster',
    actionType: 'Acción',
    reusable: false,
    monsters: ['Abominación', 'Guerrero del Terror', 'Gárgola'],
    trigger: 'En el turno de una criatura fuerte adyacente a un mueble vacío.',
    effect:
      'Elige un mueble adyacente desocupado y un héroe en línea de visión. Ataca con 1 Dado de Combate por cada casilla que ocupe el mueble, y retira el mueble del tablero.',
    heroBroadcast:
      '¡Cuidado! ¡El enemigo levanta un mueble y lo arroja contra un héroe!',
  },
  {
    id: 'z_wall_cracks',
    name: 'Grietas en la Pared',
    icon: '👻',
    category: 'monster',
    actionType: 'Acción Libre',
    reusable: true,
    monsters: ['Esqueleto', 'Zombi', 'Momia'],
    trigger: 'Al mover un No-Muerto (Zargon conserva este poder toda la misión).',
    effect:
      'El No-Muerto elegido puede atravesar paredes durante su movimiento, siempre que termine en una casilla vacía de una zona ya explorada.',
    heroBroadcast:
      '¡Los No-Muertos se filtran por las grietas de la piedra y atraviesan los muros!',
  },
  {
    id: 'z_monster_caster',
    name: 'Hechicero del Terror',
    icon: '🔮',
    category: 'monster',
    actionType: 'Acción Libre',
    reusable: false,
    monsters: ['Momia', 'Guerrero del Terror', 'Gárgola'],
    trigger: 'En el turno del monstruo elegido.',
    effect:
      'Los héroes roban 2 Hechizos del Terror/Caos sin usar y eligen 1 para dárselo a Zargon (el otro vuelve abajo). Ese monstruo ahora conoce y puede lanzar ese hechizo.',
    heroBroadcast:
      '¡Un enemigo despierta poderes arcanos y obtiene un Hechizo del Terror!',
  },
  {
    id: 'z_equip_spear',
    name: 'Equipar Lanza',
    icon: '🔱',
    category: 'monster',
    actionType: 'Acción Especial',
    reusable: false,
    monsters: ['Goblin', 'Esqueleto', 'Orco', 'Abominación'],
    trigger: 'Al colocar el monstruo en el tablero.',
    effect:
      'Anuncia que lleva Lanza: puede atacar en diagonal con 3 Dados de Combate.',
    heroBroadcast:
      '¡El monstruo empuña una Lanza larga (3 dados de ataque en diagonal)!',
  },
  {
    id: 'z_equip_crossbow',
    name: 'Equipar Ballesta',
    icon: '🏹',
    category: 'monster',
    actionType: 'Acción Especial',
    reusable: false,
    monsters: ['Goblin', 'Orco', 'Abominación'],
    trigger: 'Al colocar el monstruo en el tablero.',
    effect:
      'Anuncia que lleva Ballesta: ataca a distancia en línea de visión libre con 3 Dados de Combate (no puede usarla contra héroes adyacentes).',
    heroBroadcast:
      '¡Tirador enemigo! El monstruo lleva una Ballesta (3 dados a distancia).',
  },
  {
    id: 'z_equip_shield',
    name: 'Equipar Escudo',
    icon: '🛡️',
    category: 'monster',
    actionType: 'Acción',
    reusable: false,
    monsters: ['Zombi', 'Orco', 'Guerrero del Terror'],
    trigger: 'Al colocar el monstruo en el tablero.',
    effect:
      'Anuncia que lleva Escudo: lanza +1 Dado de Combate adicional al defenderse.',
    heroBroadcast:
      '¡El monstruo alza un Escudo reforzado (+1 dado de Defensa)!',
  },
  {
    id: 'z_skeleton_revival',
    name: 'Resurrección Esquelética',
    icon: '💀',
    category: 'monster',
    actionType: 'Acción Especial',
    reusable: false,
    monsters: ['Esqueleto'],
    trigger: 'Justo cuando muere un Esqueleto.',
    effect:
      'El Esqueleto revive inmediatamente con todos sus PC y aparecen 2 nuevos Esqueletos en casillas adyacentes libres.',
    heroBroadcast:
      '¡Los huesos se reensamblan! El Esqueleto revive y surgen 2 Esqueletos más a su lado.',
  },
  {
    id: 'z_rotten_remains',
    name: 'Restos Pútridos',
    icon: '☣️',
    category: 'monster',
    actionType: 'Acción Especial',
    reusable: false,
    monsters: ['Zombi', 'Abominación'],
    trigger: 'Justo cuando muere un Zombi o una Abominación.',
    effect:
      'Deja una ficha de calavera/charco tóxico en su casilla. Todo héroe o monstruo que pise o atraviese esa casilla pierde 1 PC.',
    heroBroadcast:
      '¡El cadáver estalla en bilis tóxica! Cualquiera que cruce esa casilla pierde 1 PC.',
  },
  {
    id: 'z_nightmare',
    name: 'Pesadilla Viviente',
    icon: '👁️',
    category: 'monster',
    actionType: 'Acción',
    reusable: false,
    monsters: ['Abominación'],
    trigger: 'En el turno de una Abominación.',
    effect:
      'Cada héroe en línea de visión libre tira 1D6 por cada PM. Quien no saque ningún 6 sufre Agotamiento Mental: mientras la Abominación siga viva, no puede usar habilidades y solo usa 1 dado para atacar, defender o moverse.',
    heroBroadcast:
      '¡Pesadilla de la Abominación! Tira 1D6 por cada PM o sufrirás Agotamiento Mental (solo 1 dado y sin habilidades hasta matarla).',
  },
  {
    id: 'z_crush',
    name: 'Aplastar',
    icon: '🔨',
    category: 'monster',
    actionType: 'Acción',
    reusable: true,
    monsters: ['Guerrero del Terror'],
    trigger: 'En el turno de un Guerrero del Terror (se conserva toda la misión).',
    effect:
      'Inflige 1 PC de daño directo a un héroe adyacente. Este daño NO se puede defender.',
    heroBroadcast:
      '¡Golpe Aplastante del Guerrero del Terror! Sufres 1 PC de daño indefendible.',
  },
  {
    id: 'z_grab',
    name: 'Agarre de Momia',
    icon: '🤕',
    category: 'monster',
    actionType: 'Acción Especial',
    reusable: false,
    monsters: ['Momia'],
    trigger: 'En cuanto un héroe se mueve a una casilla adyacente a una Momia.',
    effect:
      'Termina inmediatamente el movimiento del héroe y la Momia realiza un ataque gratuito contra él.',
    heroBroadcast:
      '¡Vendas paralizantes! La Momia detiene tu movimiento y te lanza un ataque gratuito.',
  },
  {
    id: 'z_frenzy_orc',
    name: 'Frenesí Orco',
    icon: '💢',
    category: 'monster',
    actionType: 'Acción Libre',
    reusable: false,
    monsters: ['Orco'],
    trigger: 'Durante el turno de un Orco.',
    effect:
      'El Orco elegido puede realizar una acción adicional este turno (por ejemplo, atacar dos veces).',
    heroBroadcast:
      '¡WAAAGH! El Orco entra en frenesí y ejecuta una acción extra este turno.',
  },
  {
    id: 'z_undying_zombie',
    name: 'Zombi Inmortal',
    icon: '🧟',
    category: 'monster',
    actionType: 'Acción Especial',
    reusable: true,
    monsters: ['Zombi'],
    trigger: 'Justo cuando muere un Zombi.',
    effect:
      'El Zombi sobrevive con 1 PC. Lanza 1 Dado de Combate: si sale Calavera, Zargon recupera este poder.',
    heroBroadcast:
      '¡Se niega a morir! El Zombi se levanta tambaleándose con 1 PC.',
  },
  {
    id: 'z_steal_gear',
    name: 'Hurtar Equipo',
    icon: '🦝',
    category: 'monster',
    actionType: 'Acción',
    reusable: false,
    monsters: ['Goblin', 'Esqueleto'],
    trigger: 'En el turno de un Goblin o Esqueleto adyacente a un héroe.',
    effect:
      'Roba 1 arma o pieza de armadura equipada de un héroe adyacente y gana +1 Dado de Combate en Ataque (si robó arma) o Defensa (si robó armadura). El héroe recupera el objeto al matar al monstruo.',
    heroBroadcast:
      '¡Te han robado! Un enemigo arrebata una de tus armas o armaduras equipadas. ¡Mátalo para recuperarla!',
  },
  {
    id: 'z_free_souls',
    name: 'Liberar Almas',
    icon: '⚰️',
    category: 'monster',
    actionType: 'Acción',
    reusable: false,
    monsters: ['Orco', 'Abominación', 'Guerrero del Terror', 'Gárgola'],
    trigger: 'Cuando el monstruo está junto a una Tumba/Sarcófago.',
    effect:
      'Abre la tumba: todos los héroes en esa sala tiran 1D6 por cada PM. Quien no saque ningún 6 queda paralizado (no puede moverse, atacar ni defenderse) hasta el próximo turno de Zargon.',
    heroBroadcast:
      '¡Almas liberadas de la tumba! Todos en la sala tiran 1D6 por cada PM o quedan paralizados hasta el próximo turno de Zargon.',
  },
];

// ============================================================================
// CÁLCULO DE PODERES RECOMENDADOS SEGÚN EL GRUPO DE HÉROES
// ============================================================================
export function calcRecommendedZargonSkillCount(heroes = []) {
  if (!Array.isArray(heroes) || heroes.length === 0) return 4;
  // Escala con el nivel del grupo (mínimo 3, máximo 10 para mantenerlo ágil en mesa)
  const totalPower = heroes.reduce((sum, h) => sum + Math.max(1, Number(h.level) || 1), 0);
  return Math.max(3, Math.min(10, totalPower));
}

// ============================================================================
// SISTEMA DE INICIATIVA DINÁMICA (CARTAS DE INICIATIVA ESTILO AGS)
// ============================================================================
export const INITIATIVE_TWIST_EFFECTS = [
  {
    id: 'tw_adrenaline',
    title: 'Adrenalina de Combate',
    icon: '⚡',
    text: 'El siguiente héroe en actuar gana +1 dado de ataque o +2 casillas de movimiento en este turno.',
  },
  {
    id: 'tw_shadows',
    title: 'Sombras Inquietas',
    icon: '🌑',
    text: 'La antorcha parpadea: los ataques a distancia tienen -1 dado hasta el final de esta ronda.',
  },
  {
    id: 'tw_warhorn',
    title: 'Cuerno de Guerra',
    icon: '📯',
    text: 'Los enemigos se coordinan: el próximo monstruo en atacar puede relanzar 1 dado fallado.',
  },
  {
    id: 'tw_second_wind',
    title: 'Segundo Aliento',
    icon: '💨',
    text: 'Todos los héroes que aún no han actuado esta ronda recuperan +1 PM (hasta su máximo).',
  },
  {
    id: 'tw_tense_air',
    title: 'Tensión en la Mazmorra',
    icon: '👁️',
    text: 'Un escalofrío recorre la sala: el DM puede mover 1 monstruo hasta 3 casillas gratis ahora mismo.',
  },
  {
    id: 'tw_lucky_break',
    title: 'Golpe de Suerte',
    icon: '🍀',
    text: 'El próximo héroe en defenderse esta ronda bloquea también con Escudos Negros.',
  },
];

export function shuffleCards(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildInitiativeDeck(
  heroes = [],
  { zargonWaveCount = 1, includeTwistCard = false } = {}
) {
  const cards = [];

  heroes.forEach((h) => {
    cards.push({
      uid: `hero_${h.id}_${Math.random().toString(36).slice(2, 7)}`,
      kind: 'hero',
      heroId: h.id,
      name: h.name || 'Héroe',
      subtitle: h.className || h.class || 'Aventurero',
      icon: '🛡️',
    });
  });

  if (zargonWaveCount <= 1) {
    cards.push({
      uid: `zargon_all_${Math.random().toString(36).slice(2, 7)}`,
      kind: 'zargon',
      heroId: null,
      name: 'Turno de Zargon',
      subtitle: 'Actúan todos los monstruos del tablero',
      icon: '😈',
    });
  } else {
    cards.push({
      uid: `zargon_alpha_${Math.random().toString(36).slice(2, 7)}`,
      kind: 'zargon',
      heroId: null,
      name: 'Zargon · Oleada Alfa',
      subtitle: 'Actúa la primera mitad de los monstruos',
      icon: '😈',
    });
    cards.push({
      uid: `zargon_beta_${Math.random().toString(36).slice(2, 7)}`,
      kind: 'zargon',
      heroId: null,
      name: 'Zargon · Oleada Beta',
      subtitle: 'Actúan los monstruos restantes',
      icon: '💀',
    });
  }

  if (includeTwistCard) {
    const tw =
      INITIATIVE_TWIST_EFFECTS[Math.floor(Math.random() * INITIATIVE_TWIST_EFFECTS.length)];
    cards.push({
      uid: `twist_${tw.id}_${Math.random().toString(36).slice(2, 7)}`,
      kind: 'twist',
      heroId: null,
      name: `Evento de Ronda: ${tw.title}`,
      subtitle: tw.text,
      icon: tw.icon,
    });
  }

  return shuffleCards(cards);
}
