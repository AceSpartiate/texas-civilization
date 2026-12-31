// The help in Spanish, sentence by sentence (docs/SPANISH_HELP.md; public/spanish.js shows it under the English). Loaded only for a student
// who has turned it on. Each English line is exactly as the screen says it, which tests/spanish.test.mjs holds: a tip or a job reworded
// without its Spanish fails there. A button named in “ ” keeps its English name, because that is what is written on the button.
//
// The Spanish is this project's own, in plain words and in the form a Texas classroom uses (tú).

/** Whole lines, as the page says them. */
export const SPANISH_LINES = Object.freeze({
  // ---- the tips (public/tips.js)
  'Soldiers shout “¡Alto!”, which means “Halt!”. Press the “!” and answer fast: halting loses the wagon and goods, running risks their shots, and no answer means you halt.':
    'Los soldados gritan “¡Alto!”. Presiona el “!” y responde rápido: si paras, pierdes la carreta y las cosas; si corres, te pueden disparar; si no respondes, tu familia se detiene.',
  'The road is asking your family something. Press the “!” to answer: each answer says what it costs, and with no answer in time nothing is done.':
    'Algo pasa en el camino. Presiona el “!” para responder: cada respuesta dice lo que cuesta. Si no respondes a tiempo, no se hace nada.',
  'Your family is told to leave: press the “!”, pack food, choose a place and press “Leave for the east”, or stay. No answer in time, and it leaves in a rush and the house is lost.':
    'Le dicen a tu familia que se vaya. Presiona el “!”, empaca comida, elige un lugar y presiona “Leave for the east” (salir hacia el este), o quédate. Si no respondes a tiempo, se van de prisa y pierden la casa.',
  'On the road east, the road is quicker but soldiers see you from farther off, and across country is slower and harder to see. “Change where we go” changes it.':
    'Hacia el este, el camino es más rápido, pero los soldados te ven desde más lejos. A campo abierto es más lento y es más difícil que te vean. Con “Change where we go” cambias la ruta.',
  'Someone is sick, and resting helps them mend. Have another grown-up press “Nurse the sick”: nobody dies while nursed, but a very sick person can die within a day.':
    'Alguien está enfermo, y descansar le ayuda. Pide a otro adulto que haga “Nurse the sick” (cuidar a los enfermos): nadie muere mientras lo cuidan, pero una persona muy enferma puede morir en un día.',
  '“Stop and rest a day”: the sick mend twice as fast, but the family makes no miles and the Mexican army keeps coming.':
    '“Stop and rest a day” (parar y descansar un día): los enfermos sanan el doble de rápido, pero la familia no avanza y el ejército mexicano sigue acercándose.',
  'Your settlement is calling for men: press the “!”, tick who goes and press “Send them”. Each takes the rifle and powder, and with no answer in about 5 minutes the call closes.':
    'Tu pueblo pide hombres. Presiona el “!”, marca quién va y presiona “Send them” (enviarlos). Se llevan el rifle y la pólvora. Si no respondes en unos 5 minutos, se acaba el plazo.',
  'The army is asking one of your family something: press the “!” to go to them and choose. No answer in about a minute and a half, and nothing is chosen for them.':
    'El ejército le pregunta algo a alguien de tu familia. Presiona el “!” para ir con esa persona y elegir. Si no respondes en un minuto y medio, no se elige nada.',
  'A fight is starting where one of your family is. Press “Watch” to see it: watching changes nothing, and you can close it any time.':
    'Empieza una batalla donde está alguien de tu familia. Presiona “Watch” (mirar) para verla. Mirar no cambia nada, y la puedes cerrar cuando quieras.',
  'A child can “Drive the milk cow along”. Milked each day she gives a little food, but the family goes only as fast as she walks.':
    'Un niño puede llevar la vaca lechera: “Drive the milk cow along”. Si la ordeñan cada día, da un poco de comida, pero la familia va tan despacio como la vaca.',
  '“Milk the cow” once a day at the halt for a little food. A careless child may let her stray, and soldiers take her if they catch you.':
    'Ordeña la vaca (“Milk the cow”) una vez al día, cuando paren, para tener un poco de comida. Un niño descuidado puede dejarla escapar, y los soldados se la llevan si te alcanzan.',
  'A baby is crying, and someone stops work to pick it up. A child of seven or more can “Mind the younger ones” so the grown-ups keep working.':
    'Un bebé llora y alguien deja de trabajar para cargarlo. Un niño de siete años o más puede cuidar a los pequeños (“Mind the younger ones”) para que los adultos sigan trabajando.',
  'A child with nothing to do has come to talk, and the grown-up has stopped work. Tap the child’s picture and give them a job or a game.':
    'Un niño sin nada que hacer vino a platicar, y el adulto dejó de trabajar. Toca la foto del niño y dale un trabajo o un juego.',
  'A grown man can enlist, join a fight or go to vote from the jobs along the bottom. He is gone, with the family’s rifle, until you press “Send for them to come home”.':
    'Un hombre adulto puede alistarse, ir a pelear o ir a votar, con los trabajos de abajo. Se va con el rifle de la familia hasta que presiones “Send for them to come home” (llamarlo a casa).',
  'Someone from another family is here. Tap their person, or press “Offer a trade” on the “Neighbours” list, to offer a trade; they choose yes or no.':
    'Aquí hay alguien de otra familia. Toca a esa persona, o presiona “Offer a trade” en la lista “Neighbours” (vecinos), para ofrecer un trueque. Ellos dicen sí o no.',
  'Choose what to buy and sell with + and −, then press “Send”. Coin left in the house at the end counts toward your score, so spend it with care.':
    'Elige qué comprar y vender con + y −, y presiona “Send” (enviar). El dinero que quede en casa al final cuenta para tu puntaje, así que gástalo con cuidado.',
  'Your family is on its way to its own land. When it gets there, choose where the house stands, then choose a house.':
    'Tu familia va en camino a su propia tierra. Cuando llegue, elige dónde poner la casa y después elige una casa.',
  'Tap one of your family on the left, then tap a job along the bottom; “More” shows the rest. A faded face with a ringed mark has nothing to do.':
    'Toca a alguien de tu familia a la izquierda y luego toca un trabajo abajo. “More” muestra los demás. Una cara pálida con una marca en un círculo no tiene nada que hacer.',
  'Once a house is picked, set people to “Work on the house”: they fell the logs it needs and raise it. Until it stands, the family camps.':
    'Cuando ya elegiste la casa, pon a la gente a construirla con “Work on the house”: cortan los troncos y la levantan. Hasta que esté lista, la familia acampa.',
  'Press “Plant the field” or tap a bare plot on the map: corn feeds the family and cotton sells. Planting uses seed, and the crop takes time to ripen.':
    'Presiona “Plant the field” (sembrar) o toca un terreno vacío en el mapa. El maíz alimenta a la familia y el algodón se vende. Sembrar gasta semillas, y la cosecha tarda en madurar.',
  'The crop is ripe: press “Bring in the crop”. The hoe, the wagon and the ox go to the field with them, and loose stock take a third of an unfenced crop.':
    'La cosecha está madura: presiona “Bring in the crop” (recoger la cosecha). Se llevan el azadón, la carreta y el buey. Si el campo no tiene cerca, los animales sueltos se comen la tercera parte.',
  'Press “Survey ten acres” and pick the ground, then “Clear a staked plot”. Prairie is quick, brush takes twice as long and timber three times, with the felling axe.':
    'Presiona “Survey ten acres” (medir diez acres) y elige el terreno. Después, “Clear a staked plot” (limpiarlo). La pradera es rápida, el matorral tarda el doble y el bosque el triple, con el hacha.',
  'Water is far from this house, so all heavy work goes slower. “Dig a well” is long, hard work, but it is done once and everyone can help.':
    'El agua está lejos de esta casa y por eso el trabajo pesado va más lento. Cavar un pozo (“Dig a well”) es largo y difícil, pero se hace una sola vez y todos pueden ayudar.',
  'Food is running out: hunt, fish, butcher a hog or buy food in town. With none left, people weaken and then starve.':
    'Se acaba la comida: caza, pesca, mata un cerdo o compra comida en el pueblo. Sin comida, la gente se debilita y después muere de hambre.',
  '“Go to town to trade” sends someone to the store to buy and sell. They are away from the farm for the trip, and coin spent is gone from your score.':
    '“Go to town to trade” (ir al pueblo a comerciar) manda a alguien a la tienda a comprar y vender. No está en la granja durante el viaje, y el dinero que gastes ya no cuenta en tu puntaje.',
  'The ★ is your main person: big choices, like leaving, come to them, and tapping another face changes who. A “!” means someone needs an answer.':
    'La ★ es tu persona principal: las decisiones grandes, como irse, le llegan a ella. Toca otra cara para cambiarla. Un “!” quiere decir que alguien necesita una respuesta.',
  'With the wagon busy, your family can “Make a carreta”, a small ox cart, at home. It takes the felling axe, 3 logs and a hide, and a hunt brings home a hide.':
    'Si la carreta grande está ocupada, tu familia puede hacer una carreta pequeña en casa con “Make a carreta”. Necesita el hacha, 3 troncos y un cuero. Al cazar se consigue un cuero.',

  // ---- the First days list (public/first-days.js)
  'First days': 'Los primeros días', 'All done': 'Todo hecho', 'Show me': 'Muéstrame',
  'Choose where your house stands': 'Elige dónde va tu casa',
  'Your family is on the road in. When they stop, you pick the spot.': 'Tu familia viene en camino. Cuando se detengan, tú eliges el lugar.',
  'Pick a house from the list. Then click a spot on your land and press “Set the house here”.': 'Elige una casa de la lista. Luego haz clic en un lugar de tu tierra y presiona “Set the house here” (poner la casa aquí).',
  'Give someone a job': 'Dale un trabajo a alguien',
  'Tap a face on the left, then tap a job along the bottom.': 'Toca una cara a la izquierda y luego toca un trabajo abajo.',
  'Get a house up': 'Construye una casa',
  'Set people to “Work on the house”. More hands make it go faster.': 'Pon gente a trabajar en la casa (“Work on the house”). Con más manos va más rápido.',
  'Press “Choose a house”. Then set people to “Work on the house”.': 'Presiona “Choose a house” (elegir una casa). Luego pon gente en “Work on the house” (trabajar en la casa).',
  'Bring home some food': 'Trae comida a casa',
  'Send someone to hunt or fish, or to town to buy food. Your family eats every day.': 'Manda a alguien a cazar, a pescar o al pueblo a comprar comida. Tu familia come todos los días.',
  'Plant a crop': 'Siembra',
  'Press “Plant the field”. Corn feeds the family. Cotton sells for coin.': 'Presiona “Plant the field” (sembrar el campo). El maíz alimenta a la familia. El algodón se vende por dinero.',
  'Trade in town': 'Comercia en el pueblo',
  'Press “Go to town to trade”, choose what to buy or sell, and send someone.': 'Presiona “Go to town to trade” (ir al pueblo a comerciar), elige qué comprar o vender y manda a alguien.',
  'The crop is ripe. Press “Bring in the crop”.': 'La cosecha está madura. Presiona “Bring in the crop” (recoger la cosecha).',
  'It takes time to ripen. When it is ready, press “Bring in the crop”.': 'Tarda en madurar. Cuando esté lista, presiona “Bring in the crop” (recoger la cosecha).',
  'Clear a second field': 'Limpia un segundo campo',
  'Set people to “Clear a staked plot”. Prairie is quick; timber is slow.': 'Pon gente a limpiar el terreno (“Clear a staked plot”). La pradera es rápida; el bosque es lento.',
  'Press “Survey ten acres” and pick the ground. Then “Clear a staked plot”.': 'Presiona “Survey ten acres” (medir diez acres) y elige el terreno. Luego “Clear a staked plot” (limpiarlo).',
  'Water is far from your house, and carrying it slows heavy work. Press “Dig a well”.': 'El agua está lejos de tu casa, y cargarla hace más lento el trabajo pesado. Presiona “Dig a well” (cavar un pozo).',

  // ---- the jobs along the bottom (sim/chores.mjs, sim/children.mjs, public/family-panel.js `ORDER_NAMES`)
  'Survey ten acres': 'Medir diez acres', 'Cut the lane to the road': 'Abrir el paso al camino', 'Fence a yard': 'Cercar el patio', 'Dig a well': 'Cavar un pozo',
  'Plant the field': 'Sembrar el campo', 'Bring in the crop': 'Recoger la cosecha', 'Clear a staked plot': 'Limpiar un terreno medido', 'Fence a cleared plot': 'Cercar un terreno limpio',
  'Work on the house': 'Trabajar en la casa', 'Help raise the walls': 'Ayudar a levantar las paredes', 'Hunt in the timber': 'Cazar en el bosque', 'Hunt on our land': 'Cazar en nuestra tierra',
  'Practise at the mark': 'Practicar la puntería', 'Take the cotton to the store': 'Llevar el algodón a la tienda', 'Buy powder and lead in town': 'Comprar pólvora y plomo en el pueblo',
  'Fetch seed from town': 'Traer semillas del pueblo', 'Sell food at the store for coin': 'Vender comida en la tienda', 'Enlist in the regular army at San Felipe': 'Alistarse en el ejército regular en San Felipe',
  'Enlist as an auxiliary volunteer at San Felipe': 'Alistarse como voluntario auxiliar en San Felipe', 'Join the garrison at Béxar': 'Unirse a la guarnición de Béxar',
  'Ride to Gonzales to go in to the Alamo': 'Ir a Gonzales para entrar al Álamo', 'Go south to join the Matamoros men': 'Ir al sur con los hombres de Matamoros',
  "Go and join General Houston's army": 'Unirse al ejército del general Houston', "Go and join Seguín's company in Houston's army": 'Unirse a la compañía de Seguín en el ejército de Houston',
  'Go into town to vote': 'Ir al pueblo a votar', 'Mend the hoe': 'Arreglar el azadón', 'Go to town to trade': 'Ir al pueblo a comerciar', 'Go to a shop in town': 'Ir a una tienda del pueblo',
  'Make furniture': 'Hacer muebles', 'Buy furniture from the carpenter': 'Comprarle muebles al carpintero', 'Buy a hoe in town': 'Comprar un azadón en el pueblo', 'Fell trees': 'Talar árboles',
  'Haul logs to the house': 'Llevar troncos a la casa', 'Fetch logs from the timber': 'Traer troncos del bosque', 'Kill a beef': 'Matar una res', 'Kill a hog': 'Matar un cerdo',
  'Ride the range after the stock': 'Ir a caballo a ver el ganado', 'Take small game': 'Cazar animales pequeños', 'Fish the creek': 'Pescar en el arroyo', 'Gather oysters': 'Juntar ostras',
  'Cut a bee tree': 'Sacar miel de un árbol', 'Make a carreta': 'Hacer una carreta', 'Drill with the company': 'Entrenar con la compañía', 'Go out for beef and corn': 'Salir por carne y maíz',
  'Stand picket': 'Hacer guardia', 'Cook at the mess fire': 'Cocinar para la tropa', 'Cut firewood': 'Cortar leña', 'Mould bullets': 'Hacer balas', 'Put up a shelter': 'Hacer un refugio',
  'Buy food in town': 'Comprar comida en el pueblo', 'Hunt for the pot': 'Cazar para comer', 'Work for hire': 'Trabajar por un pago', 'Work for board': 'Trabajar por comida y cama', 'Ride out with the scouts': 'Salir con los exploradores',
  'Camp apart from the crowd': 'Acampar lejos de la gente', 'Carry the little ones over': 'Cruzar cargando a los pequeños', 'Drive the milk cow along': 'Llevar la vaca lechera', 'Go for help': 'Ir por ayuda',
  'Help load at the ferry': 'Ayudar a cargar la balsa', 'Hide what the wagon cannot carry': 'Esconder lo que no cabe en la carreta', 'Keep a fire going': 'Mantener el fuego', 'Keep house': 'Cuidar la casa',
  'Keep the little ones walking': 'Hacer que los pequeños sigan caminando', 'Make up a bundle to carry': 'Hacer un bulto para cargar', 'Milk the cow': 'Ordeñar la vaca', 'Nurse the sick': 'Cuidar a los enfermos',
  'Put a line in the river': 'Pescar en el río', 'Put up the tent': 'Poner la tienda', 'Share food with a family camped here': 'Compartir comida con una familia de aquí',
  'Sing to keep the little ones walking': 'Cantar para animar a los pequeños', 'Stop and rest a day': 'Parar y descansar un día', 'Wash clothes': 'Lavar la ropa', 'Watch the road behind': 'Vigilar el camino de atrás',
  'Work the garden': 'Trabajar en la huerta', 'Ride a stick horse': 'Montar un caballito de palo', 'Play with a corn-husk doll': 'Jugar con una muñeca de hoja de maíz', 'Make a toy cart': 'Hacer una carretita de juguete',
  'Play tag': 'Jugar a las traes', 'Play hide-and-seek': 'Jugar a las escondidas', 'Roll a hoop': 'Rodar un aro', 'Marbles and knucklebones': 'Canicas y tabas', 'Scatter corn for the hens': 'Echar maíz a las gallinas',
  'Gather kindling': 'Juntar ramitas para el fuego', 'Keep the birds off the corn': 'Espantar los pájaros del maíz', 'Gather the eggs': 'Recoger los huevos', 'Carry water': 'Cargar agua', 'Mind the younger ones': 'Cuidar a los pequeños',
  'Travel to Gonzales': 'Viajar a Gonzales', 'Return home': 'Volver a casa', 'Go to a neighbour’s homestead': 'Ir a la casa de un vecino', 'Work about the place': 'Trabajar en la granja', Rest: 'Descansar',
  'Call off the work': 'Parar el trabajo', 'Send for them to come home': 'Llamarlos para que vuelvan a casa', 'Come home': 'Volver a casa', 'Join the army': 'Unirse al ejército',

  // ---- what each job is, in the card over its button (public/family-panel.js `PANEL_SUMMARIES`)
  'Walk out to a place you choose on your land and stake out ten acres.': 'Ir a un lugar de tu tierra que tú elijas y marcar diez acres con estacas.',
  'Cut the brush and timber out of the lane between the house and the road.': 'Quitar el matorral y los árboles entre la casa y el camino.',
  'Dig down by the house until there is water, so nobody has to carry it from the creek.': 'Cavar junto a la casa hasta encontrar agua, para que nadie tenga que traerla del arroyo.',
  'Split rails and fence a yard round the house for the little ones to play in.': 'Cortar maderas y cercar un patio para que jueguen los pequeños.',
  'Put in corn to eat or cotton to sell, on every bare plot or one you choose on the map.': 'Sembrar maíz para comer o algodón para vender, en todos los terrenos vacíos o en uno que elijas en el mapa.',
  'Cut the crop on every ripe plot and carry it in: corn is food, cotton goes to the store.': 'Cortar la cosecha madura y traerla: el maíz es comida y el algodón va a la tienda.',
  'Grub, cut and break a staked plot you choose on the map so it can be planted.': 'Limpiar y arar un terreno marcado que elijas en el mapa para poder sembrarlo.',
  'Split rails and fence a cleared plot you choose on the map against the loose stock.': 'Cortar maderas y cercar un terreno limpio para que no entren los animales.',
  'Put work into the house the family has chosen until it stands.': 'Trabajar en la casa que eligió la familia hasta terminarla.',
  'Help the neighbours here raise the walls of the house going up on their land.': 'Ayudar a los vecinos a levantar las paredes de su casa.',
  'Go out to the nearest timber or brush to hunt, and carry home what they can.': 'Ir al bosque más cercano a cazar y traer a casa lo que se pueda.',
  'Hunt at a place you choose on the family’s own land, and carry home what they can.': 'Cazar en un lugar de tu tierra que tú elijas y traer a casa lo que se pueda.',
  'Spend an afternoon and two powder shooting at a mark to steady their aim.': 'Pasar una tarde tirando a un blanco para mejorar la puntería. Gasta dos de pólvora.',
  'An hour after squirrels and rabbits in the timber: one shot, and nobody comes home empty.': 'Una hora cazando ardillas y conejos: un solo tiro, y siempre se trae algo.',
  'Sit down at the water with a line and bring home what is on it, with no powder and no knack needed.': 'Sentarse a pescar y traer lo que pique. No gasta pólvora y cualquiera puede hacerlo.',
  'Walk down to the beds along the shore and gather what can be carried home.': 'Ir a la orilla y juntar las ostras que se puedan cargar.',
  'Take the axe to the tree the bees are working, and bring the honey home.': 'Cortar con el hacha el árbol donde hay abejas y traer la miel.',
  'Kill a beef: the family keeps what it can and the neighbours get the rest, because it will not keep.': 'Matar una res: la familia guarda lo que puede y los vecinos reciben lo demás, porque se echa a perder.',
  'Kill a hog and salt it down, which is meat that keeps.': 'Matar un cerdo y salar la carne para que dure.',
  'Ride the range after the stock to count it, mark the calves and bring in strays; a herd minded through the month is fatter and raises more young.': 'Ir a caballo a contar el ganado, marcar los becerros y traer los perdidos. El ganado bien cuidado engorda y tiene más crías.',
  'Carry the cotton to the store in town and trade it for food or coin.': 'Llevar el algodón a la tienda y cambiarlo por comida o dinero.',
  'Go to the store in town and buy powder and lead.': 'Ir a la tienda del pueblo a comprar pólvora y plomo.', 'Go to the store in town and buy seed.': 'Ir a la tienda del pueblo a comprar semillas.',
  'Carry spare food to the store in town and sell it for coin.': 'Llevar la comida que sobra a la tienda y venderla.', 'Set the worn hoe right again at home.': 'Arreglar en casa el azadón gastado.',
  'Go to the smith in town and buy a sound hoe for coin.': 'Ir con el herrero del pueblo a comprar un buen azadón.',
  'Choose what they should buy and sell at the shops in town, then send them with the list.': 'Elegir qué deben comprar y vender en las tiendas y mandarlos con la lista.',
  'Walk the street in town, choosing a shop there and what to buy at its counter.': 'Caminar por el pueblo, elegir una tienda y qué comprar en ella.',
  'Make a piece of furniture for the house from a log off the pile, or a small tree from the timber when the pile has none to spare.': 'Hacer un mueble para la casa con un tronco, o con un árbol pequeño si no sobran troncos.',
  'Go to the carpenter in town and buy a piece of furniture for coin or food.': 'Ir con el carpintero del pueblo a comprar un mueble con dinero o comida.',
  'Go out with the felling axe to the nearest timber on the family’s land; the logs go onto the pile at the house.': 'Ir con el hacha al bosque de la familia; los troncos se juntan en la casa.',
  'Bring the felled logs lying out to the house.': 'Traer a la casa los troncos ya cortados.',
  'Take the ox and wagon to the nearest timber, off your land if need be, and bring six logs home.': 'Ir con el buey y la carreta al bosque más cercano y traer seis troncos.',
  'Make an ox cart at home from three logs of the pile and a rawhide, which carries less than a wagon.': 'Hacer en casa una carreta de bueyes con tres troncos y un cuero. Lleva menos que la carreta grande.',
  'Go to San Felipe and enlist in the regular army for $24 and 800 acres of land, promised.': 'Ir a San Felipe y alistarse en el ejército regular. Prometen 24 dólares y 800 acres de tierra.',
  'Go to San Felipe and sign on as an auxiliary volunteer, for 640 acres or 320, promised.': 'Ir a San Felipe y alistarse como voluntario. Prometen 640 o 320 acres de tierra.',
  'Go to Béxar and join the men holding the town and the Alamo.': 'Ir a Béxar con los hombres que defienden el pueblo y el Álamo.',
  'Go south to Refugio and join the volunteers bound for Matamoros.': 'Ir al sur, a Refugio, con los voluntarios que van a Matamoros.',
  'Go into town and vote for the delegates to the convention.': 'Ir al pueblo a votar por los delegados a la convención.',
  'Ride to Gonzales to go in to the Alamo with the men gathering there.': 'Ir a Gonzales para entrar al Álamo con los hombres que se juntan allí.',
  "Go to the camp of General Houston's army and stay with it.": 'Ir al campamento del general Houston y quedarse con su ejército.',
  "Go to Houston's army and join Juan Seguín's company of Tejanos, its rear guard.": 'Ir al ejército de Houston y unirse a la compañía de tejanos de Juan Seguín, que cuida la retaguardia.',
  'Halt the family on the road east and go out from the camp for game, powder in hand.': 'Parar a la familia en el camino y salir a cazar.',
  'Sit at the water while the family waits at the crossing, and take food out of the river.': 'Pescar en el río mientras la familia espera para cruzar.',
  'Halt the family for a day and nurse whoever is sick, so nobody in their care dies and the sick mend sooner.': 'Parar un día y cuidar a los enfermos, para que nadie muera y sanen más rápido.',
  'Stop the family on the road a day so its sick rest: twice the mending and half the risk, and no miles made.': 'Parar un día para que los enfermos descansen: sanan el doble y corren la mitad del riesgo, pero no se avanza.',
  'Move the camp upstream, away from the crowd and the sickness going round it, and trade with nobody there.': 'Mover el campamento río arriba, lejos de la gente y de la enfermedad, sin comerciar con nadie.',
  'Stay by whoever is sick at home and nurse them, so nobody in their care dies and the sick mend sooner.': 'Quedarse con los enfermos en casa y cuidarlos, para que nadie muera y sanen más rápido.',
  'Buy up to ten days of food from the families camped here, at a higher price than in town.': 'Comprar comida hasta para diez días a las familias de aquí. Cuesta más que en el pueblo.',
  'Send for them to leave where they serve and come home.': 'Mandar por ellos para que dejen el ejército y vuelvan a casa.',
  'Go after the army and join it: he walks to its camp and is mustered in when he gets there.': 'Ir tras el ejército y unirse: camina hasta el campamento y allí lo reciben.',
  'Send for him: he leaves the volunteers and walks home, with what is left of his food.': 'Mandar por él: deja a los voluntarios y vuelve a casa con la comida que le queda.',
  'Hide what the wagon cannot take - the powder, the seed, the tools, the chest and the cotton - in the river bottom, to find again when the family is home.': 'Esconder junto al río lo que no cabe en la carreta (pólvora, semillas, herramientas, el baúl y el algodón) para encontrarlo al volver.',
  'Tie up a bundle for them to carry, so the family can take more with it on foot.': 'Hacer un bulto para cargar, así la familia lleva más cosas a pie.',
  'Put a rope on one milk cow for them to drive behind the family, to be milked on the road.': 'Amarrar una vaca lechera y llevarla detrás de la familia, para ordeñarla en el camino.',
  "Milk the family's cow, once a day: a little food, and a job a child of seven can do.": 'Ordeñar la vaca una vez al día: da un poco de comida, y lo puede hacer un niño de siete años.',
  'Milk the cow driven along with the family, once a day at the halt: a little food.': 'Ordeñar la vaca que va con la familia, una vez al día al parar: da un poco de comida.',
  "Keep house: the cooking, the mending and the sweeping, which make the family's food go further today and tomorrow.": 'Cocinar, coser y barrer. Así la comida rinde más hoy y mañana.',
  'Work the kitchen garden beside the house, once a day: a little food in its season.': 'Trabajar en la huerta una vez al día: da un poco de comida en su temporada.',
  'Do the wash, so nobody of the family goes to town or the war in dirty clothes.': 'Lavar, para que nadie vaya al pueblo o a la guerra con ropa sucia.',
  'Put up the wagon sheet as a tent by the camp, somewhere dry to go when it rains until the house has a roof.': 'Poner la lona de la carreta como tienda, para no mojarse mientras la casa no tiene techo.',
  'Set them to watch the road behind, so word of riders reaches the family sooner.': 'Vigilar el camino de atrás, para saber antes si vienen jinetes.',
  'Have them sing on the road, so the walkers are worn less by it.': 'Cantar en el camino, para que los que caminan se cansen menos.',
  'Have them keep the little ones walking by the hand, so the family goes at the pace of its older walkers.': 'Llevar a los pequeños de la mano, para que la familia vaya al paso de los mayores.',
  'Have them fetch wood and water and keep a fire going at the camp, so no norther finds the family out in the cold.': 'Traer leña y agua y mantener el fuego, para que el viento del norte no enfríe a la familia.',
  'Send them to help the ferryman load, so the family’s turn at the crossing comes sooner.': 'Ayudar al dueño de la balsa a cargar, para que le toque antes a la familia.',
  'Carry a food from the family’s store to the hungriest family camped at the same place.': 'Llevar comida de la familia a la familia con más hambre de este lugar.',
  'Wade the family over now with the little ones carried, rather than wait for the boat.': 'Cruzar ahora a pie cargando a los pequeños, en vez de esperar la balsa.',
  'Send them round the yard for bark, chips and dead sticks for the fire, with no axe.': 'Juntar corteza y ramitas secas para el fuego, sin hacha.',
  'Set them at the edge of the field to drive the blackbirds off the standing crop.': 'Espantar los pájaros del campo.', 'Send them round the hens’ nests, which brings a little food into the house once a day.': 'Buscar huevos en los nidos: da un poco de comida una vez al día.',
  'Send them between the water and the house with a pail all morning.': 'Traer agua a la casa con una cubeta toda la mañana.', 'Set them to watch the little ones, which takes the baby off a parent while it lasts.': 'Cuidar a los pequeños, para que un adulto no tenga que cargar al bebé.',
  'Send them running to the nearest neighbours to ask them to take the family in.': 'Correr a pedir a los vecinos más cercanos que reciban a la familia.',
  'Go into the town of Gonzales and stay there until sent somewhere else.': 'Ir al pueblo de Gonzales y quedarse allí hasta que lo mandes a otro lugar.', 'Come back to the family’s own land.': 'Volver a la tierra de la familia.',
  'Choose a neighbour’s homestead and go there, to trade or to help raise their walls.': 'Elegir la casa de un vecino e ir, para comerciar o ayudar a levantar sus paredes.',
  'Do the everyday work about the homestead, which keeps it going but brings in no food.': 'Hacer el trabajo diario de la granja. La mantiene en marcha, pero no trae comida.',
  'Sit still at home, which is the only thing that mends tiredness.': 'Descansar en casa. Es lo único que quita el cansancio.',
  'Spend a day drilling with the company at the camp; three days make them steady in the line.': 'Entrenar un día con la compañía. Con tres días están listos para mantenerse firmes en la batalla.',
  'Spend a day out for the mess, bringing beef and corn in to the camp.': 'Pasar un día trayendo carne y maíz al campamento.',
  'Stand a watch on the picket round the camp, where men riding in bring word.': 'Hacer guardia alrededor del campamento, donde llegan hombres a caballo con noticias.',
  'Ride out with the scouts for a day to find the enemy, which wants a horse and can bring them back hurt.': 'Salir un día con los exploradores a buscar al enemigo. Hace falta un caballo, y puede volver herido.',
  'Cook at the mess fire; the mess feeds whoever does its work, so none of his own food is eaten today.': 'Cocinar para la tropa. Le dan de comer, así que hoy no gasta su propia comida.',
  'Cut firewood for the mess fires; the mess feeds whoever does its work, so none of his own food is eaten today.': 'Cortar leña para la tropa. Le dan de comer, así que hoy no gasta su propia comida.',
  'Mould bullets from the militia’s lead, with its powder: more powder and ball, none from home.': 'Hacer balas con el plomo y la pólvora de la milicia. No gasta nada de la casa.',
  'Put up a shelter of brush with his blanket over it, so a norther does not find him under the sky.': 'Hacer un refugio con ramas y su cobija, para no pasar frío cuando sople el viento del norte.',
  'Buy meal and dried beef in the town with a real of the family’s coin, for his pack.': 'Comprar harina de maíz y carne seca en el pueblo con un real de la familia.',
  'Go out with the rifle after a deer for his pack; it takes a round, and he may come back with nothing.': 'Salir con el rifle a cazar un venado. Gasta un tiro, y puede volver sin nada.',
  'Work a day for hire in the town for half a real, paid to the family when it comes to a real.': 'Trabajar un día en el pueblo por medio real. La familia lo recibe cuando junta un real.',
  'Work a day at a house in the town for his meals and a bed, at a quarter of a real a day.': 'Trabajar un día en una casa del pueblo por comida, cama y un cuarto de real.',
  'Let them have the rest of the day to themselves at whatever play they choose, which makes nothing and is the point of it.': 'Dejarlos jugar a lo que quieran el resto del día. No produce nada, y para eso es.',
  'Let them gallop a stick horse up and down the yard for the rest of the day.': 'Dejarlos galopar en un caballito de palo por el patio.',
  'Let them sit by the house with a corn-husk doll and keep house for it.': 'Dejarlos jugar a la casita con una muñeca de hoja de maíz.',
  'Let them run at tag about the yard with the other children.': 'Dejarlos jugar a las traes en el patio con los otros niños.',
  'Let them play hide-and-seek behind the house and the woodpile.': 'Dejarlos jugar a las escondidas detrás de la casa y la leña.',
  'Let them make a toy ox cart with a stick axle and two hard biscuits for wheels.': 'Dejarlos hacer una carretita con un palito y dos galletas duras como ruedas.',
  'Let them drive an old barrel hoop down the lane with a stick and back.': 'Dejarlos rodar un aro viejo de barril con un palo.',
  'Let them kneel in the dirt at marbles and knucklebones.': 'Dejarlos jugar a las canicas y a las tabas en la tierra.',
  'Send them out to scatter a handful of corn for the hens.': 'Echarles un puñado de maíz a las gallinas.',
  'Stop what they are doing and come away; what is already done stays done.': 'Dejar lo que está haciendo. Lo que ya se hizo no se pierde.',

  // ---- choosing a place, a house, a way of going, a job to keep
  'Tap a place inside the dashed line, or press a suggested one, to look it over.': 'Toca un lugar dentro de la línea punteada, o presiona uno sugerido, para verlo.',
  'The wagon has not reached the land yet.': 'La carreta todavía no llega a la tierra.',
  Later: 'Más tarde', 'Choose now': 'Elegir ahora', 'The story is told.': 'La historia ya terminó.',
  'Pick a house first. Then you choose where on your land it stands.': 'Primero elige una casa. Después eliges dónde ponerla en tu tierra.',
  'Your land is not on the screen.': 'Tu tierra no está en la pantalla.', 'Go to your land': 'Ir a tu tierra', 'Set the house here': 'Poner la casa aquí', 'Suggested places': 'Lugares sugeridos',
  'Or move the map with the arrow keys and press Enter for the spot in its middle.': 'O mueve el mapa con las flechas y presiona Enter para elegir el centro.',
  'Round-log cabin': 'Cabaña de troncos redondos', 'Hewn-log cabin': 'Cabaña de troncos labrados', 'Dog-run house': 'Casa de dos cuartos con pasillo abierto', 'Saddlebag house': 'Casa de dos cuartos con chimenea en medio',
  'It wants a broadaxe, and there is none in the house.': 'Hace falta un hacha ancha, y no hay una en la casa.', 'Doing this now.': 'Lo está haciendo ahora.', 'There is no powder and lead in the house.': 'No hay pólvora ni plomo en la casa.',
  'Tap a place on your land, inside the dashed line, to see what game there is there.': 'Toca un lugar de tu tierra, dentro de la línea punteada, para ver qué animales hay.',
  'They do it over and over until you change it.': 'Lo hacen una y otra vez hasta que lo cambies.', 'Must wait: Choose where the house will stand first.': 'Tiene que esperar: primero elige dónde va la casa.',
  'Plant the field and bring in the crop': 'Sembrar y recoger la cosecha', 'Not now': 'Ahora no', Cancel: 'Cancelar', 'On the horse (quickest)': 'A caballo (lo más rápido)', 'On the horse': 'A caballo', 'On foot': 'A pie',
  'On foot (quickest)': 'A pie (lo más rápido)', 'With the ox and wagon': 'Con el buey y la carreta', 'With the ox and wagon (quickest)': 'Con el buey y la carreta (lo más rápido)', 'With the ox and cart': 'Con el buey y la carreta pequeña',
  'Hardly tiring.': 'Casi no cansa.', 'Tiring: every mile is on their legs.': 'Cansa: caminan cada milla.', 'Half as tiring as walking.': 'Cansa la mitad que caminar.',
  'Nothing is on the list yet.': 'La lista todavía está vacía.', 'Your list is empty': 'Tu lista está vacía', 'This person cannot work.': 'Esta persona no puede trabajar.', 'This person cannot act.': 'Esta persona no puede hacer nada ahora.',

  // ---- a call, a question, a message
  'Who goes?': '¿Quién va?', 'A call to arms': 'Un llamado a las armas', 'A rider has stopped to speak': 'Un mensajero se detuvo a hablar', 'Listen to the rider': 'Escuchar al mensajero', 'Choose who goes': 'Elegir quién va',
  'Next message': 'Siguiente mensaje', 'Send them': 'Enviarlos', 'Stay home': 'Quedarse en casa', 'Keep what the family has': 'Guardar lo que tiene la familia', 'Leave for the east': 'Salir hacia el este',
  'Nothing is sent. The family keeps its food, its powder and its horse.': 'No se manda nada. La familia guarda su comida, su pólvora y su caballo.',
  'Your family can choose. No answer in a few minutes, and nothing is done.': 'Tu familia puede elegir. Si no respondes en unos minutos, no se hace nada.',
  'Your family can choose how to respond. If nobody answers within a few minutes, the call lapses and nobody from the family turns out. The minutes do not run while the class is paused.':
    'Tu familia puede elegir qué hacer. Si nadie responde en unos minutos, se acaba el plazo y nadie de la familia va. El tiempo no corre cuando la clase está en pausa.',
  'Send the horse': 'Mandar el caballo', 'Buy powder and lead': 'Comprar pólvora y plomo', 'Sell him corn': 'Venderle maíz', 'Send him on': 'Dejarlo seguir', 'The family buys and sells nothing.': 'La familia no compra ni vende nada.',
  'Ask what you like, then press Done. Nothing said is lost when the rider goes on.': 'Pregunta lo que quieras y luego presiona Done (listo). No se pierde nada de lo que dijo.',
  'Someone in your family died.': 'Murió alguien de tu familia.', 'Got it': 'Entendido', 'Tips you have seen': 'Consejos que ya viste',

  // ---- joining
  'Your family begins here. Enter the class code your teacher gave you.': 'Tu familia empieza aquí. Escribe el código de la clase que te dio tu maestro o maestra.',
  'I was already in this class': 'Ya estaba en esta clase', 'I already have a family key': 'Ya tengo una clave de familia', 'I am joining for the first time': 'Es mi primera vez',
  "Class code, from your teacher's screen": 'Código de la clase, en la pantalla de tu maestro o maestra', 'First name and last initial': 'Nombre e inicial del apellido', 'Class code': 'Código de la clase', 'Family key': 'Clave de familia',
  Join: 'Entrar', 'Show the names': 'Mostrar los nombres', 'Rejoin my family': 'Volver a mi familia',
  'Join the story.': 'Entra en la historia.', 'Find your name.': 'Busca tu nombre.', 'Welcome back.': 'Qué bueno que volviste.', 'I have written it down': 'Ya la escribí',
  'Write this down.': 'Escribe esto en un papel.',
});

const people = '([\\p{Lu}][\\p{L}’\'-]*(?: [\\p{Lu}][\\p{L}’\'-]*)*)';
/** Lines with a name or a number in them: the English as a pattern, and the Spanish with what it caught. */
export const SPANISH_PATTERNS = Object.freeze([
  [`^Pick a house for (\\d+)$`, 'Elige una casa para $1'],
  [`^(\\d+) of (\\d+)$`, '$1 de $2'],
  [`^${people} has died\.$`, '$1 ha muerto.'],
  [`^${people} has been taken prisoner\.$`, '$1 ha caído prisionero o prisionera.'],
  [`^${people} is on the road\. On auto, this is remembered and done when it can be; until then they work about the place\.$`, '$1 va en camino. En automático, esto se recuerda y se hace cuando se pueda; mientras tanto trabaja en la granja.'],
  [`^Ask ${people} to…$`, 'Pídele a $1 que…'],
  [`^What should ${people} keep doing\\?$`, '¿Qué debe seguir haciendo $1?'],
  [`^How will ${people} go\\?$`, '¿Cómo irá $1?'],
  [`^Send ${people}$`, 'Enviar a $1'],
  [`^Where ${people} hunts$`, 'Dónde caza $1'],
  [`^What ${people} plants$`, 'Qué siembra $1'],
  [`^${people} is starving$`, '$1 se muere de hambre'],
  [`^${people} is too young to be sent\\.$`, '$1 es muy joven para ir.'],
  [`^There is no work ${people} can be kept at just now\\.$`, 'Ahora no hay un trabajo que $1 pueda seguir haciendo.'],
  [`^${people} has met a messenger\\. Listen to learn what they carry\\.$`, '$1 se encontró con un mensajero. Escúchalo para saber qué noticias trae.'],
  [`^${people} can answer what the family is being asked\\.$`, '$1 puede responder lo que le preguntan a la familia.'],
  [`^About (\\d+) min left to answer\\.$`, 'Quedan unos $1 minutos para responder.'],
  [`^About (\\d+)s left to find food\\.$`, 'Quedan unos $1 segundos para encontrar comida.'],
  [`^(\\d+) logs · 1 day · beds for (\\d+)$`, '$1 troncos · 1 día de trabajo · camas para $2'],
  [`^(\\d+) logs · (.+?) days? · beds for (\\d+)$`, '$1 troncos · $2 días de trabajo · camas para $3'],
  [`^No logs · half a day’s work · beds for (\\d+)$`, 'Sin troncos · medio día de trabajo · camas para $1'],
  [`^Send (\\d+) food$`, 'Mandar $1 de comida'], [`^Send (\\d+) powder$`, 'Mandar $1 de pólvora'],
  [`^(\\d+) miles an hour · about (\\d+) hours there · carries (\\d+)$`, '$1 millas por hora · unas $2 horas de ida · lleva $3'],
  [`^What should ${people} buy or sell in (.+?)\\? Choose before they go; they do it at the shops and bring it home\\.$`, '¿Qué debe comprar o vender $1 en $2? Elige antes de que se vaya; lo hace en las tiendas y lo trae a casa.'],
]);
