// js/modules/SearchManager.js

/**
 * Search Manager Module
 * Beheert het zoeken naar honden met real-time filtering op naam en kennelnaam
 * GEBRUIKT EXACT DEZELFDE ZOEKLOGICA ALS PRIVATEINFOMANAGER
 * MET ACCENT-INSENSITIVE ZOEKEN VIA DE honden_normalized VIEW
 * INCLUSIEF INGEBOUWDE NAKOMELINGEN- EN BROERS/ZUSSEN-OVERZICHTEN
 */

class SearchManager extends BaseModule {
    constructor() {
        super();
        this.currentLang = localStorage.getItem('appLanguage') || 'nl';
        this.searchType = 'name';
        this.stamboomManager = null;
        this.isMobileCollapsed = false;
        this.dogPhotosCache = new Map();
        this.dogDetailsCache = new Map();
        this.isLoading = false;
        this.currentUserId = null;
        this.photoViewerLoaded = false;
        this.searchTimeout = null;
        this.filteredDogs = [];
        this.filteredKennels = [];
        this.minSearchLength = 2;
        
        // Ingebouwde caches en staat voor nakomelingen & broers/zussen
        this.dogOffspringCache = new Map();
        this.dogSiblingsCache = new Map();
        this.dogPrivateInfoCheckCache = new Map();
        this.currentOffspringModalDogId = null;
        this.currentOffspringModalDogName = null;
        this.currentSiblingsModalDogId = null;
        this.currentSiblingsModalDogName = null;
        
        this.translations = {
            nl: {
                searchDog: "Hond Zoeken",
                searchName: "Zoek hond op naam (of naam + kennelnaam)",
                searchKennel: "Zoek hond op kennelnaam",
                searchPlaceholder: "Typ hondennaam... of 'naam kennelnaam'",
                kennelPlaceholder: "Typ kennelnaam...",
                noDogsFound: "Geen honden gevonden",
                typeToSearch: "Typ minimaal 2 tekens om te zoeken...",
                typeToSearchKennel: "Typ een kennelnaam om te zoeken (min. 2 tekens)",
                searchResults: "Zoekresultaten",
                found: "gevonden",
                name: "Naam",
                pedigreeNumber: "Stamboomnummer",
                breed: "Ras",
                gender: "Geslacht",
                close: "Sluiten",
                dogDetails: "Hond Details",
                father: "Vader",
                mother: "Moeder",
                parentsUnknown: "Onbekend",
                male: "Reu",
                female: "Teef",
                unknown: "Onbekend",
                loading: "Honden laden...",
                loadingSearch: "Zoeken...",
                backToSearch: "Terug naar zoeken",
                viewingParent: "Bekijkt ouder",
                clickToView: "Klik om details te bekijken",
                parents: "Ouders",
                noHealthInfo: "Geen gezondheidsinformatie beschikbaar",
                noAdditionalInfo: "Geen extra informatie beschikbaar",
                selectDogToView: "Selecteer een hond om details te zien",
                
                birthDate: "Geboortedatum",
                deathDate: "Overlijdensdatum",
                hipDysplasia: "Heupdysplasie",
                elbowDysplasia: "Elleboogdysplasie",
                patellaLuxation: "Patella Luxatie",
                eyes: "Ogen",
                eyesExplanation: "Verklaring ogen",
                dandyWalker: "Dandy Walker Malformation",
                luw: "LÜW/LTV",
                thyroid: "Schildklier",
                thyroidExplanation: "Toelichting schildklier",
                hypercholestrolmia: "Hypercholestrolmia",
                polioencephalopathyPE: "Polioencephalopathy-PE",
                country: "Land",
                zipCode: "Postcode",
                remarks: "Opmerkingen",
                healthInfo: "Gezondheidsinformatie",
                additionalInfo: "Extra informatie",
                
                hipGrades: {
                    A: "A - Geen tekenen van HD",
                    B: "B - Overgangsvorm",
                    C: "C - Lichte HD",
                    D: "D - Matige HD", 
                    E: "E - Ernstige HD"
                },
                elbowGrades: {
                    "0": "0 - Geen ED",
                    "1": "1 - Milde ED",
                    "2": "2 - Matige ED",
                    "3": "3 - Ernstige ED",
                    "NB": "NB - Niet bekend"
                },
                patellaGrades: {
                    "0": "0 - Geen PL",
                    "1": "1 - Af en toe luxatie",
                    "2": "2 - Regelmatig luxatie",
                    "3": "3 - Constante luxatie"
                },
                eyeStatus: {
                    "Vrij": "Vrij",
                    "Distichiasis": "Distichiasis",
                    "Overig": "Overig"
                },
                dandyStatus: {
                    "Vrij op DNA": "Vrij op DNA",
                    "Vrij op ouders": "Vrij op ouders", 
                    "Drager": "Drager",
                    "Lijder": "Lijder"
                },
                luwGrades: {
                    "0": "0 - Vrij",
                    "1": "1 - Licht",
                    "2": "2 - Matig",
                    "3": "3 - Ernstig"
                },
                thyroidStatus: {
                    "Negatief": "Tgaa Negatief",
                    "Positief": "Tgaa Positive"
                },
                hcStatus: {
                    "Vrij": "Vrij",
                    "Drager": "Drager",
                    "Lijder": "Lijder",
                    "Onbekend": "Onbekend"
                },
                peStatus: {
                    "Vrij": "Vrij",
                    "Drager": "Drager",
                    "Lijder": "Lijder",
                    "Onbekend": "Onbekend"
                },
                
                grade: "Graad",
                status: "Status",
                notApplicable: "Niet van toepassing",
                viewMore: "Meer details",
                
                pedigreeButton: "Stamboom",
                pedigreeTitle: "Stamboom van {name}",
                generatingPedigree: "Stamboom genereren...",
                openPedigree: "Stamboom openen",
                pedigree4Gen: "4-generatie stamboom",
                
                greatGrandfather: "Overgrootvader",
                greatGrandmother: "Overgrootmoeder",
                grandfather: "Grootvader",
                grandmother: "Grootmoeder",
                
                photos: "Foto's",
                noPhotos: "Geen foto's beschikbaar",
                clickToEnlarge: "Klik om te vergroten",
                closePhoto: "Sluiten",
                loadingPhotoViewer: "Fotoviewer laden...",
                
                viewDogDetails: "Bekijk hond details",
                closeDogDetails: "Sluit hond details",
                dogDetailsModalTitle: "Details van {name}",
                
                privateInfo: "Prive Informatie",
                privateInfoOwnerOnly: "Geen informatie",
                
                searching: "Zoeken...",
                typeMore: "Typ minimaal 2 tekens",
                
                kennelResults: "Honden van kennel {kennel}",
                noDogsInKennel: "Geen honden gevonden in deze kennel",
                viewKennelDogs: "Bekijk honden van deze kennel",
                kennelDogs: "Honden van kennel {kennel}",
                kennelDogCount: "Totaal aantal honden",
                hasExtraInfo: "Extra info beschikbaar",
                
                healthAnalysis: "Gezondheidsanalyse",
                healthInLine: "Gezondheid in de lijn (6 generaties)",
                motherLine: "Moederlijn",
                fatherLine: "Vaderlijn",
                totalAncestors: "Totaal voorouders",
                loadingHealthAnalysis: "Gezondheidsanalyse laden...",
                noAncestorsFound: "Geen voorouders gevonden voor deze hond",
                healthAnalysisError: "Fout bij laden gezondheidsanalyse",
                closePopup: "Sluiten",
                coi6Gen: "COI 6 Gen",
                coiAllGen: "COI Alle Gen",
                avk6Gen: "AVK 6 Gen",
                hdA: "HD A",
                hdB: "HD B",
                hdC: "HD C",
                hdD: "HD D",
                hdE: "HD E",
                ed0: "ED 0",
                ed1: "ED 1",
                ed2: "ED 2",
                ed3: "ED 3",
                pl0: "PL 0",
                pl1: "PL 1",
                pl2: "PL 2",
                pl3: "PL 3",
                eyesFreeShort: "Vrij",
                eyesDistShort: "Distichiasis",
                eyesOtherShort: "Overig",
                dandyWalkerShort: "Dandy Walker (DWLM)",
                dwlmDnaFreeShort: "Vrij (DNA)",
                dwlmParentsFreeShort: "Vrij (ouders)",
                dwlmCarrier: "Drager",
                dwlmAffected: "Lijder",
                thyroidNegative: "Tgaa negatief",
                thyroidPositive: "Tgaa positief",
                thyroidOther: "Overig / getest",
                luw0: "LÜW 0",
                luw1: "LÜW 1",
                luw2: "LÜW 2",
                luw3: "LÜW 3",
                luwOther: "Overig",
                hcFree: "Vrij",
                hcCarrier: "Drager",
                hcAffected: "Lijder",
                peFree: "Vrij",
                peCarrier: "Drager",
                peAffected: "Lijder"
            },
            en: {
                searchDog: "Search Dog",
                searchName: "Search dog by name (or name + kennel)",
                searchKennel: "Search dog by kennel name",
                searchPlaceholder: "Type dog name... or 'name kennelname'",
                kennelPlaceholder: "Type kennel name...",
                noDogsFound: "No dogs found",
                typeToSearch: "Type at least 2 characters to search...",
                typeToSearchKennel: "Type a kennel name to search (min. 2 characters)",
                searchResults: "Search Results",
                found: "found",
                name: "Name",
                pedigreeNumber: "Pedigree number",
                breed: "Breed",
                gender: "Gender",
                close: "Close",
                dogDetails: "Dog Details",
                father: "Father",
                mother: "Mother",
                parentsUnknown: "Unknown",
                male: "Male",
                female: "Female",
                unknown: "Unknown",
                loading: "Loading dogs...",
                loadingSearch: "Searching...",
                backToSearch: "Back to search",
                viewingParent: "Viewing parent",
                clickToView: "Click to view details",
                parents: "Parents",
                noHealthInfo: "No health information available",
                noAdditionalInfo: "No additional information available",
                selectDogToView: "Select a dog to view details",
                
                birthDate: "Birth date",
                deathDate: "Death date",
                hipDysplasia: "Hip Dysplasia",
                elbowDysplasia: "Elbow Dysplasia",
                patellaLuxation: "Patella Luxation",
                eyes: "Eyes",
                eyesExplanation: "Eye explanation",
                dandyWalker: "Dandy Walker Malformation",
                luw: "LÜW/LTV",
                thyroid: "Thyroid",
                thyroidExplanation: "Thyroid explanation",
                hypercholestrolmia: "Hypercholestrolmia",
                polioencephalopathyPE: "Polioencephalopathy-PE",
                country: "Country",
                zipCode: "Zip code",
                remarks: "Remarks",
                healthInfo: "Health Information",
                additionalInfo: "Additional Information",
                
                hipGrades: {
                    A: "A - No signs of HD",
                    B: "B - Borderline",
                    C: "C - Mild HD",
                    D: "D - Moderate HD",
                    E: "E - Severe HD"
                },
                elbowGrades: {
                    "0": "0 - No ED",
                    "1": "1 - Mild ED",
                    "2": "2 - Moderate ED",
                    "3": "3 - Severe ED",
                    "NB": "NB - Not known"
                },
                patellaGrades: {
                    "0": "0 - No PL",
                    "1": "1 - Occasional luxation",
                    "2": "2 - Frequent luxation",
                    "3": "3 - Constant luxation"
                },
                eyeStatus: {
                    "Vrij": "Free",
                    "Distichiasis": "Distichiasis",
                    "Overig": "Other"
                },
                dandyStatus: {
                    "Vrij op DNA": "Free on DNA",
                    "Vrij op ouders": "Free on parents",
                    "Drager": "Carrier",
                    "Lijder": "Affected"
                },
                luwGrades: {
                    "0": "0 - Free",
                    "1": "1 - Mild",
                    "2": "2 - Moderate",
                    "3": "3 - Severe"
                },
                thyroidStatus: {
                    "Negatief": "Tgaa Negative",
                    "Positief": "Tgaa Positive"
                },
                hcStatus: {
                    "Vrij": "Clear",
                    "Drager": "Carrier",
                    "Lijder": "Affected",
                    "Onbekend": "Unknown"
                },
                peStatus: {
                    "Vrij": "Clear",
                    "Drager": "Carrier",
                    "Lijder": "Affected",
                    "Onbekend": "Unknown"
                },
                
                pedigreeButton: "Pedigree",
                pedigreeTitle: "Pedigree of {name}",
                generatingPedigree: "Generating pedigree...",
                openPedigree: "Open pedigree",
                pedigree4Gen: "4-generation pedigree",
                
                greatGrandfather: "Great Grandfather",
                greatGrandmother: "Great Grandmother",
                grandfather: "Grandfather",
                grandmother: "Grandmother",
                
                photos: "Photos",
                noPhotos: "No photos available",
                clickToEnlarge: "Click to enlarge",
                closePhoto: "Close",
                loadingPhotoViewer: "Loading photo viewer...",
                
                viewDogDetails: "View dog details",
                closeDogDetails: "Close dog details",
                dogDetailsModalTitle: "Details of {name}",
                
                privateInfo: "Private Information",
                privateInfoOwnerOnly: "No information",
                
                searching: "Searching...",
                typeMore: "Type at least 2 characters",
                
                kennelResults: "Dogs from kennel {kennel}",
                noDogsInKennel: "No dogs found in this kennel",
                viewKennelDogs: "View dogs from this kennel",
                kennelDogs: "Dogs from kennel {kennel}",
                kennelDogCount: "Total number of dogs",
                hasExtraInfo: "Extra info available",
                
                healthAnalysis: "Health analysis",
                healthInLine: "Health in the line (6 generations)",
                motherLine: "Mother line",
                fatherLine: "Father line",
                totalAncestors: "Total ancestors",
                loadingHealthAnalysis: "Loading health analysis...",
                noAncestorsFound: "No ancestors found for this dog",
                healthAnalysisError: "Error loading health analysis",
                closePopup: "Close",
                coi6Gen: "COI 6 Gen",
                coiAllGen: "COI All Gen",
                avk6Gen: "AVK 6 Gen",
                hdA: "HD A",
                hdB: "HD B",
                hdC: "HD C",
                hdD: "HD D",
                hdE: "HD E",
                ed0: "ED 0",
                ed1: "ED 1",
                ed2: "ED 2",
                ed3: "ED 3",
                pl0: "PL 0",
                pl1: "PL 1",
                pl2: "PL 2",
                pl3: "PL 3",
                eyesFreeShort: "Free",
                eyesDistShort: "Distichiasis",
                eyesOtherShort: "Other",
                dandyWalkerShort: "Dandy Walker (DWLM)",
                dwlmDnaFreeShort: "Free (DNA)",
                dwlmParentsFreeShort: "Free (parents)",
                dwlmCarrier: "Carrier",
                dwlmAffected: "Affected",
                thyroidNegative: "Tgaa negative",
                thyroidPositive: "Tgaa positive",
                thyroidOther: "Other / tested",
                luw0: "LÜW 0",
                luw1: "LÜW 1",
                luw2: "LÜW 2",
                luw3: "LÜW 3",
                luwOther: "Other",
                hcFree: "Clear",
                hcCarrier: "Carrier",
                hcAffected: "Affected",
                peFree: "Clear",
                peCarrier: "Carrier",
                peAffected: "Affected"
            },
            de: {
                searchDog: "Hund suchen",
                searchName: "Hund nach Namen suchen (oder Name + Kennel)",
                searchKennel: "Hund nach Kennelname suchen",
                searchPlaceholder: "Hundenamen eingeben... oder 'Name Kennelname'",
                kennelPlaceholder: "Kennelnamen eingeben...",
                noDogsFound: "Keine Hunde gefunden",
                typeToSearch: "Geben Sie mindestens 2 Zeichen ein...",
                typeToSearchKennel: "Kennelnamen eingeben um zu suchen (min. 2 Zeichen)",
                searchResults: "Suchergebnisse",
                found: "gefunden",
                name: "Name",
                pedigreeNumber: "Stammbaum-Nummer",
                breed: "Rasse",
                gender: "Geschlecht",
                close: "Schließen",
                dogDetails: "Hund Details",
                father: "Vater",
                mother: "Mutter",
                parentsUnknown: "Unbekannt",
                male: "Rüde",
                female: "Hündin",
                unknown: "Unbekannt",
                loading: "Hunde laden...",
                loadingSearch: "Suche...",
                backToSearch: "Zurück zur Suche",
                viewingParent: "Elternteil ansehen",
                clickToView: "Klicken für Details",
                parents: "Eltern",
                noHealthInfo: "Keine Gesundheitsinformationen verfügbar",
                noAdditionalInfo: "Keine zusätzliche Informationen verfügbar",
                selectDogToView: "Wählen Sie einen Hund, um Details zu sehen",
                
                birthDate: "Geburtsdatum",
                deathDate: "Sterbedatum",
                hipDysplasia: "Hüftdysplasie",
                elbowDysplasia: "Ellbogendysplasie",
                patellaLuxation: "Patella Luxation",
                eyes: "Augen",
                eyesExplanation: "Augenerklärung",
                dandyWalker: "Dandy Walker Malformation",
                luw: "LÜW/LTV",
                thyroid: "Schilddrüse",
                thyroidExplanation: "Schilddrüse Erklärung",
                hypercholestrolmia: "Hypercholestrolmia",
                polioencephalopathyPE: "Polioencephalopathy-PE",
                country: "Land",
                zipCode: "Postleitzahl",
                remarks: "Bemerkungen",
                healthInfo: "Gesundheitsinformationen",
                additionalInfo: "Zusätzliche Informationen",
                
                hcStatus: {
                    "Vrij": "Frei",
                    "Drager": "Träger",
                    "Lijder": "Betroffen",
                    "Onbekend": "Unbekannt"
                },
                peStatus: {
                    "Vrij": "Frei",
                    "Drager": "Träger",
                    "Lijder": "Betroffen",
                    "Onbekend": "Unbekannt"
                },
                
                pedigreeButton: "Ahnentafel",
                pedigreeTitle: "Ahnentafel von {name}",
                generatingPedigree: "Ahnentafel wird generiert...",
                openPedigree: "Ahnentafel öffnen",
                pedigree4Gen: "4-Generationen Ahnentafel",
                
                greatGrandfather: "Urgroßvater",
                greatGrandmother: "Urgroßmutter",
                grandfather: "Großvater",
                grandmother: "Großmutter",
                
                photos: "Fotos",
                noPhotos: "Keine Fotos verfügbar",
                clickToEnlarge: "Klicken zum Vergrößern",
                closePhoto: "Schließen",
                loadingPhotoViewer: "Fotobetrachter laden...",
                
                viewDogDetails: "Hunddetails ansehen",
                closeDogDetails: "Hunddetails schließen",
                dogDetailsModalTitle: "Details von {name}",
                
                privateInfo: "Private Informationen",
                privateInfoOwnerOnly: "Keine Informationen",
                
                searching: "Suche...",
                typeMore: "Geben Sie mindestens 2 Zeichen ein",
                
                kennelResults: "Hunde aus Kennel {kennel}",
                noDogsInKennel: "Keine Hunde in diesem Kennel gefunden",
                viewKennelDogs: "Hunde aus diesem Kennel anzeigen",
                kennelDogs: "Hunde aus Kennel {kennel}",
                kennelDogCount: "Gesamtzahl der Hunde",
                hasExtraInfo: "Zusätzliche Info verfügbar",
                
                healthAnalysis: "Gesundheitsanalyse",
                healthInLine: "Gesundheit in der Linie (6 Generationen)",
                motherLine: "Mutterlinie",
                fatherLine: "Vaterlinie",
                totalAncestors: "Vorfahren gesamt",
                loadingHealthAnalysis: "Gesundheitsanalyse wird geladen...",
                noAncestorsFound: "Keine Vorfahren für diesen Hund gefunden",
                healthAnalysisError: "Fehler beim Laden der Gesundheitsanalyse",
                closePopup: "Schließen",
                coi6Gen: "COI 6 Gen",
                coiAllGen: "COI Alle Gen",
                avk6Gen: "AVK 6 Gen",
                hdA: "HD A",
                hdB: "HD B",
                hdC: "HD C",
                hdD: "HD D",
                hdE: "HD E",
                ed0: "ED 0",
                ed1: "ED 1",
                ed2: "ED 2",
                ed3: "ED 3",
                pl0: "PL 0",
                pl1: "PL 1",
                pl2: "PL 2",
                pl3: "PL 3",
                eyesFreeShort: "Frei",
                eyesDistShort: "Distichiasis",
                eyesOtherShort: "Sonstige",
                dandyWalkerShort: "Dandy Walker (DWLM)",
                dwlmDnaFreeShort: "Frei (DNA)",
                dwlmParentsFreeShort: "Frei (Eltern)",
                dwlmCarrier: "Träger",
                dwlmAffected: "Betroffen",
                thyroidNegative: "Tgaa negativ",
                thyroidPositive: "Tgaa positiv",
                thyroidOther: "Sonstige / getestet",
                luw0: "LÜW 0",
                luw1: "LÜW 1",
                luw2: "LÜW 2",
                luw3: "LÜW 3",
                luwOther: "Sonstige",
                hcFree: "Frei",
                hcCarrier: "Träger",
                hcAffected: "Betroffen",
                peFree: "Frei",
                peCarrier: "Träger",
                peAffected: "Betroffen"
            }
        };
        
        this.setupGlobalEventListeners();
    }
    
    injectDependencies(db, auth) {
        this.db = window.hondenService || db;
        this.auth = window.auth || auth;
        console.log('SearchManager: dependencies geïnjecteerd');
    }
    
    initialize() {
        console.log('SearchManager: initializing...');
        return Promise.resolve();
    }
    
    updateLanguage(lang) {
        this.currentLang = lang;
        if (this.stamboomManager) {
            this.stamboomManager.updateLanguage(lang);
        }
    }
    
    async loadPhotoViewer() {
        if (window.photoViewer) {
            return true;
        }
        
        if (this.photoViewerLoaded) {
            return new Promise((resolve) => {
                const checkInterval = setInterval(() => {
                    if (window.photoViewer) {
                        clearInterval(checkInterval);
                        resolve(true);
                    }
                }, 100);
            });
        }
        
        this.photoViewerLoaded = true;
        
        return new Promise((resolve, reject) => {
            console.log('SearchManager: PhotoViewer module wordt dynamisch geladen...');
            
            if (window.uiHandler && window.uiHandler.showToast) {
                window.uiHandler.showToast(this.t('loadingPhotoViewer'), 'info', 1000);
            }
            
            const script = document.createElement('script');
            script.src = 'js/modules/PhotoViewer.js';
            script.onload = () => {
                console.log('SearchManager: PhotoViewer module geladen');
                setTimeout(() => {
                    if (window.photoViewer) {
                        console.log('SearchManager: PhotoViewer instance beschikbaar');
                        resolve(true);
                    } else {
                        console.warn('SearchManager: PhotoViewer class geladen maar instance nog niet, forceren...');
                        window._photoViewer = new window.PhotoViewerClass();
                        Object.defineProperty(window, 'photoViewer', {
                            get: function() { return window._photoViewer; }
                        });
                        resolve(true);
                    }
                }, 50);
            };
            script.onerror = (error) => {
                console.error('SearchManager: Fout bij laden PhotoViewer:', error);
                this.photoViewerLoaded = false;
                reject(error);
            };
            document.head.appendChild(script);
        });
    }
    
    async showPhotoWithViewer(photoSrc, dogName = '') {
        try {
            await this.loadPhotoViewer();
            
            if (window.photoViewer && window.photoViewer.showPhoto) {
                if (window.photoViewer.updateLanguage) {
                    window.photoViewer.updateLanguage(this.currentLang);
                }
                
                window.photoViewer.showPhoto(photoSrc, dogName);
            } else {
                console.error('PhotoViewer niet beschikbaar na laden');
                alert('Fotoviewer kon niet worden geladen');
            }
        } catch (error) {
            console.error('Fout bij tonen foto met PhotoViewer:', error);
            alert('Fotoviewer kon niet worden geladen: ' + error.message);
        }
    }
    
    async getCurrentUserId() {
        try {
            if (window.auth && window.auth.currentUser && window.auth.currentUser.id) {
                console.log('SearchManager: Gebruiker ID gevonden via window.auth:', window.auth.currentUser.id);
                return window.auth.currentUser.id;
            }
            
            if (window.supabase && window.supabase.auth) {
                const { data: { user } } = await window.supabase.auth.getUser();
                if (user && user.id) {
                    console.log('SearchManager: Gebruiker ID gevonden via Supabase auth:', user.id);
                    return user.id;
                }
            }
            
            const authData = localStorage.getItem('sb-auth-token') || localStorage.getItem('supabase.auth.token');
            if (authData) {
                try {
                    const parsed = JSON.parse(authData);
                    if (parsed && parsed.user && parsed.user.id) {
                        console.log('SearchManager: Gebruiker ID gevonden via localStorage:', parsed.user.id);
                        return parsed.user.id;
                    }
                } catch (e) {
                    console.error('Fout bij parsen auth data:', e);
                }
            }
            
            if (window.currentUserId) {
                console.log('SearchManager: Gebruiker ID gevonden via window.currentUserId:', window.currentUserId);
                return window.currentUserId;
            }
            
            if (window.authService && window.authService.getCurrentUser) {
                const user = await window.authService.getCurrentUser();
                if (user && user.id) {
                    console.log('SearchManager: Gebruiker ID gevonden via authService:', user.id);
                    return user.id;
                }
            }
            
            console.warn('SearchManager: Geen gebruiker ID gevonden voor priveinfo - controleer authenticatie');
            return null;
            
        } catch (error) {
            console.error('Fout bij ophalen gebruiker ID:', error);
            return null;
        }
    }
    
    async getPrivateInfoForDog(stamboomnr) {
        if (!this.currentUserId || !stamboomnr) {
            console.log('SearchManager: Geen gebruiker ID of stamboomnr voor priveinfo:', { 
                userId: this.currentUserId, 
                stamboomnr: stamboomnr 
            });
            return null;
        }
        
        try {
            if (!window.priveInfoService) {
                console.warn('PriveInfoService niet beschikbaar');
                return null;
            }
            
            console.log('SearchManager: Ophalen priveinfo voor:', {
                stamboomnr: stamboomnr,
                userId: this.currentUserId
            });
            
            const result = await window.priveInfoService.getPriveInfoMetPaginatie(1, 1000);
            
            if (!result || !result.priveInfo) {
                console.log('Geen priveinfo gevonden in resultaat');
                return null;
            }
            
            console.log(`SearchManager: ${result.priveInfo.length} priveinfo records gevonden`);
            
            const priveInfo = result.priveInfo.find(info => {
                const match = info.stamboomnr === stamboomnr && info.toegevoegd_door === this.currentUserId;
                if (match) {
                    console.log('SearchManager: Priveinfo match gevonden:', {
                        stamboomnr: info.stamboomnr,
                        toegevoegd_door: info.toegevoegd_door,
                        privatenotes: info.privatenotes ? info.privatenotes.substring(0, 50) + '...' : 'leeg'
                    });
                }
                return match;
            });
            
            if (priveInfo) {
                console.log(`Priveinfo gevonden voor hond ${stamboomnr} en gebruiker ${this.currentUserId}`);
                return priveInfo.privatenotes || '';
            } else {
                console.log(`Geen priveinfo voor hond ${stamboomnr} en gebruiker ${this.currentUserId}`);
                return null;
            }
            
        } catch (error) {
            console.error('Fout bij ophalen priveinfo voor hond:', stamboomnr, error);
            return null;
        }
    }
    
    t(key, subKey = null) {
        if (subKey && this.translations[this.currentLang][key] && typeof this.translations[this.currentLang][key] === 'object') {
            return this.translations[this.currentLang][key][subKey] || subKey;
        }
        return this.translations[this.currentLang][key] || key;
    }
    
    setupGlobalEventListeners() {
        document.addEventListener('click', (e) => {
            const thumbnail = e.target.closest('.photo-thumbnail');
            if (thumbnail) {
                e.preventDefault();
                e.stopPropagation();
                
                const photoSrc = thumbnail.getAttribute('data-photo-src');
                const dogName = thumbnail.getAttribute('data-dog-name') || '';
                
                console.log('Foto geklikt, src:', photoSrc ? photoSrc.substring(0, 100) + '...' : 'geen src');
                
                if (photoSrc && photoSrc.trim() !== '') {
                    this.showPhotoWithViewer(photoSrc, dogName);
                } else {
                    console.error('Geen geldige foto src gevonden in attribuut');
                    const imgElement = thumbnail.querySelector('img');
                    if (imgElement && imgElement.src) {
                        console.log('Gebruik img src als fallback:', imgElement.src.substring(0, 100) + '...');
                        this.showPhotoWithViewer(imgElement.src, dogName);
                    }
                }
            }
        });
        
        // Event listeners voor kennel modal (blijft in SearchManager)
        document.addEventListener('click', (e) => {
            const kennelResultItem = e.target.closest('.kennel-result-item');
            if (kennelResultItem) {
                e.preventDefault();
                e.stopPropagation();
                
                const kennelName = kennelResultItem.getAttribute('data-kennel-name');
                if (kennelName) {
                    this.showKennelDogsModal(kennelName);
                }
            }
            
            const closeKennelDogsBtn = e.target.closest('.kennel-dogs-modal-close');
            if (closeKennelDogsBtn) {
                const overlay = document.getElementById('kennelDogsModalOverlay');
                if (overlay) {
                    overlay.style.display = 'none';
                    setTimeout(() => {
                        if (overlay.parentNode) {
                            overlay.parentNode.removeChild(overlay);
                        }
                    }, 300);
                }
            }
            
            if (e.target.id === 'kennelDogsModalOverlay') {
                const overlay = document.getElementById('kennelDogsModalOverlay');
                if (overlay) {
                    overlay.style.display = 'none';
                    setTimeout(() => {
                        if (overlay.parentNode) {
                            overlay.parentNode.removeChild(overlay);
                        }
                    }, 300);
                }
            }
            
            const closeDogDetailsBtn = e.target.closest('.dog-details-modal-close');
            if (closeDogDetailsBtn) {
                const overlay = document.getElementById('dogDetailsModalOverlay');
                if (overlay) {
                    overlay.style.display = 'none';
                    setTimeout(() => {
                        if (overlay.parentNode) {
                            overlay.parentNode.removeChild(overlay);
                        }
                    }, 300);
                }
            }
            
            if (e.target.id === 'dogDetailsModalOverlay') {
                const overlay = document.getElementById('dogDetailsModalOverlay');
                if (overlay) {
                    overlay.style.display = 'none';
                    setTimeout(() => {
                        if (overlay.parentNode) {
                            overlay.parentNode.removeChild(overlay);
                        }
                    }, 300);
                }
            }
            
            const backToSearchBtn = e.target.closest('.back-to-search-btn');
            if (backToSearchBtn) {
                e.preventDefault();
                e.stopPropagation();
                
                const overlay = document.getElementById('dogDetailsModalOverlay');
                if (overlay) {
                    overlay.style.display = 'none';
                    setTimeout(() => {
                        if (overlay.parentNode) {
                            overlay.parentNode.removeChild(overlay);
                        }
                    }, 300);
                }
            }
            
            const closeOffspringBtn = e.target.closest('.offspring-modal-close');
            if (closeOffspringBtn || e.target.id === 'offspringModalOverlay') {
                this.closeOffspringModal();
            }
            
            const closeSiblingsBtn = e.target.closest('.siblings-modal-close');
            if (closeSiblingsBtn || e.target.id === 'siblingsModalOverlay') {
                this.closeSiblingsModal();
            }
            
            const backToOffspringBtn = e.target.closest('.back-to-offspring-btn');
            if (backToOffspringBtn) {
                e.preventDefault();
                e.stopPropagation();
                
                const overlay = document.getElementById('dogDetailsModalOverlay');
                if (overlay) {
                    overlay.style.display = 'none';
                    setTimeout(() => {
                        if (overlay.parentNode) {
                            overlay.parentNode.removeChild(overlay);
                        }
                        if (this.currentOffspringModalDogId) {
                            this.showOffspringModal(this.currentOffspringModalDogId, this.currentOffspringModalDogName || '');
                        }
                    }, 300);
                }
            }
            
            const backToSiblingsBtn = e.target.closest('.back-to-siblings-btn');
            if (backToSiblingsBtn) {
                e.preventDefault();
                e.stopPropagation();
                
                const overlay = document.getElementById('dogDetailsModalOverlay');
                if (overlay) {
                    overlay.style.display = 'none';
                    setTimeout(() => {
                        if (overlay.parentNode) {
                            overlay.parentNode.removeChild(overlay);
                        }
                        if (this.currentSiblingsModalDogId) {
                            this.showSiblingsModal(this.currentSiblingsModalDogId, this.currentSiblingsModalDogName || '');
                        }
                    }, 300);
                }
            }
            
            const closeHealthAnalysisBtn = e.target.closest('.health-analysis-modal-close');
            if (closeHealthAnalysisBtn || e.target.id === 'healthAnalysisModalOverlay') {
                this.closeHealthAnalysisModal();
            }
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape') return;
            if (document.getElementById('healthAnalysisModalOverlay')) {
                this.closeHealthAnalysisModal();
            } else if (document.getElementById('dogDetailsModalOverlay')) {
                const overlay = document.getElementById('dogDetailsModalOverlay');
                overlay.style.display = 'none';
                setTimeout(() => {
                    if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
                }, 300);
            } else if (document.getElementById('offspringModalOverlay')) {
                this.closeOffspringModal();
            } else if (document.getElementById('siblingsModalOverlay')) {
                this.closeSiblingsModal();
            }
        });
    }
    
    /**
     * VERBETERDE ZOEKFUNCTIE MET ACCENT-INSENSITIVE ZOEKEN
     * Gebruikt de honden_normalized view voor accent-gevoeligheidsoplossing
     */
    async searchDogs(searchTerm, searchType) {
        try {
            console.log(`🔍 SearchManager zoeken naar: "${searchTerm}" (type: ${searchType})`);
            
            const supabase = window.supabase;
            if (!supabase) {
                console.error('❌ Geen Supabase client');
                return;
            }
            
            // Minimale zoeklengte check
            if (searchTerm.length < this.minSearchLength) {
                this.filteredDogs = [];
                this.filteredKennels = [];
                this.displaySearchResults();
                return;
            }
            
            // Normaliseer de zoekterm naar lowercase (geen unaccent nodig want view heeft al unaccent)
            const normalizedSearchTerm = searchTerm.toLowerCase();
            
            if (searchType === 'kennel') {
                // KENNEL-GEORIËNTEERDE ZOEKOPDRACHT met accent-insensitive via de view
                const { data, error } = await supabase
                    .from('honden_normalized')
                    .select('id, naam, kennelnaam, stamboomnr, ras, geslacht, geboortedatum, kennelnaam_norm')
                    .ilike('kennelnaam_norm', `%${normalizedSearchTerm}%`)
                    .order('geboortedatum', { ascending: false });
                
                if (error) {
                    console.error('❌ Database error:', error);
                    return;
                }
                
                if (!data || data.length === 0) {
                    this.filteredKennels = [];
                    this.displaySearchResults(searchTerm);
                    return;
                }
                
                // Groepeer honden op kennelnaam
                const kennelMap = new Map();
                
                data.forEach(dog => {
                    const kennelName = dog.kennelnaam ? dog.kennelnaam.trim() : '';
                    if (kennelName && kennelName !== '') {
                        if (!kennelMap.has(kennelName)) {
                            kennelMap.set(kennelName, []);
                        }
                        kennelMap.get(kennelName).push(dog);
                    }
                });
                
                // Maak een array van unieke kennels met een representatieve hond
                const uniqueKennels = [];
                kennelMap.forEach((dogs, kennelName) => {
                    const sortedDogs = dogs.sort((a, b) => {
                        const dateA = a.geboortedatum ? new Date(a.geboortedatum) : new Date(0);
                        const dateB = b.geboortedatum ? new Date(b.geboortedatum) : new Date(0);
                        return dateB - dateA;
                    });
                    
                    uniqueKennels.push({
                        kennelName: kennelName,
                        dogCount: dogs.length,
                        representativeDog: sortedDogs[0]
                    });
                });
                
                uniqueKennels.sort((a, b) => a.kennelName.localeCompare(b.kennelName));
                
                this.filteredKennels = uniqueKennels;
                this.filteredDogs = [];
                this.displayKennelSearchResults(searchTerm);
                
            } else {
                // ZOEKEN OP NAAM (inclusief naam + kennelnaam combinatie) met accent-insensitive via de view
                const words = searchTerm.trim().split(/\s+/).filter(word => word.length > 0);
                
                let query = supabase
                    .from('honden_normalized')
                    .select('*');
                
                if (words.length === 1) {
                    // Enkel woord zoeken in naam_norm of kennelnaam_norm of stamboomnr
                    query = query.or(`naam_norm.ilike.%${normalizedSearchTerm}%,kennelnaam_norm.ilike.%${normalizedSearchTerm}%,stamboomnr.ilike.%${searchTerm}%`);
                } else {
                    // Meerdere woorden: ondersteun "naam kennelnaam" combinaties
                    const conditions = [];
                    
                    // Volledige string zoeken in genormaliseerde velden
                    conditions.push(`naam_norm.ilike.%${normalizedSearchTerm}%`);
                    conditions.push(`kennelnaam_norm.ilike.%${normalizedSearchTerm}%`);
                    
                    // Specifieke combinatie: eerste woord in naam, rest in kennelnaam
                    const firstWord = words[0].toLowerCase();
                    const restWords = words.slice(1).join(' ').toLowerCase();
                    conditions.push(`and(naam_norm.ilike.%${firstWord}%,kennelnaam_norm.ilike.%${restWords}%)`);
                    conditions.push(`and(kennelnaam_norm.ilike.%${firstWord}%,naam_norm.ilike.%${restWords}%)`);
                    
                    // Alle woorden moeten voorkomen in naam (genormaliseerd)
                    const naamConditions = words.map(w => `naam_norm.ilike.%${w.toLowerCase()}%`).join(',');
                    conditions.push(`and(${naamConditions})`);
                    
                    // Alle woorden moeten voorkomen in kennelnaam (genormaliseerd)
                    const kennelConditions = words.map(w => `kennelnaam_norm.ilike.%${w.toLowerCase()}%`).join(',');
                    conditions.push(`and(${kennelConditions})`);
                    
                    query = query.or(conditions.join(','));
                }
                
                const { data, error } = await query
                    .order('naam')
                    .limit(100);
                
                if (error) {
                    console.error('❌ Database error:', error);
                    return;
                }
                
                this.filteredDogs = data || [];
                this.filteredKennels = [];
                this.displaySearchResults(searchTerm);
            }
            
        } catch (error) {
            console.error('❌ Fout bij zoeken:', error);
        }
    }
    
    displayKennelSearchResults(searchTerm = '') {
        const container = document.getElementById('searchResultsContainer');
        if (!container) return;
        
        const t = this.t.bind(this);
        
        if (!this.filteredKennels || this.filteredKennels.length === 0) {
            container.innerHTML = `
                <div class="p-3">
                    <div class="text-center py-5">
                        <i class="bi bi-house-x display-1 text-muted opacity-50"></i>
                        <p class="mt-3 text-muted">${t('noDogsFound')}</p>
                    </div>
                </div>
            `;
            return;
        }
        
        let html = `
            <div class="p-3">
                <div class="search-stats">
                    <i class="bi bi-info-circle me-1"></i>
                    ${this.filteredKennels.length} kennels gevonden ${searchTerm ? `voor "${searchTerm}"` : ''}
                </div>
        `;
        
        this.filteredKennels.forEach(kennel => {
            const dog = kennel.representativeDog;
            const genderText = dog.geslacht === 'reuen' ? t('male') : 
                             dog.geslacht === 'teven' ? t('female') : t('unknown');
            
            html += `
                <div class="kennel-result-item" data-kennel-name="${kennel.kennelName}">
                    <div class="kennel-name-line">
                        <i class="bi bi-house me-2"></i>
                        <span class="kennel-name">${kennel.kennelName}</span>
                        <span class="kennel-count-badge">${kennel.dogCount} honden</span>
                    </div>
                    
                    <div class="dog-details-line mt-2">
                        <span class="text-muted me-2"><i class="bi bi-arrow-right"></i> Voorbeeld:</span>
                        <span class="fw-bold">${dog.naam || t('unknown')}</span>
                        ${dog.stamboomnr ? `<span class="stamboom">${dog.stamboomnr}</span>` : ''}
                        ${dog.ras ? `<span class="ras">${dog.ras}</span>` : ''}
                        <span class="geslacht">${genderText}</span>
                    </div>
                    
                    <div class="mt-2 text-primary small">
                        <i class="bi bi-info-circle me-1"></i>
                        Klik om alle honden van deze kennel te bekijken
                    </div>
                </div>
            `;
        });
        
        html += `</div>`;
        container.innerHTML = html;
        
        document.querySelectorAll('.kennel-result-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const kennelName = item.getAttribute('data-kennel-name');
                if (kennelName) {
                    this.showKennelDogsModal(kennelName);
                    
                    if (window.innerWidth <= 768) {
                        this.collapseSearchResultsOnMobile();
                    }
                }
            });
        });
    }
    
    async showKennelDogsModal(kennelName) {
        const existingOverlay = document.getElementById('kennelDogsModalOverlay');
        if (existingOverlay) {
            existingOverlay.remove();
        }
        
        const overlayHTML = `
            <div class="modal-overlay kennel-dogs-modal-overlay" id="kennelDogsModalOverlay" style="display: flex;">
                <div class="modal-container kennel-dogs-modal-container">
                    <div class="modal-header offspring-modal-header">
                        <h5 class="modal-title offspring-modal-title">
                            <i class="bi bi-house me-2"></i> ${this.t('kennelDogs', '').replace('{kennel}', kennelName)}
                        </h5>
                        <button type="button" class="btn-close btn-close-white kennel-dogs-modal-close" aria-label="${this.t('close')}"></button>
                    </div>
                    <div class="modal-body offspring-modal-body" id="kennelDogsModalContent">
                        <div class="text-center py-4">
                            <div class="spinner-border text-primary" role="status">
                                <span class="visually-hidden">${this.t('loading')}</span>
                            </div>
                            <p class="mt-3">${this.t('loading')}</p>
                        </div>
                    </div>
                    <div class="modal-footer offspring-modal-footer">
                        <button type="button" class="btn btn-secondary kennel-dogs-modal-close">
                            <i class="bi bi-x-lg me-1"></i> ${this.t('close')}
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', overlayHTML);
        
        await this.loadAndDisplayKennelDogs(kennelName);
        
        const closeOnEscape = (e) => {
            if (e.key === 'Escape') {
                const overlay = document.getElementById('kennelDogsModalOverlay');
                if (overlay) {
                    overlay.style.display = 'none';
                    setTimeout(() => {
                        if (overlay.parentNode) {
                            overlay.parentNode.removeChild(overlay);
                        }
                    }, 300);
                    document.removeEventListener('keydown', closeOnEscape);
                }
            }
        };
        document.addEventListener('keydown', closeOnEscape);
        
        const overlay = document.getElementById('kennelDogsModalOverlay');
        overlay.addEventListener('animationend', function handler() {
            if (overlay.style.display === 'none') {
                document.removeEventListener('keydown', closeOnEscape);
                overlay.removeEventListener('animationend', handler);
            }
        });
    }
    
    async loadAndDisplayKennelDogs(kennelName) {
        const contentDiv = document.getElementById('kennelDogsModalContent');
        if (!contentDiv) return;
        
        try {
            const supabase = window.supabase;
            if (!supabase) return;
            
            // Zorg dat currentUserId bekend is voordat we priveinfo ophalen
            if (!this.currentUserId) {
                this.currentUserId = await this.getCurrentUserId();
            }
            
            const { data, error } = await supabase
                .from('honden')
                .select('*')
                .ilike('kennelnaam', kennelName);
            
            if (error) {
                console.error('Fout bij laden kennel honden:', error);
                return;
            }
            
            if (!data || data.length === 0) {
                contentDiv.innerHTML = `
                    <div class="text-center py-5">
                        <i class="bi bi-house display-1 text-muted opacity-50"></i>
                        <p class="mt-3 text-muted">${this.t('noDogsInKennel')}</p>
                    </div>
                `;
                return;
            }
            
            const kennelDogs = data;
            const count = kennelDogs.length;
            
            const sortedDogs = [...kennelDogs].sort((a, b) => {
                const dateA = a.geboortedatum ? new Date(a.geboortedatum) : new Date(0);
                const dateB = b.geboortedatum ? new Date(b.geboortedatum) : new Date(0);
                return dateB - dateA;
            });
            
            // Haal voor elke hond de priveinfo op (alleen voor de check of er info is)
            const dogsWithInfo = [];
            for (const dog of sortedDogs) {
                // Check of er extra informatie (opmerkingen) is ingevuld
                const hasRemarks = dog.opmerkingen && dog.opmerkingen.trim() !== '';
                
                // Check of er priveinformatie is voor deze hond (alleen als we een userId hebben)
                let hasPrivateInfo = false;
                if (this.currentUserId && dog.stamboomnr) {
                    const privateNotes = await this.getPrivateInfoForDog(dog.stamboomnr);
                    hasPrivateInfo = privateNotes !== null && privateNotes.trim() !== '';
                    console.log(`Hond ${dog.naam}: hasRemarks=${hasRemarks}, hasPrivateInfo=${hasPrivateInfo}`);
                }
                
                const hasInfo = hasRemarks || hasPrivateInfo;
                dogsWithInfo.push({ ...dog, hasInfo });
            }
            
            let html = `
                <div class="kennel-stats mb-4">
                    <div class="alert alert-info">
                        <i class="bi bi-info-circle me-2"></i>
                        ${this.t('kennelDogCount')}: <strong>${count}</strong>
                    </div>
                </div>
                
                <div class="kennel-list-container">
                    <h6 class="mb-3">
                        <i class="bi bi-list-ul me-2"></i> ${this.t('kennelResults', '').replace('{kennel}', kennelName)}
                    </h6>
                    <div class="table-responsive">
                        <table class="table table-hover table-sm">
                            <thead class="table-light">
                                <tr>
                                    <th scope="col">#</th>
                                    <th scope="col">${this.t('dogName')}</th>
                                    <th scope="col">${this.t('pedigreeNumber')}</th>
                                    <th scope="col">${this.t('breed')}</th>
                                    <th scope="col">${this.t('gender')}</th>
                                    <th scope="col">${this.t('birthYear')}</th>
                                    <th scope="col"></th>
                                </tr>
                            </thead>
                            <tbody>
            `;
            
            dogsWithInfo.forEach((dog, index) => {
                const birthYear = dog.geboortedatum ? 
                    new Date(dog.geboortedatum).getFullYear() : '?';
                
                const genderText = dog.geslacht === 'reuen' ? this.t('male') : 
                                  dog.geslacht === 'teven' ? this.t('female') : this.t('unknown');
                
                // Rood driehoekje met uitroepteken als er informatie is
                const infoIcon = dog.hasInfo ? 
                    `<i class="bi bi-exclamation-triangle-fill text-danger" title="${this.t('hasExtraInfo')}" style="font-size: 0.9rem; margin-left: 6px;"></i>` : '';
                
                html += `
                    <tr class="kennel-dog-row" data-dog-id="${dog.id}" data-dog-name="${dog.naam || ''}">
                        <td class="text-muted">${index + 1}</td>
                        <td>
                            <strong class="text-primary">${dog.naam || this.t('unknown')}</strong>
                            ${infoIcon}
                        </td>
                        <td><code>${dog.stamboomnr || ''}</code></td>
                        <td>${dog.ras || ''}</td>
                        <td>${genderText}</td>
                        <td>${birthYear}</td>
                        <td><i class="bi bi-chevron-right text-muted"></i></td>
                    </tr>
                `;
            });
            
            html += `
                            </tbody>
                        </table>
                    </div>
                </div>
                
                <div class="mt-4 text-center">
                    <small class="text-muted">
                        <i class="bi bi-info-circle me-1"></i>
                        ${this.t('viewDogDetails')}
                        <span class="ms-2"><i class="bi bi-exclamation-triangle-fill text-danger"></i> = ${this.t('hasExtraInfo')}</span>
                    </small>
                </div>
            `;
            
            contentDiv.innerHTML = html;
            
            contentDiv.querySelectorAll('.kennel-dog-row').forEach(row => {
                row.addEventListener('click', (e) => {
                    const dogId = parseInt(row.getAttribute('data-dog-id'));
                    const dogName = row.getAttribute('data-dog-name');
                    
                    const overlay = document.getElementById('kennelDogsModalOverlay');
                    if (overlay) {
                        overlay.style.display = 'none';
                    }
                    
                    this.showDogDetailsModal(dogId, dogName, 'kennel');
                });
            });
            
        } catch (error) {
            console.error('Fout bij laden kennel honden:', error);
            contentDiv.innerHTML = `
                <div class="alert alert-danger">
                    <i class="bi bi-exclamation-triangle me-2"></i>
                    Fout bij laden kennel honden: ${error.message}
                </div>
            `;
        }
    }
    
    async getDogDetails(dogId) {
        if (this.dogDetailsCache.has(dogId)) {
            console.log(`SearchManager: Gebruik gecachete details voor hond ${dogId}`);
            return this.dogDetailsCache.get(dogId);
        }
        
        try {
            const { data, error } = await window.supabase
                .from('honden')
                .select('*')
                .eq('id', dogId)
                .single();
            
            if (error) {
                console.error('Fout bij ophalen hond details:', error);
                return null;
            }
            
            if (data) {
                this.dogDetailsCache.set(dogId, data);
            }
            
            return data;
            
        } catch (error) {
            console.error('Fout bij ophalen hond details:', error);
            return null;
        }
    }
    
    async getDogPhotos(dogId) {
        if (!dogId || dogId === 0) return [];
        
        const dog = await this.getDogDetails(dogId);
        if (!dog || !dog.stamboomnr) return [];
        
        const cacheKey = `${dogId}_${dog.stamboomnr}`;
        if (this.dogPhotosCache.has(cacheKey)) {
            return this.dogPhotosCache.get(cacheKey);
        }
        
        try {
            const { data: fotos, error } = await window.supabase
                .from('fotos')
                .select('*')
                .eq('stamboomnr', dog.stamboomnr)
                .order('uploaded_at', { ascending: false });
            
            if (error) {
                console.error('Supabase error bij ophalen foto\'s:', error);
                return [];
            }
            
            console.log(`SearchManager: ${fotos?.length || 0} foto's gevonden voor hond ${dogId} (${dog.stamboomnr})`);
            
            this.dogPhotosCache.set(cacheKey, fotos || []);
            return fotos || [];
            
        } catch (error) {
            console.error('Fout bij ophalen foto\'s voor hond:', dogId, error);
            return [];
        }
    }
    
    async checkDogHasPhotos(dogId) {
        const photos = await this.getDogPhotos(dogId);
        return photos.length > 0;
    }
    
    async showDogDetailsModal(dogId, dogName = '', source = '') {
        const dog = await this.getDogDetails(dogId);
        if (!dog) {
            this.showError(`Hond niet gevonden (ID: ${dogId})`);
            return;
        }
        
        const existingOverlay = document.getElementById('dogDetailsModalOverlay');
        if (existingOverlay) {
            existingOverlay.remove();
        }
        
        if (!this.currentUserId) {
            this.currentUserId = await this.getCurrentUserId();
        }
        
        let backButtonText = this.t('backToSearch');
        let backButtonClass = 'back-to-search-btn';
        if (source === 'offspring') {
            backButtonText = this.translateWithFallback('backToOffspring', 'Terug naar nakomelingen', 'Back to offspring', 'Zurück zu Nachkommen');
            backButtonClass = 'back-to-offspring-btn';
        } else if (source === 'siblings') {
            backButtonText = this.translateWithFallback('backToSiblings', 'Terug naar broers/zussen', 'Back to siblings', 'Zurück zu Geschwistern');
            backButtonClass = 'back-to-siblings-btn';
        } else if (source === 'kennel') {
            backButtonText = this.t('backToSearch');
            backButtonClass = 'back-to-search-btn';
        }
        
        const overlayHTML = `
            <div class="modal-overlay offspring-modal-overlay" id="dogDetailsModalOverlay" style="display: flex;">
                <div class="modal-container offspring-modal-container" style="max-width: 800px;">
                    <div class="modal-header offspring-modal-header">
                        <h5 class="modal-title offspring-modal-title">
                            <i class="bi bi-info-circle me-2"></i> ${this.t('dogDetailsModalTitle', '').replace('{name}', dogName)}
                        </h5>
                        <button type="button" class="btn-close btn-close-white dog-details-modal-close" aria-label="${this.t('closeDogDetails')}"></button>
                    </div>
                    <div class="modal-body offspring-modal-body" id="dogDetailsModalContent">
                        <div class="text-center py-4">
                            <div class="spinner-border text-primary" role="status">
                                <span class="visually-hidden">${this.t('loading')}</span>
                            </div>
                            <p class="mt-3">${this.t('loading')}</p>
                        </div>
                    </div>
                    <div class="modal-footer offspring-modal-footer">
                        <div class="d-flex justify-content-between">
                            <button type="button" class="btn btn-outline-secondary ${backButtonClass}">
                                <i class="bi bi-arrow-left me-1"></i> ${backButtonText}
                            </button>
                            <button type="button" class="btn btn-secondary dog-details-modal-close">
                                <i class="bi bi-x-lg me-1"></i> ${this.t('closeDogDetails')}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', overlayHTML);
        
        await this.loadAndDisplayDogDetails(dog, source);
        
        const closeOnEscape = (e) => {
            if (e.key === 'Escape') {
                const overlay = document.getElementById('dogDetailsModalOverlay');
                if (overlay) {
                    overlay.style.display = 'none';
                    setTimeout(() => {
                        if (overlay.parentNode) {
                            overlay.parentNode.removeChild(overlay);
                        }
                    }, 300);
                    document.removeEventListener('keydown', closeOnEscape);
                }
            }
        };
        document.addEventListener('keydown', closeOnEscape);
        
        const overlay = document.getElementById('dogDetailsModalOverlay');
        overlay.addEventListener('animationend', function handler() {
            if (overlay.style.display === 'none') {
                document.removeEventListener('keydown', closeOnEscape);
                overlay.removeEventListener('animationend', handler);
            }
        });
    }
    
    async loadAndDisplayDogDetails(dog, source = '') {
        const contentDiv = document.getElementById('dogDetailsModalContent');
        if (!contentDiv) return;
        
        const privateNotes = await this.getPrivateInfoForDog(dog.stamboomnr);
        const hasPrivateInfo = privateNotes !== null && privateNotes.trim() !== '';
        
        console.log('SearchManager: Priveinfo voor hond:', {
            naam: dog.naam,
            stamboomnr: dog.stamboomnr,
            hasPrivateInfo: hasPrivateInfo,
            privateNotes: privateNotes ? privateNotes.substring(0, 100) + '...' : 'leeg',
            currentUserId: this.currentUserId
        });
        
        const t = this.t.bind(this);
        
        let fatherInfo = { id: null, naam: t('parentsUnknown'), stamboomnr: '', ras: '', kennelnaam: '' };
        let motherInfo = { id: null, naam: t('parentsUnknown'), stamboomnr: '', ras: '', kennelnaam: '' };
        
        if (dog.vader_id) {
            const father = await this.getDogDetails(dog.vader_id);
            if (father) {
                fatherInfo = { 
                    id: father.id,
                    naam: father.naam || t('unknown'),
                    stamboomnr: father.stamboomnr || '',
                    ras: father.ras || '',
                    kennelnaam: father.kennelnaam || ''
                };
            }
        }
        
        if (dog.moeder_id) {
            const mother = await this.getDogDetails(dog.moeder_id);
            if (mother) {
                motherInfo = { 
                    id: mother.id,
                    naam: mother.naam || t('unknown'),
                    stamboomnr: mother.stamboomnr || '',
                    ras: mother.ras || '',
                    kennelnaam: mother.kennelnaam || ''
                };
            }
        }
        
        const formatDate = (dateString) => {
            if (!dateString) return '';
            const date = new Date(dateString);
            return date.toLocaleDateString(this.currentLang === 'nl' ? 'nl-NL' : 
                                          this.currentLang === 'de' ? 'de-DE' : 'en-US');
        };
        
        const getHealthBadge = (value, type) => {
            if (!value || String(value).trim() === '') {
                return `<span class="badge bg-secondary">${t('unknown')}</span>`;
            }
            
            let badgeClass = '';
            let badgeText = value;
            
            switch(type) {
                case 'hip':
                    badgeClass = 'badge-hd';
                    badgeText = t('hipGrades', value) || value;
                    break;
                case 'elbow':
                    badgeClass = 'badge-ed';
                    badgeText = t('elbowGrades', value) || value;
                    break;
                case 'patella':
                    badgeClass = 'badge-pl';
                    badgeText = t('patellaGrades', value) || value;
                    break;
                case 'eyes':
                    badgeClass = 'badge-eyes';
                    badgeText = t('eyeStatus', value) || value;
                    break;
                case 'dandy':
                    badgeClass = 'badge-dandy';
                    badgeText = t('dandyStatus', value) || value;
                    break;
                case 'luw':
                    badgeClass = 'badge-luw';
                    badgeText = t('luwGrades', value) || value;
                    break;
                case 'thyroid':
                    badgeClass = 'badge-thyroid';
                    badgeText = t('thyroidStatus', value) || value;
                    break;
                case 'hc':
                case 'pe': {
                    const normalized = String(value).trim().toLowerCase();
                    if (normalized === '' || normalized === 'onbekend' || normalized === 'unknown' || normalized === 'unbekannt') {
                        return `<span class="badge bg-secondary">${t('unknown')}</span>`;
                    }
                    const canonicalMap = {
                        'vrij': 'Vrij',
                        'free': 'Vrij',
                        'clear': 'Vrij',
                        'frei': 'Vrij',
                        'drager': 'Drager',
                        'carrier': 'Drager',
                        'träger': 'Drager',
                        'traeger': 'Drager',
                        'lijder': 'Lijder',
                        'affected': 'Lijder',
                        'betroffen': 'Lijder'
                    };
                    const lookupKey = canonicalMap[normalized] || String(value).trim();
                    const statusKey = type === 'hc' ? 'hcStatus' : 'peStatus';
                    badgeClass = type === 'hc' ? 'badge-hc' : 'badge-pe';
                    badgeText = t(statusKey, lookupKey) || value;
                    break;
                }
                default:
                    badgeClass = 'badge bg-secondary';
            }
            
            return `<span class="badge ${badgeClass}">${badgeText}</span>`;
        };
        
        const displayValue = (value) => {
            return value && value !== '' ? value : t('unknown');
        };
        
        const genderText = dog.geslacht === 'reuen' ? t('male') : 
                          dog.geslacht === 'teven' ? t('female') : t('unknown');
        
        const hasPhotos = await this.checkDogHasPhotos(dog.id);
        const offspringCount = await this.getOffspringCount(dog.id);
        const siblingsCount = await this.getSiblingsCount(dog.id);
        const viewOffspringLabel = this.translateWithFallback('viewOffspring', 'Nakomelingen', 'Offspring', 'Nachkommen');
        const viewSiblingsLabel = this.translateWithFallback('viewSiblings', 'Broers & zussen', 'Siblings', 'Geschwister');
        
        let html = `
            <div class="dog-details-content">
                <div class="details-card mb-4">
                    <div class="details-header">
                        <div class="d-flex justify-content-between align-items-start">
                            <div>
                                <div class="dog-name-header">${displayValue(dog.naam)}</div>
                                ${dog.kennelnaam ? `<div class="text-muted mb-2">${displayValue(dog.kennelnaam)}</div>` : ''}
                                
                                <div class="dog-detail-header-line mt-2">
                                    ${dog.stamboomnr ? `<span class="stamboom">${dog.stamboomnr}</span>` : ''}
                                    ${dog.ras ? `<span class="ras">${dog.ras}</span>` : ''}
                                    <span class="geslacht">${genderText}</span>
                                    ${dog.vachtkleur && dog.vachtkleur.trim() !== '' ? 
                                      `<span class="vachtkleur">${dog.vachtkleur}</span>` : 
                                      `<span class="text-muted fst-italic">geen vachtkleur</span>`}
                                    
                                    <div class="d-flex flex-wrap gap-2 mt-2">
                                        ${offspringCount > 0 ? `
                                        <a href="#" class="offspring-badge offspring-button" 
                                           data-dog-id="${dog.id}" 
                                           data-dog-name="${displayValue(dog.naam)}">
                                            <i class="bi bi-people-fill"></i>
                                            ${viewOffspringLabel} (${offspringCount})
                                        </a>
                                        ` : `
                                        <span class="offspring-badge" style="background: #6c757d; cursor: default;">
                                            <i class="bi bi-people"></i>
                                            ${viewOffspringLabel} (0)
                                        </span>
                                        `}
                                        
                                        ${siblingsCount > 0 ? `
                                        <a href="#" class="siblings-badge siblings-button" 
                                           data-dog-id="${dog.id}" 
                                           data-dog-name="${displayValue(dog.naam)}">
                                            <i class="bi bi-people"></i>
                                            ${viewSiblingsLabel} (${siblingsCount})
                                        </a>
                                        ` : `
                                        <span class="siblings-badge" style="background: #6c757d; cursor: default;">
                                            <i class="bi bi-people"></i>
                                            ${viewSiblingsLabel} (0)
                                        </span>
                                        `}
                                        
                                        <a href="#" class="health-analysis-badge health-analysis-button" 
                                           data-dog-id="${dog.id}" 
                                           data-dog-name="${this.escapeHtml(dog.naam || '')}">
                                            <i class="bi bi-heart-pulse-fill"></i>
                                            ${this.translateWithFallback('healthAnalysis', 'Gezondheidsanalyse', 'Health analysis', 'Gesundheitsanalyse')}
                                        </a>
                                    </div>
                                </div>
                            </div>
                            <div class="text-end">
                                ${dog.geboortedatum ? `
                                <div class="text-muted">
                                    <i class="bi bi-calendar me-1"></i>
                                    ${formatDate(dog.geboortedatum)}
                                </div>
                                ` : ''}
                                
                                ${dog.overlijdensdatum ? `
                                <div class="text-muted ${dog.geboortedatum ? 'mt-1' : ''}">
                                    <i class="bi bi-calendar-x me-1"></i>
                                    ${formatDate(dog.overlijdensdatum)}
                                </div>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                </div>
                
                ${hasPhotos ? `
                <div class="photos-section mb-4">
                    <div class="photos-title">
                        <div class="photos-title-text">
                            <i class="bi bi-camera"></i>
                            <span>${t('photos')}</span>
                        </div>
                        <div class="click-hint-text">${t('clickToEnlarge')}</div>
                    </div>
                    <div class="photos-grid-container" id="dogDetailsPhotosGrid${dog.id}">
                    </div>
                </div>
                ` : ''}
                
                <div class="info-group mb-4">
                    <div class="info-group-title d-flex justify-content-between align-items-center">
                        <div>
                            <i class="bi bi-people me-1"></i> ${t('parents')}
                        </div>
                        <button class="btn btn-sm btn-outline-primary btn-pedigree" data-dog-id="${dog.id}">
                            <i class="bi bi-diagram-3 me-1"></i> ${t('pedigreeButton')}
                        </button>
                    </div>
                    <div class="row">
                        <div class="col-md-6 mb-3">
                            <div class="father-card" ${fatherInfo.id ? `data-parent-id="${fatherInfo.id}" data-original-dog="${dog.id}"` : ''}>
                                <div class="fw-bold mb-1 text-primary">
                                    <i class="bi bi-gender-male me-1"></i> ${t('father')}
                                </div>
                                <div class="parent-name">${fatherInfo.naam} ${fatherInfo.kennelnaam}</div>
                                ${fatherInfo.stamboomnr ? `<div class="parent-info">${fatherInfo.stamboomnr}</div>` : ''}
                                ${fatherInfo.ras ? `<div class="parent-info">${fatherInfo.ras}</div>` : ''}
                            </div>
                        </div>
                        <div class="col-md-6 mb-3">
                            <div class="mother-card" ${motherInfo.id ? `data-parent-id="${motherInfo.id}" data-original-dog="${dog.id}"` : ''}>
                                <div class="fw-bold mb-1 text-danger">
                                    <i class="bi bi-gender-female me-1"></i> ${t('mother')}
                                </div>
                                <div class="parent-mother-name">${motherInfo.naam} ${motherInfo.kennelnaam}</div>
                                ${motherInfo.stamboomnr ? `<div class="parent-info">${motherInfo.stamboomnr}</div>` : ''}
                                ${motherInfo.ras ? `<div class="parent-info">${motherInfo.ras}</div>` : ''}
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="info-group mb-4">
                    <div class="info-group-title">
                        <i class="bi bi-heart-pulse me-1"></i> ${t('healthInfo')}
                    </div>
                    
                    <div class="row">
                        <div class="col-md-6 mb-3">
                            <div class="fw-bold mb-1">${t('hipDysplasia')}</div>
                            <div>${getHealthBadge(dog.heupdysplasie, 'hip')}</div>
                        </div>
                        
                        <div class="col-md-6 mb-3">
                            <div class="fw-bold mb-1">${t('elbowDysplasia')}</div>
                            <div>${getHealthBadge(dog.elleboogdysplasie, 'elbow')}</div>
                        </div>
                        
                        <div class="col-md-6 mb-3">
                            <div class="fw-bold mb-1">${t('patellaLuxation')}</div>
                            <div>${getHealthBadge(dog.patella, 'patella')}</div>
                        </div>
                        
                        <div class="col-md-6 mb-3">
                            <div class="fw-bold mb-1">${t('eyes')}</div>
                            <div>${getHealthBadge(dog.ogen, 'eyes')}</div>
                            ${dog.ogenverklaring ? `<div class="text-muted small mt-1">${dog.ogenverklaring}</div>` : ''}
                        </div>
                        
                        <div class="col-md-6 mb-3">
                            <div class="fw-bold mb-1">${t('dandyWalker')}</div>
                            <div>${getHealthBadge(dog.dandyWalker, 'dandy')}</div>
                        </div>
                        
                        <div class="col-md-6 mb-3">
                            <div class="fw-bold mb-1">${t('luw')}</div>
                            <div>${getHealthBadge(dog.LUW, 'luw')}</div>
                        </div>
                        
                        <div class="col-md-6 mb-3">
                            <div class="fw-bold mb-1">${t('thyroid')}</div>
                            <div>${getHealthBadge(dog.schildklier, 'thyroid')}</div>
                            ${dog.schildklierverklaring ? `<div class="text-muted small mt-1">${dog.schildklierverklaring}</div>` : ''}
                        </div>
                        
                        <div class="col-md-6 mb-3">
                            <div class="fw-bold mb-1">${t('hypercholestrolmia')}</div>
                            <div>${getHealthBadge(dog.HC, 'hc')}</div>
                        </div>
                        
                        <div class="col-md-6 mb-3">
                            <div class="fw-bold mb-1">${t('polioencephalopathyPE')}</div>
                            <div>${getHealthBadge(dog.PE, 'pe')}</div>
                        </div>
                    </div>
                </div>
                
                <div class="info-group">
                    <div class="info-group-title">
                        <i class="bi bi-info-circle me-1"></i> ${t('additionalInfo')}
                    </div>
                    
                    <div class="row mb-3">
                        <div class="col-md-6">
                            <div class="fw-bold mb-1">${t('country')}</div>
                            <div>${displayValue(dog.land)}</div>
                        </div>
                        
                        <div class="col-md-6">
                            <div class="fw-bold mb-1">${t('zipCode')}</div>
                            <div>${displayValue(dog.postcode)}</div>
                        </div>
                    </div>
                    
                    <div class="mt-3">
                        <div class="fw-bold mb-2">${t('remarks')}</div>
                        <div class="remarks-box">
                            ${dog.opmerkingen ? dog.opmerkingen : t('noAdditionalInfo')}
                        </div>
                    </div>
                </div>
                
                <div class="info-group mt-4">
                    <div class="info-group-title">
                        <i class="bi bi-lock me-1"></i> ${t('privateInfo')}
                    </div>
                    
                    ${hasPrivateInfo ? `
                    <div class="remarks-box" style="background-color: #fff3cd; border-color: #ffeaa7;">
                        ${privateNotes}
                    </div>
                    ` : `
                    <div class="text-muted">
                        <i>${t('privateInfoOwnerOnly')}</i>
                    </div>
                    `}
                </div>
            </div>
        `;
        
        contentDiv.innerHTML = html;
        
        if (hasPhotos) {
            this.loadAndDisplayPhotosForModal(dog);
        }
        
        contentDiv.querySelectorAll('.offspring-button').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                
                const newDogId = parseInt(btn.getAttribute('data-dog-id'));
                const newDogName = btn.getAttribute('data-dog-name') || '';
                
                const overlay = document.getElementById('dogDetailsModalOverlay');
                if (overlay) {
                    overlay.style.display = 'none';
                    setTimeout(() => {
                        if (overlay.parentNode) {
                            overlay.parentNode.removeChild(overlay);
                        }
                    }, 300);
                }
                
                this.showOffspringModal(newDogId, newDogName);
            });
        });
        
        contentDiv.querySelectorAll('.siblings-button').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                
                const newDogId = parseInt(btn.getAttribute('data-dog-id'));
                const newDogName = btn.getAttribute('data-dog-name') || '';
                
                const overlay = document.getElementById('dogDetailsModalOverlay');
                if (overlay) {
                    overlay.style.display = 'none';
                    setTimeout(() => {
                        if (overlay.parentNode) {
                            overlay.parentNode.removeChild(overlay);
                        }
                    }, 300);
                }
                
                this.showSiblingsModal(newDogId, newDogName);
            });
        });
        
        contentDiv.querySelectorAll('.health-analysis-button').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                
                const newDogId = parseInt(btn.getAttribute('data-dog-id'), 10);
                const newDogName = btn.getAttribute('data-dog-name') || '';
                this.showHealthAnalysisModal(newDogId, newDogName);
            });
        });
        
        contentDiv.querySelectorAll('.btn-pedigree').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const dogId = parseInt(btn.getAttribute('data-dog-id'));
                await this.openPedigree(dogId);
            });
        });
        
        if (fatherInfo.id) {
            const fatherCard = contentDiv.querySelector('.father-card');
            if (fatherCard) {
                fatherCard.addEventListener('click', (e) => {
                    const parentId = parseInt(fatherCard.getAttribute('data-parent-id'));
                    
                    const overlay = document.getElementById('dogDetailsModalOverlay');
                    if (overlay) {
                        overlay.style.display = 'none';
                        setTimeout(() => {
                            if (overlay.parentNode) {
                                overlay.parentNode.removeChild(overlay);
                            }
                        }, 300);
                    }
                    
                    this.showDogDetailsModal(parentId, fatherInfo.naam, source);
                });
            }
        }
        
        if (motherInfo.id) {
            const motherCard = contentDiv.querySelector('.mother-card');
            if (motherCard) {
                motherCard.addEventListener('click', (e) => {
                    const parentId = parseInt(motherCard.getAttribute('data-parent-id'));
                    
                    const overlay = document.getElementById('dogDetailsModalOverlay');
                    if (overlay) {
                        overlay.style.display = 'none';
                        setTimeout(() => {
                            if (overlay.parentNode) {
                                overlay.parentNode.removeChild(overlay);
                            }
                        }, 300);
                    }
                    
                    this.showDogDetailsModal(parentId, motherInfo.naam, source);
                });
            }
        }
    }
    
    async loadAndDisplayPhotosForModal(dog) {
        try {
            const photos = await this.getDogPhotos(dog.id);
            const container = document.getElementById('dogDetailsModalContent');
            const photosGrid = container.querySelector(`#dogDetailsPhotosGrid${dog.id}`);
            
            if (!photosGrid || photos.length === 0) {
                if (photosGrid) {
                    photosGrid.innerHTML = `
                        <div class="text-muted small">${this.t('noPhotos')}</div>
                    `;
                }
                return;
            }
            
            let photosHTML = '';
            photos.forEach((photo, index) => {
                let thumbnailUrl = photo.thumbnail || photo.data;
                let fullSizeUrl = photo.data;
                
                if (thumbnailUrl && fullSizeUrl) {
                    photosHTML += `
                        <div class="photo-thumbnail" 
                             data-photo-id="${photo.id || index}" 
                             data-dog-id="${dog.id}" 
                             data-photo-index="${index}"
                             data-photo-src="${fullSizeUrl}"
                             data-thumbnail-src="${thumbnailUrl}"
                             data-dog-name="${dog.naam || ''}">
                            <img src="${thumbnailUrl}"
                                 alt="${dog.naam || ''} - ${photo.filename || ''}" 
                                 class="thumbnail-img"
                                 loading="lazy">
                            <div class="photo-hover">
                                <i class="bi bi-zoom-in"></i>
                            </div>
                        </div>
                    `;
                }
            });
            
            photosGrid.innerHTML = photosHTML;
            
        } catch (error) {
            console.error('Fout bij laden foto\'s voor modal:', error);
            const container = document.getElementById('dogDetailsModalContent');
            const photosGrid = container.querySelector(`#dogDetailsPhotosGrid${dog.id}`);
            if (photosGrid) {
                photosGrid.innerHTML = `
                    <div class="text-danger small">
                        <i class="bi bi-exclamation-triangle"></i> Fout bij laden foto's
                    </div>
                `;
            }
        }
    }
    
    getModalHTML() {
        const t = this.t.bind(this);
        
        return `
            <div class="modal fade" id="searchModal" tabindex="-1" aria-labelledby="searchModalLabel" aria-hidden="true">
                <div class="modal-dialog modal-xl modal-fullscreen-lg-down">
                    <div class="modal-content h-100">
                        <div class="modal-header bg-info text-white">
                            <h5 class="modal-title" id="searchModalLabel">
                                <i class="bi bi-search me-2"></i> ${t('searchDog')}
                            </h5>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="${t('close')}" id="searchModalCloseBtn"></button>
                        </div>
                        <div class="modal-body p-0 flex-grow-1">
                            <div class="container-fluid h-100">
                                <div class="row h-100">
                                    <div class="col-md-5 border-end p-0" id="searchColumn">
                                        <div class="h-100 d-flex flex-column">
                                            <div class="sticky-top bg-white z-1 border-bottom" style="top: 0;">
                                                <div class="p-3 pb-2">
                                                    <div class="d-flex mb-3">
                                                        <button type="button" class="btn btn-search-type btn-outline-info active me-2" data-search-type="name">
                                                            ${t('searchName')}
                                                        </button>
                                                        <button type="button" class="btn btn-search-type btn-outline-info" data-search-type="kennel">
                                                            ${t('searchKennel')}
                                                        </button>
                                                    </div>
                                                    
                                                    <div class="mb-3" id="nameSearchField">
                                                        <label for="searchNameInput" class="form-label fw-bold small">${t('searchName')}</label>
                                                        <div class="input-group">
                                                            <span class="input-group-text bg-white border-end-0">
                                                                <i class="bi bi-person text-muted"></i>
                                                            </span>
                                                            <input type="text" class="form-control search-input border-start-0 ps-0" 
                                                                   id="searchNameInput" 
                                                                   placeholder="${t('searchPlaceholder')}" 
                                                                   autocomplete="off">
                                                        </div>
                                                        <div class="form-text mt-1 small" id="searchNameStatus">${t('typeToSearch')}</div>
                                                    </div>
                                                    
                                                    <div class="mb-3 d-none" id="kennelSearchField">
                                                        <label for="searchKennelInput" class="form-label fw-bold small">${t('searchKennel')}</label>
                                                        <div class="input-group">
                                                            <span class="input-group-text bg-white border-end-0">
                                                                <i class="bi bi-house text-muted"></i>
                                                            </span>
                                                            <input type="text" class="form-control search-input border-start-0 ps-0" 
                                                                   id="searchKennelInput" 
                                                                   placeholder="${t('kennelPlaceholder')}" 
                                                                   autocomplete="off">
                                                        </div>
                                                        <div class="form-text mt-1 small" id="searchKennelStatus">${t('typeToSearchKennel')}</div>
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <div class="flex-grow-1 overflow-auto" id="searchResultsContainer">
                                                <div class="p-3">
                                                    <div class="text-center py-5">
                                                        <i class="bi bi-search display-1 text-muted opacity-50"></i>
                                                        <p class="mt-3 text-muted">${t('typeToSearch')}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div class="col-md-7 p-0" id="detailsColumn">
                                        <div class="h-100 d-flex flex-column">
                                            <div class="d-none d-md-block sticky-top bg-white z-1 border-bottom" style="top: 0;">
                                                <div class="p-3">
                                                    <h6 class="mb-0 text-muted">
                                                        <i class="bi bi-info-circle me-2"></i> ${t('dogDetails')}
                                                    </h6>
                                                </div>
                                            </div>
                                            
                                            <div class="flex-grow-1 overflow-auto" id="detailsContainer">
                                                <div class="p-3">
                                                    <div class="text-center py-5">
                                                        <i class="bi bi-eye display-1 text-muted opacity-50"></i>
                                                        <p class="mt-3 text-muted">${t('selectDogToView')}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" id="searchModalCloseBtnFooter">
                                <i class="bi bi-x-circle me-1"></i> ${t('close')}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            
            <style>
                /* Alle CSS styles blijven hetzelfde als in het originele SearchManager */
                .modal-xl.modal-fullscreen-lg-down {
                    max-width: 95vw;
                    height: 90vh;
                }
                
                @media (max-width: 992px) {
                    .modal-xl.modal-fullscreen-lg-down {
                        max-width: 100vw;
                        height: 100vh;
                        margin: 0;
                    }
                }
                
                .search-input {
                    font-size: 1.1rem;
                    padding: 10px 15px;
                    border: 2px solid #dee2e6;
                    border-radius: 8px;
                    transition: all 0.3s;
                }
                
                .search-input:focus {
                    border-color: #0d6efd;
                    box-shadow: 0 0 0 0.25rem rgba(13, 110, 253, 0.25);
                }
                
                .btn-search-type {
                    flex: 1;
                    border-radius: 8px;
                    padding: 8px 12px;
                    transition: all 0.3s;
                    font-size: 0.9rem;
                }
                
                .btn-search-type.active {
                    background-color: #0d6efd;
                    color: white;
                    border-color: #0d6efd;
                }
                
                #searchResultsContainer {
                    max-height: calc(100vh - 200px);
                    overflow-y: auto;
                    -webkit-overflow-scrolling: touch;
                }
                
                #detailsContainer {
                    max-height: calc(100vh - 150px);
                    overflow-y: auto;
                    -webkit-overflow-scrolling: touch;
                }
                
                .dog-result-item {
                    cursor: pointer;
                    transition: all 0.2s;
                    border: 1px solid #dee2e6;
                    border-radius: 8px;
                    margin-bottom: 8px;
                    padding: 12px 15px;
                    background: white;
                }
                
                .dog-result-item:hover {
                    background-color: #f8f9fa;
                    border-color: #0d6efd;
                    transform: translateX(3px);
                }
                
                .dog-result-item.selected {
                    background-color: #e8f4fd;
                    border-color: #0d6efd;
                    border-left: 4px solid #0d6efd;
                }
                
                .kennel-result-item {
                    cursor: pointer;
                    transition: all 0.2s;
                    border: 1px solid #dee2e6;
                    border-radius: 8px;
                    margin-bottom: 8px;
                    padding: 12px 15px;
                    background: white;
                }
                
                .kennel-result-item:hover {
                    background-color: #f8f9fa;
                    border-color: #0d6efd;
                    transform: translateX(3px);
                }
                
                .kennel-name-line {
                    font-size: 1.1rem;
                    font-weight: 700;
                    color: #0d6efd;
                    margin-bottom: 4px;
                }
                
                .kennel-count-badge {
                    display: inline-block;
                    background-color: #6c757d;
                    color: white;
                    padding: 2px 8px;
                    border-radius: 12px;
                    font-size: 0.75rem;
                    margin-left: 8px;
                }
                
                .dog-name-line {
                    font-size: 1.1rem;
                    font-weight: 700;
                    color: #0d6efd;
                    margin-bottom: 8px;
                }
                
                .dog-details-line {
                    color: #495057;
                    font-size: 0.95rem;
                    display: flex;
                    flex-wrap: wrap;
                    gap: 12px;
                    align-items: center;
                }
                
                .search-stats {
                    font-size: 0.85rem;
                    color: #6c757d;
                    margin-bottom: 12px;
                    padding-bottom: 8px;
                    border-bottom: 1px solid #dee2e6;
                }
                
                .details-card {
                    border-radius: 8px;
                    border: 1px solid #dee2e6;
                    background: white;
                    box-shadow: 0 1px 3px rgba(0,0,0,0.05);
                }
                
                .details-header {
                    background: white;
                    color: #212529;
                    padding: 20px;
                    border-radius: 8px 8px 0 0;
                    border-bottom: 1px solid #dee2e6;
                }
                
                .details-body {
                    padding: 20px;
                    background: white;
                }
                
                .info-group {
                    margin-bottom: 20px;
                }
                
                .info-group-title {
                    font-size: 0.9rem;
                    text-transform: uppercase;
                    color: #6c757d;
                    letter-spacing: 1px;
                    margin-bottom: 10px;
                    padding-bottom: 5px;
                    border-bottom: 1px solid #f0f0f0;
                }
                
                .badge-hd {
                    background-color: #20c997;
                    color: white;
                }
                
                .badge-ed {
                    background-color: #6f42c1;
                    color: white;
                }
                
                .badge-pl {
                    background-color: #fd7e14;
                    color: white;
                }
                
                .badge-eyes {
                    background-color: #17a2b8;
                    color: white;
                }
                
                .badge-dandy {
                    background-color: #e83e8c;
                    color: white;
                }
                
                .badge-luw {
                    background-color: #fd7e14;
                    color: white;
                }
                
                .badge-thyroid {
                    background-color: #28a745;
                    color: white;
                }
                
                .badge-hc {
                    background-color: #0d6efd;
                    color: white;
                }
                
                .badge-pe {
                    background-color: #6610f2;
                    color: white;
                }
                
                .father-card {
                    background: #e8f4fd;
                    border: 1px solid #cfe2ff;
                    padding: 15px;
                    border-radius: 6px;
                    margin-bottom: 15px;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                
                .father-card:hover {
                    background: #d1e7ff;
                    transform: translateY(-2px);
                    box-shadow: 0 2px 5px rgba(0,0,0,0.1);
                }
                
                .mother-card {
                    background: #fce8f1;
                    border: 1px solid #f8d7e3;
                    padding: 15px;
                    border-radius: 6px;
                    margin-bottom: 15px;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                
                .mother-card:hover {
                    background: #f9d9e9;
                    transform: translateY(-2px);
                    box-shadow: 0 2px 5px rgba(0,0,0,0.1);
                }
                
                .parent-name {
                    font-size: 1.1rem;
                    font-weight: 600;
                    color: #0d6efd;
                    margin-bottom: 5px;
                }
                
                .parent-mother-name {
                    font-size: 1.1rem;
                    font-weight: 600;
                    color: #dc3545;
                    margin-bottom: 5px;
                }
                
                .parent-info {
                    color: #6c757d;
                    font-size: 0.85rem;
                }
                
                .click-hint {
                    font-size: 0.75rem;
                    color: #6c757d;
                    margin-top: 8px;
                    display: flex;
                    align-items: center;
                    gap: 4px;
                }
                
                .back-button {
                    margin-bottom: 15px;
                }
                
                .remarks-box {
                    background: #f8f9fa;
                    border: 1px solid #dee2e6;
                    padding: 15px;
                    border-radius: 6px;
                    font-style: italic;
                    color: #495057;
                }
                
                .private-remarks-box {
                    background: #fff3cd;
                    border: 1px solid #ffeaa7;
                    padding: 15px;
                    border-radius: 6px;
                    font-style: italic;
                    color: #856404;
                }
                
                .dog-name-header {
                    color: #0d6efd;
                    font-size: 1.5rem;
                    font-weight: 700;
                    margin-bottom: 5px;
                }
                
                .dog-detail-header-line {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 12px;
                    align-items: center;
                    margin-top: 8px;
                    color: #495057;
                }
                
                .offspring-badge, .siblings-badge, .health-analysis-badge {
                    color: white !important;
                    padding: 4px 10px;
                    border-radius: 20px;
                    font-weight: 500;
                    cursor: pointer;
                    transition: all 0.2s;
                    border: none;
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                    text-decoration: none;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                }
                
                .offspring-badge {
                    background: linear-gradient(135deg, #6f42c1, #0d6efd);
                }
                
                .siblings-badge {
                    background: linear-gradient(135deg, #28a745, #20c997);
                }
                
                .health-analysis-badge {
                    background: linear-gradient(135deg, #0d9488, #0284c7);
                }
                
                .offspring-badge:hover, .siblings-badge:hover, .health-analysis-badge:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 8px rgba(0,0,0,0.15);
                    color: white !important;
                    text-decoration: none;
                }
                
                .offspring-badge:hover {
                    background: linear-gradient(135deg, #0d6efd, #6f42c1);
                }
                
                .siblings-badge:hover {
                    background: linear-gradient(135deg, #20c997, #28a745);
                }
                
                .health-analysis-badge:hover {
                    background: linear-gradient(135deg, #0284c7, #0d9488);
                }
                
                .photos-section {
                    margin-bottom: 15px;
                }
                
                .photos-title {
                    font-size: 0.9rem;
                    text-transform: uppercase;
                    color: #6c757d;
                    letter-spacing: 1px;
                    margin-bottom: 8px;
                    padding-bottom: 5px;
                    border-bottom: 1px solid #f0f0f0;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                }
                
                .photos-title-text {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                }
                
                .click-hint-text {
                    font-size: 0.75rem;
                    color: #6c757d;
                    font-style: italic;
                    font-weight: normal;
                    text-transform: none;
                    letter-spacing: normal;
                }
                
                .photos-grid-container {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 4px;
                    margin-top: 5px;
                    justify-content: flex-start;
                    min-height: auto;
                }
                
                .photo-thumbnail {
                    position: relative;
                    width: 48px;
                    height: 48px;
                    border-radius: 4px;
                    overflow: hidden;
                    cursor: pointer;
                    border: 1px solid #dee2e6;
                    transition: all 0.2s;
                    flex-shrink: 0;
                }
                
                .photo-thumbnail:hover {
                    border-color: #0d6efd;
                    transform: scale(1.1);
                    box-shadow: 0 2px 5px rgba(0,0,0,0.15);
                }
                
                .thumbnail-img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }
                
                .photo-hover {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0, 0, 0, 0.4);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    opacity: 0;
                    transition: opacity 0.2s;
                }
                
                .photo-thumbnail:hover .photo-hover {
                    opacity: 1;
                }
                
                .photo-hover i {
                    color: white;
                    font-size: 0.8rem;
                }
                
                .modal-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0, 0, 0, 0.85);
                    z-index: 1080;
                    display: none;
                    align-items: center;
                    justify-content: center;
                    animation: fadeIn 0.3s;
                }
                
                .modal-container {
                    background: white;
                    border-radius: 12px;
                    overflow: hidden;
                    box-shadow: 0 10px 40px rgba(0,0,0,0.5);
                    display: flex;
                    flex-direction: column;
                    max-height: 90vh;
                    width: 90%;
                    max-width: 900px;
                    animation: slideUp 0.3s;
                }
                
                .offspring-modal-header, .siblings-modal-header {
                    padding: 16px 20px;
                    color: white;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                
                .offspring-modal-header {
                    background: linear-gradient(135deg, #6f42c1, #0d6efd);
                }
                
                .siblings-modal-header {
                    background: linear-gradient(135deg, #28a745, #20c997);
                }
                
                .offspring-modal-title, .siblings-modal-title {
                    margin: 0;
                    font-size: 1.3rem;
                    font-weight: 600;
                }
                
                .offspring-modal-body, .siblings-modal-body {
                    padding: 20px;
                    overflow-y: auto;
                    flex: 1;
                    max-height: 60vh;
                }
                
                .offspring-modal-footer, .siblings-modal-footer {
                    padding: 15px 20px;
                    background: #f8f9fa;
                    border-top: 1px solid #dee2e6;
                    text-align: right;
                }
                
                .offspring-row, .sibling-row, .kennel-dog-row {
                    cursor: pointer;
                    transition: all 0.2s;
                }
                
                .offspring-row:hover, .sibling-row:hover, .kennel-dog-row:hover {
                    background-color: #e8f4fd;
                }
                
                .full-sibling-row {
                    background-color: rgba(40, 167, 69, 0.05);
                }
                
                .full-sibling-row:hover {
                    background-color: rgba(40, 167, 69, 0.15);
                }
                
                .half-sibling-row:hover {
                    background-color: #e8f4fd;
                }
                
                .offspring-row td, .sibling-row td, .kennel-dog-row td {
                    vertical-align: middle;
                }
                
                .dog-details-content {
                    padding: 5px;
                }
                
                .mobile-back-button {
                    position: sticky;
                    top: 0;
                    z-index: 100;
                    background: white;
                    padding: 10px 15px;
                    margin: -15px -15px 15px -15px;
                    border-bottom: 1px solid #dee2e6;
                }
                
                .mobile-back-button button {
                    width: 100%;
                }
                
                #searchModal {
                    z-index: 1055;
                }
                
                #offspringModalOverlay, #siblingsModalOverlay {
                    z-index: 1090;
                }
                
                #dogDetailsModalOverlay {
                    z-index: 1100;
                }
                
                #kennelDogsModalOverlay {
                    z-index: 1085;
                }
                
                #searchResultsContainer::-webkit-scrollbar,
                #detailsContainer::-webkit-scrollbar,
                .offspring-modal-body::-webkit-scrollbar,
                .siblings-modal-body::-webkit-scrollbar {
                    width: 8px;
                }
                
                #searchResultsContainer::-webkit-scrollbar-track,
                #detailsContainer::-webkit-scrollbar-track,
                .offspring-modal-body::-webkit-scrollbar-track,
                .siblings-modal-body::-webkit-scrollbar-track {
                    background: #f1f1f1;
                    border-radius: 4px;
                }
                
                #searchResultsContainer::-webkit-scrollbar-thumb,
                #detailsContainer::-webkit-scrollbar-thumb,
                .offspring-modal-body::-webkit-scrollbar-thumb,
                .siblings-modal-body::-webkit-scrollbar-thumb {
                    background: #c1c1c1;
                    border-radius: 4px;
                }
                
                #searchResultsContainer::-webkit-scrollbar-thumb:hover,
                #detailsContainer::-webkit-scrollbar-thumb:hover,
                .offspring-modal-body::-webkit-scrollbar-thumb:hover,
                .siblings-modal-body::-webkit-scrollbar-thumb:hover {
                    background: #a8a8a8;
                }
                
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                
                @keyframes slideUp {
                    from { 
                        opacity: 0;
                        transform: translateY(30px);
                    }
                    to { 
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                
                @media (max-width: 768px) {
                    .modal-body {
                        max-height: calc(100vh - 200px);
                        overflow-y: auto;
                    }
                    
                    .info-row {
                        flex-direction: column;
                    }
                    
                    .info-label {
                        width: 100%;
                        margin-bottom: 4px;
                    }
                    
                    .dog-details-line {
                        flex-direction: row !important;
                        flex-wrap: wrap !important;
                        align-items: center !important;
                        gap: 8px !important;
                    }
                    
                    .dog-detail-header-line {
                        flex-direction: row !important;
                        flex-wrap: wrap !important;
                        align-items: center !important;
                        gap: 8px !important;
                    }
                    
                    .photo-thumbnail {
                        width: 40px;
                        height: 40px;
                    }
                    
                    .modal-container {
                        width: 95% !important;
                        max-width: 95% !important;
                        margin: 0 10px !important;
                        border-radius: 8px !important;
                    }
                    
                    .offspring-modal-header, .siblings-modal-header {
                        padding: 12px 15px !important;
                    }
                    
                    .offspring-modal-title, .siblings-modal-title {
                        font-size: 1.1rem !important;
                    }
                    
                    .offspring-modal-body, .siblings-modal-body {
                        max-height: 70vh !important;
                        padding: 15px !important;
                    }
                    
                    .offspring-modal-footer, .siblings-modal-footer {
                        padding: 12px 15px !important;
                    }
                    
                    .offspring-row, .sibling-row {
                        font-size: 0.8rem !important;
                    }
                    
                    .offspring-row td, .sibling-row td {
                        padding: 6px 4px !important;
                    }
                    
                    .offspring-badge, .siblings-badge, .health-analysis-badge {
                        padding: 3px 8px !important;
                        font-size: 0.8rem !important;
                    }
                    
                    #dogDetailsModalOverlay .modal-container {
                        max-height: 95vh !important;
                        max-width: 98% !important;
                    }
                    
                    #dogDetailsModalOverlay .offspring-modal-body {
                        max-height: 75vh !important;
                    }
                    
                    .table-responsive {
                        max-width: 100%;
                        overflow-x: auto;
                        -webkit-overflow-scrolling: touch;
                    }
                }
                
                /* Stijl voor het informatie waarschuwingsicoon */
                .info-warning-icon {
                    display: inline-block;
                    color: #dc3545;
                    font-size: 1rem;
                    margin-left: 6px;
                    cursor: help;
                    animation: pulseWarning 1.5s ease-in-out infinite;
                }
                
                @keyframes pulseWarning {
                    0%, 100% {
                        opacity: 0.7;
                        transform: scale(1);
                    }
                    50% {
                        opacity: 1;
                        transform: scale(1.1);
                    }
                }
                
                .info-warning-icon:hover {
                    animation: none;
                    transform: scale(1.15);
                }
            </style>
        `;
    }
    
    setupEvents() {
        this.setupSearch();
    }
    
    setupSearch() {
        document.querySelectorAll('.btn-search-type').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const searchType = e.target.getAttribute('data-search-type');
                this.switchSearchType(searchType);
            });
        });
        
        this.setupNameSearch();
        this.setupKennelSearch();
    }
    
    switchSearchType(type) {
        this.searchType = type;
        
        document.querySelectorAll('.btn-search-type').forEach(btn => {
            const btnType = btn.getAttribute('data-search-type');
            if (btnType === type) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        const nameField = document.getElementById('nameSearchField');
        const kennelField = document.getElementById('kennelSearchField');
        
        if (type === 'name') {
            if (nameField) nameField.classList.remove('d-none');
            if (kennelField) kennelField.classList.add('d-none');
            const nameInput = document.getElementById('searchNameInput');
            if (nameInput) {
                nameInput.focus();
                this.showInitialView();
            }
        } else {
            if (nameField) nameField.classList.add('d-none');
            if (kennelField) kennelField.classList.remove('d-none');
            const kennelInput = document.getElementById('searchKennelInput');
            if (kennelInput) {
                kennelInput.focus();
                this.showInitialView();
            }
        }
        
        this.clearDetails();
    }
    
    setupNameSearch() {
        const searchInput = document.getElementById('searchNameInput');
        if (!searchInput) return;
        
        searchInput.addEventListener('focus', () => {
            this.showInitialView();
        });
        
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.trim();
            
            if (this.searchTimeout) {
                clearTimeout(this.searchTimeout);
            }
            
            const statusEl = document.getElementById('searchNameStatus');
            
            if (searchTerm.length === 0) {
                if (statusEl) {
                    statusEl.innerHTML = `<i class="bi bi-info-circle me-1"></i> ${this.t('typeToSearch')}`;
                }
                this.showInitialView();
                this.clearDetails();
                return;
            }
            
            if (searchTerm.length < this.minSearchLength) {
                if (statusEl) {
                    statusEl.innerHTML = `<i class="bi bi-exclamation-circle me-1 text-warning"></i> ${this.t('typeMore')}`;
                }
                return;
            }
            
            if (statusEl) {
                statusEl.innerHTML = `<i class="bi bi-hourglass-split me-1"></i> ${this.t('searching')}`;
            }
            
            this.searchTimeout = setTimeout(() => {
                this.searchDogs(searchTerm, 'name');
            }, 300);
        });
        
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const firstResult = document.querySelector('.dog-result-item');
                if (firstResult) {
                    e.preventDefault();
                    const dogId = parseInt(firstResult.getAttribute('data-id'));
                    this.selectDogById(dogId);
                }
            }
        });
    }
    
    setupKennelSearch() {
        const searchInput = document.getElementById('searchKennelInput');
        if (!searchInput) return;
        
        searchInput.addEventListener('focus', () => {
            this.showInitialView();
        });
        
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.trim();
            
            if (this.searchTimeout) {
                clearTimeout(this.searchTimeout);
            }
            
            const statusEl = document.getElementById('searchKennelStatus');
            
            if (searchTerm.length === 0) {
                if (statusEl) {
                    statusEl.innerHTML = `<i class="bi bi-info-circle me-1"></i> ${this.t('typeToSearchKennel')}`;
                }
                this.showInitialView();
                this.clearDetails();
                return;
            }
            
            if (searchTerm.length < this.minSearchLength) {
                if (statusEl) {
                    statusEl.innerHTML = `<i class="bi bi-exclamation-circle me-1 text-warning"></i> ${this.t('typeMore')}`;
                }
                return;
            }
            
            if (statusEl) {
                statusEl.innerHTML = `<i class="bi bi-hourglass-split me-1"></i> ${this.t('searching')}`;
            }
            
            this.searchTimeout = setTimeout(() => {
                this.searchDogs(searchTerm, 'kennel');
            }, 300);
        });
        
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const firstResult = document.querySelector('.kennel-result-item');
                if (firstResult) {
                    e.preventDefault();
                    const kennelName = firstResult.getAttribute('data-kennel-name');
                    if (kennelName) {
                        this.showKennelDogsModal(kennelName);
                    }
                }
            }
        });
    }
    
    showInitialView() {
        const container = document.getElementById('searchResultsContainer');
        if (!container) return;
        
        const t = this.t.bind(this);
        
        const searchInput = this.searchType === 'name' ? 
            document.getElementById('searchNameInput') : 
            document.getElementById('searchKennelInput');
        
        const hasSearchTerm = searchInput && searchInput.value.trim().length > 0;
        
        if (hasSearchTerm) {
            if (this.searchType === 'name') {
                this.searchDogs(searchInput.value.trim(), 'name');
            } else {
                this.searchDogs(searchInput.value.trim(), 'kennel');
            }
        } else {
            const message = this.searchType === 'name' ? t('typeToSearch') : t('typeToSearchKennel');
            container.innerHTML = `
                <div class="p-3">
                    <div class="text-center py-5">
                        <i class="bi bi-search display-1 text-muted opacity-50"></i>
                        <p class="mt-3 text-muted">${message}</p>
                    </div>
                </div>
            `;
        }
    }
    
    clearDetails() {
        const container = document.getElementById('detailsContainer');
        if (!container) return;
        
        const t = this.t.bind(this);
        
        container.innerHTML = `
            <div class="p-3">
                <div class="text-center py-5">
                    <i class="bi bi-eye display-1 text-muted opacity-50"></i>
                    <p class="mt-3 text-muted">${t('selectDogToView')}</p>
                </div>
            </div>
        `;
    }
    
    displaySearchResults(searchTerm = '') {
        const container = document.getElementById('searchResultsContainer');
        if (!container) return;
        
        if (this.filteredDogs.length === 0) {
            container.innerHTML = `
                <div class="p-3">
                    <div class="text-center py-5">
                        <i class="bi bi-search-x display-1 text-muted opacity-50"></i>
                        <p class="mt-3 text-muted">${this.t('noDogsFound')}</p>
                    </div>
                </div>
            `;
            return;
        }
        
        const t = this.t.bind(this);
        
        let html = `
            <div class="p-3">
                <div class="search-stats">
                    <i class="bi bi-info-circle me-1"></i>
                    ${this.filteredDogs.length} ${t('found')} ${searchTerm ? `voor "${searchTerm}"` : ''}
                </div>
        `;
        
        this.filteredDogs.forEach(dog => {
            const genderText = dog.geslacht === 'reuen' ? t('male') : 
                             dog.geslacht === 'teven' ? t('female') : t('unknown');
            
            html += `
                <div class="dog-result-item" data-id="${dog.id}">
                    <div class="dog-name-line">
                        <span class="dog-name">${dog.naam || t('unknown')}</span>
                        ${dog.kennelnaam ? `<span class="text-muted ms-2">${dog.kennelnaam}</span>` : ''}
                    </div>
                    
                    <div class="dog-details-line">
                        ${dog.stamboomnr ? `<span class="stamboom">${dog.stamboomnr}</span>` : ''}
                        ${dog.ras ? `<span class="ras">${dog.ras}</span>` : ''}
                        <span class="geslacht">${genderText}</span>
                    </div>
                </div>
            `;
        });
        
        html += `</div>`;
        container.innerHTML = html;
        
        document.querySelectorAll('.dog-result-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const hondId = parseInt(item.getAttribute('data-id'));
                this.selectDogById(hondId);
                
                if (window.innerWidth <= 768) {
                    this.collapseSearchResultsOnMobile();
                }
            });
        });
    }
    
    collapseSearchResultsOnMobile() {
        if (window.innerWidth <= 768 && !this.isMobileCollapsed) {
            const searchColumn = document.getElementById('searchColumn');
            const detailsColumn = document.getElementById('detailsColumn');
            
            if (searchColumn && detailsColumn) {
                searchColumn.classList.add('d-none');
                detailsColumn.classList.remove('col-md-7');
                detailsColumn.classList.add('col-12');
                this.isMobileCollapsed = true;
                
                this.addMobileBackButton();
            }
        }
    }
    
    addMobileBackButton() {
        const detailsContainer = document.getElementById('detailsContainer');
        if (!detailsContainer) return;
        
        const existingButton = detailsContainer.querySelector('.mobile-back-button');
        if (existingButton) {
            return;
        }
        
        const backButtonDiv = document.createElement('div');
        backButtonDiv.className = 'mobile-back-button';
        backButtonDiv.innerHTML = `
            <button class="btn btn-sm btn-outline-secondary">
                <i class="bi bi-arrow-left me-1"></i> ${this.t('backToSearch')}
            </button>
        `;
        
        backButtonDiv.querySelector('button').addEventListener('click', () => {
            this.restoreSearchViewOnMobile();
        });
        
        const firstChild = detailsContainer.firstChild;
        if (firstChild) {
            detailsContainer.insertBefore(backButtonDiv, firstChild);
        } else {
            detailsContainer.appendChild(backButtonDiv);
        }
    }
    
    restoreSearchViewOnMobile() {
        const searchColumn = document.getElementById('searchColumn');
        const detailsColumn = document.getElementById('detailsColumn');
        
        if (searchColumn && detailsColumn) {
            searchColumn.classList.remove('d-none');
            detailsColumn.classList.remove('col-12');
            detailsColumn.classList.add('col-md-7');
            this.isMobileCollapsed = false;
            
            const backButtonDiv = document.querySelector('.mobile-back-button');
            if (backButtonDiv) {
                backButtonDiv.remove();
            }
            
            const searchInput = this.searchType === 'name' ? 
                document.getElementById('searchNameInput') : 
                document.getElementById('searchKennelInput');
            if (searchInput) {
                const searchTerm = searchInput.value.trim();
                if (searchTerm.length >= this.minSearchLength) {
                    if (this.searchType === 'name') {
                        this.searchDogs(searchTerm, 'name');
                    } else {
                        this.searchDogs(searchTerm, 'kennel');
                    }
                } else {
                    this.showInitialView();
                    this.clearDetails();
                }
                searchInput.focus();
            }
        }
    }
    
    selectDog(dog) {
        document.querySelectorAll('.dog-result-item').forEach(item => {
            item.classList.remove('selected');
            if (parseInt(item.getAttribute('data-id')) === dog.id) {
                item.classList.add('selected');
            }
        });
        
        this.showDogDetails(dog);
        
        if (window.innerWidth <= 768) {
            this.collapseSearchResultsOnMobile();
        }
    }
    
    async selectDogById(hondId) {
        const dog = await this.getDogDetails(hondId);
        if (dog) {
            this.selectDog(dog);
        }
    }
    
    async showDogDetails(dog, isParentView = false, originalDogId = null) {
        const t = this.t.bind(this);
        const container = document.getElementById('detailsContainer');
        
        if (!container) return;
        
        container.innerHTML = '';
        
        if (this.isMobileCollapsed && window.innerWidth <= 768) {
            this.addMobileBackButton();
        }
        
        if (!this.currentUserId) {
            this.currentUserId = await this.getCurrentUserId();
        }
        
        const privateNotes = await this.getPrivateInfoForDog(dog.stamboomnr);
        const hasPrivateInfo = privateNotes !== null && privateNotes.trim() !== '';
        
        console.log('SearchManager: Priveinfo voor hond in main view:', {
            naam: dog.naam,
            stamboomnr: dog.stamboomnr,
            hasPrivateInfo: hasPrivateInfo,
            privateNotes: privateNotes ? privateNotes.substring(0, 100) + '...' : 'leeg',
            currentUserId: this.currentUserId
        });
        
        let fatherInfo = { id: null, naam: t('parentsUnknown'), stamboomnr: '', ras: '', kennelnaam: '' };
        let motherInfo = { id: null, naam: t('parentsUnknown'), stamboomnr: '', ras: '', kennelnaam: '' };
        
        if (dog.vader_id) {
            const father = await this.getDogDetails(dog.vader_id);
            if (father) {
                fatherInfo = { 
                    id: father.id,
                    naam: father.naam || t('unknown'),
                    stamboomnr: father.stamboomnr || '',
                    ras: father.ras || '',
                    kennelnaam: father.kennelnaam || ''
                };
            }
        }
        
        if (dog.moeder_id) {
            const mother = await this.getDogDetails(dog.moeder_id);
            if (mother) {
                motherInfo = { 
                    id: mother.id,
                    naam: mother.naam || t('unknown'),
                    stamboomnr: mother.stamboomnr || '',
                    ras: mother.ras || '',
                    kennelnaam: mother.kennelnaam || ''
                };
            }
        }
        
        const formatDate = (dateString) => {
            if (!dateString) return '';
            const date = new Date(dateString);
            return date.toLocaleDateString(this.currentLang === 'nl' ? 'nl-NL' : 
                                          this.currentLang === 'de' ? 'de-DE' : 'en-US');
        };
        
        const getHealthBadge = (value, type) => {
            if (!value || String(value).trim() === '') {
                return `<span class="badge bg-secondary">${t('unknown')}</span>`;
            }
            
            let badgeClass = '';
            let badgeText = value;
            
            switch(type) {
                case 'hip':
                    badgeClass = 'badge-hd';
                    badgeText = t('hipGrades', value) || value;
                    break;
                case 'elbow':
                    badgeClass = 'badge-ed';
                    badgeText = t('elbowGrades', value) || value;
                    break;
                case 'patella':
                    badgeClass = 'badge-pl';
                    badgeText = t('patellaGrades', value) || value;
                    break;
                case 'eyes':
                    badgeClass = 'badge-eyes';
                    badgeText = t('eyeStatus', value) || value;
                    break;
                case 'dandy':
                    badgeClass = 'badge-dandy';
                    badgeText = t('dandyStatus', value) || value;
                    break;
                case 'luw':
                    badgeClass = 'badge-luw';
                    badgeText = t('luwGrades', value) || value;
                    break;
                case 'thyroid':
                    badgeClass = 'badge-thyroid';
                    badgeText = t('thyroidStatus', value) || value;
                    break;
                case 'hc':
                case 'pe': {
                    const normalized = String(value).trim().toLowerCase();
                    if (normalized === '' || normalized === 'onbekend' || normalized === 'unknown' || normalized === 'unbekannt') {
                        return `<span class="badge bg-secondary">${t('unknown')}</span>`;
                    }
                    const canonicalMap = {
                        'vrij': 'Vrij',
                        'free': 'Vrij',
                        'clear': 'Vrij',
                        'frei': 'Vrij',
                        'drager': 'Drager',
                        'carrier': 'Drager',
                        'träger': 'Drager',
                        'traeger': 'Drager',
                        'lijder': 'Lijder',
                        'affected': 'Lijder',
                        'betroffen': 'Lijder'
                    };
                    const lookupKey = canonicalMap[normalized] || String(value).trim();
                    const statusKey = type === 'hc' ? 'hcStatus' : 'peStatus';
                    badgeClass = type === 'hc' ? 'badge-hc' : 'badge-pe';
                    badgeText = t(statusKey, lookupKey) || value;
                    break;
                }
                default:
                    badgeClass = 'badge bg-secondary';
            }
            
            return `<span class="badge ${badgeClass}">${badgeText}</span>`;
        };
        
        const displayValue = (value) => {
            return value && value !== '' ? value : t('unknown');
        };
        
        const genderText = dog.geslacht === 'reuen' ? t('male') : 
                          dog.geslacht === 'teven' ? t('female') : t('unknown');
        
        const hasPhotos = await this.checkDogHasPhotos(dog.id);
        const offspringCount = await this.getOffspringCount(dog.id);
        const siblingsCount = await this.getSiblingsCount(dog.id);
        const viewOffspringLabel = this.translateWithFallback('viewOffspring', 'Nakomelingen', 'Offspring', 'Nachkommen');
        const viewSiblingsLabel = this.translateWithFallback('viewSiblings', 'Broers & zussen', 'Siblings', 'Geschwister');
        
        const html = `
            <div class="p-3">
                <div class="details-card" data-dog-name="${dog.naam || ''}">
                    ${isParentView ? `
                    <div class="details-header">
                        <div class="d-flex justify-content-between align-items-center">
                            <button class="btn btn-sm btn-outline-secondary back-button" data-original-dog="${originalDogId}">
                                <i class="bi bi-arrow-left me-1"></i> ${t('backToSearch')}
                            </button>
                            <div class="text-muted small">
                                <i class="bi bi-info-circle me-1"></i> ${t('viewingParent')}
                            </div>
                        </div>
                    </div>
                    ` : ''}
                    
                    <div class="details-header ${isParentView ? 'pt-0' : ''}">
                        <div class="d-flex justify-content-between align-items-start">
                            <div>
                                <div class="dog-name-header">${displayValue(dog.naam)}</div>
                                ${dog.kennelnaam ? `<div class="text-muted mb-2">${displayValue(dog.kennelnaam)}</div>` : ''}
                                
                                <div class="dog-detail-header-line mt-2">
                                    ${dog.stamboomnr ? `<span class="stamboom">${dog.stamboomnr}</span>` : ''}
                                    ${dog.ras ? `<span class="ras">${dog.ras}</span>` : ''}
                                    <span class="geslacht">${genderText}</span>
                                    ${dog.vachtkleur && dog.vachtkleur.trim() !== '' ? 
                                      `<span class="vachtkleur">${dog.vachtkleur}</span>` : 
                                      `<span class="text-muted fst-italic">geen vachtkleur</span>`}
                                    
                                    <div class="d-flex flex-wrap gap-2 mt-2">
                                        ${offspringCount > 0 ? `
                                        <a href="#" class="offspring-badge offspring-button" 
                                           data-dog-id="${dog.id}" 
                                           data-dog-name="${displayValue(dog.naam)}">
                                            <i class="bi bi-people-fill"></i>
                                            ${viewOffspringLabel} (${offspringCount})
                                        </a>
                                        ` : `
                                        <span class="offspring-badge" style="background: #6c757d; cursor: default;">
                                            <i class="bi bi-people"></i>
                                            ${viewOffspringLabel} (0)
                                        </span>
                                        `}
                                        
                                        ${siblingsCount > 0 ? `
                                        <a href="#" class="siblings-badge siblings-button" 
                                           data-dog-id="${dog.id}" 
                                           data-dog-name="${displayValue(dog.naam)}">
                                            <i class="bi bi-people"></i>
                                            ${viewSiblingsLabel} (${siblingsCount})
                                        </a>
                                        ` : `
                                        <span class="siblings-badge" style="background: #6c757d; cursor: default;">
                                            <i class="bi bi-people"></i>
                                            ${viewSiblingsLabel} (0)
                                        </span>
                                        `}
                                        
                                        <a href="#" class="health-analysis-badge health-analysis-button" 
                                           data-dog-id="${dog.id}" 
                                           data-dog-name="${this.escapeHtml(dog.naam || '')}">
                                            <i class="bi bi-heart-pulse-fill"></i>
                                            ${this.translateWithFallback('healthAnalysis', 'Gezondheidsanalyse', 'Health analysis', 'Gesundheitsanalyse')}
                                        </a>
                                    </div>
                                </div>
                            </div>
                            <div class="text-end">
                                ${dog.geboortedatum ? `
                                <div class="text-muted">
                                    <i class="bi bi-calendar me-1"></i>
                                    ${formatDate(dog.geboortedatum)}
                                </div>
                                ` : ''}
                                
                                ${dog.overlijdensdatum ? `
                                <div class="text-muted ${dog.geboortedatum ? 'mt-1' : ''}">
                                    <i class="bi bi-calendar-x me-1"></i>
                                    ${formatDate(dog.overlijdensdatum)}
                                </div>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                    
                    <div class="details-body">
                        ${hasPhotos ? `
                        <div class="photos-section">
                            <div class="photos-title">
                                <div class="photos-title-text">
                                    <i class="bi bi-camera"></i>
                                    <span>${t('photos')}</span>
                                </div>
                                <div class="click-hint-text">${t('clickToEnlarge')}</div>
                            </div>
                            <div class="photos-grid-container" id="photosGrid${dog.id}">
                            </div>
                        </div>
                        ` : ''}
                        
                        <div class="info-group">
                            <div class="info-group-title d-flex justify-content-between align-items-center">
                                <div>
                                    <i class="bi bi-people me-1"></i> ${t('parents')}
                                </div>
                                <button class="btn btn-sm btn-outline-primary btn-pedigree" data-dog-id="${dog.id}">
                                    <i class="bi bi-diagram-3 me-1"></i> ${t('pedigreeButton')}
                                </button>
                            </div>
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <div class="father-card" ${fatherInfo.id ? `data-parent-id="${fatherInfo.id}" data-original-dog="${dog.id}"` : ''}>
                                        <div class="fw-bold mb-1 text-primary">
                                            <i class="bi bi-gender-male me-1"></i> ${t('father')}
                                        </div>
                                        <div class="parent-name">${fatherInfo.naam} ${fatherInfo.kennelnaam}</div>
                                        ${fatherInfo.stamboomnr ? `<div class="parent-info">${fatherInfo.stamboomnr}</div>` : ''}
                                        ${fatherInfo.ras ? `<div class="parent-info">${fatherInfo.ras}</div>` : ''}
                                        ${fatherInfo.id ? `
                                        <div class="click-hint">
                                            <i class="bi bi-arrow-right-circle"></i>
                                            ${t('clickToView')}
                                        </div>
                                        ` : ''}
                                    </div>
                                </div>
                                <div class="col-md-6 mb-3">
                                    <div class="mother-card" ${motherInfo.id ? `data-parent-id="${motherInfo.id}" data-original-dog="${dog.id}"` : ''}>
                                        <div class="fw-bold mb-1 text-danger">
                                            <i class="bi bi-gender-female me-1"></i> ${t('mother')}
                                        </div>
                                        <div class="parent-mother-name">${motherInfo.naam} ${motherInfo.kennelnaam}</div>
                                        ${motherInfo.stamboomnr ? `<div class="parent-info">${motherInfo.stamboomnr}</div>` : ''}
                                        ${motherInfo.ras ? `<div class="parent-info">${motherInfo.ras}</div>` : ''}
                                        ${motherInfo.id ? `
                                        <div class="click-hint">
                                            <i class="bi bi-arrow-right-circle"></i>
                                            ${t('clickToView')}
                                        </div>
                                        ` : ''}
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div class="info-group">
                            <div class="info-group-title">
                                <i class="bi bi-heart-pulse me-1"></i> ${t('healthInfo')}
                            </div>
                            
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <div class="fw-bold mb-1">${t('hipDysplasia')}</div>
                                    <div>${getHealthBadge(dog.heupdysplasie, 'hip')}</div>
                                </div>
                                
                                <div class="col-md-6 mb-3">
                                    <div class="fw-bold mb-1">${t('elbowDysplasia')}</div>
                                    <div>${getHealthBadge(dog.elleboogdysplasie, 'elbow')}</div>
                                </div>
                                
                                <div class="col-md-6 mb-3">
                                    <div class="fw-bold mb-1">${t('patellaLuxation')}</div>
                                    <div>${getHealthBadge(dog.patella, 'patella')}</div>
                                </div>
                                
                                <div class="col-md-6 mb-3">
                                    <div class="fw-bold mb-1">${t('eyes')}</div>
                                    <div>${getHealthBadge(dog.ogen, 'eyes')}</div>
                                    ${dog.ogenverklaring ? `<div class="text-muted small mt-1">${dog.ogenverklaring}</div>` : ''}
                                </div>
                                
                                <div class="col-md-6 mb-3">
                                    <div class="fw-bold mb-1">${t('dandyWalker')}</div>
                                    <div>${getHealthBadge(dog.dandyWalker, 'dandy')}</div>
                                </div>
                                
                                <div class="col-md-6 mb-3">
                                    <div class="fw-bold mb-1">${t('luw')}</div>
                                    <div>${getHealthBadge(dog.LUW, 'luw')}</div>
                                </div>
                                
                                <div class="col-md-6 mb-3">
                                    <div class="fw-bold mb-1">${t('thyroid')}</div>
                                    <div>${getHealthBadge(dog.schildklier, 'thyroid')}</div>
                                    ${dog.schildklierverklaring ? `<div class="text-muted small mt-1">${dog.schildklierverklaring}</div>` : ''}
                                </div>
                                
                                <div class="col-md-6 mb-3">
                                    <div class="fw-bold mb-1">${t('hypercholestrolmia')}</div>
                                    <div>${getHealthBadge(dog.HC, 'hc')}</div>
                                </div>
                                
                                <div class="col-md-6 mb-3">
                                    <div class="fw-bold mb-1">${t('polioencephalopathyPE')}</div>
                                    <div>${getHealthBadge(dog.PE, 'pe')}</div>
                                </div>
                            </div>
                        </div>
                        
                        <div class="info-group">
                            <div class="info-group-title">
                                <i class="bi bi-info-circle me-1"></i> ${t('additionalInfo')}
                            </div>
                            
                            <div class="row mb-3">
                                <div class="col-md-6">
                                    <div class="fw-bold mb-1">${t('country')}</div>
                                    <div>${displayValue(dog.land)}</div>
                                </div>
                                
                                <div class="col-md-6">
                                    <div class="fw-bold mb-1">${t('zipCode')}</div>
                                    <div>${displayValue(dog.postcode)}</div>
                                </div>
                            </div>
                            
                            <div class="mt-3">
                                <div class="fw-bold mb-2">${t('remarks')}</div>
                                <div class="remarks-box">
                                    ${dog.opmerkingen ? dog.opmerkingen : t('noAdditionalInfo')}
                                </div>
                            </div>
                        </div>
                        
                        <div class="info-group mt-4">
                            <div class="info-group-title">
                                <i class="bi bi-lock me-1"></i> ${t('privateInfo')}
                            </div>
                            
                            ${hasPrivateInfo ? `
                            <div class="remarks-box private-remarks-box">
                                ${privateNotes}
                            </div>
                            ` : `
                            <div class="text-muted">
                                <i>${t('privateInfoOwnerOnly')}</i>
                            </div>
                            `}
                        </div>
                        
                        ${dog.createdat || dog.updatedat ? `
                        <div class="info-group">
                            <div class="info-group-title">
                                <i class="bi bi-clock-history me-1"></i> Systeem informatie
                            </div>
                            <div class="row">
                                ${dog.createdat ? `
                                <div class="col-md-6">
                                    <div class="text-muted small">Aangemaakt</div>
                                    <div class="small">${formatDate(dog.createdat)}</div>
                                </div>
                                ` : ''}
                                ${dog.updatedat ? `
                                <div class="col-md-6">
                                    <div class="text-muted small">Laatst bijgewerkt</div>
                                    <div class="small">${formatDate(dog.updatedat)}</div>
                                </div>
                                ` : ''}
                            </div>
                        </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
        
        container.insertAdjacentHTML('beforeend', html);
        
        if (hasPhotos) {
            this.loadAndDisplayPhotos(dog);
        }
        
        container.querySelectorAll('.offspring-button').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                
                const newDogId = parseInt(btn.getAttribute('data-dog-id'));
                const newDogName = btn.getAttribute('data-dog-name') || '';
                
                this.showOffspringModal(newDogId, newDogName);
            });
        });
        
        container.querySelectorAll('.siblings-button').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                
                const newDogId = parseInt(btn.getAttribute('data-dog-id'));
                const newDogName = btn.getAttribute('data-dog-name') || '';
                
                this.showSiblingsModal(newDogId, newDogName);
            });
        });
        
        container.querySelectorAll('.health-analysis-button').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                
                const newDogId = parseInt(btn.getAttribute('data-dog-id'), 10);
                const newDogName = btn.getAttribute('data-dog-name') || '';
                this.showHealthAnalysisModal(newDogId, newDogName);
            });
        });
        
        container.querySelectorAll('.btn-pedigree').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const dogId = parseInt(btn.getAttribute('data-dog-id'));
                await this.openPedigree(dogId);
            });
        });
        
        if (fatherInfo.id) {
            const fatherCard = container.querySelector('.father-card');
            if (fatherCard) {
                fatherCard.addEventListener('click', (e) => {
                    const parentId = parseInt(fatherCard.getAttribute('data-parent-id'));
                    const originalDogId = parseInt(fatherCard.getAttribute('data-original-dog'));
                    
                    this.getDogDetails(parentId).then(parentDog => {
                        if (parentDog) {
                            this.showDogDetails(parentDog, true, originalDogId);
                        }
                    });
                });
            }
        }
        
        if (motherInfo.id) {
            const motherCard = container.querySelector('.mother-card');
            if (motherCard) {
                motherCard.addEventListener('click', (e) => {
                    const parentId = parseInt(motherCard.getAttribute('data-parent-id'));
                    const originalDogId = parseInt(motherCard.getAttribute('data-original-dog'));
                    
                    this.getDogDetails(parentId).then(parentDog => {
                        if (parentDog) {
                            this.showDogDetails(parentDog, true, originalDogId);
                        }
                    });
                });
            }
        }
        
        if (isParentView) {
            const backButton = container.querySelector('.back-button');
            if (backButton) {
                backButton.addEventListener('click', (e) => {
                    const originalDogId = parseInt(backButton.getAttribute('data-original-dog'));
                    this.getDogDetails(originalDogId).then(originalDog => {
                        if (originalDog) {
                            this.showDogDetails(originalDog);
                        }
                    });
                });
            }
        }
    }
    
    async loadAndDisplayPhotos(dog) {
        try {
            const photos = await this.getDogPhotos(dog.id);
            const container = document.getElementById('detailsContainer');
            const photosGrid = container.querySelector(`#photosGrid${dog.id}`);
            
            if (!photosGrid || photos.length === 0) {
                if (photosGrid) {
                    photosGrid.innerHTML = `
                        <div class="text-muted small">${this.t('noPhotos')}</div>
                    `;
                }
                return;
            }
            
            let photosHTML = '';
            photos.forEach((photo, index) => {
                let thumbnailUrl = photo.thumbnail || photo.data;
                let fullSizeUrl = photo.data;
                
                if (thumbnailUrl && fullSizeUrl) {
                    photosHTML += `
                        <div class="photo-thumbnail" 
                             data-photo-id="${photo.id || index}" 
                             data-dog-id="${dog.id}" 
                             data-photo-index="${index}"
                             data-photo-src="${fullSizeUrl}"
                             data-thumbnail-src="${thumbnailUrl}"
                             data-dog-name="${dog.naam || ''}">
                            <img src="${thumbnailUrl}"
                                 alt="${dog.naam || ''} - ${photo.filename || ''}" 
                                 class="thumbnail-img"
                                 loading="lazy">
                            <div class="photo-hover">
                                <i class="bi bi-zoom-in"></i>
                            </div>
                        </div>
                    `;
                }
            });
            
            photosGrid.innerHTML = photosHTML;
            
        } catch (error) {
            console.error('Fout bij laden foto\'s:', error);
            const photosGrid = document.getElementById(`photosGrid${dog.id}`);
            if (photosGrid) {
                photosGrid.innerHTML = `
                    <div class="text-danger small">
                        <i class="bi bi-exclamation-triangle"></i> Fout bij laden foto's
                    </div>
                `;
            }
        }
    }
    
    async openPedigree(dogId) {
        try {
            if (!this.stamboomManager) {
                console.log('SearchManager: Initializing StamboomManager...');
                this.stamboomManager = new StamboomManager(this.db, this.currentLang);
                await this.stamboomManager.initialize();
            }
            
            const dog = await this.getDogDetails(dogId);
            if (!dog) {
                this.showError("Hond niet gevonden");
                return;
            }
            
            this.stamboomManager.showPedigree(dog);
            
        } catch (error) {
            console.error('SearchManager: Fout bij openen stamboom:', error);
            this.showError(`Fout bij openen stamboom: ${error.message}`);
        }
    }
    
    // =========================================================================
    // GEZONDHEIDSANALYSE OVERZICHT (6 GENERATIES)
    // =========================================================================
    
    escapeHtml(value) {
        if (value === null || value === undefined) return '';
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }
    
    translateWithFallback(key, nlFallback, enFallback, deFallback) {
        const lang = this.currentLang || 'nl';
        const dict = this.translations[lang];
        if (dict && typeof dict[key] === 'string' && dict[key]) {
            return dict[key];
        }
        if (lang === 'en') return enFallback;
        if (lang === 'de') return deFallback;
        return nlFallback;
    }
    
    getCachedDogById(id) {
        if (id === null || id === undefined || id === '') return null;
        if (this.dogDetailsCache.has(id)) return this.dogDetailsCache.get(id);
        const numId = Number(id);
        if (!Number.isNaN(numId) && this.dogDetailsCache.has(numId)) {
            return this.dogDetailsCache.get(numId);
        }
        const strId = String(id);
        if (this.dogDetailsCache.has(strId)) return this.dogDetailsCache.get(strId);
        return null;
    }
    
    async batchFetchDogsByIds(ids) {
        const missingIds = [];
        const seen = new Set();
        
        for (const rawId of ids) {
            if (rawId === null || rawId === undefined || rawId === '') continue;
            const key = String(rawId);
            if (seen.has(key)) continue;
            seen.add(key);
            if (!this.getCachedDogById(rawId)) {
                missingIds.push(rawId);
            }
        }
        
        if (missingIds.length === 0 || !window.supabase) {
            return;
        }
        
        const chunkSize = 100;
        for (let i = 0; i < missingIds.length; i += chunkSize) {
            const chunk = missingIds.slice(i, i + chunkSize);
            try {
                const { data, error } = await window.supabase
                    .from('honden')
                    .select('*')
                    .in('id', chunk);
                
                if (error) {
                    console.error('SearchManager: Fout bij batch ophalen voorouders:', error);
                    continue;
                }
                
                if (Array.isArray(data)) {
                    data.forEach(row => {
                        if (row && row.id !== undefined && row.id !== null) {
                            this.dogDetailsCache.set(row.id, row);
                        }
                    });
                }
            } catch (err) {
                console.error('SearchManager: Onverwachte fout bij batch ophalen voorouders:', err);
            }
        }
    }
    
    async preloadAncestorsForDog(dog, maxGenerations = 6) {
        if (!dog) return;
        const vaderId = dog.vader_id !== undefined && dog.vader_id !== null ? dog.vader_id : dog.vaderId;
        const moederId = dog.moeder_id !== undefined && dog.moeder_id !== null ? dog.moeder_id : dog.moederId;
        
        let currentLevelIds = [];
        if (vaderId) currentLevelIds.push(vaderId);
        if (moederId) currentLevelIds.push(moederId);
        
        const visitedIds = new Set();
        if (dog.id !== undefined && dog.id !== null) {
            visitedIds.add(String(dog.id));
        }
        
        for (let gen = 1; gen <= maxGenerations && currentLevelIds.length > 0; gen++) {
            const levelIdsToProcess = [];
            for (const id of currentLevelIds) {
                if (id === null || id === undefined || id === '') continue;
                const key = String(id);
                if (visitedIds.has(key)) continue;
                visitedIds.add(key);
                levelIdsToProcess.push(id);
            }
            
            if (levelIdsToProcess.length === 0) break;
            
            await this.batchFetchDogsByIds(levelIdsToProcess);
            
            if (gen === maxGenerations) break;
            
            const nextLevelIds = [];
            for (const id of levelIdsToProcess) {
                const ancestor = this.getCachedDogById(id);
                if (!ancestor) continue;
                const fId = ancestor.vader_id !== undefined && ancestor.vader_id !== null ? ancestor.vader_id : ancestor.vaderId;
                const mId = ancestor.moeder_id !== undefined && ancestor.moeder_id !== null ? ancestor.moeder_id : ancestor.moederId;
                if (fId && !visitedIds.has(String(fId))) nextLevelIds.push(fId);
                if (mId && !visitedIds.has(String(mId))) nextLevelIds.push(mId);
            }
            currentLevelIds = nextLevelIds;
        }
    }
    
    collectAncestorsForLine(startParentId, maxGenerations = 6, rootDogId = null) {
        const ancestors = [];
        if (startParentId === null || startParentId === undefined || startParentId === '') {
            return ancestors;
        }
        
        const queue = [{ id: startParentId, generation: 1 }];
        const visited = new Set();
        if (rootDogId !== null && rootDogId !== undefined) {
            visited.add(String(rootDogId));
        }
        
        while (queue.length > 0) {
            const { id, generation } = queue.shift();
            if (id === null || id === undefined || id === '' || generation > maxGenerations) {
                continue;
            }
            
            const key = String(id);
            if (visited.has(key)) continue;
            visited.add(key);
            
            const ancestor = this.getCachedDogById(id);
            if (!ancestor) continue;
            
            ancestors.push(ancestor);
            
            if (generation < maxGenerations) {
                const fId = ancestor.vader_id !== undefined && ancestor.vader_id !== null ? ancestor.vader_id : ancestor.vaderId;
                const mId = ancestor.moeder_id !== undefined && ancestor.moeder_id !== null ? ancestor.moeder_id : ancestor.moederId;
                if (fId && !visited.has(String(fId))) {
                    queue.push({ id: fId, generation: generation + 1 });
                }
                if (mId && !visited.has(String(mId))) {
                    queue.push({ id: mId, generation: generation + 1 });
                }
            }
        }
        
        return ancestors;
    }
    
    calculateAVKFromCache(dog, maxGenerations = 6) {
        if (!dog) {
            return { avk6Gen: '0.00', avkUnique: 0, avkTotal: 0 };
        }
        
        const uniqueIds = new Set();
        let totalPositions = 0;
        const rootKey = dog.id !== undefined && dog.id !== null ? String(dog.id) : null;
        
        const traverse = (parentId, generation, pathSet) => {
            if (parentId === null || parentId === undefined || parentId === '' || generation > maxGenerations) {
                return;
            }
            const key = String(parentId);
            if (key === rootKey || pathSet.has(key)) return;
            
            const ancestor = this.getCachedDogById(parentId);
            if (!ancestor) return;
            
            totalPositions++;
            uniqueIds.add(key);
            
            if (generation < maxGenerations) {
                const nextPath = new Set(pathSet);
                nextPath.add(key);
                const fId = ancestor.vader_id !== undefined && ancestor.vader_id !== null ? ancestor.vader_id : ancestor.vaderId;
                const mId = ancestor.moeder_id !== undefined && ancestor.moeder_id !== null ? ancestor.moeder_id : ancestor.moederId;
                traverse(fId, generation + 1, nextPath);
                traverse(mId, generation + 1, nextPath);
            }
        };
        
        const vaderId = dog.vader_id !== undefined && dog.vader_id !== null ? dog.vader_id : dog.vaderId;
        const moederId = dog.moeder_id !== undefined && dog.moeder_id !== null ? dog.moeder_id : dog.moederId;
        traverse(vaderId, 1, new Set());
        traverse(moederId, 1, new Set());
        
        const uniqueCount = uniqueIds.size;
        const avkPercent = totalPositions > 0 ? (uniqueCount / totalPositions) * 100 : 0;
        
        return {
            avk6Gen: avkPercent.toFixed(2),
            avkUnique: uniqueCount,
            avkTotal: totalPositions
        };
    }
    
    normalizePedigreeId(id, allowNegative = false) {
        if (id === null || id === undefined || id === '') return null;
        const num = Number(id);
        if (!Number.isFinite(num)) return null;
        return allowNegative ? (num !== 0 ? num : null) : (num > 0 ? num : null);
    }
    
    getPopulatedCOICalculator(dogId = null) {
        const candidates = [
            this.coiCalculator,
            this.stamboomManager?.coiCalculator,
            window.coiCalculator
        ];
        const normDogId = this.normalizePedigreeId(dogId, true);
        
        for (const calc of candidates) {
            if (!calc || typeof calc.calculateCOI !== 'function') continue;
            const hasDogs = (Array.isArray(calc.allDogs) && calc.allDogs.length > 0) ||
                            (calc._dogMap && calc._dogMap.size > 0);
            if (!hasDogs) continue;
            if (normDogId !== null && typeof calc.getDogById === 'function' && !calc.getDogById(normDogId)) {
                continue;
            }
            return calc;
        }
        return null;
    }
    
    extractCOIValues(result) {
        if (result === null || result === undefined) return null;
        if (typeof result === 'object') {
            if (result.coi6Gen !== undefined || result.coiAllGen !== undefined) {
                const c6 = parseFloat(result.coi6Gen);
                const cAll = parseFloat(result.coiAllGen);
                if (!Number.isNaN(c6) || !Number.isNaN(cAll)) {
                    const coi6Gen = !Number.isNaN(c6) ? c6.toFixed(3) : '0.000';
                    const coiAllGen = !Number.isNaN(cAll) ? cAll.toFixed(3) : coi6Gen;
                    return { coi6Gen, coiAllGen };
                }
            }
            if (typeof result.coi === 'number' && !Number.isNaN(result.coi)) {
                const val = result.coi.toFixed(3);
                return { coi6Gen: val, coiAllGen: val };
            }
        }
        if (typeof result === 'number' && !Number.isNaN(result)) {
            const val = result.toFixed(3);
            return { coi6Gen: val, coiAllGen: val };
        }
        return null;
    }
    
    async ensureCOIPedigreeIndex() {
        if (this._coiPedigreeMap && this._coiPedigreeMap.size > 0) {
            return this._coiPedigreeMap;
        }
        if (this._coiPedigreePromise) {
            return this._coiPedigreePromise;
        }
        
        this._coiPedigreePromise = (async () => {
            const existingCandidates = [
                this.stamboomManager?.coiCalculator,
                window.coiCalculator
            ];
            for (const existing of existingCandidates) {
                if (existing && typeof existing.ready === 'function') {
                    try {
                        await existing.ready();
                    } catch (e) {
                        console.warn('SearchManager: Wachten op COICalculator mislukt:', e);
                    }
                }
            }
            
            const readyCalc = this.getPopulatedCOICalculator();
            if (readyCalc) {
                const map = new Map();
                const sourceRows = Array.isArray(readyCalc.allDogs) && readyCalc.allDogs.length > 0
                    ? readyCalc.allDogs
                    : (readyCalc._dogMap ? Array.from(readyCalc._dogMap.values()) : []);
                for (const row of sourceRows) {
                    const id = this.normalizePedigreeId(row?.id, true);
                    if (id !== null) {
                        map.set(id, {
                            id,
                            vader_id: this.normalizePedigreeId(row.vader_id ?? row.vaderId, false),
                            moeder_id: this.normalizePedigreeId(row.moeder_id ?? row.moederId, false)
                        });
                    }
                }
                if (map.size > 0) {
                    this._coiPedigreeMap = map;
                    this._coiPedigreeCache = new Map();
                    this._coiAllGenKinshipCache = new Map();
                    return map;
                }
            }
            
            const supabase = window.supabase;
            if (!supabase) {
                throw new Error('Geen Supabase client beschikbaar');
            }
            
            const rows = [];
            const pageSize = 1000;
            let currentPage = 1;
            let hasMore = true;
            
            while (hasMore) {
                const { data, error } = await supabase
                    .from('honden')
                    .select('id, vader_id, moeder_id')
                    .range((currentPage - 1) * pageSize, currentPage * pageSize - 1)
                    .order('id');
                
                if (error) {
                    throw error;
                }
                
                if (Array.isArray(data) && data.length > 0) {
                    rows.push(...data);
                    hasMore = data.length === pageSize;
                    currentPage++;
                    if (currentPage > 100) {
                        console.warn('SearchManager: Veiligheidslimiet bereikt bij laden stamboom-index voor COI');
                        break;
                    }
                } else {
                    hasMore = false;
                }
            }
            
            const map = new Map();
            for (const row of rows) {
                const id = this.normalizePedigreeId(row?.id, true);
                if (id !== null) {
                    map.set(id, {
                        id,
                        vader_id: this.normalizePedigreeId(row.vader_id ?? row.vaderId, false),
                        moeder_id: this.normalizePedigreeId(row.moeder_id ?? row.moederId, false)
                    });
                }
            }
            
            this._coiPedigreeMap = map;
            this._coiPedigreeCache = new Map();
            this._coiAllGenKinshipCache = new Map();
            
            if (typeof COICalculator !== 'undefined' && rows.length > 0) {
                try {
                    this.coiCalculator = new COICalculator(rows);
                } catch (err) {
                    console.warn('SearchManager: Kon COICalculator niet initialiseren, gebruik interne berekening:', err);
                }
            }
            
            return map;
        })().catch(err => {
            this._coiPedigreePromise = null;
            throw err;
        });
        
        return this._coiPedigreePromise;
    }
    
    _buildPedigreeOrderForCOI(pedigreeMap, rootId, maxGenerations = null) {
        const minDepth = new Map();
        const rawParents = new Map();
        const queue = [[rootId, 0]];
        minDepth.set(rootId, 0);
        
        let head = 0;
        while (head < queue.length) {
            const [id, depth] = queue[head++];
            const entry = pedigreeMap.get(id);
            const canExpand = maxGenerations === null || depth < maxGenerations;
            const vaderId = (canExpand && entry?.vader_id) ? entry.vader_id : null;
            const moederId = (canExpand && entry?.moeder_id) ? entry.moeder_id : null;
            
            rawParents.set(id, { vader_id: vaderId, moeder_id: moederId });
            
            if (vaderId !== null && !minDepth.has(vaderId)) {
                minDepth.set(vaderId, depth + 1);
                queue.push([vaderId, depth + 1]);
            }
            if (moederId !== null && !minDepth.has(moederId)) {
                minDepth.set(moederId, depth + 1);
                queue.push([moederId, depth + 1]);
            }
        }
        
        const state = new Map();
        const topoIndex = new Map();
        const safeParents = new Map();
        let order = 0;
        let hasCycle = false;
        
        const dfs = (id) => {
            if (id === null || state.get(id) === 2) return;
            state.set(id, 1);
            
            const p = rawParents.get(id) || { vader_id: null, moeder_id: null };
            let vaderId = p.vader_id;
            let moederId = p.moeder_id;
            
            if (vaderId !== null) {
                if (state.get(vaderId) === 1) {
                    vaderId = null;
                    hasCycle = true;
                } else {
                    dfs(vaderId);
                }
            }
            
            if (moederId !== null) {
                if (state.get(moederId) === 1) {
                    moederId = null;
                    hasCycle = true;
                } else {
                    dfs(moederId);
                }
            }
            
            safeParents.set(id, { vader_id: vaderId, moeder_id: moederId });
            state.set(id, 2);
            topoIndex.set(id, order++);
        };
        
        dfs(rootId);
        return { topoIndex, safeParents, hasCycle };
    }
    
    _computeAllGenKinship(id1, id2, topoIndex, safeParents, cache) {
        if (id1 === null || id2 === null) return 0;
        let a = id1;
        let b = id2;
        const idxA = topoIndex.get(a);
        const idxB = topoIndex.get(b);
        if (idxA === undefined || idxB === undefined) return 0;
        
        if (idxA > idxB) {
            a = id2;
            b = id1;
        }
        
        const cacheKey = `${a}_${b}`;
        if (cache.has(cacheKey)) return cache.get(cacheKey);
        
        let kinship;
        if (a === b) {
            const parents = safeParents.get(a);
            const fA = (parents && parents.vader_id !== null && parents.moeder_id !== null)
                ? this._computeAllGenKinship(parents.vader_id, parents.moeder_id, topoIndex, safeParents, cache)
                : 0;
            kinship = 0.5 * (1 + fA);
        } else {
            const parentsB = safeParents.get(b);
            if (!parentsB || (parentsB.vader_id === null && parentsB.moeder_id === null)) {
                kinship = 0;
            } else {
                const kSire = parentsB.vader_id !== null
                    ? this._computeAllGenKinship(a, parentsB.vader_id, topoIndex, safeParents, cache)
                    : 0;
                const kDam = parentsB.moeder_id !== null
                    ? this._computeAllGenKinship(a, parentsB.moeder_id, topoIndex, safeParents, cache)
                    : 0;
                kinship = 0.5 * (kSire + kDam);
            }
        }
        
        cache.set(cacheKey, kinship);
        return kinship;
    }
    
    _computeDepthLimitedKinship(id1, rem1, id2, rem2, topoIndex, safeParents, cache) {
        if (id1 === null || id2 === null) return 0;
        let a = id1;
        let rA = rem1;
        let b = id2;
        let rB = rem2;
        const idxA = topoIndex.get(a);
        const idxB = topoIndex.get(b);
        if (idxA === undefined || idxB === undefined) return 0;
        
        if (idxA > idxB) {
            a = id2;
            rA = rem2;
            b = id1;
            rB = rem1;
        } else if (a === b && rA > rB) {
            rA = rem2;
            rB = rem1;
        }
        
        const cacheKey = `${a}_${rA}_${b}_${rB}`;
        if (cache.has(cacheKey)) return cache.get(cacheKey);
        
        let kinship;
        if (a === b) {
            const minRem = Math.min(rA, rB);
            let fA = 0;
            if (minRem > 0) {
                const parents = safeParents.get(a);
                if (parents && parents.vader_id !== null && parents.moeder_id !== null) {
                    fA = this._computeDepthLimitedKinship(
                        parents.vader_id,
                        minRem - 1,
                        parents.moeder_id,
                        minRem - 1,
                        topoIndex,
                        safeParents,
                        cache
                    );
                }
            }
            kinship = 0.5 * (1 + fA);
        } else if (rB <= 0) {
            kinship = 0;
        } else {
            const parentsB = safeParents.get(b);
            if (!parentsB || (parentsB.vader_id === null && parentsB.moeder_id === null)) {
                kinship = 0;
            } else {
                const kSire = parentsB.vader_id !== null
                    ? this._computeDepthLimitedKinship(a, rA, parentsB.vader_id, rB - 1, topoIndex, safeParents, cache)
                    : 0;
                const kDam = parentsB.moeder_id !== null
                    ? this._computeDepthLimitedKinship(a, rA, parentsB.moeder_id, rB - 1, topoIndex, safeParents, cache)
                    : 0;
                kinship = 0.5 * (kSire + kDam);
            }
        }
        
        cache.set(cacheKey, kinship);
        return kinship;
    }
    
    _calculateExactCOIFromPedigreeMap(pedigreeMap, dogId, maxGenerations = null) {
        const normId = this.normalizePedigreeId(dogId, true);
        if (normId === null || !pedigreeMap || pedigreeMap.size === 0) return 0;
        
        if (!this._coiPedigreeCache) this._coiPedigreeCache = new Map();
        const cacheKey = `${normId}_${maxGenerations === null ? 'all' : maxGenerations}`;
        if (this._coiPedigreeCache.has(cacheKey)) {
            return this._coiPedigreeCache.get(cacheKey);
        }
        
        const entry = pedigreeMap.get(normId);
        if (!entry || !entry.vader_id || !entry.moeder_id) return 0;
        
        const { topoIndex, safeParents, hasCycle } = this._buildPedigreeOrderForCOI(pedigreeMap, normId, maxGenerations);
        let result;
        if (maxGenerations === null) {
            if (!this._coiAllGenKinshipCache) this._coiAllGenKinshipCache = new Map();
            const cache = hasCycle ? new Map() : this._coiAllGenKinshipCache;
            result = this._computeAllGenKinship(entry.vader_id, entry.moeder_id, topoIndex, safeParents, cache);
        } else {
            result = this._computeDepthLimitedKinship(
                entry.vader_id,
                maxGenerations - 1,
                entry.moeder_id,
                maxGenerations - 1,
                topoIndex,
                safeParents,
                new Map()
            );
        }
        
        result = Math.max(0, Math.min(result, 1));
        this._coiPedigreeCache.set(cacheKey, result);
        return result;
    }
    
    tryCalculateCOI(dog) {
        if (!dog || dog.id === undefined || dog.id === null) return null;
        const normId = this.normalizePedigreeId(dog.id, true);
        if (normId === null) return null;
        
        const vaderId = this.normalizePedigreeId(dog.vader_id ?? dog.vaderId, false);
        const moederId = this.normalizePedigreeId(dog.moeder_id ?? dog.moederId, false);
        if (!vaderId || !moederId) {
            return { coi6Gen: '0.000', coiAllGen: '0.000' };
        }
        
        const calc = this.getPopulatedCOICalculator(normId);
        if (calc) {
            try {
                const raw = calc.calculateCOI(normId);
                const parsed = this.extractCOIValues(raw);
                if (parsed) return parsed;
            } catch (err) {
                console.warn('SearchManager: COI via COICalculator mislukt:', err);
            }
        }
        
        if (this._coiPedigreeMap && this._coiPedigreeMap.has(normId)) {
            try {
                const coi6 = this._calculateExactCOIFromPedigreeMap(this._coiPedigreeMap, normId, 6);
                const coiAll = this._calculateExactCOIFromPedigreeMap(this._coiPedigreeMap, normId, null);
                return {
                    coi6Gen: (coi6 * 100).toFixed(3),
                    coiAllGen: (coiAll * 100).toFixed(3)
                };
            } catch (err) {
                console.warn('SearchManager: Interne COI berekening mislukt:', err);
            }
        }
        
        return null;
    }
    
    async calculateCOIAsync(dog) {
        const immediate = this.tryCalculateCOI(dog);
        if (immediate) return immediate;
        
        if (!dog || dog.id === undefined || dog.id === null) return null;
        const normId = this.normalizePedigreeId(dog.id, true);
        if (normId === null) return null;
        
        try {
            const pedigreeMap = await this.ensureCOIPedigreeIndex();
            const vaderId = this.normalizePedigreeId(dog.vader_id ?? dog.vaderId, false);
            const moederId = this.normalizePedigreeId(dog.moeder_id ?? dog.moederId, false);
            if (!pedigreeMap.has(normId) && vaderId && moederId) {
                pedigreeMap.set(normId, { id: normId, vader_id: vaderId, moeder_id: moederId });
            }
            const afterLoad = this.tryCalculateCOI(dog);
            if (afterLoad) return afterLoad;
            
            const coi6 = this._calculateExactCOIFromPedigreeMap(pedigreeMap, normId, 6);
            const coiAll = this._calculateExactCOIFromPedigreeMap(pedigreeMap, normId, null);
            return {
                coi6Gen: (coi6 * 100).toFixed(3),
                coiAllGen: (coiAll * 100).toFixed(3)
            };
        } catch (err) {
            console.warn('SearchManager: COI kon niet uit database berekend worden:', err);
            return null;
        }
    }
    
    getCOIColor(coiValue) {
        const num = parseFloat(coiValue);
        if (Number.isNaN(num)) return '#212529';
        if (num < 4.0) return '#28a745';
        if (num <= 6.0) return '#fd7e14';
        return '#dc3545';
    }
    
    getHealthAnalysisGroups() {
        const tf = this.translateWithFallback.bind(this);
        const unknownLabel = tf('unknown', 'Onbekend', 'Unknown', 'Unbekannt');
        
        return [
            {
                id: 'hd',
                title: tf('hipDysplasia', 'Heupdysplasie', 'Hip Dysplasia', 'Hüftdysplasie'),
                shortTitle: 'HD',
                accent: '#dc3545',
                items: [
                    { key: 'hd_a', label: tf('hdA', 'HD A', 'HD A', 'HD A'), tone: 'good' },
                    { key: 'hd_b', label: tf('hdB', 'HD B', 'HD B', 'HD B'), tone: 'warn' },
                    { key: 'hd_c', label: tf('hdC', 'HD C', 'HD C', 'HD C'), tone: 'warn' },
                    { key: 'hd_d', label: tf('hdD', 'HD D', 'HD D', 'HD D'), tone: 'bad' },
                    { key: 'hd_e', label: tf('hdE', 'HD E', 'HD E', 'HD E'), tone: 'bad' },
                    { key: 'hd_unknown', label: unknownLabel, tone: 'unknown' }
                ]
            },
            {
                id: 'ed',
                title: tf('elbowDysplasia', 'Elleboogdysplasie', 'Elbow Dysplasia', 'Ellbogendysplasie'),
                shortTitle: 'ED',
                accent: '#fd7e14',
                items: [
                    { key: 'ed_0', label: tf('ed0', 'ED 0', 'ED 0', 'ED 0'), tone: 'good' },
                    { key: 'ed_1', label: tf('ed1', 'ED 1', 'ED 1', 'ED 1'), tone: 'warn' },
                    { key: 'ed_2', label: tf('ed2', 'ED 2', 'ED 2', 'ED 2'), tone: 'bad' },
                    { key: 'ed_3', label: tf('ed3', 'ED 3', 'ED 3', 'ED 3'), tone: 'bad' },
                    { key: 'ed_unknown', label: unknownLabel, tone: 'unknown' }
                ]
            },
            {
                id: 'pl',
                title: tf('patellaLuxation', 'Patella Luxatie', 'Patella Luxation', 'Patella Luxation'),
                shortTitle: 'PL',
                accent: '#6f42c1',
                items: [
                    { key: 'pl_0', label: tf('pl0', 'PL 0', 'PL 0', 'PL 0'), tone: 'good' },
                    { key: 'pl_1', label: tf('pl1', 'PL 1', 'PL 1', 'PL 1'), tone: 'warn' },
                    { key: 'pl_2', label: tf('pl2', 'PL 2', 'PL 2', 'PL 2'), tone: 'bad' },
                    { key: 'pl_3', label: tf('pl3', 'PL 3', 'PL 3', 'PL 3'), tone: 'bad' },
                    { key: 'pl_unknown', label: unknownLabel, tone: 'unknown' }
                ]
            },
            {
                id: 'eyes',
                title: tf('eyes', 'Ogen', 'Eyes', 'Augen'),
                shortTitle: tf('eyes', 'Ogen', 'Eyes', 'Augen'),
                accent: '#20c997',
                items: [
                    { key: 'eyes_free', label: tf('eyesFreeShort', 'Vrij', 'Free', 'Frei'), tone: 'good' },
                    { key: 'eyes_dist', label: tf('eyesDistShort', 'Distichiasis', 'Distichiasis', 'Distichiasis'), tone: 'warn' },
                    { key: 'eyes_other', label: tf('eyesOtherShort', 'Overig', 'Other', 'Sonstige'), tone: 'bad' },
                    { key: 'eyes_unknown', label: unknownLabel, tone: 'unknown' }
                ]
            },
            {
                id: 'dwlm',
                title: tf('dandyWalkerShort', 'Dandy Walker (DWLM)', 'Dandy Walker (DWLM)', 'Dandy Walker (DWLM)'),
                shortTitle: 'DWLM',
                accent: '#6610f2',
                items: [
                    { key: 'dwlm_dna_free', label: tf('dwlmDnaFreeShort', 'Vrij (DNA)', 'Free (DNA)', 'Frei (DNA)'), tone: 'good' },
                    { key: 'dwlm_parents_free', label: tf('dwlmParentsFreeShort', 'Vrij (ouders)', 'Free (parents)', 'Frei (Eltern)'), tone: 'good' },
                    { key: 'dwlm_carrier', label: tf('dwlmCarrier', 'Drager', 'Carrier', 'Träger'), tone: 'warn' },
                    { key: 'dwlm_affected', label: tf('dwlmAffected', 'Lijder', 'Affected', 'Betroffen'), tone: 'bad' },
                    { key: 'dwlm_unknown', label: unknownLabel, tone: 'unknown' }
                ]
            },
            {
                id: 'thyroid',
                title: tf('thyroid', 'Schildklier', 'Thyroid', 'Schilddrüse'),
                shortTitle: tf('thyroid', 'Schildklier', 'Thyroid', 'Schilddrüse'),
                accent: '#e83e8c',
                items: [
                    { key: 'thyroid_negative', label: tf('thyroidNegative', 'Tgaa negatief', 'Tgaa negative', 'Tgaa negativ'), tone: 'good' },
                    { key: 'thyroid_positive', label: tf('thyroidPositive', 'Tgaa positief', 'Tgaa positive', 'Tgaa positiv'), tone: 'bad' },
                    { key: 'thyroid_other', label: tf('thyroidOther', 'Overig / getest', 'Other / tested', 'Sonstige / getestet'), tone: 'warn', hideIfZero: true },
                    { key: 'thyroid_unknown', label: unknownLabel, tone: 'unknown' }
                ]
            },
            {
                id: 'luw',
                title: tf('luw', 'LÜW / LTV', 'LÜW / LTV', 'LÜW / LTV'),
                shortTitle: 'LÜW/LTV',
                accent: '#17a2b8',
                items: [
                    { key: 'luw_0', label: tf('luw0', 'LÜW 0', 'LÜW 0', 'LÜW 0'), tone: 'good' },
                    { key: 'luw_1', label: tf('luw1', 'LÜW 1', 'LÜW 1', 'LÜW 1'), tone: 'warn' },
                    { key: 'luw_2', label: tf('luw2', 'LÜW 2', 'LÜW 2', 'LÜW 2'), tone: 'bad' },
                    { key: 'luw_3', label: tf('luw3', 'LÜW 3', 'LÜW 3', 'LÜW 3'), tone: 'bad' },
                    { key: 'luw_other', label: tf('luwOther', 'Overig', 'Other', 'Sonstige'), tone: 'warn', hideIfZero: true },
                    { key: 'luw_unknown', label: unknownLabel, tone: 'unknown' }
                ]
            },
            {
                id: 'hc',
                title: tf('hypercholestrolmia', 'Hypercholestrolmia', 'Hypercholestrolmia', 'Hypercholestrolmia'),
                shortTitle: 'HC',
                accent: '#0d6efd',
                items: [
                    { key: 'hc_free', label: tf('hcFree', 'Vrij', 'Clear', 'Frei'), tone: 'good' },
                    { key: 'hc_carrier', label: tf('hcCarrier', 'Drager', 'Carrier', 'Träger'), tone: 'warn' },
                    { key: 'hc_affected', label: tf('hcAffected', 'Lijder', 'Affected', 'Betroffen'), tone: 'bad' },
                    { key: 'hc_unknown', label: unknownLabel, tone: 'unknown' }
                ]
            },
            {
                id: 'pe',
                title: tf('polioencephalopathyPE', 'Polioencephalopathy-PE', 'Polioencephalopathy-PE', 'Polioencephalopathy-PE'),
                shortTitle: 'PE',
                accent: '#6610f2',
                items: [
                    { key: 'pe_free', label: tf('peFree', 'Vrij', 'Clear', 'Frei'), tone: 'good' },
                    { key: 'pe_carrier', label: tf('peCarrier', 'Drager', 'Carrier', 'Träger'), tone: 'warn' },
                    { key: 'pe_affected', label: tf('peAffected', 'Lijder', 'Affected', 'Betroffen'), tone: 'bad' },
                    { key: 'pe_unknown', label: unknownLabel, tone: 'unknown' }
                ]
            }
        ];
    }
    
    isUnknownHealthText(normalized) {
        return !normalized || normalized === 'onbekend' || normalized === 'unknown' || normalized === 'unbekannt' || normalized === '-';
    }
    
    getHDKey(hdValue) {
        if (hdValue === null || hdValue === undefined) return 'hd_unknown';
        const hd = String(hdValue).toLowerCase().trim();
        if (this.isUnknownHealthText(hd)) return 'hd_unknown';
        const gradeText = hd.replace(/^hd[\s\-_:]*/i, '').trim();
        const exactMatch = gradeText.match(/^([a-e])(?:\b|[\s\-_(]|$)/);
        if (exactMatch) return `hd_${exactMatch[1]}`;
        const wordMatch = gradeText.match(/\b([a-e])\b/);
        if (wordMatch) return `hd_${wordMatch[1]}`;
        if (gradeText.includes('e')) return 'hd_e';
        if (gradeText.includes('d')) return 'hd_d';
        if (gradeText.includes('c')) return 'hd_c';
        if (gradeText.includes('b')) return 'hd_b';
        if (gradeText.includes('a')) return 'hd_a';
        return 'hd_unknown';
    }
    
    getEDKey(edValue) {
        if (edValue === null || edValue === undefined) return 'ed_unknown';
        const ed = String(edValue).toLowerCase().trim();
        if (this.isUnknownHealthText(ed)) return 'ed_unknown';
        if (ed.includes('0')) return 'ed_0';
        if (ed.includes('1')) return 'ed_1';
        if (ed.includes('2')) return 'ed_2';
        if (ed.includes('3')) return 'ed_3';
        return 'ed_unknown';
    }
    
    getPLKey(plValue) {
        if (plValue === null || plValue === undefined) return 'pl_unknown';
        const pl = String(plValue).toLowerCase().trim();
        if (this.isUnknownHealthText(pl)) return 'pl_unknown';
        if (pl.includes('0')) return 'pl_0';
        if (pl.includes('1')) return 'pl_1';
        if (pl.includes('2')) return 'pl_2';
        if (pl.includes('3')) return 'pl_3';
        return 'pl_unknown';
    }
    
    getEyesKey(eyesValue) {
        if (eyesValue === null || eyesValue === undefined) return 'eyes_unknown';
        const eyes = String(eyesValue).toLowerCase().trim();
        if (this.isUnknownHealthText(eyes)) return 'eyes_unknown';
        if (eyes.includes('vrij') || eyes.includes('free') || eyes.includes('frei')) return 'eyes_free';
        if (eyes.includes('dist')) return 'eyes_dist';
        return 'eyes_other';
    }
    
    getDWLMKey(dwlmValue) {
        if (dwlmValue === null || dwlmValue === undefined) return 'dwlm_unknown';
        const dwlm = String(dwlmValue).toLowerCase().trim();
        if (this.isUnknownHealthText(dwlm)) return 'dwlm_unknown';
        if (dwlm.includes('dna')) return 'dwlm_dna_free';
        if (dwlm.includes('ouders') || dwlm.includes('parents') || dwlm.includes('eltern')) return 'dwlm_parents_free';
        if (dwlm.includes('drager') || dwlm.includes('carrier') || dwlm.includes('träger') || dwlm.includes('traeger')) return 'dwlm_carrier';
        if (dwlm.includes('lijder') || dwlm.includes('affected') || dwlm.includes('betroffen')) return 'dwlm_affected';
        return 'dwlm_unknown';
    }
    
    getThyroidKey(thyroidValue) {
        if (thyroidValue === null || thyroidValue === undefined) return 'thyroid_unknown';
        const thyroid = String(thyroidValue).toLowerCase().trim();
        if (this.isUnknownHealthText(thyroid)) return 'thyroid_unknown';
        if (thyroid.includes('neg')) return 'thyroid_negative';
        if (thyroid.includes('pos')) return 'thyroid_positive';
        return 'thyroid_other';
    }
    
    getLUWKey(luwValue) {
        if (luwValue === null || luwValue === undefined) return 'luw_unknown';
        const luw = String(luwValue).toLowerCase().trim();
        if (this.isUnknownHealthText(luw)) return 'luw_unknown';
        if (luw === '0' || luw === 'luw 0' || luw === 'lüw 0' || luw === 'ltv 0' || luw.includes('vrij') || luw.includes('free') || luw.includes('frei')) return 'luw_0';
        if (luw === '1' || luw === 'luw 1' || luw === 'lüw 1' || luw === 'ltv 1') return 'luw_1';
        if (luw === '2' || luw === 'luw 2' || luw === 'lüw 2' || luw === 'ltv 2') return 'luw_2';
        if (luw === '3' || luw === 'luw 3' || luw === 'lüw 3' || luw === 'ltv 3') return 'luw_3';
        const match = luw.match(/\b([0-3])\b/);
        if (match) return `luw_${match[1]}`;
        return 'luw_other';
    }
    
    getHcPeKey(value, prefix) {
        const unknownKey = `${prefix}_unknown`;
        if (value === null || value === undefined) return unknownKey;
        const normalized = String(value).toLowerCase().trim();
        if (this.isUnknownHealthText(normalized)) return unknownKey;
        if (normalized.includes('vrij') || normalized.includes('clear') || normalized.includes('free') || normalized.includes('frei')) {
            return `${prefix}_free`;
        }
        if (normalized.includes('drager') || normalized.includes('carrier') || normalized.includes('träger') || normalized.includes('traeger')) {
            return `${prefix}_carrier`;
        }
        if (normalized.includes('lijder') || normalized.includes('affected') || normalized.includes('betroffen')) {
            return `${prefix}_affected`;
        }
        return unknownKey;
    }
    
    updateHealthCounts(counts, ancestor) {
        const inc = (key) => {
            counts[key] = (counts[key] || 0) + 1;
        };
        
        const dwlmVal = ancestor.dandyWalker !== undefined && ancestor.dandyWalker !== null && ancestor.dandyWalker !== ''
            ? ancestor.dandyWalker
            : ancestor.dandywalker;
        const luwVal = ancestor.LUW !== undefined && ancestor.LUW !== null && ancestor.LUW !== ''
            ? ancestor.LUW
            : ancestor.luw;
        const hcVal = ancestor.HC !== undefined && ancestor.HC !== null && ancestor.HC !== ''
            ? ancestor.HC
            : ancestor.hc;
        const peVal = ancestor.PE !== undefined && ancestor.PE !== null && ancestor.PE !== ''
            ? ancestor.PE
            : ancestor.pe;
        
        inc(this.getHDKey(ancestor.heupdysplasie) || 'hd_unknown');
        inc(this.getEDKey(ancestor.elleboogdysplasie) || 'ed_unknown');
        inc(this.getPLKey(ancestor.patella) || 'pl_unknown');
        inc(this.getEyesKey(ancestor.ogen) || 'eyes_unknown');
        inc(this.getDWLMKey(dwlmVal) || 'dwlm_unknown');
        inc(this.getThyroidKey(ancestor.schildklier) || 'thyroid_unknown');
        inc(this.getLUWKey(luwVal) || 'luw_unknown');
        inc(this.getHcPeKey(hcVal, 'hc') || 'hc_unknown');
        inc(this.getHcPeKey(peVal, 'pe') || 'pe_unknown');
    }
    
    async analyzeDogHealthInLine(dog) {
        const analysis = {
            dog,
            father: null,
            mother: null,
            motherLine: { total: 0, counts: {} },
            fatherLine: { total: 0, counts: {} },
            avk: { avk6Gen: '0.00', avkUnique: 0, avkTotal: 0 },
            coi: null
        };
        
        this.getHealthAnalysisGroups().forEach(group => {
            group.items.forEach(item => {
                analysis.motherLine.counts[item.key] = 0;
                analysis.fatherLine.counts[item.key] = 0;
            });
        });
        
        if (!dog) return analysis;
        
        await this.preloadAncestorsForDog(dog, 6);
        
        const vaderId = dog.vader_id !== undefined && dog.vader_id !== null ? dog.vader_id : dog.vaderId;
        const moederId = dog.moeder_id !== undefined && dog.moeder_id !== null ? dog.moeder_id : dog.moederId;
        
        analysis.father = vaderId ? this.getCachedDogById(vaderId) : null;
        analysis.mother = moederId ? this.getCachedDogById(moederId) : null;
        
        const motherAncestors = this.collectAncestorsForLine(moederId, 6, dog.id);
        const fatherAncestors = this.collectAncestorsForLine(vaderId, 6, dog.id);
        
        for (const ancestor of motherAncestors) {
            analysis.motherLine.total++;
            this.updateHealthCounts(analysis.motherLine.counts, ancestor);
        }
        
        for (const ancestor of fatherAncestors) {
            analysis.fatherLine.total++;
            this.updateHealthCounts(analysis.fatherLine.counts, ancestor);
        }
        
        analysis.avk = this.calculateAVKFromCache(dog, 6);
        analysis.coi = this.tryCalculateCOI(dog);
        
        return analysis;
    }
    
    generateHealthAnalysisHTML(analysis) {
        const tf = this.translateWithFallback.bind(this);
        const esc = this.escapeHtml.bind(this);
        const motherCounts = analysis?.motherLine?.counts || {};
        const fatherCounts = analysis?.fatherLine?.counts || {};
        const motherLineLabel = tf('motherLine', 'Moederlijn', 'Mother line', 'Mutterlinie');
        const fatherLineLabel = tf('fatherLine', 'Vaderlijn', 'Father line', 'Vaterlinie');
        const motherShort = this.currentLang === 'en' ? 'Mo' : 'M';
        const fatherShort = this.currentLang === 'en' ? 'Fa' : 'V';
        
        const countClass = (count, tone) => {
            if (!count || count <= 0) return '';
            if (tone === 'good') return 'tone-good';
            if (tone === 'warn') return 'tone-warn';
            if (tone === 'bad') return 'tone-bad';
            return 'tone-unknown';
        };
        
        const cardsHTML = this.getHealthAnalysisGroups().map(group => {
            const rowsHTML = group.items
                .map(item => {
                    const motherCount = motherCounts[item.key] || 0;
                    const fatherCount = fatherCounts[item.key] || 0;
                    if (item.hideIfZero && motherCount === 0 && fatherCount === 0) {
                        return '';
                    }
                    const isUnknownRow = item.tone === 'unknown';
                    return `
                        <div class="sm-ha-card-row${isUnknownRow ? ' is-unknown' : ''}">
                            <span class="sm-ha-row-label" title="${esc(item.label)}">${esc(item.label)}</span>
                            <span class="sm-ha-count ${countClass(motherCount, item.tone)}">${motherCount}</span>
                            <span class="sm-ha-count ${countClass(fatherCount, item.tone)}">${fatherCount}</span>
                        </div>
                    `;
                })
                .join('');
            
            return `
                <section class="sm-ha-card" style="border-top-color: ${group.accent};">
                    <div class="sm-ha-card-header">
                        <span class="sm-ha-card-title" title="${esc(group.title)}">${esc(group.title)}</span>
                        <span class="sm-ha-col-label mother" title="${esc(motherLineLabel)}">${motherShort}</span>
                        <span class="sm-ha-col-label father" title="${esc(fatherLineLabel)}">${fatherShort}</span>
                    </div>
                    <div class="sm-ha-card-body">
                        ${rowsHTML}
                    </div>
                </section>
            `;
        }).join('');
        
        return `<div class="sm-ha-cards-grid">${cardsHTML}</div>`;
    }
    
    ensureHealthAnalysisStyles() {
        if (document.getElementById('smHealthAnalysisStyles')) return;
        
        const style = document.createElement('style');
        style.id = 'smHealthAnalysisStyles';
        style.textContent = `
            #healthAnalysisModalOverlay {
                position: fixed;
                inset: 0;
                background: rgba(0, 0, 0, 0.72);
                z-index: 1120;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 10px;
                overflow-y: auto;
                animation: smHaFadeIn 0.2s ease-out;
            }
            
            @keyframes smHaFadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            
            @keyframes smHaSlideUp {
                from {
                    opacity: 0;
                    transform: translateY(20px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
            .sm-ha-modal-container {
                background: #ffffff;
                border-radius: 12px;
                width: min(420px, 100%);
                max-height: 90vh;
                display: flex;
                flex-direction: column;
                overflow: hidden;
                box-shadow: 0 12px 36px rgba(0, 0, 0, 0.35);
                animation: smHaSlideUp 0.22s ease-out;
            }
            
            .sm-ha-header {
                background: linear-gradient(135deg, #0d9488 0%, #0284c7 100%);
                color: #ffffff;
                padding: 10px 16px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                flex-shrink: 0;
            }
            
            .sm-ha-title-wrap {
                display: flex;
                flex-direction: column;
                min-width: 0;
                flex: 1;
            }
            
            .sm-ha-title {
                margin: 0;
                font-size: 1.02rem;
                font-weight: 700;
                line-height: 1.25;
                display: flex;
                align-items: center;
                gap: 7px;
                color: #ffffff;
            }
            
            .sm-ha-subtitle {
                font-size: 0.78rem;
                color: rgba(255, 255, 255, 0.9);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                margin-top: 1px;
            }
            
            .sm-ha-btn-close {
                background: transparent;
                border: none;
                color: #ffffff;
                font-size: 1.25rem;
                line-height: 1;
                padding: 4px 6px;
                cursor: pointer;
                opacity: 0.9;
                border-radius: 6px;
                transition: opacity 0.15s, background 0.15s;
            }
            
            .sm-ha-btn-close:hover {
                opacity: 1;
                background: rgba(255, 255, 255, 0.18);
            }
            
            .sm-ha-body {
                padding: 12px;
                overflow-y: auto;
                flex: 1;
                min-height: 0;
                background: #ffffff;
            }
            
            .sm-ha-top-strip {
                display: flex;
                flex-direction: column;
                gap: 8px;
                margin-bottom: 10px;
            }
            
            .sm-ha-kpi-group {
                display: grid;
                grid-template-columns: repeat(3, minmax(0, 1fr));
                gap: 8px;
            }
            
            .sm-ha-kpi-group.cols-1 {
                grid-template-columns: minmax(0, 1fr);
            }
            
            .sm-ha-kpi-box {
                background: #f8f9fa;
                border: 1px solid #dee2e6;
                border-radius: 8px;
                padding: 6px 8px;
                text-align: center;
                display: flex;
                flex-direction: column;
                justify-content: center;
                min-width: 0;
            }
            
            .sm-ha-kpi-label {
                font-size: 0.68rem;
                font-weight: 600;
                color: #6c757d;
                line-height: 1.15;
                margin-bottom: 2px;
            }
            
            .sm-ha-kpi-value {
                font-size: 0.98rem;
                font-weight: 700;
                color: #212529;
                line-height: 1.2;
                font-variant-numeric: tabular-nums;
            }
            
            .sm-ha-summary-box {
                background: #eef6ff;
                border: 1px solid #cfe2ff;
                border-radius: 8px;
                padding: 6px 10px;
                display: flex;
                flex-direction: column;
                justify-content: center;
                gap: 2px;
                min-width: 0;
                font-size: 0.78rem;
                color: #084298;
            }
            
            .sm-ha-summary-title {
                font-weight: 700;
                display: flex;
                align-items: center;
                gap: 5px;
                line-height: 1.25;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            
            .sm-ha-summary-meta {
                display: flex;
                flex-wrap: wrap;
                gap: 8px;
                font-size: 0.74rem;
                color: #1f4f82;
            }
            
            .sm-ha-section-bar {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 8px;
                margin-bottom: 8px;
                padding-bottom: 4px;
                border-bottom: 2px solid #e9ecef;
                flex-wrap: wrap;
            }
            
            .sm-ha-section-title {
                margin: 0;
                font-size: 0.92rem;
                font-weight: 700;
                color: #343a40;
                display: flex;
                align-items: center;
                gap: 6px;
            }
            
            .sm-ha-line-legend {
                display: flex;
                align-items: center;
                gap: 10px;
                font-size: 0.73rem;
                font-weight: 600;
                color: #495057;
            }
            
            .sm-ha-legend-chip {
                display: inline-flex;
                align-items: center;
                gap: 4px;
            }
            
            .sm-ha-legend-badge {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                min-width: 18px;
                height: 18px;
                padding: 0 4px;
                border-radius: 4px;
                font-size: 0.68rem;
                font-weight: 700;
            }
            
            .sm-ha-legend-badge.mother {
                background: #fce4ec;
                color: #ad1457;
            }
            
            .sm-ha-legend-badge.father {
                background: #e3f2fd;
                color: #0d47a1;
            }
            
            .sm-ha-cards-grid {
                display: grid;
                grid-template-columns: 1fr;
                gap: 8px;
            }
            
            .sm-ha-card {
                background: #ffffff;
                border: 1px solid #dee2e6;
                border-top: 3px solid #6c757d;
                border-radius: 8px;
                overflow: hidden;
                display: flex;
                flex-direction: column;
                min-width: 0;
            }
            
            .sm-ha-card-header {
                background: #f8f9fa;
                border-bottom: 1px solid #e9ecef;
                padding: 4px 8px;
                display: grid;
                grid-template-columns: minmax(0, 1fr) 44px 44px;
                align-items: center;
                gap: 4px;
                font-size: 0.74rem;
                font-weight: 700;
                color: #212529;
            }
            
            .sm-ha-card-title {
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            
            .sm-ha-col-label {
                text-align: center;
                font-size: 0.68rem;
                font-weight: 700;
                border-radius: 4px;
                padding: 1px 0;
            }
            
            .sm-ha-col-label.mother {
                background: #fce4ec;
                color: #ad1457;
            }
            
            .sm-ha-col-label.father {
                background: #e3f2fd;
                color: #0d47a1;
            }
            
            .sm-ha-card-body {
                display: flex;
                flex-direction: column;
            }
            
            .sm-ha-card-row {
                display: grid;
                grid-template-columns: minmax(0, 1fr) 44px 44px;
                align-items: center;
                gap: 4px;
                padding: 2.5px 8px;
                border-bottom: 1px solid #f1f3f5;
                font-size: 0.74rem;
                line-height: 1.25;
            }
            
            .sm-ha-card-row:last-child {
                border-bottom: none;
            }
            
            .sm-ha-card-row.is-unknown {
                background: #fafbfc;
                color: #6c757d;
            }
            
            .sm-ha-row-label {
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            
            .sm-ha-count {
                text-align: center;
                font-variant-numeric: tabular-nums;
                font-weight: 600;
                border-radius: 4px;
                padding: 1px 4px;
                font-size: 0.73rem;
                color: #adb5bd;
            }
            
            .sm-ha-count.tone-good {
                background: #d1e7dd;
                color: #0f5132;
            }
            
            .sm-ha-count.tone-warn {
                background: #fff3cd;
                color: #664d03;
            }
            
            .sm-ha-count.tone-bad {
                background: #f8d7da;
                color: #842029;
            }
            
            .sm-ha-count.tone-unknown {
                background: #e9ecef;
                color: #495057;
            }
            
            .sm-ha-footer {
                background: #f8f9fa;
                border-top: 1px solid #dee2e6;
                padding: 8px 16px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 10px;
                flex-wrap: wrap;
                flex-shrink: 0;
            }
            
            .sm-ha-footer-totals {
                font-size: 0.76rem;
                color: #495057;
            }
            
            .sm-ha-footer .btn {
                min-width: 110px;
                padding: 5px 18px;
                font-size: 0.88rem;
            }
            
            .sm-ha-state-box {
                padding: 36px 16px;
                text-align: center;
            }
            
            @media (min-width: 768px) {
                .sm-ha-modal-container {
                    width: min(940px, 95vw);
                    max-height: 92vh;
                }
                
                .sm-ha-top-strip {
                    flex-direction: row;
                    align-items: stretch;
                }
                
                .sm-ha-kpi-group {
                    flex: 0 0 360px;
                }
                
                .sm-ha-kpi-group.cols-1 {
                    flex: 0 0 150px;
                }
                
                .sm-ha-summary-box {
                    flex: 1;
                }
                
                .sm-ha-cards-grid {
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 9px;
                }
            }
            
            @media (min-width: 1024px) {
                .sm-ha-modal-container {
                    width: min(1240px, 96vw);
                    max-height: 94vh;
                }
                
                .sm-ha-body {
                    padding: 10px 14px;
                }
                
                .sm-ha-kpi-group {
                    flex: 0 0 390px;
                }
                
                .sm-ha-kpi-group.cols-1 {
                    flex: 0 0 170px;
                }
                
                .sm-ha-cards-grid {
                    grid-template-columns: repeat(3, minmax(0, 1fr));
                    gap: 9px;
                }
                
                .sm-ha-card-header {
                    padding: 4px 9px;
                }
                
                .sm-ha-card-row {
                    padding: 2.5px 9px;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    closeHealthAnalysisModal() {
        this._activeHealthAnalysisRequestId = (this._activeHealthAnalysisRequestId || 0) + 1;
        const overlay = document.getElementById('healthAnalysisModalOverlay');
        if (overlay && overlay.parentNode) {
            overlay.parentNode.removeChild(overlay);
        }
    }
    
    async showHealthAnalysisModal(dogId, dogName = '') {
        this.ensureHealthAnalysisStyles();
        
        const existingOverlay = document.getElementById('healthAnalysisModalOverlay');
        if (existingOverlay && existingOverlay.parentNode) {
            existingOverlay.parentNode.removeChild(existingOverlay);
        }
        
        const requestId = (this._activeHealthAnalysisRequestId || 0) + 1;
        this._activeHealthAnalysisRequestId = requestId;
        
        const tf = this.translateWithFallback.bind(this);
        const esc = this.escapeHtml.bind(this);
        
        const titleLabel = tf('healthAnalysis', 'Gezondheidsanalyse', 'Health analysis', 'Gesundheitsanalyse');
        const loadingLabel = tf('loadingHealthAnalysis', 'Gezondheidsanalyse laden...', 'Loading health analysis...', 'Gesundheitsanalyse wird geladen...');
        const closeLabel = tf('closePopup', 'Sluiten', 'Close', 'Schließen');
        
        const overlay = document.createElement('div');
        overlay.id = 'healthAnalysisModalOverlay';
        overlay.innerHTML = `
            <div class="sm-ha-modal-container" role="dialog" aria-modal="true" aria-label="${esc(titleLabel)}">
                <div class="sm-ha-header">
                    <div class="sm-ha-title-wrap">
                        <h5 class="sm-ha-title">
                            <i class="bi bi-heart-pulse-fill"></i>
                            <span>${esc(titleLabel)}</span>
                        </h5>
                        <div class="sm-ha-subtitle">${esc(dogName || '')}</div>
                    </div>
                    <button type="button" class="sm-ha-btn-close health-analysis-modal-close" aria-label="${esc(closeLabel)}">
                        <i class="bi bi-x-lg"></i>
                    </button>
                </div>
                <div class="sm-ha-body" id="healthAnalysisModalBody">
                    <div class="sm-ha-state-box">
                        <div class="spinner-border text-info" role="status">
                            <span class="visually-hidden">${esc(loadingLabel)}</span>
                        </div>
                        <p class="mt-3 mb-0 text-muted">${esc(loadingLabel)}</p>
                    </div>
                </div>
                <div class="sm-ha-footer" id="healthAnalysisModalFooter">
                    <div class="sm-ha-footer-totals">&nbsp;</div>
                    <button type="button" class="btn btn-secondary health-analysis-modal-close">
                        <i class="bi bi-x-circle me-1"></i> ${esc(closeLabel)}
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(overlay);
        
        try {
            const dog = await this.getDogDetails(dogId);
            if (this._activeHealthAnalysisRequestId !== requestId) return;
            
            const bodyEl = document.getElementById('healthAnalysisModalBody');
            const footerEl = document.getElementById('healthAnalysisModalFooter');
            const subtitleEl = overlay.querySelector('.sm-ha-subtitle');
            
            if (!dog) {
                if (bodyEl) {
                    bodyEl.innerHTML = `
                        <div class="sm-ha-state-box text-danger">
                            <i class="bi bi-exclamation-triangle-fill fs-2"></i>
                            <p class="mt-2 mb-0">${esc(tf('healthAnalysisError', 'Fout bij laden gezondheidsanalyse', 'Error loading health analysis', 'Fehler beim Laden der Gesundheitsanalyse'))}</p>
                        </div>
                    `;
                }
                return;
            }
            
            const displayDogName = dog.naam ? `${dog.naam}${dog.kennelnaam ? ` (${dog.kennelnaam})` : ''}` : (dogName || '?');
            if (subtitleEl) {
                subtitleEl.textContent = displayDogName;
            }
            
            const analysis = await this.analyzeDogHealthInLine(dog);
            if (this._activeHealthAnalysisRequestId !== requestId) return;
            
            const motherTotal = analysis.motherLine.total;
            const fatherTotal = analysis.fatherLine.total;
            const motherLineLabel = tf('motherLine', 'Moederlijn', 'Mother line', 'Mutterlinie');
            const fatherLineLabel = tf('fatherLine', 'Vaderlijn', 'Father line', 'Vaterlinie');
            const motherShort = this.currentLang === 'en' ? 'Mo' : 'M';
            const fatherShort = this.currentLang === 'en' ? 'Fa' : 'V';
            const totalAncestorsLabel = tf('totalAncestors', 'Totaal voorouders', 'Total ancestors', 'Vorfahren gesamt');
            const unknownLabel = tf('unknown', 'Onbekend', 'Unknown', 'Unbekannt');
            
            const fatherLabel = analysis.father?.naam || unknownLabel;
            const motherLabel = analysis.mother?.naam || unknownLabel;
            const parentsSummary = `${fatherLabel} × ${motherLabel}`;
            
            const kpiHTML = `
                <div class="sm-ha-kpi-group">
                    <div class="sm-ha-kpi-box">
                        <div class="sm-ha-kpi-label">${esc(tf('coi6Gen', 'COI 6 Gen', 'COI 6 Gen', 'COI 6 Gen'))}</div>
                        <div class="sm-ha-kpi-value" id="smHaCoi6Value" style="color: ${analysis.coi ? this.getCOIColor(analysis.coi.coi6Gen) : '#6c757d'} !important;">${analysis.coi ? `${esc(analysis.coi.coi6Gen)}%` : '...'}</div>
                    </div>
                    <div class="sm-ha-kpi-box">
                        <div class="sm-ha-kpi-label">${esc(tf('coiAllGen', 'COI Alle Gen', 'COI All Gen', 'COI Alle Gen'))}</div>
                        <div class="sm-ha-kpi-value" id="smHaCoiAllValue" style="color: ${analysis.coi ? '#212529' : '#6c757d'};">${analysis.coi ? `${esc(analysis.coi.coiAllGen)}%` : '...'}</div>
                    </div>
                    <div class="sm-ha-kpi-box"${analysis.avk.avkTotal > 0 ? ` title="${esc(analysis.avk.avkUnique)}/${esc(analysis.avk.avkTotal)}"` : ''}>
                        <div class="sm-ha-kpi-label">${esc(tf('avk6Gen', 'AVK 6 Gen', 'AVK 6 Gen', 'AVK 6 Gen'))}</div>
                        <div class="sm-ha-kpi-value">${esc(analysis.avk.avk6Gen)}%</div>
                    </div>
                </div>
            `;
            
            const noAncestorsBanner = (motherTotal === 0 && fatherTotal === 0) ? `
                <div class="alert alert-light border small text-muted py-2 px-3 mb-2">
                    <i class="bi bi-info-circle me-1"></i>
                    ${esc(tf('noAncestorsFound', 'Geen voorouders gevonden voor deze hond', 'No ancestors found for this dog', 'Keine Vorfahren für diesen Hund gefunden'))}
                </div>
            ` : '';
            
            if (bodyEl) {
                bodyEl.innerHTML = `
                    <div class="sm-ha-top-strip">
                        ${kpiHTML}
                        <div class="sm-ha-summary-box">
                            <div class="sm-ha-summary-title">
                                <i class="bi bi-diagram-3"></i>
                                <span>${esc(parentsSummary)}</span>
                            </div>
                            <div class="sm-ha-summary-meta">
                                <span>${esc(totalAncestorsLabel)} (6 gen): <strong>${esc(motherLineLabel)}: ${motherTotal}</strong> · <strong>${esc(fatherLineLabel)}: ${fatherTotal}</strong></span>
                            </div>
                        </div>
                    </div>
                    ${noAncestorsBanner}
                    <div class="sm-ha-section-bar">
                        <h6 class="sm-ha-section-title">
                            <i class="bi bi-heart-pulse text-danger"></i>
                            <span>${esc(tf('healthInLine', 'Gezondheid in de lijn (6 generaties)', 'Health in the line (6 generations)', 'Gesundheit in der Linie (6 Generationen)'))}</span>
                        </h6>
                        <div class="sm-ha-line-legend">
                            <span class="sm-ha-legend-chip">
                                <span class="sm-ha-legend-badge mother">${motherShort}</span>
                                <span>${esc(motherLineLabel)} (${motherTotal})</span>
                            </span>
                            <span class="sm-ha-legend-chip">
                                <span class="sm-ha-legend-badge father">${fatherShort}</span>
                                <span>${esc(fatherLineLabel)} (${fatherTotal})</span>
                            </span>
                        </div>
                    </div>
                    ${this.generateHealthAnalysisHTML(analysis)}
                `;
            }
            
            if (footerEl) {
                footerEl.innerHTML = `
                    <div class="sm-ha-footer-totals">
                        ${esc(totalAncestorsLabel)}: <strong>${esc(motherLineLabel)} ${motherTotal}</strong> · <strong>${esc(fatherLineLabel)} ${fatherTotal}</strong>
                    </div>
                    <button type="button" class="btn btn-secondary health-analysis-modal-close">
                        <i class="bi bi-x-circle me-1"></i> ${esc(closeLabel)}
                    </button>
                `;
            }
            
            if (!analysis.coi) {
                this.calculateCOIAsync(dog).then(coiResult => {
                    if (this._activeHealthAnalysisRequestId !== requestId) return;
                    const coi6El = document.getElementById('smHaCoi6Value');
                    const coiAllEl = document.getElementById('smHaCoiAllValue');
                    if (coiResult) {
                        if (coi6El) {
                            coi6El.textContent = `${coiResult.coi6Gen}%`;
                            coi6El.style.color = this.getCOIColor(coiResult.coi6Gen);
                        }
                        if (coiAllEl) {
                            coiAllEl.textContent = `${coiResult.coiAllGen}%`;
                            coiAllEl.style.color = '#212529';
                        }
                    } else {
                        if (coi6El) coi6El.textContent = '-';
                        if (coiAllEl) coiAllEl.textContent = '-';
                    }
                });
            }
        } catch (error) {
            if (this._activeHealthAnalysisRequestId !== requestId) return;
            console.error('SearchManager: Fout bij laden gezondheidsanalyse:', error);
            const bodyEl = document.getElementById('healthAnalysisModalBody');
            if (bodyEl) {
                bodyEl.innerHTML = `
                    <div class="sm-ha-state-box text-danger">
                        <i class="bi bi-exclamation-triangle-fill fs-2"></i>
                        <p class="mt-2 mb-0">${esc(tf('healthAnalysisError', 'Fout bij laden gezondheidsanalyse', 'Error loading health analysis', 'Fehler beim Laden der Gesundheitsanalyse'))}: ${esc(error.message || '')}</p>
                    </div>
                `;
            }
        }
    }
    
    showProgress(message) {
        if (window.uiHandler && window.uiHandler.showProgress) {
            window.uiHandler.showProgress(message);
        } else {
            console.log('SearchManager Progress:', message);
        }
    }
    
    hideProgress() {
        if (window.uiHandler && window.uiHandler.hideProgress) {
            window.uiHandler.hideProgress();
        } else {
            console.log('SearchManager: Progress hidden');
        }
    }
    
    showError(message) {
        if (window.uiHandler && window.uiHandler.showError) {
            window.uiHandler.showError(message);
        } else {
            console.error('SearchManager Error:', message);
            alert(message);
        }
    }
    
    showSuccess(message) {
        if (window.uiHandler && window.uiHandler.showSuccess) {
            window.uiHandler.showSuccess(message);
        } else {
            console.log('SearchManager Success:', message);
        }
    }

    /* =====================================================================
     * INGEBOUWDE NAKOMELINGEN- EN BROERS/ZUSSEN-OVERZICHTEN (MET ALLE GEZONDHEIDSINFO)
     * Compact lettertype zodat de popup niet groter wordt.
     * ===================================================================== */

    hasHealthValue(value) {
        return value !== null && value !== undefined && String(value).trim() !== '';
    }

    formatCompactHealthValue(value) {
        if (!this.hasHealthValue(value)) return '';
        return this.escapeHtml(String(value).trim());
    }

    formatCompactHealthWithNote(value, note) {
        const main = this.formatCompactHealthValue(value);
        const cleanNote = this.hasHealthValue(note) ? String(note).trim() : '';
        if (!main && !cleanNote) return '';
        if (!cleanNote) return main;
        const escapedNote = this.escapeHtml(cleanNote);
        return `${main ? `<div>${main}</div>` : ''}<span class="sm-os-health-note" title="${escapedNote}">${escapedNote}</span>`;
    }

    formatCompactHcPeValue(value, type) {
        if (!this.hasHealthValue(value)) return '';
        const raw = String(value).trim();
        const normalized = raw.toLowerCase();
        if (normalized === 'onbekend' || normalized === 'unknown' || normalized === 'unbekannt') {
            return '';
        }
        if (normalized === 'vrij' || normalized === 'clear' || normalized === 'free' || normalized === 'frei') {
            return this.escapeHtml(this.translateWithFallback(type === 'hc' ? 'hcFree' : 'peFree', 'Vrij', 'Clear', 'Frei'));
        }
        if (normalized === 'drager' || normalized === 'carrier' || normalized === 'träger' || normalized === 'traeger') {
            return this.escapeHtml(this.translateWithFallback(type === 'hc' ? 'hcCarrier' : 'peCarrier', 'Drager', 'Carrier', 'Träger'));
        }
        if (normalized === 'lijder' || normalized === 'affected' || normalized === 'betroffen') {
            return this.escapeHtml(this.translateWithFallback(type === 'hc' ? 'hcAffected' : 'peAffected', 'Lijder', 'Affected', 'Betroffen'));
        }
        return this.escapeHtml(raw);
    }

    getOffspringHealthColumns() {
        return 'id, naam, kennelnaam, stamboomnr, ras, geslacht, geboortedatum, vader_id, moeder_id, heupdysplasie, elleboogdysplasie, patella, ogen, ogenverklaring, dandyWalker, LUW, schildklier, schildklierverklaring, HC, PE, opmerkingen';
    }

    addOffspringCompactStyles() {
        if (document.getElementById('searchmanager-offspring-compact-styles')) return;
        const style = document.createElement('style');
        style.id = 'searchmanager-offspring-compact-styles';
        style.textContent = `
            #offspringModalOverlay .offspring-stats .alert,
            #siblingsModalOverlay .siblings-stats .alert {
                padding: 0.45rem 0.75rem;
                margin-bottom: 0;
                font-size: 0.78rem;
            }

            #offspringModalOverlay .offspring-stats,
            #siblingsModalOverlay .siblings-stats {
                margin-bottom: 0.65rem !important;
            }

            #offspringModalOverlay .offspring-list-container h6,
            #siblingsModalOverlay .siblings-list-container h6 {
                font-size: 0.82rem;
                margin-bottom: 0.4rem !important;
            }

            #offspringModalOverlay .sm-os-table,
            #siblingsModalOverlay .sm-os-table {
                width: 100%;
                font-size: 0.71rem;
                line-height: 1.2;
                margin-bottom: 0;
            }

            #offspringModalOverlay .sm-os-table thead th,
            #siblingsModalOverlay .sm-os-table thead th {
                font-size: 0.67rem;
                font-weight: 700;
                padding: 0.3rem 0.32rem;
                white-space: nowrap;
                vertical-align: middle;
                border-bottom-width: 1px;
            }

            #offspringModalOverlay .sm-os-table tbody td,
            #siblingsModalOverlay .sm-os-table tbody td {
                padding: 0.25rem 0.32rem;
                vertical-align: middle;
            }

            #offspringModalOverlay .sm-os-table tbody tr,
            #siblingsModalOverlay .sm-os-table tbody tr {
                cursor: pointer;
            }

            #offspringModalOverlay .sm-os-table code,
            #siblingsModalOverlay .sm-os-table code {
                font-size: 0.65rem;
                white-space: nowrap;
            }

            #offspringModalOverlay .sm-os-table .badge,
            #siblingsModalOverlay .sm-os-table .badge {
                font-size: 0.6rem;
                padding: 0.18em 0.4em;
                font-weight: 600;
            }

            #offspringModalOverlay .sm-os-health,
            #siblingsModalOverlay .sm-os-health {
                text-align: center;
                font-size: 0.66rem;
                max-width: 88px;
                word-break: break-word;
            }

            #offspringModalOverlay .sm-os-year,
            #siblingsModalOverlay .sm-os-year {
                text-align: center;
                white-space: nowrap;
            }

            #offspringModalOverlay .sm-os-subtext,
            #siblingsModalOverlay .sm-os-subtext {
                font-size: 0.63rem;
                line-height: 1.15;
            }

            #offspringModalOverlay .sm-os-health-note,
            #siblingsModalOverlay .sm-os-health-note {
                display: block;
                font-size: 0.58rem;
                font-style: italic;
                color: #6c757d;
                max-width: 86px;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
                margin: 0 auto;
            }

            #offspringModalOverlay .sm-os-hint,
            #siblingsModalOverlay .sm-os-hint {
                font-size: 0.72rem;
            }

            @media (max-width: 1200px) {
                #offspringModalOverlay .sm-os-table,
                #siblingsModalOverlay .sm-os-table {
                    font-size: 0.66rem;
                }

                #offspringModalOverlay .sm-os-table thead th,
                #siblingsModalOverlay .sm-os-table thead th {
                    font-size: 0.62rem;
                    padding: 0.25rem 0.25rem;
                }

                #offspringModalOverlay .sm-os-table tbody td,
                #siblingsModalOverlay .sm-os-table tbody td {
                    padding: 0.2rem 0.25rem;
                }
            }

            @media (max-width: 768px) {
                #offspringModalOverlay .sm-os-table,
                #siblingsModalOverlay .sm-os-table {
                    min-width: 920px;
                    font-size: 0.67rem;
                }
            }
        `;
        document.head.appendChild(style);
    }

    closeOffspringModal() {
        const overlay = document.getElementById('offspringModalOverlay');
        if (!overlay) return;
        overlay.style.display = 'none';
        setTimeout(() => {
            if (overlay.parentNode) {
                overlay.parentNode.removeChild(overlay);
            }
            this.currentOffspringModalDogId = null;
            this.currentOffspringModalDogName = null;
        }, 300);
    }

    closeSiblingsModal() {
        const overlay = document.getElementById('siblingsModalOverlay');
        if (!overlay) return;
        overlay.style.display = 'none';
        setTimeout(() => {
            if (overlay.parentNode) {
                overlay.parentNode.removeChild(overlay);
            }
            this.currentSiblingsModalDogId = null;
            this.currentSiblingsModalDogName = null;
        }, 300);
    }

    async hasRemarksOrPrivateInfoForRow(dog) {
        const tooltips = [];
        if (dog.opmerkingen && String(dog.opmerkingen).trim() !== '') {
            tooltips.push(this.translateWithFallback('hasRemarks', 'Opmerkingen aanwezig', 'Remarks available', 'Bemerkungen verfügbar'));
        }
        if (dog.stamboomnr) {
            let hasPrivate = false;
            if (this.dogPrivateInfoCheckCache.has(dog.stamboomnr)) {
                hasPrivate = this.dogPrivateInfoCheckCache.get(dog.stamboomnr);
            } else {
                const notes = await this.getPrivateInfoForDog(dog.stamboomnr);
                hasPrivate = notes !== null && String(notes).trim() !== '';
                this.dogPrivateInfoCheckCache.set(dog.stamboomnr, hasPrivate);
            }
            if (hasPrivate) {
                tooltips.push(this.translateWithFallback('hasPrivateInfo', 'Privé informatie aanwezig', 'Private information available', 'Private Informationen verfügbar'));
            }
        }
        return {
            hasInfo: tooltips.length > 0,
            tooltip: tooltips.join(', ')
        };
    }

    async getOffspringCount(dogId) {
        if (!dogId || dogId === 0) return 0;
        if (this.dogOffspringCache.has(dogId)) {
            return this.dogOffspringCache.get(dogId).length;
        }
        try {
            const { count, error } = await window.supabase
                .from('honden')
                .select('*', { count: 'exact', head: true })
                .or(`vader_id.eq.${dogId},moeder_id.eq.${dogId}`);
            if (error) {
                console.error('Fout bij tellen nakomelingen:', error);
                return 0;
            }
            return count || 0;
        } catch (error) {
            console.error('Fout bij tellen nakomelingen:', error);
            return 0;
        }
    }

    async getSiblingsCount(dogId) {
        if (!dogId || dogId === 0) return 0;
        if (this.dogSiblingsCache.has(dogId)) {
            return this.dogSiblingsCache.get(dogId).length;
        }
        try {
            const dog = await this.getDogDetails(dogId);
            if (!dog) return 0;
            const fatherId = dog.vader_id;
            const motherId = dog.moeder_id;
            if (!fatherId && !motherId) return 0;

            let query = window.supabase
                .from('honden')
                .select('*', { count: 'exact', head: true });
            if (fatherId && motherId) {
                query = query.or(`vader_id.eq.${fatherId},moeder_id.eq.${motherId}`);
            } else if (fatherId) {
                query = query.eq('vader_id', fatherId);
            } else {
                query = query.eq('moeder_id', motherId);
            }

            const { count, error } = await query;
            if (error) {
                console.error('Fout bij tellen broers/zussen:', error);
                return 0;
            }
            return Math.max(0, (count || 0) - 1);
        } catch (error) {
            console.error('Fout bij tellen broers/zussen:', error);
            return 0;
        }
    }

    async getDogOffspring(dogId) {
        if (!dogId || dogId === 0) return [];
        if (this.dogOffspringCache.has(dogId)) {
            return this.dogOffspringCache.get(dogId);
        }
        try {
            let { data: offspringRows, error } = await window.supabase
                .from('honden')
                .select(this.getOffspringHealthColumns())
                .or(`vader_id.eq.${dogId},moeder_id.eq.${dogId}`);

            if (error) {
                console.warn('SearchManager: fallback naar * bij ophalen nakomelingen:', error);
                ({ data: offspringRows, error } = await window.supabase
                    .from('honden')
                    .select('*')
                    .or(`vader_id.eq.${dogId},moeder_id.eq.${dogId}`));
            }
            if (error) {
                console.error('Fout bij ophalen nakomelingen:', error);
                return [];
            }
            if (!offspringRows || offspringRows.length === 0) {
                this.dogOffspringCache.set(dogId, []);
                return [];
            }

            const unknownLabel = this.translateWithFallback('parentsUnknown', 'Onbekend', 'Unknown', 'Unbekannt');
            const withParents = await Promise.all(offspringRows.map(async (puppy) => {
                let fatherInfo = { id: null, naam: unknownLabel, stamboomnr: '', kennelnaam: '' };
                let motherInfo = { id: null, naam: unknownLabel, stamboomnr: '', kennelnaam: '' };

                if (puppy.vader_id) {
                    const father = await this.getDogDetails(puppy.vader_id);
                    if (father) {
                        fatherInfo = {
                            id: father.id,
                            naam: father.naam || unknownLabel,
                            stamboomnr: father.stamboomnr || '',
                            kennelnaam: father.kennelnaam || ''
                        };
                    }
                }
                if (puppy.moeder_id) {
                    const mother = await this.getDogDetails(puppy.moeder_id);
                    if (mother) {
                        motherInfo = {
                            id: mother.id,
                            naam: mother.naam || unknownLabel,
                            stamboomnr: mother.stamboomnr || '',
                            kennelnaam: mother.kennelnaam || ''
                        };
                    }
                }

                const infoStatus = await this.hasRemarksOrPrivateInfoForRow(puppy);
                return {
                    ...puppy,
                    fatherInfo,
                    motherInfo,
                    hasInfoIcon: infoStatus.hasInfo,
                    infoTooltip: infoStatus.tooltip
                };
            }));

            withParents.sort((a, b) => {
                const dateA = a.geboortedatum ? new Date(a.geboortedatum) : new Date(0);
                const dateB = b.geboortedatum ? new Date(b.geboortedatum) : new Date(0);
                return dateB - dateA;
            });

            this.dogOffspringCache.set(dogId, withParents);
            return withParents;
        } catch (error) {
            console.error('Fout bij ophalen nakomelingen voor hond:', dogId, error);
            return [];
        }
    }

    async getDogSiblings(dogId) {
        if (!dogId || dogId === 0) return [];
        if (this.dogSiblingsCache.has(dogId)) {
            return this.dogSiblingsCache.get(dogId);
        }
        try {
            const dog = await this.getDogDetails(dogId);
            if (!dog) return [];
            const fatherId = dog.vader_id;
            const motherId = dog.moeder_id;
            if (!fatherId && !motherId) {
                this.dogSiblingsCache.set(dogId, []);
                return [];
            }

            const buildQuery = (columns) => {
                let q = window.supabase.from('honden').select(columns);
                if (fatherId && motherId) {
                    q = q.or(`vader_id.eq.${fatherId},moeder_id.eq.${motherId}`);
                } else if (fatherId) {
                    q = q.eq('vader_id', fatherId);
                } else {
                    q = q.eq('moeder_id', motherId);
                }
                return q;
            };

            let { data: siblingRows, error } = await buildQuery(this.getOffspringHealthColumns());
            if (error) {
                console.warn('SearchManager: fallback naar * bij ophalen broers/zussen:', error);
                ({ data: siblingRows, error } = await buildQuery('*'));
            }
            if (error) {
                console.error('Fout bij ophalen broers/zussen:', error);
                return [];
            }
            if (!siblingRows || siblingRows.length === 0) {
                this.dogSiblingsCache.set(dogId, []);
                return [];
            }

            const filtered = siblingRows.filter(s => Number(s.id) !== Number(dogId));
            const unknownLabel = this.translateWithFallback('parentsUnknown', 'Onbekend', 'Unknown', 'Unbekannt');
            const withParents = await Promise.all(filtered.map(async (sibling) => {
                const sameFather = fatherId && Number(sibling.vader_id) === Number(fatherId);
                const sameMother = motherId && Number(sibling.moeder_id) === Number(motherId);
                const siblingType = (sameFather && sameMother) ? 'full' : 'half';

                let fatherInfo = { id: null, naam: unknownLabel, stamboomnr: '', kennelnaam: '' };
                let motherInfo = { id: null, naam: unknownLabel, stamboomnr: '', kennelnaam: '' };

                if (sibling.vader_id) {
                    const father = await this.getDogDetails(sibling.vader_id);
                    if (father) {
                        fatherInfo = {
                            id: father.id,
                            naam: father.naam || unknownLabel,
                            stamboomnr: father.stamboomnr || '',
                            kennelnaam: father.kennelnaam || ''
                        };
                    }
                }
                if (sibling.moeder_id) {
                    const mother = await this.getDogDetails(sibling.moeder_id);
                    if (mother) {
                        motherInfo = {
                            id: mother.id,
                            naam: mother.naam || unknownLabel,
                            stamboomnr: mother.stamboomnr || '',
                            kennelnaam: mother.kennelnaam || ''
                        };
                    }
                }

                const infoStatus = await this.hasRemarksOrPrivateInfoForRow(sibling);
                return {
                    ...sibling,
                    siblingType,
                    fatherInfo,
                    motherInfo,
                    sortOrder: siblingType === 'full' ? 0 : 1,
                    hasInfoIcon: infoStatus.hasInfo,
                    infoTooltip: infoStatus.tooltip
                };
            }));

            withParents.sort((a, b) => {
                if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
                const dateA = a.geboortedatum ? new Date(a.geboortedatum) : new Date(0);
                const dateB = b.geboortedatum ? new Date(b.geboortedatum) : new Date(0);
                return dateA - dateB;
            });

            this.dogSiblingsCache.set(dogId, withParents);
            return withParents;
        } catch (error) {
            console.error('Fout bij ophalen broers/zussen voor hond:', dogId, error);
            return [];
        }
    }

    renderOffspringHealthHeaders() {
        const tf = (k, nl, en, de) => this.escapeHtml(this.translateWithFallback(k, nl, en, de));
        return `
            <th scope="col" class="text-center" title="${tf('hipDysplasia', 'Heupdysplasie', 'Hip Dysplasia', 'Hüftdysplasie')}">HD</th>
            <th scope="col" class="text-center" title="${tf('elbowDysplasia', 'Elleboogdysplasie', 'Elbow Dysplasia', 'Ellbogendysplasie')}">ED</th>
            <th scope="col" class="text-center" title="${tf('patellaLuxation', 'Patella Luxatie', 'Patella Luxation', 'Patella Luxation')}">PL</th>
            <th scope="col" class="text-center" title="${tf('eyes', 'Ogen', 'Eyes', 'Augen')}">${tf('colEyes', 'Ogen', 'Eyes', 'Augen')}</th>
            <th scope="col" class="text-center" title="${tf('dandyWalker', 'Dandy Walker Malformation', 'Dandy Walker Malformation', 'Dandy Walker Malformation')}">DWLM</th>
            <th scope="col" class="text-center" title="${tf('luw', 'LÜW/LTV', 'LÜW/LTV', 'LÜW/LTV')}">LÜW</th>
            <th scope="col" class="text-center" title="${tf('thyroid', 'Schildklier', 'Thyroid', 'Schilddrüse')}">${tf('colThyroid', 'Schildkl.', 'Thyroid', 'Schilddr.')}</th>
            <th scope="col" class="text-center" title="${tf('hypercholestrolmia', 'Hypercholestrolmia', 'Hypercholestrolmia', 'Hypercholestrolmia')}">HC</th>
            <th scope="col" class="text-center" title="${tf('polioencephalopathyPE', 'Polioencephalopathy-PE', 'Polioencephalopathy-PE', 'Polioencephalopathy-PE')}">PE</th>
        `;
    }

    renderOffspringHealthCells(dog) {
        const luwValue = this.hasHealthValue(dog.LUW) ? dog.LUW : (this.hasHealthValue(dog.luw) ? dog.luw : '');
        const hcValue = this.hasHealthValue(dog.HC) ? dog.HC : (this.hasHealthValue(dog.hc) ? dog.hc : '');
        const peValue = this.hasHealthValue(dog.PE) ? dog.PE : (this.hasHealthValue(dog.pe) ? dog.pe : '');
        const eyesNote = this.hasHealthValue(dog.ogenverklaring) ? dog.ogenverklaring : '';
        const thyroidNote = this.hasHealthValue(dog.schildklierverklaring) ? dog.schildklierverklaring : '';

        return `
            <td class="sm-os-health">${this.formatCompactHealthValue(dog.heupdysplasie)}</td>
            <td class="sm-os-health">${this.formatCompactHealthValue(dog.elleboogdysplasie)}</td>
            <td class="sm-os-health">${this.formatCompactHealthValue(dog.patella)}</td>
            <td class="sm-os-health">${this.formatCompactHealthWithNote(dog.ogen, eyesNote)}</td>
            <td class="sm-os-health">${this.formatCompactHealthValue(dog.dandyWalker)}</td>
            <td class="sm-os-health">${this.formatCompactHealthValue(luwValue)}</td>
            <td class="sm-os-health">${this.formatCompactHealthWithNote(dog.schildklier, thyroidNote)}</td>
            <td class="sm-os-health">${this.formatCompactHcPeValue(hcValue, 'hc')}</td>
            <td class="sm-os-health">${this.formatCompactHcPeValue(peValue, 'pe')}</td>
        `;
    }

    async showOffspringModal(dogId, dogName = '') {
        this.addOffspringCompactStyles();
        const existingOverlay = document.getElementById('offspringModalOverlay');
        if (existingOverlay) {
            existingOverlay.remove();
        }

        this.currentOffspringModalDogId = dogId;
        this.currentOffspringModalDogName = dogName;

        const title = this.translateWithFallback('offspringModalTitle', 'Nakomelingen van {name}', 'Offspring of {name}', 'Nachkommen von {name}').replace('{name}', dogName);
        const loadingText = this.translateWithFallback('loadingOffspring', 'Nakomelingen laden...', 'Loading offspring...', 'Nachkommen werden geladen...');
        const closeText = this.translateWithFallback('close', 'Sluiten', 'Close', 'Schließen');

        const overlayHTML = `
            <div class="modal-overlay offspring-modal-overlay" id="offspringModalOverlay" style="display: flex;">
                <div class="modal-container offspring-modal-container" style="width: 95%; max-width: 1600px;">
                    <div class="modal-header offspring-modal-header">
                        <h5 class="modal-title offspring-modal-title">
                            <i class="bi bi-people-fill me-2"></i> ${this.escapeHtml(title)}
                        </h5>
                        <button type="button" class="btn-close btn-close-white offspring-modal-close" aria-label="${this.escapeHtml(closeText)}"></button>
                    </div>
                    <div class="modal-body offspring-modal-body" id="offspringModalContent">
                        <div class="text-center py-4">
                            <div class="spinner-border text-primary" role="status">
                                <span class="visually-hidden">${this.escapeHtml(loadingText)}</span>
                            </div>
                            <p class="mt-3">${this.escapeHtml(loadingText)}</p>
                        </div>
                    </div>
                    <div class="modal-footer offspring-modal-footer">
                        <button type="button" class="btn btn-secondary offspring-modal-close">
                            <i class="bi bi-x-lg me-1"></i> ${this.escapeHtml(closeText)}
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', overlayHTML);
        await this.loadAndDisplayOffspring(dogId, dogName);
    }

    async showSiblingsModal(dogId, dogName = '') {
        this.addOffspringCompactStyles();
        const existingOverlay = document.getElementById('siblingsModalOverlay');
        if (existingOverlay) {
            existingOverlay.remove();
        }

        this.currentSiblingsModalDogId = dogId;
        this.currentSiblingsModalDogName = dogName;

        const title = this.translateWithFallback('siblingsModalTitle', 'Broers en zussen van {name}', 'Siblings of {name}', 'Geschwister von {name}').replace('{name}', dogName);
        const loadingText = this.translateWithFallback('loadingSiblings', 'Broers en zussen laden...', 'Loading siblings...', 'Geschwister werden geladen...');
        const closeText = this.translateWithFallback('close', 'Sluiten', 'Close', 'Schließen');

        const overlayHTML = `
            <div class="modal-overlay siblings-modal-overlay" id="siblingsModalOverlay" style="display: flex;">
                <div class="modal-container siblings-modal-container" style="width: 95%; max-width: 1600px;">
                    <div class="modal-header siblings-modal-header">
                        <h5 class="modal-title siblings-modal-title">
                            <i class="bi bi-people me-2"></i> ${this.escapeHtml(title)}
                        </h5>
                        <button type="button" class="btn-close btn-close-white siblings-modal-close" aria-label="${this.escapeHtml(closeText)}"></button>
                    </div>
                    <div class="modal-body siblings-modal-body" id="siblingsModalContent">
                        <div class="text-center py-4">
                            <div class="spinner-border text-primary" role="status">
                                <span class="visually-hidden">${this.escapeHtml(loadingText)}</span>
                            </div>
                            <p class="mt-3">${this.escapeHtml(loadingText)}</p>
                        </div>
                    </div>
                    <div class="modal-footer siblings-modal-footer">
                        <button type="button" class="btn btn-secondary siblings-modal-close">
                            <i class="bi bi-x-lg me-1"></i> ${this.escapeHtml(closeText)}
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', overlayHTML);
        await this.loadAndDisplaySiblings(dogId, dogName);
    }

    async loadAndDisplayOffspring(dogId, dogName) {
        const contentDiv = document.getElementById('offspringModalContent');
        if (!contentDiv) return;

        try {
            const offspring = await this.getDogOffspring(dogId);
            const count = offspring.length;

            if (count === 0) {
                const emptyText = this.translateWithFallback('noOffspring', 'Geen nakomelingen gevonden', 'No offspring found', 'Keine Nachkommen gefunden');
                contentDiv.innerHTML = `
                    <div class="text-center py-5">
                        <i class="bi bi-people display-1 text-muted opacity-50"></i>
                        <p class="mt-3 text-muted">${this.escapeHtml(emptyText)}</p>
                    </div>
                `;
                return;
            }

            const tf = (k, nl, en, de) => this.escapeHtml(this.translateWithFallback(k, nl, en, de));
            let html = `
                <div class="offspring-stats mb-3">
                    <div class="alert alert-info">
                        <i class="bi bi-info-circle me-2"></i>
                        ${tf('totalOffspring', 'Totaal aantal', 'Total', 'Gesamtzahl')}: <strong>${count}</strong>
                    </div>
                </div>
                <div class="offspring-list-container">
                    <h6 class="mb-2">
                        <i class="bi bi-list-ul me-2"></i> ${tf('offspringList', 'Lijst van nakomelingen', 'List of offspring', 'Liste der Nachkommen')}
                    </h6>
                    <div class="table-responsive">
                        <table class="table table-hover table-sm sm-os-table">
                            <thead class="table-light">
                                <tr>
                                    <th scope="col">#</th>
                                    <th scope="col">${tf('dogName', 'Naam hond', 'Dog name', 'Hundename')}</th>
                                    <th scope="col">${tf('fatherColumn', 'Vader', 'Father', 'Vater')}</th>
                                    <th scope="col">${tf('motherColumn', 'Moeder', 'Mother', 'Mutter')}</th>
                                    <th scope="col">${tf('pedigreeNumberShort', 'Stamboomn.', 'Pedigree nr.', 'Stammb.-Nr.')}</th>
                                    ${this.renderOffspringHealthHeaders()}
                                    <th scope="col" class="text-center">${tf('birthYearShort', 'Jaar', 'Year', 'Jahr')}</th>
                                </tr>
                            </thead>
                            <tbody>
            `;

            offspring.forEach((puppy, index) => {
                const birthYear = puppy.geboortedatum ? new Date(puppy.geboortedatum).getFullYear() : '?';
                const fatherDisplay = puppy.fatherInfo.kennelnaam ? `${puppy.fatherInfo.naam} (${puppy.fatherInfo.kennelnaam})` : puppy.fatherInfo.naam;
                const motherDisplay = puppy.motherInfo.kennelnaam ? `${puppy.motherInfo.naam} (${puppy.motherInfo.kennelnaam})` : puppy.motherInfo.naam;
                const kennelDisplay = puppy.kennelnaam ? this.escapeHtml(puppy.kennelnaam) : '';
                const infoIcon = puppy.hasInfoIcon
                    ? `<span class="text-danger ms-1" style="cursor: help;" title="${this.escapeHtml(puppy.infoTooltip)}"><i class="bi bi-exclamation-triangle-fill"></i></span>`
                    : '';

                html += `
                    <tr class="offspring-row" data-dog-id="${puppy.id}" data-dog-name="${this.escapeHtml(puppy.naam || '')}">
                        <td class="text-muted">${index + 1}</td>
                        <td>
                            <strong class="text-primary">${this.escapeHtml(puppy.naam || this.translateWithFallback('unknown', 'Onbekend', 'Unknown', 'Unbekannt'))}</strong>
                            ${kennelDisplay ? `<br><span class="text-muted sm-os-subtext">${kennelDisplay}${infoIcon}</span>` : (infoIcon ? `<br><span class="text-muted sm-os-subtext">${infoIcon}</span>` : '')}
                        </td>
                        <td>${this.escapeHtml(fatherDisplay)}</td>
                        <td>${this.escapeHtml(motherDisplay)}</td>
                        <td><code>${this.escapeHtml(puppy.stamboomnr || '')}</code></td>
                        ${this.renderOffspringHealthCells(puppy)}
                        <td class="sm-os-year">${birthYear}</td>
                    </tr>
                `;
            });

            html += `
                            </tbody>
                        </table>
                    </div>
                </div>
                <div class="mt-3 text-center sm-os-hint">
                    <small class="text-muted">
                        <i class="bi bi-info-circle me-1"></i>
                        ${tf('viewDogDetailsHint', 'Klik op een rij voor alle details', 'Click a row to view dog details', 'Zeile anklicken für alle Details')}
                    </small>
                </div>
            `;

            contentDiv.innerHTML = html;

            contentDiv.querySelectorAll('.offspring-row').forEach(row => {
                row.addEventListener('click', () => {
                    const puppyId = parseInt(row.getAttribute('data-dog-id'), 10);
                    const puppyName = row.getAttribute('data-dog-name') || '';
                    const overlay = document.getElementById('offspringModalOverlay');
                    if (overlay) overlay.style.display = 'none';
                    this.showDogDetailsModal(puppyId, puppyName, 'offspring');
                });
            });
        } catch (error) {
            console.error('Fout bij laden nakomelingen:', error);
            contentDiv.innerHTML = `
                <div class="alert alert-danger">
                    <i class="bi bi-exclamation-triangle me-2"></i>
                    Fout bij laden nakomelingen: ${this.escapeHtml(error.message || '')}
                </div>
            `;
        }
    }

    async loadAndDisplaySiblings(dogId, dogName) {
        const contentDiv = document.getElementById('siblingsModalContent');
        if (!contentDiv) return;

        try {
            const siblings = await this.getDogSiblings(dogId);
            const count = siblings.length;

            if (count === 0) {
                const emptyText = this.translateWithFallback('noSiblings', 'Geen broers of zussen gevonden', 'No siblings found', 'Keine Geschwister gefunden');
                contentDiv.innerHTML = `
                    <div class="text-center py-5">
                        <i class="bi bi-people display-1 text-muted opacity-50"></i>
                        <p class="mt-3 text-muted">${this.escapeHtml(emptyText)}</p>
                    </div>
                `;
                return;
            }

            const fullCount = siblings.filter(s => s.siblingType === 'full').length;
            const halfCount = siblings.filter(s => s.siblingType === 'half').length;
            const tf = (k, nl, en, de) => this.escapeHtml(this.translateWithFallback(k, nl, en, de));

            let html = `
                <div class="siblings-stats mb-3">
                    <div class="alert alert-info">
                        <i class="bi bi-info-circle me-2"></i>
                        ${tf('totalOffspring', 'Totaal aantal', 'Total', 'Gesamtzahl')}: <strong>${count}</strong>
                        (${fullCount} ${tf('fullSiblings', 'Volle broers/zussen', 'Full siblings', 'Vollgeschwister')}, ${halfCount} ${tf('halfSiblings', 'Half broers/zussen', 'Half siblings', 'Halbgeschwister')})
                    </div>
                </div>
                <div class="siblings-list-container">
                    <h6 class="mb-2">
                        <i class="bi bi-list-ul me-2"></i> ${tf('siblingsList', 'Lijst van broers en zussen', 'List of siblings', 'Liste der Geschwister')}
                    </h6>
                    <div class="table-responsive">
                        <table class="table table-hover table-sm sm-os-table">
                            <thead class="table-light">
                                <tr>
                                    <th scope="col">#</th>
                                    <th scope="col">${tf('dogName', 'Naam hond', 'Dog name', 'Hundename')}</th>
                                    <th scope="col">${tf('fatherColumn', 'Vader', 'Father', 'Vater')}</th>
                                    <th scope="col">${tf('motherColumn', 'Moeder', 'Mother', 'Mutter')}</th>
                                    <th scope="col" class="text-center">${tf('siblingType', 'Type', 'Type', 'Typ')}</th>
                                    <th scope="col">${tf('pedigreeNumberShort', 'Stamboomn.', 'Pedigree nr.', 'Stammb.-Nr.')}</th>
                                    ${this.renderOffspringHealthHeaders()}
                                    <th scope="col" class="text-center">${tf('birthYearShort', 'Jaar', 'Year', 'Jahr')}</th>
                                </tr>
                            </thead>
                            <tbody>
            `;

            siblings.forEach((sibling, index) => {
                const birthYear = sibling.geboortedatum ? new Date(sibling.geboortedatum).getFullYear() : '?';
                const relationshipText = sibling.siblingType === 'full'
                    ? this.translateWithFallback('fullSiblingShort', 'Volle', 'Full', 'Voll')
                    : this.translateWithFallback('halfSiblingShort', 'Half', 'Half', 'Halb');
                const fatherDisplay = sibling.fatherInfo.kennelnaam ? `${sibling.fatherInfo.naam} (${sibling.fatherInfo.kennelnaam})` : sibling.fatherInfo.naam;
                const motherDisplay = sibling.motherInfo.kennelnaam ? `${sibling.motherInfo.naam} (${sibling.motherInfo.kennelnaam})` : sibling.motherInfo.naam;
                const rowClass = sibling.siblingType === 'full' ? 'full-sibling-row' : 'half-sibling-row';
                const kennelDisplay = sibling.kennelnaam ? this.escapeHtml(sibling.kennelnaam) : '';
                const infoIcon = sibling.hasInfoIcon
                    ? `<span class="text-danger ms-1" style="cursor: help;" title="${this.escapeHtml(sibling.infoTooltip)}"><i class="bi bi-exclamation-triangle-fill"></i></span>`
                    : '';

                html += `
                    <tr class="sibling-row ${rowClass}" data-dog-id="${sibling.id}" data-dog-name="${this.escapeHtml(sibling.naam || '')}">
                        <td class="text-muted">${index + 1}</td>
                        <td>
                            <strong class="${sibling.siblingType === 'full' ? 'text-success' : 'text-primary'}">${this.escapeHtml(sibling.naam || this.translateWithFallback('unknown', 'Onbekend', 'Unknown', 'Unbekannt'))}</strong>
                            ${kennelDisplay ? `<br><span class="text-muted sm-os-subtext">${kennelDisplay}${infoIcon}</span>` : (infoIcon ? `<br><span class="text-muted sm-os-subtext">${infoIcon}</span>` : '')}
                        </td>
                        <td>${this.escapeHtml(fatherDisplay)}</td>
                        <td>${this.escapeHtml(motherDisplay)}</td>
                        <td class="text-center">
                            <span class="badge ${sibling.siblingType === 'full' ? 'bg-success' : 'bg-info'}">${this.escapeHtml(relationshipText)}</span>
                        </td>
                        <td><code>${this.escapeHtml(sibling.stamboomnr || '')}</code></td>
                        ${this.renderOffspringHealthCells(sibling)}
                        <td class="sm-os-year">${birthYear}</td>
                    </tr>
                `;
            });

            html += `
                            </tbody>
                        </table>
                    </div>
                </div>
                <div class="mt-3 text-center sm-os-hint">
                    <small class="text-muted">
                        <i class="bi bi-info-circle me-1"></i>
                        ${tf('viewDogDetailsHint', 'Klik op een rij voor alle details', 'Click a row to view dog details', 'Zeile anklicken für alle Details')}
                    </small>
                </div>
            `;

            contentDiv.innerHTML = html;

            contentDiv.querySelectorAll('.sibling-row').forEach(row => {
                row.addEventListener('click', () => {
                    const siblingId = parseInt(row.getAttribute('data-dog-id'), 10);
                    const siblingName = row.getAttribute('data-dog-name') || '';
                    const overlay = document.getElementById('siblingsModalOverlay');
                    if (overlay) overlay.style.display = 'none';
                    this.showDogDetailsModal(siblingId, siblingName, 'siblings');
                });
            });
        } catch (error) {
            console.error('Fout bij laden broers/zussen:', error);
            contentDiv.innerHTML = `
                <div class="alert alert-danger">
                    <i class="bi bi-exclamation-triangle me-2"></i>
                    Fout bij laden broers/zussen: ${this.escapeHtml(error.message || '')}
                </div>
            `;
        }
    }
}

window.SearchManager = SearchManager;