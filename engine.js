/* ROTACyL · Dirección Técnica FVCL */
(function(g){
const E={}, clone=x=>JSON.parse(JSON.stringify(x)), other=t=>t==='A'?'B':'A';
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
const validNum=n=>Number.isInteger(n)&&n>=1&&n<=99;
const color=c=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c);
const teamKey=t=>['A','B'].includes(t);
const unique=a=>new Set(a).size===a.length;
E.other=other;E.clone=clone;
// Catálogo FVCL, temporada 2026/27 (nombres oficiales facilitados por Dirección Técnica).
E.competitionGroups=[
 ['Sénior',[
  'Liga de Segunda División Femenina Oro',
  'Liga de Segunda División Femenina Plata',
  'Liga de Segunda División Masculina'
 ]],
 ['Junior',[
  'Campeonato Junior Femenino de Castilla y León',
  'Campeonato Junior Masculino de Castilla y León'
 ]],
 ['Juvenil',[
  'CRE Juvenil Femenino Liga Oro',
  'CRE Juvenil Femenino Liga Plata',
  'CRE Juvenil Masculino'
 ]],
 ['Cadete',[
  'CRE Cadete Femenino Liga Oro',
  'CRE Cadete Femenino Liga Plata',
  'CRE Cadete Femenino Liga Bronce',
  'CRE Cadete Masculino'
 ]],
 ['Infantil',[
  'CRE Infantil Femenino Liga Oro',
  'CRE Infantil Femenino Liga Plata',
  'CRE Infantil Femenino Liga Bronce',
  'CRE Infantil Masculino'
 ]],
 ['Alevín',[
  'CRE Alevín Femenino Liga Oro',
  'CRE Alevín Femenino Liga Plata',
  'CRE Alevín Masculino'
 ]],
 ['Benjamín',[
  'CRE Benjamín Femenino',
  'CRE Benjamín Masculino'
 ]],
 ['Otros',['Copa de España','Amistoso']]
];
E.competitionTeams={
  "Liga de Segunda División Femenina Oro": [
    "AULE",
    "C.V. Palencia",
    "Cañada Real Sporting Santo Domingo",
    "Club Voleibol Burgos - Universidad de Burgos",
    "CV Muralla de Ávila",
    "Maristas Inmaculada",
    "Río Duero Soria",
    "VCV Maria Molina"
  ],
  "Liga de Segunda División Femenina Plata": [
    "Agustinas Valladolid",
    "Apostolado",
    "C.D. San José",
    "C.D. Segovoley",
    "C.V. Salamanca",
    "Lourdes Stella",
    "Pegamo Abanto",
    "USAL Voley Ávila"
  ],
  "Liga de Segunda División Masculina": [
    "AULE",
    "C. D. Segovoley",
    "Club Deportivo Voleibol Salamanca",
    "Club Voleibol Burgos - Universidad de Burgos",
    "CV Muralla de Ávila",
    "Pegamo Abanto",
    "Río Duero Soria",
    "VCV Meseta"
  ],
  "Campeonato Junior Femenino de Castilla y León": [
    "C. D. San José",
    "Club Voleibol Burgos",
    "VCV"
  ],
  "Campeonato Junior Masculino de Castilla y León": [
    "Club Voleibol Burgos",
    "Río Duero Soria",
    "VCV Pucela"
  ],
  "CRE Juvenil Femenino Liga Oro": [
    "Agustinas Valladolid",
    "AULE",
    "C.D. San José Rojo",
    "C.D. Segovoley",
    "CDF Voleibol Ancares UVa",
    "Fundación Círculo Burgos",
    "Sporting Santo Domingo",
    "VCV Poniente"
  ],
  "CRE Juvenil Femenino Liga Plata": [
    "Apostolado",
    "Borja Moreno Electro Voley Ávila",
    "C.D. San José Blanco",
    "C.V. Palencia",
    "Club Deportivo Voleibol Salamanca",
    "Club Deportivol Abulense",
    "Club Voleibol Aranda",
    "CV Muralla de Ávila",
    "Maristas Burgos"
  ],
  "CRE Juvenil Masculino": [
    "AULE",
    "C.D. Segovoley",
    "C.V. Palencia",
    "Club Deportivo Voleibol Salamanca",
    "CV Muralla de Ávila",
    "Fundación Círculo Burgos",
    "Rio Duero Soria",
    "VCV Campo Grande"
  ],
  "CRE Cadete Femenino Liga Oro": [
    "AULE",
    "C.D. San Jose Rojo",
    "C.D. Segovoley",
    "CDF Voleibol Ancares UVa",
    "Ingeniería Fraile VCV Pisuerga",
    "Linecar Voleibol Ponferrada",
    "Maristas Burgos A",
    "Maristas Inmaculada A",
    "Rio Duero Soria",
    "Sporting Santo Domingo A"
  ],
  "CRE Cadete Femenino Liga Plata": [
    "C.D. Apostolado",
    "C.D. San Jose Blanco",
    "C.V. Palencia",
    "Club Voleibol Burgos",
    "CV Muralla de Ávila",
    "Lourdes Stella",
    "Maristas Burgos B",
    "Maristas Inmaculada B",
    "VCV Ferrari"
  ],
  "CRE Cadete Femenino Liga Bronce": [
    "Agustinas Valladolid Azul",
    "Agustinas Valladolid Blanco",
    "Grupo Andrés Voleibol Carbajosa",
    "Kerbest - C.D. Voleibol Abulense",
    "Lourdes Castella",
    "Opticalia Cuanda Voleibol Carbajosa",
    "Rubberb-Vulk - C.D. Voleibol Abulense",
    "Sporting Santo Domingo B",
    "Venta de Baños Voleibol A",
    "Venta de Baños Voleibol B"
  ],
  "CRE Cadete Masculino": [
    "AULe",
    "C.D. Palencia",
    "Club Voleibol Burgos",
    "CV Muralla de Ávila",
    "Rio Duero Sporting",
    "VCV Moreras",
    "VCV Rosaleda"
  ],
  "CRE Infantil Femenino Liga Oro": [
    "Agustinas Valladolid",
    "C.D. San José",
    "CDF Voleibol Ancares UVa",
    "La tetera azul voleibol Ponferrada",
    "Maristas Burgos A",
    "Maristas Inmaculada A",
    "Rio Duero Soria A",
    "Sporting Santo Domingo A",
    "VCV Castilla",
    "VCV Colón"
  ],
  "CRE Infantil Femenino Liga Plata": [
    "Apostolado",
    "AULE",
    "C.V. Palencia",
    "CV Muralla de Ávila Morado",
    "Lourdes Stella",
    "Maristas Burgos B",
    "Maristas Inmaculada B",
    "Sporting Santo Domingo C"
  ],
  "CRE Infantil Femenino Liga Bronce": [
    "C.D. Segovoley",
    "C.D. Voleibol Abulense",
    "CDV Rio Duero Soria B",
    "CDV Rio Duero Soria C",
    "Club Voleibol Burgos",
    "CV Muralla de Ávila Amarillo",
    "Óptica Damián - C.D. Voleibol Abulense",
    "Sporting Santo Domingo B",
    "Venta de Baños Voleibol"
  ],
  "CRE Infantil Masculino": [
    "Club Voleibol Burgos",
    "Rio Duero Sporting",
    "Sporting Río Duero A",
    "Sporting Río Duero B",
    "VCV Zorrilla"
  ],
  "CRE Alevín Femenino Liga Oro": [
    "Apostolado",
    "C. D. San José Rojo",
    "CDF Voleibol Ancares UVa",
    "Maristas Burgos",
    "Maristas Inmaculada A",
    "Río Duero Soria A",
    "Sporting Santo Domingo A",
    "Sporting Santo Domingo C",
    "VCV Ansúrez",
    "VCV Cervantes"
  ],
  "CRE Alevín Femenino Liga Plata": [
    "AULE Rojo",
    "AULE Verde",
    "C. D. San José Blanco",
    "C. D. San José Negro",
    "C. D. Voleibol Abulense",
    "CV Muralla de Ávila Amarillo",
    "CV Muralla de Ávila Morado",
    "Maristas Inmaculada B",
    "Maristas Inmaculada C",
    "Maristas Inmaculada D",
    "Óptica Damián - C. D. Voleibol Abulense",
    "Rio Duero Soria B",
    "Rio Duero Soria C",
    "Sporting Santo Domingo B",
    "Voleibol Venta de Baños A",
    "Voleibol Venta de Baños B",
    "Voleibol Venta de Baños C"
  ],
  "CRE Alevín Masculino": [
    "Club Voleibol Burgos",
    "CV Muralla de Ávila",
    "Rio Duero Sporting A",
    "Rio Duero Sporting B",
    "Sporting Río Duero A",
    "Sporting Río Duero B",
    "VCV Duero"
  ],
  "CRE Benjamín Femenino": [
    "Maristas Inmaculada A",
    "Maristas Inmaculada B",
    "Rio Duero Soria",
    "Sporting Santo Domingo A",
    "Sporting Santo Domingo B",
    "Sporting Santo Domingo C",
    "Voleibol Venta de Baños"
  ],
  "CRE Benjamín Masculino": [
    "Rio Duero Sporting",
    "Sporting Río Duero"
  ]
};
const copaTeams={
  "Copa de España 2026 · Benjamín masculino A": [],
  "Copa de España 2026 · Benjamín masculino Única": [],
  "Copa de España 2026 · Benjamín femenino A": [],
  "Copa de España 2026 · Alevín masculino A": [
    "Club Voleibol Paterna-Liceo Escorpiones",
    "CV LEGANÉS",
    "CV Textil Santanderina",
    "RIO DUERO SPORTING",
    "SPORTING RÍO DUERO",
    "VCV DUERO",
    "Wefferent Mintonette Almería"
  ],
  "Copa de España 2026 · Alevín femenino A": [
    "A. D. VOLEIBOL RIVAS VERDE",
    "ALARÓ VÒLEI JAIME NAVARRO",
    "ALARÓ VÒLEI JAIME NAVARRO 2",
    "CLUB VOLEIBOL ALCOBENDAS (1)",
    "CLUB VOLEIBOL TORRELAVEGA A",
    "CV Astillero A",
    "CV LEGANÉS A",
    "DSV SANT CUGAT A 1",
    "DSV SANT CUGAT NEGRE (2)",
    "EDM CARTES",
    "HEIDELBERG Alevín A Femenino",
    "HELEN DORON AL-BAYYANA",
    "Hukla CV Esplugues A",
    "INDESCAR ZARAGOZA",
    "La Cistérniga 015",
    "MARISTAS LA INMACULADA A",
    "Metrikamedia EECCVB",
    "RGC COVADONGA A",
    "RIO DUERO SORIA",
    "SAD RECUERDO",
    "SPORTING SANTO DOMINGO A",
    "VCV CERVANTES",
    "Voleibol Sant Just",
    "VP MADRID AMARILLO A C.E."
  ],
  "Copa de España 2026 · Alevín femenino B": [
    "A. D. VOLEIBOL RIVAS BLANCO",
    "AD PLAYAS DE LLANES",
    "APOSTOLADO",
    "C.D. PISUERGA VENTA DE BAÑOS VOLEYBOL",
    "CLUB VOLEIBOL ALCOBENDAS (2)",
    "CLUB VOLEIBOL MELILLA CIUDAD DEL DEPORTE",
    "Club Voleibol Paterna-Liceo Escorpionas",
    "CLUB VOLEIBOL TORRELAVEGA B",
    "CV EOLO`S LA MUELA",
    "CV INIESTA",
    "CV LA CALZADA",
    "CV LEGANÉS B",
    "CV LEGANÉS C",
    "CV Textil Santanderina Azul",
    "CV Textil Santanderina Blanco",
    "ESCUELA MUNICIPAL DE DEPORTES DE MOTILLA",
    "Hukla CV Esplugues Blau",
    "Hukla CV Esplugues Groc",
    "INTERVOLEY FUENLABRADA",
    "MARISTAS BURGOS",
    "Maristas la Inmaculada B",
    "Maristas la Inmaculada C",
    "Metlen Licenciados Reunidos",
    "MUSIC CAFE AL-BAYYANA",
    "NOBE ENERGIA VOLEIBOL ANCARES",
    "RGC COVADONGA B",
    "SPORTING SANTO DOMINGO B",
    "Ulemu Ejido Induser",
    "V-VALLEY C.V. ALCALÁ",
    "VCV ANSUREZ",
    "Voleibol Polanco",
    "Voleibol Polanco (2)"
  ],
  "Copa de España 2026 · Infantil masculino A": [
    "ALCOCEBA I ESTRANY DESPATX D'ADVOCATS CV.PÒRTOL NEGRO",
    "C.V.PATERNA-LICEO OSOS",
    "CEV L'HOSPITALET",
    "CN SABADELL INF M COPA",
    "CONQUERIDOR VALENCIA",
    "CUV ALCORCÓN A",
    "CV COLLADO VILLALBA",
    "CV LEGANÉS A",
    "LAS VIÑAS",
    "Metrikamedia EECCVB",
    "OPTICA SOCRATES AL-BAYYANA",
    "RIO DUERO SPORTING",
    "SA FUSTERIA ALGAIDA VC",
    "V-VALLEY C.V. ALCALÁ"
  ],
  "Copa de España 2026 · Infantil masculino B": [
    "A. D. VOLEIBOL RIVAS",
    "CV LEGANÉS B",
    "CV SANSE",
    "FCBARCELONA",
    "HOTEL MEDINA BENIDORM",
    "MANZANARES VOLEY",
    "REST. PALYA II FABRAQUER",
    "RGC COVADONGA",
    "SPORTING RÍO DUERO",
    "VCV ZORRILLA",
    "Voleibol Plaza Castilla",
    "VP MADRID AMARILLO A C.E."
  ],
  "Copa de España 2026 · Infantil femenino A": [
    "C.V. VALL D'HEBRON SIGMA",
    "CD COLEGIO CLARET",
    "CECELL INFANTIL BLAU",
    "CEU SAN PABLO",
    "CLARET AZUL",
    "CLUB VOLEIBOL ALCOBENDAS (1)",
    "CLUB VOLEIBOL PALENCIA",
    "Club voleibol Torrelavega",
    "CUV ALCORCÓN AZUL",
    "CV Astillero A",
    "CV COLLADO VILLALBA A",
    "CV LEGANÉS A",
    "CVB Barça",
    "DRAGONS VOLEIBOL MORALZARZAL A",
    "DSV SANT CUGAT A",
    "HEIDELBERG A",
    "Hukla CV Esplugues A",
    "INSTALACIONES ELECTRICAS J.RAYO CV. PÒRTOL NEGRO",
    "JMJ CONSTRUCCIONS ALGAIDA V.C.",
    "RIO DUERO SORIA",
    "SAN AGUSTÍN",
    "SD Espanyol",
    "Vallbona Protegim Infantil A",
    "VP MADRID AMARILLO A C.E."
  ],
  "Copa de España 2026 · Infantil femenino B": [
    "ACADEMIA VC GRUPO PACC",
    "Arenal Emevé IF",
    "C.V. L´ILLA GRAU",
    "C.V. Ribeira Sacra",
    "CECELL INFANTIL BLANC",
    "CLUB VOLEIBOL ALCOBENDAS (2)",
    "CV Barberà INFANTIL A FEMENÍ",
    "CV BULLDOGS",
    "CV LEGANÉS B",
    "CV LEGANÉS C",
    "CV SANSE",
    "CVB Barça Blau",
    "CVB Barça U13 Blau",
    "DSV SANT CUGAT NEGRE (1)",
    "DSV SANT CUGAT VERMELL (2)",
    "Las Flores Torre del Oro",
    "MARISTAS BURGOS A",
    "MARISTAS INMACULADA A",
    "RGC COVADONGA A",
    "TABITEC AL-BAYYANA",
    "V-VALLEY C.V. ALCALÁ",
    "Voleibol Plaza Castilla",
    "Voleibol Sant Just",
    "VP MADRID NEGRO B C.E."
  ],
  "Copa de España 2026 · Infantil femenino C": [
    "A. D. VOLEIBOL RIVAS BLANCO",
    "AD PLAYAS DE LLANES",
    "CD. CRISTO REY SEVILLA",
    "CLUB DEPORTIVO JESUITAS SERRA GROSSA",
    "CLUB VOLEIBOL ALCOBENDAS",
    "CV LA CALZADA",
    "DATE EL GUSTO LACIMURGA",
    "DRAGONS VOLEIBOL MORALZARZAL B",
    "DRAGONS VOLEIBOL MORALZARZAL C",
    "DSV SANT CUGAT G",
    "HOTEL PRESIDENTE BENIDORM",
    "Hukla CV Esplugues B",
    "INDESCAR ZARAGOZA",
    "Infantil Don Bosco",
    "INFANTIL FEMENINO CNTERRASSA",
    "LAS VIÑAS",
    "MANZANARES VOLEY A",
    "Metlen Licenciados Reunidos A",
    "NOBE ENERGIA VOLEIBOL ANCARES",
    "Racing Playa",
    "SPORTING SANTO DOMINGO",
    "VILLANAS PINK",
    "VP MADRID ROJO D C.E.",
    "Vóley Doñana Almonte"
  ],
  "Copa de España 2026 · Infantil femenino D": [
    "AD Perales",
    "AD VOLEIBOL RIBERA",
    "Agustinas Valladolid",
    "C.V. VALL D'HEBRON DELTA",
    "CEV L'HOSPITALET",
    "Club Voleibol Burgos",
    "CLUB VOLEIBOL LAS ROZAS A",
    "CV COLLADO VILLALBA B",
    "CV DAYA NUEVA",
    "CV EOLO`S LA MUELA",
    "CV MADRID",
    "CV X-ELIO VILLENA",
    "CVB Barça U13 Groc",
    "Hukla CV Esplugues Groc",
    "INTERVOLEY FUENLABRADA",
    "Las Flores Archivo de Indias",
    "Las Flores Real Alcázar",
    "MANZANARES VOLEY B",
    "MARISTAS BURGOS B",
    "Metlen Licenciados B",
    "Metrikamedia EECCVB",
    "SD Ayto Lucena del Pto",
    "VCV CASTILLA",
    "VOLEIBOL EL ESCORIAL"
  ],
  "Copa de España 2026 · Infantil femenino E": [
    "APOSTOLADO",
    "BLU VOLLEY VALENCIA",
    "C.D. INICIA",
    "CLUB VOLEIBOL LAS ROZAS B",
    "CV GUADARRAMA",
    "CV ROCHELAMBERT",
    "D'ELHUYAR LOGROÑO",
    "Las Flores Alameda de Hércules",
    "OCISA CVC LOGROÑO ROJO",
    "RGC COVADONGA B",
    "SIERRA ELVIRA LAS GABIAS",
    "Ulemu Ejido Semillas Ramiro Arnedo",
    "VCV COLON",
    "VOLEIBOL A7",
    "VOLEIBOL ARROYO ATENEA",
    "VP MADRID BLANCO C C.E."
  ],
  "Copa de España 2026 · Infantil femenino F": [
    "BLU VOLLEY VLC",
    "C.D Voley Mutxamel",
    "CD SAN JOSÉ",
    "CDB AVP POZO RED",
    "CLUB DEPORTIVO VOLEIBOL ODIEL",
    "CV Astillero B",
    "CV Haris",
    "CVFUENLABRADA",
    "Huelgas",
    "La Cistérniga 014",
    "LOURDES STELLA",
    "MARISTAS INFANTIL B",
    "Metlen Licenciados Reunidos C",
    "OCISA CVC LOGROÑO VERDE",
    "ULEMU EJIDO LUXEAPERS",
    "V-VALLEY C.V.ALCALÁ G2"
  ]
};
E.competitionGroups.splice(-1,0,["Copa de España · Valladolid 2026",Object.keys(copaTeams)]);
Object.assign(E.competitionTeams,copaTeams);
E.isCompetition=name=>E.competitionGroups.some(([,names])=>names.includes(name));
 // Perfiles reglamentarios: base de la futura integración 4x4.
 // FVCL 2026/27, normas específicas, páginas 18 y 21.
 // Perfil activo para las competiciones FVCL de iniciación.
 E.isCupCompetition=name=>name==='Copa de España'||Object.hasOwn(copaTeams,name);
E.isCupMini=name=>E.isCupCompetition(name)&&/^Copa de España 2026 · (Alevín|Benjamín)/.test(name);
E.fvclCompetitionIds={
 'Liga de Segunda División Femenina Oro':1340439,
 'Liga de Segunda División Femenina Plata':1343152,
 'Liga de Segunda División Masculina':1340440,
 'Campeonato Junior Femenino de Castilla y León':1340423,
 'Campeonato Junior Masculino de Castilla y León':1340424,
 'CRE Juvenil Femenino Liga Oro':1340436,
 'CRE Juvenil Femenino Liga Plata':1340437,
 'CRE Juvenil Masculino':1340438,
 'CRE Cadete Femenino Liga Oro':1340433,
 'CRE Cadete Femenino Liga Plata':1340434,
 'CRE Cadete Femenino Liga Bronce':1343139,
 'CRE Cadete Masculino':1340435,
 'CRE Infantil Femenino Liga Oro':1340430,
 'CRE Infantil Femenino Liga Plata':1340431,
 'CRE Infantil Femenino Liga Bronce':1343151,
 'CRE Infantil Masculino':1340432,
 'CRE Alevín Femenino Liga Oro':1340427,
 'CRE Alevín Femenino Liga Plata':1340428,
 'CRE Alevín Masculino':1340429,
 'CRE Benjamín Femenino':1340425,
 'CRE Benjamín Masculino':1340426
};
// Shared match identity (not an observation ID). Equality uses full canonical keys, never
// the abbreviated display code. Date changes do not change a supplied official reference.
const identityName=v=>String(v||'').normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('es');
const identitySlug=(v,n)=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,n)||'X';
const placeholderName=v=>!v||/^(local|visitante|rival|mi equipo|equipo [ab])$/i.test(v);
const validDate=v=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(v||''))return false;const d=new Date(v+'T00:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===v};
E.seasonOf=date=>{if(!validDate(date))return null;const y=Number(date.slice(0,4))-(Number(date.slice(5,7))<7?1:0);return y+'/'+String(y+1).slice(-2)};
E.identityRound=v=>{const x=identityName(v),m=x.match(/^(?:j(?:ornada)?\s*)?0*(\d{1,3})$/i);return m&&Number(m[1])>0?'J'+String(Number(m[1])).padStart(2,'0'):x.replace(/\s+/g,' ')};
E.officialReference=(value,competition)=>{
 const raw=String(value||'').trim();if(!raw)return null;const tournament=E.fvclCompetitionIds[competition];assert(tournament,'La referencia FVCL requiere una competición oficial de Castilla y León.');
 let match=raw.match(/^\d{1,15}$/)?.[0];if(!match){let u;try{u=new URL(raw)}catch{}const p=u&&u.protocol==='https:'&&u.hostname==='fvcl.es'&&!u.port&&!u.username&&!u.password&&u.pathname.match(/^\/es\/tournament\/(\d+)\/match\/(\d{1,15})\/results\/?$/);assert(p&&Number(p[1])===tournament,'El enlace no corresponde a un partido de la competición FVCL seleccionada.');match=p[2]}
 return {tournament:String(tournament),id:match,key:'fvcl:'+tournament+':'+match};
};
const canonicalTeam=(competition,name)=>{const normalized=identityName(name),official=(E.competitionTeams[competition]||[]).find(x=>identityName(x)===normalized);return {name:official||String(name||'').trim().replace(/\s+/g,' '),normalized,official:!!official}};
E.teamIdentity=(competition,date,format,name)=>{const t=canonicalTeam(competition,name);if(!E.seasonOf(date)||placeholderName(t.normalized))return null;return {key:JSON.stringify(['team-v1',E.seasonOf(date),identityName(competition),format||'6x6',t.normalized]),name:t.name,official:t.official,competition,season:E.seasonOf(date)}};
const digest=(v)=>{let a=2166136261,b=3335557771;for(let i=0;i<v.length;i++){a=Math.imul(a^v.charCodeAt(i),16777619)>>>0;b=Math.imul(b^v.charCodeAt(i),2246822519)>>>0}return a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0').slice(0,4)};
E.matchIdentity=d=>{
 const competition=String(d.competition||'').trim(),date=String(d.date||''),format=d.format==='4x4'?'4x4':'6x6',round=E.identityRound(d.round),home=E.teamIdentity(competition,date,format,d.home),away=E.teamIdentity(competition,date,format,d.away),occurrence=Number(d.occurrence||1);
 const official=E.officialReference(d.officialRef,competition);
 if(!competition||!validDate(date)||!home||!away||home.key===away.key||!Number.isInteger(occurrence)||occurrence<1||occurrence>99||(!round&&competition!=='Amistoso'&&!official))return null;
 const canonicalKey=JSON.stringify(['match-v1',date,identityName(competition),format,round||'amistoso',home.key,away.key,occurrence]);
 const key=official?.key||canonicalKey,code=official?'FVCL-'+official.id:[date.replace(/-/g,''),identitySlug(competition,13),identitySlug(round||'AM',12),identitySlug(home.name,8),identitySlug(away.name,8),...(occurrence>1?['P'+occurrence]:[]),digest(canonicalKey)].join('_').toUpperCase();
 return {version:1,key,canonicalKey,code,date,competition,round,format,occurrence,home,away,official};
};
// A corrected participant or category must not inherit a previously supplied reference.
E.refreshIdentity=(prior,d)=>{
 if(prior?.official&&d.officialRef){
  let official;try{official=E.officialReference(d.officialRef,d.competition)}catch(e){if(d.officialRef===prior.official.id)d={...d,officialRef:''};else throw e}
  if(official?.key===prior.official.key&&(identityName(prior.competition)!==identityName(d.competition)||prior.format!==(d.format==='4x4'?'4x4':'6x6')||identityName(prior.home.name)!==identityName(d.home)||identityName(prior.away.name)!==identityName(d.away)))d={...d,officialRef:''};
 }
 return E.matchIdentity(d);
};

// A category, not just the number of players, determines libero eligibility.
E.liberoLimit=(competition,format)=>format==='4x4'||/\b(?:benjamin|alevin|infantil)(?:es)?\b/i.test(String(competition||'').normalize('NFD').replace(/[\u0300-\u036f]/g,''))?0:2;
E.liberoError='Esta competición no permite líberos. Todos los dorsales convocados son jugadores de campo.';
E.rulesForCompetition=name=>{
 const rules=E.isCupCompetition(name)
  ? {format:E.isCupMini(name)?'4x4':'6x6',players:E.isCupMini(name)?4:6,maxSets:3,setsToWin:2,pointsPerSet:25,decidingSetPoints:15,decidingSwitch:8}
  : /^CRE (Alevín|Benjamín) /.test(name)
  ? {format:'4x4',players:4,maxSets:3,mandatorySets:3,pointsPerSet:25,decidingSetPoints:25,classificationWin:2,classificationLoss:1}
  : {format:'6x6',players:6,maxSets:5,setsToWin:3,pointsPerSet:25,decidingSetPoints:15};
 return {...rules,liberos:E.liberoLimit(name,rules.format)}
};
E.matchLiberos=(m,t)=>E.liberoLimit(m.meta.competition,m.meta.format)?m.teams[t]?.liberos||[]:[];
// The competition determines athlete grammar, never the gender of a coach or referee.
E.competitionGender=name=>{const x=String(name||'').toLowerCase(),f=/\bfemenin[oa]s?\b/.test(x),m=/\bmasculin[oa]s?\b/.test(x);return f===m||/\bmixt[oa]s?\b/.test(x)?'neutral':f?'f':'m'};
E.personWord=(comp,key,capital=false)=>{const gender=E.competitionGender(comp),terms={player:['jugador','jugadora','jugador/a'],players:['jugadores','jugadoras','jugadores/as'],captain:['capitán','capitana','capitán/a'],setter:['colocador','colocadora','colocador/a'],libero:['líbero','líbera','líbero/a'],liberos:['líberos','líberas','líberos/as'],called:['convocados','convocadas','convocados/as'],ownCalled:['convocados propios','convocadas propias','convocatoria propia']},v=(terms[key]||[key,key,key])[gender==='m'?0:gender==='f'?1:2];return capital?v.charAt(0).toUpperCase()+v.slice(1):v};
E.coachTarget=(competition,format,number)=>E.target({meta:{competition,format},number:Number(number)},Number(number));
E.staffLabels={coach:'Entrenador/a',assistant:'Asistente(s)',delegate:'Delegado/a(s)'};
E.staff=values=>{
 if(values==null)return {};
 assert(typeof values==='object'&&!Array.isArray(values),'Cuerpo técnico no válido.');
 const result={};
 for(const k of Object.keys(E.staffLabels)){
  const value=values[k];
  assert(value==null||(typeof value==='string'&&value.length<=80),'El campo '+E.staffLabels[k]+' debe tener como máximo 80 caracteres.');
  if(value?.trim())result[k]=value.trim();
 }
 return result;
};
// Optional surname map, restricted to the selected roster. Never copy arbitrary keys.
E.surnames=(values,roster,strict=false)=>{
 const result={};if(values==null)return result;
 if(typeof values!=='object'||Array.isArray(values)){if(strict)throw Error('Apellidos no válidos.');return result}
 for(const [k,v] of Object.entries(values)){
  const n=Number(k),ok=String(n)===k&&Number.isInteger(n)&&roster.includes(n)&&typeof v==='string'&&v.length<=100&&!/[\x00-\x1f\x7f]/.test(v);
  if(!ok){if(strict)throw Error('Apellidos: comprueba los dorsales y el máximo de 100 caracteres.');continue}
  if(v.trim())result[n]=v.trim();
 }
 return result;
};
E.refRoster=(m,t)=>m.draft?.[t]||m.teams?.[t]||m.manualPending?.[t]||null;
E.setSurnames=(m,t,roster,values)=>{assert(teamKey(t),'Equipo no válido.');m.meta.surnames={...m.meta.surnames,[t]:E.surnames(values,roster)};return m.meta.surnames[t]};
E.receiveSurnames=(m,t,roster,name,incoming)=>{
 const previous=E.refRoster(m,t)?.name||m.meta['name'+t];
 const known=previous===name?E.surnames(m.meta.surnames?.[t],roster):{};
 const proposed=E.surnames(incoming,roster,true);
 // Referee-entered values take precedence over a later QR. A different team never inherits names.
 const conflicts=Object.keys(proposed).filter(k=>known[k]&&known[k]!==proposed[k]);
 E.setSurnames(m,t,roster,{...proposed,...known});return conflicts;
};
E.staffPeople=(p,role)=>String(E.staff(p?.staff)[role]||'').split(',').map(n=>n.trim()).filter(Boolean);
E.elapsed=(start,end)=>Number.isFinite(start)&&Number.isFinite(end)&&end>=start?Math.floor((end-start)/1000):null;
E.setDuration=s=>E.elapsed(s?.start,s?.end);
E.matchDuration=m=>E.elapsed(m.completed?.[0]?.start,m.completed?.at(-1)?.end);
E.formatDuration=seconds=>Number.isFinite(seconds)&&seconds>=0?Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'—';
E.validate=(p,competition)=>{
 const format=p?.format??'6x6';assert(['4x4','6x6'].includes(format),'Modalidad no válida.');const players=format==='4x4'?4:6;
 assert(p&&p.v===1&&p.app==='ROTACyL','QR no reconocido.');
 assert(teamKey(p.side)&&Number.isInteger(p.set)&&p.set>=1&&p.set<=5,'Equipo o set incorrecto.');
 assert(typeof p.name==='string'&&p.name.trim()&&p.name.length<=100,'Nombre de equipo incorrecto.');
 assert(Array.isArray(p.roster)&&p.roster.length>=players&&p.roster.length<=30&&p.roster.every(validNum)&&unique(p.roster),'Convocatoria no válida (dorsales únicos de 1 a 99).');
 assert(!Array.isArray(p.liberos)||!p.liberos.length||E.liberoLimit(competition,format),E.liberoError);
 assert(Array.isArray(p.liberos)&&p.liberos.length<=E.liberoLimit(competition,format)&&unique(p.liberos)&&p.liberos.every(n=>p.roster.includes(n)),'Líberos no válidos.');
 assert(p.roster.includes(p.captain),'Falta capitán/a.');
 assert(Array.isArray(p.line)&&p.line.length===players&&unique(p.line)&&p.line.every(n=>p.roster.includes(n)&&!p.liberos.includes(n)),'Alineación: '+players+' dorsales diferentes, convocados y no líberos.');
 assert(color(p.color)&&color(p.libColor),'Color no válido.');
 assert(!p.liberos.length||p.color.toLowerCase()!==p.libColor.toLowerCase(),'La equipación de los líberos debe tener un color diferente.');
 const staff=E.staff(p.staff),surnames=E.surnames(p.surnames,p.roster,true);
 return {...(p.surnames!=null?{surnames}:{}),...(Object.keys(staff).length||p.staff!=null?{staff}:{}),app:'ROTACyL',v:1,...(format==='4x4'?{format}:{}),side:p.side,set:p.set,name:p.name.trim(),roster:[...p.roster],liberos:[...p.liberos],captain:p.captain,line:[...p.line],color:p.color,libColor:p.libColor};
};
E.encode=p=>JSON.stringify(E.validate(p)).replace(/[^\x20-\x7e]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
E.decode=s=>E.validate(JSON.parse(s));
E.newMatch=meta=>({meta:clone(meta),number:1,sets:{A:0,B:0},completed:[],set:null,draft:{A:null,B:null},teams:{A:null,B:null},firstServe:meta.serve,firstLeft:meta.left,finished:false,created:Date.now(),ended:null});
E.accept=(m,p)=>{
 assert(!m.finished&&!m.set,'No se puede cambiar una alineación de un set iniciado.');
 p=E.validate(p,m.meta.competition);assert((p.format??'6x6')===(m.meta.format??'6x6'),'La modalidad de la alineación no coincide con el partido.');assert(p.set===m.number,'QR del set '+p.set+'; se espera el set '+m.number+'.');
 assert(!p.line.some(n=>E.blocked(m,p.side,n)),'La alineación incluye un dorsal descalificado para el partido.');
 const rival=m.draft[other(p.side)]||m.teams[other(p.side)];
 assert(!rival||rival.name.trim().toLocaleLowerCase('es')!==p.name.toLocaleLowerCase('es'),'Selecciona dos equipos distintos.');
 if(E.cup(m)&&m.meta.format==='4x4')assert(p.roster.length<=12,'Minivoley de Copa: máximo 12 convocados.');
 const old=m.teams[p.side];
 if(old){
  assert(old.name===p.name,'El nombre del equipo no coincide.');
  const sort=a=>[...a].sort((a,b)=>a-b).join(',');
  assert(sort(old.roster)===sort(p.roster)&&sort(E.matchLiberos(m,p.side))===sort(p.liberos)&&old.captain===p.captain,'La convocatoria, líberos o capitán no coinciden con el primer set.');
 }
 // Older QR codes did not include staff. Do not lose previously registered names when importing them.
 const previousStaff=m.draft[p.side]?.staff??old?.staff;
 if(!Object.hasOwn(p,'staff')&&previousStaff)p.staff=clone(previousStaff);
 E.receiveSurnames(m,p.side,p.roster,p.name,p.surnames);delete p.surnames;
 m.draft[p.side]=p;return m;
};
E.start=(m,serve,left)=>{
 assert(!m.finished&&!m.set&&m.draft.A&&m.draft.B,'Recibe ambas alineaciones antes de iniciar.');
 assert(!E.cup(m)||Math.max(m.sets.A,m.sets.B)<2,'El partido de Copa ya está decidido.');
 assert(teamKey(serve)&&teamKey(left),'Selecciona saque y campo.');
 assert(m.draft.A.name.trim().toLocaleLowerCase('es')!==m.draft.B.name.trim().toLocaleLowerCase('es'),'Selecciona dos equipos distintos.');
 for(const t of ['A','B'])assert(E.liberoLimit(m.meta.competition,m.meta.format)||!m.draft[t].liberos.length,E.liberoError);
 for(const t of ['A','B'])assert(!m.draft[t].line.some(n=>E.blocked(m,t,n)),'Equipo '+t+': hay un dorsal descalificado en la alineación.');
 if(m.number===1){m.firstServe=serve;m.firstLeft=left}
 m.teams={A:clone(m.draft.A),B:clone(m.draft.B)};
 const side=p=>({initial:[...p.line],line:[...p.line],subs:0,tos:0,pairs:{},returned:[],rotations:0,exceptional:[],exceptionalOut:[],captain:p.line.includes(p.captain)?p.captain:null});
 m.set={number:m.number,target:E.target(m),score:{A:0,B:0},serve,initialServe:serve,left,initialLeft:left,switched:false,A:side(m.teams.A),B:side(m.teams.B),events:[],start:Date.now(),end:null,winner:null};
 return m;
};
E.rotate=a=>a.slice(1).concat(a[0]);
E.swapFields=m=>{const s=active(m);s.left=other(s.left);if(E.switchAt(m)!==null)s.switched=!s.switched;ev(s,{type:'swapFields',team:s.left});return m};
const ev=(s,data)=>s.events.push({time:Date.now(),score:[s.score.A,s.score.B],...data});
const active=m=>{assert(m.set&&!m.finished&&!m.set.winner,'Set no activo.');return m.set};
const linksText=p=>Object.entries(p).map(([k,v])=>k+'↔'+v).join(', ')||'—';
E.cup=m=>E.isCupCompetition(m.meta.competition);
E.decidingSet=m=>E.cup(m)?m.number===3:m.meta.format!=='4x4'&&m.number===5;
E.target=(m,n=m.number)=>E.cup(m)?(n===3?Number(m.meta.lastSetPoints||15):Number(m.meta.setPoints||25)):(m.meta.format==='4x4'?25:n===5?15:25);
E.switchAt=m=>E.decidingSet(m)?8:null;
E.resultComplete=(m,winner,projected=false)=>E.cup(m)?m.sets[winner]+(projected?1:0)>=2:m.meta.format==='4x4'?m.number>=3:m.sets[winner]+(projected?1:0)>=3;
E.willFinish=m=>!!m.set?.winner&&E.resultComplete(m,m.set.winner,true);
E.finishMatch=m=>{assert(!m.finished&&m.teams.A&&m.teams.B,'No hay un partido iniciado.');if(m.set){const s=m.set;if(s.winner)m.sets[s.winner]++;else{s.end=Date.now();s.partial=true;}m.completed.push(clone(s));m.set=null;}m.finished=true;m.ended=Date.now();m.manualFinish=true;return m};
E.finishCup=m=>{assert(E.cup(m),'No hay un partido de Copa iniciado.');return E.finishMatch(m)};
const pointWinner=s=>['A','B'].find(t=>s.score[t]>=(s.target??(s.number===5?15:25))&&s.score[t]-s.score[other(t)]>=2)||null;
E.point=(m,t,source='rally')=>{
 const s=m.set;assert(s&&!s.winner&&!m.finished&&teamKey(t),'Set no activo.');
 assert(!E.pending(m).length,'Resuelve primero la sustitución del jugador expulsado o descalificado.');
 s.score[t]++;
 let rotation=false,change=false;
 if(s.serve!==t){s[t].line=E.rotate(s[t].line);s[t].rotations++;s.serve=t;rotation=true}
 if(E.switchAt(m)!==null&&!s.switched&&s.score[t]===E.switchAt(m)){s.left=other(s.left);s.switched=true;change=true}
 ev(s,{type:'point',team:t,rotation,change,server:s[t].line[0],source});
 const target=s.target??E.target(m);
 if(s.score[t]>=target&&s.score[t]-s.score[other(t)]>=2){s.winner=t;s.end=Date.now();ev(s,{type:'end',team:t})}
 return m;
};
E.subLimit=(m,t)=>m.meta.format==='4x4'?Math.min(8,Math.max(0,2*((m.teams[t]?.roster.length||4)-4))):8;
E.timeLimit=m=>m.meta.format==='4x4'&&!E.cup(m)?1:2;
E.available=(m,t,out)=>{
 const s=m.set;if(!s||s.winner||!teamKey(t)||!s[t].line.includes(out)||s[t].subs>=E.subLimit(m,t))return [];
 const x=s[t],p=m.teams[t],i=x.initial.includes(out);
 if(x.exceptional?.includes(out))return [];
 if(i){
  if(x.returned.includes(out)||x.pairs[out])return [];
  return p.roster.filter(n=>!E.matchLiberos(m,t).includes(n)&&!E.blocked(m,t,n)&&!x.exceptionalOut?.includes(n)&&!x.line.includes(n)&&!x.initial.includes(n)&&!Object.values(x.pairs).includes(n));
 }
 const starter=Number(Object.keys(x.pairs).find(k=>x.pairs[k]===out));
 return starter&&!E.blocked(m,t,starter)&&!x.exceptionalOut?.includes(starter)&&!x.returned.includes(starter)&&!x.line.includes(starter)?[starter]:[];
};
E.sub=(m,t,out,into)=>{
 assert(E.available(m,t,out).includes(into),'Sustitución no permitida.');
 const s=m.set,x=s[t];
 if(x.initial.includes(out))x.pairs[out]=into;else x.returned.push(into);
 x.line[x.line.indexOf(out)]=into;x.subs++;
 if(into===m.teams[t].captain)x.captain=into;
 else if(x.captain===out)x.captain=null;
 ev(s,{type:'sub',team:t,out,into});return m;
};
E.time=(m,t)=>{
 const s=m.set;assert(s&&!s.winner&&teamKey(t)&&s[t].tos<E.timeLimit(m),'No hay tiempos muertos disponibles.');
 s[t].tos++;ev(s,{type:'timeout',team:t});return m;
};
E.gameCaptain=(m,t,n)=>{const s=m.set;assert(s&&!s.winner&&teamKey(t)&&!E.blocked(m,t,n)&&(s[t].line.includes(n)||E.matchLiberos(m,t).includes(n)),'Capitán en juego no válido.');s[t].captain=n;ev(s,{type:'captain',team:t,n});return m};
E.closeSet=m=>{
 const s=m.set;assert(s&&s.winner,'El set todavía no ha terminado.');
 m.sets[s.winner]++;m.completed.push(clone(s));m.set=null;m.draft={A:null,B:null};
 if(E.resultComplete(m,s.winner)){m.finished=true;m.ended=s.end??Date.now()}else m.number++;
 return m;
};
/* Disciplina y correcciones deliberadas: compatibles con partidos guardados anteriores. */
E.sanctionLabels={warning:'Amonestación (amarilla)',penalty:'Castigo (roja)',expulsion:'Expulsión del set (amarilla y roja juntas)',disqualification:'Descalificación del partido (amarilla y roja separadas)',delayWarning:'Amonestación por demora',delayPenalty:'Castigo por demora'};
E.sanctions=m=>[...m.completed,...(m.set?[m.set]:[])].flatMap(s=>s.events.filter(e=>e.type==='sanction').map(e=>({...e,set:s.number})));
E.blocked=(m,t,n)=>E.sanctions(m).some(e=>e.team===t&&e.target==='player'&&e.dorsal===n&&(e.kind==='disqualification'||(e.kind==='expulsion'&&e.set===m.number)));
E.pending=m=>m.set?['A','B'].flatMap(t=>m.set[t].line.filter(n=>E.blocked(m,t,n)).map(n=>({team:t,dorsal:n}))):[];
E.exceptionalAvailable=(m,t,out)=>{
 const s=m.set;if(!s||s.winner||!teamKey(t)||!s[t].line.includes(out))return [];
 const x=s[t],p=m.teams[t];return p.roster.filter(n=>!E.matchLiberos(m,t).includes(n)&&!x.line.includes(n)&&!E.blocked(m,t,n)&&!x.exceptionalOut?.includes(n));
};
E.exceptionalSub=(m,t,out,into,reason)=>{
 const s=active(m),x=s[t];assert(E.blocked(m,t,out),'Esta operación está reservada a sustituciones por expulsión o descalificación.');
 assert(reason&&String(reason).trim(),'Indica el motivo de la sustitución excepcional.');
 assert(E.available(m,t,out).length===0,'Existe una sustitución reglamentaria disponible; utilízala primero.');
 assert(E.exceptionalAvailable(m,t,out).includes(into),'Dorsal no disponible para la sustitución excepcional.');
 x.exceptional??=[];x.exceptionalOut??=[];x.exceptional=x.exceptional.filter(n=>n!==out);x.exceptional.push(into);x.exceptionalOut.push(out);
 x.line[x.line.indexOf(out)]=into;if(x.captain===out)x.captain=null;
 if(into===m.teams[t].captain)x.captain=into;
 ev(s,{type:'exceptional',team:t,out,into,reason:String(reason).trim()});return m;
};
E.sanction=(m,data)=>{
 const s=active(m),{team:t,kind,target,dorsal,detail='',replacement=null,person=null}=data;
 assert(teamKey(t)&&Object.hasOwn(E.sanctionLabels,kind),'Selecciona equipo y sanción.');
 const delay=kind==='delayWarning'||kind==='delayPenalty';
 assert(delay?target==='team':['player','coach','assistant','delegate','staff'].includes(target),'Selecciona a quién se sanciona.');
 if(target==='player'){assert(m.teams[t].roster.includes(dorsal),'Dorsal no convocado.');assert(!E.blocked(m,t,dorsal)||(kind==='disqualification'&&!E.sanctions(m).some(e=>e.team===t&&e.target==='player'&&e.dorsal===dorsal&&e.kind==='disqualification')),'Este dorsal ya está expulsado o descalificado.')}
 const people=E.staffPeople(m.teams[t],target);
 assert(person==null||people.includes(person),'La persona seleccionada no consta en el cuerpo técnico.');
 if(people.length>1)assert(person,'Selecciona la persona del cuerpo técnico sancionada.');
 const removes=kind==='expulsion'||kind==='disqualification';
 const onCourt=removes&&target==='player'&&s[t].line.includes(dorsal);
 if(replacement!==null){
  assert(onCourt,'No se necesita un sustituto para esta sanción.');
  assert(E.available(m,t,dorsal).includes(replacement)||(E.available(m,t,dorsal).length===0&&E.exceptionalAvailable(m,t,dorsal).includes(replacement)),'Sustituto no disponible.');
 }
 if(kind==='penalty'||kind==='delayPenalty')assert(!E.pending(m).length,'Resuelve primero la sustitución pendiente.');
 ev(s,{type:'sanction',team:t,kind,target,dorsal:target==='player'?dorsal:null,detail:String(detail).trim().slice(0,300),person:person||(people.length===1?people[0]:null)});
 if(removes&&target==='player'&&s[t].captain===dorsal)s[t].captain=null;
 if(replacement!==null){if(E.available(m,t,dorsal).includes(replacement))E.sub(m,t,dorsal,replacement);else E.exceptionalSub(m,t,dorsal,replacement,'Expulsión o descalificación');}
 if(kind==='penalty'||kind==='delayPenalty')E.point(m,other(t),'sanction');
 return m;
};
E.correctScore=(m,values)=>{
 const s=m.set;assert(s&&!m.finished,'No hay un set para corregir.');
 const {A,B,serve,left,switched,reason}=values;
 assert([A,B].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=9999),'Introduce dos tanteos enteros entre 0 y 9999.');
 assert(teamKey(serve)&&teamKey(left),'Selecciona saque y campo.');
 assert(m.draft.A.name.trim().toLocaleLowerCase('es')!==m.draft.B.name.trim().toLocaleLowerCase('es'),'Selecciona dos equipos distintos.');
 assert(typeof reason==='string'&&reason.trim(),'Indica el motivo de la corrección.');
 const before={score:[s.score.A,s.score.B],serve:s.serve,left:s.left,switched:s.switched};
 s.score={A,B};s.serve=serve;s.left=left;if(E.decidingSet(m))s.switched=!!switched;
 const winner=pointWinner(s);s.end=winner?(s.winner===winner?s.end||Date.now():Date.now()):null;s.winner=winner;
 ev(s,{type:'correctScore',before,after:{score:[A,B],serve,left,switched:s.switched},reason:reason.trim()});return m;
};
E.correctTeam=(m,t,values)=>{
 const s=m.set;assert(s&&!m.finished&&teamKey(t),'No hay un set para corregir.');
 const x=s[t],p=m.teams[t],{line,subs,tos,captain,pairs,exceptional,reason}=values;
 assert(typeof reason==='string'&&reason.trim(),'Indica el motivo de la corrección.');
 assert(Array.isArray(line)&&line.length===(m.meta.format==='4x4'?4:6)&&unique(line)&&line.every(n=>p.roster.includes(n)&&!E.matchLiberos(m,t).includes(n)&&!E.blocked(m,t,n)&&!x.exceptionalOut?.includes(n)),'La rotación necesita los dorsales correspondientes a la modalidad, diferentes, convocados, no líberos y habilitados.');
 assert(Number.isInteger(subs)&&subs>=0&&subs<=E.subLimit(m,t)&&Number.isInteger(tos)&&tos>=0&&tos<=E.timeLimit(m),'Revisa los límites de cambios y tiempos de esta modalidad.');
 assert(captain===null||((line.includes(captain)||E.matchLiberos(m,t).includes(captain))&&!E.blocked(m,t,captain)),'El capitán en juego no está habilitado.');
 const nextPairs=pairs||{},extras=exceptional||[];
 const keys=Object.keys(nextPairs).map(Number),vs=Object.values(nextPairs);
 assert(keys.every(n=>x.initial.includes(n))&&unique(vs)&&vs.every(n=>p.roster.includes(n)&&!E.matchLiberos(m,t).includes(n)&&!x.initial.includes(n)),'Vínculos de sustitución no válidos.');
 assert(Array.isArray(extras)&&unique(extras)&&extras.every(n=>line.includes(n)),'Sustituciones excepcionales no válidas.');
 for(const n of line){if(!x.initial.includes(n)&&!extras.includes(n)){const starter=keys.find(k=>nextPairs[k]===n);assert(starter&&!line.includes(starter),'Indica el titular correspondiente al dorsal '+n+' (o sustitución excepcional).')}}
 for(const k of keys)assert(!(line.includes(k)&&line.includes(nextPairs[k])&&!extras.includes(nextPairs[k])&&!extras.includes(k)),'Un titular y su sustituto vinculado no pueden estar a la vez en campo.');
 const before={line:[...x.line],subs:x.subs,tos:x.tos,captain:x.captain,pairs:clone(x.pairs),returned:[...x.returned],exceptional:[...(x.exceptional||[])]};
 x.line=[...line];x.subs=subs;x.tos=tos;x.captain=captain;x.pairs=clone(nextPairs);x.returned=keys.filter(k=>line.includes(k));x.exceptional=[...extras];
 ev(s,{type:'correctTeam',team:t,before,after:{line:[...line],subs,tos,captain,pairs:clone(x.pairs),returned:[...x.returned],exceptional:[...extras]},reason:reason.trim()});return m;
};
E.incomplete=(m,t,reason)=>{
 const s=active(m);assert(teamKey(t)&&typeof reason==='string'&&reason.trim(),'Indica equipo y motivo.');
 const winner=other(t),before=[s.score.A,s.score.B];s.score[winner]=Math.max(s.score[winner],s.target??E.target(m),s.score[t]+2);s.winner=winner;s.end=Date.now();
 ev(s,{type:'incomplete',team:t,before,reason:reason.trim()});return m;
};
E.defaults=m=>({serve:E.decidingSet(m)?null:m.number%2===1?m.firstServe:other(m.firstServe),left:E.decidingSet(m)?null:m.number%2===1?m.firstLeft:other(m.firstLeft)});
E.incident=(m,kind,team,note)=>{assert(m.set&&!m.finished,'No hay set en curso.');ev(m.set,{type:'incident',kind,team,note:String(note||'').trim().slice(0,500)});return m};
E.describe=(e,name,competition)=>{const label=name||String,t=name?name(e.team):'Equipo '+e.team;switch(e.type){case 'incident':return 'Incidencia · '+e.kind+(e.team?' · '+t:'')+(e.note?' · '+e.note:'');case 'swapFields':return 'Cambio manual de campo · izquierda: '+label(e.team);case 'point':return t+' · punto'+(e.source==='sanction'?' por sanción':'')+(e.rotation?' y rotación':'')+(e.change?' · cambio de campo':'')+' · saque '+label(e.server);case 'sub':return t+' · sale '+e.out+', entra '+e.into;case 'timeout':return t+' · tiempo muerto';case 'captain':return t+' · '+E.personWord(competition,'captain')+' en juego '+e.n;case 'end':return t+' gana el set';case 'sanction':return t+' · '+E.sanctionLabels[e.kind]+' · '+({player:'Dorsal '+e.dorsal,coach:'Entrenador/a',assistant:'Asistente',delegate:'Delegado/a',staff:'Otro miembro',team:'Equipo'})[e.target]+(e.person?' · '+e.person:'')+(e.detail?' · '+e.detail:'');case 'exceptional':return t+' · sustitución excepcional: sale '+e.out+', entra '+e.into+' · '+e.reason;case 'correctScore':return 'Corrección de marcador: '+e.before.score.join('–')+' → '+e.after.score.join('–')+' · Saque '+label(e.before.serve)+' → '+label(e.after.serve)+' · Izquierda '+label(e.before.left)+' → '+label(e.after.left)+(e.before.switched===e.after.switched?'':' · cambio de campo: '+(e.after.switched?'sí':'no'))+' · '+e.reason;case 'correctTeam':return t+' · corrección Z1–Z6: '+e.before.line.join('/')+' → '+e.after.line.join('/')+' · Cambios '+e.before.subs+' → '+e.after.subs+' · Tiempos '+e.before.tos+' → '+e.after.tos+' · '+E.personWord(competition,'captain',true)+' '+(e.before.captain??'—')+' → '+(e.after.captain??'—')+' · Vínculos '+linksText(e.before.pairs)+' → '+linksText(e.after.pairs)+' · Excepcionales '+(e.before.exceptional.join(', ')||'—')+' → '+(e.after.exceptional.join(', ')||'—')+' · '+e.reason;case 'incomplete':return t+' · equipo incompleto: set para el rival · '+e.before.join('–')+' → '+e.score.join('–')+' · '+e.reason;default:return e.type}};
g.RotaEngine=E;if(typeof module!=='undefined')module.exports=E;
})(globalThis);



