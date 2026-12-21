export type Text = readonly [pl: string, en: string];
type Source = {name: Text; url: string; date?: string; primary?: boolean};
export const verified = '2026-12-21';
export const sources = {
  mod06: {name:['Studium tramwaju na Tarchomin · relacja z 2006 r.','Tarchomin tram study · contemporary reporting'],date:'2006',url:'https://www.rynek-kolejowy.pl/wiadomosci/tramwajem-na-tarchomin-najpierw-z-pragi-potem-z-mlocin-69274.html'},
  mod22: {name:['Warszawa 19115 · studium i warianty trasy','Warszawa 19115 · study and alignment options'],date:'2026-01-07',primary:true,url:'https://warszawa19115.pl/pl/-/budowa-tramwaju-na-ul-modlinskiej'},
  mod26: {name:['TransInfo · grudniowa relacja z prac nad projektem Modlińskiej','TransInfo · December update on the Modlińska design'],date:'2026-12-03',url:'https://transinfo.pl/infotram/tramwaj-na-modlinskiej-z-opoznieniem-problem-z-deweloperami/'},
  mod11: {name:['Gazeta Białołęki · rezerwa pod torowisko','Gazeta Białołęki · provision for tram tracks'],date:'2023',url:'https://www.gazetabialoleki.pl/artykul/379%2Ctramwaj-wzdluz-modlinskiej-dlaczego-tyle-to-trwa'},
  tw25: {name:['Tramwaje Warszawskie · Raport Roczny 2025','Tramwaje Warszawskie · Annual Report 2025'],date:'2025',primary:true,url:'https://2025.raport-roczny.tw.waw.pl/inwestycje/plany-inwestycyjne-kolejne-projekty/'},
  green16: {name:['Czas Białołęki · numer 85, archiwum dzielnicy','Czas Białołęki · issue 85, district archive'],date:'2016-11',primary:true,url:'https://bialolekaarchiwum.um.warszawa.pl/uploads/pub/pages/page_1153/text_images/Czas%20Bialoleki%2085.pdf#page=1'},
  green18: {name:['Tramwaje Warszawskie · koncepcja z 2018 r.','Tramwaje Warszawskie · 2018 concept'],date:'2018-04-23',primary:true,url:'https://blog.tw.waw.pl/tramwaj-na-zielona-bialoleke/'},
  greenApproval: {name:['Dzielnica Białołęka · decyzja środowiskowa i korytarz','Białołęka district · environmental decision and corridor'],date:'2023-07-27',primary:true,url:'https://bialoleka.um.warszawa.pl/-/bedzie-tramwaj-na-zielona-bialoleke-jest-decyzja-srodowiskowa'},
  green26: {name:['Taka Wawa · projekt, ulice i umowa','Taka Wawa · design, streets and contract'],date:'2026-11',url:'https://takawawa.pl/tramwaj-zielona-bialoleka-projekt-2028/'},
  funding: {name:['Tramwaje Warszawskie · komunikat o finansowaniu z KPO','Tramwaje Warszawskie · recovery plan funding announcement'],date:'2025-10-23',primary:true,url:'https://www.youtube.com/watch?v=kw7-sPUgZaI'},
  schedule26: {name:['Taka Wawa · zakres i harmonogram z grudnia 2026 r.','Taka Wawa · scope and schedule in December 2026'],date:'2026-12-17',url:'https://takawawa.pl/tramwaje-umowa-2047-trasy-bez-pieniedzy/'},
  win17: {name:['Transport Publiczny · zapowiedź docelowego węzła Winnica','Transport Publiczny · permanent Winnica interchange announcement'],date:'2017-02-26',url:'https://www.transport-publiczny.pl/wiadomosci/warszawa-tramwaj-do-winnicy-w-2019-r-ale-bez-petli-54445.html'},
  winArchive: {name:['Czas Białołęki · prace koncepcyjne ZTM','Czas Białołęki · ZTM concept work'],date:'2017-04',primary:true,url:'https://www.cyfrowemazowsze.pl/Content/120557/00129968_-_Czas-Bialoleki-bezplatn-2017-nr-3-89-kwiecien-_Sygn-Vars-Mag-B-0-2.pdf#page=3'},
  win20: {name:['Transport Publiczny · zamówienie na koncepcję węzła','Transport Publiczny · interchange concept tender'],date:'2020-02-04',url:'https://www.transport-publiczny.pl/wiadomosci/warszawa-powstanie-koncepcja-petli-i-wezla-winnica-63770.html'},
  win21: {name:['Białołęka · miejska karta trasy na Tarchomin','Białołęka · municipal Tarchomin project record'],date:'2021',primary:true,url:'https://inwestycjebialoleka.um.warszawa.pl/inwestycja-opis-292-budowa_linii_tramwajowej_na_tarchomin.html'},
  winOpening: {name:['Transport Publiczny · otwarcie tymczasowego krańca','Transport Publiczny · temporary terminus opening'],date:'2021',url:'https://www.transport-publiczny.pl/wiadomosci/warszawa-w-tym-tygodniu-tramwaje-dojada-do-nowego-kranca-winnica-70226.html'},
  win26: {name:['Architektura-Murator · stanowisko ZTM i umowa środowiskowa','Architektura-Murator · ZTM statement and environmental contract'],date:'2026',url:'https://architektura.muratorplus.pl/projekty/zle-wiesci-dla-bialoleki-wezel-przesiadkowy-winnica-i-parking-pr-z-boiskiem-na-dachu-nie-powstana-szybko-aa-xB9a-2Nxi-gzNw.html'},
  winParking: {name:['Architektura-Murator · zestawienie koncepcji parkingów P+R','Architektura-Murator · park-and-ride options'],date:'2026-11',url:'https://architektura.muratorplus.pl/prezentacje/projekty/warszawa-planuje-nowe-parkingi-pr-oto-lokalizacje-parkingow-aa-Pa1P-E2kF-pxZm.html'},
  goc06: {name:['Fakt · retrospektywne odnotowanie zapowiedzi z 2006 r.','Fakt · retrospective record of a 2006 announcement'],date:'2016-12-21',url:'https://www.fakt.pl/wydarzenia/polska/warszawa/tramwaj-na-goclaw-pojedzie-przez-dzialki/m2jm711'},
  goc16: {name:['Tramwaje Warszawskie · raport z konsultacji','Tramwaje Warszawskie · consultation report'],date:'2016',primary:true,url:'https://siskom.waw.pl/komunikacja/tramwaj-goclaw/ros/TW-Konsultacje.pdf'},
  gocTarget: {name:['Rynek Kolejowy · warianty i ówczesny harmonogram','Rynek Kolejowy · alternatives and contemporary timetable'],date:'2016-02-15',url:'https://www.rynek-kolejowy.pl/wiadomosci/tramwajem-z-goclawia-w-17-minut-do-centrum-151015.html'},
  gocVariants: {name:['Tramwaje Warszawskie · raport środowiskowy, warianty','Tramwaje Warszawskie · environmental report and alternatives'],date:'2016-10',primary:true,url:'https://siskom.waw.pl/komunikacja/tramwaj-goclaw/ros/TW_Raport_oos_2016-10-04.pdf#page=19'},
  gocAlt: {name:['AECOM / Tramwaje Warszawskie · plan sytuacyjny W3','AECOM / Tramwaje Warszawskie · alternative W3 plan'],date:'2016-09',primary:true,url:'https://siskom.waw.pl/komunikacja/tramwaj-goclaw/aecom/plan-sytuacyjny_W3.pdf'},
  goc25: {name:['Tramwaje Warszawskie · wybór oferty na dokumentację','Tramwaje Warszawskie · selection of design bid'],date:'2025-07-25',primary:true,url:'https://www.transport-publiczny.pl/wiadomosci/warszawa-tramwaj-coraz-blizej-goclawia-87752.html'},
  gocRoute: {name:['Tramwaje Warszawskie · przebieg i przystanki','Tramwaje Warszawskie · alignment and stops'],date:'2019-12-04',primary:true,url:'https://www.youtube.com/watch?v=iRpYrpNAwFE'},
  m318: {name:['Demagog · archiwalna zapowiedź oraz kontekst','Demagog · archived announcement and context'],date:'2021',url:'https://demagog.org.pl/obietnice/rozpoczecie-budowy-iii-linii-metra/'},
  m3Rdos: {name:['RDOŚ Warszawa · obwieszczenie środowiskowe dla M3','RDOŚ Warsaw · M3 environmental proceedings notice'],date:'2026-12-08',primary:true,url:'https://www.gov.pl/web/rdos-warszawa/obwieszczenie-regionalnego-dyrektora-ochrony-srodowiska-w-warszawie-z-dnia-8-grudnia-2026-r-znak-woos-ii420382021ptdf79'},
  m3History: {name:['Metro Warszawskie · historia budowy i studia M3','Metro Warszawskie · construction history and M3 studies'],primary:true,url:'https://metro.waw.pl/o-firmie/historia-budowy-metra/'},
  m3: {name:['Metro Warszawskie · komunikaty projektu M3','Metro Warszawskie · M3 project updates'],primary:true,url:'https://metro.waw.pl/metro-warszawskie/linia-m3/aktualnosci-m3/'},
  m3Plan: {name:['Metro Warszawskie · plan rozwoju sieci','Metro Warszawskie · network development plan'],primary:true,url:'https://metro.waw.pl/wp-content/uploads/2026/02/PLAN-METRA_2.pdf'},
  osm: {name:['OpenStreetMap · dane tła kartograficznego','OpenStreetMap · basemap data'],url:'https://www.openstreetmap.org/copyright'},
} satisfies Record<string,Source>;
export type SourceId = keyof typeof sources;
export type Fact = {text: Text; source: SourceId};
export type MilestoneKind = 'announcement'|'study'|'design'|'approval'|'procedure'|'procurement'|'opening'|'revision'|'funding';
export type Milestone = Fact & {date:string; kind:MilestoneKind; target?:Text};
type Stage = 'preliminary'|'design'|'environment';
export interface Project {
  id:string; name:string; short:string; type:'tram'|'hub'|'metro'; districts:readonly string[];
  color:string; stage:Stage; confidence:'primary'|'contemporary'|'retrospective'; revised:boolean;
  route:Fact; benefit:Fact; scope:Fact; status:Fact; earliest:Milestone; milestones:Milestone[];
  current:Fact; administrative?:Fact; length?:Fact; stops?:Fact; cost?:Fact; estimate?:Fact; warnings:Fact[];
}
const f = (source:SourceId, pl:string, en:string):Fact => ({source,text:[pl,en]});
const m = (date:string,kind:MilestoneKind,source:SourceId,pl:string,en:string,target?:Text):Milestone =>
  ({date,kind,...f(source,pl,en),target});

export const projects: Project[] = [
  {
    id:'modlinska', name:'Tramwaj wzdłuż Modlińskiej', short:'Modlińska', type:'tram', districts:['Białołęka','Praga-Północ'], color:'#c48c65', stage:'preliminary', confidence:'contemporary', revised:true,
    route:f('mod22','Od pętli Żerań FSO przez Kanał Żerański, wzdłuż ul. Modlińskiej, do torów na Tarchomin. Studium rozważało m.in. ul. Myśliborską i odgałęzienie do stacji Warszawa Żerań.','From Żerań FSO across Kanał Żerański and along ul. Modlińska to the Tarchomin tracks. The study also considered ul. Myśliborska and a branch to Warszawa Żerań station.'),
    scope:f('mod06','Zapowiedź z 2006 r. dotyczyła korytarza Żerań–Tarchomin przed uruchomieniem przeprawy przez Wisłę. Obecny projekt ma własne warianty i etapowanie.','The 2006 proposal concerned the Żerań–Tarchomin corridor before the river crossing opened. The present project has its own alternatives and phasing.'),
    benefit:f('mod22','Połączenie dwóch istniejących fragmentów sieci oraz obsługa Starych Świdrów i zabudowy przy Modlińskiej.','Connects two existing parts of the network and serves Stare Świdry and development along Modlińska.'),
    status:f('tw25','Projekt wstępny. Umowę z Databout podpisano 10 września 2025 r. Raport przewiduje wybór wariantu w 2027 r.','Preliminary design. Databout signed the contract on 10 September 2025. The operator’s report schedules alignment selection for 2027.'),
    earliest:m('2006','announcement','mod06','Publicznie opisano studium odcinka wzdłuż Modlińskiej. W scenariuszu optymistycznym pierwszy fragment mógł powstać w 2008 r.','A public account described the Modlińska study. An optimistic scenario had the first subsection built in 2008.',['2008 · fragment w dawnym wariancie','2008 · subsection in the former option']),
    milestones:[
      m('2011','study','mod11','Na wiadukcie nad kanałem pozostawiono miejsce na tory.','Provision for tracks was left on the viaduct over the canal.'),
      m('2022-03','study','mod22','Podpisano umowę na studium techniczno-ekonomiczne.','A technical and economic study was commissioned.'),
      m('2025-09-10','design','tw25','Zawarto umowę na projekt wstępny z opcją pozyskania decyzji środowiskowej.','A preliminary design contract included an option to obtain an environmental decision.'),
      m('2025','revision','tw25','Raport operatora wyznacza osobne okna dokumentacji i robót.','The operator’s report sets separate windows for design and works.',['2030–2033 · plan robót','2030–2033 · planned works']),
      m('2026-12-03','revision','mod26','Według relacji TransInfo przekazanie projektu wstępnego do uzgodnień w dzielnicy Białołęka przesunięto z III kwartału 2026 r. na I kwartał 2027 r.','TransInfo reported that submission of the preliminary design to Białołęka district for review moved from Q3 2026 to Q1 2027.',['III kw. 2026 → I kw. 2027 · uzgodnienia dzielnicowe','Q3 2026 → Q1 2027 · district review']),
    ],
    administrative:f('mod26','III kw. 2026 → I kw. 2027 · przekazanie projektu wstępnego do uzgodnień w dzielnicy Białołęka. Według relacji TransInfo zmiana dotyczy przygotowania dokumentacji. Brak potwierdzenia zmiany terminu robót.','Q3 2026 → Q1 2027 · submission of the preliminary design to Białołęka district for review. TransInfo reports a change to the design process. A change to the works schedule has not been confirmed.'),
    current:f('tw25','2030–2033 · planowane roboty. Terminu otwarcia nie podano w raporcie.','2030–2033 · planned works. The report gives no opening date.'),
    cost:f('mod22','1 470 000 zł netto · studium techniczno-ekonomiczne z 2022 r.','PLN 1,470,000 net · 2022 technical and economic study.'),
    estimate:f('schedule26','760 mln zł · szacunek zarządu przytoczony w grudniu 2026 r. Finansowania budowy nie potwierdzono.','PLN 760 million · operator management estimate reported in December 2026. Construction funding was unconfirmed.'),
    warnings:[f('mod22','Przebudowa węzła Jagiellońska / Trasa AK i finansowanie wpływają na wybór rozwiązania oraz kolejność etapów.','The Jagiellońska / Trasa AK junction and funding affect alignment choice and the order of phases.')],
  },
  {
    id:'zielona',name:'Tramwaj na Zieloną Białołękę',short:'Zielona Białołęka',type:'tram',districts:['Białołęka','Targówek'],color:'#849486',stage:'design',confidence:'primary',revised:true,
    route:f('green26','Od Rembielińskiej przez Matki Teresy z Kalkuty, rejon metra Kondratowicza, św. Wincentego i Głębocką, w kierunku osiedla Derby i pętli przy ul. Zaułek.','From Rembielińska via Matki Teresy z Kalkuty, the area of Kondratowicza metro station, św. Wincentego and Głębocka, towards Derby and the loop near ul. Zaułek.'),
    scope:f('green18','Wariant opisany w 2018 r. jest materiałem historycznym. Raport 2025 podaje, że po ponownej analizie wybrano wariant do dalszych prac.','The operator’s 2018 concept is historical. The 2025 report records selection of an option for further work after a new appraisal.'),
    benefit:f('green16','Dojazd ze wschodniej Białołęki do metra M2 i do istniejącej sieci tramwajowej na Bródnie.','Connects eastern Białołęka to M2 and the existing Bródno tram network.'),
    status:f('tw25','Dokumentacja projektowa. W 2025 r. wybrano wariant do dalszego opracowania; w styczniu 2026 r. uruchomiono opcję dokumentacji P+R przy ul. Zaułek.','Design documentation. An option was selected for development in 2025; the design option for the ul. Zaułek park-and-ride was exercised in January 2026.'),
    earliest:m('2016-11','announcement','green16','Dzielnica opisała decyzję o rozpoczęciu przygotowań w korytarzu św. Wincentego–Głębocka. Publikacja podawała 2022 r. i odnotowała wcześniejsze założenie rozpoczęcia budowy po 2025 r.','The district reported a decision to start preparations along św. Wincentego and Głębocka. It gave 2022 as the target and noted a prior assumption of works starting after 2025.',['2022 · ówczesny cel ukończenia','2022 · completion target at the time']),
    milestones:[
      m('2018-04-23','study','green18','Operator opublikował opis rozważanego układu i przystanków.','The operator published a description of its then-proposed alignment and stops.'),
      m('2023-07-27','approval','greenApproval','Dzielnica poinformowała o uzyskaniu decyzji środowiskowej dla korytarza św. Wincentego–Głębocka.','The district announced an environmental decision for the św. Wincentego–Głębocka corridor.'),
      m('2024-09-12','design','tw25','Umowa projektowa z Voessing Polska obejmuje ponowną analizę wariantów.','The Voessing Polska design contract includes a fresh alternatives appraisal.'),
      m('2025-10-23','funding','funding','Operator wskazał trasę w pakiecie inwestycji finansowanych z KPO.','The operator listed the route in the national recovery plan funding package.'),
      m('2026-12-17','revision','schedule26','Najnowsza relacja o harmonogramie rozróżnia prace projektowe i budowę.','The latest reporting distinguishes design from planned construction.',['2028–2030 · plan robót','2028–2030 · planned works']),
    ],
    current:f('schedule26','2028–2030 · przedział robót przytaczany w grudniu 2026 r. Brak potwierdzonej daty otwarcia.','2028–2030 · works window reported in December 2026. No confirmed passenger opening date.'),
    length:f('green26','Około 6,5 km w opisie projektu z 2024 r.','About 6.5 km in the 2024 project description.'),
    stops:f('green26','Kondratowicza (M2), rejon Głębockiej i Derby, pętla przy Zaułku. Lokalizacje pośrednie zależą od dokumentacji.','Kondratowicza (M2), the Głębocka and Derby areas, and the Zaułek loop. Intermediate locations depend on the design.'),
    cost:f('green26','Ponad 25 mln zł brutto · umowa na dokumentację projektową.','More than PLN 25 million gross · design documentation contract.'),
    estimate:f('schedule26','737 mln zł · wycena przytoczona w relacji z grudnia 2026 r., bez podpisanej umowy na roboty w przywołanym źródle.','PLN 737 million · estimate reported in December 2026, with no signed works contract in the cited account.'),
    warnings:[f('green26','Przekroczenie S8 i włączenie w układ drogowy są elementami projektu. Wczesne koncepcje nie rozstrzygają końcowego układu torów.','The S8 crossing and road interfaces are part of the design. Early concepts do not establish the final track layout.')],
  },
  {
    id:'winnica',name:'Pętla Winnica',short:'Winnica',type:'hub',districts:['Białołęka'],color:'#b7aa8a',stage:'environment',confidence:'contemporary',revised:true,
    route:f('win17','Docelowa pętla autobusowo-tramwajowa z P+R przy przecięciu ul. Światowida i ul. Modlińskiej. Na mapie pokazujemy rejon węzła, bez fikcyjnego przebiegu torów.','A permanent bus and tram interchange and park-and-ride near ul. Światowida and ul. Modlińska. The map shows the location area without inventing track geometry.'),
    scope:f('winOpening','Tramwaje do tymczasowego krańca Winnica kursują od 2021 r. Docelowy węzeł jest inną inwestycją.','Passenger trams reached the temporary Winnica terminus in 2021. The permanent interchange is a separate project.'),
    benefit:f('win20','Wspólne perony przesiadkowe i możliwość pozostawienia samochodu przed dalszą podróżą komunikacją miejską.','Shared transfer platforms and the option to park before continuing by public transport.'),
    status:f('win26','Przygotowania środowiskowe według opublikowanego stanowiska ZTM. Nie znaleziono publicznego dokumentu potwierdzającego zamknięcie tej procedury.','Environmental preparations, according to a published ZTM statement. No public document confirming the procedure had concluded was located.'),
    earliest:m('2017-02-26','announcement','win17','Publicznie przedstawiono docelowy węzeł. ZTM mówił o pętli w 2021 r. i pełnym węźle w 2023 r.','The permanent interchange was publicly described. ZTM spoke of a loop in 2021 and a full interchange in 2023.',['2021 · pętla; 2023 · węzeł','2021 · loop; 2023 · interchange']),
    milestones:[
      m('2017-04','study','winArchive','Dzielnica potwierdziła przygotowywanie koncepcji węzła przez ZTM.','The district confirmed ZTM was preparing an interchange concept.'),
      m('2020-02-04','procurement','win20','Przetarg na koncepcję architektoniczną, studium wykonalności i kartę przedsięwzięcia.','Tender for the architectural concept, feasibility study and project information sheet.'),
      m('2021-09-04','opening','winOpening','Otwarto tymczasowy kraniec Winnica. Otwarcie nie obejmowało docelowego węzła.','The temporary Winnica terminus opened. This did not include the permanent interchange.'),
      m('2024-12-18','study','win26','ZTM podpisał umowę na raport i pozyskanie decyzji środowiskowej.','ZTM commissioned an environmental report and application for the decision.'),
      m('2026','revision','win26','ZTM wskazał termin umowny prac środowiskowych, a nie otwarcia węzła.','ZTM gave the contractual deadline for environmental work, not an interchange opening date.',['30.09.2026 · dokumentacja środowiskowa','30 Sep 2026 · environmental work']),
    ],
    current:f('win26','Nie odnaleziono oficjalnej daty otwarcia docelowego węzła. Relacja branżowa wskazuje lata 30. jako najwcześniejszą perspektywę.','No official opening date for the permanent interchange was found. Trade reporting places it in the 2030s at the earliest.'),
    estimate:f('winParking','Około 176 mln zł netto · szacunek cytowany dla koncepcji P+R, nie cena realizacji z umowy.','About PLN 176 million net · reported park-and-ride concept estimate, not a construction contract price.'),
    warnings:[f('win17','Pierwotna zapowiedź rozdzielała pozyskanie gruntów, układ pętli i budowę parkingu.','The original announcement distinguished land acquisition, the loop and the car park.')],
  },
  {
    id:'goclaw',name:'Tramwaj na Gocław',short:'Gocław',type:'tram',districts:['Praga-Południe'],color:'#ca9b64',stage:'design',confidence:'retrospective',revised:true,
    route:f('gocRoute','Od al. Jerzego Waszyngtona w rejonie Kanału Wystawowego, przez al. Stanów Zjednoczonych i wzdłuż ul. gen. Tadeusza Bora-Komorowskiego do pętli Gocław.','From al. Jerzego Waszyngtona near Kanał Wystawowy, across al. Stanów Zjednoczonych and along ul. gen. Tadeusza Bora-Komorowskiego to pętla Gocław.'),
    scope:f('goc16','Konsultacje przedstawiały kilka wariantów przez Saską Kępę. Historyczną opcję na mapie oznaczono odrębnie, bez sugerowania aktualności.','Consultations presented several options through Saska Kępa. The historical alternative is marked separately on the map.'),
    benefit:f('goc25','Pierwsza linia tramwajowa na osiedlu Gocław, z włączeniem w istniejącą trasę w al. Waszyngtona.','The first tram route serving osiedle Gocław, joining the existing tracks in al. Waszyngtona.'),
    status:f('tw25','Projekty wykonawcze i aktualizacja dokumentacji. Umowę zawarto w 2025 r.; raport odróżnia dokumentację, prawo do terenu i pozwolenia od robót.','Detailed design and documentation updates. The contract was signed in 2025; the report separates design, land rights and permits from construction.'),
    earliest:m('2006','announcement','goc06','Późniejsza relacja odnotowuje publiczną zapowiedź z 2006 r. Nie ustalono dokładnej daty ani równoważności z dzisiejszym wariantem.','A later account records a public announcement in 2006. The exact date and equivalence to the present alignment were not established.'),
    milestones:[
      m('2016-02-15','announcement','gocTarget','Relacja o wariantach przywołuje wcześniejsze przewidywane lata realizacji.','Reporting on the route options cites the earlier intended delivery window.',['2020–2022 · ówczesne założenie','2020–2022 · expectation at the time']),
      m('2016-11','study','goc16','Mieszkańcom przedstawiono warianty połączenia Gocławia i Saskiej Kępy.','Residents were shown alternatives for connecting Gocław and Saska Kępa.'),
      m('2025-07-25','procurement','goc25','Wybrano ofertę Databout na dokumentację; komunikat wskazuje ważną decyzję środowiskową.','Databout’s design bid was selected; the notice records a valid environmental decision.'),
      m('2025-10-23','funding','funding','Operator uwzględnił trasę w pakiecie KPO.','The operator included the route in the recovery plan package.'),
      m('2025','revision','tw25','Raport przesuwa początek okna robót z 2028 na 2027 r. względem części opisującej 2024 r.','Compared with its 2024 entry, the report brings the start of the works window forward from 2028 to 2027.',['2027–2030 · plan robót','2027–2030 · planned works']),
    ],
    current:f('schedule26','IV kw. 2027 · planowany początek robót według relacji z grudnia 2026 r. Zakończenie do 2030 r. jest warunkiem dofinansowania. Nie potwierdzono terminu otwarcia.','Q4 2027 · planned start of works in December 2026 reporting. Completion by 2030 is a funding condition. The opening date has not been confirmed.'),
    length:f('goc25','Około 3,6 km nowej trasy.','About 3.6 km of new route.'),
    stops:f('gocRoute','7 przystanków na nowym odcinku według prezentacji operatora. Pętla Gocław to projektowany kraniec.','Seven stops on the new section in the operator’s presentation. Pętla Gocław is the planned terminus.'),
    cost:f('goc25','Nieco ponad 9 mln zł brutto · wybrana oferta na dokumentację, nie na roboty.','Just over PLN 9 million gross · selected design bid, excluding construction.'),
    estimate:f('schedule26','616 mln zł · wycena przytoczona w relacji z grudnia 2026 r., w tym 108 mln zł na pozyskanie gruntów.','PLN 616 million · estimate reported in December 2026, including PLN 108 million for land acquisition.'),
    warnings:[f('tw25','Pozyskanie prawa do nieruchomości i decyzji umożliwiających budowę pozostaje osobnym etapem.','Securing land rights and decisions authorising construction is a separate stage.')],
  },
  {
    id:'m3',name:'III linia metra — M3',short:'Metro M3',type:'metro',districts:['Praga-Północ','Praga-Południe'],color:'#8ca4bc',stage:'design',confidence:'contemporary',revised:true,
    route:f('m3','Etap I – Praga, od Stadionu Narodowego przez Dworzec Wschodni i Rondo Wiatraczna do Gocławia. Projekt obejmuje też odgałęzienie do STP Kozia Górka.','Stage I – Praga, from Stadion Narodowy via Dworzec Wschodni and Rondo Wiatraczna to Gocław. The project also includes a branch to the Kozia Górka depot.'),
    scope:f('m3History','Atlas obejmuje pierwszy odcinek. Dawne koncepcje odnogi M2 i późniejsze przedłużenia M3 nie są liczone jako ten sam zakres.','The atlas covers the initial section. Earlier M2 branch concepts and later M3 extensions are outside that scope.'),
    benefit:f('m3','Przesiadka na M2 przy Stadionie Narodowym oraz powiązanie z koleją przy Dworcu Wschodnim.','Provides an M2 interchange at Stadion Narodowy and a rail connection at Dworzec Wschodni.'),
    status:f('m3History','Trwają prace projektowe etapu I. Historia projektu wskazuje na dokumentację i pozwolenia planowane do 2027 r. oraz potrzebę decyzji środowiskowej.','Stage I is in design. The operator’s project history lists design and permits through 2027 and notes the need for an environmental decision.'),
    earliest:m('2018-09-18','announcement','m318','Publiczna propozycja odcinka Stadion Narodowy–Gocław wskazywała przebieg przez Rondo Wiatraczna. Była zapowiedzią i nie stanowiła zgody na budowę.','A public proposal for Stadion Narodowy–Gocław identified a route via Rondo Wiatraczna. It was an announcement and did not authorise construction.'),
    milestones:[
      m('2019-07-16','study','m3History','Otwarto oferty na studium techniczne I etapu, w tym dla STP Kozia Górka.','Bids opened for the Stage I technical study, including the Kozia Górka depot.'),
      m('2021','announcement','m3','Komunikaty z etapu prac przedprojektowych podawały 2028 r. jako horyzont zakończenia pierwszego etapu.','Pre-design announcements gave 2028 as the horizon for completion of Stage I.',['2028 · dawne założenie zakończenia','2028 · previous completion assumption']),
      m('2024-02-23','procurement','m3','Potwierdzono wybór konsorcjum ILF i Metroprojekt do projektowania.','Selection of the ILF and Metroprojekt consortium for design was confirmed.'),
      m('2024','revision','m3','Późniejszy komunikat operatora wskazuje 2028 r. jako warunkowy start budowy, zależny od finansowania.','A later operator notice gives 2028 as a funding-dependent start date.',['2028 · możliwy start robót','2028 · possible start of works']),
      m('2026-12-08','procedure','m3Rdos','RDOŚ ogłosił możliwość wglądu w dokumentację i składania uwag przed wydaniem decyzji środowiskowej dla etapu I.','RDOŚ announced that parties could review the documentation and make representations ahead of the Stage I environmental decision.'),
    ],
    administrative:f('m3Rdos','8 grudnia 2026 r. RDOŚ ogłosił możliwość zapoznania się z aktami i wypowiedzenia się w postępowaniu przed wydaniem decyzji środowiskowej.','On 8 December 2026, RDOŚ announced that parties could inspect the case documents and make representations ahead of an environmental decision.'),
    current:f('m3','2028 · możliwy początek budowy przy zapewnieniu finansowania. Brak potwierdzonej daty otwarcia.','2028 · possible construction start if funding is secured. No confirmed opening date.'),
    length:f('m3','8,1 km · zakres podany dla etapu I.','8.1 km · published Stage I length.'),
    stops:f('m3','Stadion Narodowy (istniejąca stacja), Dworzec Wschodni, Mińska, Rondo Wiatraczna, Ostrobramska, Jana Nowaka-Jeziorańskiego, Gocław.','Stadion Narodowy (existing station), Dworzec Wschodni, Mińska, Rondo Wiatraczna, Ostrobramska, Jana Nowaka-Jeziorańskiego, Gocław.'),
    cost:f('m3','78 181 260 zł brutto · wybrana oferta na prace projektowe.','PLN 78,181,260 gross · selected bid for design work.'),
    warnings:[f('m3','Finansowanie budowy i decyzje administracyjne są odrębne od zamówienia projektu.','Construction funding and administrative decisions are separate from the design commission.')],
  },
];

export const getProject = (id: string) => projects.find(project => project.id === id);
export const age = (first:string, today:Date) => {
  const [year = 0, month, day] = first.split('-').map(Number);
  if (!month) return {years: Math.max(0,today.getUTCFullYear()-year), months:0, approximate:true};
  const months = Math.max(0,(today.getUTCFullYear()-year)*12 + today.getUTCMonth()+1-month - (day && today.getUTCDate()<day ? 1:0));
  return {years:Math.floor(months/12), months:months%12, approximate:!day};
};
export const monumentHeight = (first:string, today:Date) => {
  const value = age(first,today);
  return value.years + value.months/12;
};
export function commute(current:number, future:number, days:number, weeks:number) {
  const daily = 2 * (current-future);
  const annual = daily*days*weeks/60;
  return [daily,annual/12,annual,annual/8];
}
