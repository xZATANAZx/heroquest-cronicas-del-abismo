// ============================================================================
// CRÓNICAS DEL ABISMO v7.6 — EXPANSIÓN MASIVA DE VARIEDAD, PUZZLES Y DILEMAS
// REGLA DE ORO:
// - `narrative`: SOLO ambientación intensa para leer en voz alta (cero stats, cero CD, cero notas DM).
// - `mechanicNote`, `d20Check`, `combatCheck`, `puzzle`, `choices`, `goldDelta`, `items`: SIEMPRE aparte.
// ============================================================================

// ==================== 9 GUARIDAS OPCIONALES NUEVAS (Total 12 con las 3 base · Máx. 1 por misión) ====================
export const ABISMO_EXTRA_LAIRS_V76 = [
  {
    id: 'lair76_forge',
    type: 'Guarida',
    icon: '🔥',
    title: 'Guarida: La Forja Maldita del Herrero Caído',
    narrative:
      'El olor a azufre y hierro al rojo vivo escapa por las rendijas de una pared falsa. Tras la piedra resuena el golpeteo lento y rítmico de un martillo colosal contra un yunque manchado de hollín antiguo.',
    mechanicNote: 'Guarida Opcional (Máx. 1 por misión). Elige una sala oscura o vacía sin puertas para instalarla.',
    goldDelta: 135,
    fameDelta: 2,
    items: [
      {
        name: 'Martillo Rúnico de Brasas',
        type: 'Arma · Martillo (1 Mano)',
        hands: '1 Mano',
        usableBy: 'Guerreros, Enano, Sacerdote de Sigmar, Herrero Rúnico, Hechicero del Caos (No Mago)',
        rarity: 'raro',
        attack: 3,
        price: 750,
        properties: ['1 Mano', 'Contundente', 'Fuego'],
        effect:
          '3 DC a 1 mano. Contundente (atacas con Escudos en vez de Calaveras; Escudo Negro aturde 1 turno, salvo criaturas grandes/jefes). Inflige +1 daño a No Muertos y Trolls.',
      },
    ],
    lairSetup: {
      doorType: 'secret_door',
      doorLabel: 'Puerta Secreta: Forja Maldita',
      arrivalNarrative:
        'Al abrir la cámara oculta, una ráfaga de calor abrasador envuelve al grupo. Junto a una chimenea encendida con fuego oscuro, un Guerrero del Terror con delantal de hierro forja hojas malditas escoltado por dos Orcos de guardia.',
      monsters: [
        { type: 'dread_warrior', monsterId: 'guerrero_terror', label: 'JEFE GUARIDA: Herrero del Terror', isBoss: true },
        { type: 'orc', monsterId: 'orco', label: 'Orco de la Forja', isBoss: false },
        { type: 'orc', monsterId: 'orco', label: 'Orco de la Forja', isBoss: false },
      ],
      furniture: [
        { type: 'fireplace', label: 'Fragua de Fuego Oscuro' },
        { type: 'weapon_rack', label: 'Armero de Acero Templado' },
      ],
    },
  },
  {
    id: 'lair76_alchemy',
    type: 'Guarida',
    icon: '🧪',
    title: 'Guarida: Laboratorio del Alquimista Loco',
    narrative:
      'Un vapor verdoso se filtra por debajo de unas losas sueltas, acompañado de carcajadas quebradas y el tintineo frenético de matraces hirviendo. Alguien experimenta con carne muerta al otro lado del muro.',
    mechanicNote: 'Guarida Opcional (Máx. 1 por misión). Elige una sala oscura o vacía sin puertas para instalarla.',
    goldDelta: 115,
    fameDelta: 2,
    items: [
      {
        name: 'Elixir de Piel de Acero',
        type: 'Poción Épica (Consumible · 1 uso)',
        hands: 'Acción Gratuita',
        usableBy: 'Todas las clases',
        rarity: 'epico',
        price: 450,
        effect: 'Restaura 3 PC y otorga +2 Dados de Defensa durante los próximos 3 turnos.',
      },
    ],
    lairSetup: {
      doorType: 'secret_door',
      doorLabel: 'Puerta Secreta: Laboratorio Alquímico',
      arrivalNarrative:
        'El muro cede revelando mesas cubiertas de frascos burbujeantes y órganos conservados. Un Hechicero del Terror gira con ojos inyectados en sangre y chasquea los dedos, despertando a dos Zombis de sus camillas.',
      monsters: [
        { type: 'sorcerer', monsterId: 'hechicero_terror', label: 'JEFE GUARIDA: Alquimista del Terror', isBoss: true },
        { type: 'zombie', monsterId: 'zombi', label: 'Sujeto de Prueba (Zombi)', isBoss: false },
        { type: 'zombie', monsterId: 'zombi', label: 'Sujeto de Prueba (Zombi)', isBoss: false },
      ],
      furniture: [
        { type: 'alchemy_bench', label: 'Mesa de Destilación Prohibida' },
        { type: 'cupboard', label: 'Alacena de Frascos Sellados' },
      ],
    },
  },
  {
    id: 'lair76_chapel',
    type: 'Guarida',
    icon: '👻',
    title: 'Guarida: Capilla Profanada de los Espectros',
    narrative:
      'La temperatura cae de golpe hasta congelar vuestro aliento. A través de una grieta en la mampostería se escucha un coro fúnebre que pronuncia vuestros nombres en susurros helados.',
    mechanicNote: 'Guarida Opcional (Máx. 1 por misión). Elige una sala oscura o vacía sin puertas para instalarla.',
    goldDelta: 125,
    fameDelta: 2,
    items: [
      {
        name: 'Amuleto de Luz Espectral',
        type: 'Accesorio · Amuleto',
        hands: 'Cuello',
        usableBy: 'Todas las clases',
        rarity: 'raro',
        price: 700,
        properties: ['Daño Mágico', 'Protección Mental'],
        effect: 'Tus ataques cuerpo a cuerpo dañan normalmente a Espectros Etéreos y ganas +1 PM máximo mientras lo lleves puesto.',
      },
    ],
    lairSetup: {
      doorType: 'secret_door',
      doorLabel: 'Puerta Secreta: Capilla Profanada',
      arrivalNarrative:
        'Tras el muro oculto arden cirios azules sobre un altar profanado. Un Espectro del Terror flota sobre un sarcófago roto mientras dos sombras translúcidas se alzan para devorar vuestra cordura.',
      monsters: [
        { type: 'specter', monsterId: 'espectro_terror', label: 'JEFE GUARIDA: Espectro del Terror', isBoss: true },
        { type: 'specter', monsterId: 'espectro', label: 'Alma en Pena', isBoss: false },
      ],
      furniture: [
        { type: 'sorcerer_table', label: 'Altar de Cirios Azules' },
        { type: 'chest', label: 'Relicario de Plata' },
      ],
    },
  },
  {
    id: 'lair76_executioner',
    type: 'Guarida',
    icon: '🪓',
    title: 'Guarida: Cámara del Verdugo del Laberinto',
    narrative:
      'Cadenas pesadas arrastrándose sobre piedra y un bramido grave hacen vibrar el polvo del techo. Detrás de una pared disimulada con argollas oxidadas se esconde la sala de castigo de la fortaleza.',
    mechanicNote: 'Guarida Opcional (Máx. 1 por misión). Elige una sala oscura o vacía sin puertas para instalarla.',
    goldDelta: 150,
    fameDelta: 2,
    items: [
      {
        name: 'Hacha del Verdugo',
        type: 'Arma · Hacha de Batalla (2 Manos)',
        hands: '2 Manos',
        usableBy: 'Bárbaro, Enano, Berserker, Matador, Ogro, Orco, Caballero (No Mago, No Ladrón, No Sacerdote)',
        rarity: 'epico',
        attack: 4,
        price: 1100,
        properties: ['2 Manos', 'Brutal'],
        effect: '4 DC cuerpo a cuerpo a dos manos. Si obtienes al menos 3 Calaveras en el mismo ataque, inflige +1 daño adicional.',
      },
    ],
    lairSetup: {
      doorType: 'secret_door',
      doorLabel: 'Puerta Secreta: Cámara del Verdugo',
      arrivalNarrative:
        'Al ceder la puerta secreta, un gigantesco Minotauro de cuernos astillados golpea el suelo con su pezuña junto a un potro de tortura. Dos Goblins carceleros corren a soltar sus cadenas entre chillidos.',
      monsters: [
        { type: 'gargoyle', monsterId: 'minotauro', label: 'JEFE GUARIDA: Minotauro Verdugo', isBoss: true },
        { type: 'goblin', monsterId: 'goblin', label: 'Goblin Carcelero', isBoss: false },
      ],
      furniture: [
        { type: 'torture_rack', label: 'Potro del Verdugo' },
        { type: 'chest', label: 'Arcón de Confiscaciones' },
      ],
    },
  },
  {
    id: 'lair76_lich_vault',
    type: 'Guarida',
    icon: '👑',
    title: 'Guarida: Bóveda del Liche Olvidado',
    narrative:
      'Runas de ceniza palpitan brevemente sobre un muro aparentemente sólido y luego se apagan. El aire se llena de electricidad estática y el crujido seco de pergaminos milenarios.',
    mechanicNote: 'Guarida Opcional (Máx. 1 por misión). Elige una sala oscura o vacía sin puertas para instalarla.',
    goldDelta: 165,
    fameDelta: 3,
    items: [
      {
        name: 'Báculo de Ceniza Arcana',
        type: 'Arma · Báculo (2 Manos)',
        hands: '2 Manos',
        usableBy: 'Mago, Brujo, Nigromante, Druida, Hechicero del Caos',
        rarity: 'epico',
        attack: 2,
        price: 1200,
        properties: ['2 Manos', 'Diagonal', 'Contundente', 'Recarga'],
        effect:
          '2 DC a 2 manos (Diagonal y Contundente). Una vez por misión puedes recargar 1 uso gastado de cualquier hechizo sin gastar PM.',
      },
    ],
    lairSetup: {
      doorType: 'secret_door',
      doorLabel: 'Puerta Secreta: Bóveda del Liche',
      arrivalNarrative:
        'Una cámara funeraria repleta de grimorios se abre ante vosotros. Desde un trono ennegrecido se alza una Momia Ancestral envuelta en fuego púrpura, escoltada por dos Esqueletos armados.',
      monsters: [
        { type: 'mummy', monsterId: 'momia', label: 'JEFE GUARIDA: Visir Inmortal', isBoss: true },
        { type: 'skeleton', monsterId: 'esqueleto', label: 'Guardia de la Bóveda', isBoss: false },
        { type: 'skeleton', monsterId: 'esqueleto', label: 'Guardia de la Bóveda', isBoss: false },
      ],
      furniture: [
        { type: 'throne', label: 'Trono de Ceniza' },
        { type: 'bookcase', label: 'Estantería de Grimorios' },
        { type: 'chest', label: 'Cofre de la Bóveda' },
      ],
    },
  },
  {
    id: 'lair76_shadow_guild',
    type: 'Guarida',
    icon: '🗡️',
    title: 'Guarida: Escondite de la Hermandad de la Sombra',
    narrative:
      'Una marca casi invisible de tres dagas cruzadas está tallada junto a un ladrillo flojo. Al otro lado se escuchan voces bajas repartiendo monedas robadas a la luz de una sola vela.',
    mechanicNote: 'Guarida Opcional (Máx. 1 por misión). Elige una sala oscura o vacía sin puertas para instalarla.',
    goldDelta: 145,
    fameDelta: 2,
    items: [
      {
        name: 'Dagas Gemelas de Plata',
        type: 'Arma · Daga (1 Mano)',
        hands: '1 Mano',
        usableBy: 'Todas las clases (ideal para Pícaro, Ladrón, Bardo, Elfo)',
        rarity: 'raro',
        attack: 2,
        price: 650,
        properties: ['1 Mano', 'Plata', 'Repite 1 dado'],
        effect: '2 DC cuerpo a cuerpo. Daña a seres etéreos/licántropos y permite repetir 1 dado de ataque fallido por turno.',
      },
    ],
    lairSetup: {
      doorType: 'secret_door',
      doorLabel: 'Puerta Secreta: Escondite de Asesinos',
      arrivalNarrative:
        'El panel gira en silencio revelando una mesa cubierta de planos robados y bolsas de oro. Un Asesino del Culto apaga la vela de un golpe mientras dos Bandidos desenfundan sus aceros.',
      monsters: [
        { type: 'assassin', monsterId: 'asesino_luna', label: 'JEFE GUARIDA: Maestro de la Sombra', isBoss: true },
        { type: 'goblin', monsterId: 'bandido', label: 'Bandido Saqueador', isBoss: false },
        { type: 'goblin', monsterId: 'bandido', label: 'Bandido Saqueador', isBoss: false },
      ],
      furniture: [
        { type: 'table', label: 'Mesa de Planos y Botín' },
        { type: 'chest', label: 'Caja Fuerte del Gremio' },
      ],
    },
  },
  {
    id: 'lair76_basilisk',
    type: 'Guarida',
    icon: '🦎',
    title: 'Guarida: Fosa del Basilisco Petrificador',
    narrative:
      'Estalactitas y fragmentos de estatuas demasiado realistas bloquean una fisura lateral. El siseo seco de escamas pesadas arrastrándose sobre piedra anuncia que algo antiguo duerme ahí dentro.',
    mechanicNote: 'Guarida Opcional (Máx. 1 por misión). Elige una sala oscura o vacía sin puertas para instalarla.',
    goldDelta: 155,
    fameDelta: 2,
    items: [
      {
        name: 'Escudo de Escamas de Basilisco',
        type: 'Armadura · Escudo (Mano Izq.)',
        hands: 'Mano Izq.',
        usableBy: 'Todas las clases que puedan usar Escudo (No Mago, No Matador)',
        rarity: 'epico',
        defense: 2,
        price: 950,
        properties: ['+2 Def', 'No 2 Manos', 'No Metálica'],
        effect: '+2 Dados de Defensa (no cuenta como armadura metálica). Inmune a petrificación y venenos de mirada.',
      },
    ],
    lairSetup: {
      doorType: 'secret_door',
      doorLabel: 'Puerta Secreta: Fosa del Basilisco',
      arrivalNarrative:
        'Al despejar la entrada secreta, varios aventureros convertidos en piedra os miran con horror eterno. Entre los escombros, un Basilisco de Caverna abre sus ojos amarillos mientras una Abominación custodia su nido.',
      monsters: [
        { type: 'gargoyle', monsterId: 'basilisco', label: 'JEFE GUARIDA: Basilisco de Caverna', isBoss: true },
        { type: 'abomination', monsterId: 'abominacion', label: 'Guardia de la Fosa', isBoss: false },
      ],
      furniture: [
        { type: 'tomb', label: 'Estatuas de Aventureros' },
        { type: 'chest', label: 'Mochilas Petrificadas' },
      ],
    },
  },
  {
    id: 'lair76_vampire',
    type: 'Guarida',
    icon: '🦇',
    title: 'Guarida: Salón del Conde Vampiro Durmiente',
    narrative:
      'Un perfume dulzón a rosas marchitas y sangre vieja brota de una juntura oculta en el muro. El silencio al otro lado es tan absoluto que puedes oír el latido acelerado de tu propio pecho.',
    mechanicNote: 'Guarida Opcional (Máx. 1 por misión). Elige una sala oscura o vacía sin puertas para instalarla.',
    goldDelta: 170,
    fameDelta: 3,
    items: [
      {
        name: 'Anillo de Sangre Carmesí',
        type: 'Accesorio · Anillo',
        hands: 'Dedo',
        usableBy: 'Todas las clases',
        rarity: 'epico',
        price: 900,
        properties: ['Robo de Vida'],
        effect: 'Una vez por combate, cuando abatas a un enemigo cuerpo a cuerpo, recuperas 1 Punto de Cuerpo.',
      },
    ],
    lairSetup: {
      doorType: 'secret_door',
      doorLabel: 'Puerta Secreta: Salón Carmesí',
      arrivalNarrative:
        'Tapices desgarrados adornan una cámara señorial oculta. La tapa de un ataúd de mármol salta por los aires y un Conde Vampiro de mirada ardiente se alza sonriendo con colmillos desnudos.',
      monsters: [
        { type: 'sorcerer', monsterId: 'conde_vampiro', label: 'JEFE GUARIDA: Conde Vampiro', isBoss: true },
        { type: 'skeleton', monsterId: 'esqueleto', label: 'Siervo de la Cripta', isBoss: false },
      ],
      furniture: [
        { type: 'tomb', label: 'Ataúd de Mármol Carmesí' },
        { type: 'throne', label: 'Trono Nobiliario' },
      ],
    },
  },
  {
    id: 'lair76_mimic_vault',
    type: 'Guarida',
    icon: '📦',
    title: 'Guarida: La Tesorería Viva',
    narrative:
      'Por una rendija del muro brilla el reflejo irresistible de montones de oro y cofres impecables. Sin embargo, ninguno tiene polvo encima y uno de los cerrojos parece parpadear lentamente.',
    mechanicNote: 'Guarida Opcional (Máx. 1 por misión). Elige una sala oscura o vacía sin puertas para instalarla.',
    goldDelta: 180,
    fameDelta: 2,
    items: [
      {
        name: 'Bandolera de Botín Profundo',
        type: 'Herramienta · Mochila Táctica',
        hands: 'Cintura',
        usableBy: 'Todas las clases',
        rarity: 'raro',
        price: 600,
        properties: ['Permanente', 'Desactivar Trampas'],
        effect: 'Cuenta como Herramientas para desactivar trampas y te permite llevar +2 pociones adicionales en la mochila.',
      },
    ],
    lairSetup: {
      doorType: 'secret_door',
      doorLabel: 'Puerta Secreta: La Tesorería Viva',
      arrivalNarrative:
        '¡Era una trampa hambrienta! En cuanto cruzáis el umbral, dos cofres despliegan hileras de colmillos y lenguas pegajosas mientras un Goblin saqueador ríe detrás de una alacena.',
      monsters: [
        { type: 'mimic', monsterId: 'mimico', label: 'JEFE GUARIDA: Gran Mímico Voraz', isBoss: true },
        { type: 'mimic', monsterId: 'mimico', label: 'Mímico de Cofre', isBoss: false },
        { type: 'goblin', monsterId: 'goblin', label: 'Goblin Cebador', isBoss: false },
      ],
      furniture: [
        { type: 'chest', label: 'Cofre Auténtico del Fondo' },
        { type: 'cupboard', label: 'Alacena de Reliquias' },
      ],
    },
  },
];

// ==================== +24 CARTAS NUEVAS PARA EL MAZO DE TESOROS (PUZZLES, DILEMAS, DC Y RELIQUIAS) ====================
export const ABISMO_EXTRA_TREASURES_V76 = [
  {
    id: 'tr76_puzzle_coffer',
    kind: 'positive',
    icon: '🧩',
    title: 'Cofre de los Tres Sellos',
    narrative:
      'Encuentras una arqueta de bronce grabada con un verso antiguo: "No tengo pulmones pero necesito aire; no tengo boca pero devoro cuanto toco; si me das de beber, muero al instante." Tres gemas brillan en la tapa.',
    puzzle: {
      prompt: '¿Qué gema presionas para abrir el sello sin activar la trampa?',
      options: [
        {
          label: '🔥 La Gema de Llama (El Fuego)',
          correct: true,
          outcome: {
            goldDelta: 75,
            narrative: '¡Clic! La tapa se abre con suavidad revelando monedas antiguas y un rubí tallado.',
          },
        },
        {
          label: '💧 La Gema de Ola (El Agua)',
          correct: false,
          outcome: {
            pcDelta: -1,
            narrative: 'Una aguja envenenada salta de la cerradura y el sello se funde por dentro.',
          },
        },
        {
          label: '🌪️ La Gema de Nube (El Viento)',
          correct: false,
          outcome: {
            pmDelta: -1,
            narrative: 'Un chispazo arcano sacude tu mente y el cofre se sella para siempre.',
          },
        },
      ],
    },
  },
  {
    id: 'tr76_dilemma_blood_chalice',
    kind: 'positive',
    icon: '🍷',
    title: 'Cáliz del Pacto Antiguo',
    narrative:
      'Sobre un pedestal polvoriento descansa un cáliz de plata lleno de un líquido rojo que brilla como rubí fundido. Una inscripción promete poder inmediato a quien beba… o monedas a quien venda el recipiente.',
    choices: [
      {
        label: '🩸 Beber el contenido del cáliz',
        effectTag: '+2 PC y +1 PM (o riesgo de maldición leve)',
        outcome: {
          pcDelta: 2,
          pmDelta: 1,
          narrative: 'Un calor eléctrico recorre tus venas, cerrando heridas y despejando tu mente.',
        },
      },
      {
        label: '🪙 Vaciarlo y guardar el cáliz de plata para venderlo',
        effectTag: '+55 MO seguros',
        outcome: {
          goldDelta: 55,
          narrative: 'Derramas el extraño brebaje y guardas el cáliz de plata pura en tu mochila.',
        },
      },
      {
        label: '🙏 Dejarlo intacto y rezar una plegaria',
        effectTag: '+1 Fama y +1 PM',
        outcome: {
          fameDelta: 1,
          pmDelta: 1,
          narrative: 'Respetas la reliquia sagrada; una paz serena fortalece tu espíritu.',
        },
      },
    ],
  },
  {
    id: 'tr76_combat_chain_lock',
    kind: 'positive',
    icon: '⛓️',
    title: 'Arcón Encadenado con Candado de Hierro',
    narrative:
      'Un arcón reforzado con cadenas gruesas descansa en la esquina. No hay llave a la vista, pero el candado está oxidado por décadas de humedad.',
    combatCheck: {
      diceText: 'Tira 2 Dados de Combate en mesa (requiere al menos 1 Calavera para reventar el candado)',
    },
    successOutcome: {
      goldDelta: 65,
      narrative: '¡El hierro cede de un golpe seco! Dentro hallas un saquito pesado de piezas de oro.',
    },
    failOutcome: {
      pcDelta: -1,
      narrative: 'El golpe rebota astillando el metal y lastimándote los nudillos; el candado resiste.',
    },
  },
  {
    id: 'tr76_potion_haste',
    kind: 'positive',
    icon: '⚡',
    title: 'Pócima de Velocidad Relámpago',
    narrative:
      'Envuelto en terciopelo azul encuentras un frasco diminuto cuyo líquido chisporrotea como una tormenta contenida.',
    items: [
      {
        name: 'Pócima de Velocidad',
        type: 'Poción (Consumible · 1 uso)',
        hands: 'Acción Gratuita',
        usableBy: 'Todas las clases',
        rarity: 'poco_comun',
        price: 250,
        effect: 'Acción gratuita: lanza el doble de dados de movimiento (4D6) en este turno y atraviesa áreas de influencia enemigas.',
      },
    ],
  },
  {
    id: 'tr76_potion_heroism',
    kind: 'positive',
    icon: '🔥',
    title: 'Pócima de Fuerza Heroica',
    narrative:
      'Un frasco sellado con cera roja lleva el emblema de un león rampante. Solo destaparlo llena el aire de un aroma especiado y ardiente.',
    items: [
      {
        name: 'Pócima de Fuerza',
        type: 'Poción (Consumible · 1 uso)',
        hands: 'Acción Gratuita',
        usableBy: 'Todas las clases',
        rarity: 'poco_comun',
        price: 250,
        effect: 'Acción gratuita: suma +2 Dados de Combate adicionales en tu próximo ataque cuerpo a cuerpo.',
      },
    ],
  },
  {
    id: 'tr76_potion_stone',
    kind: 'positive',
    icon: '🛡️',
    title: 'Elixir de Piel Pétrea',
    narrative:
      'Encuentras una botellita de piedra tallada con un tapón de plomo. El líquido grisáceo pesa casi tanto como el hierro.',
    items: [
      {
        name: 'Pócima de Defensa',
        type: 'Poción (Consumible · 1 uso)',
        hands: 'Acción Gratuita',
        usableBy: 'Todas las clases',
        rarity: 'poco_comun',
        price: 250,
        effect: 'Acción gratuita: suma +2 Dados de Defensa hasta el inicio de tu próximo turno.',
      },
    ],
  },
  {
    id: 'tr76_scroll_fireball',
    kind: 'positive',
    icon: '📜',
    title: 'Pergamino Sellado de Bola de Fuego',
    narrative:
      'Dentro de un tubo de cobre tibio al tacto hay un pergamino escrito con tinta carmesí que desprende chispas al desenrollarlo.',
    items: [
      {
        name: 'Pergamino de Bola de Fuego',
        type: 'Pergamino (1 uso)',
        hands: '1 Acción Normal',
        usableBy: 'Todas las clases (−1 a Vientos de la Magia por pieza metálica si no eres lanzador)',
        rarity: 'poco_comun',
        price: 300,
        effect: 'Un solo uso: lanza Bola de Fuego (2 PC de daño a cualquier miniatura en LdV; el objetivo tira 2D6 y reduce 1 daño por cada 5 o 6).',
      },
    ],
  },
  {
    id: 'tr76_scroll_heal',
    kind: 'positive',
    icon: '📜',
    title: 'Pergamino de Agua Milagrosa',
    narrative:
      'Un pergamino impecable, intacto pese a la humedad de la mazmorra, despide un aroma limpio a lluvia de montaña.',
    items: [
      {
        name: 'Pergamino de Agua Milagrosa',
        type: 'Pergamino (1 uso)',
        hands: '1 Acción Normal',
        usableBy: 'Todas las clases',
        rarity: 'poco_comun',
        price: 280,
        effect: 'Un solo uso: restaura hasta 4 Puntos de Cuerpo a ti o a un héroe en tu Línea de Visión.',
      },
    ],
  },
  {
    id: 'tr76_dilemma_gambler_box',
    kind: 'positive',
    icon: '🎲',
    title: 'La Caja de la Fortuna del Enano',
    narrative:
      'Hallaste un estuche mecánico con dos ranuras: una contiene 35 monedas a simple vista; la otra está cerrada y vibra con energía mágica, prometiendo algo mucho mayor… o una descarga.',
    choices: [
      {
        label: '🪙 Tomar las 35 MO seguras y no tentar a la suerte',
        effectTag: '+35 MO garantizadas',
        outcome: {
          goldDelta: 35,
          narrative: 'Tomas las monedas de oro con calma y dejas el compartimento sellado en paz.',
        },
      },
      {
        label: '⚡ Forzar el compartimento brillante (Arriesgarse)',
        effectTag: 'Alto riesgo: +95 MO o −2 PC por descarga',
        outcome: {
          goldDelta: 95,
          pcDelta: -1,
          narrative: '¡Un chispazo te quema los dedos, pero logras sacar una bolsa repleta de oro antiguo!',
        },
      },
    ],
  },
  {
    id: 'tr76_gold_crown',
    kind: 'positive',
    icon: '👑',
    title: 'Diadema de Plata Deslustrada',
    narrative:
      'Entre los escombros brilla un aro de plata con tres pequeñas amatistas incrustadas. Un mercader pagará bien por ella.',
    goldDelta: 65,
  },
  {
    id: 'tr76_materials_alch',
    kind: 'positive',
    icon: '🌿',
    title: 'Alijo de Hierbas y Polvo Rúnico',
    narrative:
      'Una bolsa de cuero impermeable oculta frascos de ingredientes alquímicos perfectamente conservados.',
    materials: [
      { id: 'hierba_lunar', qty: 1 },
      { id: 'polvo_runico', qty: 1 },
    ],
  },
  {
    id: 'tr76_weapon_cimitarra',
    kind: 'positive',
    icon: '⚔️',
    title: 'Cimitarra del Desierto Bien Aceitada',
    narrative:
      'Envuelta en paños de lino aparece una hoja curva equilibrada con maestría, lista para entrar en combate de inmediato.',
    items: [
      {
        name: 'Cimitarra',
        type: 'Arma',
        dice: '2 DC',
        hands: '1 Mano',
        usableBy: 'No Mago, no Orco, no Sacerdote de Sigmar, no Herrero Rúnico.',
        rarity: 'poco_comun',
        price: 460,
        properties: ['Repite 1 dado'],
        effect: '2 DC. Puedes repetir 1 dado cualquiera de tu tirada de ataque cada vez que ataques con ella.',
      },
    ],
  },
  {
    id: 'tr76_weapon_mangual',
    kind: 'positive',
    icon: '⛓️',
    title: 'Mangual de Cadena Templada',
    narrative:
      'Colgado tras una losa floja descubres un mangual pesado de púas romas, ideal para golpear por encima de escudos enemigos.',
    items: [
      {
        name: 'Mangual',
        type: 'Arma',
        dice: '2 DC',
        hands: '1 Mano',
        usableBy: 'No Mago, no Herrero Rúnico.',
        rarity: 'poco_comun',
        price: 500,
        properties: ['Diagonal', 'Contundente'],
        effect:
          '2 DC a 1 mano. Ataque Diagonal y Contundente: atacas con ESCUDOS en vez de Calaveras (Escudo Blanco = 1 daño; Escudo Negro = aturde 1 turno; criaturas grandes y de nombre propio son inmunes al aturdimiento).',
      },
    ],
  },
  {
    id: 'tr76_support_smoke',
    kind: 'positive',
    icon: '💨',
    title: 'Bolsa de Bombas de Humo',
    narrative:
      'Encuentras el cinturón de un explorador caído con una esfera de cerámica llena de pólvora ciega.',
    items: [
      {
        name: 'Bomba de humo',
        type: 'Herramienta',
        dice: '1 uso',
        hands: 'Acc. Gratuita',
        usableBy: 'Todas las clases.',
        rarity: 'comun',
        price: 250,
        properties: ['Táctico'],
        effect: 'Un enemigo adyacente pierde su área de influencia y puede atravesarse hasta su próximo turno.',
      },
    ],
  },
  {
    id: 'tr76_trap_poison_dart',
    kind: 'negative',
    icon: '🎯',
    title: '¡Dardo Silencioso en la Pared!',
    narrative:
      'Al levantar una baldosa suelta escuchas un chasquido metálico detrás de ti. Un dardo diminuto sale disparado hacia tu cuello.',
    combatCheck: {
      diceText: 'Tira 1 Dado de Combate: con Escudo Blanco lo esquivas; si no, sufres −1 PC.',
    },
    successOutcome: {
      narrative: 'Te apartas por instinto y el dardo se clava inofensivamente en la piedra.',
    },
    failOutcome: {
      pcDelta: -1,
      narrative: 'El dardo rasga tu hombro con un escozor helado.',
    },
  },
  {
    id: 'tr76_trap_gas',
    kind: 'negative',
    icon: '☠️',
    title: '¡Nube de Esporas Alucinógenas!',
    narrative:
      'Un frasco roto bajo los escombros estalla liberando un humo violáceo que te nubla la vista y hace girar las paredes.',
    d20Check: { skill: 'Fortaleza / Resistencia', pillar: 'FUE', cd: 12 },
    successOutcome: {
      narrative: 'Contienes la respiración a tiempo y te apartas antes de inhalar el gas.',
    },
    failOutcome: {
      pmDelta: -1,
      pcDelta: -1,
      narrative: 'Las esporas te queman la garganta y llenan tu mente de susurros confusos.',
    },
  },
  {
    id: 'tr76_wandering_goblin_pack',
    kind: 'negative',
    icon: '👺',
    title: '¡Emboscada de Goblin Saqueador!',
    narrative:
      '¡No estabas solo! Un Goblin salta desde las sombras con una daga oxidada intentando arrebatarte la bolsa antes de gritar alarma.',
    mechanicNote: 'Coloca al Goblin en una casilla adyacente al héroe que buscó tesoro. Ataca de inmediato.',
    boardSpawn: { kind: 'monster', type: 'goblin', monsterId: 'goblin', label: 'Goblin Saqueador' },
  },
  {
    id: 'tr76_wandering_mummy',
    kind: 'negative',
    icon: '🧻',
    title: '¡Sarcófago Falso — Momia Despierta!',
    narrative:
      'La pared que parecía un nicho de tesoro se resquebraja en polvo. Un brazo vendado emerge sujetándote del hombro con fuerza sepulcral.',
    mechanicNote: 'Coloca una Momia adyacente al héroe. Se activa en el próximo turno del DM.',
    boardSpawn: { kind: 'monster', type: 'mummy', monsterId: 'momia', label: 'Momia Despertada' },
  },
  {
    id: 'tr76_wandering_specter',
    kind: 'negative',
    icon: '👻',
    title: '¡Aparición Etérea!',
    narrative:
      'La llama de vuestras antorchas se torna azul por un segundo. De la propia piedra atraviesa un Espectro silencioso con garras de escarcha.',
    mechanicNote: 'Coloca un Espectro adyacente al héroe. Recuerda: solo lo dañan magia, plata o Escudos Negros.',
    boardSpawn: { kind: 'monster', type: 'specter', monsterId: 'espectro', label: 'Espectro Errante' },
  },
  {
    id: 'tr76_puzzle_scales',
    kind: 'positive',
    icon: '⚖️',
    title: 'La Balanza de los Tres Pesos',
    narrative:
      'Una estatua sostiene una balanza dorada. En un platillo reposa una pluma de hierro; frente a ti hay tres objetos grabados: una corona, un corazón de piedra y una llave de hueso. La inscripción dice: "Solo lo que abre caminos sin peso iguala al viento."',
    puzzle: {
      prompt: '¿Qué colocas en el platillo vacío?',
      options: [
        {
          label: '🗝️ La Llave de Hueso',
          correct: true,
          outcome: {
            goldDelta: 60,
            pmDelta: 1,
            narrative: 'La balanza se nivela con un tañido cristalino y derrama monedas de oro y claridad mental.',
          },
        },
        {
          label: '👑 La Corona de Oro',
          correct: false,
          outcome: {
            pcDelta: -1,
            narrative: 'El peso excesivo dispara un chorro de vapor hirviente de la boca de la estatua.',
          },
        },
        {
          label: '🪨 El Corazón de Piedra',
          correct: false,
          outcome: {
            pmDelta: -1,
            narrative: 'La estatua gime y una onda fría entumece tus pensamientos.',
          },
        },
      ],
    },
  },
  {
    id: 'tr76_blessing_shrine',
    kind: 'positive',
    icon: '✨',
    title: 'Nicho Olvidado de Sigmar',
    narrative:
      'Bajo un manto de telarañas descubres un pequeño altar intacto con un cometa de dos colas grabado en oro pálido. Un calor reconfortante emana de la piedra.',
    choices: [
      {
        label: '❤️ Pedir alivio para tus heridas',
        effectTag: '+2 PC',
        outcome: {
          pcDelta: 2,
          narrative: 'Una luz cálida envuelve tus brazos y cierra los cortes más profundos.',
        },
      },
      {
        label: '🧠 Pedir claridad mental para la batalla',
        effectTag: '+2 PM',
        outcome: {
          pmDelta: 2,
          narrative: 'Tu mente se despeja por completo, lista para resistir cualquier hechizo oscuro.',
        },
      },
    ],
  },
  {
    id: 'tr76_next_bonus_map',
    kind: 'positive',
    icon: '🗺️',
    title: 'Croquis de Contrabandista',
    narrative:
      'Encuentras un trozo de cuero enrollado con una cruz marcada sobre el dibujo de un mueble cercano y la frase: "Debajo del falso fondo."',
    mechanicNote: 'El próximo mueble o cofre que registren otorgará automáticamente +55 MO extra.',
    nextBonus: {
      target: 'furniture',
      goldBonus: 55,
      label: '+55 MO extra en el próximo mueble o cofre',
    },
  },
];

// ==================== +12 GIROS ÉPICOS NUEVOS (DINÁMICOS, CON DILEMAS E INVOCACIONES) ====================
export const ABISMO_EXTRA_TWISTS_V76 = [
  {
    id: 'tw76_collapsing_ceiling',
    icon: '🪨',
    title: '¡Derrumbe Inminente en la Mazmorra!',
    narrative:
      'Un estruendo sordo sacude los cimientos. Polvo y cascotes llueven del techo mientras las vigas crujen peligrosamente sobre vuestras cabezas.',
    choices: [
      {
        label: '🏃 Correr todos a cubierto sin mirar atrás',
        effectTag: 'Sin daño · Invoca 1 Orco atraído por el estruendo',
        outcome: {
          narrative: 'Lográis poneros a salvo bajo los arcos de piedra, pero el estruendo atrae a un Orco en el pasillo.',
          boardSpawn: { kind: 'monster', type: 'orc', monsterId: 'orco', label: 'Orco Atraído por el Derrumbe' },
        },
      },
      {
        label: '🛡️ Proteger el botín y aguantar el temblor firmes',
        effectTag: '−1 PC al héroe elegido · +50 MO entre los escombros',
        outcome: {
          pcDelta: -1,
          goldDelta: 50,
          narrative: 'Recibes un golpe de piedra en el hombro, pero la grieta deja al descubierto una bolsa de oro antiguo.',
        },
      },
    ],
  },
  {
    id: 'tw76_rival_adventurer',
    icon: '🗡️',
    title: '¡Cazador de Recompensas Rival!',
    narrative:
      'Una silueta encapuchada aparece en el umbral aplaudiendo con ironía: "Gracias por limpiar el camino, amigos. Me llevaré el premio de esta misión."',
    mechanicNote: 'El grupo puede enfrentarlo en combate (se colocará automáticamente en el tablero) o sobornarlo por información.',
    choices: [
      {
        label: '⚔️ Desenfundar armas — ¡Que lo intente!',
        effectTag: '+1 Fama · Invoca al Cazador Rival en el tablero',
        outcome: {
          fameDelta: 1,
          narrative: 'El rival sonríe bajo la capucha y salta al combate.',
          boardSpawn: { kind: 'monster', type: 'assassin', monsterId: 'asesino_luna', label: 'JEFE RIVAL: Cazador de Recompensas', isBoss: true },
        },
      },
      {
        label: '🪙 Sobornarlo con 40 MO para que se marche y dé información',
        effectTag: '−40 MO · Próximo mueble/tesoro da +2 Polvo Rúnico',
        outcome: {
          goldDelta: -40,
          nextBonus: { target: 'furniture', materialId: 'polvo_runico', materialQty: 2, label: '+2 Polvo Rúnico en el próximo mueble' },
          narrative: 'Atrapa la bolsa en el aire, señala un escondite en el mapa y desaparece entre las sombras.',
        },
      },
    ],
  },
  {
    id: 'tw76_blood_moon',
    icon: '🌑',
    title: 'Eclipse del Caos: Vientos Alterados',
    narrative:
      'Las antorchas se encogen hasta volverse diminutas llamas violetas. El aire huele a ozono y cada palabra mágica reverbera con un eco inquietante.',
    mechanicNote: 'Durante las próximas 2 rondas, todos los ataques mágicos suman +1 DC, pero cualquier doble en 2D6 dispara Vientos del Caos.',
    defaultAllHeroes: true,
    pmDelta: 1,
  },
  {
    id: 'tw76_traitor_prisoner',
    icon: '⛓️',
    title: 'El Prisionero que Sabía Demasiado',
    narrative:
      'Un hombre encadenado aparece tambaleándose por el corredor, suplicando ayuda mientras señala una sala cercana donde juró ver un arma legendaria… pero sus ojos no dejan de mirar vuestras bolsas.',
    choices: [
      {
        label: '🤝 Confiar en él y seguir su pista',
        effectTag: 'Marca un objetivo real en el mapa (puede ser tesoro o trampa)',
        outcome: {
          spawnMapObjective: {
            icon: '🗝️',
            title: 'El Alijo del Prisionero',
            narrative: 'Llegan al rincón señalado por el prisionero. Tras un ladrillo flojo brilla un estuche metálico… pero un alambre tenso cruza la abertura.',
            d20Check: { skill: 'Trampas / Agilidad', pillar: 'AGI', cd: 12 },
            successOutcome: { goldDelta: 90, fameDelta: 1, narrative: '¡Desarmas el alambre con maestría y te llevas 90 MO!' },
            failOutcome: { pcDelta: -2, goldDelta: 30, narrative: 'El resorte te hiere el brazo, aunque logras rescatar parte del oro.' },
          },
          narrative: 'El prisionero marca una cámara en vuestro mapa y desaparece corriendo hacia la salida.',
        },
      },
      {
        label: '🚫 Desconfiar y dejarlo atrás',
        effectTag: '+1 PM por cautela',
        outcome: {
          pmDelta: 1,
          narrative: 'No caéis en su juego; el hombre escupe al suelo y huye por un pasadizo lateral.',
        },
      },
    ],
  },
  {
    id: 'tw76_blackout',
    icon: '🕯️',
    title: '¡Apagón Sobrenatural!',
    narrative:
      'Una corriente helada recorre toda la fortaleza y apaga de golpe cada antorcha y brasero. Solo el brillo tenue de los ojos enemigos rompe la penumbra.',
    mechanicNote: 'Durante la próxima ronda, no se pueden realizar ataques a distancia a más de 3 casillas hasta que un héroe gaste una acción gratuita para reavivar la luz.',
  },
  {
    id: 'tw76_arcane_rift',
    icon: '🌀',
    title: 'Brecha del Abismo en el Centro del Combate',
    narrative:
      'El aire se rasga con un sonido de cristal roto. De una grieta flotante de luz violeta emerge una silueta armada con acero oscuro.',
    mechanicNote: 'Coloca un Guerrero del Terror en una casilla táctica. Si lo derrotan, la brecha suelta +1 Polvo Rúnico.',
    boardSpawn: { kind: 'monster', type: 'dread_warrior', monsterId: 'guerrero_terror', label: 'Guerrero de la Brecha' },
  },
  {
    id: 'tw76_puzzle_lockdown',
    icon: '🔒',
    title: '¡Cierre Automático de la Fortaleza!',
    narrative:
      'Un engranaje colosal retumba bajo el suelo y las rejas comienzan a descender lentamente. Un panel con tres símbolos antiguos brilla junto al marco: Sol, Luna y Calavera. Una voz grabada advierte: "Solo quien gobierna la noche sin morir detiene el hierro."',
    puzzle: {
      prompt: '¿Qué símbolo presionáis para frenar el cierre?',
      options: [
        {
          label: '🌙 La Luna Creciente',
          correct: true,
          outcome: {
            fameDelta: 1,
            pmDelta: 1,
            narrative: 'Los engranajes se detienen con un silbido metálico y las rejas vuelven a alzarse.',
          },
        },
        {
          label: '☀️ El Sol Radiante',
          correct: false,
          outcome: {
            pcDelta: -1,
            narrative: 'Las rejas golpean con fuerza antes de trabarse, hiriendo a quien intentaba cruzar.',
          },
        },
        {
          label: '💀 La Calavera',
          correct: false,
          outcome: {
            pmDelta: -1,
            narrative: 'Un zumbido oscuro sacude la sala y alerta a los monstruos cercanos.',
          },
        },
      ],
    },
  },
  {
    id: 'tw76_mercenary_offer',
    icon: '🛡️',
    title: 'Espada de Alquiler Acorralada',
    narrative:
      'Un veterano mercenario cubierto de rasguños se apoya contra una columna. Ofrece cubrir vuestra retaguardia y compartir sus suministros si le ayudáis a salir con vida.',
    choices: [
      {
        label: '❤️ Compartir vendas y aceptarlo como aliado temporal',
        effectTag: '+1 Fama y +1 Pócima de Curación',
        outcome: {
          fameDelta: 1,
          items: [
            {
              name: 'Pócima de Curación',
              type: 'Poción (Consumible · 1 uso)',
              hands: 'Acción Gratuita',
              usableBy: 'Todas las clases',
              rarity: 'comun',
              price: 200,
              effect: 'Acción gratuita: restaura 4 Puntos de Cuerpo.',
            },
          ],
          narrative: 'El mercenario agradece el gesto, os entrega su reserva de emergencia y asegura la retirada.',
        },
      },
      {
        label: '🪙 Cobrarle 45 MO por escoltarlo hasta las escaleras',
        effectTag: '+45 MO',
        outcome: {
          goldDelta: 45,
          narrative: 'Suelta una carcajada seca y os arroja su bolsa de monedas antes de marcharse hacia la salida.',
        },
      },
    ],
  },
  {
    id: 'tw76_cursed_mirror',
    icon: '🪞',
    title: 'El Espejo de los Reflejos Impacientes',
    narrative:
      'Un espejo de marco negro aparece donde jurarías que solo había piedra. Tu reflejo sonríe cuando tú no lo haces y te extiende una bolsa brillante a través del cristal.',
    choices: [
      {
        label: '✋ Meter la mano en el espejo para tomar la bolsa',
        effectTag: '+80 MO pero pierdes 1 PM por el frío del reflejo',
        outcome: {
          goldDelta: 80,
          pmDelta: -1,
          narrative: 'El cristal quema como hielo vivo, pero sacas un puñado de monedas de oro imperiales.',
        },
      },
      {
        label: '🔨 Romper el espejo de un golpe',
        effectTag: '+1 Fama y +1 Polvo Rúnico',
        outcome: {
          fameDelta: 1,
          materials: [{ id: 'polvo_runico', qty: 1 }],
          narrative: 'El espejo estalla en chispas plateadas, dejando tras de sí polvo arcano puro.',
        },
      },
    ],
  },
  {
    id: 'tw76_war_horn',
    icon: '📯',
    title: '¡Cuerno de Guerra en las Profundidades!',
    narrative:
      'Un sonido grave y prolongado retumba por todos los pasillos. Las botas pesadas de refuerzos enemigos se acercan a toda prisa desde la zona oscura.',
    mechanicNote: 'Coloca un Orco Guerrero en el pasillo más cercano a los héroes. Si lo abaten en 1 turno, ganan +1 Fama.',
    boardSpawn: { kind: 'monster', type: 'orc', monsterId: 'orco', label: 'Refuerzo del Cuerno' },
  },
];

// ==================== +12 PISTAS NUEVAS (SIN MEZCLAR MECÁNICAS EN NARRATIVA) ====================
export const ABISMO_EXTRA_CLUES_V76 = [
  {
    id: 'cl76_weak_spot',
    icon: '🎯',
    title: 'Diagrama de Armadura del Jefe',
    narrative:
      'Encuentras un boceto manchado de carbón clavado en la pared. Muestra exactamente dónde se separan las placas del guardián principal de esta fortaleza.',
    mechanicNote: 'El próximo ataque contra el Jefe de la misión gana +2 Dados de Combate adicionales.',
    fameDelta: 1,
  },
  {
    id: 'cl76_secret_stash',
    icon: '🗺️',
    title: 'Nota de un Explorador Caído',
    narrative:
      'Un papel doblado dentro de una bota rota describe un escondite secreto en otra cámara de la mazmorra donde ocultaron provisiones de emergencia.',
    mechanicNote: 'Coloca automáticamente un Objetivo interactivo en una sala real del mapa.',
    spawnMapObjective: {
      icon: '🎒',
      title: 'Alijo del Explorador',
      narrative: 'Encuentras la losa marcada en la nota del explorador. Debajo descansa una mochila sellada con cera.',
      goldDelta: 55,
      items: [
        {
          name: 'Pócima de Curación',
          type: 'Poción (Consumible · 1 uso)',
          hands: 'Acción Gratuita',
          usableBy: 'Todas las clases',
          rarity: 'comun',
          price: 200,
          effect: 'Acción gratuita: restaura 4 Puntos de Cuerpo.',
        },
      ],
    },
  },
  {
    id: 'cl76_riddle_wall',
    icon: '🧩',
    title: 'Inscripción Cifrada en la Piedra',
    narrative:
      'En el dintel de la puerta alguien talló a toda prisa: "Cuanto más quitas de mí, más grande me vuelvo. Dilo en voz alta frente a la losa hueca."',
    puzzle: {
      prompt: '¿Qué palabra pronuncian los héroes?',
      options: [
        {
          label: '🕳️ Un Agujero / Foso',
          correct: true,
          outcome: {
            goldDelta: 50,
            pmDelta: 1,
            narrative: 'Una piedra falsa cede revelando un nicho oculto con monedas y claridad mental.',
          },
        },
        {
          label: '🔥 El Fuego',
          correct: false,
          outcome: {
            narrative: 'Nada ocurre; la inscripción permanece silenciosa.',
          },
        },
        {
          label: '⏳ El Tiempo',
          correct: false,
          outcome: {
            narrative: 'Un clic seco indica que el mecanismo se ha trabado.',
          },
        },
      ],
    },
  },
  {
    id: 'cl76_next_alch',
    icon: '🧪',
    title: 'Receta Alquímica Anotada',
    narrative:
      'En el margen de un libro destrozado descubres la señalización exacta de dónde los sectarios esconden sus frascos de reactivos puros.',
    mechanicNote: 'El próximo mueble o tesoro que registren otorgará automáticamente +2 Hierba Lunar.',
    nextBonus: {
      target: 'furniture',
      materialId: 'hierba_lunar',
      materialQty: 2,
      label: '+2 Hierba Lunar en el próximo mueble o cofre',
    },
  },
  {
    id: 'cl76_trap_blueprint',
    icon: '⚙️',
    title: 'Plano de Contrapesos y Trampas',
    narrative:
      'Un pergamino enrollado muestra los hilos tensores y resortes instalados en este sector de la mazmorra.',
    mechanicNote: 'El grupo gana Ventaja en la próxima prueba para detectar o desactivar una trampa.',
    pmDelta: 1,
  },
  {
    id: 'cl76_faction_pass',
    icon: '🗣️',
    title: 'Santo y Seña de la Guardia',
    narrative:
      'Escuchas tras una rejilla de ventilación la contraseña que usan las patrullas para relevarse sin levantar sospechas.',
    mechanicNote: 'Puedes usar la contraseña 1 vez para evitar una emboscada o ganar Ventaja en el primer ataque de la próxima sala.',
    fameDelta: 1,
  },
  {
    id: 'cl76_blood_trail',
    icon: '🩸',
    title: 'Rastro de Sangre Fresca',
    narrative:
      'Gotas oscuras conducen hacia una cámara apartada donde alguien herido arrastró un cofre pesado hace apenas minutos.',
    spawnMapObjective: {
      icon: '🩸',
      title: 'Final del Rastro de Sangre',
      narrative: 'El rastro termina junto a un saqueador inconsciente que aún aferra una bolsa tintineante.',
      choices: [
        {
          label: '❤️ Curar sus heridas y preguntar por el botín',
          effectTag: '+1 Fama y +45 MO',
          outcome: { fameDelta: 1, goldDelta: 45, narrative: 'Agradecido, te entrega parte de su oro y te desea suerte.' },
        },
        {
          label: '🪙 Tomar la bolsa directamente y seguir',
          effectTag: '+70 MO',
          outcome: { goldDelta: 70, narrative: 'Recoges las monedas sin perder tiempo y continúas la exploración.' },
        },
      ],
    },
  },
  {
    id: 'cl76_silver_dust',
    icon: '✨',
    title: 'Veta de Plata Pura en el Muro',
    narrative:
      'La luz de tu antorcha refleja un hilo brillante incrustado en la roca viva. Puedes raspar suficiente polvo de plata para recubrir un arma.',
    mechanicNote: 'Durante el próximo combate, el arma del héroe cuenta como Plata/Mágica (daña a Espectros).',
    materials: [{ id: 'chatarra_acero', qty: 1 }],
  },
  {
    id: 'cl76_whispering_skull',
    icon: '💀',
    title: 'Cráneo de un Mago Caído',
    narrative:
      'Una calavera con runas azules susurra un consejo táctico antes de deshacerse en ceniza fina.',
    choices: [
      {
        label: '🧠 Escuchar su último secreto arcano',
        effectTag: '+2 PM',
        outcome: { pmDelta: 2, narrative: 'Su conocimiento residual revitaliza tu mente por completo.' },
      },
      {
        label: '💎 Recoger las esquirlas rúnicas de sus cuencas',
        effectTag: '+1 Polvo Rúnico y +25 MO',
        outcome: { goldDelta: 25, materials: [{ id: 'polvo_runico', qty: 1 }], narrative: 'Guardas el polvo brillante en tu bolsa.' },
      },
    ],
  },
  {
    id: 'cl76_gold_rumor',
    icon: '🪙',
    title: 'Recibo de Tesorería Imperial',
    narrative:
      'Un documento sellado detalla un envío de oro que nunca salió de esta ala de la mazmorra.',
    mechanicNote: 'El próximo mueble o cofre otorgará automáticamente +60 MO adicionales.',
    nextBonus: {
      target: 'furniture',
      goldBonus: 60,
      label: '+60 MO extra en el próximo mueble o cofre',
    },
  },
];

// ==================== +12 EVENTOS DE BIOMA / SALA NUEVOS ====================
export const ABISMO_EXTRA_BIOMES_V76 = [
  {
    id: 'bio76_frozen_floor',
    icon: '❄️',
    title: 'Cámara de Escarcha Viva',
    narrative:
      'El suelo está cubierto por una capa de hielo negro tan liso como un espejo. Tu aliento se convierte en escarcha mientras figuras congeladas parecen observar desde las paredes.',
    mechanicNote: 'Moverse más de 4 casillas en esta sala exige tirar 1 Dado de Combate: con Escudo Negro resbalas y terminas tu movimiento.',
  },
  {
    id: 'bio76_fungal_spores',
    icon: '🍄',
    title: 'Jardín de Hongos Luminiscentes',
    narrative:
      'Setas gigantes de color turquesa iluminan la cámara con un resplandor hipnótico. Al rozarlas, desprenden nubes de polen dorado.',
    choices: [
      {
        label: '🌿 Cosechar con cuidado las esporas medicinales',
        effectTag: '+2 Hierba Lunar',
        outcome: {
          materials: [{ id: 'hierba_lunar', qty: 2 }],
          narrative: 'Recolectas ingredientes alquímicos de excelente calidad sin romper las cápsulas tóxicas.',
        },
      },
      {
        label: '🔥 Quemar los hongos con una antorcha para despejar la sala',
        effectTag: '+1 PM y sala segura',
        outcome: {
          pmDelta: 1,
          narrative: 'Las llamas limpian el aire y despejan cualquier peligro oculto entre el micelio.',
        },
      },
    ],
  },
  {
    id: 'bio76_flooded_chamber',
    icon: '🌊',
    title: 'Sala Inundada hasta las Rodillas',
    narrative:
      'Agua helada y turbia cubre toda la habitación. Algo metálico brilla en el fondo, pero pequeñas ondas delatan movimiento bajo la superficie.',
    combatCheck: {
      diceText: 'Tira 2 Dados de Combate: si sacas al menos 1 Escudo Blanco rescatas el tesoro sin ser mordido.',
    },
    successOutcome: {
      goldDelta: 55,
      narrative: 'Sacas del fondo un estuche hermético repleto de monedas antiguas.',
    },
    failOutcome: {
      pcDelta: -1,
      narrative: '¡Sanguijuelas gigantes se aferran a tu brazo antes de que logres sacudirlas!',
    },
  },
  {
    id: 'bio76_burning_braziers',
    icon: '🔥',
    title: 'Salón de los Braseros Inestables',
    narrative:
      'Enormes braseros de hierro cargados de carbón vivo cuelgan de cadenas oxidadas. Un golpe bien dado podría derramar fuego sobre los enemigos.',
    mechanicNote: 'Cualquier héroe adyacente a un brasero puede volcarlo (Acción Gratuita): inflige 2 DC de fuego a un enemigo adyacente.',
  },
  {
    id: 'bio76_whispering_statues',
    icon: '🗿',
    title: 'Galería de las Estatuas que Susurran',
    narrative:
      'Cuatro bustos de reyes olvidados giran imperceptiblemente la cabeza cuando cruzáis el umbral. Uno de ellos abre la boca dejando caer una llave de bronce.',
    puzzle: {
      prompt: 'Una voz pregunta: "¿Qué pertenece solo a ti, pero los demás lo usan mucho más que tú?"',
      options: [
        {
          label: '🏷️ Tu Nombre',
          correct: true,
          outcome: {
            goldDelta: 65,
            fameDelta: 1,
            narrative: 'Las estatuas inclinan la cabeza con respeto y abren un compartimento con oro antiguo.',
          },
        },
        {
          label: '⚔️ Tu Espada',
          correct: false,
          outcome: {
            pmDelta: -1,
            narrative: 'Un murmullo burlón retumba en tu cabeza debilitando tu concentración.',
          },
        },
        {
          label: '🪙 Tu Oro',
          correct: false,
          outcome: {
            pcDelta: -1,
            narrative: 'Un destello pétreo te golpea el pecho antes de que las estatuas vuelvan a quedar inertes.',
          },
        },
      ],
    },
  },
  {
    id: 'bio76_dark_altar',
    icon: '🩸',
    title: 'Altar de Sacrificio de Sangre',
    narrative:
      'Un bloque de obsidiana humeante domina el centro de la cámara. Sus runas absorben la luz de las antorchas y prometen poder a cambio de vitalidad.',
    choices: [
      {
        label: '🩸 Ofrecer tu propia sangre al altar',
        effectTag: '−1 PC a cambio de +2 PM y +50 MO en ofrendas',
        outcome: {
          pcDelta: -1,
          pmDelta: 2,
          goldDelta: 50,
          narrative: 'Un escalofrío recorre tu cuerpo mientras el altar escupe monedas antiguas y poder arcano.',
        },
      },
      {
        label: '🔨 Profanar y destruir el altar',
        effectTag: '+1 Fama y +1 Polvo Rúnico',
        outcome: {
          fameDelta: 1,
          materials: [{ id: 'polvo_runico', qty: 1 }],
          narrative: 'La obsidiana se quiebra en mil pedazos disipando el aura maligna de la sala.',
        },
      },
    ],
  },
  {
    id: 'bio76_echo_vault',
    icon: '🔔',
    title: 'Cámara de Resonancia',
    narrative:
      'Cada paso retumba multiplicado diez veces contra la bóveda alta. Incluso el choque de una vaina parece un trueno lejano.',
    mechanicNote: 'Si alguien falla una tirada de defensa aquí, el ruido atrae a un Goblin en el pasillo.',
    boardSpawn: { kind: 'monster', type: 'goblin', monsterId: 'goblin', label: 'Goblin Atraído por el Eco' },
  },
  {
    id: 'bio76_ancestral_armory',
    icon: '⚔️',
    title: 'Antigua Sala de Entrenamiento',
    narrative:
      'Maniquíes de madera acribillados a tajos y piedras de afilar impecables rodean la habitación. El acero aquí aún conserva el temple de maestros antiguos.',
    choices: [
      {
        label: '🗡️ Afilar tu arma en la piedra rúnica',
        effectTag: '+1 Chatarra de Acero y +1 Fama',
        outcome: {
          fameDelta: 1,
          materials: [{ id: 'chatarra_acero', qty: 1 }],
          narrative: 'El filo de tu arma brilla con un destello azulado listo para el combate.',
        },
      },
      {
        label: '🔍 Registrar los baúles de entrenamiento',
        effectTag: '+40 MO',
        outcome: {
          goldDelta: 40,
          narrative: 'Encuentras monedas olvidadas entre guanteletes viejos.',
        },
      },
    ],
  },
  {
    id: 'bio76_webbed_hall',
    icon: '🕸️',
    title: 'Techo Cubierto de Telarañas Espesas',
    narrative:
      'Hilos gruesos como cuerdas cuelgan desde las vigas superiores. Al mirar arriba, varios pares de ojos diminutos parpadean en la oscuridad.',
    mechanicNote: 'Coloca una Araña Gigante si deciden registrar los capullos, o avancen sin tocar las telarañas.',
    boardSpawn: { kind: 'monster', type: 'goblin', monsterId: 'arana_gigante', label: 'Araña Gigante del Techo' },
  },
  {
    id: 'bio76_healing_fountain',
    icon: '⛲',
    title: 'Fuente de Agua Cristalina',
    narrative:
      'En medio de la ruina, un chorro de agua pura brota de la boca de un grifo de mármol. El sonido del agua calma los nervios tras tanto combate.',
    defaultAllHeroes: true,
    pcDelta: 1,
    pmDelta: 1,
  },
];

// ==================== +12 EVENTOS DE PASILLO NUEVOS ====================
export const ABISMO_EXTRA_HALLWAYS_V76 = [
  {
    id: 'hw76_pressure_tiles',
    icon: '🦶',
    title: 'Losas con Símbolos en el Corredor',
    narrative:
      'El pasillo frente a vosotros tiene tres hileras de baldosas grabadas: Espadas, Escudos y Estrellas. Un esqueleto aplastado yace sobre la hilera de Espadas.',
    puzzle: {
      prompt: '¿Por qué hilera de baldosas cruza el grupo?',
      options: [
        {
          label: '🛡️ La hilera de Escudos (Protección)',
          correct: true,
          outcome: {
            pmDelta: 1,
            narrative: 'Las baldosas se hunden suavemente sin activar ningún mecanismo. ¡Paso seguro!',
          },
        },
        {
          label: '⭐ La hilera de Estrellas',
          correct: false,
          outcome: {
            pcDelta: -1,
            narrative: 'Una flecha oculta silba desde la pared rozándote el costado.',
          },
        },
        {
          label: '⚔️ Saltar sobre la hilera de Espadas',
          correct: false,
          outcome: {
            pcDelta: -2,
            narrative: '¡El resorte vuelve a dispararse lanzando cuchillas bajas!',
          },
        },
      ],
    },
  },
  {
    id: 'hw76_wandering_peddler',
    icon: '🧳',
    title: 'El Mercader Temerario del Subsuelo',
    narrative:
      'Un enano con una mochila gigante llena de cacerolas y frascos asoma por la esquina: "¡Psst! Compro barato y vendo caro, pero hoy tengo una ganga antes de que me huelan los orcos."',
    choices: [
      {
        label: '🪙 Comprarle una Pócima de Curación de oferta (80 MO)',
        effectTag: '−80 MO · +1 Pócima de Curación (+4 PC)',
        outcome: {
          goldDelta: -80,
          items: [
            {
              name: 'Pócima de Curación',
              type: 'Poción (Consumible · 1 uso)',
              hands: 'Acción Gratuita',
              usableBy: 'Todas las clases',
              rarity: 'comun',
              price: 200,
              effect: 'Acción gratuita: restaura 4 Puntos de Cuerpo.',
            },
          ],
          narrative: 'Intercambiáis monedas por el frasco rojo y el mercader se esfuma por un túnel estrecho.',
        },
      },
      {
        label: '🗺️ Pedirle solo información de la mazmorra',
        effectTag: '+1 PM y paso libre',
        outcome: {
          pmDelta: 1,
          narrative: 'Os advierte dónde están las trampas más cercanas antes de despedirse con un guiño.',
        },
      },
    ],
  },
  {
    id: 'hw76_patrol_ambush',
    icon: '⚔️',
    title: '¡Patrulla de Orcos a la Vuelta de la Esquina!',
    narrative:
      'Antorchas bailotean al final del corredor acompañadas de risas guturales. Una patrulla acaba de doblar el recodo directo hacia vosotros.',
    choices: [
      {
        label: '🥷 Pegarse a las sombras y dejarlos pasar',
        effectTag: 'Sin combate · +1 PM por sangre fría',
        outcome: {
          pmDelta: 1,
          narrative: 'Contenéis la respiración pegados al muro húmedo mientras la patrulla pasa de largo.',
        },
      },
      {
        label: '⚔️ ¡Cargar por sorpresa!',
        effectTag: '+1 Fama · Invoca al Patrullero Orco en el tablero',
        outcome: {
          fameDelta: 1,
          narrative: '¡El factor sorpresa es vuestro! Coloca al Orco en el corredor.',
          boardSpawn: { kind: 'monster', type: 'orc', monsterId: 'orco', label: 'Patrullero Orco' },
        },
      },
    ],
  },
  {
    id: 'hw76_cold_draft',
    icon: '🌬️',
    title: 'Corriente de Aire desde la Piedra',
    narrative:
      'Las llamas de vuestras antorchas se inclinan violentamente hacia la pared izquierda. Entre dos sillares hay un hueco oscuro que huele a tierra fresca.',
    combatCheck: {
      diceText: 'Tira 2 Dados de Combate: con al menos 1 Escudo Blanco encuentras una bolsa oculta en el hueco.',
    },
    successOutcome: {
      goldDelta: 45,
      narrative: 'Alargas la mano y sacas un pequeño monedero olvidado hace años.',
    },
    failOutcome: {
      pcDelta: -1,
      narrative: '¡Un ciempiés gigante te muerde los dedos antes de desaparecer en la grieta!',
    },
  },
  {
    id: 'hw76_fallen_knight',
    icon: '🛡️',
    title: 'Restos de un Caballero Imperial',
    narrative:
      'Sentado contra el muro yace un caballero caído hace tiempo. Su armadura está destrozada, pero aún sostiene un medallón dorado sobre el pecho.',
    choices: [
      {
        label: '🙏 Recoger su medallón para entregarlo a su familia',
        effectTag: '+1 Fama y +1 PM',
        outcome: {
          fameDelta: 1,
          pmDelta: 1,
          narrative: 'Honráis al caído guardando su insignia con respeto.',
        },
      },
      {
        label: '🪙 Registrar sus alforjas en busca de oro y acero',
        effectTag: '+40 MO y +1 Chatarra de Acero',
        outcome: {
          goldDelta: 40,
          materials: [{ id: 'chatarra_acero', qty: 1 }],
          narrative: 'Aprovecháis sus recursos para sobrevivir a esta mazmorra.',
        },
      },
    ],
  },
  {
    id: 'hw76_skeleton_guard',
    icon: '💀',
    title: '¡Centinela Óseo en el Recodo!',
    narrative:
      'Lo que parecía un montón de huesos apoyado en la pared se ensambla con un traqueteo seco y bloquea el pasillo alzando su guadaña.',
    mechanicNote: 'Coloca un Esqueleto en el pasillo frente al héroe.',
    boardSpawn: { kind: 'monster', type: 'skeleton', monsterId: 'esqueleto', label: 'Centinela Esqueleto' },
  },
  {
    id: 'hw76_rolling_barrel',
    icon: '🛢️',
    title: '¡Barril en Llamas Cuesta Abajo!',
    narrative:
      'Un carcajazo resuena al fondo del corredor y un barril rezumando aceite encendido rueda directo hacia vuestra formación.',
    d20Check: { skill: 'Acrobacias / Reflejos', pillar: 'AGI', cd: 12 },
    successOutcome: {
      narrative: 'Saltáis hacia los huecos de los muros y el barril estalla inofensivamente al fondo.',
    },
    failOutcome: {
      pcDelta: -1,
      narrative: 'El fuego te alcanza la capa antes de poder apartarte del todo.',
    },
  },
  {
    id: 'hw76_strange_mural',
    icon: '🎨',
    title: 'Mural de los Cuatro Elementos',
    narrative:
      'Un fresco antiguo cubre el corredor mostrando Agua, Fuego, Aire y Tierra girando alrededor de un cofre. Una gema azul sobresale ligeramente.',
    choices: [
      {
        label: '💎 Arrancar la gema azul con la daga',
        effectTag: '+50 MO',
        outcome: {
          goldDelta: 50,
          narrative: 'La gema se desprende limpia y brilla con luz propia en tu palma.',
        },
      },
      {
        label: '✨ Tocar el mural con respeto para absorber su magia',
        effectTag: '+2 PM',
        outcome: {
          pmDelta: 2,
          narrative: 'Una brisa tibia recorre el pasillo devolviendo la concentración a tu mente.',
        },
      },
    ],
  },
];

// ==================== +15 ENCANTAMIENTOS DE MAZMORRA NUEVOS (ADICIONALES A LOS 20 DE FETENQUEST) ====================
export const ABISMO_EXTRA_ENCHANTMENTS_V76 = [
  { roll: 21, name: 'Niebla de Sangre', text: 'Durante 2 rondas, todos los monstruos ganan +1 DC en ataque cuerpo a cuerpo, pero −1 DC en defensa.' },
  { roll: 22, name: 'Suelo Resbaladizo', text: 'Los héroes que saquen dobles al tirar movimiento resbalan y terminan su movimiento al instante.' },
  { roll: 23, name: 'Eco de los Caídos', text: 'El próximo monstruo No Muerto abatido vuelve a levantarse con 1 PC si el DM saca Calavera en 1 DC.' },
  { roll: 24, name: 'Peso de la Culpa', text: 'Todos los héroes con armadura metálica mueven −2 casillas durante las próximas 2 rondas.' },
  { roll: 25, name: 'Chispa del Abismo', text: 'Los hechizos elementales causan +1 daño adicional, pero fallar Vientos de la Magia inflige −1 PC al lanzador.' },
  { roll: 26, name: 'Puertas Traicioneras', text: 'Una puerta abierta al azar se cierra de golpe con seguro (requiere 1 acción o Calavera en 1 DC para reabrirla).' },
  { roll: 27, name: 'Hambre de Sombras', text: 'Las sombras se alargan: nadie puede atacar a distancia a más de 5 casillas durante 2 rondas.' },
  { roll: 28, name: 'Frenesí Piel Verde', text: 'Todos los Goblins y Orcos del tablero ganan +2 casillas de movimiento este turno.' },
  { roll: 29, name: 'Maldición de la Herrumbre', text: 'Durante el próximo ataque, cada Escudo Negro obtenido por un héroe resta 1 éxito a su tirada.' },
  { roll: 30, name: 'Susurros de Locura', text: 'El héroe con menos PM actuales debe superar MEN CD 12 o perder 1 PM.' },
  { roll: 31, name: 'Velo Etéreo', text: 'Durante 1 ronda, los ataques físicos contra monstruos requieren al menos 2 Calaveras para hacer daño (magia normal).' },
  { roll: 32, name: 'Llamada de la Cripta', text: 'Aparece 1 Esqueleto adicional en la sala vacía o pasillo más cercano al grupo.' },
  { roll: 33, name: 'Aire Enrarecido', text: 'Durante 2 rondas, ningún héroe puede beber más de 1 poción por turno.' },
  { roll: 34, name: 'Aura del Señor Brujo', text: 'El próximo monstruo Jefe o Élite del tablero recupera inmediatamente 2 PC perdidos.' },
  { roll: 35, name: 'Relámpago de Fortuna', text: '¡Caos impredecible! Un héroe al azar recupera 1 PM y obtiene +1 DC en su próximo ataque.' },
];

// ==================== 24 HALLAZGOS INTENSOS DE MOBILIARIO (INCLUYE INVOCACIONES REALES EN TABLERO, PUZZLES Y DILEMAS) ====================
export const ABISMO_FURNITURE_ENCOUNTERS_V76 = [
  // --- MUEBLES QUE INVOCAN CRIATURAS REALES EN EL TABLERO ---
  {
    id: 'furn76_chest_mimic',
    furniture: ['Cofre', 'Genérico'],
    icon: '🦷',
    title: '¡El Cofre Abre los Ojos!',
    narrative:
      'Al levantar la pesada tapa de madera, la cerradura se parte en dos revelando hileras de dientes afilados y una lengua húmeda que intenta atraparte el brazo.',
    mechanicNote: '¡Mímico despertado! Colócalo en la sala junto al héroe (tendrá su ficha completa de combate).',
    boardSpawn: { kind: 'monster', type: 'mimic', monsterId: 'mimico', label: 'Mímico del Cofre' },
  },
  {
    id: 'furn76_tomb_skeleton',
    furniture: ['Tumba'],
    icon: '💀',
    title: '¡La Losa de la Tumba se Desplaza!',
    narrative:
      'Apenas rozas el borde del sarcófago, la tapa de piedra se desliza sola con un chirrido helado. Un esqueleto cubierto de telarañas se incorpora empuñando una hoja oxidada.',
    mechanicNote: 'Coloca un Esqueleto en la sala junto a la Tumba.',
    boardSpawn: { kind: 'monster', type: 'skeleton', monsterId: 'esqueleto', label: 'Esqueleto de la Tumba' },
  },
  {
    id: 'furn76_tomb_mummy',
    furniture: ['Tumba'],
    icon: '🧻',
    title: '¡El Guardián Vendado Despierta!',
    narrative:
      'Un olor a mirra vieja y ceniza llena la cripta. Dos ojos amarillos se encienden dentro del sarcófago abierto mientras una Momia emerge lentamente.',
    mechanicNote: 'Coloca una Momia en la sala junto a la Tumba.',
    boardSpawn: { kind: 'monster', type: 'mummy', monsterId: 'momia', label: 'Momia del Sarcófago' },
  },
  {
    id: 'furn76_sorcerer_specter',
    furniture: ['Altar del Mago', 'Mesa de Hechicero'],
    icon: '👻',
    title: '¡Espíritu Liberado del Altar!',
    narrative:
      'Al apartar el grimorio abierto, rompes un círculo de sal negra. Una sombra gélida se eleva del pergamino aullando con rabia contenida durante siglos.',
    mechanicNote: 'Coloca un Espectro en la sala junto a la Mesa de Hechicero.',
    boardSpawn: { kind: 'monster', type: 'specter', monsterId: 'espectro', label: 'Espectro del Altar' },
  },
  {
    id: 'furn76_cupboard_goblin',
    furniture: ['Armario', 'Alacena'],
    icon: '👺',
    title: '¡Polizón Escondido en la Alacena!',
    narrative:
      'Al abrir las puertas de madera, un Goblin asustado salta fuera derribando platos y cuchillos, lanzando un tajo desesperado hacia tus piernas.',
    mechanicNote: 'Coloca un Goblin en la sala junto a la Alacena.',
    boardSpawn: { kind: 'monster', type: 'goblin', monsterId: 'goblin', label: 'Goblin Escondido' },
  },
  {
    id: 'furn76_bookcase_spider',
    furniture: ['Biblioteca'],
    icon: '🕷️',
    title: '¡Nido Detrás de los Libros!',
    narrative:
      'Al tirar de un tomo grueso, media estantería cede dejando caer una maraña de seda pegajosa y una Araña Gigante furiosa.',
    mechanicNote: 'Coloca una Araña Gigante en la sala junto a la Biblioteca.',
    boardSpawn: { kind: 'monster', type: 'goblin', monsterId: 'arana_gigante', label: 'Araña de la Biblioteca' },
  },
  {
    id: 'furn76_torture_zombie',
    furniture: ['Potro de Tortura'],
    icon: '🧟',
    title: '¡El Prisionero No Estaba Muerto!',
    narrative:
      'El cuerpo inmóvil sobre el potro de madera abre de golpe unos ojos blancos y rompe sus ataduras podridas lanzándose hacia ti.',
    mechanicNote: 'Coloca un Zombi en la sala junto al Potro de Tortura.',
    boardSpawn: { kind: 'monster', type: 'zombie', monsterId: 'zombi', label: 'Zombi del Potro' },
  },
  {
    id: 'furn76_fireplace_abomination',
    furniture: ['Chimenea'],
    icon: '🔥',
    title: '¡Emboscada desde el Tiro de la Chimenea!',
    narrative:
      'Hollín y cenizas caen en cascada cuando algo pesado desciende por el conducto de piedra, aterrizando entre brasas apagadas con un rugido gutural.',
    mechanicNote: 'Coloca una Abominación en la sala junto a la Chimenea.',
    boardSpawn: { kind: 'monster', type: 'abomination', monsterId: 'abominacion', label: 'Acechador de la Chimenea' },
  },

  // --- MUEBLES CON PUZZLES, DILEMAS Y RECOMPENSAS RICAS ---
  {
    id: 'furn76_alchemy_dilemma',
    furniture: ['Banco de Alquimista', 'Mesa de Alquimista'],
    icon: '🧪',
    title: 'Tres Matraces Humeantes',
    narrative:
      'Sobre la mesa de alquimia burbujean tres frascos sin etiqueta: uno dorado y cálido, uno violeta que levita ligeramente y otro verde espeso.',
    choices: [
      {
        label: '✨ Beber el frasco dorado',
        effectTag: '+2 PC al instante',
        outcome: { pcDelta: 2, narrative: 'Sabe a miel ardiente y cierra tus heridas al momento.' },
      },
      {
        label: '🔮 Beber el frasco violeta',
        effectTag: '+2 PM al instante',
        outcome: { pmDelta: 2, narrative: 'Tu mente se expande con una lucidez asombrosa.' },
      },
      {
        label: '🎒 Guardar los ingredientes sin beber',
        effectTag: '+2 Hierba Lunar y +1 Polvo Rúnico',
        outcome: {
          materials: [{ id: 'hierba_lunar', qty: 2 }, { id: 'polvo_runico', qty: 1 }],
          narrative: 'Empacas los reactivos puros con cuidado para craftear más tarde.',
        },
      },
    ],
  },
  {
    id: 'furn76_bookcase_puzzle',
    furniture: ['Biblioteca'],
    icon: '📚',
    title: 'El Estante de los Cuatro Tomos',
    narrative:
      'Tres libros sobresalen levemente de la estantería como palancas: uno encuadernado en cuero rojo con un dragón, otro azul con una luna y uno negro con cadenas. Una nota en el borde dice: "Solo la marea nocturna abre el conocimiento."',
    puzzle: {
      prompt: '¿De qué libro tiras?',
      options: [
        {
          label: '📘 El Tomo Azul de la Luna',
          correct: true,
          outcome: {
            pmDelta: 1,
            goldDelta: 45,
            items: [
              {
                name: 'Pergamino de Tempestad',
                type: 'Pergamino (1 uso)',
                hands: '1 Acción Normal',
                usableBy: 'Todas las clases',
                rarity: 'poco_comun',
                price: 280,
                effect: 'Un solo uso: un monstruo en tu Línea de Visión pierde su próximo turno completo.',
              },
            ],
            narrative: '¡Un compartimento secreto se desliza revelando oro y un pergamino arcano!',
          },
        },
        {
          label: '📕 El Tomo Rojo del Dragón',
          correct: false,
          outcome: {
            pcDelta: -1,
            narrative: 'Una llamarada brota del lomo del libro chamuscándote las manos.',
          },
        },
        {
          label: '📓 El Tomo Negro de las Cadenas',
          correct: false,
          outcome: {
            pmDelta: -1,
            narrative: 'Susurros oscuros brotan de las páginas drenando tu concentración.',
          },
        },
      ],
    },
  },
  {
    id: 'furn76_weapon_rack_choice',
    furniture: ['Armería', 'Estante de Armas'],
    icon: '⚔️',
    title: 'Acero Olvidado en el Armero',
    narrative:
      'Entre lanzas rotas y escudos abollados descubres dos piezas que aún valen oro: una daga equilibrada y un fardo de lingotes de acero templado.',
    choices: [
      {
        label: '🗡️ Tomar la Daga de Acero Fino',
        effectTag: '+1 Daga (1 DC, lanzable)',
        outcome: {
          items: [
            {
              name: 'Daga',
              type: 'Arma',
              dice: '1 DC',
              hands: '1 Mano',
              usableBy: 'Todas las clases (incluye Mago).',
              rarity: 'comun',
              price: 50,
              properties: ['Lanzable (se pierde)'],
              effect: '1 DC cuerpo a cuerpo. Se puede lanzar a tantas casillas como tus PC máximos.',
            },
          ],
          narrative: 'Aseguras la daga en tu cinturón lista para arrojar.',
        },
      },
      {
        label: '⚒️ Recoger el acero para forja y monedas sueltas',
        effectTag: '+30 MO y +2 Chatarra de Acero',
        outcome: {
          goldDelta: 30,
          materials: [{ id: 'chatarra_acero', qty: 2 }],
          narrative: 'El herrero de la ciudad sabrá darle excelente uso a este metal.',
        },
      },
    ],
  },
  {
    id: 'furn76_throne_secret',
    furniture: ['Trono'],
    icon: '👑',
    title: 'El Compartimento Bajo el Trono',
    narrative:
      'Al palpar los reposabrazos tallados del trono notas un resorte oculto bajo el león de piedra. El asiento se inclina revelando un hueco forrado de terciopelo.',
    combatCheck: {
      diceText: 'Tira 2 Dados de Combate: con al menos 1 Escudo Blanco sacas la reliquia sin disparar la aguja oculta.',
    },
    successOutcome: {
      goldDelta: 85,
      fameDelta: 1,
      narrative: 'Retiras limpiamente una bolsa de monedas reales y un sello de oro.',
    },
    failOutcome: {
      pcDelta: -1,
      goldDelta: 40,
      narrative: 'Una aguja te pincha la muñeca, pero logras sacar parte del tesoro real.',
    },
  },
  {
    id: 'furn76_table_map',
    furniture: ['Mesa'],
    icon: '🗺️',
    title: 'Diario de Guardia Sobre la Mesa',
    narrative:
      'Entre jarras a medio beber y dados de hueso descansa el libro de cuentas del capitán enemigo, con anotaciones frescas sobre los tesoros guardados en la fortaleza.',
    goldDelta: 35,
    nextBonus: {
      target: 'furniture',
      goldBonus: 45,
      label: '+45 MO extra en el próximo mueble o cofre',
    },
  },
  {
    id: 'furn76_fireplace_ashes',
    furniture: ['Chimenea'],
    icon: '🔥',
    title: 'Caja Ignífuga entre las Cenizas',
    narrative:
      'Removiendo los carbones fríos con la punta de tu arma golpeas algo metálico. Es una cajita de hierro ennegrecido que sobrevivió al fuego.',
    goldDelta: 55,
    materials: [{ id: 'polvo_runico', qty: 1 }],
  },
  {
    id: 'furn76_cupboard_provisions',
    furniture: ['Armario', 'Alacena'],
    icon: '🍖',
    title: 'Despensa Secreta de Oficiales',
    narrative:
      'Detrás de sacos vacíos encuentras raciones secas, vendas limpias y una botella sellada de vino especiado.',
    choices: [
      {
        label: '🍖 Comer y vendar heridas ahora mismo',
        effectTag: '+2 PC',
        outcome: { pcDelta: 2, narrative: 'Recuperas fuerzas de inmediato con el alimento y las vendas limpias.' },
      },
      {
        label: '🎒 Empacar las provisiones y las monedas ocultas',
        effectTag: '+30 MO y +2 Ración de Mazmorra',
        outcome: {
          goldDelta: 30,
          materials: [{ id: 'racion_mazmorra', qty: 2 }],
          narrative: 'Guardas todo cuidadosamente en tu mochila para el resto del viaje.',
        },
      },
    ],
  },
  {
    id: 'furn76_chest_double_bottom',
    furniture: ['Cofre', 'Genérico'],
    icon: '💎',
    title: 'Cofre de Doble Fondo',
    narrative:
      'El cofre parece casi vacío a primera vista, apenas unas pocas monedas sueltas. Sin embargo, al golpear la base de madera suena hueca.',
    goldDelta: 75,
    fameDelta: 1,
  },
];
