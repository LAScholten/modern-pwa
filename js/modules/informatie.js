// InformatieManager - Uitgebreide handleiding in 3 talen (NL, EN, DE)
// Gebaseerd op de actuele werking van alle modules van de Eurasier Friends International PWA
class InformatieManager {
    constructor() {
        console.log('InformatieManager geïnitialiseerd');
        this.detectLanguage();
    }

    // Detecteer taal uit localStorage of standaard Nederlands
    detectLanguage() {
        this.currentLang = localStorage.getItem('appLanguage') || 'nl';
        if (!['nl', 'en', 'de'].includes(this.currentLang)) {
            this.currentLang = 'nl';
        }
        console.log(`Taal gedetecteerd: ${this.currentLang}`);
    }

    // Escape voor eventuele dynamische waarden
    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = String(text);
        return div.innerHTML;
    }

    // Badge-helper voor rol-aanduidingen tussen haakjes
    getRoleBadgeHTML(roleKey, label) {
        if (!label) return '';
        const classMap = {
            all: 'bg-secondary-subtle text-secondary-emphasis border border-secondary-subtle',
            plus: 'bg-success-subtle text-success-emphasis border border-success-subtle',
            admin: 'bg-danger-subtle text-danger-emphasis border border-danger-subtle'
        };
        const badgeClass = classMap[roleKey] || classMap.all;
        return `<span class="badge ${badgeClass} ms-1 fw-normal">(${label})</span>`;
    }

    // Volledige vertalingen en gestructureerde handleiding in NL, EN en DE
    getTranslations() {
        return {
            nl: {
                modalTitle: 'Handleiding & Werkwijze',
                infoTitle: 'Volledige handleiding van de applicatie',
                infoText: 'Hieronder vindt u per onderdeel een duidelijke uitleg van alle functies. Waar rechten verschillen, staat tussen haakjes vermeld voor welke rol een functie beschikbaar is.',
                closeBtn: 'Sluiten',
                expandAll: 'Alles openen',
                collapseAll: 'Alles sluiten',
                roleLegendTitle: 'Legenda gebruikersrollen',
                roles: {
                    all: 'Voor iedereen',
                    plus: 'Alleen voor Admin en Gebruiker+',
                    admin: 'Alleen voor Admin'
                },
                sections: [
                    {
                        id: 'disclaimer',
                        icon: 'bi-exclamation-triangle',
                        headerClass: 'text-warning-emphasis',
                        title: 'Disclaimer & Verantwoordelijkheid',
                        role: 'all',
                        open: true,
                        body: `
                            <p>Deze database is interactief: <strong>Gebruiker+</strong> en <strong>Admin</strong> kunnen zelf gegevens invoeren en bijwerken. Zo ontstaat er een zo compleet mogelijk beeld van de Eurasier-populatie.</p>
                            <div class="alert alert-warning mb-2">
                                <strong>Belangrijk:</strong> Het beheer is niet verantwoordelijk voor de juistheid van de ingevoerde gegevens of voor gemaakte combinaties en hun nakomelingen. Controleer <strong>altijd</strong> alle officiële documenten (zoals stamboom en gezondheidsuitslagen) bij de eigenaar of fokker voordat u een dekreu gebruikt of een pup koopt. De verantwoordelijkheid voor deugdelijk onderzoek ligt te allen tijde bij de gebruiker.
                            </div>
                            <p class="mb-0">Voor uitleg over de genetische berekeningen (<strong>COI 6 Gen</strong>, <strong>COI Alle Gen</strong> en <strong>AVK 6 Gen</strong>) en hun beperkingen kunt u ook altijd de aparte <strong>Disclaimer</strong>-melding in het menu openen.</p>
                        `
                    },
                    {
                        id: 'roles',
                        icon: 'bi-person-badge',
                        title: 'Gebruikersrollen & Rechten',
                        role: 'all',
                        open: true,
                        body: `
                            <p>De applicatie kent drie niveaus van rechten:</p>
                            <ul class="mb-0">
                                <li class="mb-2"><strong>Gebruiker:</strong> Kan alle rasinformatie lezen, honden en kennels zoeken, 5-generatie stambomen bekijken, voorouderanalyses uitvoeren, foto's bekijken, nest aankondigingen en dekreuen bekijken, de Top 100 inzien, eigen <em>Privé Informatie</em> bijhouden en een <em>Hond Overdracht</em> aanvragen.</li>
                                <li class="mb-2"><strong>Gebruiker+:</strong> Heeft alle rechten van Gebruiker en kan daarnaast <strong>eigen honden bewerken</strong>, <strong>nieuwe nesten invoeren</strong> (met een teef die op eigen naam staat), <strong>foto's uploaden</strong> en <strong>eigen dekreuen en nest aankondigingen plaatsen en beheren</strong>.</li>
                                <li><strong>Admin:</strong> Heeft volledige rechten. Kan daarnaast <strong>losse nieuwe honden toevoegen</strong>, <strong>alle honden bewerken en verwijderen</strong>, <strong>foto's verwijderen</strong>, <strong>alle dekreuen en nest aankondigingen beheren</strong>, <strong>overdrachtaanvragen goedkeuren/afwijzen en directe overdrachten uitvoeren</strong>, <strong>de laatste aanpassingen (7 dagen) bekijken</strong> en <strong>backups exporteren/importeren</strong>.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'pwa-info',
                        icon: 'bi-book-half',
                        title: 'Dashboard, PWA & Rasinformatie',
                        role: 'all',
                        body: `
                            <p>Op het <strong>Dashboard</strong> leest u hoe u deze Progressive Web App (PWA) direct vanuit uw browser op telefoon, tablet of computer installeert (iOS, Android, Windows, macOS). Een app store is niet nodig en de app blijft automatisch up-to-date.</p>
                            <p>Via het menu kiest u bovendien uw taal (<strong>Nederlands</strong>, <strong>Engels</strong> of <strong>Duits</strong>) en vindt u de volgende informatieve onderdelen:</p>
                            <ul class="mb-0">
                                <li><strong>Historie:</strong> Het ontstaan van de Eurasier (Wolfspitz, Chow Chow en Samojeed), de eerste nestjes (1960), de eerste kennels en de FCI-erkenning in 1973.</li>
                                <li><strong>Karakter:</strong> Algemene karaktereigenschappen, omgang met mensen/kinderen/andere honden, verschillen tussen reu en teef en informatie over castratie/sterilisatie.</li>
                                <li><strong>Gezondheid:</strong> Uitleg over HD, Patella Luxatie (PL), oogonderzoek (ECVO / distichiasis), schildklieronderzoek (TGAA/T4/TSH), Dandy Walker Syndroom (DWLM) en ED.</li>
                                <li><strong>Rasstandaard:</strong> De officiële FCI-rasstandaard (publicatie 17-02-2020, Groep 5, Sectie 5) inclusief verhoudingen, kleuren, maten, gewichten en fouten.</li>
                                <li><strong>Standaard kleuren:</strong> Visueel overzicht van de kleurnamen zoals die eenduidig in de database worden gebruikt (<em>Blond, Blondgrijs, Grijsblond, Blondrood, Roodblond, Rood, Roodgrijs, Wolfsgrau, Wildkleur, Zwart, Zwart met aftekeningen, Wit, Piebold</em>).</li>
                                <li><strong>Boek:</strong> Informatie over het boek (NL/EN verkrijgbaar via <em>leoneurasier@gmail.com</em>; Duits is nog niet beschikbaar).</li>
                            </ul>
                        `
                    },
                    {
                        id: 'search',
                        icon: 'bi-search',
                        title: 'Hond Zoeken & Details',
                        role: 'all',
                        body: `
                            <p>Het zoeken werkt <strong>accent-ongevoelig</strong> (bijv. <em>ä</em>, <em>ö</em>, <em>é</em> of <em>ß</em> maken geen verschil). Typ altijd minimaal <strong>2 tekens</strong>. Er zijn twee zoekopties:</p>
                            <ul>
                                <li><strong>Zoek hond op naam (of naam + kennelnaam):</strong> Typ een naam, een combinatie van naam en kennelnaam (volgorde maakt niet uit) of een stamboomnummer. Klik op een resultaat om alle details te openen (max. 100 resultaten per zoekopdracht).</li>
                                <li><strong>Zoek hond op kennelnaam:</strong> Typ (een deel van) een kennelnaam. De resultaten worden gegroepeerd per kennel met het aantal honden en een voorbeeldhond. Klik op een kennel om de volledige lijst van die kennel te bekijken, gesorteerd van jong naar oud. Een rood driehoekje (<strong>!</strong>) geeft aan dat er opmerkingen of eigen privé-notities bij die hond staan.</li>
                            </ul>
                            <p><strong>Wat ziet u bij de hondendetails?</strong></p>
                            <ul class="mb-0">
                                <li>Basisgegevens (stamboomnr, ras, geslacht, vachtkleur, geboorte- en overlijdensdatum, land, postcode) en klikbare kaarten van <strong>Vader</strong> en <strong>Moeder</strong>.</li>
                                <li><strong>Gezondheidsgegevens:</strong> HD, ED, PL, Ogen (+ verklaring), Dandy Walker, LÜW/LTV, Schildklier (+ toelichting), <strong>Hypercholestrolmia (HC)</strong> en <strong>Polioencephalopathy-PE (PE)</strong>.</li>
                                <li><strong>Foto's:</strong> Klik op een kleine foto om deze schermvullend te vergroten.</li>
                                <li><strong>Stamboom-knop:</strong> Opent direct de 5-generatie stamboom.</li>
                                <li><strong>Nakomelingen:</strong> Toont een lijst met alle nakomelingen, hun ouders, gezondheidsgegevens (incl. LÜW/LTV) en geboortejaar. Klik op een rij voor alle details.</li>
                                <li><strong>Broers &amp; zussen:</strong> Toont volle broers/zussen (groen bovenaan) en halfbroers/zussen met alle gezondheidsgegevens. Klik op een rij voor details.</li>
                                <li><strong>Opmerkingen &amp; Privé Informatie:</strong> Openbare opmerkingen en (indien ingevuld) uitsluitend uw eigen privé-notities.</li>
                                <li>Op mobiel klapt de zoeklijst na het kiezen van een hond automatisch in; via <em>Terug naar zoeken</em> gaat u terug naar de lijst.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'pedigree',
                        icon: 'bi-diagram-3',
                        title: 'Stamboom, COI / AVK & Voorouder Analyse',
                        role: 'all',
                        body: `
                            <p>De stamboom toont <strong>5 generaties</strong> (de hoofdhond + 4 generaties voorouders = 31 kaarten). Op smalle schermen kunt u horizontaal scrollen.</p>
                            <ul>
                                <li><strong>Kleur en iconen op een kaart:</strong> Blauwe zijrand = reu, rode zijrand = teef. Een <strong>camera-icoon</strong> betekent dat er foto's zijn. Een <strong>rood driehoekje met uitroepteken</strong> betekent dat er openbare opmerkingen of eigen privé-notities aanwezig zijn.</li>
                                <li><strong>Klik op een kaart</strong> voor een popup met foto's, basisgegevens, gezondheid (inclusief <strong>LÜW/LTV</strong>, <strong>HC</strong> en <strong>PE</strong> — onbekende HC/PE-waarden worden in deze popup verborgen), opmerkingen en eigen privé-notities.</li>
                                <li><strong>Navigatie in de stamboom:</strong> Klik in de popup op <strong>Toon stamboom</strong> om de stamboom van die voorouder te openen. Via de knop <strong>Terug</strong> bovenin gaat u stap voor stap terug naar de vorige stamboom.</li>
                                <li><strong>Afdrukken:</strong> Via de knop <strong>Afdrukken</strong> bovenin kunt u de stamboom printen.</li>
                            </ul>
                            <p><strong>De 3 genetische waarden in de popup:</strong></p>
                            <ul>
                                <li><strong>COI 6 Gen:</strong> Exacte inteeltcoëfficiënt over 6 generaties (Wright/kinship-methode, 3 decimalen). Kleurindicatie in de stamboom: groen (&lt; 4%), oranje (4–6%), rood (&gt; 6%).</li>
                                <li><strong>COI Alle Gen:</strong> Exacte inteeltcoëfficiënt over <em>alle</em> beschikbare generaties in de database (3 decimalen).</li>
                                <li><strong>AVK 6 Gen:</strong> Voorouderverliescoëfficiënt over 6 generaties (max. 126 voorouderposities, 2 decimalen). Zweef met de muis over het vakje om de verhouding <em>uniek / totaal</em> te zien.</li>
                            </ul>
                            <p class="mb-0"><strong>Voorouder Analyse (8 generaties):</strong> Via de knop in de stamboombalk krijgt u een overzicht van alle unieke voorouders tot 8 generaties diep (max. 510 posities), met aantal voorkomens (geel = 2×, oranje = 3×, rood = 4+×), de exacte generaties waarin elke hond voorkomt (1–8) en in welke lijn (<em>Vaderlijn</em>, <em>Moederlijn</em> of <em>Beide lijnen</em>).</p>
                        `
                    },
                    {
                        id: 'breeding',
                        icon: 'bi-calendar-heart',
                        title: 'Fok Planning (Combinatie & Zoek een Reu)',
                        role: 'all',
                        body: `
                            <p>Binnen <strong>Fok Planning</strong> kunt u kiezen uit twee methodes:</p>
                            <h6 class="mt-3 mb-2">1. Reu en Teef Combinatie</h6>
                            <ul>
                                <li>Selecteer een specifieke teef (moeder) en reu (vader) door minimaal <strong>2 letters</strong> te typen (naam, kennelnaam of stamboomnummer).</li>
                                <li>U ziet direct de gegevens en ouders van beide honden.</li>
                                <li>Klik op <strong>Toon Toekomstige Pup Stamboom</strong> om een voorspelde 5-generatie stamboom te genereren.</li>
                                <li>Klik op de groene kaart van de <strong>Toekomstige Pup</strong> voor de voorspelde <strong>COI 6 Gen</strong>, <strong>COI Alle Gen</strong>, <strong>AVK 6 Gen</strong> én de tabel <strong>Gezondheid in de lijn (6 generaties)</strong> waarin de moederlijn en vaderlijn direct naast elkaar worden vergeleken (HD, ED, PL, Ogen, Dandy Walker en Schildklier).</li>
                                <li>Ook hier zijn <em>Voorouder Analyse (8 gen)</em>, <em>Afdrukken</em>, <em>Toon stamboom</em> en <em>Terug</em> beschikbaar.</li>
                            </ul>
                            <h6 class="mt-3 mb-2">2. Zoek een Reu</h6>
                            <ul>
                                <li>Selecteer uw teef om automatisch de <strong>Combinatie COI 6g</strong> voor elke gevonden reu te laten berekenen en tonen (dit werkt ook als u <em>Max COI</em> leeg laat of 0 invult; komma's zoals <em>6,5</em> worden ondersteund).</li>
                                <li>Filter op <strong>Ras</strong>, <strong>Geboren na</strong> (<code>dd-mm-jjjj</code>), <strong>Max COI 6 Generations</strong> (%), <strong>Uitgesloten honden</strong> en <strong>Uitgesloten kennels</strong> in de eerste 1–6 generaties (standaard 3), en op <strong>Gezondheid</strong> (HD, PL, Ogen, Dandy Walker, Tgaa, ED).</li>
                                <li><strong>Automatische HC/PE-regels:</strong> Honden die lijder zijn van <strong>HC</strong> of <strong>PE</strong> worden <em>nooit</em> getoond (ook niet zonder actief gezondheidsfilter). In de resultatentabel staan HC en PE als eigen kolommen (<em>Vrij / Drager / ?</em>).</li>
                                <li><strong>Sortering resultaten:</strong> De volgorde wordt bepaald op <code>HD → PL → Ogen → Dandy Walker → Tgaa → ED</code>. Bij gelijke score wordt verder gesorteerd op <strong>HC</strong> en daarna <strong>PE</strong> (<em>Vrij → Drager → Onbekend</em>), en daarna alfabetisch op naam.</li>
                                <li>Kleurindicatie Combinatie COI 6g in deze lijst: groen (≤ 5%), geel (≤ 10%), oranje (≤ 20%), rood (&gt; 20%).</li>
                                <li class="mb-0"><strong>Tip:</strong> Klik op de naam van een reu in de lijst om direct zijn stamboom te openen.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'photos',
                        icon: 'bi-images',
                        title: 'Foto Galerij',
                        role: 'all',
                        body: `
                            <ul class="mb-0">
                                <li><strong>Foto's Bekijken</strong> ${this.getRoleBadgeHTML('all', 'Voor iedereen')}: Blader door alle foto's van de database (12 per pagina, nieuwste eerst). Klik op een foto om deze schermvullend te openen.</li>
                                <li><strong>Foto Uploaden</strong> ${this.getRoleBadgeHTML('plus', 'Alleen voor Admin en Gebruiker+')}: Zoek een hond (min. 1 teken), kies een foto (max. <strong>5 MB</strong>; JPG, PNG, GIF of WebP) en klik op uploaden. Foto's groter dan 1 MB worden automatisch gecomprimeerd. Onderaan ziet u uw 6 meest recente uploads.</li>
                                <li><strong>Foto Verwijderen</strong> ${this.getRoleBadgeHTML('admin', 'Alleen voor Admin')}: Admins zien bij foto's in de galerij een verwijderknop (prullenbak).</li>
                            </ul>
                        `
                    },
                    {
                        id: 'litters-announcements',
                        icon: 'bi-megaphone',
                        title: 'Nest Aankondigingen',
                        role: 'all',
                        body: `
                            <ul class="mb-0">
                                <li><strong>Nest aankondigingen Bekijken</strong> ${this.getRoleBadgeHTML('all', 'Voor iedereen')}: Toont <strong>1 aankondiging per pagina</strong> (nieuwste eerst) met gegevens en foto's van vader en moeder, geboortedatum, aantal reuen en teven, beschrijving en een e-mailadres met <strong>Kopieer e-mailadres</strong>-knop. Via <strong>Bekijk stamboom pups</strong> opent u direct de voorspelde stamboom van het nest, en via <strong>Nestfoto's</strong> bekijkt u alle foto's van het nest met bijbehorende opmerkingen.</li>
                                <li><strong>Nest aankondigingen Beheren</strong> ${this.getRoleBadgeHTML('plus', 'Alleen voor Admin en Gebruiker+')}: Plaats, bewerk of verwijder aankondigingen. <em>Gebruiker+</em> beheert alleen <strong>eigen</strong> aankondigingen; <em>Admin</em> beheert <strong>alle</strong> aankondigingen. Verplichte velden: vader, moeder, kennelnaam, geboortedatum, aantal reuen en aantal teven. (Vader en moeder zijn bij bewerken niet meer aan te passen.) Per nest kunt u maximaal <strong>15 nestfoto's</strong> (max. 5 MB per stuk) uploaden, elk met een eigen opmerking.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'stud-dogs',
                        icon: 'bi-gender-male',
                        title: 'Dek Reuen',
                        role: 'all',
                        body: `
                            <ul class="mb-0">
                                <li><strong>Dek Reuen Bekijken</strong> ${this.getRoleBadgeHTML('all', 'Voor iedereen')}: Overzicht van alle geplaatste dekreuen (op mobiel horizontaal veegbaar) met complete gezondheidsgegevens (HD, ED, Patella, Ogen + toelichting, Dandy Walker, Schildklier + toelichting), land, e-mail, foto's en de knop <strong>Bekijk Stamboom</strong>.</li>
                                <li><strong>Dek Reuen Beheren</strong> ${this.getRoleBadgeHTML('plus', 'Alleen voor Admin en Gebruiker+')}: Plaats uw reu als dekreu (zoek op min. 2 letters). Status (<em>Actief/Inactief</em>), beschrijving en foto's zijn hier te beheren. Verplichte velden: <strong>hond, HD, Dandy Walker, Schildklier en Land</strong>. De ingevulde gezondheidsgegevens en het land worden direct opgeslagen bij de hond in de hoofddatabase. Uw e-mailadres wordt automatisch overgenomen uit uw profiel. <em>Gebruiker+</em> ziet en beheert alleen eigen dekreuen; <em>Admin</em> beheert alle dekreuen.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'top100',
                        icon: 'bi-bar-chart-steps',
                        title: 'Top 100 Meest Voorkomende Voorouders',
                        role: 'all',
                        body: `
                            <p>Geeft voor <strong>reuen</strong> en <strong>teven</strong> apart de <strong>Top 100</strong> meest voorkomende voorouders over <strong>10 generaties diep</strong>. Hoe hoger het getal, hoe dominanter de hond in de genenpoel (gekleurde badges bij &gt;50, &gt;100, &gt;200 en &gt;500 voorkomens).</p>
                            <ul class="mb-0">
                                <li><strong>Totaal overzicht (alle honden):</strong> Gebruikt <em>alle</em> honden in de database als startpunt en telt al hun voorouders tot 10 generaties terug, zonder leeftijds- of datumfilter.</li>
                                <li><strong>Actuele genenpoel (via levende honden, vanaf 1985):</strong> Telt uitsluitend voorouders van honden die jonger zijn dan <strong>15 jaar</strong>. Voorouders zonder geboortedatum of geboren <strong>vóór 1985</strong> worden niet meegeteld.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'private-info',
                        icon: 'bi-lock',
                        title: 'Privé Informatie',
                        role: 'all',
                        body: `
                            <p>Hier slaat u vertrouwelijke notities op bij een hond. <strong>Deze notities zijn uitsluitend voor u zichtbaar</strong> (ook wanneer u de hond later opzoekt via <em>Hond Zoeken</em> of de <em>Stamboom</em>).</p>
                            <ul class="mb-0">
                                <li><strong>Tab Zoeken:</strong> Zoek een hond op naam/kennelnaam (min. 2 tekens), klik op <strong>Info Laden</strong>, typ uw notities (het tekstvak groeit automatisch mee) en klik op <strong>Opslaan</strong> (of <strong>Wissen</strong> om de tekst leeg te maken).</li>
                                <li><strong>Tab Mijn notities:</strong> Geeft een overzicht van alle honden waarbij u notities heeft opgeslagen, inclusief de volledige tekst en de datum van de laatste bewerking. Klik op een hond om de detail-popup met ouders, gezondheid, foto's en stamboomknop te openen.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'transfer',
                        icon: 'bi-arrow-left-right',
                        title: 'Hond Overdracht',
                        role: 'all',
                        body: `
                            <p>In de database staat elke hond op naam van degene die hem heeft ingevoerd (bijvoorbeeld de fokker die een nest invoert). Zo wordt voorkomen dat anderen gegevens van uw hond kunnen wijzigen.</p>
                            <ul class="mb-0">
                                <li><strong>Overdracht Aanvragen</strong> ${this.getRoleBadgeHTML('all', 'Voor iedereen')}: Zoek uw hond (min. 2 tekens), selecteer deze uit de lijst, controleer de huidige eigenaar en klik op <strong>Verstuur Aanvraag</strong>. (Dit kan niet als u al eigenaar bent.) Na goedkeuring door de beheerder staat de hond op uw naam en kunt u de gegevens bijwerken (let op: voor extra functies zoals een nest invoeren heeft u wel <em>Gebruiker+</em> nodig).</li>
                                <li><strong>Beheer Aanvragen</strong> ${this.getRoleBadgeHTML('admin', 'Alleen voor Admin')}: Bekijk alle openstaande overdrachtaanvragen en klik op <strong>Goedkeuren</strong> (zet de hond direct op naam van de aanvrager) of <strong>Afwijzen</strong>.</li>
                                <li><strong>Directe Overdracht</strong> ${this.getRoleBadgeHTML('admin', 'Alleen voor Admin')}: Draag een hond direct over aan een andere gebruiker (zoeken op e-mail) of maak een nieuwe eigenaar aan, inclusief overdrachtsdatum en opmerkingen.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'manage-dogs',
                        icon: 'bi-pencil-square',
                        title: 'Honden & Nesten Invoeren en Bewerken',
                        role: 'plus',
                        body: `
                            <ul class="mb-0">
                                <li class="mb-2"><strong>Nieuwe Hond Toevoegen</strong> ${this.getRoleBadgeHTML('admin', 'Alleen voor Admin')}: Voeg een losse hond toe. Verplichte velden: <em>Naam</em>, <em>Stamboomnummer</em> en <em>Ras</em>. Ondersteunt recente rassen, zoekbare ouder-dropdowns (min. 2 letters), alle gezondheidsvelden (incl. <strong>HC</strong> en <strong>PE</strong>), datums (<code>DD-MM-JJJJ</code>), locatie, opmerkingen en een foto (max. 5 MB).</li>
                                <li class="mb-2"><strong>Nieuw Nest Toevoegen</strong> ${this.getRoleBadgeHTML('plus', 'Alleen voor Admin en Gebruiker+')}: Voer snel meerdere pups van één nest achter elkaar in. De ouderdetails blijven staan na het opslaan van een pup; alleen de nestdetails worden gereset. Toegevoegde pups verschijnen bovenaan met gezondheidsbadges (incl. <strong>LÜW/LTV</strong>, <strong>HC</strong> en <strong>PE</strong>).<br>
                                <strong>Let op:</strong> Als <em>Gebruiker+</em> ziet u bij <em>Moeder</em> alleen teven die op uw naam staan. Vraag anders eerst een <em>Hond Overdracht</em> aan. Verplichte velden: <em>Vader, Moeder, Ras, Naam, Stamboomnummer en Geslacht</em>. Kennelnaam heeft autocomplete, vachtkleur kiest u via de standaard kleurknoppen, LÜW/LTV accepteert alleen cijfers, en foto's &gt; 0,95 MB worden automatisch gecomprimeerd.</li>
                                <li><strong>Data Hond Bewerken</strong> ${this.getRoleBadgeHTML('plus', 'Alleen voor Admin en Gebruiker+')}: Zoek eerst exact op stamboomnummer of op naam/kennelnaam (min. 2 tekens).<br>
                                <em>Gebruiker+</em> ziet en bewerkt alleen <strong>eigen honden</strong>; basisvelden (naam, kennelnaam, stamboomnr, ras, geslacht, ouders, geboortedatum) zijn dan alleen-lezen, terwijl o.a. vachtkleur, overlijdensdatum, alle gezondheidsvelden (incl. <strong>LÜW/LTV</strong> 0–9, <strong>HC</strong> en <strong>PE</strong>), land, postcode, foto (automatisch gecomprimeerd) en opmerkingen wél te wijzigen zijn.<br>
                                <em>Admin</em> ziet en bewerkt <strong>alle honden</strong>, kan alle velden wijzigen en kan honden <strong>verwijderen</strong>.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'last-updates',
                        icon: 'bi-clock-history',
                        title: 'Laatste Aanpassingen (7 dagen)',
                        role: 'admin',
                        body: `
                            <p class="mb-0">Toont alle honden die in de <strong>afgelopen 7 dagen</strong> zijn toegevoegd (badge <em>Nieuw!</em>) of gewijzigd (badge <em>Gewijzigd!</em>), plus het totaal aantal honden in de database. Met <strong>Bekijk alle details</strong> opent u direct alle basis-, afstammings-, gezondheids- (incl. LÜW) en systeemgegevens van de hond.</p>
                        `
                    },
                    {
                        id: 'data-management',
                        icon: 'bi-database-gear',
                        title: 'Data Beheer (Backup Export & Import)',
                        role: 'admin',
                        body: `
                            <p>Beheer drie gescheiden JSON-backups voor een betrouwbare opslag:</p>
                            <ul class="mb-0">
                                <li><strong>Data Backup (Honden):</strong> Exporteert/importeert alle hondengegevens (excl. foto's en privé-info). Bij import worden bestaande honden op stamboomnummer bijgewerkt, nieuwe toegevoegd en ouder-relaties daarna automatisch hersteld.</li>
                                <li><strong>Foto's Backup:</strong> Exporteert/importeert alle foto's en thumbnails. Reeds bestaande foto's (zelfde stamboomnummer en bestandsnaam) worden overgeslagen.</li>
                                <li><strong>Privé Info Backup:</strong> Exporteert/importeert alle vertrouwelijke notities per stamboomnummer (bestaande worden bijgewerkt, nieuwe toegevoegd).</li>
                            </ul>
                        `
                    }
                ]
            },
            en: {
                modalTitle: 'Manual & Workflow',
                infoTitle: 'Complete application manual',
                infoText: 'Below you will find a clear explanation of all features per section. Where permissions differ, the required user role is shown in parentheses.',
                closeBtn: 'Close',
                expandAll: 'Expand all',
                collapseAll: 'Collapse all',
                roleLegendTitle: 'User role legend',
                roles: {
                    all: 'For everyone',
                    plus: 'Admin and User+ only',
                    admin: 'Admin only'
                },
                sections: [
                    {
                        id: 'disclaimer',
                        icon: 'bi-exclamation-triangle',
                        headerClass: 'text-warning-emphasis',
                        title: 'Disclaimer & Responsibility',
                        role: 'all',
                        open: true,
                        body: `
                            <p>This database is interactive: <strong>User+</strong> and <strong>Admin</strong> can enter and update data themselves. This helps create a complete picture of the Eurasier population.</p>
                            <div class="alert alert-warning mb-2">
                                <strong>Important:</strong> Management is not responsible for the accuracy of entered data or for any breeding combinations and their offspring. <strong>Always</strong> verify all official documents (such as pedigrees and health test certificates) with the dog's owner or breeder before using a stud dog or purchasing a puppy. Proper research always remains your responsibility as a user.
                            </div>
                            <p class="mb-0">For detailed explanations of the genetic calculations (<strong>COI 6 Gen</strong>, <strong>COI All Gen</strong>, and <strong>AVK 6 Gen</strong>) and their limitations, please open the separate <strong>Disclaimer</strong> dialog in the menu.</p>
                        `
                    },
                    {
                        id: 'roles',
                        icon: 'bi-person-badge',
                        title: 'User Roles & Permissions',
                        role: 'all',
                        open: true,
                        body: `
                            <p>The application has three permission levels:</p>
                            <ul class="mb-0">
                                <li class="mb-2"><strong>User:</strong> Can read all breed information, search dogs and kennels, view 5-generation pedigrees, run ancestor analyses, browse photos, view litter announcements and stud dogs, check the Top 100, manage their own <em>Private Information</em>, and request a <em>Dog Transfer</em>.</li>
                                <li class="mb-2"><strong>User+:</strong> Has all User permissions, plus can <strong>edit their own dogs</strong>, <strong>enter new litters</strong> (with a female registered in their own name), <strong>upload photos</strong>, and <strong>post and manage their own stud dogs and litter announcements</strong>.</li>
                                <li><strong>Admin:</strong> Has full permissions. Can additionally <strong>add individual new dogs</strong>, <strong>edit and delete all dogs</strong>, <strong>delete photos</strong>, <strong>manage all stud dogs and litter announcements</strong>, <strong>approve/reject transfer requests and perform direct transfers</strong>, <strong>view recent updates (7 days)</strong>, and <strong>export/import data backups</strong>.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'pwa-info',
                        icon: 'bi-book-half',
                        title: 'Dashboard, PWA & Breed Information',
                        role: 'all',
                        body: `
                            <p>The <strong>Dashboard</strong> explains how to install this Progressive Web App (PWA) directly from your browser on phone, tablet, or desktop (iOS, Android, Windows, macOS). No app store is required and updates apply automatically.</p>
                            <p>You can switch the app language in the menu (<strong>Dutch</strong>, <strong>English</strong>, or <strong>German</strong>) and explore these breed modules:</p>
                            <ul class="mb-0">
                                <li><strong>History:</strong> Origin of the Eurasier (Wolfspitz, Chow Chow, and Samoyed), first litters (1960), founding kennels, and FCI recognition in 1973.</li>
                                <li><strong>Character:</strong> General traits, interaction with people/children/other dogs, male vs. female differences, and notes on neutering/spaying.</li>
                                <li><strong>Health:</strong> Explanation of HD, Patella Luxation (PL), eye exam (ECVO / distichiasis), thyroid testing (TGAA/T4/TSH), Dandy Walker Syndrome (DWLM), and ED.</li>
                                <li><strong>Breed Standard:</strong> Official FCI breed standard (published 17/02/2020, Group 5, Section 5) including proportions, colours, sizes, weights, and faults.</li>
                                <li><strong>Standard Colors:</strong> Visual reference for the standardized color names used across the database (<em>Light Cream, Creamgray, Graycream, Creamred, Redcream, Red, Redgray, Wolfsgrau, Wildcolor, Black, Black with Markings, White, Piebold</em>).</li>
                                <li><strong>Book:</strong> Book information (available in NL/EN via <em>leoneurasier@gmail.com</em>; German edition is not yet available).</li>
                            </ul>
                        `
                    },
                    {
                        id: 'search',
                        icon: 'bi-search',
                        title: 'Search Dog & Details',
                        role: 'all',
                        body: `
                            <p>Search is <strong>accent-insensitive</strong> (e.g. <em>ä</em>, <em>ö</em>, <em>é</em>, or <em>ß</em> match automatically). Type at least <strong>2 characters</strong>. There are two search modes:</p>
                            <ul>
                                <li><strong>Search by name (or name + kennel):</strong> Type a name, a name + kennel combination (any order), or a pedigree number. Click a result to open its full details (up to 100 results).</li>
                                <li><strong>Search by kennel name:</strong> Type (part of) a kennel name. Results are grouped per kennel showing the dog count and a sample dog. Click a kennel to list all its dogs sorted newest to oldest. A red warning triangle (<strong>!</strong>) indicates remarks or your own private notes are available.</li>
                            </ul>
                            <p><strong>Available in dog details:</strong></p>
                            <ul class="mb-0">
                                <li>Basic info (pedigree nr, breed, gender, coat color, birth/death dates, country, zip code) and clickable <strong>Father</strong> and <strong>Mother</strong> cards.</li>
                                <li><strong>Health info:</strong> HD, ED, PL, Eyes (+ explanation), Dandy Walker, LÜW/LTV, Thyroid (+ explanation), <strong>Hypercholestrolmia (HC)</strong>, and <strong>Polioencephalopathy-PE (PE)</strong>.</li>
                                <li><strong>Photos:</strong> Click any thumbnail to open it full-screen.</li>
                                <li><strong>Pedigree button:</strong> Opens the 5-generation pedigree.</li>
                                <li><strong>Offspring:</strong> Lists all offspring with parents, health results (incl. LÜW/LTV), and birth year. Click a row for details.</li>
                                <li><strong>Siblings:</strong> Lists full siblings (highlighted in green at the top) and half siblings with health results. Click a row for details.</li>
                                <li><strong>Remarks &amp; Private Information:</strong> Public remarks and (if added) your private notes only.</li>
                                <li>On mobile, selecting a dog collapses the search list; use <em>Back to search</em> to return.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'pedigree',
                        icon: 'bi-diagram-3',
                        title: 'Pedigree, COI / AVK & Ancestor Analysis',
                        role: 'all',
                        body: `
                            <p>The pedigree shows <strong>5 generations</strong> (main dog + 4 ancestor generations = 31 cards). Scroll horizontally on smaller screens.</p>
                            <ul>
                                <li><strong>Card colors and icons:</strong> Blue border = male, red border = female. A <strong>camera icon</strong> means photos exist. A <strong>red triangle icon</strong> means remarks or your own private notes exist.</li>
                                <li><strong>Click any card</strong> to open a popup with photos, basic info, health results (including <strong>LÜW/LTV</strong>, <strong>HC</strong>, and <strong>PE</strong> — unknown HC/PE values are hidden in this popup), remarks, and your private notes.</li>
                                <li><strong>Pedigree navigation:</strong> Click <strong>Show pedigree</strong> inside a popup to open that ancestor's pedigree. Use the <strong>Back</strong> button in the header to return step by step.</li>
                                <li><strong>Print:</strong> Use the <strong>Print</strong> button in the header to print the pedigree.</li>
                            </ul>
                            <p><strong>The 3 genetic metrics shown in the popup:</strong></p>
                            <ul>
                                <li><strong>COI 6 Gen:</strong> Exact inbreeding coefficient over 6 generations (Wright/kinship method, 3 decimals). Pedigree color coding: green (&lt; 4%), orange (4–6%), red (&gt; 6%).</li>
                                <li><strong>COI All Gen:</strong> Exact inbreeding coefficient across <em>all</em> available generations in the database (3 decimals).</li>
                                <li><strong>AVK 6 Gen:</strong> Ancestor loss coefficient over 6 generations (max. 126 positions, 2 decimals). Hover over the box to see the <em>unique / total</em> ratio.</li>
                            </ul>
                            <p class="mb-0"><strong>Ancestor Analysis (8 generations):</strong> The button in the pedigree header lists all unique ancestors up to 8 generations back (max. 510 positions), including occurrences (yellow = 2×, orange = 3×, red = 4+×), exact generations (1–8), and line (<em>Father line</em>, <em>Mother line</em>, or <em>Both lines</em>).</p>
                        `
                    },
                    {
                        id: 'breeding',
                        icon: 'bi-calendar-heart',
                        title: 'Breeding Plan (Combination & Find a Male)',
                        role: 'all',
                        body: `
                            <p>Inside <strong>Breeding Plan</strong> you can choose between two methods:</p>
                            <h6 class="mt-3 mb-2">1. Male and Female Combination</h6>
                            <ul>
                                <li>Select a specific female (mother) and male (father) by typing at least <strong>2 characters</strong> (name, kennel, or pedigree number).</li>
                                <li>Review both dogs' details and parents.</li>
                                <li>Click <strong>Show Future Puppy Pedigree</strong> to generate the predicted 5-generation pedigree.</li>
                                <li>Click the green <strong>Future Puppy</strong> card to see predicted <strong>COI 6 Gen</strong>, <strong>COI All Gen</strong>, <strong>AVK 6 Gen</strong>, and the <strong>Health in the line (6 generations)</strong> comparison table for mother line vs. father line (HD, ED, PL, Eyes, Dandy Walker, and Thyroid).</li>
                                <li><em>Ancestor Analysis (8 gen)</em>, <em>Print</em>, <em>Show pedigree</em>, and <em>Back</em> are also available here.</li>
                            </ul>
                            <h6 class="mt-3 mb-2">2. Find a Male</h6>
                            <ul>
                                <li>Select your female to automatically calculate and display the <strong>Combination COI 6g</strong> for every matching male (even when <em>Max COI</em> is left blank or set to 0; comma decimals such as <em>6,5</em> are accepted).</li>
                                <li>Filter by <strong>Breed</strong>, <strong>Born after</strong> (<code>dd-mm-yyyy</code>), <strong>Max COI 6 Generations</strong> (%), <strong>Excluded dogs</strong> and <strong>Excluded kennels</strong> in the first 1–6 generations (default 3), and <strong>Health</strong> (HD, PL, Eyes, Dandy Walker, Tgaa, ED).</li>
                                <li><strong>Automatic HC/PE rules:</strong> Dogs affected by <strong>HC</strong> or <strong>PE</strong> are <em>never</em> displayed (even with no health filters selected). Both HC and PE appear as dedicated columns (<em>Clear / Carrier / ?</em>).</li>
                                <li><strong>Result sorting:</strong> Ordered by <code>HD → PL → Eyes → Dandy Walker → Tgaa → ED</code>. Ties are broken by <strong>HC</strong> and then <strong>PE</strong> (<em>Clear → Carrier → Unknown</em>), then alphabetically by name.</li>
                                <li>Combination COI 6g colors in this table: green (≤ 5%), yellow (≤ 10%), orange (≤ 20%), red (&gt; 20%).</li>
                                <li class="mb-0"><strong>Tip:</strong> Click a male's name in the table to open his pedigree directly.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'photos',
                        icon: 'bi-images',
                        title: 'Photo Gallery',
                        role: 'all',
                        body: `
                            <ul class="mb-0">
                                <li><strong>View Photos</strong> ${this.getRoleBadgeHTML('all', 'For everyone')}: Browse all database photos (12 per page, newest first). Click any photo to open it full-screen.</li>
                                <li><strong>Upload Photo</strong> ${this.getRoleBadgeHTML('plus', 'Admin and User+ only')}: Search for a dog (min. 1 character), select a photo (max. <strong>5 MB</strong>; JPG, PNG, GIF, or WebP), and upload. Photos larger than 1 MB are automatically compressed. Your 6 most recent uploads are shown below.</li>
                                <li><strong>Delete Photo</strong> ${this.getRoleBadgeHTML('admin', 'Admin only')}: Admins see a delete button (trash icon) on photos in the gallery.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'litters-announcements',
                        icon: 'bi-megaphone',
                        title: 'Nest Announcements',
                        role: 'all',
                        body: `
                            <ul class="mb-0">
                                <li><strong>View Nest Announcements</strong> ${this.getRoleBadgeHTML('all', 'For everyone')}: Displays <strong>1 announcement per page</strong> (newest first) with father and mother details and photos, birth date, number of males and females, description, and contact email with a <strong>Copy email address</strong> button. Use <strong>View puppy pedigree</strong> to preview the predicted litter pedigree, and <strong>Nest Photos</strong> to browse all litter photos and their remarks.</li>
                                <li><strong>Manage Nest Announcements</strong> ${this.getRoleBadgeHTML('plus', 'Admin and User+ only')}: Add, edit, or delete announcements. <em>User+</em> manages only their <strong>own</strong> announcements; <em>Admin</em> manages <strong>all</strong> announcements. Required fields: father, mother, kennel name, birth date, number of males, and number of females. (Father and mother cannot be changed when editing.) Upload up to <strong>15 nest photos</strong> per litter (max. 5 MB each), each with an editable remark.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'stud-dogs',
                        icon: 'bi-gender-male',
                        title: 'Stud Dogs',
                        role: 'all',
                        body: `
                            <ul class="mb-0">
                                <li><strong>View Stud Dogs</strong> ${this.getRoleBadgeHTML('all', 'For everyone')}: Overview of all listed stud dogs (horizontally swipeable on mobile) with complete health data (HD, ED, Patella, Eyes + explanation, Dandy Walker, Thyroid + explanation), country, email, photos, and a <strong>View Pedigree</strong> button.</li>
                                <li><strong>Manage Stud Dogs</strong> ${this.getRoleBadgeHTML('plus', 'Admin and User+ only')}: Add your male dog as a stud (type at least 2 letters). Manage status (<em>Active/Inactive</em>), description, and photos. Required fields: <strong>dog, HD, Dandy Walker, Thyroid, and Country</strong>. Health data and country are written directly back to the dog's main database record. Your email is automatically pulled from your profile. <em>User+</em> sees and manages only their own stud dogs; <em>Admin</em> manages all stud dogs.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'top100',
                        icon: 'bi-bar-chart-steps',
                        title: 'Top 100 Most Common Ancestors',
                        role: 'all',
                        body: `
                            <p>Displays the <strong>Top 100</strong> most common ancestors separately for <strong>males</strong> and <strong>females</strong>, going <strong>10 generations deep</strong>. Higher numbers indicate greater dominance in the gene pool (colored badges for &gt;50, &gt;100, &gt;200, and &gt;500 occurrences).</p>
                            <ul class="mb-0">
                                <li><strong>Total overview (all dogs):</strong> Uses <em>every</em> dog in the database as a starting point and counts its ancestors up to 10 generations back, with no age or date filter.</li>
                                <li><strong>Active gene pool (via living dogs, from 1985):</strong> Only counts ancestors of dogs currently alive (<strong>&lt; 15 years old</strong>). Ancestors without a birth date or born <strong>before 1985</strong> are excluded.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'private-info',
                        icon: 'bi-lock',
                        title: 'Private Information',
                        role: 'all',
                        body: `
                            <p>Store confidential notes for any dog. <strong>These notes are only visible to you</strong> (and also appear in yellow inside <em>Search Dog</em> and <em>Pedigree</em> popups).</p>
                            <ul class="mb-0">
                                <li><strong>Search tab:</strong> Find a dog by name/kennel (min. 2 characters), click <strong>Load Info</strong>, write your notes (the text area auto-resizes), and click <strong>Save</strong> (or <strong>Clear</strong> to remove them).</li>
                                <li><strong>My notes tab:</strong> Lists all dogs that have your saved notes, showing the full note text and last edited timestamp. Click an entry to open the dog details popup with parents, health, photos, and pedigree link.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'transfer',
                        icon: 'bi-arrow-left-right',
                        title: 'Dog Transfer',
                        role: 'all',
                        body: `
                            <p>Each dog is registered in the database under the user who entered it (for example, the breeder who entered the litter). This prevents others from altering records that do not belong to them.</p>
                            <ul class="mb-0">
                                <li><strong>Request Transfer</strong> ${this.getRoleBadgeHTML('all', 'For everyone')}: Search for your dog (min. 2 characters), select it from the list, verify the current owner, and click <strong>Send Request</strong>. (Not available if you are already the owner.) Once approved by an admin, the dog is transferred to your name so you can update its details (note: extra actions like adding a litter still require <em>User+</em>).</li>
                                <li><strong>Manage Requests</strong> ${this.getRoleBadgeHTML('admin', 'Admin only')}: Review pending transfer requests and click <strong>Approve</strong> (transfers ownership immediately) or <strong>Reject</strong>.</li>
                                <li><strong>Direct Transfer</strong> ${this.getRoleBadgeHTML('admin', 'Admin only')}: Immediately transfer a dog to another user (search by email) or create a new owner, including transfer date and remarks.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'manage-dogs',
                        icon: 'bi-pencil-square',
                        title: 'Adding & Editing Dogs and Litters',
                        role: 'plus',
                        body: `
                            <ul class="mb-0">
                                <li class="mb-2"><strong>Add New Dog</strong> ${this.getRoleBadgeHTML('admin', 'Admin only')}: Add an individual dog. Required fields: <em>Name</em>, <em>Pedigree number</em>, and <em>Breed</em>. Includes recent breeds, searchable parent dropdowns (min. 2 letters), all health fields (incl. <strong>HC</strong> and <strong>PE</strong>), dates (<code>DD-MM-YYYY</code>), location, remarks, and an optional photo (max. 5 MB).</li>
                                <li class="mb-2"><strong>Add New Litter</strong> ${this.getRoleBadgeHTML('plus', 'Admin and User+ only')}: Quickly enter multiple puppies from the same litter. Parent details remain filled after saving a puppy; only the litter details reset. Saved puppies appear at the top with health badges (incl. <strong>LÜW/LTV</strong>, <strong>HC</strong>, and <strong>PE</strong>).<br>
                                <strong>Note:</strong> For <em>User+</em>, the <em>Mother</em> dropdown only shows females registered in your own name. If needed, request a <em>Dog Transfer</em> first. Required fields: <em>Father, Mother, Breed, Name, Pedigree number, and Gender</em>. Kennel name has autocomplete, coat color uses standard buttons, LÜW/LTV accepts numbers only, and photos &gt; 0.95 MB are automatically compressed.</li>
                                <li><strong>Edit Dog Data</strong> ${this.getRoleBadgeHTML('plus', 'Admin and User+ only')}: Searches exact pedigree number first, then name/kennel (min. 2 characters).<br>
                                <em>User+</em> sees and edits only their <strong>own dogs</strong>; core fields (name, kennel name, pedigree nr, breed, gender, parents, birth date) are read-only, while coat color, death date, all health fields (incl. <strong>LÜW/LTV</strong> 0–9, <strong>HC</strong>, and <strong>PE</strong>), country, zip code, photo (auto-compressed), and remarks can be edited.<br>
                                <em>Admin</em> sees and edits <strong>all dogs</strong>, can edit all fields, and can <strong>delete</strong> dogs.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'last-updates',
                        icon: 'bi-clock-history',
                        title: 'Recent Updates (7 days)',
                        role: 'admin',
                        body: `
                            <p class="mb-0">Shows all dogs added (<em>New!</em> badge) or updated (<em>Updated!</em> badge) in the <strong>past 7 days</strong>, along with the total dog count in the database. Click <strong>View all details</strong> for complete basic, pedigree, health (incl. LÜW), and system information.</p>
                        `
                    },
                    {
                        id: 'data-management',
                        icon: 'bi-database-gear',
                        title: 'Data Management (Backup Export & Import)',
                        role: 'admin',
                        body: `
                            <p>Manage three separate JSON backup types for reliability:</p>
                            <ul class="mb-0">
                                <li><strong>Data Backup (Dogs):</strong> Exports/imports all dog records (excl. photos and private info). On import, existing dogs are updated by pedigree number, new ones are inserted, and parent links are automatically restored afterward.</li>
                                <li><strong>Photos Backup:</strong> Exports/imports all photos and thumbnails. Duplicates (same pedigree number and filename) are skipped.</li>
                                <li><strong>Private Info Backup:</strong> Exports/imports all confidential notes by pedigree number (existing records updated, new ones added).</li>
                            </ul>
                        `
                    }
                ]
            },
            de: {
                modalTitle: 'Anleitung & Arbeitsweise',
                infoTitle: 'Vollständige Anleitung der Anwendung',
                infoText: 'Nachfolgend finden Sie zu jedem Bereich eine übersichtliche Erklärung aller Funktionen. Wo Berechtigungen unterschiedlich sind, steht in Klammern, für welche Rolle die Funktion verfügbar ist.',
                closeBtn: 'Schließen',
                expandAll: 'Alle öffnen',
                collapseAll: 'Alle schließen',
                roleLegendTitle: 'Legende Benutzerrollen',
                roles: {
                    all: 'Für alle',
                    plus: 'Nur für Admin und Benutzer+',
                    admin: 'Nur für Admin'
                },
                sections: [
                    {
                        id: 'disclaimer',
                        icon: 'bi-exclamation-triangle',
                        headerClass: 'text-warning-emphasis',
                        title: 'Haftungsausschluss & Verantwortung',
                        role: 'all',
                        open: true,
                        body: `
                            <p>Diese Datenbank ist interaktiv: <strong>Benutzer+</strong> und <strong>Admin</strong> können selbst Daten eingeben und aktualisieren. So entsteht ein möglichst vollständiges Bild der Eurasier-Population.</p>
                            <div class="alert alert-warning mb-2">
                                <strong>Wichtig:</strong> Die Verwaltung ist nicht verantwortlich für die Richtigkeit der eingetragenen Daten oder für geplante Verpaarungen und deren Nachkommen. Prüfen Sie <strong>immer</strong> alle offiziellen Dokumente (wie Ahnentafel und Gesundheitsbefunde) beim Besitzer oder Züchter, bevor Sie einen Deckrüden einsetzen oder einen Welpen kaufen. Die Verantwortung für gründliche Recherche liegt jederzeit bei Ihnen als Benutzer.
                            </div>
                            <p class="mb-0">Erklärungen zu den genetischen Berechnungen (<strong>COI 6 Gen</strong>, <strong>COI Alle Gen</strong> und <strong>AVK 6 Gen</strong>) und deren Grenzen finden Sie auch jederzeit im separaten <strong>Disclaimer</strong>-Dialog im Menü.</p>
                        `
                    },
                    {
                        id: 'roles',
                        icon: 'bi-person-badge',
                        title: 'Benutzerrollen & Berechtigungen',
                        role: 'all',
                        open: true,
                        body: `
                            <p>Die Anwendung unterscheidet drei Berechtigungsstufen:</p>
                            <ul class="mb-0">
                                <li class="mb-2"><strong>Benutzer:</strong> Kann alle Rasseinformationen lesen, Hunde und Zwinger suchen, 5-Generationen-Ahnentafeln ansehen, Ahnen-Analysen öffnen, Fotos ansehen, Wurfankündigungen und Zuchtrüden betrachten, die Top 100 einsehen, eigene <em>Private Informationen</em> pflegen und eine <em>Hundeübertragung</em> beantragen.</li>
                                <li class="mb-2"><strong>Benutzer+:</strong> Hat alle Rechte eines Benutzers und kann zusätzlich <strong>eigene Hunde bearbeiten</strong>, <strong>neue Würfe eintragen</strong> (mit einer auf den eigenen Namen registrierten Hündin), <strong>Fotos hochladen</strong> sowie <strong>eigene Zuchtrüden und Wurfankündigungen erstellen und verwalten</strong>.</li>
                                <li><strong>Admin:</strong> Hat volle Rechte. Kann zusätzlich <strong>einzelne neue Hunde hinzufügen</strong>, <strong>alle Hunde bearbeiten und löschen</strong>, <strong>Fotos löschen</strong>, <strong>alle Zuchtrüden und Wurfankündigungen verwalten</strong>, <strong>Übertragungsanträge genehmigen/ablehnen und direkte Übertragungen durchführen</strong>, <strong>die letzten Änderungen (7 Tage) einsehen</strong> sowie <strong>Daten-Backups exportieren/importieren</strong>.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'pwa-info',
                        icon: 'bi-book-half',
                        title: 'Dashboard, PWA & Rasseinformationen',
                        role: 'all',
                        body: `
                            <p>Auf dem <strong>Dashboard</strong> erfahren Sie, wie Sie diese Progressive Web App (PWA) direkt aus dem Browser auf Smartphone, Tablet oder Computer installieren (iOS, Android, Windows, macOS). Ein App Store ist nicht nötig und Updates erfolgen automatisch.</p>
                            <p>Über das Menü wählen Sie Ihre Sprache (<strong>Niederländisch</strong>, <strong>Englisch</strong> oder <strong>Deutsch</strong>) und finden diese Informationsbereiche:</p>
                            <ul class="mb-0">
                                <li><strong>Geschichte:</strong> Entstehung des Eurasiers (Wolfspitz, Chow Chow und Samojede), erste Würfe (1960), erste Zwinger und die FCI-Anerkennung 1973.</li>
                                <li><strong>Charakter:</strong> Allgemeine Eigenschaften, Umgang mit Menschen/Kindern/anderen Hunden, Unterschiede zwischen Rüde und Hündin sowie Hinweise zur Kastration/Sterilisation.</li>
                                <li><strong>Gesundheit:</strong> Erklärungen zu HD, Patellaluxation (PL), Augenuntersuchung (ECVO / Distichiasis), Schilddrüsenuntersuchung (TGAA/T4/TSH), Dandy-Walker-Syndrom (DWLM) und ED.</li>
                                <li><strong>Rassestandard:</strong> Offizieller FCI-Rassestandard (Veröffentlichung 17.02.2020, Gruppe 5, Sektion 5) inkl. Proportionen, Farben, Größe, Gewicht und Fehlern.</li>
                                <li><strong>Standardfarben:</strong> Bildübersicht der einheitlichen Farbnamen für die Datenbank (<em>Falben, Falbengrau, Graufalben, Falbenrot, Rotfalben, Rot, Rotgrau, Wolfsgrau, Wildfarbe, Schwarz, Schwarz mit Abzeichen, Weiss, Piebold</em>).</li>
                                <li><strong>Buch:</strong> Infos zum Buch (NL/EN über <em>leoneurasier@gmail.com</em>; Deutsch ist noch nicht vorhanden).</li>
                            </ul>
                        `
                    },
                    {
                        id: 'search',
                        icon: 'bi-search',
                        title: 'Hund suchen & Details',
                        role: 'all',
                        body: `
                            <p>Die Suche arbeitet <strong>akzentunabhängig</strong> (z. B. <em>ä</em>, <em>ö</em>, <em>é</em> oder <em>ß</em> spielen keine Rolle). Geben Sie mindestens <strong>2 Zeichen</strong> ein. Es gibt zwei Suchoptionen:</p>
                            <ul>
                                <li><strong>Nach Namen suchen (oder Name + Zwingername):</strong> Geben Sie einen Namen, eine Kombination aus Name und Zwinger (Reihenfolge egal) oder eine Stammbaumnummer ein. Klicken Sie auf einen Treffer für die Details (max. 100 Ergebnisse).</li>
                                <li><strong>Nach Zwingername suchen:</strong> Geben Sie (einen Teil) eines Zwingernamens ein. Ergebnisse werden pro Zwinger mit Hundezahl und Beispielhund gruppiert. Ein Klick auf den Zwinger öffnet alle Hunde von neu nach alt. Ein rotes Warndreieck (<strong>!</strong>) zeigt vorhandene Bemerkungen oder eigene private Notizen an.</li>
                            </ul>
                            <p><strong>In den Hundedetails enthalten:</strong></p>
                            <ul class="mb-0">
                                <li>Basisdaten (Stammbaumnummer, Rasse, Geschlecht, Fellfarbe, Geburts-/Sterbedatum, Land, Postleitzahl) sowie anklickbare Karten von <strong>Vater</strong> und <strong>Mutter</strong>.</li>
                                <li><strong>Gesundheitsdaten:</strong> HD, ED, PL, Augen (+ Erklärung), Dandy Walker, LÜW/LTV, Schilddrüse (+ Erklärung), <strong>Hypercholestrolmia (HC)</strong> und <strong>Polioencephalopathy-PE (PE)</strong>.</li>
                                <li><strong>Fotos:</strong> Ein Klick auf ein Vorschaubild öffnet es im Vollbild.</li>
                                <li><strong>Ahnentafel-Schaltfläche:</strong> Öffnet die 5-Generationen-Ahnentafel.</li>
                                <li><strong>Nachkommen:</strong> Zeigt alle Nachkommen mit Eltern, Gesundheitsdaten (inkl. LÜW/LTV) und Geburtsjahr. Klick auf eine Zeile öffnet alle Details.</li>
                                <li><strong>Geschwister:</strong> Zeigt Vollgeschwister (grün oben) und Halbgeschwister inkl. Gesundheitsdaten. Klick auf eine Zeile öffnet die Details.</li>
                                <li><strong>Bemerkungen &amp; Private Informationen:</strong> Öffentliche Bemerkungen und (falls vorhanden) ausschließlich Ihre eigenen privaten Notizen.</li>
                                <li>Auf Mobilgeräten klappt die Trefferliste nach der Auswahl ein; über <em>Zurück zur Suche</em> kehren Sie zurück.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'pedigree',
                        icon: 'bi-diagram-3',
                        title: 'Ahnentafel, COI / AVK & Ahnen-Analyse',
                        role: 'all',
                        body: `
                            <p>Die Ahnentafel zeigt <strong>5 Generationen</strong> (Haupthund + 4 Ahnengenerationen = 31 Karten). Auf schmalen Bildschirmen lässt sie sich horizontal scrollen.</p>
                            <ul>
                                <li><strong>Farben und Symbole:</strong> Blauer Rand = Rüde, roter Rand = Hündin. Ein <strong>Kamerasymbol</strong> zeigt Fotos an. Ein <strong>rotes Warndreieck</strong> weist auf Bemerkungen oder eigene private Notizen hin.</li>
                                <li><strong>Klick auf eine Karte</strong> öffnet ein Popup mit Fotos, Basisdaten, Gesundheit (inkl. <strong>LÜW/LTV</strong>, <strong>HC</strong> und <strong>PE</strong> — unbekannte HC/PE-Werte werden hier ausgeblendet), Bemerkungen und privaten Notizen.</li>
                                <li><strong>Navigation:</strong> Über <strong>Stammbaum anzeigen</strong> im Popup öffnen Sie die Ahnentafel dieses Vorfahren. Mit <strong>Zurück</strong> oben gehen Sie Schritt für Schritt zurück.</li>
                                <li><strong>Drucken:</strong> Über <strong>Drucken</strong> in der Kopfzeile drucken Sie die Ahnentafel aus.</li>
                            </ul>
                            <p><strong>Die 3 genetischen Kennzahlen im Popup:</strong></p>
                            <ul>
                                <li><strong>COI 6 Gen:</strong> Exakter Inzuchtkoeffizient über 6 Generationen (Wright-/Verwandtschaftsmethode, 3 Dezimalstellen). Farbcodierung in der Ahnentafel: grün (&lt; 4 %), orange (4–6 %), rot (&gt; 6 %).</li>
                                <li><strong>COI Alle Gen:</strong> Exakter Inzuchtkoeffizient über <em>alle</em> verfügbaren Generationen in der Datenbank (3 Dezimalstellen).</li>
                                <li><strong>AVK 6 Gen:</strong> Ahnenverlustkoeffizient über 6 Generationen (max. 126 Positionen, 2 Dezimalstellen). Bewegen Sie die Maus über das Feld für das Verhältnis <em>eindeutig / gesamt</em>.</li>
                            </ul>
                            <p class="mb-0"><strong>Ahnen-Analyse (8 Generationen):</strong> Über die Schaltfläche in der Kopfzeile sehen Sie alle eindeutigen Vorfahren bis 8 Generationen zurück (max. 510 Positionen) mit Häufigkeit (gelb = 2×, orange = 3×, rot = 4+×), den genauen Generationen (1–8) und der Linie (<em>Väterliche Linie</em>, <em>Mütterliche Linie</em> oder <em>Beide Linien</em>).</p>
                        `
                    },
                    {
                        id: 'breeding',
                        icon: 'bi-calendar-heart',
                        title: 'Zuchtplanung (Kombination & Finde einen Rüden)',
                        role: 'all',
                        body: `
                            <p>In der <strong>Zuchtplanung</strong> stehen zwei Methoden zur Auswahl:</p>
                            <h6 class="mt-3 mb-2">1. Rüde und Hündin Kombination</h6>
                            <ul>
                                <li>Wählen Sie eine Hündin (Mutter) und einen Rüden (Vater) durch Eingabe von mindestens <strong>2 Zeichen</strong> (Name, Zwinger oder Stammbaumnummer).</li>
                                <li>Prüfen Sie Details und Eltern beider Hunde.</li>
                                <li>Klicken Sie auf <strong>Zukünftigen Welpen-Ahnentafel Zeigen</strong>, um die vorhergesagte 5-Generationen-Ahnentafel zu erstellen.</li>
                                <li>Klicken Sie auf die grüne Karte <strong>Zukünftiger Welpe</strong> für die vorhergesagten Werte <strong>COI 6 Gen</strong>, <strong>COI Alle Gen</strong>, <strong>AVK 6 Gen</strong> sowie die Tabelle <strong>Gesundheit in der Linie (6 Generationen)</strong> (Mutterlinie vs. Vaterlinie für HD, ED, PL, Augen, Dandy Walker und Schilddrüse).</li>
                                <li>Auch hier sind <em>Ahnen-Analyse (8 Gen)</em>, <em>Drucken</em>, <em>Stammbaum anzeigen</em> und <em>Zurück</em> verfügbar.</li>
                            </ul>
                            <h6 class="mt-3 mb-2">2. Finde einen Rüden</h6>
                            <ul>
                                <li>Wählen Sie Ihre Hündin, damit automatisch der <strong>Kombinations-COI 6g</strong> für jeden passenden Rüden berechnet und angezeigt wird (auch wenn <em>Max COI</em> leer bleibt oder 0 ist; Dezimalkommas wie <em>6,5</em> werden unterstützt).</li>
                                <li>Filtern Sie nach <strong>Rasse</strong>, <strong>Geboren nach</strong> (<code>dd-mm-jjjj</code>), <strong>Max COI 6 Generationen</strong> (%), <strong>Ausgeschlossenen Hunden</strong> und <strong>Zwingern</strong> in den ersten 1–6 Generationen (Standard 3) sowie nach <strong>Gesundheit</strong> (HD, PL, Augen, Dandy Walker, Tgaa, ED).</li>
                                <li><strong>Automatische HC/PE-Regeln:</strong> Von <strong>HC</strong> oder <strong>PE</strong> betroffene Rüden werden <em>nie</em> angezeigt (auch ohne aktiven Gesundheitsfilter). HC und PE erscheinen als eigene Spalten (<em>Frei / Träger / ?</em>).</li>
                                <li><strong>Sortierung:</strong> Erfolgt nach <code>HD → PL → Augen → Dandy Walker → Tgaa → ED</code>. Bei Gleichstand wird zusätzlich nach <strong>HC</strong> und danach <strong>PE</strong> (<em>Frei → Träger → Unbekannt</em>) und anschließend alphabetisch nach Namen sortiert.</li>
                                <li>Farben für Kombinations-COI 6g in dieser Tabelle: grün (≤ 5 %), gelb (≤ 10 %), orange (≤ 20 %), rot (&gt; 20 %).</li>
                                <li class="mb-0"><strong>Tipp:</strong> Klicken Sie auf den Namen eines Rüden, um direkt seinen Stammbaum zu öffnen.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'photos',
                        icon: 'bi-images',
                        title: 'Fotogalerie',
                        role: 'all',
                        body: `
                            <ul class="mb-0">
                                <li><strong>Fotos ansehen</strong> ${this.getRoleBadgeHTML('all', 'Für alle')}: Blättern Sie durch alle Fotos der Datenbank (12 pro Seite, neueste zuerst). Ein Klick öffnet das Foto im Vollbild.</li>
                                <li><strong>Foto hochladen</strong> ${this.getRoleBadgeHTML('plus', 'Nur für Admin und Benutzer+')}: Suchen Sie einen Hund (min. 1 Zeichen), wählen Sie eine Bilddatei (max. <strong>5 MB</strong>; JPG, PNG, GIF oder WebP) und laden Sie sie hoch. Bilder über 1 MB werden automatisch komprimiert. Unten sehen Sie Ihre 6 neuesten Uploads.</li>
                                <li><strong>Foto löschen</strong> ${this.getRoleBadgeHTML('admin', 'Nur für Admin')}: Administratoren sehen in der Galerie eine Löschen-Schaltfläche (Papierkorb).</li>
                            </ul>
                        `
                    },
                    {
                        id: 'litters-announcements',
                        icon: 'bi-megaphone',
                        title: 'Wurfankündigungen',
                        role: 'all',
                        body: `
                            <ul class="mb-0">
                                <li><strong>Wurfankündigungen ansehen</strong> ${this.getRoleBadgeHTML('all', 'Für alle')}: Zeigt <strong>1 Ankündigung pro Seite</strong> (neueste zuerst) mit Daten und Fotos von Vater und Mutter, Geburtsdatum, Anzahl Rüden und Hündinnen, Beschreibung sowie E-Mail-Adresse mit <strong>Kopieren-Schaltfläche</strong>. Über <strong>Stammbaum der Welpen ansehen</strong> öffnen Sie die vorhergesagte Ahnentafel und über <strong>Wurffotos</strong> alle Wurffotos inkl. Bemerkungen.</li>
                                <li><strong>Wurfankündigungen verwalten</strong> ${this.getRoleBadgeHTML('plus', 'Nur für Admin und Benutzer+')}: Ankündigungen erstellen, bearbeiten oder löschen. <em>Benutzer+</em> verwaltet nur <strong>eigene</strong> Ankündigungen; <em>Admin</em> verwaltet <strong>alle</strong>. Pflichtfelder: Vater, Mutter, Zwingername, Geburtsdatum, Anzahl Rüden und Anzahl Hündinnen. (Vater und Mutter sind beim Bearbeiten gesperrt.) Pro Wurf können bis zu <strong>15 Wurffotos</strong> (max. 5 MB) hochgeladen und jeweils mit einer Bemerkung versehen werden.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'stud-dogs',
                        icon: 'bi-gender-male',
                        title: 'Zuchtrüden',
                        role: 'all',
                        body: `
                            <ul class="mb-0">
                                <li><strong>Zuchtrüden ansehen</strong> ${this.getRoleBadgeHTML('all', 'Für alle')}: Übersicht aller eingetragenen Zuchtrüden (mobil horizontal wischbar) inkl. kompletter Gesundheitsdaten (HD, ED, Patella, Augen + Erklärung, Dandy Walker, Schilddrüse + Erklärung), Land, E-Mail, Fotos und <strong>Stammbaum anzeigen</strong>.</li>
                                <li><strong>Zuchtrüden verwalten</strong> ${this.getRoleBadgeHTML('plus', 'Nur für Admin und Benutzer+')}: Tragen Sie Ihren Rüden ein (Suche ab 2 Zeichen). Verwalten Sie Status (<em>Aktiv/Inaktiv</em>), Beschreibung und Fotos. Pflichtfelder: <strong>Hund, HD, Dandy Walker, Schilddrüse und Land</strong>. Gesundheitsdaten und Land werden direkt beim Hund in der Hauptdatenbank gespeichert. Die E-Mail wird automatisch aus Ihrem Profil übernommen. <em>Benutzer+</em> sieht und verwaltet nur eigene Zuchtrüden; <em>Admin</em> verwaltet alle.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'top100',
                        icon: 'bi-bar-chart-steps',
                        title: 'Top 100 häufigste Vorfahren',
                        role: 'all',
                        body: `
                            <p>Zeigt für <strong>Rüden</strong> und <strong>Hündinnen</strong> getrennt die <strong>Top 100</strong> der häufigsten Vorfahren über <strong>10 Generationen tief</strong>. Je höher die Zahl, desto dominanter der Hund im Genpool (farbige Badges ab &gt;50, &gt;100, &gt;200 und &gt;500 Vorkommen).</p>
                            <ul class="mb-0">
                                <li><strong>Gesamtübersicht (alle Hunde):</strong> Nimmt <em>alle</em> Hunde der Datenbank als Ausgangspunkt und zählt deren Vorfahren bis 10 Generationen zurück, ohne Alters- oder Datumsfilter.</li>
                                <li><strong>Aktiver Genpool (via lebende Hunde, ab 1985):</strong> Zählt ausschließlich Vorfahren lebender Hunde (<strong>&lt; 15 Jahre</strong>). Vorfahren ohne Geburtsdatum oder geboren <strong>vor 1985</strong> werden nicht berücksichtigt.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'private-info',
                        icon: 'bi-lock',
                        title: 'Private Informationen',
                        role: 'all',
                        body: `
                            <p>Speichern Sie vertrauliche Notizen zu jedem Hund. <strong>Diese Notizen sind nur für Sie sichtbar</strong> (auch in der <em>Hundesuche</em> und in <em>Ahnentafel-Popups</em>).</p>
                            <ul class="mb-0">
                                <li><strong>Reiter Suche:</strong> Hund nach Name/Zwinger suchen (min. 2 Zeichen), <strong>Info Laden</strong> klicken, Notizen eingeben (das Textfeld wächst automatisch mit) und <strong>Speichern</strong> (oder <strong>Löschen</strong> zum Leeren).</li>
                                <li><strong>Reiter Meine Notizen:</strong> Zeigt alle Hunde mit Ihren gespeicherten Notizen inklusive komplettem Text und Datum der letzten Bearbeitung. Ein Klick öffnet das Detail-Popup mit Eltern, Gesundheit, Fotos und Ahnentafel.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'transfer',
                        icon: 'bi-arrow-left-right',
                        title: 'Hundeübertragung',
                        role: 'all',
                        body: `
                            <p>Jeder Hund ist auf den Benutzer registriert, der ihn eingetragen hat (z. B. der Züchter eines Wurfs). So wird verhindert, dass Unbefugte fremde Hundedaten verändern.</p>
                            <ul class="mb-0">
                                <li><strong>Übertragung beantragen</strong> ${this.getRoleBadgeHTML('all', 'Für alle')}: Hund suchen (min. 2 Zeichen), auswählen, aktuellen Besitzer prüfen und <strong>Antrag senden</strong> klicken. (Nicht möglich, wenn Sie bereits Besitzer sind.) Nach Genehmigung durch den Admin wird der Hund auf Ihren Namen übertragen (für Zusatzfunktionen wie das Eintragen eines Wurfs ist weiterhin <em>Benutzer+</em> erforderlich).</li>
                                <li><strong>Anträge verwalten</strong> ${this.getRoleBadgeHTML('admin', 'Nur für Admin')}: Offene Anträge prüfen und mit <strong>Genehmigen</strong> (überträgt den Hund sofort) oder <strong>Ablehnen</strong> bearbeiten.</li>
                                <li><strong>Direkte Übertragung</strong> ${this.getRoleBadgeHTML('admin', 'Nur für Admin')}: Übertragen Sie einen Hund direkt an einen anderen Benutzer (Suche per E-Mail) oder legen Sie einen neuen Besitzer an, inkl. Datum und Bemerkungen.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'manage-dogs',
                        icon: 'bi-pencil-square',
                        title: 'Hunde & Würfe hinzufügen und bearbeiten',
                        role: 'plus',
                        body: `
                            <ul class="mb-0">
                                <li class="mb-2"><strong>Neuen Hund hinzufügen</strong> ${this.getRoleBadgeHTML('admin', 'Nur für Admin')}: Einzelnen Hund anlegen. Pflichtfelder: <em>Name</em>, <em>Stammbaum-Nummer</em> und <em>Rasse</em>. Mit zuletzt genutzten Rassen, durchsuchbaren Eltern-Auswahlen (min. 2 Zeichen), allen Gesundheitsfeldern (inkl. <strong>HC</strong> und <strong>PE</strong>), Daten (<code>TT-MM-JJJJ</code>), Standort, Bemerkungen und optionalem Foto (max. 5 MB).</li>
                                <li class="mb-2"><strong>Neuen Wurf hinzufügen</strong> ${this.getRoleBadgeHTML('plus', 'Nur für Admin und Benutzer+')}: Tragen Sie schnell mehrere Welpen eines Wurfs nacheinander ein. Elterndaten bleiben erhalten; nur die Wurfdetails werden nach dem Speichern geleert. Gespeicherte Welpen erscheinen oben mit Gesundheits-Badges (inkl. <strong>LÜW/LTV</strong>, <strong>HC</strong> und <strong>PE</strong>).<br>
                                <strong>Hinweis:</strong> Als <em>Benutzer+</em> erscheinen bei <em>Mutter</em> nur Hündinnen auf Ihren Namen. Beantragen Sie ggf. vorher eine <em>Hundeübertragung</em>. Pflichtfelder: <em>Vater, Mutter, Rasse, Name, Stammbaum-Nummer und Geschlecht</em>. Zwingername mit Autovervollständigung, Standard-Farbbuttons, LÜW/LTV nur Ziffern, Fotos &gt; 0,95 MB werden automatisch komprimiert.</li>
                                <li><strong>Hundedaten bearbeiten</strong> ${this.getRoleBadgeHTML('plus', 'Nur für Admin und Benutzer+')}: Sucht zuerst exakt nach Stammbaum-Nummer, dann nach Name/Zwinger (min. 2 Zeichen).<br>
                                <em>Benutzer+</em> sieht und bearbeitet nur <strong>eigene Hunde</strong>; Stammdaten (Name, Zwingername, Stammbaum-Nr., Rasse, Geschlecht, Eltern, Geburtsdatum) sind schreibgeschützt, während Fellfarbe, Sterbedatum, alle Gesundheitsdaten (inkl. <strong>LÜW/LTV</strong> 0–9, <strong>HC</strong> und <strong>PE</strong>), Land, Postleitzahl, Foto (automatisch komprimiert) und Bemerkungen bearbeitbar sind.<br>
                                <em>Admin</em> sieht und bearbeitet <strong>alle Hunde</strong>, darf alle Felder ändern und Hunde <strong>löschen</strong>.</li>
                            </ul>
                        `
                    },
                    {
                        id: 'last-updates',
                        icon: 'bi-clock-history',
                        title: 'Letzte Änderungen (7 Tage)',
                        role: 'admin',
                        body: `
                            <p class="mb-0">Zeigt alle Hunde, die in den <strong>letzten 7 Tagen</strong> hinzugefügt (Badge <em>Neu!</em>) oder geändert (Badge <em>Geändert!</em>) wurden, sowie die Gesamtzahl in der Datenbank. Mit <strong>Alle Details ansehen</strong> öffnen Sie sämtliche Basis-, Abstammungs-, Gesundheits- (inkl. LÜW) und Systemdaten.</p>
                        `
                    },
                    {
                        id: 'data-management',
                        icon: 'bi-database-gear',
                        title: 'Datenverwaltung (Backup Export & Import)',
                        role: 'admin',
                        body: `
                            <p>Verwalten Sie drei getrennte JSON-Backups für hohe Ausfallsicherheit:</p>
                            <ul class="mb-0">
                                <li><strong>Daten-Backup (Hunde):</strong> Exportiert/importiert alle Hundedaten (ohne Fotos und private Infos). Beim Import werden bestehende Hunde anhand der Stammbaumnummer aktualisiert, neue hinzugefügt und Eltern-Verknüpfungen anschließend automatisch wiederhergestellt.</li>
                                <li><strong>Foto-Backup:</strong> Exportiert/importiert alle Fotos und Thumbnails. Duplikate (gleiche Stammbaumnummer und Dateiname) werden übersprungen.</li>
                                <li><strong>Private-Info-Backup:</strong> Exportiert/importiert alle vertraulichen Notizen pro Stammbaumnummer (bestehende aktualisiert, neue hinzugefügt).</li>
                            </ul>
                        `
                    }
                ]
            }
        };
    }

    // Haal vertaalde tekst op
    getText(key) {
        this.detectLanguage(); // Always refresh language
        const translations = this.getTranslations();
        return translations[this.currentLang]?.[key] || translations.nl[key];
    }

    // Bouw de accordion HTML op
    buildSectionsHTML() {
        const langData = this.getTranslations()[this.currentLang] || this.getTranslations().nl;
        const sections = langData.sections || [];
        const roles = langData.roles || {};

        return sections.map((section, index) => {
            const collapseId = `infoSectionCollapse_${section.id || index}`;
            const headingId = `infoSectionHeading_${section.id || index}`;
            const isOpen = Boolean(section.open);
            const roleLabel = roles[section.role] || '';
            const roleBadge = this.getRoleBadgeHTML(section.role, roleLabel);

            return `
                <div class="accordion-item">
                    <h2 class="accordion-header" id="${headingId}">
                        <button class="accordion-button ${isOpen ? '' : 'collapsed'} ${section.headerClass || ''}"
                                type="button"
                                data-bs-toggle="collapse"
                                data-bs-target="#${collapseId}"
                                aria-expanded="${isOpen ? 'true' : 'false'}"
                                aria-controls="${collapseId}">
                            <i class="bi ${section.icon || 'bi-info-circle'} me-2"></i>
                            <span class="fw-semibold">${section.title}</span>
                            ${roleBadge}
                        </button>
                    </h2>
                    <div id="${collapseId}"
                         class="accordion-collapse collapse ${isOpen ? 'show' : ''}"
                         aria-labelledby="${headingId}">
                        <div class="accordion-body small lh-base">
                            ${section.body}
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Koppel knoppen "Alles openen" / "Alles sluiten"
    setupControls(modalElement) {
        if (!modalElement) return;
        const expandBtn = modalElement.querySelector('#infoExpandAllBtn');
        const collapseBtn = modalElement.querySelector('#infoCollapseAllBtn');
        const getPanels = () => modalElement.querySelectorAll('#informatieAccordion .accordion-collapse');

        if (expandBtn) {
            expandBtn.addEventListener('click', () => {
                getPanels().forEach(panel => {
                    if (typeof bootstrap !== 'undefined' && bootstrap.Collapse) {
                        bootstrap.Collapse.getOrCreateInstance(panel, { toggle: false }).show();
                    } else {
                        panel.classList.add('show');
                    }
                });
            });
        }

        if (collapseBtn) {
            collapseBtn.addEventListener('click', () => {
                getPanels().forEach(panel => {
                    if (typeof bootstrap !== 'undefined' && bootstrap.Collapse) {
                        bootstrap.Collapse.getOrCreateInstance(panel, { toggle: false }).hide();
                    } else {
                        panel.classList.remove('show');
                    }
                });
            });
        }
    }

    // Toon de handleiding / werkwijze modal
    showModal() {
        console.log('InformatieManager.showModal() aangeroepen');
        this.detectLanguage();
        const langData = this.getTranslations()[this.currentLang] || this.getTranslations().nl;

        const modalHTML = `
            <div class="modal fade" id="informatieModal" tabindex="-1" aria-labelledby="informatieModalLabel" aria-hidden="true">
                <div class="modal-dialog modal-xl modal-dialog-scrollable">
                    <div class="modal-content">
                        <div class="modal-header bg-info text-white">
                            <h5 class="modal-title" id="informatieModalLabel">
                                <i class="bi bi-book me-1"></i> ${langData.modalTitle}
                            </h5>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="${langData.closeBtn}"></button>
                        </div>
                        <div class="modal-body">
                            <div class="alert alert-info mb-3">
                                <i class="bi bi-info-circle me-1"></i>
                                <strong>${langData.infoTitle}</strong><br>
                                ${langData.infoText}
                            </div>

                            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                                <div class="d-flex flex-wrap align-items-center gap-2 small">
                                    <span class="fw-semibold text-muted me-1">${langData.roleLegendTitle}:</span>
                                    ${this.getRoleBadgeHTML('all', langData.roles.all)}
                                    ${this.getRoleBadgeHTML('plus', langData.roles.plus)}
                                    ${this.getRoleBadgeHTML('admin', langData.roles.admin)}
                                </div>
                                <div class="btn-group btn-group-sm" role="group">
                                    <button type="button" class="btn btn-outline-secondary" id="infoExpandAllBtn">
                                        <i class="bi bi-arrows-expand me-1"></i>${langData.expandAll}
                                    </button>
                                    <button type="button" class="btn btn-outline-secondary" id="infoCollapseAllBtn">
                                        <i class="bi bi-arrows-collapse me-1"></i>${langData.collapseAll}
                                    </button>
                                </div>
                            </div>

                            <div class="accordion" id="informatieAccordion">
                                ${this.buildSectionsHTML()}
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">${langData.closeBtn}</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Verwijder bestaande modal als die er is
        const existingModal = document.getElementById('informatieModal');
        if (existingModal) {
            existingModal.remove();
        }

        // Zoek of maak modalsContainer
        let modalsContainer = document.getElementById('modalsContainer');
        if (!modalsContainer) {
            modalsContainer = document.createElement('div');
            modalsContainer.id = 'modalsContainer';
            document.body.appendChild(modalsContainer);
        }

        modalsContainer.innerHTML = modalHTML;

        const modalElement = document.getElementById('informatieModal');
        if (modalElement) {
            this.setupControls(modalElement);
            const modal = new bootstrap.Modal(modalElement);
            modal.show();
            console.log('Informatie modal getoond in taal:', this.currentLang);
        }
    }
}

// Maak de module globaal beschikbaar
window.InformatieManager = new InformatieManager();
window.informatie = window.InformatieManager;

console.log('Informatie module geladen in 3 talen');
