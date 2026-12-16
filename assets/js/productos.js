/* =========================================================
   LUPIARTESANÍA · CATÁLOGO
   ---------------------------------------------------------
   Este es el ÚNICO archivo que hay que tocar para:
   - añadir / quitar piezas
   - cambiar precios
   - marcar algo como "disponible" (ya hecho) o "pedido" (bajo pedido)
   Las fotos van en assets/img/p/ (formato .webp o .jpg)
   ========================================================= */

const LUPI = {
  marca: "Lupiartesanía",
  whatsapp: "34661375111",            // sin + ni espacios
  bizum: "661375111",                 // número de Bizum de Lupe, sin espacios
  pagoDirecto: true,                  // piezas "disponible" → se paga por Bizum al momento (false = todo bajo confirmación)
  email: "lcabrera1975@gmail.com",
  instagram: "https://www.instagram.com/lupi_artesania/",
  ciudad: "Cádiz",
  // Telas SIN STOCK (se ven en gris y no se pueden elegir; la clienta es invitada a preguntar por WhatsApp).
  // Escribe aquí el nombre de la tela tal como sale en las opciones. Ejemplo: ["Hojas", "Safari"]
  telasAgotadas: [],
  envioFijo: 5.5,                      // coste fijo de envío (€) para cualquier destino; recogida en Cádiz = 0
};

const CATEGORIAS = [
  { id: "mantones",     pagina: "mantones.html",     nombre: "Mantones",  corto: "Mantones",     img: "chal-camel-mar",      lema: "Para bodas, ferias y noches de primavera",
    historia: ["chal-mar", "chal-cuquillo-negro", "chal-buganvilla-mar", "chal-oro-detalle", "chal-verde-agua"] },
  { id: "alpargatas", pagina: "alpargatas.html", nombre: "Alpargatas",          corto: "Alpargatas", img: "alpargata-turquesa",  lema: "Tejidas a ganchillo sobre suela de yute",
    historia: ["alpargatas-colores", "alpargata-turquesa", "alpargata-roja", "alpargata-blanca-novia", "alpargatas-envio"] },
  { id: "bebe",       pagina: "bebes.html",      nombre: "Bebés y canastillas", corto: "Bebés",      img: "canastilla-koala",    lema: "Canastillas, botitas, nidos y juguetes",
    historia: ["canastilla-safari", "botines-colores", "canastilla-arcoiris", "pelota-montessori-2", "nido-bebe"] },
  { id: "amigurumis", pagina: "amigurumis.html", nombre: "Amigurumis",          corto: "Amigurumis", img: "jirafa-2",            lema: "Muñecos de ganchillo, uno a uno",
    historia: ["jirafa-4", "ratita-bailarina-2", "comunion-3", "virgencitas", "unicornio-2"] },
  { id: "bolsos",     pagina: "bolsos.html",     nombre: "Bolsos y neceseres",  corto: "Bolsos",     img: "bolso-cuadros-azul",   lema: "Telas bonitas, cosidas con mimo",
    historia: ["bolso-cuadros-azul", "bolsa-toalla", "set-volantes-mostaza", "vichy-rojo-juego", "funda-libro-caperucita"] },
  { id: "personajes", pagina: "personajes.html", nombre: "Personajes", corto: "Personajes", img: "hp-trio", lema: "Tus héroes favoritos, tejidos a ganchillo",
    historia: ["hp-trio", "stitch-angel", "miercoles", "hp-sonajeros-1", "hp-trio-2"] },
  { id: "navidad",    pagina: "navidad.html",    nombre: "Navidad y belenes",   corto: "Navidad",    img: "belen-2",             lema: "Belenes, Reyes Magos y adornos tejidos",
    historia: ["belen-5", "reyes-magos", "camello", "angeles", "belen-3"] },
];
/* Historias del taller (círculos tipo Instagram) */
const HISTORIAS_EXTRA = [
  { id: "taller", nombre: "El taller", img: "proceso-hilos", historia: ["proceso-hilos", "proceso-antes", "proceso-tejiendo", "escaparate", "alpargatas-envio"], pagina: "sobre-mi.html" },
  { id: "encargos", nombre: "Encargos", img: "comunion-2", historia: ["comunion-2", "flamenca-azul", "flamenca-rosa", "munecas-gemelas", "canastilla-personalizable"], pagina: "a-medida.html" },
];

/* estado: "disponible" = está hecho, sale en 24-72 h
           "pedido"     = se teje para ti (plazo indicado)
   precio: número en € (precio orientativo "desde")
   opciones: lo que se le pregunta al cliente en el pedido            */
const PRODUCTOS = [
  /* ---------- CHALES ---------- */
  { id: "chal-cuquillo", nombre: "Mantón de hilo de cuquillo", cat: "mantones", precio: 300, estado: "pedido", plazo: "1 mes aprox.",
    imgs: ["chal-cuquillo-negro", "chal-cuquillo-arena", "chal-oro-detalle", "chal-negro-flecos", "chal-negro-hombros", "chal-crudo-terraza", "chal-boho-crudo", "chal-arena-terraza"],
    desc: "El mantón de hilo de cuquillo es una pieza elegante y delicada, ideal para ocasiones especiales, celebraciones o eventos en los que quieras dar un toque distinguido y sofisticado a tu look.",
    detalles: ["Hilo de cuquillo", "Color a elegir", "Ideal para bodas, novias e invitadas"],
    opciones: { color: ["Negro", "Crudo", "Arena", "Camel", "Oro", "Otro (dímelo)"] }, destacado: true },
  { id: "chal-algodon", nombre: "Mantón de hilo de bambú", cat: "mantones", precio: 125, estado: "pedido", plazo: "2-3 semanas",
    imgs: ["chal-camel-mar", "chal-mar", "chal-verde-agua", "chal-multicolor"],
    desc: "El mantón de hilo de bambú es perfecto para el día a día. Ligero, suave y muy versátil, ideal para dar un toque especial a cualquier look, tanto informal como más arreglado. ¡Un complemento para lucir en cualquier ocasión!",
    detalles: ["Hilo de bambú", "Ligero y suave", "Color a elegir entre la gama de la marca"],
    opciones: { color: ["Camel", "Verde agua", "Arena", "Crudo", "Negro", "Otro de la gama (dímelo)"] }, destacado: true },
  { id: "chal-buganvilla", nombre: "Chal buganvilla de hilo de algodón", cat: "mantones", precio: 100, estado: "pedido", plazo: "A consultar",
    imgs: ["chal-buganvilla-mar", "chal-buganvilla"],
    desc: "Un chal de color buganvilla que no pasa desapercibido. Calado en pico y flecos largos.",
    detalles: ["Hilo de algodón", "Color a elegir", "Plazo a consultar con Lupe"], opciones: { color: ["Buganvilla", "Otro (dímelo)"] } },

  /* ---------- ALPARGATAS ---------- */
  { id: "alpargata-cuna", nombre: "Alpargata de cuña de 3 cm", cat: "alpargatas", precio: 43, estado: "pedido", plazo: "2 semanas",
    imgs: ["alpargata-cuna-turquesa", "alpargata-cuna-verde-crudo", "alpargata-cuna-negra", "alpargata-cuna-roja", "alpargata-cuna-negra-detalle", "alpargatas-chocolate-teja", "alpargata-turquesa", "alpargatas-blanca-turquesa", "alpargatas-colores"],
    desc: "Alpargata tejida a ganchillo sobre suela de yute con cuña de 3 cm. Eliges color y talla, y se atan al tobillo con cintas también tejidas.",
    detalles: ["Suela de yute con cuña de 3 cm", "Colores a elegir", "Tallas del 36 al 41"],
    opciones: { talla: ["36","37","38","39","40","41"], color: ["Turquesa","Blanco","Rojo","Negro","Natural","Verde","Rosa","Otro (dímelo)"] }, destacado: true },
  { id: "alpargata-cuna-5", nombre: "Alpargata de cuña de 5 cm", cat: "alpargatas", precio: 46, estado: "pedido", plazo: "2 semanas",
    imgs: ["alpargata-cuna5-4", "alpargata-cuna5-1", "alpargata-cuna5-2", "alpargata-cuna5-3", "alpargata-cuna5-5", "alpargata-cuna5-6", "alpargata-cuna5-7"],
    desc: "Alpargata tejida a ganchillo sobre suela de yute con cuña de 5 cm. Eliges color y talla, y se atan al tobillo con cintas también tejidas.",
    detalles: ["Suela de yute con cuña de 5 cm", "Colores a elegir", "Tallas del 36 al 41"],
    opciones: { talla: ["36","37","38","39","40","41"], color: ["Blanco","Verde agua","Turquesa","Verde oliva","Arena","Otro (dímelo)"] } },
  { id: "alpargata-plana", nombre: "Alpargata de suela plana", cat: "alpargatas", precio: 40, estado: "pedido", plazo: "2 semanas",
    imgs: ["alpargata-plana-azul-1", "alpargata-plana-azul-2", "alpargata-plana-azul-3"],
    desc: "La de toda la vida, pero tejida a mano. Suela plana de yute y cintas para atar al tobillo.",
    detalles: ["Suela plana de yute", "Colores a elegir", "Tallas del 36 al 41"],
    opciones: { talla: ["36","37","38","39","40","41"], color: ["Azul","Rojo","Chocolate","Teja","Natural","Negro","Otro (dímelo)"] } },
  { id: "alpargata-novia", nombre: "Alpargatas para novia", cat: "alpargatas", precio: 46, estado: "pedido", plazo: "2 semanas",
    imgs: ["alpargata-novia", "alpargata-novia-2", "alpargata-novia-3"],
    desc: "Para quitarte los tacones y seguir bailando. En blanco o en el color de tu boda, con detalles a medida.",
    detalles: ["Blanco, crudo o color a elegir", "Pedido para invitados: consúltame"],
    opciones: { cuna: ["3 cm", "5 cm"], talla: ["35","36","37","38","39","40","41"], color: ["Blanco","Crudo","Otro (dímelo)"] } },

  /* ---------- BEBÉS ---------- */
  { id: "canastilla", nombre: "Canastilla de bebé a tu gusto", cat: "bebe", precio: 55, estado: "pedido", plazo: "2-3 semanas",
    imgs: ["canastilla-koala", "canastilla-safari", "canastilla-arcoiris", "canastilla-menta", "canastilla-rosa", "canastilla-azul", "canastilla-dino", "canastilla-erizo"],
    desc: "Cambiador impermeable, portapañales y toallitas, guarda chupete, chupetero rizado y muñeco para la cuna. Con virgen, con muñeco, sin nada… las piezas que quieras y necesites: me adapto a vuestro presupuesto.",
    detalles: ["Telas de algodón y piqué", "Se adapta al presupuesto", "¿Quieres ver las telas antes de elegir? Escribe a Lupe y te enseña las que tiene en ese momento"],
    opciones: {}, irA: "bebes.html#canastilla", destacado: true },  // se pide en el constructor de la página de bebés
  { id: "botitas-bebe", nombre: "Botitas tipo converse de crochet", cat: "bebe", precio: 30, estado: "pedido", plazo: "1 semana aprox.",
    imgs: ["botitas-rojas", "botitas-pistacho", "botitas-rojo-verde", "botines-colores", "botines-rosa", "botines-salvia"],
    desc: "Las botitas más pedidas: con su estrella, sus cordones y su puntera blanca. Un regalo que siempre triunfa.",
    detalles: ["Algodón suave", "0-3, 3-6, 6-9 y 9-12 meses"],
    opciones: { talla: ["0 meses","0-3 meses","3-6 meses","6-9 meses","9-12 meses"], color: ["Rojo","Rosa","Salvia","Pistacho","Verde","Amarillo","Gris","Blanco"] }, destacado: true },
  { id: "nido-bebe", nombre: "Nido para bebé", cat: "bebe", precio: 50, estado: "pedido", plazo: "1 semana aprox.",
    imgs: ["nido-bebe", "nido-bebe-2"],
    desc: "Nido reductor acolchado con cordón ajustable. Recoge al bebé y le da seguridad.",
    detalles: ["Algodón", "Desenfundable", "Consulta con Lupe las telas disponibles", "Plazo aproximado: depende del trabajo que tenga en ese momento"], opciones: {} },
  { id: "pelota-montessori", nombre: "Pelota Montessori de tela", cat: "bebe", precio: 25, estado: "pedido", plazo: "1 semana",
    imgs: ["pelota-montessori-2", "pelota-montessori", "pelota-montessori-3", "pelotas-montessori"],
    desc: "Fácil de agarrar para manitas pequeñas. Estimula el agarre y la coordinación.",
    detalles: ["Gajos de algodón", "Relleno suave", "Consulta con Lupe las telas disponibles"], opciones: {} },
  { id: "pulpito", nombre: "Pulpito de apego", cat: "bebe", precio: 15, estado: "pedido", plazo: "1 semana",
    imgs: ["pulpito-con-anilla", "pulpito-sin-anilla", "mordedor-pulpo", "pulpito"],
    desc: "Un detallito para un bebé: pulpito de ganchillo con tentáculos rizados, con o sin aro de madera natural para morder. En los colores que quieras.",
    detalles: ["Sin anilla: 15 €", "Con anilla de madera natural: 20 €", "Indica en el recuadro de detalles si lo quieres con cascabel dentro o sin cascabel"],
    opciones: { modelo: ["Sin anilla", "Con anilla de madera natural"], color: ["Mostaza","Gris","Otro (dímelo)"] },
    variantes: { opcion: "modelo", precios: { "Sin anilla": 15, "Con anilla de madera natural": 20 } } },
  { id: "osito-sonajero-bebe", nombre: "Osito con sonajero", cat: "bebe", precio: 12, estado: "pedido", plazo: "2 semanas",
    imgs: ["osito-sonajero"],
    desc: "Osito de ganchillo, a juego con su sonajero y su cadena de chupete. Sonajero con anilla mordedor de madera natural.",
    detalles: ["Set completo o por piezas", "Sonajero con anilla mordedor de madera natural", "Chupetero con nombre en piezas de madera natural"],
    opciones: { piezas: ["Set completo","Solo osito","Solo sonajero","Solo chupetero con nombre"] },
    variantes: { opcion: "piezas", precios: { "Set completo": 50, "Solo osito": 28, "Solo sonajero": 15, "Solo chupetero con nombre": 12 } } },

  /* ---------- AMIGURUMIS ---------- */
  { id: "jirafa", nombre: "Jirafa amigurumi", cat: "amigurumis", precio: 40, estado: "pedido", plazo: "A consultar",
    imgs: ["jirafa-2", "jirafa-4", "jirafa", "jirafa-3", "jirafa-5", "jirafa-6"],
    desc: "Nuestra jirafa grande, suave y abrazable. Va con sonajero a juego. Uno de los muñecos favoritos.",
    detalles: ["Aprox. 30 cm", "Algodón"], opciones: {}, destacado: true },
  { id: "unicornio", nombre: "Unicornio", cat: "amigurumis", precio: 35, estado: "pedido", plazo: "2 semanas",
    imgs: ["unicornio-2", "unicornio-3", "unicornio-4", "unicornio-6", "unicornio-7"],
    desc: "Unicornio blanco con cuerno dorado y pezuñas de colores.",
    detalles: ["Aprox. 25 cm"], opciones: {} },
  { id: "ratita-bailarina", nombre: "Ratita bailarina", cat: "amigurumis", precio: 32, estado: "pedido", plazo: "2 semanas",
    imgs: ["ratita-bailarina-fucsia-pie", "ratita-bailarina", "ratita-bailarina-lila-pie", "ratita-bailarina-lila"],
    desc: "Con su tutú y sus zapatillas de ballet. Se puede hacer en más colores: elige los que quieras.",
    detalles: ["Aprox. 28 cm", "Colores a elegir"], opciones: { color: ["Fucsia y salmón","Rosa y lila","Otro (dímelo)"] }, destacado: true },
  { id: "conejitas", nombre: "Conejita con sonajero", cat: "amigurumis", precio: 12, estado: "pedido", plazo: "2 semanas",
    imgs: ["conejitas", "conejitas-2"],
    desc: "Conejita de ganchillo con faldita, a juego con su sonajero y su cadena de chupete. Sonajero con anilla mordedor de madera natural.",
    detalles: ["Set completo o por piezas", "Sonajero con anilla mordedor de madera natural", "Chupetero con nombre en piezas de madera natural"],
    opciones: { piezas: ["Set completo","Solo conejita","Solo sonajero","Solo chupetero con nombre"] },
    variantes: { opcion: "piezas", precios: { "Set completo": 50, "Solo conejita": 28, "Solo sonajero": 15, "Solo chupetero con nombre": 12 } } },
  { id: "osito-sonajero", nombre: "Osito con sonajero", cat: "amigurumis", precio: 12, estado: "pedido", plazo: "2 semanas",
    imgs: ["osito-sonajero"],
    desc: "Osito de ganchillo, a juego con su sonajero y su cadena de chupete. Sonajero con anilla mordedor de madera natural.",
    detalles: ["Set completo o por piezas", "Sonajero con anilla mordedor de madera natural", "Chupetero con nombre en piezas de madera natural"],
    opciones: { piezas: ["Set completo","Solo osito","Solo sonajero","Solo chupetero con nombre"] },
    variantes: { opcion: "piezas", precios: { "Set completo": 50, "Solo osito": 28, "Solo sonajero": 15, "Solo chupetero con nombre": 12 } } },
  { id: "dormilon", nombre: "Muñeco dormilón", cat: "amigurumis", precio: 28, estado: "pedido", plazo: "A consultar",
    imgs: ["dormilona-salvia", "dormilona-rosa", "dormilona-menta", "dormilon-azul-pie", "dormilon-rosa-fucsia"],
    desc: "El muñeco que acompaña a nuestras canastillas: ojitos cerrados, gorro con pompón y mucha ternura.",
    detalles: ["Aprox. 25 cm", "Colores a elegir"], opciones: { color: ["Salvia","Rosa","Azul","Menta","Otro (dímelo)"] } },
  { id: "abeja", nombre: "Abejita sonajero", cat: "amigurumis", precio: 18, estado: "pedido", plazo: "A consultar",
    imgs: ["abeja", "abeja-2"],
    desc: "Sonajero de abejita, ligero y fácil de agarrar.", detalles: ["Con cascabel interior"], opciones: {} },
  { id: "virgencita", nombre: "Virgencita de ganchillo", cat: "amigurumis", precio: 25, estado: "pedido", plazo: "A consultar",
    imgs: ["virgencita-rosa", "virgencitas", "virgencita-salvia", "virgencita-azul"],
    desc: "Una virgencita para la cuna del bebé o para regalar en un momento especial. «Me regalaron una virgencita tuya para mi hijo pequeño y nos encantó». Se puede poner cascabel por dentro para hacerlo sonajero si se quiere.",
    detalles: ["Aprox. 18 cm", "Colores a elegir"], opciones: { color: ["Rosa","Salvia","Azul","Amarillo","Otro (dímelo)"] }, destacado: true },
  { id: "muneca-comunion", nombre: "Muñeca de comunión personalizada", cat: "amigurumis", precio: 70, estado: "pedido", plazo: "3-4 semanas",
    imgs: ["comunion-2", "comunion", "comunion-3", "muneca-comunion-5", "comunion-4", "comunion-nueva-1", "comunion-nueva-2", "comunion-nueva-3", "comunion-nueva-4", "comunion-nueva-5", "comunion-nueva-6", "comunion-nueva-7"],
    desc: "Hago la muñeca a imagen de la niña o el niño: su peinado, su vestido, su corona de flores. Un recuerdo para toda la vida. Muñecas de comunión personalizables a partir de las fotos recibidas del vestido y el peinado que van a llevar el día de la comunión. Se concreta por WhatsApp.",
    detalles: ["Envíame una foto del traje y el peinado", "Aprox. 30 cm"], opciones: {}, personalizable: true },


  /* ---------- BOLSOS ---------- */
  { id: "bolso-cuadros", nombre: "Bolso de viaje de cuadros", cat: "bolsos", precio: 45, estado: "disponible",
    imgs: ["bolso-cuadros-azul", "bolso-cuadros-puesto", "bolso-cuadros-abierto", "bolso-cuadros-interior"], desc: "Amplio, con bolsillo exterior y bandolera. Para la piscina, el gimnasio o una escapada.", detalles: ["Asas y bandolera"], opciones: {} },
  { id: "bolsa-toalla", nombre: "Bolsa de tela toalla", cat: "bolsos", precio: 35, estado: "disponible",
    imgs: ["bolsa-toalla", "bolsa-toalla-2"], desc: "Amplio, con bolsillo exterior y bandolera. Para la piscina, el gimnasio o una escapada.",
    medidas: "Aprox. 42 cm de largo, 34 cm de alto y 14 cm de fondo", detalles: ["Tela de toalla", "Bolsillo exterior con cremallera"], opciones: {} },
  { id: "set-volantes", nombre: "Funda portátil con estuche", cat: "bolsos", precio: 15, estado: "disponible",
    imgs: ["set-volantes-mostaza"], desc: "Funda para tu ordenador, acolchada para protegerlo mejor, con bolsillo con cremallera bajo el volante. Y su estuche a juego.",
    medidas: "Funda: 40 cm de ancho y 28 cm de alto. Estuche: 23 cm de largo y 11 cm de alto",
    detalles: ["Solo funda: 39 €", "Solo estuche: 15 €", "Juego completo: 50 €", "Esta, en vichy mostaza con volante de flores, está disponible tal cual", "¿Otro modelo? Se hace con volante o sin volante y con las telas que elijas: pregúntale a Lupe"],
    opciones: { piezas: ["Juego completo","Solo funda","Solo estuche"] },
    variantes: { opcion: "piezas", precios: { "Juego completo": 50, "Solo funda": 39, "Solo estuche": 15 } } },
  { id: "neceser-vichy", nombre: "Funda plana para portátil con bolsillo delantero", cat: "bolsos", precio: 35, estado: "pedido", plazo: "a consultar",
    imgs: ["vichy-rojo-juego", "vichy-rojo-funda", "vichy-rojo-bolsillo", "neceser-vichy-rojo", "neceser-rojo"],
    desc: "Funda para portátil acolchada para mayor protección, con bolsillo delantero para cables, bolígrafos… Con estuche a juego o sin estuche.",
    medidas: "A concretar según tu ordenador",
    detalles: ["Solo funda: 35 €", "Funda y estuche: 47 €", "Puedes elegir telas: concrétalo con Lupe por WhatsApp"],
    opciones: { piezas: ["Solo funda","Funda y estuche"] },
    variantes: { opcion: "piezas", precios: { "Solo funda": 35, "Funda y estuche": 47 } } },
  { id: "tote-triangulos", nombre: "Tote bag con cremallera", cat: "bolsos", precio: 28, estado: "pedido", plazo: "a consultar",
    imgs: ["tote-triangulos-3", "tote-triangulos", "tote-triangulos-2"],
    desc: "«Me encanta la tote bag con cremallera, la uso todos los días para ir al trabajo». Forrada, con cierre y asas de lona.",
    detalles: ["Forrada", "Cierre de cremallera"], opciones: { tela: ["Triángulos","Vichy","Flores","Otra (dímelo)"] }, destacado: true },
  { id: "bolso-luna", nombre: "Bolso Luna", cat: "bolsos", precio: 35, estado: "disponible",
    imgs: ["bolso-luna", "bolso-luna-2", "bolso-luna-3", "bolso-luna-4"],
    desc: "Bandolera con forma de luna pensada para acompañar tu día a día con un toque diferente. Cinta de espiga regulable. Pana mostaza con volante de vichy, forrada y con cierre de cremallera.",
    medidas: "32 cm de ancho, 21 cm de alto y 8 cm de fondo",
    detalles: ["Pieza única, terminada y lista para enviar", "Cinta de espiga regulable", "Forrada, con cremallera", "¿La quieres en otros colores? Se hace bajo pedido: pregúntale a Lupe"] },
  { id: "funda-libro", nombre: "Funda para libros / agendas", cat: "bolsos", precio: 24.90, estado: "disponible",
    imgs: ["fundas-tela", "funda-libro-triangulos", "funda-libro-caperucita", "funda-libro-escoces"],
    desc: "Protege tus libros con estilo. Esta funda ligeramente acolchada es perfecta para llevarlos contigo, cuidarlos y evitar que se estropeen. Hecha a mano con mucho mimo. ❤️",
    medidas: "27 cm de alto y 21 cm de ancho", detalles: ["Ligeramente acolchada"],
    opciones: { modelo: ["Triángulos", "Bosque de Caperucita", "Escocés rojo"] } },

  /* ========== AÑADIDOS TRAS REVISAR LAS 424 PUBLICACIONES ========== */

  /* ---------- BEBÉS ---------- */
  { id: "funda-libro-peq", nombre: "Funda para libros / agendas pequeña", cat: "bolsos", precio: 22.90, estado: "disponible",
    imgs: ["funda-libro-hojas", "funda-libro-furgonetas", "funda-libro-etnico"],
    desc: "Protege tus libros con estilo. Esta funda ligeramente acolchada es perfecta para llevarlos contigo, cuidarlos y evitar que se estropeen. Hecha a mano con mucho mimo. ❤️",
    medidas: "25 cm de alto y 19 cm de ancho", detalles: ["Ligeramente acolchada"],
    opciones: { modelo: ["Hojas verdes", "Furgonetas", "Rayas étnicas"] } },
  { id: "corona-cumple", nombre: "Corona de cumpleaños reversible", cat: "bebe", precio: 20, estado: "pedido", plazo: "1 semana",
    imgs: ["corona-cumple", "corona-cumple-2"], desc: "Tu peque tendrá su tarta, su corona y sus fotos para recordar su día especial. Reversible y ajustable para que le dure unos años, con tres números a elegir.",
    detalles: ["Reversible", "Ajustable", "3 números a elegir"], opciones: { tela: ["Verde", "Rosa", "Azul", "Otra (dímelo)"] }, personalizable: true },
  { id: "rexy", nombre: "Rexy, conejita de tela", cat: "bebe", precio: 25, estado: "pedido", plazo: "2 semanas",
    imgs: ["rexy"], desc: "En honor a Rex, nuestro conejo belier. Conejita de tela rellena de guata, suave y blandita. Mide 37 cm con las orejas.",
    detalles: ["37 cm", "Tela y guata", "Precio publicado: 25 €"], opciones: { tela: ["Vichy verde", "Otra (dímelo)"] } },
  { id: "pelotas-personajes", nombre: "Pelota Montessori de personajes", cat: "bebe", precio: 25, estado: "pedido", plazo: "1 semana",
    imgs: ["pelota-mickey", "pelota-elmo"], desc: "La pelota de agarre de siempre, con la tela de sus personajes favoritos.", detalles: ["Consulta con Lupe las telas disponibles"], opciones: {} },

  /* ---------- AMIGURUMIS ---------- */
  { id: "ratita-peto", nombre: "Ratoncito Pérez", cat: "amigurumis", precio: 20, estado: "pedido", plazo: "A consultar",
    imgs: ["ratita-peto", "ratita-peto-4", "raton-perez-pareja", "raton-perez-planta"], desc: "Los dientes se siguen cayendo y el Ratón Pérez sigue llegando. Ratoncito con su peto de colores (con bolsillo para el diente) que cabe en una mano.", detalles: ["Aprox. 18 cm"], opciones: { color: ["Peto azul", "Peto rosa", "Peto blanco"] } },
  { id: "perro-orejas", nombre: "Perrito orejotas", cat: "amigurumis", precio: 32, estado: "pedido", plazo: "2 semanas",
    imgs: ["perro-orejas-2", "perro-orejas"], desc: "Con su collar rojo y sus orejas larguísimas.", detalles: [], opciones: {} },

  /* ---------- PERSONAJES (encargos personales) ---------- */
  { id: "hp-munecos", nombre: "Harry, Ron y Hermione", cat: "personajes", precio: 30, estado: "pedido", plazo: "2-3 semanas",
    imgs: ["hp-trio", "hp-trio-2", "hp-harry"], desc: "Harry, Ron y Hermione a ganchillo, con sus bufandas de Gryffindor.",
    detalles: ["Por separado: 30 € cada uno", "Conjunto de los 3 (Harry, Ron y Hermione): 85 €", "Aprox. 20 cm"],
    opciones: { modelo: ["Harry", "Ron", "Hermione", "Conjunto de los 3"] },
    variantes: { opcion: "modelo", precios: { "Harry": 30, "Ron": 30, "Hermione": 30, "Conjunto de los 3": 85 } } },
  { id: "hp-sonajeros", nombre: "Sonajeros de Harry Potter", cat: "personajes", precio: 20, estado: "pedido", plazo: "2-3 semanas",
    imgs: ["hp-sonajeros-1", "hp-sonajeros-2", "hp-sonajeros-3", "hp-sonajeros-4"], desc: "Harry, Ron y Hermione… versión sonajeros, con sus bufandas de Gryffindor. También en canastilla temática para un bebé muy mágico.",
    detalles: ["20 € cada sonajero", "Para canastilla temática, consulta con Lupe la disponibilidad de tela"],
    opciones: { modelo: ["Harry", "Ron", "Hermione", "Los tres"] },
    variantes: { opcion: "modelo", precios: { "Harry": 20, "Ron": 20, "Hermione": 20, "Los tres": 60 } } },
  { id: "stitch", nombre: "Stitch y Ángel", cat: "personajes", precio: 25, estado: "pedido", plazo: "2 semanas",
    imgs: ["stitch-angel", "stitch-angel-pareja", "angel-stitch", "stitch-solo", "stitch"], desc: "Stitch no se podía quedar sin su inseparable amiga Ángel.",
    detalles: ["25 € unidad", "Aprox. 20 cm"], opciones: { modelo: ["Stitch", "Ángel", "La pareja"] },
    variantes: { opcion: "modelo", precios: { "Stitch": 25, "Ángel": 25, "La pareja": 50 } } },
  { id: "miercoles", nombre: "Miércoles", cat: "personajes", precio: 30, estado: "pedido", plazo: "2-3 semanas",
    imgs: ["miercoles", "miercoles-2"], desc: "Todas iguales, pero todas diferentes. Con sus trenzas y su cuello blanco.", detalles: ["Aprox. 30 cm"], opciones: {} },
  { id: "pato", nombre: "Pato", cat: "personajes", precio: 30, estado: "pedido", plazo: "2 semanas",
    imgs: ["pato-nuevo-1", "pato-nuevo-2"], desc: "El amigo de Pocoyó, con sus ojos saltones, su pico naranja y su sombrerito verde.",
    detalles: ["Aprox. 23 cm"], opciones: {} },
  { id: "pocoyo", nombre: "Pocoyó", cat: "personajes", precio: 25, estado: "pedido", plazo: "2 semanas",
    imgs: ["pocoyo-nuevo-1", "pocoyo-nuevo-2"], desc: "Pocoyó tejido a ganchillo, con su gorro azul y su sonrisa de siempre.",
    detalles: ["Aprox. 20 cm"], opciones: {} },


  /* ---------- BOLSOS Y MOCHILAS ---------- */
  { id: "mochila-saco", nombre: "Mochila saco de tela infantil", cat: "bolsos", precio: 16, estado: "pedido", plazo: "a consultar",
    imgs: ["mochilas", "mochila-frida", "mochilas-ninos"],
    desc: "Pequeñas bolsas de tela para acompañar a los peques en sus aventuras. Perfectas para llevar su merienda, guardar sus cositas o disfrutar de una escapada al campo. Prácticas, bonitas y hechas a mano.",
    detalles: [], opciones: {} },


  /* ---------- NAVIDAD ---------- */
  { id: "nacimiento", nombre: "Nacimiento", cat: "navidad", precio: 65, estado: "pedido", plazo: "2-3 semanas aprox.",
    imgs: ["nacimiento", "belen-5"], desc: "El misterio completo tejido a ganchillo: la Virgen, San José, el Niño en su cuna, el buey y la mula.",
    detalles: ["Virgen, San José, Niño, buey y mula", "Plazo aproximado: depende del trabajo que tenga cuando lo pidas. Lo concretamos por WhatsApp"], opciones: {} },
  { id: "reyes-magos", nombre: "Reyes Magos y camellos", cat: "navidad", precio: 120, estado: "pedido", plazo: "3 semanas aprox.",
    imgs: ["reyes-camellos", "reyes-magos", "camello"], desc: "Los tres Reyes Magos con sus camellos, con detalles dorados en capas y monturas. Para completar tu belén hecho a mano.",
    detalles: ["Tres Reyes Magos y tres camellos", "Plazo aproximado: depende del trabajo que tenga cuando lo pidas. Lo concretamos por WhatsApp"], opciones: {} },
  { id: "pastor-ovejas", nombre: "Pastor con dos ovejas", cat: "navidad", precio: 50, estado: "pedido", plazo: "2 semanas aprox.",
    imgs: ["pastor-ovejas", "belen-pastor-2", "belen-pastor"], desc: "Un pastor con su zurrón y su cayado, acompañado de dos ovejitas, para dar vida al portal.",
    detalles: ["Pastor y dos ovejas", "Plazo aproximado: depende del trabajo que tenga cuando lo pidas. Lo concretamos por WhatsApp"], opciones: {} },
  { id: "angel-anunciador", nombre: "Ángel anunciador", cat: "navidad", precio: 25, estado: "pedido", plazo: "1 semana aprox.",
    imgs: ["angel-anunciador", "angeles"], desc: "Ángel vestido de blanco con aureola y detalles dorados, para anunciar el nacimiento en tu belén.",
    detalles: ["Plazo aproximado: depende del trabajo que tenga cuando lo pidas. Lo concretamos por WhatsApp"], opciones: {} },
  { id: "pozo-pastora", nombre: "Pozo y pastora con cántaros", cat: "navidad", precio: 50, estado: "pedido", plazo: "2-3 semanas aprox.",
    imgs: ["pozo-pastora"], desc: "Un pozo de ganchillo con su cubo colgando y una pastora con delantal y dos cántaros, para darle vida a tu belén.",
    detalles: ["Pozo con cubo y pastora con dos cántaros", "Plazo aproximado: depende del trabajo que tenga cuando lo pidas. Lo concretamos por WhatsApp"], opciones: {} },
  { id: "belen-completo", nombre: "Belén completo", cat: "navidad", precio: 300, estado: "pedido", plazo: "pídelo con 2 meses de antelación",
    imgs: ["belen-completo", "nacimiento", "reyes-camellos", "pastor-ovejas", "angel-anunciador", "pozo-pastora"],
    desc: "Todo el belén tejido a ganchillo: Nacimiento, Reyes Magos y camellos, Ángel anunciador, Pastor con dos ovejas y Pozo y pastora con cántaros. Y puedes ir añadiendo personajes año tras año.",
    detalles: ["Incluye Nacimiento, Reyes Magos y camellos, Ángel anunciador, Pastor con dos ovejas y Pozo y pastora con cántaros", "Puedes ir añadiendo personajes", "Pídelo con al menos 2 meses de antelación"], opciones: {} },
];
