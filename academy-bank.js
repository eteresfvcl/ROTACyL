/* ROTACyL · Original learning scenarios, not a reproduction of official casebooks.
   Every answer is scoped to the indicated edition. No competition overrides inferred. */
(function(g){
 'use strict';
 const sources={
 fivb:{name:'Reglas FIVB',edition:'2025–2028',url:'https://www.fivb.com/wp-content/uploads/2025/01/FIVB-Volleyball_Rules2025_2028-SP-v02.pdf',scope:'Voleibol 6×6 · reglas generales'},
 mini:{name:'Reglas RFEVB alevín / benjamín',edition:'21/07/2026',url:'https://esvoley.es/media/cwpehdcq/reglas-de-juego_categor%C3%ADa-alev%C3%ADn-y-benjam%C3%ADn.pdf',scope:'Minivóley · normativa nacional, no autonómica'},
 fvcl:{name:'Normas específicas FVCL',edition:'2026/27 · documento aportado',url:'docs/normativa/fvcl-especificas-2026-27.pdf',scope:'Castilla y León · competición autonómica'}
 };
 const topics=[
 ['rotation','Rotaciones','↻','fivb'],['sub','Sustituciones','⇄','fivb'],['libero','Líbero','L','fivb'],['conduct','Conducta y demoras','!','fivb'],['ball','Acciones de juego','●','fivb'],['net','Red, ataque y bloqueo','▦','fivb'],['procedure','Procedimientos','✓','fivb'],['mini','Minivóley RFEVB','4','mini'],['fvcl','Normativa FVCL','CyL','fvcl']
 ].map(([id,name,icon,source])=>({id,name,icon,source}));
 const questions=[];
 function add(topic,rows){const source=topics.find(t=>t.id===topic).source;rows.forEach(([rule,prompt,correct,b,c,explanation],i)=>questions.push({id:topic+'-'+(i+1),topic,source,rule,prompt,options:[correct,b,c],correct:0,explanation}));}
 add('rotation',[
 ['7.4.1','En la hoja de rotación, ¿qué zona corresponde al zaguero derecho?','Zona 1','Zona 2','Zona 5','La zona de saque se asocia a la posición 1, atrás a la derecha.'],
 ['7.4.1','¿Qué zona ocupa el delantero central en la numeración reglamentaria?','Zona 3','Zona 6','Zona 4','La primera línea se numera 4, 3 y 2, de izquierda a derecha.'],
 ['7.6.2','El equipo receptor gana la jugada. ¿Cómo rota antes de sacar?','Una posición en sentido horario','Una posición en sentido antihorario','No rota','El jugador de zona 2 pasa a zona 1 para servir; los demás siguen el mismo ciclo.'],
 ['7.4','Al golpear el saque, los jugadores del equipo sacador están dentro de su campo pero intercambiados. ¿Es falta de posición solo por ese intercambio?','No, según la edición general FIVB 2025–2028','Sí, siempre','Solo si el colocador está atrás','Esta edición libera la disposición del equipo que sirve, salvo el sacador; el orden de saque sigue siendo obligatorio.'],
 ['7.4','¿En qué instante se comprueba la posición del equipo receptor?','En el golpe de saque','En el silbato de autorización','Cuando el balón supera la red','La comprobación se hace en el momento del contacto del sacador.'],
 ['7.4.4','Tras el golpe de saque, dos receptores cambian de sitio. ¿Pueden hacerlo?','Sí, respetando las demás reglas','No, hasta terminar la jugada','Solo durante un cambio','Pueden desplazarse después del servicio; su condición de delantero o zaguero no cambia.'],
 ['7.5.4','Se confirma una falta de posición de recepción. ¿Qué corresponde?','Punto y saque al contrario y corregir las posiciones','Repetir sin corregir','Solo advertir','La falta da lugar a pérdida de la jugada y rectificación de la disposición.'],
 ['7.7','Un jugador distinto del que tenía el turno realiza el saque. ¿Qué tipo de infracción es?','Falta de rotación','Falta de ataque','Demora del entrenador','El orden de servicio viene fijado por la formación inicial.']
 ]);
 add('sub',[
 ['15.6.1','Un titular ha salido y desea regresar mediante sustitución ordinaria. ¿A dónde puede volver?','A su puesto original','A cualquier zona de la rotación inicial','Al puesto de otro titular','El regreso ordinario del titular está limitado a su propia plaza inicial.'],
 ['15.6.2','Un suplente entró por el dorsal 8. ¿Quién puede reemplazarlo de forma ordinaria en ese set?','El propio dorsal 8','Cualquier suplente','El capitán, aunque sea otro jugador','La pareja de sustitución ordinaria queda vinculada durante ese set.'],
 ['15.2.2','Un entrenador quiere efectuar dos sustituciones a la vez en una interrupción legal. ¿Puede pedirlas juntas?','Sí, si ambas son reglamentarias','No, siempre necesita dos jugadas','Solo en el quinto set','La solicitud múltiple está permitida dentro de una misma interrupción.'],
 ['15.2.3','Tras una sustitución ordinaria, el mismo equipo solicita otra ordinaria separada sin una jugada completada. ¿Procede?','No, salvo las excepciones reglamentarias de sustitución forzada','Sí, si quedan cambios','Sí, si se cambia otro dorsal','Las solicitudes independientes del mismo equipo requieren una jugada completada entre ellas, salvo las excepciones expresas.'],
 ['15.3.2','Antes de comenzar un set, se realiza una sustitución legal de la alineación entregada. ¿Se contabiliza?','Sí, en ese set','No, es gratis','Se carga al set anterior','El trámite cuenta como sustitución ordinaria del set que va a comenzar.'],
 ['15.10.1','¿Por dónde debe acceder el suplente para una sustitución ordinaria?','La zona de sustitución','La esquina de saque','Cualquier punto de la línea de fondo','Hay un espacio de entrada y salida previsto para que el equipo arbitral pueda controlar el trámite.'],
 ['15.9.2','Se detecta una sustitución ilegal después de haber reanudado el juego. ¿Se deja al jugador en pista?','No, debe corregirse y aplicarse las consecuencias reglamentarias','Sí, hasta el siguiente set','Sí, si el rival lo acepta','La infracción implica rectificación y consecuencias en el tanteo según la regla 15.9.2.'],
 ['15.3.1','El entrenador está presente y ejerce sus funciones. ¿Puede un suplente pedir por su cuenta una interrupción regular?','No','Sí, desde el banquillo','Sí, si es el jugador más veterano','La solicitud corresponde a las personas expresamente autorizadas por la regla.']
 ]);
 add('libero',[
 ['19.3.1.1','¿En qué línea puede actuar el líbero como reemplazo?','Zaguera','Delantera','Ambas sin limitaciones','Su papel reglamentario es el de jugador de defensa en posiciones zagueras.'],
 ['19.3.2.1','Un líbero entra por un zaguero. ¿Consume una sustitución ordinaria?','No','Sí','Solo si entra por segunda vez','El reemplazo de líbero tiene un régimen distinto al de los cambios ordinarios.'],
 ['19.3.1.3','En las reglas generales FIVB, ¿puede sacar el líbero?','No','Sí, una vez por set','Sí, si reemplaza al capitán','El servicio no está entre las acciones permitidas al líbero en esta normativa.'],
 ['19.3.1.3','El líbero intenta bloquear, aunque no llegue a tocar el balón. ¿Está permitido?','No','Sí, porque no hay contacto','Sí, si salta desde atrás','Incluso el intento de bloqueo está prohibido para el líbero.'],
 ['19.3.1.2','El líbero completa un ataque con el balón totalmente por encima de la red. ¿Influye que esté fuera de la zona delantera?','No; el ataque descrito es ilegal','Sí, desde atrás siempre es válido','Solo es ilegal si toca la red','La limitación de altura del ataque del líbero se aplica desde cualquier lugar.'],
 ['19.3.1.4','El líbero coloca de dedos en zona delantera y un compañero culmina por encima de la red. ¿Es legal?','No','Sí, porque no remata el líbero','Sí, si el atacante es delantero','La restricción afecta a la culminación del ataque tras ese pase del líbero.'],
 ['19.3.1.4','El líbero da el mismo pase de dedos desde fuera de su zona delantera. ¿Existe esa restricción específica al ataque posterior?','No','Sí, en todos sus pases de dedos','Solo desaparece si el ataque es de zaguero','El origen del pase distingue las dos situaciones de la regla. Se aplican las demás restricciones del ataque.'],
 ['19.2','¿Qué característica visual debe distinguir la equipación del líbero?','Contraste claro respecto al resto del equipo','El mismo color principal sin diferencia','Un dorsal obligatoriamente par','La indumentaria diferenciada permite reconocer de inmediato a quien actúa como líbero.']
 ]);
 add('conduct',[
 ['21.6','Se muestra una amarilla por conducta incorrecta menor. ¿Se concede automáticamente un punto al rival?','No','Sí','Solo si el marcador está empatado','La amonestación de conducta no es un castigo con punto.'],
 ['21.3.1','Se sanciona una primera conducta grosera con roja. ¿Qué efecto tiene?','Punto y servicio para el contrario','Únicamente amonestación verbal','Expulsión automática de todo el partido','La roja de castigo modifica el tanteo y el derecho de saque.'],
 ['21.6','El árbitro muestra roja y amarilla juntas. ¿Qué indica?','Expulsión','Descalificación','Amonestación simple','La presentación conjunta indica que el sancionado no participa durante el resto del set.'],
 ['21.6','Roja y amarilla se muestran separadas. ¿Qué indica?','Descalificación','Expulsión del set','Tiempo de descanso','La descalificación impide seguir participando en todo el partido.'],
 ['16.2.2','Un equipo incurre en su primera demora del partido. ¿Qué medida procede?','Amonestación por demora','Castigo con punto desde el primer caso','Expulsión del capitán','La primera demora se distingue de las posteriores.'],
 ['16.2.3','El mismo equipo ya fue amonestado por demora en otro set y vuelve a demorar. ¿Qué procede?','Castigo por demora: punto y servicio al rival','Otra primera amonestación','No hay consecuencia en el nuevo set','La cuenta de demoras es de equipo y se mantiene durante todo el encuentro.'],
 ['21.4.1','¿Se reinicia la escala individual de conducta al comenzar cada set?','No','Sí','Solo en el desempate','Las sanciones individuales tienen alcance durante el partido completo.'],
 ['21.3.2.1','Un jugador es expulsado en el segundo set. ¿La expulsión por sí sola impide participar en todo el encuentro?','No; se refiere al resto de ese set','Sí, siempre','No; puede volver en la siguiente jugada','La expulsión se distingue de la descalificación.']
 ]);
 add('ball',[
 ['8.3','El balón toca una parte de la línea lateral al caer. ¿Dentro o fuera?','Dentro','Fuera','Repetición','Las líneas forman parte del terreno válido.'],
 ['8.4','El balón cae totalmente más allá de la línea de fondo, sin contacto previo del rival. ¿Dentro o fuera?','Fuera','Dentro','Repetición','No ha tocado el campo ni ninguna de sus líneas.'],
 ['9.1','Sin contacto de bloqueo, un equipo da cuatro golpes separados antes de devolver el balón. ¿Qué decisión corresponde?','Falta de cuatro toques','Juego válido','Repetir','El límite ordinario es de tres contactos por equipo.'],
 ['14.4.1','Un bloqueo toca el balón y este sigue en el propio campo. ¿Cuántos contactos de equipo quedan disponibles?','Tres','Dos','Uno','El contacto del bloqueo no consume uno de los tres golpes ordinarios.'],
 ['14.4.2','¿Puede quien acaba de bloquear realizar el primer toque de equipo posterior?','Sí','No, sería doble contacto siempre','Solo si es el colocador','El primer contacto tras el bloqueo puede ser del propio bloqueador.'],
 ['9.2.1','Un jugador salva el balón con el pie, con un contacto limpio. ¿Es falta por la parte del cuerpo utilizada?','No','Sí','Solo se admite en el primer set','El balón puede tocar distintas partes del cuerpo.'],
 ['9.2.2','Un jugador atrapa el balón y luego lo lanza en lugar de golpearlo. ¿Es válido?','No','Sí, si emplea una mano','Sí, si es el primer contacto','Atrapar y lanzar no es un contacto permitido.'],
 ['10.2','El balón roza la red al cruzarla legalmente por el espacio de paso. ¿Se sanciona solo por ese roce?','No','Sí, siempre','Se ordena repetir','El contacto con la red no convierte por sí solo el balón en falta.']
 ]);
 add('net',[
 ['11.3.1','Un atacante toca la red entre antenas durante su aterrizaje, todavía en la acción. ¿Es falta?','Sí','No, porque ya golpeó','Solo si la red se rompe','El aterrizaje forma parte de la acción de jugar el balón.'],
 ['11.3.3','Un remate empuja la red contra un contrario que no la toca voluntariamente ni interfiere. ¿Es falta de ese contrario?','No','Sí','Se repite siempre','El balón que desplaza la red contra alguien no genera por sí mismo infracción de ese jugador.'],
 ['11.4.3','Un jugador introduce completamente el pie en el campo contrario bajo la red. ¿Es falta?','Sí','No, si no hay contacto','Solo si toca simultáneamente la red','La penetración completa del pie en el campo contrario está prohibida.'],
 ['13.2.2','Un zaguero salta desde detrás de la línea de ataque sin pisarla, remata y aterriza delante. ¿Es falta solo por aterrizar delante?','No','Sí','Solo si el balón cruza la red','Es relevante el lugar de despegue, no únicamente dónde aterriza.'],
 ['13.3.3','Un zaguero culmina un ataque desde zona delantera con el balón completamente por encima de la red. ¿Es válido?','No','Sí','Solo si lo hace de dedos','Se cumplen los elementos de la falta de ataque de zaguero.'],
 ['14.5','Un delantero bloquea directamente el saque contrario. ¿Es válido?','No','Sí','Solo si lo hace sin saltar','El bloqueo del servicio contrario no está permitido.'],
 ['14.6.2','Un zaguero participa en un bloqueo colectivo completado. ¿Qué decisión corresponde?','Falta de bloqueo','Juego válido','Repetir','La participación de zagueros en un bloqueo completado es ilegal.'],
 ['11.3.2','Un jugador toca el poste fuera de las antenas sin interferir en el juego. ¿Es falta solo por ese contacto?','No','Sí','Siempre se repite','El contacto exterior sin interferencia se distingue del contacto ilegal en la red.']
 ]);
 add('procedure',[
 ['6.2','En un set ordinario de 6×6, el tanteo llega a 25–24. ¿Termina?','No','Sí','Solo si lo acepta el otro equipo','En la regla general no basta un punto de diferencia para ganar el set.'],
 ['6.3.2','En el quinto set de un encuentro general al mejor de cinco, ¿cuál es el tanteo objetivo inicial?','15','21','25','El set decisivo se juega a un objetivo inicial menor, con dos puntos de diferencia.'],
 ['18.2.2','En el set decisivo general, un equipo llega primero al punto 8. ¿Qué procede?','Cambiar los campos','Acabar el set','Pedir obligatoriamente tiempo muerto','El cambio de lado se produce al alcanzar ese tanteo.'],
 ['15.4.1','¿Cuándo se solicita normalmente un tiempo de descanso?','Con el balón fuera de juego, antes de autorizar el saque','Mientras el saque está en el aire','Durante el remate contrario','La solicitud se tramita durante la interrupción reglamentaria.'],
 ['15.4.1','¿Cuánto dura un tiempo de descanso ordinario según las reglas generales?','30 segundos','90 segundos','3 minutos','La regla general fija medio minuto, salvo ajustes autorizados para determinadas competiciones.'],
 ['17.2','Un objeto ajeno al partido entra en la pista e interfiere claramente con la jugada. ¿Qué se hace?','Detener y repetir la jugada','Dar el punto al sacador','Dar el punto al receptor','Una interferencia externa justifica la repetición.'],
 ['12.4.4','En 6×6 general, ¿cuánto tiempo tiene el sacador tras la autorización?','8 segundos','5 segundos','15 segundos','La ejecución debe producirse dentro del plazo de ocho segundos.'],
 ['12.1.1','¿Cómo se determina quién empieza a servir en el quinto set general?','Mediante un nuevo sorteo','Siempre el local','El ganador del cuarto set','El set decisivo tiene un nuevo sorteo de conformidad con la regla.']
 ]);
 add('mini',[
 ['7.1','En la normativa RFEVB de minivóley, ¿dónde se fija el sistema de puntuación de cada evento?','En sus normas específicas de competición','Siempre en la regla FIVB de 25 puntos','Lo decide cada árbitro','El documento nacional remite el tanteo a la regulación propia del evento.'],
 ['8.3','Según las reglas RFEVB de alevín y benjamín, ¿cuánto dura el calentamiento conjunto previo?','5 minutos','15 minutos','30 segundos','Se establece un periodo compartido de cinco minutos.'],
 ['8.5','En un partido al mejor de tres sets bajo estas reglas, ¿qué sucede al comienzo del tercero?','Se realiza otro sorteo','Saca siempre el local','Saca quien ganó el segundo','Se determina de nuevo la elección de saque, recepción o campo.'],
 ['9.2','En el minivóley RFEVB, el sacador pisa la línea de fondo antes de efectuar el servicio. ¿Es correcto?','No','Sí, siempre','Solo si tiene menos de diez años','La zona de servicio queda detrás del límite de fondo.'],
 ['12.5–12.6','Un equipo comete por despiste su primera incorrección de rotación, sin ventaja deliberada. ¿Qué criterio aplica el árbitro en estas reglas?','Avisar y corregir con finalidad formativa','Aplicar sin aviso un castigo automático','Expulsar al entrenador','La orientación pedagógica prioriza la corrección; las reincidencias o acciones deliberadas pueden sancionarse tras advertencia.'],
 ['13.1','¿Cuántos tiempos de descanso por set prevén estas reglas nacionales de minivóley?','Dos','Uno','Tres','Los tiempos previstos son dos por equipo, de medio minuto.'],
 ['14.2','Un participante no comprende la falta señalada. ¿Qué puede hacer el árbitro?','Dar una explicación verbal breve','No puede hablar en ningún caso','Reiniciar el set','El arbitraje de estas edades tiene también una función educativa.'],
 ['14.4–14.6','Ante una actitud leve que necesita corregirse, ¿qué pauta indican estas reglas RFEVB?','Intervenir verbalmente, sin tarjeta','Mostrar directamente una roja','Aplicar la escala FIVB sin adaptación','La actuación ordinaria es verbal; las situaciones extremas tienen tratamiento específico.']
 ]);
 add('fvcl',[
 ['CREACL, normativa de aplicación · pág. 18','En la liga regular autonómica alevín 2026/27, un equipo gana los dos primeros sets. ¿Debe jugarse el tercero?','Sí, se disputan los tres','No, acaba el partido','Solo si lo pide el perdedor','La norma específica exige disputar los tres parciales, aunque el ganador ya esté decidido.'],
 ['CREBCL, normativa de aplicación · pág. 21','En la liga regular autonómica benjamín 2026/27, ¿a qué objetivo de puntos se juega el tercer parcial?','25','15','21','La norma autonómica fija 25 puntos en los tres sets de este formato. No debe confundirse con un desempate general FIVB.'],
 ['CREACL, normativa de aplicación · pág. 18','En el formato autonómico alevín descrito, ¿cuántos puntos de clasificación recibe el equipo vencedor del encuentro?','Dos','Tres','Uno','El documento específico fija dos puntos de clasificación al ganador y uno al perdedor.'],
 ['CREBCL, normativa de aplicación · pág. 21','¿Es correcto aplicar automáticamente el formato de la Copa de España al regional benjamín FVCL?','No; se aplican las normas específicas de la competición autonómica','Sí, todas las competiciones son iguales','Solo si el rival está de acuerdo','Los formatos nacionales y autonómicos deben distinguirse. La RFEVB actúa supletoriamente cuando no contradice las normas aplicables.'],
 ['CREACL, fase final · pág. 20','Según el cuadro de fase final alevín de acceso al campeonato nacional, ¿qué equipos juegan la primera semifinal?','El primero y el cuarto de la liga regular','El primero y el segundo','El segundo y el tercero','El cuadro previsto cruza 1.º con 4.º y 2.º con 3.º.'],
 ['Generales, comunicación de resultados y remisión de actas · pág. 11','Hay un delegado de la FVCL expresamente designado en el partido. Al acabar, ¿a quién entrega el primer árbitro el acta?','A ese responsable federativo','A cualquiera de los entrenadores','Se queda con ella sin comunicar nada','El delegado designado es el destinatario establecido por las normas generales.'],
 ['Generales, comunicación de resultados y remisión de actas · pág. 11','No hay delegado federativo. ¿Cuándo debe comunicar el árbitro el resultado a la FVCL?','Al finalizar el encuentro, sin demora','Al acabar la jornada siguiente','Únicamente si lo solicita el rival','La norma general exige comunicación inmediata y posterior remisión del acta original por el procedimiento indicado.'],
 ['Generales, comunicación de resultados y remisión de actas · pág. 11','Si no hay delegado, ¿la comunicación del resultado mediante una fotografía completa del acta elimina la obligación de remitir el original?','No','Sí, siempre','Solo los resultados por mensajes eliminan esa obligación','La comunicación inmediata del resultado y la remisión del acta original son trámites distintos en el documento aportado.']
 ]);
 for(const q of questions.filter(q=>q.topic==='fvcl'&&q.rule.startsWith('Generales')))q.doc='docs/normativa/fvcl-actas-2026-27.pdf';
 const docs=[
 {id:'fivb',name:'Reglas oficiales de voleibol',edition:'FIVB · 2025–2028 · Español',url:sources.fivb.url,tags:'saque rotación red bloqueo ataque líbero sustituciones sanciones procedimientos posiciones',status:'Edición general'},
 {id:'cases',name:'Casos prácticos y directrices',edition:'FIVB · documentación arbitral (2024)',url:'https://www.fivb.com/inside-fivb/refereeing/reports-documents/',tags:'casebook interpretación señales instrucciones anotador',status:'Edición anterior: contrastar con reglas actuales'},
 {id:'national',name:'Normativa y circulares nacionales',edition:'RFEVB · temporada 2026/27',url:'https://esvoley.es/voleibol/normativa',tags:'competición normas bases circular cambios campeonatos copa',status:'Consultar versión del evento'},
 {id:'mini',name:'Reglas nacionales de minivóley',edition:'RFEVB · 21/07/2026 · Alevín / Benjamín',url:sources.mini.url,tags:'minivóley alevín benjamín rotación formación cambios',status:'No sustituye la normativa autonómica'},
 {id:'fvcl',name:'Normas específicas de competición FVCL',edition:'FVCL · 2026/27',url:sources.fvcl.url,tags:'castilla león normativa territorial competición clubes bases infantil cadete alevín benjamín 25 puntos',status:'Documento aportado · consultar posibles circulares posteriores'},
 {id:'fvcl-actas',name:'Normas generales FVCL · resultados y actas',edition:'FVCL · 2026/27 · extracto de pág. 11',url:'docs/normativa/fvcl-actas-2026-27.pdf',tags:'castilla leon acta resultado delegado comunicación',status:'Página de consulta extraída del documento aportado'},
 {id:'fvcl-web',name:'Competiciones FVCL',edition:'Federación de Castilla y León',url:'https://fvcl.es/es/tournaments',tags:'castilla león normativa territorial competición clubes bases',status:'Consultar calendario y novedades'}
 ];
 const api={version:'2026-12-29.1',sources,topics,questions,docs};g.RotaAcademyBank=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
