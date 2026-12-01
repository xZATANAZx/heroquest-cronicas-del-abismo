// ============================================================================
// SISTEMA UNIFICADO DE PROGRESIÓN POR NIVEL (v9.1)
// 4 Habilidades Claras y Balanceadas por Héroe (Nv.1 / Nv.2 / Nv.4 / Nv.6)
// + Restricción de Nivel para Hechizos y Vista de Próximo Nivel
// ============================================================================
import { LEVEL_TABLE } from './characterSystem';
import { getHeroEffectiveLevel } from './levelGating';

export const HERO_PROGRESSION_V9 = {
  fq_barbaro: [
    {
      id: 'barb_hendedura',
      name: 'Hendedura',
      icon: '🪓',
      minLevel: 1,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'Si matas a un enemigo cuerpo a cuerpo, puedes golpear a otro adyacente con los dados sobrantes.',
      effect: 'Al abatir un monstruo cuerpo a cuerpo, el daño excedente (o 1 ataque extra de 2 DC) golpea a otro enemigo adyacente.',
    },
    {
      id: 'barb_furia',
      name: 'Furia del Norte',
      icon: '🔥',
      minLevel: 2,
      kind: 'Activa',
      usesPerMission: 2,
      summary: '+1 Dado de Combate en Ataque y Defensa durante este turno.',
      effect: 'Actívala antes de atacar: ganas +1 DC en ataque y +1 DC en defensa hasta tu próximo turno.',
    },
    {
      id: 'barb_segundo_aliento',
      name: 'Segundo Aliento',
      icon: '💪',
      minLevel: 4,
      kind: 'Activa',
      usesPerMission: 1,
      summary: 'Recupera +2 PC de inmediato en pleno combate.',
      effect: 'Acción libre en tu turno: tu resistencia brutal te permite recuperar +2 PC (sin superar tu máximo).',
      healPC: 2,
    },
    {
      id: 'barb_torbellino',
      name: 'Torbellino Bárbaro',
      icon: '🌪️',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'Ataca a TODOS los enemigos adyacentes a la vez con tu arma.',
      effect: 'Realiza una tirada de ataque con tu arma equipada que golpea simultáneamente a todos los monstruos adyacentes.',
    },
  ],

  fq_enano: [
    {
      id: 'enano_trampas',
      name: 'Desactivar Trampas',
      icon: '🔧',
      minLevel: 1,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'Desactivas trampas automáticamente sin caja de herramientas (Ventaja en D20).',
      effect: 'Si terminas tu movimiento adyacente a una trampa detectada, la desarmas con éxito automático (o +3 en pruebas D20 de trampas).',
    },
    {
      id: 'enano_vigor',
      name: 'Vigor de la Montaña',
      icon: '🛡️',
      minLevel: 2,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'La armadura pesada no reduce tu movimiento y resistes venenos.',
      effect: 'Ignoras la penalización de movimiento por armadura pesada/placas y tiras con Ventaja contra venenos y empujones.',
    },
    {
      id: 'enano_golpe_escudo',
      name: 'Golpe de Escudo / Martillo',
      icon: '🔨',
      minLevel: 4,
      kind: 'Activa',
      usesPerMission: 2,
      summary: 'Empuja 1 casilla a un enemigo adyacente y le inflige 1 PC si choca.',
      effect: 'Tras atacar, empujas al enemigo 1 casilla hacia atrás (si choca contra muro/mueble sufre 1 PC indefendible).',
    },
    {
      id: 'enano_muralla',
      name: 'Muralla Inquebrantable',
      icon: '⛰️',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'Durante 1 ronda completa defiendes con +2 DC y bloqueas con Escudos Negros.',
      effect: 'Hasta tu próximo turno ganas +2 DC de Defensa y tanto Escudos Blancos como Negros bloquean daño.',
    },
  ],

  fq_elfo: [
    {
      id: 'elfo_magia',
      name: 'Conocedor Elemental',
      icon: '🍃',
      minLevel: 1,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'Eliges 1 Escuela Elemental (3 hechizos) para combinar acero y magia.',
      effect: 'Puedes lanzar hechizos de tu escuela elemental elegida y atacar con armas ligeras o arcos.',
    },
    {
      id: 'elfo_paso_agil',
      name: 'Paso Élfico',
      icon: '💨',
      minLevel: 2,
      kind: 'Activa',
      usesPerMission: 2,
      summary: '+2 casillas de movimiento y atraviesas casillas ocupadas sin trabarte.',
      effect: 'Acción libre: sumas +2 a tu movimiento este turno y puedes cruzar casillas con enemigos o trampas visibles.',
    },
    {
      id: 'elfo_hoja_arcana',
      name: 'Hoja Encantada',
      icon: '✨',
      minLevel: 4,
      kind: 'Activa',
      usesPerMission: 2,
      summary: 'Tu próximo ataque con arma o arco cuenta como mágico y gana +1 DC.',
      effect: 'Imbuyes tu arma con magia elemental: +1 DC en el ataque e ignora resistencias no mágicas.',
    },
    {
      id: 'elfo_danza_hojas',
      name: 'Danza de Acero y Magia',
      icon: '⚔️',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'En un mismo turno puedes atacar con tu arma Y lanzar 1 hechizo.',
      effect: 'Rompes el límite de acción: ejecuta 1 ataque completo y 1 hechizo en este mismo turno.',
    },
  ],

  fq_mago: [
    {
      id: 'mago_maestro',
      name: 'Maestro Elemental',
      icon: '🔮',
      minLevel: 1,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'Dominas 3 Escuelas Elementales (9 hechizos) y +1 en Vientos de Magia.',
      effect: 'Eliges 3 escuelas de magia al iniciar la misión y sumas +1 a tus tiradas de Vientos de Magia si no llevas metal pesado.',
    },
    {
      id: 'mago_escudo_arcano',
      name: 'Escudo Arcano',
      icon: '🛡️',
      minLevel: 2,
      kind: 'Reacción',
      usesPerMission: 2,
      summary: 'Cuando te atacan, gana +2 DC de Defensa en esa tirada.',
      effect: 'Al recibir un ataque, gastas 1 uso para lanzar +2 Dados de Combate adicionales al defender.',
    },
    {
      id: 'mago_canalizar',
      name: 'Canalizar Maná',
      icon: '💧',
      minLevel: 4,
      kind: 'Activa',
      usesPerMission: 1,
      summary: 'Recupera +2 PM al instante y recarga 1 hechizo gastado.',
      effect: 'Acción libre: recuperas +2 PM (sin superar máximo) y puedes marcar como disponible 1 hechizo que ya usaste.',
      healPM: 2,
    },
    {
      id: 'mago_oleada',
      name: 'Oleada de Hechizos',
      icon: '⚡',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'Lanza 2 hechizos diferentes en un mismo turno.',
      effect: 'Puedes lanzar 2 hechizos en este turno (el segundo no provoca Vientos del Caos salvo pifia doble 1).',
    },
  ],

  fq_bardo: [
    {
      id: 'bardo_magia',
      name: 'Maestro de Magia Bárdica',
      icon: '🎵',
      minLevel: 1,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'Lanzas Hechizos de Bardo y +1 DC de Defensa si no llevas armadura metálica.',
      effect: 'Acceso completo a Hechizos de Bardo. Mientras no equipes armadura metálica ni escudo, sumas +1 DC a tu Defensa.',
    },
    {
      id: 'bardo_inspiracion',
      name: 'Inspiración Bárdica',
      icon: '✨',
      minLevel: 2,
      kind: 'Activa',
      usesPerMission: 2,
      summary: 'Un aliado en tu línea de visión puede repetir una tirada fallada o sumar +1 DC.',
      effect: 'Acción libre: otorga a un aliado visible repetir todos los dados fallados de un ataque/defensa o +2 en una prueba D20.',
    },
    {
      id: 'bardo_melodia_curativa',
      name: 'Balada de Alivio',
      icon: '💚',
      minLevel: 4,
      kind: 'Activa',
      usesPerMission: 1,
      summary: 'Todos los aliados en la misma sala recuperan +1 PC y +1 PM.',
      effect: 'Tu canción levanta la moral del grupo: tú y cada aliado en tu sala recuperan +1 PC y +1 PM.',
      healPC: 1,
      healPM: 1,
    },
    {
      id: 'bardo_gran_final',
      name: 'Gran Final Heroico',
      icon: '🎺',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'Todos los héroes en tu sala ganan +1 DC en su próximo ataque.',
      effect: 'Hasta tu siguiente turno, todos los aliados en tu sala atacan con +1 Dado de Combate adicional.',
    },
  ],

  fq_berserker: [
    {
      id: 'bers_enfurecer',
      name: 'Enfurecer',
      icon: '😡',
      minLevel: 1,
      kind: 'Activa',
      usesPerMission: 2,
      summary: 'Sacrifica 1 PC para atacar con +2 DC adicionales este turno.',
      effect: 'Antes de tirar ataque, pierdes 1 PC voluntariamente para añadir +2 Dados de Combate a tu ataque.',
    },
    {
      id: 'bers_contraataque',
      name: 'Contraataque Salvaje',
      icon: '⚔️',
      minLevel: 2,
      kind: 'Reacción',
      usesPerMission: 2,
      summary: 'Si recibes daño cuerpo a cuerpo, devuelves un golpe inmediato de 2 DC.',
      effect: 'Tras sufrir 1 o más PC de daño adyacente, golpeas gratis al atacante con 2 DC.',
    },
    {
      id: 'bers_frenesi',
      name: 'Frenesí de Sangre',
      icon: '🩸',
      minLevel: 4,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'Mientras tengas la mitad o menos de tus PC, ganas +1 DC en todos tus ataques.',
      effect: 'Cuando tus PC actuales sean iguales o menores a la mitad de tu máximo, atacas siempre con +1 DC.',
    },
    {
      id: 'bers_inmortal',
      name: 'Ira Imparable',
      icon: '💀',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'Si llegas a 0 PC, te mantienes en pie con 1 PC y realizas un ataque gratis.',
      effect: 'Evitas caer inconsciente al llegar a 0 PC: quedas con 1 PC y ejecutas de inmediato un ataque gratuito con +2 DC.',
    },
  ],

  fq_brujo: [
    {
      id: 'brujo_magia',
      name: 'Maestro de la Brujería',
      icon: '🕯️',
      minLevel: 1,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'Acceso a Hechizos de Brujería y Oscuridad sin penalización de tela/cuero.',
      effect: 'Lanzas hechizos de Brujería y Oscuridad con maestría arcana.',
    },
    {
      id: 'brujo_pacto_oscuro',
      name: 'Pacto de Vitalidad',
      icon: '🩸',
      minLevel: 2,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'Cada vez que abates un enemigo con magia o daga, recuperas +1 PC o +1 PM.',
      effect: 'Al dar el golpe de gracia a cualquier enemigo, absorbes su esencia y recuperas +1 PC o +1 PM a elegir.',
    },
    {
      id: 'brujo_maldicion',
      name: 'Maldición Debilitante',
      icon: '👁️',
      minLevel: 4,
      kind: 'Activa',
      usesPerMission: 2,
      summary: 'Un enemigo visible defiende con -1 DC hasta que muera.',
      effect: 'Acción libre: maldices a un monstruo en tu línea de visión; pierde 1 dado de defensa contra todos los ataques.',
    },
    {
      id: 'brujo_descarga',
      name: 'Explosión Abisal',
      icon: '☄️',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'Ataque mágico de 4 DC a un enemigo visible (ignora 1 escudo).',
      effect: 'Desatas un rayo de energía pactada de 4 DC en línea de visión; el objetivo defiende con 1 dado menos.',
    },
  ],

  fq_caballero: [
    {
      id: 'cab_bloqueo',
      name: 'Bloqueo de Escudo',
      icon: '🛡️',
      minLevel: 1,
      kind: 'Reacción',
      usesPerMission: 2,
      summary: 'Reduce en 1 el daño recibido (tuyo o de un aliado adyacente).',
      effect: 'Cuando tú o un aliado adyacente sufráis daño, interpones tu escudo y reduces el daño en 1 PC.',
    },
    {
      id: 'cab_desafio',
      name: 'Desafío de Caballero',
      icon: '📯',
      minLevel: 2,
      kind: 'Activa',
      usesPerMission: 2,
      summary: 'Obligas a un enemigo visible a atacarte a ti y ganas +1 DC contra él.',
      effect: 'Retas a un monstruo: en su turno debe ir a por ti y tus ataques contra él suman +1 DC.',
    },
    {
      id: 'cab_vigor',
      name: 'Vigor del Escudero',
      icon: '⚔️',
      minLevel: 4,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'La armadura de placas no reduce tu movimiento y ganas +1 PC máximo.',
      effect: 'Te mueves con total soltura en armadura pesada (sin penalización de dados de movimiento).',
    },
    {
      id: 'cab_valia',
      name: 'Valía Inquebrantable',
      icon: '👑',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'Recupera +2 PC y otorga +1 DC de Defensa a todos los aliados adyacentes 1 ronda.',
      effect: 'Recuperas +2 PC al instante y creas un aura protectora (+1 DC de Defensa a aliados adyacentes hasta tu próximo turno).',
      healPC: 2,
    },
  ],

  fq_cazador: [
    {
      id: 'caz_marca',
      name: 'Marca del Cazador',
      icon: '🎯',
      minLevel: 1,
      kind: 'Activa',
      usesPerMission: 2,
      summary: 'Marca a 1 enemigo: ganas +1 DC en todos tus ataques contra él hasta que muera.',
      effect: 'Acción libre: eliges un monstruo visible; todos tus disparos y golpes contra él añaden +1 Dado de Combate.',
    },
    {
      id: 'caz_sentidos',
      name: 'Sentidos Aguzados',
      icon: '🦅',
      minLevel: 2,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'Ventaja (+2) en D20 de Percepción/Rastreo y puedes disparar en diagonal.',
      effect: 'Detectas emboscadas con facilidad (+2 en pruebas D20 de Percepción/Buscar) y no necesitas munición común.',
    },
    {
      id: 'caz_disparo_arriesgado',
      name: 'Disparo Preciso',
      icon: '🏹',
      minLevel: 4,
      kind: 'Activa',
      usesPerMission: 2,
      summary: 'Tu disparo ignora cobertura y el objetivo defiende con -1 DC.',
      effect: 'Al atacar a distancia, atraviesas huecos imposibles: ignoras cobertura y el blanco tira 1 dado menos de defensa.',
    },
    {
      id: 'caz_lluvia',
      name: 'Lluvia de Flechas',
      icon: '🌧️',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'Dispara a hasta 3 enemigos visibles en la misma sala con 2 DC cada uno.',
      effect: 'En una ráfaga veloz realizas un disparo de 2 DC contra hasta 3 monstruos distintos en tu línea de visión.',
    },
  ],

  fq_cazador_brujas: [
    {
      id: 'cb_sagrado',
      name: 'Equipo Sagrado',
      icon: '✝️',
      minLevel: 1,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: '+1 DC al atacar No-Muertos, Demonios, Vampiros y Hechiceros del Caos.',
      effect: 'Tus armas y disparos están bendecidos: siempre tiras +1 DC adicional contra criaturas oscuras o mágicas.',
    },
    {
      id: 'cb_pistolero',
      name: 'Pistolero Implacable',
      icon: '🔫',
      minLevel: 2,
      kind: 'Activa',
      usesPerMission: 2,
      summary: 'Realiza un disparo rápido gratuito de 2 DC antes o después de moverte.',
      effect: 'Desenfundas tu pistola secundaria para lanzar un disparo adicional de 2 DC en línea de visión.',
    },
    {
      id: 'cb_fanatismo',
      name: 'Fanatismo Purificador',
      icon: '🔥',
      minLevel: 4,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'Inmune al Miedo y +1 DC de Defensa contra hechizos enemigos.',
      effect: 'Tu fe inquebrantable te hace inmune a estados de Miedo/Terror y te da +1 DC al defenderte de magia.',
    },
    {
      id: 'cb_sentencia',
      name: 'Sentencia del Inquisidor',
      icon: '⚖️',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'Inflige +2 DC indefendibles contra un objetivo enemigo visible.',
      effect: 'Ejecutas un disparo/estocada purificadora: el daño causado por 2 DC adicionales no puede ser bloqueado.',
    },
  ],

  fq_druida: [
    {
      id: 'dru_magia',
      name: 'Maestro de Magia Druídica',
      icon: '🌿',
      minLevel: 1,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'Dominas los Hechizos Druídicos y puedes calmar bestias.',
      effect: 'Acceso a Hechizos Druídicos. +2 en pruebas D20 de Naturaleza y con animales.',
    },
    {
      id: 'dru_forma_salvaje',
      name: 'Forma Salvaje',
      icon: '🐺',
      minLevel: 2,
      kind: 'Activa',
      usesPerMission: 2,
      summary: 'Transfórmate en bestia 2 turnos: +2 movimiento y +1 DC en ataque.',
      effect: 'Durante 2 turnos adoptas forma de lobo/oso: atacas con +1 DC y sumas +2 a tu movimiento.',
    },
    {
      id: 'dru_bayas',
      name: 'Bayas de la Arboleda',
      icon: '🫐',
      minLevel: 4,
      kind: 'Activa',
      usesPerMission: 1,
      summary: 'Cura +2 PC a ti o a un aliado adyacente y quita Veneno.',
      effect: 'Entregas bayas mágicas que restauran +2 PC y eliminan cualquier estado de Veneno o Enfermedad.',
      healPC: 2,
    },
    {
      id: 'dru_furia_bosque',
      name: 'Raíces Atrapadoras',
      icon: '🌳',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'Inmoviliza a todos los enemigos de tu sala durante 1 turno y les hace 1 PC.',
      effect: 'Raíces brotan del suelo: todos los enemigos en tu sala pierden su movimiento el próximo turno y sufren 1 PC.',
    },
  ],

  fq_bloodbowl: [
    {
      id: 'bb_balon',
      name: 'Balón de Blood Bowl',
      icon: '🏈',
      minLevel: 1,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'No usas armas ni escudo, pero golpeas con 3 DC y puedes lanzar el balón a distancia.',
      effect: 'Combates a placajes y balonazos (3 DC cuerpo a cuerpo o pase de 2 DC a distancia en línea de visión).',
    },
    {
      id: 'bb_placaje',
      name: 'Placaje Demoledor',
      icon: '💥',
      minLevel: 2,
      kind: 'Activa',
      usesPerMission: 2,
      summary: 'Si mueves al menos 3 casillas antes de atacar, +1 DC y derribas al objetivo.',
      effect: 'Tu carga brutal añade +1 DC al ataque y aturde/derriba al objetivo (-1 defensa hasta su turno).',
    },
    {
      id: 'bb_juego_sucio',
      name: 'Juego Sucio',
      icon: '🥾',
      minLevel: 4,
      kind: 'Activa',
      usesPerMission: 2,
      summary: 'Pisotón extra de 1 PC indefendible a un enemigo adyacente ya herido.',
      effect: 'Acción libre contra un enemigo herido adyacente: le infliges 1 PC directo que no puede defender.',
    },
    {
      id: 'bb_touchdown',
      name: '¡Touchdown Épico!',
      icon: '🏆',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'Recorre hasta 10 casillas atravesando enemigos y derribando a cada uno que cruces.',
      effect: 'Carrera imparable de 10 casillas: cada enemigo que atravieses sufre 2 DC de ataque inmediato.',
    },
  ],

  fq_explorador: [
    {
      id: 'exp_trampas',
      name: 'Experto en Trampas',
      icon: '🧭',
      minLevel: 1,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'Detectas y desarmas trampas con +3 en D20 y saltas fosos automáticamente.',
      effect: 'Eres maestro de la exploración: saltas fosos sin tirar y obtienes +3 en pruebas D20 de Trampas y Puertas Secretas.',
    },
    {
      id: 'exp_buscador',
      name: 'Ojo para el Botín',
      icon: '💰',
      minLevel: 2,
      kind: 'Activa',
      usesPerMission: 2,
      summary: 'Al buscar tesoro o examinar un mueble, tira 2 veces y quédate el mejor resultado.',
      effect: 'Te permite evitar una trampa de tesoro o repetir una búsqueda de mueble/tesoro para mejorar la recompensa.',
    },
    {
      id: 'exp_peligro',
      name: 'Sentido del Peligro',
      icon: '⚠️',
      minLevel: 4,
      kind: 'Reacción',
      usesPerMission: 2,
      summary: 'Evita por completo el daño de una trampa o emboscada.',
      effect: 'Si activas una trampa o un monstruo errante te ataca por sorpresa, esquivas el golpe sin sufrir daño.',
    },
    {
      id: 'exp_mapa_maestro',
      name: 'Ruta Secreta',
      icon: '🗺️',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'Tú y un aliado adyacente podéis moveros gratis hasta 6 casillas sin activar trampas.',
      effect: 'Guías una maniobra evasiva perfecta: tú y 1 aliado adyacente os recolocáis 6 casillas ignorando trampas.',
    },
  ],

  fq_guerrero_tumba: [
    {
      id: 'gt_nomuerto',
      name: 'Cuerpo No-Muerto',
      icon: '☠️',
      minLevel: 1,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'Inmune a Veneno, Miedo y Sueño; la guardia de la ciudad desconfía de ti.',
      effect: 'Eres No-Muerto a efectos de reglas (inmune a venenos y estados mentales). Las pócimas curativas normales no te curan, pero sí la Nigromancia y Reconstruir Huesos.',
    },
    {
      id: 'gt_miedo',
      name: 'Presencia Aterradora',
      icon: '😱',
      minLevel: 2,
      kind: 'Activa',
      usesPerMission: 2,
      summary: 'Un enemigo vivo adyacente ataca con -1 DC durante 2 turnos.',
      effect: 'Tu mirada sepulcral paraliza el valor de un enemigo vivo adyacente (-1 DC en sus ataques 2 turnos).',
    },
    {
      id: 'gt_reconstruir',
      name: 'Imperecedero (Reconstruir)',
      icon: '🦴',
      minLevel: 4,
      kind: 'Activa',
      usesPerMission: 1,
      summary: 'Reensambla tus huesos antiguos para recuperar +3 PC al instante.',
      effect: 'Acción libre en tu turno: canalizas la magia de Nehekhara y recuperas +3 PC.',
      healPC: 3,
    },
    {
      id: 'gt_maldicion_rey',
      name: 'Maldición del Rey Funerario',
      icon: '👑',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'Al atacar, tu golpe inflige +2 DC adicionales y drena +2 PC para ti.',
      effect: 'Un tajo ancestral imparable: suma +2 DC a tu ataque y te curas +2 PC si causas al menos 1 daño.',
    },
  ],

  fq_guerrero_caos: [
    {
      id: 'gc_marca',
      name: 'Marca del Caos',
      icon: '⛧',
      minLevel: 1,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: '+1 DC al atacar o defender una vez por turno gracias al favor oscuro.',
      effect: 'Tu pacto con los Dioses Oscuros te permite elegir +1 DC en ataque o +1 DC en defensa en un combate clave cada ronda.',
    },
    {
      id: 'gc_agente',
      name: 'Agente del Caos',
      icon: '🔥',
      minLevel: 2,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'Armadura pesada sin penalización de movimiento; la guardia de la ciudad te vigila.',
      effect: 'Llevas placas del caos sin perder velocidad. Puedes usar artefactos del caos sin sufrir corrupción.',
    },
    {
      id: 'gc_golpe_terror',
      name: 'Tajo del Terror',
      icon: '⚔️',
      minLevel: 4,
      kind: 'Activa',
      usesPerMission: 2,
      summary: 'Inflige 1 PC directo indefendible además de tu ataque normal.',
      effect: 'Al golpear cuerpo a cuerpo, tu filo oscuro atraviesa la armadura añadiendo 1 daño indefendible.',
    },
    {
      id: 'gc_campeon',
      name: 'Campeón Elegido',
      icon: '👹',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'Realiza 2 ataques completos este turno con +1 DC cada uno.',
      effect: 'Desatas la furia del Caos: ejecutas dos ataques completos este turno con +1 DC adicional en ambos.',
    },
  ],

  fq_hechicero_caos: [
    {
      id: 'hc_conjurar',
      name: 'Conjurar el Caos',
      icon: '🌀',
      minLevel: 1,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'Acceso a Hechizos del Caos (D20) y puedes llevar armadura ligera/media sin bloquear tu poder.',
      effect: 'Lanzas Hechizos del Caos. Los dobles en Vientos de Magia despiertan los Vientos del Caos.',
    },
    {
      id: 'hc_disformidad',
      name: 'Maestro de la Disformidad',
      icon: '👁️',
      minLevel: 2,
      kind: 'Activa',
      usesPerMission: 2,
      summary: 'Repite una tirada fallada de Vientos de Magia o evita un efecto negativo del Caos.',
      effect: 'Controlas el flujo disforme: repite tus 2D6 de Vientos de Magia o ignora 1 efecto adverso de Vientos del Caos.',
    },
    {
      id: 'hc_sifon',
      name: 'Sifón Disforme',
      icon: '🟣',
      minLevel: 4,
      kind: 'Activa',
      usesPerMission: 1,
      summary: 'Sacrifica 1 PC para recuperar +2 PM y recargar 1 hechizo del Caos.',
      effect: 'Conviertes vitalidad en poder arcano: pierdes 1 PC y recuperas +2 PM (además de 1 uso de hechizo gastado).',
      healPM: 2,
    },
    {
      id: 'hc_tormenta',
      name: 'Tormenta del Caos',
      icon: '⚡',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'Golpea a todos los enemigos de tu sala con 2 DC mágicos.',
      effect: 'Desatas una onda púrpura en toda la sala: cada enemigo en la sala recibe un ataque mágico de 2 DC.',
    },
  ],

  fq_herrero_runico: [
    {
      id: 'hr_maestro',
      name: 'Maestro Rúnico',
      icon: 'ᛟ',
      minLevel: 1,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'Lanzas Runas Enanas que NUNCA sufren Vientos del Caos ni penalización por metal.',
      effect: 'Tu magia es estable y forjada en piedra: las Runas no disparan Vientos del Caos y puedes llevar armadura pesada.',
    },
    {
      id: 'hr_ingenio',
      name: 'Ingenio de la Fragua',
      icon: '⚒️',
      minLevel: 2,
      kind: 'Activa',
      usesPerMission: 2,
      summary: 'Graba una runa temporal en un aliado adyacente: +1 DC en su próximo ataque o defensa.',
      effect: 'Potencias el arma o escudo de un aliado adyacente (+1 DC en su siguiente tirada de combate).',
    },
    {
      id: 'hr_antimagia',
      name: 'Runa Rompehechizos',
      icon: '🛡️',
      minLevel: 4,
      kind: 'Reacción',
      usesPerMission: 1,
      summary: 'Anula por completo un hechizo enemigo lanzado contra ti o tu sala.',
      effect: 'Cuando un hechicero enemigo o Zargon lance un hechizo, tu runa absorbe y cancela su efecto por completo.',
    },
    {
      id: 'hr_yunque',
      name: 'Golpe del Yunque Eterno',
      icon: '🔨',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'Ataque rúnico de +2 DC que aturde al objetivo (salvo Jefes) y da +1 Def a aliados.',
      effect: 'Un martillazo rúnico devastador: +2 DC al ataque, aturde 1 turno al enemigo y otorga +1 DC de defensa a aliados en la sala.',
    },
  ],

  fq_ladron: [
    {
      id: 'lad_sigilo',
      name: 'Sigilo y Puñalada',
      icon: '🗡️',
      minLevel: 1,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: '+1 DC al atacar enemigos que ya estén trabados con otro aliado (+2 en D20 Sigilo).',
      effect: 'Si atacas a un enemigo adyacente a otro héroe (flanqueo), lanzas +1 DC adicional.',
    },
    {
      id: 'lad_robar',
      name: 'Manos Rápidas (Robar)',
      icon: '💰',
      minLevel: 2,
      kind: 'Activa',
      usesPerMission: 2,
      summary: 'Roba oro extra (2D6×5 MO) o un consumible a un enemigo/cofre sin gastar turno.',
      effect: 'Al saquear un enemigo o mueble, obtienes botín adicional y +2 en D20 de Cerraduras/Robar.',
    },
    {
      id: 'lad_evasion',
      name: 'Evasión Sombría',
      icon: '🌫️',
      minLevel: 4,
      kind: 'Reacción',
      usesPerMission: 2,
      summary: 'Reduce a la mitad (mín. 0) el daño de un ataque o trampa y retrocede 2 casillas.',
      effect: 'Esquivas en el último segundo: evitas 1 daño recibido y puedes reposicionarte 2 casillas.',
    },
    {
      id: 'lad_golpe_letal',
      name: 'Golpe Letal',
      icon: '💀',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'Ataque sorpresa con +2 DC donde los Escudos Negros del enemigo no defienden.',
      effect: 'Tu ataque de este turno suma +2 DC y el enemigo lanza 2 dados menos de defensa.',
    },
  ],

  fq_matador: [
    {
      id: 'mat_doble',
      name: 'Doble Empuñadura',
      icon: '🪓',
      minLevel: 1,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'No llevas armadura ni escudo, pero puedes empuñar 2 armas de 1 mano (+1 DC).',
      effect: 'Tu juramento prohíbe armaduras, pero al llevar dos hachas/armas ligeras ganas +1 DC en ataque.',
    },
    {
      id: 'mat_furia',
      name: 'Furia del Matador',
      icon: '🔥',
      minLevel: 2,
      kind: 'Activa',
      usesPerMission: 2,
      summary: '+2 DC al atacar monstruos Grandes, Abominaciones, Ogros o Jefes.',
      effect: 'Buscas la muerte gloriosa: contra monstruos de 3+ PC o Jefes, tu ataque suma +2 DC adicionales.',
    },
    {
      id: 'mat_dolor',
      name: 'Ignorar el Dolor',
      icon: '💢',
      minLevel: 4,
      kind: 'Reacción',
      usesPerMission: 2,
      summary: 'Ignora hasta 2 PC de daño recibidos en un mismo golpe.',
      effect: 'Tu terquedad enana absorbe el golpe: reduces en 2 el daño sufrido por un ataque.',
    },
    {
      id: 'mat_juramento',
      name: 'Juramento de Muerte',
      icon: '☠️',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'Realiza 2 ataques completos este turno; cada Calavera extra ignora defensa.',
      effect: 'Desatas un vendaval de hachas: 2 ataques completos seguidos con +1 DC cada uno.',
    },
  ],

  fq_nigromante: [
    {
      id: 'nig_maestro',
      name: 'Maestro de la Nigromancia',
      icon: '💀',
      minLevel: 1,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'Acceso a Nigromancia (Nv.1 y Nv.2 al subir) y +1 en Vientos de Magia con hechizos oscuros.',
      effect: 'Dominas la magia de la muerte y puedes alzar y comandar sirvientes no-muertos.',
    },
    {
      id: 'nig_cosecha',
      name: 'Cosecha de Almas',
      icon: '👻',
      minLevel: 2,
      kind: 'Activa',
      usesPerMission: 2,
      summary: 'Cuando muere un enemigo en tu sala, recupera +1 PM o +1 PC.',
      effect: 'Absorbes el alma recién caída en tu sala para restaurar +1 PM (o +1 PC si PM está lleno).',
      healPM: 1,
    },
    {
      id: 'nig_alzar',
      name: 'Alzar Esqueleto',
      icon: '🦴',
      minLevel: 4,
      kind: 'Activa',
      usesPerMission: 1,
      summary: 'Invoca 1 Esqueleto aliado (2 At / 2 Def / 1 PC) que lucha a tus órdenes.',
      effect: 'Levantas un Esqueleto aliado adyacente a ti que actúa justo después de tu turno.',
    },
    {
      id: 'nig_ejercito',
      name: 'Legión de la Tumba',
      icon: '⚰️',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'Drena 2 PC a un enemigo visible y cura +2 PC a ti o a un aliado.',
      effect: 'Arrancas la fuerza vital de un monstruo visible (2 DC indefendibles) y transfieres +2 PC de curación.',
      healPC: 2,
    },
  ],

  fq_ogro: [
    {
      id: 'ogro_grande',
      name: 'Tamaño Grande y Brutalidad',
      icon: '🦣',
      minLevel: 1,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'Inmune al aturdimiento, empuñas armas a 2 manos con facilidad y +1 DC cuerpo a cuerpo.',
      effect: 'Tu masa colosal te hace inmune a ser aturdido o empujado. Tus golpes cuerpo a cuerpo son devastadores.',
    },
    {
      id: 'ogro_arrollar',
      name: 'Carga Arrolladora',
      icon: '💥',
      minLevel: 2,
      kind: 'Activa',
      usesPerMission: 2,
      summary: 'Mueve en línea recta y empuja a los enemigos de tu paso causando 1 PC.',
      effect: 'Atraviesas hasta 2 enemigos pequeños/medianos en tu camino empujándolos a un lado con 1 PC de daño.',
    },
    {
      id: 'ogro_piel',
      name: 'Piel de Piedra Ogra',
      icon: '🛡️',
      minLevel: 4,
      kind: 'Reacción',
      usesPerMission: 2,
      summary: 'Reduce en 2 el daño de cualquier golpe físico que recibas.',
      effect: 'Tu gruesa panza y cuero absorben el impacto: -2 PC de daño recibido en ese ataque.',
    },
    {
      id: 'ogro_terremoto',
      name: 'Pisotón Sísmico',
      icon: '🌋',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'Golpea el suelo: todos los enemigos en tu sala sufren 2 DC y pierden su movimiento.',
      effect: 'Un golpe colosal sacude la sala: todos los monstruos en la sala reciben un ataque de 2 DC y quedan aturdidos 1 turno.',
    },
  ],

  fq_orco: [
    {
      id: 'orco_waaagh',
      name: '¡WAAAGH!',
      icon: '💚',
      minLevel: 1,
      kind: 'Activa',
      usesPerMission: 2,
      summary: 'Grito de guerra: +1 DC en ataque este turno y +2 casillas de movimiento.',
      effect: 'Cargas gritando hacia el combate: ganas +2 de movimiento y +1 DC en tu ataque de este turno.',
    },
    {
      id: 'orco_odio',
      name: 'Odio Ancestral',
      icon: '😡',
      minLevel: 2,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'Puedes repetir 1 dado fallado cada vez que ataques cuerpo a cuerpo.',
      effect: 'Tu ferocidad verde te permite relanzar 1 dado sin Calavera en cada ataque cuerpo a cuerpo.',
    },
    {
      id: 'orco_duro',
      name: 'Duro de Pelar',
      icon: '💪',
      minLevel: 4,
      kind: 'Activa',
      usesPerMission: 1,
      summary: 'Recupera +2 PC ignorando las heridas.',
      effect: 'Acción libre: aprietas los colmillos y recuperas +2 PC.',
      healPC: 2,
    },
    {
      id: 'orco_kaudillo',
      name: 'Furia de Kaudillo',
      icon: '🪓',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'Ejecuta 2 ataques completos seguidos en este turno.',
      effect: 'Aplastas todo lo que tienes delante realizando 2 acciones de ataque en el mismo turno.',
    },
  ],

  fq_picaro: [
    {
      id: 'pic_ambidiestro',
      name: 'Ambidiestro',
      icon: '⚔️',
      minLevel: 1,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'Con armas ligeras/dagas puedes realizar 2 ataques rápidos (o +1 DC al flanquear).',
      effect: 'Tu destreza con dos hojas te permite encadenar estocadas veloces y atacar en diagonal con dagas.',
    },
    {
      id: 'pic_movilidad',
      name: 'Movilidad de Combate',
      icon: '💨',
      minLevel: 2,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'Puedes mover, atacar y seguir moviéndote (y cruzas casillas de enemigos).',
      effect: 'Divide tu movimiento antes y después de atacar sin quedar trabado.',
    },
    {
      id: 'pic_oportunidad',
      name: 'Estocada Oportunista',
      icon: '🎯',
      minLevel: 4,
      kind: 'Reacción',
      usesPerMission: 2,
      summary: 'Cuando un enemigo falla un ataque contra ti, respondes con un ataque gratis de 2 DC.',
      effect: 'Aprovechas cualquier hueco en la guardia enemiga para contraatacar gratis con 2 DC.',
    },
    {
      id: 'pic_danza_sombras',
      name: 'Danza de las Sombras',
      icon: '🌑',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'Te vuelves intocable 1 turno y realizas un golpe crítico con +2 DC.',
      effect: 'Atacas con +2 DC (el enemigo defiende con -1 DC) y hasta tu próximo turno los ataques contra ti fallan con Escudo Negro.',
    },
  ],

  fq_sacerdote: [
    {
      id: 'sac_luz',
      name: 'Adepto de la Luz',
      icon: '☀️',
      minLevel: 1,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'Lanzas Plegarias de Sigmar (Nv.1 y Nv.2 al subir) sin penalización por armadura.',
      effect: 'Tus plegarias divinas no sufren penalización por armadura metálica ni Vientos del Caos.',
    },
    {
      id: 'sac_luz_sanadora',
      name: 'Luz Sanadora',
      icon: '✨',
      minLevel: 2,
      kind: 'Activa',
      usesPerMission: 2,
      summary: 'Cura +2 PC a ti o a un aliado adyacente sin gastar PM.',
      effect: 'Acción libre o principal: invocas a Sigmar para restaurar +2 PC a un aliado adyacente (o a ti mismo).',
      healPC: 2,
    },
    {
      id: 'sac_castigo',
      name: 'Castigo Divino',
      icon: '⚡',
      minLevel: 4,
      kind: 'Activa',
      usesPerMission: 2,
      summary: '+2 DC de daño sagrado en tu próximo ataque (ignora 1 escudo vs No-Muertos/Caos).',
      effect: 'Imbuyes tu martillo en luz divina: +2 DC al ataque; contra No-Muertos o Caos ignora 1 escudo.',
    },
    {
      id: 'sac_milagro',
      name: 'Milagro de Sigmar',
      icon: '🕊️',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'Cura +3 PC a todos los aliados en tu sala (incluso levanta a un héroe inconsciente).',
      effect: 'Un haz de luz llena la sala: todos los aliados recuperan +3 PC y cualquier héroe inconsciente despierta de inmediato.',
      healPC: 3,
    },
  ],

  fq_vampiro: [
    {
      id: 'vamp_sed',
      name: 'Maldición de la Sed Eterna',
      icon: '🩸',
      minLevel: 1,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'Eres No-Muerto (no te curan pócimas comunes); en Ciudad cazas sangre en la Posada.',
      effect: 'Solo te curas con Nigromancia, matando enemigos vivos o cazando sangre humana/bestias en Ciudad. Inmune a veneno y miedo.',
    },
    {
      id: 'vamp_sangre_poder',
      name: 'La Sangre es Poder',
      icon: '🦇',
      minLevel: 2,
      kind: 'Activa',
      usesPerMission: 3,
      summary: 'Al matar un enemigo vivo curas +1 PC (hasta +2 sobre máx.); puedes sacrificar hasta 2 PC para +2 DC.',
      effect: 'Sacrifica 1 o 2 PC antes de atacar para ganar +1 o +2 DC adicionales en esa tirada. Al dar el golpe de gracia a un ser vivo recuperas +1 PC.',
    },
    {
      id: 'vamp_nigromancia',
      name: 'Afín a la Nigromancia',
      icon: '💀',
      minLevel: 4,
      kind: 'Pasiva',
      usesPerMission: null,
      summary: 'Puedes sacrificar PC máximos al inicio del reto para elegir hechizos de Nigromancia sin penalización por metal.',
      effect: 'Antes de cada reto, selecciona hechizos de Nigromancia Nv.1 a cambio de PC máximos (mín. 4 PC). Nunca sufres penalización por armadura metálica al lanzarlos.',
    },
    {
      id: 'vamp_frenesi',
      name: 'Frenesí Vampírico',
      icon: '👹',
      minLevel: 6,
      kind: 'Definitiva',
      usesPerMission: 1,
      summary: 'Si llegas a 0 PC quedas en 1 PC: impactas con Calaveras y Escudos Negros (+1 DC) y robas vida.',
      effect: 'Una vez por reto al perder tu último PC, quedas en 1 PC y entras en Frenesí: +1 DC, impactas con Calaveras y Escudos Negros, y curas +1 PC por cada daño causado.',
    },
  ],
};

// Mapeo de respaldo para héroes creados con classId clásico sin fqHeroId
const CLASS_TO_FQ_FALLBACK = {
  barbaro: 'fq_barbaro',
  enano: 'fq_enano',
  elfo: 'fq_elfo',
  mago: 'fq_mago',
  bardo: 'fq_bardo',
  berserker: 'fq_berserker',
  brujo: 'fq_brujo',
  caballero: 'fq_caballero',
  guerrero: 'fq_caballero',
  paladin: 'fq_sacerdote',
  clerigo: 'fq_sacerdote',
  cazador: 'fq_cazador',
  explorador: 'fq_explorador',
  druida: 'fq_druida',
  picaro: 'fq_picaro',
  ladron: 'fq_ladron',
  nigromante: 'fq_nigromante',
  vampiro: 'fq_vampiro',
};

/**
 * Devuelve las 4 habilidades progresivas (Nv.1 / Nv.2 / Nv.4 / Nv.6) para cualquier héroe.
 */
export function getHeroProgressionAbilities(hero) {
  if (!hero) return [];
  const heroLevel = getHeroEffectiveLevel(hero);
  const key =
    (hero.fqHeroId && HERO_PROGRESSION_V9[hero.fqHeroId] ? hero.fqHeroId : null) ||
    CLASS_TO_FQ_FALLBACK[(hero.classId || '').toLowerCase()] ||
    'fq_barbaro';
  const list = HERO_PROGRESSION_V9[key] || HERO_PROGRESSION_V9.fq_barbaro;
  return list.map((ab) => ({
    ...ab,
    unlocked: heroLevel >= ab.minLevel,
    heroLevel,
  }));
}

/**
 * Calcula el nivel requerido para lanzar un hechizo de escuela o del Caos.
 */
export function getSpellRequiredLevel(spell, idxInSchool = 0, school = null) {
  if (spell && typeof spell.minLevel === 'number' && spell.minLevel >= 1) {
    return spell.minLevel;
  }
  // Hechizos del Caos (D20)
  if (spell && typeof spell.roll === 'number') {
    if (spell.roll <= 4) return 1;
    if (spell.roll <= 8) return 2;
    if (spell.roll <= 11) return 4;
    return 5;
  }
  const schoolId = (school?.id || '').toLowerCase();
  const schoolName = (school?.name || '').toLowerCase();
  // Escuelas de Nivel 2 (Nigromancia 2, Plegarias 2)
  if (schoolId.includes('2') || schoolName.includes('nivel 2')) {
    if (idxInSchool === 0) return 4;
    if (idxInSchool === 1) return 5;
    return 6;
  }
  // Escuelas largas (Élficos 7, Runas 9)
  const totalInSchool = school?.spells?.length || 3;
  if (totalInSchool >= 6) {
    if (idxInSchool <= 1) return 1;
    if (idxInSchool <= 3) return 2;
    if (idxInSchool <= 5) return 4;
    return 5;
  }
  if (totalInSchool === 4) {
    if (idxInSchool <= 1) return 1;
    if (idxInSchool === 2) return 2;
    return 3;
  }
  // Escuelas clásicas de 3 hechizos
  if (idxInSchool === 0) return 1;
  if (idxInSchool === 1) return 2;
  return 4;
}

/**
 * Calcula qué desbloquea el héroe en su próximo nivel (para motivar la progresión XP).
 */
export function getNextLevelUnlockPreview(hero) {
  if (!hero) return null;
  const currentLevel = getHeroEffectiveLevel(hero);
  const nextLevel = currentLevel + 1;
  const nextRow = (LEVEL_TABLE || []).find((r) => r.level === nextLevel);
  if (!nextRow) {
    return {
      isMax: true,
      currentLevel,
      text: '¡Nivel Máximo alcanzado! Eres una Leyenda del Abismo.',
    };
  }
  const xpCurrent = Number(hero.xp || 0);
  const xpNeeded = Math.max(0, (nextRow.xp || 0) - xpCurrent);
  const abilities = getHeroProgressionAbilities(hero);
  const nextAbility = abilities.find((a) => a.minLevel === nextLevel) || null;

  const tierHints = {
    2: 'Armas 3 DC, Cuero Reforzado, Pociones Tácticas y Hechizos Nv. 2',
    3: 'Armas Marciales Avanzadas, Cota de Malla, Anillos/Amuletos Raros y Pociones Heroicas',
    4: 'Armas Pesadas 4 DC, Armadura de Placas, Pociones Mayores y Hechizos Maestros (Nv. 4)',
    5: 'Aleaciones Rúnicas, Equipo Épico y Hechizos Supremos (Nv. 5)',
    6: 'Artefactos Legendarios, Mithril y Habilidad Definitiva de Clase',
    7: 'Maestría de Combate y Artefactos Avanzados',
    8: 'Reliquias Míticas del Abismo',
  };

  return {
    isMax: false,
    currentLevel,
    nextLevel,
    xpNeeded,
    nextAbility,
    tierHint: tierHints[nextLevel] || 'Bonificaciones de Nivel Superior',
  };
}
