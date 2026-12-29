// disclaimer.js - COMPLETE versie met ALLE talen (afgestemd op COI 6 Gen, COI Alle Gen & AVK 6 Gen)
class DisclaimerManager {
    constructor() {
        this.storageKey = 'honden_disclaimer_accepted';
        this.storageKeyDontShow = 'honden_disclaimer_dont_show';
        this.currentLang = localStorage.getItem('appLanguage') || 'nl';
        this.translations = this.getTranslations();
    }
    
    getTranslations() {
        return {
            nl: {
                disclaimerModalTitle: "GENETISCHE ANALYSE TOOL - Belangrijke informatie",
                disclaimerSubtitle: "De inteelt- en verwantschapsberekening werkt als volgt:",
                disclaimerFeature1: "Wetenschappelijk exact",
                disclaimerDetail1: "Exacte kinship-/Wright-methode (inclusief 1 + F_A, zonder dubbeltelling)",
                disclaimerFeature2: "Compleet",
                disclaimerDetail2: "Alle routes in de stamboom, niet alleen het kortste pad",
                disclaimerFeature3: "COI 6 Gen & COI Alle Gen",
                disclaimerDetail3: "Zowel 6 generaties als alle beschikbare generaties in de database",
                disclaimerFeature4: "AVK 6 Gen inbegrepen",
                disclaimerDetail4: "Meet hoeveel unieke voorouders er over 6 generaties voorkomen",
                disclaimerFeature5: "Speciale gevallen correct",
                disclaimerDetail5: "Ouder-kind en broer-zus vanaf 25% (hoger als ouders zelf ingeteeld zijn)",
                disclaimerFeature6: "Precies",
                disclaimerDetail6: "COI in 3 decimalen (0.000%) en AVK in 2 decimalen (0.00%)",
                disclaimerNote: "De calculator geeft realistische en exacte COI-waarden zonder shortcuts. Omdat ook oudere generaties (COI Alle Gen) en reeds ingeteelde voorouders worden meegenomen, kunnen waarden hoger uitvallen dan bij eenvoudigere online tools.",
                coiTitle: "COI 6 Gen en COI Alle Gen (Inteeltcoëfficiënt):",
                coiText: "De inteeltcoëfficiënt (COI) is de kans dat een hond op een willekeurig gen twee identieke kopieën erft van dezelfde voorouder. Wiskundig is de COI van een pup exact gelijk aan de genetische verwantschap (kinship, Φ) tussen vader en moeder.<br>• <strong>COI 6 Gen:</strong> berekend over maximaal 6 generaties (handig om honden eerlijk te vergelijken).<br>• <strong>COI Alle Gen:</strong> berekend over alle beschikbare generaties in de database (maakt ook diepere, oudere inteelt zichtbaar).",
                coiNote: "Omdat een aparte Kinship-waarde tussen de ouders gelijk is aan de COI van de hond zelf, toont het derde vak de AVK in plaats van Kinship.",
                avkTitle: "AVK 6 Gen (Voorouderverliescoëfficiënt / Ahnenverlustkoeffizient):",
                avkText1: "De AVK meet hoeveel herhaling van dezelfde voorouders er in de stamboom zit over generaties 1 t/m 6 (maximaal 126 voorouderposities; de hond zelf telt niet mee).<br><strong>Formule:</strong> AVK = (unieke bekende voorouders / totaal bekende voorouderposities) × 100%.",
                avkText2: "• <strong>Hoog (bijv. 90%):</strong> veel verschillende voorouders, weinig herhaling.<br>• <strong>Laag (bijv. 45%):</strong> dezelfde voorouders komen vaak terug in de stamboom.<br>• Bij onvolledige stambomen helpt de verhouding <em>uniek/totaal</em> (zichtbaar als je met de muis over het AVK-vak beweegt) om de volledigheid te beoordelen.",
                avkNote: "Voor een goede interpretatie bekijk je AVK altijd samen met COI 6 Gen en COI Alle Gen.",
                warningTitle: "Interpretatierichtlijnen COI & AVK:",
                warningList: "<li><strong>COI &lt; 3%:</strong> Zeer laag tot laag inteeltniveau</li><li><strong>COI 3% – 6,25%:</strong> Matig inteeltniveau (vergelijk met het rasgemiddelde)</li><li><strong>COI 6,25% – 12,5%:</strong> Verhoogd inteeltniveau – extra voorzichtigheid geboden</li><li><strong>COI &gt; 12,5%:</strong> Hoog inteeltniveau (ouder-kind en volle broer-zus starten bij 25%)</li><li><strong>AVK &gt; 85%:</strong> Hoge variatie aan voorouders (weinig verlies)</li><li><strong>AVK 70% – 85%:</strong> Redelijke tot goede variatie</li><li><strong>AVK 50% – 70%:</strong> Duidelijke herhaling van voorouders</li><li><strong>AVK &lt; 50%:</strong> Sterke herhaling van dezelfde voorouders</li>",
                usageTitle: "Gebruik in fokprogramma's:",
                recommendedTitle: "Aanbevolen:",
                recommendedList: "<li>Gebruik als extra screeningtool naast gezondheidstesten en karakterbeoordeling</li><li>Vergelijk zowel COI 6 Gen, COI Alle Gen als AVK 6 Gen binnen het ras</li><li>Combineer met DNA-testen voor een completer beeld van genetische diversiteit</li>",
                notRecommendedTitle: "Niet bedoeld voor:",
                notRecommendedList: "<li>Absolute voorspelling van gezondheidsproblemen</li><li>Vervanging van dierenartsconsulten en gezondheidstesten</li><li>Juridische of garantiedoeleinden</li>",
                limitationsTitle: "Belangrijke notities:",
                limitationsText1: "Deze waarden zijn theoretische schattingen gebaseerd op:<br>• Stamboomgegevens over 6 generaties (COI 6 Gen, AVK 6 Gen) en de volledige beschikbare database (COI Alle Gen)<br>• Exacte kinship-berekening volgens de regels van Mendeliaanse overerving<br>• De aanname dat de oudste bekende voorouders (stichters) onderling niet verwant zijn",
                limitationsText2: "<strong>Beperkingen:</strong><br>• Negeert mutaties, selectie en toevallige genetische drift<br>• Volledigheid en juistheid hangen sterk af van de ingevoerde stamboomdata<br>• Een onvolledige stamboom kan een te lage COI en een vertekende AVK geven",
                scientificTitle: "Wetenschappelijke basis:",
                scientificText: "De COI-berekening is gebaseerd op de klassieke populatiegenetica van Sewall Wright en de exacte kinship-recursie (additive relationship matrix). De AVK (Ahnenverlustkoeffizient) wordt veel gebruikt in Europese rasverenigingen als maat voor voorouderverlies binnen een vaste diepte van 6 generaties.",
                updateNote: "Let op: de berekeningen worden continu getoetst en kunnen worden verfijnd op basis van verbeterde stamboomdata en genetische inzichten.",
                disclaimerTitle: "DISCLAIMER",
                disclaimerText: "Deze hondendatabase is ter informatie en is niet verantwoordelijk voor de gemaakte combinaties van honden en hun nakomelingen op welke wijze dan ook.",
                quoteText: "\"Genetische diversiteit is de verzekering van een ras tegen toekomstige uitdagingen.\"",
                dontShowAgainLabel: "Deze melding niet meer tonen",
                disclaimerCloseText: "Ik begrijp het"
            },
            en: {
                disclaimerModalTitle: "GENETIC ANALYSIS TOOL - Important information",
                disclaimerSubtitle: "The inbreeding and kinship calculation works as follows:",
                disclaimerFeature1: "Scientifically exact",
                disclaimerDetail1: "Exact kinship/Wright method (including 1 + F_A, without double counting)",
                disclaimerFeature2: "Complete",
                disclaimerDetail2: "All pedigree routes, not just the shortest path",
                disclaimerFeature3: "COI 6 Gen & COI All Gen",
                disclaimerDetail3: "Both 6 generations and all available generations in the database",
                disclaimerFeature4: "AVK 6 Gen included",
                disclaimerDetail4: "Measures how many unique ancestors appear across 6 generations",
                disclaimerFeature5: "Special cases accurate",
                disclaimerDetail5: "Parent-child and full sibling from 25% (higher if parents are inbred)",
                disclaimerFeature6: "Precise",
                disclaimerDetail6: "COI to 3 decimals (0.000%) and AVK to 2 decimals (0.00%)",
                disclaimerNote: "The calculator produces realistic, exact COI values without shortcuts. Because older generations (COI All Gen) and already inbred ancestors are included, values can be higher than in simpler online tools.",
                coiTitle: "COI 6 Gen and COI All Gen (Inbreeding Coefficient):",
                coiText: "The inbreeding coefficient (COI) is the probability that a dog inherits two identical copies of a gene from the same ancestor. Mathematically, a puppy's COI is exactly equal to the genetic kinship (Φ) between sire and dam.<br>• <strong>COI 6 Gen:</strong> calculated over a maximum of 6 generations (useful for fair comparison between dogs).<br>• <strong>COI All Gen:</strong> calculated over all available generations in the database (reveals deeper, older inbreeding too).",
                coiNote: "Because a separate kinship value between the parents is equal to the dog's own COI, the third box displays AVK instead of Kinship.",
                avkTitle: "AVK 6 Gen (Ancestor Loss Coefficient / Ahnenverlustkoeffizient):",
                avkText1: "AVK measures how much ancestor repetition occurs in the pedigree across generations 1 to 6 (maximum of 126 ancestor positions; the dog itself is excluded).<br><strong>Formula:</strong> AVK = (unique known ancestors / total known ancestor positions) × 100%.",
                avkText2: "• <strong>High (e.g., 90%):</strong> many distinct ancestors, little repetition.<br>• <strong>Low (e.g., 45%):</strong> the same ancestors appear repeatedly in the pedigree.<br>• For incomplete pedigrees, the <em>unique/total</em> ratio (shown when hovering over the AVK box) helps judge completeness.",
                avkNote: "For the best interpretation, always review AVK together with COI 6 Gen and COI All Gen.",
                warningTitle: "Interpretation guidelines COI & AVK:",
                warningList: "<li><strong>COI &lt; 3%:</strong> Very low to low inbreeding level</li><li><strong>COI 3% – 6.25%:</strong> Moderate inbreeding level (compare against breed average)</li><li><strong>COI 6.25% – 12.5%:</strong> Elevated inbreeding level – extra caution advised</li><li><strong>COI &gt; 12.5%:</strong> High inbreeding level (parent-child and full sibling start at 25%)</li><li><strong>AVK &gt; 85%:</strong> High ancestor diversity (low loss)</li><li><strong>AVK 70% – 85%:</strong> Fair to good diversity</li><li><strong>AVK 50% – 70%:</strong> Noticeable ancestor repetition</li><li><strong>AVK &lt; 50%:</strong> Strong repetition of the same ancestors</li>",
                usageTitle: "Use in breeding programs:",
                recommendedTitle: "Recommended:",
                recommendedList: "<li>Use as an additional screening tool alongside health tests and temperament evaluation</li><li>Compare COI 6 Gen, COI All Gen, and AVK 6 Gen within the breed</li><li>Combine with DNA testing for a more complete view of genetic diversity</li>",
                notRecommendedTitle: "Not intended for:",
                notRecommendedList: "<li>Absolute prediction of health problems</li><li>Replacement of veterinary consultations and health tests</li><li>Legal or warranty purposes</li>",
                limitationsTitle: "Important notes:",
                limitationsText1: "These values are theoretical estimates based on:<br>• Pedigree data over 6 generations (COI 6 Gen, AVK 6 Gen) and the full available database (COI All Gen)<br>• Exact kinship calculation following Mendelian inheritance rules<br>• The assumption that the oldest known ancestors (founders) are unrelated",
                limitationsText2: "<strong>Limitations:</strong><br>• Ignores mutations, selection, and random genetic drift<br>• Completeness and accuracy depend heavily on the entered pedigree data<br>• An incomplete pedigree can yield an underestimated COI and a skewed AVK",
                scientificTitle: "Scientific basis:",
                scientificText: "The COI calculation is based on Sewall Wright's classical population genetics and exact kinship recursion (additive relationship matrix). AVK (Ancestor Loss Coefficient) is widely used by European breed clubs as a measure of ancestor loss within a fixed depth of 6 generations.",
                updateNote: "Note: calculations are continuously verified and may be refined as pedigree data and genetic insights improve.",
                disclaimerTitle: "DISCLAIMER",
                disclaimerText: "This dog database is for informational purposes only and is not responsible for any dog combinations and their offspring in any way.",
                quoteText: "\"Genetic diversity is a breed's insurance against future challenges.\"",
                dontShowAgainLabel: "Don't show this message again",
                disclaimerCloseText: "I understand"
            },
            de: {
                disclaimerModalTitle: "GENETISCHE ANALYSE TOOL - Wichtige Informationen",
                disclaimerSubtitle: "Die Inzucht- und Verwandtschaftsberechnung funktioniert wie folgt:",
                disclaimerFeature1: "Wissenschaftlich exakt",
                disclaimerDetail1: "Exakte Kinship-/Wright-Methode (inklusive 1 + F_A, ohne Doppelzählung)",
                disclaimerFeature2: "Vollständig",
                disclaimerDetail2: "Alle Pfade im Stammbaum, nicht nur der kürzeste Weg",
                disclaimerFeature3: "COI 6 Gen & COI Alle Gen",
                disclaimerDetail3: "Sowohl 6 Generationen als auch alle verfügbaren Generationen in der Datenbank",
                disclaimerFeature4: "AVK 6 Gen enthalten",
                disclaimerDetail4: "Misst, wie viele unterschiedliche Vorfahren über 6 Generationen vorkommen",
                disclaimerFeature5: "Sonderfälle korrekt",
                disclaimerDetail5: "Eltern-Kind und Vollgeschwister ab 25% (höher, wenn Eltern selbst ingezüchtet sind)",
                disclaimerFeature6: "Präzise",
                disclaimerDetail6: "COI auf 3 Dezimalstellen (0.000%) und AVK auf 2 Dezimalstellen (0.00%)",
                disclaimerNote: "Der Rechner liefert realistische und exakte COI-Werte ohne Abkürzungen. Da auch ältere Generationen (COI Alle Gen) und bereits ingezüchtete Vorfahren einbezogen werden, können Werte höher ausfallen als bei einfacheren Online-Tools.",
                coiTitle: "COI 6 Gen und COI Alle Gen (Inzuchtkoeffizient):",
                coiText: "Der Inzuchtkoeffizient (COI) ist die Wahrscheinlichkeit, dass ein Hund auf einem beliebigen Gen zwei identische Kopien desselben Vorfahren erbt. Mathematisch entspricht der COI eines Welpen exakt der genetischen Verwandtschaft (Kinship, Φ) zwischen Vater und Mutter.<br>• <strong>COI 6 Gen:</strong> berechnet über maximal 6 Generationen (nützlich für einen fairen Vergleich).<br>• <strong>COI Alle Gen:</strong> berechnet über alle verfügbaren Generationen in der Datenbank (macht auch tiefere, ältere Inzucht sichtbar).",
                coiNote: "Da ein separater Kinship-Wert zwischen den Eltern identisch mit dem COI des Hundes selbst ist, zeigt das dritte Feld den AVK statt Kinship.",
                avkTitle: "AVK 6 Gen (Ahnenverlustkoeffizient):",
                avkText1: "Der AVK misst, wie häufig sich dieselben Vorfahren im Stammbaum über die Generationen 1 bis 6 wiederholen (maximal 126 Ahnenpositionen; der Hund selbst zählt nicht mit).<br><strong>Formel:</strong> AVK = (eindeutige bekannte Vorfahren / gesamte bekannte Ahnenpositionen) × 100%.",
                avkText2: "• <strong>Hoch (z. B. 90%):</strong> viele unterschiedliche Vorfahren, wenig Wiederholung.<br>• <strong>Niedrig (z. B. 45%):</strong> dieselben Vorfahren tauchen häufig wieder auf.<br>• Bei unvollständigen Stammbäumen hilft das Verhältnis <em>eindeutig/gesamt</em> (sichtbar beim Überfahren des AVK-Feldes), die Vollständigkeit einzuschätzen.",
                avkNote: "Zur besseren Einordnung sollte der AVK immer gemeinsam mit COI 6 Gen und COI Alle Gen betrachtet werden.",
                warningTitle: "Interpretationsrichtlinien COI & AVK:",
                warningList: "<li><strong>COI &lt; 3%:</strong> Sehr geringes bis geringes Inzuchtniveau</li><li><strong>COI 3% – 6,25%:</strong> Mittleres Inzuchtniveau (mit dem Rassendurchschnitt vergleichen)</li><li><strong>COI 6,25% – 12,5%:</strong> Erhöhtes Inzuchtniveau – besondere Vorsicht geboten</li><li><strong>COI &gt; 12,5%:</strong> Hohes Inzuchtniveau (Eltern-Kind und Vollgeschwister starten bei 25%)</li><li><strong>AVK &gt; 85%:</strong> Hohe Vielfalt an Vorfahren (geringer Verlust)</li><li><strong>AVK 70% – 85%:</strong> Ordentliche bis gute Vielfalt</li><li><strong>AVK 50% – 70%:</strong> Deutliche Wiederholung von Vorfahren</li><li><strong>AVK &lt; 50%:</strong> Starke Wiederholung derselben Vorfahren</li>",
                usageTitle: "Verwendung in Zuchtprogrammen:",
                recommendedTitle: "Empfohlen:",
                recommendedList: "<li>Als zusätzliches Screening-Tool neben Gesundheitstests und Wesensbeurteilung verwenden</li><li>COI 6 Gen, COI Alle Gen und AVK 6 Gen innerhalb der Rasse vergleichen</li><li>Mit DNA-Tests für ein vollständigeres Bild der genetischen Vielfalt kombinieren</li>",
                notRecommendedTitle: "Nicht gedacht für:",
                notRecommendedList: "<li>Absolute Vorhersage von Gesundheitsproblemen</li><li>Ersatz von Tierarztkonsultationen und Gesundheitstests</li><li>Juristische oder Garantiezwecke</li>",
                limitationsTitle: "Wichtige Hinweise:",
                limitationsText1: "Diese Werte sind theoretische Schätzungen basierend auf:<br>• Stammbaumdaten über 6 Generationen (COI 6 Gen, AVK 6 Gen) und der gesamten verfügbaren Datenbank (COI Alle Gen)<br>• Exakter Kinship-Berechnung nach den Mendelschen Vererbungsregeln<br>• Der Annahme, dass die ältesten bekannten Vorfahren (Gründer) nicht miteinander verwandt sind",
                limitationsText2: "<strong>Einschränkungen:</strong><br>• Ignoriert Mutationen, Selektion und zufällige genetische Drift<br>• Vollständigkeit und Genauigkeit hängen stark von den eingetragenen Stammbaumdaten ab<br>• Ein unvollständiger Stammbaum kann einen zu niedrigen COI und einen verzerrten AVK ergeben",
                scientificTitle: "Wissenschaftliche Basis:",
                scientificText: "Die COI-Berechnung basiert auf der klassischen Populationsgenetik von Sewall Wright und der exakten Kinship-Rekursion (additive Verwandtschaftsmatrix). Der AVK (Ahnenverlustkoeffizient) wird von vielen europäischen Zuchtvereinen als Maß für den Ahnenverlust über eine feste Tiefe von 6 Generationen genutzt.",
                updateNote: "Hinweis: Die Berechnungen werden laufend überprüft und können auf Basis verbesserter Stammbaumdaten und neuer genetischer Erkenntnisse verfeinert werden.",
                disclaimerTitle: "HAFTUNGSAUSSCHLUSS",
                disclaimerText: "Diese Hundendatenbank dient nur zu Informationszwecken und ist in keiner Weise verantwortlich für die vorgenommenen Hundeverpaarungen und deren Nachkommen.",
                quoteText: "\"Genetische Vielfalt ist die Versicherung einer Rasse gegen zukünftige Herausforderungen.\"",
                dontShowAgainLabel: "Diese Meldung nicht mehr anzeigen",
                disclaimerCloseText: "Ich verstehe"
            }
        };
    }
    
    init() {
        console.log('DisclaimerManager: Initialiseren voor taal:', this.currentLang);
        
        // Verwijder ALLE oude modals eerst
        this.removeOldModals();
        
        // Maak nieuwe modal
        this.createModal();
        
        // Voeg event listener toe
        this.setupEventListener();
        
        // Luister naar taal veranderingen
        this.setupLanguageListener();
        
        console.log('DisclaimerManager: Klaar');
    }
    
    removeOldModals() {
        const oldModals = [
            'disclaimerModal',
            'disclaimerBackdrop',
            'disclaimerModalFixed',
            'disclaimerBackdropFixed'
        ];
        
        oldModals.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.remove();
        });
    }
    
    createModal() {
        const modalHTML = `
        <div id="disclaimerModal" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); z-index:9999; padding:20px; overflow:auto;">
            <div style="max-width:900px; margin:30px auto; background:white; border-radius:5px; box-shadow:0 5px 15px rgba(0,0,0,0.3);">
                <!-- Header -->
                <div style="background:#f8d7da; padding:15px 20px; border-bottom:1px solid #f5c6cb; border-radius:5px 5px 0 0; display:flex; justify-content:space-between; align-items:center;">
                    <h5 style="margin:0; color:#721c24;">
                        <i class="bi bi-exclamation-triangle"></i> 
                        <span id="disclaimerModalTitle">GENETISCHE ANALYSE TOOL - Belangrijke informatie</span>
                    </h5>
                    <button onclick="window.disclaimerManager.hide()" style="background:none; border:none; font-size:24px; cursor:pointer; color:#721c24; padding:0; line-height:1;">&times;</button>
                </div>
                
                <!-- Body -->
                <div style="padding:20px; max-height:70vh; overflow-y:auto;">
                    ${this.getModalContentHTML()}
                </div>
                
                <!-- Footer -->
                <div style="padding:15px 20px; border-top:1px solid #dee2e6; background:#f8f9fa; border-radius:0 0 5px 5px; display:flex; justify-content:space-between; align-items:center;">
                    <div>
                        <input type="checkbox" id="dontShowAgainCheckbox" style="margin-right:8px;">
                        <label for="dontShowAgainCheckbox" id="dontShowAgainLabel" style="margin:0; cursor:pointer;">
                            Deze melding niet meer tonen
                        </label>
                    </div>
                    <button onclick="window.disclaimerManager.accept()" style="background:#0d6efd; color:white; border:none; padding:8px 20px; border-radius:4px; cursor:pointer; font-size:16px;">
                        <span id="disclaimerCloseText">Ik begrijp het</span>
                    </button>
                </div>
            </div>
        </div>`;
        
        const container = document.createElement('div');
        container.innerHTML = modalHTML;
        document.body.appendChild(container.firstElementChild);
        
        // Update teksten voor huidige taal
        this.updateTexts();
    }
    
    getModalContentHTML() {
        return `
        <!-- INTRO -->
        <div style="background:#f8f9fa; border:1px solid #e9ecef; border-radius:4px; padding:15px; margin-bottom:20px;">
            <h6 style="color:#0d6efd; margin-bottom:15px;">
                <i class="bi bi-calculator"></i> 
                <span id="disclaimerSubtitle">De inteelt- en verwantschapsberekening werkt als volgt:</span>
            </h6>
            
            <div style="display:flex; flex-wrap:wrap; gap:20px; margin-bottom:15px;">
                <div style="flex:1; min-width:300px;">
                    <div style="margin-bottom:10px; display:flex; align-items:flex-start;">
                        <i class="bi bi-check-circle-fill" style="color:#28a745; margin-right:8px; margin-top:3px;"></i>
                        <div>
                            <strong><span id="disclaimerFeature1">Wetenschappelijk exact</span></strong> - 
                            <span id="disclaimerDetail1">Exacte kinship-/Wright-methode (inclusief 1 + F_A, zonder dubbeltelling)</span>
                        </div>
                    </div>
                    <div style="margin-bottom:10px; display:flex; align-items:flex-start;">
                        <i class="bi bi-check-circle-fill" style="color:#28a745; margin-right:8px; margin-top:3px;"></i>
                        <div>
                            <strong><span id="disclaimerFeature2">Compleet</span></strong> - 
                            <span id="disclaimerDetail2">Alle routes in de stamboom, niet alleen het kortste pad</span>
                        </div>
                    </div>
                    <div style="margin-bottom:10px; display:flex; align-items:flex-start;">
                        <i class="bi bi-check-circle-fill" style="color:#28a745; margin-right:8px; margin-top:3px;"></i>
                        <div>
                            <strong><span id="disclaimerFeature3">COI 6 Gen &amp; COI Alle Gen</span></strong> - 
                            <span id="disclaimerDetail3">Zowel 6 generaties als alle beschikbare generaties in de database</span>
                        </div>
                    </div>
                </div>
                <div style="flex:1; min-width:300px;">
                    <div style="margin-bottom:10px; display:flex; align-items:flex-start;">
                        <i class="bi bi-check-circle-fill" style="color:#28a745; margin-right:8px; margin-top:3px;"></i>
                        <div>
                            <strong><span id="disclaimerFeature4">AVK 6 Gen inbegrepen</span></strong> - 
                            <span id="disclaimerDetail4">Meet hoeveel unieke voorouders er over 6 generaties voorkomen</span>
                        </div>
                    </div>
                    <div style="margin-bottom:10px; display:flex; align-items:flex-start;">
                        <i class="bi bi-check-circle-fill" style="color:#28a745; margin-right:8px; margin-top:3px;"></i>
                        <div>
                            <strong><span id="disclaimerFeature5">Speciale gevallen correct</span></strong> - 
                            <span id="disclaimerDetail5">Ouder-kind en broer-zus vanaf 25% (hoger als ouders zelf ingeteeld zijn)</span>
                        </div>
                    </div>
                    <div style="margin-bottom:10px; display:flex; align-items:flex-start;">
                        <i class="bi bi-check-circle-fill" style="color:#28a745; margin-right:8px; margin-top:3px;"></i>
                        <div>
                            <strong><span id="disclaimerFeature6">Precies</span></strong> - 
                            <span id="disclaimerDetail6">COI in 3 decimalen (0.000%) en AVK in 2 decimalen (0.00%)</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <div style="background:#d1ecf1; border:1px solid #bee5eb; border-radius:4px; padding:12px; margin-top:15px;">
                <p style="margin:0; color:#0c5460;">
                    <i class="bi bi-lightbulb"></i> 
                    <span id="disclaimerNote">De calculator geeft realistische en exacte COI-waarden zonder shortcuts.</span>
                </p>
            </div>
        </div>
        
        <!-- COI 6 GEN & COI ALLE GEN -->
        <div style="margin-bottom:20px;">
            <h6 style="color:#0d6efd; margin-bottom:10px;">
                <i class="bi bi-diagram-3"></i> 
                <span id="coiTitle">COI 6 Gen en COI Alle Gen (Inteeltcoëfficiënt):</span>
            </h6>
            <p id="coiText" style="margin:0 0 8px 0; line-height:1.6;"></p>
            <p id="coiNote" style="margin:0; font-style:italic; color:#6c757d;"></p>
        </div>
        
        <!-- AVK 6 GEN -->
        <div style="margin-bottom:20px;">
            <h6 style="color:#0d6efd; margin-bottom:10px;">
                <i class="bi bi-people"></i> 
                <span id="avkTitle">AVK 6 Gen (Voorouderverliescoëfficiënt / Ahnenverlustkoeffizient):</span>
            </h6>
            <p id="avkText1" style="margin:0 0 10px 0; line-height:1.6;"></p>
            <p id="avkText2" style="margin:0 0 8px 0; line-height:1.6;"></p>
            <p id="avkNote" style="margin:0; font-style:italic; color:#6c757d;"></p>
        </div>
        
        <!-- INTERPRETATION -->
        <div style="background:#fff3cd; border:1px solid #ffeaa7; border-radius:4px; padding:15px; margin-bottom:20px;">
            <h6 style="color:#856404; margin-bottom:10px;">
                <i class="bi bi-exclamation-triangle"></i> 
                <span id="warningTitle">Interpretatierichtlijnen COI &amp; AVK:</span>
            </h6>
            <ul id="warningList" style="margin:0; padding-left:20px; line-height:1.6;"></ul>
        </div>
        
        <!-- USAGE -->
        <div style="margin-bottom:20px;">
            <h6 style="color:#0d6efd; margin-bottom:15px;">
                <i class="bi bi-clipboard-check"></i> 
                <span id="usageTitle">Gebruik in fokprogramma's:</span>
            </h6>
            
            <div style="display:flex; flex-wrap:wrap; gap:20px;">
                <!-- AANBEVOLEN -->
                <div style="flex:1; min-width:300px; border:1px solid #28a745; border-radius:4px; overflow:hidden;">
                    <div style="background:#28a745; color:white; padding:10px 15px;">
                        <i class="bi bi-check-circle"></i> 
                        <span id="recommendedTitle" style="font-weight:bold;">Aanbevolen:</span>
                    </div>
                    <div style="padding:15px;">
                        <ul id="recommendedList" style="margin:0; padding-left:20px;"></ul>
                    </div>
                </div>
                
                <!-- NIET AANBEVOLEN -->
                <div style="flex:1; min-width:300px; border:1px solid #dc3545; border-radius:4px; overflow:hidden;">
                    <div style="background:#dc3545; color:white; padding:10px 15px;">
                        <i class="bi bi-x-circle"></i> 
                        <span id="notRecommendedTitle" style="font-weight:bold;">Niet bedoeld voor:</span>
                    </div>
                    <div style="padding:15px;">
                        <ul id="notRecommendedList" style="margin:0; padding-left:20px;"></ul>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- LIMITATIONS -->
        <div style="margin-bottom:20px;">
            <h6 style="color:#0d6efd; margin-bottom:10px;">
                <i class="bi bi-gear"></i> 
                <span id="limitationsTitle">Belangrijke notities:</span>
            </h6>
            <p id="limitationsText1" style="margin:0 0 10px 0; line-height:1.6;"></p>
            <p id="limitationsText2" style="margin:0; line-height:1.6;"></p>
        </div>
        
        <!-- SCIENTIFIC -->
        <div style="margin-bottom:20px;">
            <h6 style="color:#0d6efd; margin-bottom:10px;">
                <i class="bi bi-mortarboard"></i> 
                <span id="scientificTitle">Wetenschappelijke basis:</span>
            </h6>
            <p id="scientificText" style="margin:0 0 10px 0; line-height:1.6;"></p>
            <p id="updateNote" style="margin:0; font-size:14px; color:#6c757d;"></p>
        </div>
        
        <!-- QUOTE -->
        <div style="text-align:center; margin:20px 0; padding:15px; background:#f8f9fa; border-radius:4px;">
            <p id="quoteText" style="margin:0; font-style:italic; color:#0d6efd;"></p>
        </div>
        
        <!-- FINAL DISCLAIMER -->
        <div style="background:#f8d7da; border:1px solid #f5c6cb; border-radius:4px; padding:15px; margin-top:20px;">
            <h6 style="color:#721c24; margin-bottom:10px;">
                <i class="bi bi-shield-exclamation"></i> 
                <span id="disclaimerTitle">DISCLAIMER</span>
            </h6>
            <p id="disclaimerText" style="margin:0; font-weight:bold; color:#721c24;"></p>
        </div>`;
    }
    
    updateTexts() {
        const lang = this.currentLang;
        const t = this.translations[lang] || this.translations.nl;
        const htmlKeys = new Set([
            'warningList',
            'recommendedList',
            'notRecommendedList',
            'coiText',
            'avkText1',
            'avkText2',
            'limitationsText1',
            'limitationsText2'
        ]);
        
        // Update alle tekst elementen
        Object.keys(t).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                if (htmlKeys.has(key)) {
                    element.innerHTML = t[key];
                } else {
                    element.textContent = t[key];
                }
            }
        });
    }
    
    setupEventListener() {
        const btn = document.getElementById('disclaimerBtn');
        if (btn) {
            // Verwijder oude listener eerst
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);
            
            // Voeg nieuwe listener toe
            document.getElementById('disclaimerBtn').addEventListener('click', () => {
                this.show();
            });
        }
    }
    
    setupLanguageListener() {
        // Luister naar klikken op taalvlaggen
        document.querySelectorAll('.app-lang-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const lang = e.currentTarget.getAttribute('data-lang') || localStorage.getItem('appLanguage') || 'nl';
                this.currentLang = lang;
                this.updateTexts();
            });
        });
    }
    
    show() {
        // Check "niet meer tonen"
        if (localStorage.getItem(this.storageKeyDontShow) === 'true') {
            return;
        }
        
        const modal = document.getElementById('disclaimerModal');
        if (modal) {
            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        }
    }
    
    hide() {
        const modal = document.getElementById('disclaimerModal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = '';
        }
    }
    
    accept() {
        localStorage.setItem(this.storageKey, new Date().toISOString());
        
        const checkbox = document.getElementById('dontShowAgainCheckbox');
        if (checkbox && checkbox.checked) {
            localStorage.setItem(this.storageKeyDontShow, 'true');
        }
        
        this.hide();
    }
}

// DIRECT STARTEN - GEEN WACHTEN
window.disclaimerManager = new DisclaimerManager();

// Wacht 1 seconde en start
setTimeout(() => {
    window.disclaimerManager.init();
    console.log('DisclaimerManager gestart met taal:', window.disclaimerManager.currentLang);
}, 1000);
