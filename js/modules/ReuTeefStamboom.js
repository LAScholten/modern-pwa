/**
 * Reu en Teef Stamboom Module - AFZONDERLIJK BESTAND
 * Bevat alle stamboom functionaliteit voor toekomstige pup
 * **FOTOFUNCTIE GECORRIGEERD** - Gebruikt nu PhotoViewer module
 * **COICALCULATOR VOLLEDIG GECORRIGEERD** - Gebruikt nu exact dezelfde COI-berekeningen voor ALLE honden
 * **PRIVEINFO TOEGEVOEGD** - Toont nu ook priveinfo zoals StamboomManager
 * **TITEL FIX** - Werkt nu met zowel reu/teef parameters als directe titel
 * **OPTIMIZED** - Laadt alle foto's voor de hele stamboom in één query
 * **DNA ANALYSE** - Knop toegevoegd voor voorouder DNA analyse
 * **FIXED** - Gebruikt nu dezelfde data-loading strategie als StamboomManager (eigen dataset)
 * **GEN4 HEADER FIX** - 4e generatie cards hebben nu dezelfde header als StamboomManager
 * **STAMBOOM NAVIGATIE** - Vanuit detailpopup kan stamboom van geselecteerde hond worden geopend in nieuwe modal met stack navigatie
 * **LUW/LTV TOEGEVOEGD** - Nieuw gezondheidsveld LÜW/LTV toegevoegd aan detailpopup (tussen Dandy Walker en Schildklier)
 * **UITROEPTEKEN TOEGEVOEGD** - Rood uitroepteken in cards voor honden met opmerkingen of privé-informatie (zoals StamboomManager)
 * **NIEUW** - COI 6 Gen / COI Alle Gen / AVK 6 Gen afgestemd op COICalculator V12.0 en HC (Hypercholestrolmia) & PE (Polioencephalopathy-PE) toegevoegd (verborgen indien onbekend)
 * **POPUP OVERZICHT** - Toekomstige pup popup heeft nu een liggend desktop/laptop overzicht (3x3 kaarten) met LÜW/LTV, HC, PE, Dandy Walker drager/lijder en Schildklier Tgaa negatief/positief (scrollbaar op mobiel)
 */

class ReuTeefStamboom {
    constructor(mainModule) {
        this.mainModule = mainModule;
        this.t = mainModule.t.bind(mainModule);
        this.currentLang = mainModule.currentLang;
        this.db = mainModule.db;
        this.allHonden = mainModule.allHonden;
        this.selectedTeef = null;
        this.selectedReu = null;
        
        // **FIX: Eigen dataset zoals StamboomManager**
        this.allDogs = []; // Wordt gevuld via loadAllDogsForCalculator()
        
        // NIEUW: Huidige gebruiker ID voor priveinfo
        this.currentUserId = null;
        
        // **BELANGRIJK: Gebruik dezelfde COICalculator als StamboomManager**
        this.coiCalculator = null;
        
        // Gezondheidsanalyse cache
        this.healthAnalysisCache = new Map();
        
        // **EXACT DEZELFDE CACHE ALS STAMBOOMMANAGER**
        this.dogPhotosCache = new Map(); // Cache voor hondenfoto's
        this.dogDetailsCache = new Map(); // Cache voor hondendetails
        this.importantInfoCache = new Map(); // Cache voor belangrijke info (opmerkingen/privé)
        
        // **EXACT DEZELFDE REFERENTIE ALS STAMBOOMMANAGER**
        this.hondenService = window.hondenService;
        this.fotoService = window.fotoService;
        
        // Initialisatie promise voor async loading
        this.initializePromise = null;
        this.initialized = false;
        
        // **NIEUW: Stack voor stamboom navigatie (zoals StamboomManager)**
        this.pedigreeStack = [];
        
        // **NIEUW: Referentie naar de huidige modal voor stack navigatie**
        this.currentModal = null;
        this.currentPedigreeTree = null;
        
        // **FIX: Voeg _isActive toe voor consistentie**
        this._isActive = true;
    }
    
    // **FIX: Nieuwe initialize methode zoals StamboomManager**
    async initialize() {
        // Als we al aan het initialiseren zijn, wacht dan op de bestaande promise
        if (this.initializePromise) {
            return this.initializePromise;
        }
        
        this.initializePromise = this._initializeInternal();
        return this.initializePromise;
    }
    
    async _initializeInternal() {
        try {
            console.log('ReuTeefStamboom: Initialiseren met eigen dataset...');
            
            // Haal huidige gebruiker ID op voor priveinfo - ZELFDE ALS STAMBOOMMANAGER
            this.currentUserId = await this.getCurrentUserId();
            console.log('ReuTeefStamboom: Huidige gebruiker ID:', this.currentUserId);
            
            // **FIX: Laad ALLE honden in één keer zoals StamboomManager**
            await this.loadAllDogsForCalculator();
            
            // Initialiseer COI calculator met alle geladen honden
            if (typeof COICalculator !== 'undefined') {
                this.coiCalculator = new COICalculator(this.allDogs);
                console.log('✅ ReuTeefStamboom: COICalculator geïnitialiseerd met', this.allDogs.length, 'honden');
            } else {
                console.error('❌ COICalculator klasse niet gevonden!');
                this.coiCalculator = null;
            }
            
            this.initialized = true;
            
        } catch (error) {
            console.error('Fout bij initialiseren ReuTeefStamboom:', error);
            throw error;
        }
    }
    
    // **FIX: Nieuwe methode om alle honden te laden zoals StamboomManager**
    async loadAllDogsForCalculator() {
        try {
            let allDogs = [];
            let currentPage = 1;
            const pageSize = 1000;
            let hasMorePages = true;
            let totalLoaded = 0;
            
            console.log('ReuTeefStamboom: Laden van alle honden voor COI calculator...');
            
            const supabase = window.supabase;
            if (!supabase) {
                console.error('Geen Supabase client beschikbaar');
                return;
            }
            
            while (hasMorePages) {
                console.log(`ReuTeefStamboom: Laden pagina ${currentPage}...`);
                
                const { data, error } = await supabase
                    .from('honden')
                    .select('*')
                    .range((currentPage - 1) * pageSize, currentPage * pageSize - 1)
                    .order('id');
                
                if (error) {
                    console.error('Fout bij laden honden:', error);
                    break;
                }
                
                if (data && data.length > 0) {
                    allDogs = allDogs.concat(data);
                    totalLoaded = allDogs.length;
                    
                    console.log(`ReuTeefStamboom: Pagina ${currentPage} geladen: ${data.length} honden (totaal: ${totalLoaded})`);
                    
                    hasMorePages = data.length === pageSize;
                    currentPage++;
                    
                    if (currentPage > 100) {
                        console.warn('Veiligheidslimiet bereikt');
                        break;
                    }
                } else {
                    hasMorePages = false;
                }
                
                await new Promise(resolve => setTimeout(resolve, 50));
            }
            
            this.allDogs = allDogs;
            
            // Vul ook de dogDetailsCache
            allDogs.forEach(dog => {
                if (dog && dog.id) {
                    this.dogDetailsCache.set(dog.id, dog);
                }
            });
            
            console.log(`ReuTeefStamboom: TOTAAL ${this.allDogs.length} honden geladen voor COI calculator`);
            
        } catch (error) {
            console.error('Fout bij laden honden voor calculator:', error);
        }
    }
    
    // **NIEUW: Methode om te controleren of een hond belangrijke informatie heeft (zoals StamboomManager)**
    async dogHasImportantInfo(dog) {
        if (!dog || !dog.id) return false;
        
        // Check of we al gecachede info hebben
        if (this.importantInfoCache.has(dog.id)) {
            return this.importantInfoCache.get(dog.id);
        }
        
        // Check opmerkingen
        let hasInfo = false;
        if (dog.opmerkingen && dog.opmerkingen.trim() !== '') {
            hasInfo = true;
        }
        
        // Check privé-info (alleen als we nog geen info hebben)
        if (!hasInfo && dog.stamboomnr) {
            const privateInfo = await this.getPrivateInfoForDog(dog.stamboomnr);
            if (privateInfo && privateInfo.trim() !== '') {
                hasInfo = true;
            }
        }
        
        // Cache de resultaat
        this.importantInfoCache.set(dog.id, hasInfo);
        return hasInfo;
    }
    
    // **NIEUW: Batch check voor belangrijke info voor alle honden in de stamboom**
    async batchCheckImportantInfo(pedigreeTree) {
        const dogsToCheck = [];
        const addDog = (dog) => {
            if (dog && dog.id && dog.stamboomnr && dog.id > 0) { // Alleen echte honden, geen virtuele pup
                dogsToCheck.push(dog);
            }
        };
        
        // Verzamel alle honden in de stamboom
        addDog(pedigreeTree.father);
        addDog(pedigreeTree.mother);
        addDog(pedigreeTree.paternalGrandfather);
        addDog(pedigreeTree.paternalGrandmother);
        addDog(pedigreeTree.maternalGrandfather);
        addDog(pedigreeTree.maternalGrandmother);
        addDog(pedigreeTree.paternalGreatGrandfather1);
        addDog(pedigreeTree.paternalGreatGrandmother1);
        addDog(pedigreeTree.paternalGreatGrandfather2);
        addDog(pedigreeTree.paternalGreatGrandmother2);
        addDog(pedigreeTree.maternalGreatGrandfather1);
        addDog(pedigreeTree.maternalGreatGrandmother1);
        addDog(pedigreeTree.maternalGreatGrandfather2);
        addDog(pedigreeTree.maternalGreatGrandmother2);
        addDog(pedigreeTree.paternalGreatGreatGrandfather1);
        addDog(pedigreeTree.paternalGreatGreatGrandmother1);
        addDog(pedigreeTree.paternalGreatGreatGrandfather2);
        addDog(pedigreeTree.paternalGreatGreatGrandmother2);
        addDog(pedigreeTree.paternalGreatGreatGrandfather3);
        addDog(pedigreeTree.paternalGreatGreatGrandmother3);
        addDog(pedigreeTree.paternalGreatGreatGrandfather4);
        addDog(pedigreeTree.paternalGreatGreatGrandmother4);
        addDog(pedigreeTree.maternalGreatGreatGrandfather1);
        addDog(pedigreeTree.maternalGreatGreatGrandmother1);
        addDog(pedigreeTree.maternalGreatGreatGrandfather2);
        addDog(pedigreeTree.maternalGreatGreatGrandmother2);
        addDog(pedigreeTree.maternalGreatGreatGrandfather3);
        addDog(pedigreeTree.maternalGreatGreatGrandmother3);
        addDog(pedigreeTree.maternalGreatGreatGrandfather4);
        addDog(pedigreeTree.maternalGreatGreatGrandmother4);
        
        if (dogsToCheck.length === 0) return;
        
        // Haal alle privé-info in één keer op
        const privateInfoMap = new Map();
        
        if (window.priveInfoService && this.currentUserId) {
            try {
                const result = await window.priveInfoService.getPriveInfoMetPaginatie(1, 1000);
                if (result && result.priveInfo) {
                    const userPrivateInfo = result.priveInfo.filter(info => 
                        info.toegevoegd_door === this.currentUserId
                    );
                    userPrivateInfo.forEach(info => {
                        if (info.privatenotes && info.privatenotes.trim() !== '') {
                            privateInfoMap.set(info.stamboomnr, info.privatenotes);
                        }
                    });
                }
            } catch (error) {
                console.error('Fout bij ophalen privé-info batch:', error);
            }
        }
        
        // Sla per hond op of er belangrijke info is
        const importantInfoMap = new Map();
        dogsToCheck.forEach(dog => {
            const hasOpmerkingen = dog.opmerkingen && dog.opmerkingen.trim() !== '';
            const hasPrivateInfo = privateInfoMap.has(dog.stamboomnr);
            const hasInfo = hasOpmerkingen || hasPrivateInfo;
            importantInfoMap.set(dog.id, hasInfo);
            this.importantInfoCache.set(dog.id, hasInfo);
        });
        
        return importantInfoMap;
    }
    
    translateWithFallback(key, nl, en, de) {
        if (typeof this.t === 'function') {
            const translated = this.t(key);
            if (translated && translated !== key) return translated;
        }
        const lang = this.currentLang || 'nl';
        if (lang === 'en') return en;
        if (lang === 'de') return de;
        return nl;
    }
    
    // **FIX: Methode om hond op te halen uit eigen cache zoals StamboomManager**
    getDogById(id) {
        const numId = Number(id);
        if (!Number.isFinite(numId) || numId === 0) return null;
        
        // Eerst uit eigen cache
        if (this.dogDetailsCache.has(numId)) {
            return this.dogDetailsCache.get(numId);
        }
        if (this.dogDetailsCache.has(id)) {
            return this.dogDetailsCache.get(id);
        }
        
        // Dan uit allDogs array
        const dog = this.allDogs.find(d => Number(d.id) === numId);
        if (dog) {
            this.dogDetailsCache.set(numId, dog);
        }
        
        return dog || null;
    }
    
    // **FIX: Synchronous versie zoals StamboomManager**
    getDogByIdSync(id) {
        const numId = Number(id);
        if (!Number.isFinite(numId) || numId === 0) return undefined;
        return this.allDogs.find(dog => Number(dog.id) === numId) || this.dogDetailsCache.get(numId) || this.dogDetailsCache.get(id);
    }
    
    // NIEUW: Methode om huidige gebruiker ID op te halen - ZELFDE ALS STAMBOOMMANAGER
    async getCurrentUserId() {
        try {
            // Methode 1: Check window.auth (vanuit je logs)
            if (window.auth && window.auth.currentUser && window.auth.currentUser.id) {
                console.log('ReuTeefStamboom: Gebruiker ID gevonden via window.auth:', window.auth.currentUser.id);
                return window.auth.currentUser.id;
            }
            
            // Methode 2: Check Supabase auth
            if (window.supabase && window.supabase.auth) {
                const { data: { user } } = await window.supabase.auth.getUser();
                if (user && user.id) {
                    console.log('ReuTeefStamboom: Gebruiker ID gevonden via Supabase auth:', user.id);
                    return user.id;
                }
            }
            
            // Methode 3: Check localStorage voor auth data
            const authData = localStorage.getItem('sb-auth-token') || localStorage.getItem('supabase.auth.token');
            if (authData) {
                try {
                    const parsed = JSON.parse(authData);
                    if (parsed && parsed.user && parsed.user.id) {
                        console.log('ReuTeefStamboom: Gebruiker ID gevonden via localStorage:', parsed.user.id);
                        return parsed.user.id;
                    }
                } catch (e) {
                    console.error('Fout bij parsen auth data:', e);
                }
            }
            
            // Methode 4: Check voor globale variabele
            if (window.currentUserId) {
                console.log('ReuTeefStamboom: Gebruiker ID gevonden via window.currentUserId:', window.currentUserId);
                return window.currentUserId;
            }
            
            // Methode 5: Haal uit je app.html logs - er is een globale auth object
            if (window.authService && window.authService.getCurrentUser) {
                const user = await window.authService.getCurrentUser();
                if (user && user.id) {
                    console.log('ReuTeefStamboom: Gebruiker ID gevonden via authService:', user.id);
                    return user.id;
                }
            }
            
            console.warn('ReuTeefStamboom: Geen gebruiker ID gevonden voor priveinfo - controleer authenticatie');
            return null;
            
        } catch (error) {
            console.error('Fout bij ophalen gebruiker ID in ReuTeefStamboom:', error);
            return null;
        }
    }
    
    // NIEUW: Methode om priveinfo voor een hond op te halen - ZELFDE ALS STAMBOOMMANAGER
    async getPrivateInfoForDog(stamboomnr) {
        if (!this.currentUserId || !stamboomnr) {
            console.log('ReuTeefStamboom: Geen gebruiker ID of stamboomnr voor priveinfo:', { 
                userId: this.currentUserId, 
                stamboomnr: stamboomnr 
            });
            return null;
        }
        
        try {
            if (!window.priveInfoService) {
                console.warn('PriveInfoService niet beschikbaar in ReuTeefStamboom');
                return null;
            }
            
            console.log('ReuTeefStamboom: Ophalen priveinfo voor:', {
                stamboomnr: stamboomnr,
                userId: this.currentUserId
            });
            
            const result = await window.priveInfoService.getPriveInfoMetPaginatie(1, 1000);
            
            if (!result || !result.priveInfo) {
                console.log('ReuTeefStamboom: Geen priveinfo gevonden in resultaat');
                return null;
            }
            
            console.log(`ReuTeefStamboom: ${result.priveInfo.length} priveinfo records gevonden`);
            
            // Zoek priveinfo voor deze hond EN deze gebruiker - ZELFDE LOGICA ALS STAMBOOMMANAGER
            const priveInfo = result.priveInfo.find(info => {
                const match = info.stamboomnr === stamboomnr && info.toegevoegd_door === this.currentUserId;
                if (match) {
                    console.log('ReuTeefStamboom: Priveinfo match gevonden:', {
                        stamboomnr: info.stamboomnr,
                        toegevoegd_door: info.toegevoegd_door,
                        privatenotes: info.privatenotes ? info.privatenotes.substring(0, 50) + '...' : 'leeg'
                    });
                }
                return match;
            });
            
            if (priveInfo) {
                console.log(`ReuTeefStamboom: Priveinfo gevonden voor hond ${stamboomnr} en gebruiker ${this.currentUserId}`);
                return priveInfo.privatenotes || '';
            } else {
                console.log(`ReuTeefStamboom: Geen priveinfo voor hond ${stamboomnr} en gebruiker ${this.currentUserId}`);
                // Debug: toon alle records voor deze hond
                const allForDog = result.priveInfo.filter(info => info.stamboomnr === stamboomnr);
                if (allForDog.length > 0) {
                    console.log(`ReuTeefStamboom: Wel ${allForDog.length} priveinfo records voor deze hond, maar niet voor deze gebruiker:`, 
                        allForDog.map(info => ({ 
                            toegevoegd_door: info.toegevoegd_door,
                            gebruiker_match: info.toegevoegd_door === this.currentUserId
                        }))
                    );
                }
                return null;
            }
            
        } catch (error) {
            console.error('ReuTeefStamboom: Fout bij ophalen priveinfo voor hond:', stamboomnr, error);
            return null;
        }
    }
    
    // **EXACT DEZELFDE METHODE ALS STAMBOOMMANAGER: COI & AVK berekenen voor een hond**
    calculateCOI(dogId) {
        const zeroResult = {
            coi6Gen: '0.000',
            coiAllGen: '0.000',
            homozygosity6Gen: '0.000',
            kinship6Gen: '0.000',
            avk6Gen: '0.00',
            avkUnique: 0,
            avkTotal: 0
        };
        const normalizedDogId = Number(dogId);
        if (!Number.isFinite(normalizedDogId) || normalizedDogId === 0) return zeroResult;
        
        const dog = this.getDogByIdSync(normalizedDogId);
        if (!dog) return zeroResult;
        
        const avkResult = this.calculateAVK(this.coiCalculator, normalizedDogId, 6);
        const vaderId = Number(dog.vader_id ?? dog.vaderId);
        const moederId = Number(dog.moeder_id ?? dog.moederId);
        
        if (!Number.isFinite(vaderId) || vaderId <= 0 || !Number.isFinite(moederId) || moederId <= 0) {
            return {
                ...zeroResult,
                avk6Gen: avkResult.avk,
                avkUnique: avkResult.uniqueAncestors,
                avkTotal: avkResult.totalPositions
            };
        }
        
        if (this.coiCalculator) {
            try {
                const result = this.coiCalculator.calculateCOI(normalizedDogId);
                const kinshipPct = this.calculateAverageKinship(normalizedDogId, 6);
                const coi6Gen = result && result.coi6Gen != null ? String(result.coi6Gen) : '0.000';
                const coiAllGen = result && result.coiAllGen != null ? String(result.coiAllGen) : '0.000';
                
                return {
                    coi6Gen,
                    coiAllGen,
                    homozygosity6Gen: coiAllGen,
                    kinship6Gen: kinshipPct.toFixed(3),
                    avk6Gen: avkResult.avk,
                    avkUnique: avkResult.uniqueAncestors,
                    avkTotal: avkResult.totalPositions
                };
            } catch (error) {
                console.error('Fout in COICalculator:', error);
            }
        }
        
        if (vaderId === moederId) {
            return {
                coi6Gen: '50.000',
                coiAllGen: '50.000',
                homozygosity6Gen: '50.000',
                kinship6Gen: '50.000',
                avk6Gen: avkResult.avk,
                avkUnique: avkResult.uniqueAncestors,
                avkTotal: avkResult.totalPositions
            };
        }
        
        return {
            ...zeroResult,
            avk6Gen: avkResult.avk,
            avkUnique: avkResult.uniqueAncestors,
            avkTotal: avkResult.totalPositions
        };
    }
    
    calculateAVK(calculator, dogId, maxGenerations = 6) {
        const maxPositions = maxGenerations > 0 ? Math.pow(2, maxGenerations + 1) - 2 : 0;
        const normalizedDogId = Number(dogId);
        if (!Number.isFinite(normalizedDogId) || normalizedDogId === 0 || maxGenerations <= 0) {
            return { avk: '0.00', uniqueAncestors: 0, totalPositions: 0, maxPositions };
        }
        
        if (calculator && typeof calculator.calculateAVK === 'function') {
            try {
                return calculator.calculateAVK(normalizedDogId, maxGenerations);
            } catch (error) {
                console.error('Fout bij berekenen AVK via COICalculator:', error);
            }
        }
        
        // Fallback voor als een oudere COICalculator is geladen zonder calculateAVK()
        const lookupDog = (id) => {
            if (calculator && typeof calculator.getDogById === 'function') {
                return calculator.getDogById(id) || this.getDogByIdSync(id);
            }
            return this.getDogByIdSync(id);
        };
        const rootDog = lookupDog(normalizedDogId);
        if (!rootDog) {
            return { avk: '0.00', uniqueAncestors: 0, totalPositions: 0, maxPositions };
        }
        
        const uniqueIds = new Set();
        let totalPositions = 0;
        
        const visit = (id, gen, activePath) => {
            if (gen > maxGenerations) return;
            const curId = Number(id);
            if (!Number.isFinite(curId) || curId === 0 || activePath.has(curId)) return;
            
            const dog = lookupDog(curId);
            if (!dog) return;
            
            totalPositions++;
            uniqueIds.add(curId);
            
            if (gen < maxGenerations) {
                activePath.add(curId);
                const vId = Number(dog.vader_id ?? dog.vaderId);
                const mId = Number(dog.moeder_id ?? dog.moederId);
                if (Number.isFinite(vId) && vId > 0) visit(vId, gen + 1, activePath);
                if (Number.isFinite(mId) && mId > 0) visit(mId, gen + 1, activePath);
                activePath.delete(curId);
            }
        };
        
        const rootPath = new Set([normalizedDogId]);
        const rootVId = Number(rootDog.vader_id ?? rootDog.vaderId);
        const rootMId = Number(rootDog.moeder_id ?? rootDog.moederId);
        if (Number.isFinite(rootVId) && rootVId > 0) visit(rootVId, 1, rootPath);
        if (Number.isFinite(rootMId) && rootMId > 0) visit(rootMId, 1, rootPath);
        
        const avkValue = totalPositions > 0 ? (uniqueIds.size / totalPositions) * 100 : 0;
        return {
            avk: avkValue.toFixed(2),
            uniqueAncestors: uniqueIds.size,
            totalPositions,
            maxPositions
        };
    }
    
    // **EXACT DEZELFDE METHODE ALS STAMBOOMMANAGER: Exacte kinship tussen vader en moeder**
    calculateAverageKinship(dogId, generations = 6) {
        if (!this.coiCalculator) return 0;
        const normalizedDogId = Number(dogId);
        if (!Number.isFinite(normalizedDogId) || normalizedDogId === 0) return 0;
        
        try {
            const dog = this.getDogByIdSync(normalizedDogId);
            if (!dog) return 0;
            
            const vaderId = Number(dog.vader_id ?? dog.vaderId);
            const moederId = Number(dog.moeder_id ?? dog.moederId);
            
            if (!Number.isFinite(vaderId) || vaderId <= 0 || !Number.isFinite(moederId) || moederId <= 0) return 0;
            
            const kinshipFn = typeof this.coiCalculator.calculateKinship === 'function'
                ? this.coiCalculator.calculateKinship.bind(this.coiCalculator)
                : (typeof this.coiCalculator._calculateKinship === 'function'
                    ? this.coiCalculator._calculateKinship.bind(this.coiCalculator)
                    : null);
            if (!kinshipFn) return 0;
            
            const kinship = kinshipFn(vaderId, moederId, generations);
            return Number.isFinite(kinship) ? kinship * 100 : 0;
        } catch (error) {
            console.error('Fout bij berekenen kinship:', error);
            return 0;
        }
    }
    
    // **EXACT DEZELFDE METHODE ALS STAMBOOMMANAGER: COI kleur bepalen**
    getCOIColor(value) {
        const numValue = parseFloat(value);
        if (numValue < 4.0) return '#28a745';
        if (numValue <= 6.0) return '#fd7e14';
        return '#dc3545';
    }
    
    // **EXACT DEZELFDE METHODE ALS STAMBOOMMANAGER: Datum formatteren**
    formatDate(dateString) {
        if (!dateString) return '';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString(this.currentLang === 'nl' ? 'nl-NL' : 
                                          this.currentLang === 'de' ? 'de-DE' : 'en-US');
        } catch {
            return dateString;
        }
    }
    
    hasKnownHealthValue(value) {
        if (value === null || value === undefined) return false;
        const normalized = String(value).trim().toLowerCase();
        return normalized !== '' && normalized !== 'onbekend' && normalized !== 'unknown' && normalized !== 'unbekannt';
    }
    
    // **EXACT DEZELFDE METHODE ALS STAMBOOMMANAGER: Health badge maken**
    getHealthBadge(value, type) {
        if (!value || value === '') {
            return `<span class="badge bg-secondary">${this.t('unknown')}</span>`;
        }
        
        let badgeClass = 'badge ';
        let displayText = value;
        switch(type) {
            case 'hip': badgeClass += 'badge-hd'; break;
            case 'elbow': badgeClass += 'badge-ed'; break;
            case 'patella': badgeClass += 'badge-pl'; break;
            case 'eyes': badgeClass += 'badge-eyes'; break;
            case 'dandy': badgeClass += 'badge-dandy'; break;
            case 'thyroid': badgeClass += 'badge-thyroid'; break;
            case 'luw': badgeClass += 'badge-luw'; break;
            case 'hc':
            case 'pe': {
                const normalized = String(value).trim().toLowerCase();
                if (!normalized || normalized === 'onbekend' || normalized === 'unknown' || normalized === 'unbekannt') {
                    return `<span class="badge bg-secondary">${this.translateWithFallback(type === 'hc' ? 'hcUnknown' : 'peUnknown', 'Onbekend', 'Unknown', 'Unbekannt')}</span>`;
                }
                badgeClass += type === 'hc' ? 'badge-hc' : 'badge-pe';
                if (normalized === 'vrij' || normalized === 'clear' || normalized === 'free' || normalized === 'frei') {
                    displayText = this.translateWithFallback(type === 'hc' ? 'hcFree' : 'peFree', 'Vrij', 'Clear', 'Frei');
                } else if (normalized === 'drager' || normalized === 'carrier' || normalized === 'träger' || normalized === 'traeger') {
                    displayText = this.translateWithFallback(type === 'hc' ? 'hcCarrier' : 'peCarrier', 'Drager', 'Carrier', 'Träger');
                } else if (normalized === 'lijder' || normalized === 'affected' || normalized === 'betroffen') {
                    displayText = this.translateWithFallback(type === 'hc' ? 'hcAffected' : 'peAffected', 'Lijder', 'Affected', 'Betroffen');
                }
                break;
            }
            default: badgeClass += 'bg-secondary';
        }
        
        return `<span class="${badgeClass}">${displayText}</span>`;
    }
    
    // **NIEUW: Methode om LUW/LTV badge te genereren**
    getLUWBadge(value) {
        if (!value || value === '') return null;
        return this.getHealthBadge(value, 'luw');
    }
    
    // **EXACT DEZELFDE METHODE ALS STAMBOOMMANAGER: Foto's ophalen voor een hond**
    async getDogPhotos(dogId) {
        if (!dogId || dogId === 0) return [];
        
        const dog = this.getDogByIdSync(dogId);
        if (!dog || !dog.stamboomnr) return [];
        
        // Check cache
        const cacheKey = `${dogId}_${dog.stamboomnr}`;
        if (this.dogPhotosCache.has(cacheKey)) {
            return this.dogPhotosCache.get(cacheKey);
        }
        
        try {
            // **EXACT DEZELFDE QUERY ALS STAMBOOMMANAGER**
            const { data: fotos, error } = await window.supabase
                .from('fotos')
                .select('*')
                .eq('stamboomnr', dog.stamboomnr)
                .order('uploaded_at', { ascending: false });
            
            if (error) {
                console.error('Supabase error bij ophalen foto\'s:', error);
                return [];
            }
            
            console.log(`ReuTeefStamboom: ${fotos?.length || 0} foto's gevonden voor hond ${dogId} (${dog.stamboomnr})`);
            
            this.dogPhotosCache.set(cacheKey, fotos || []);
            return fotos || [];
            
        } catch (error) {
            console.error('Fout bij ophalen foto\'s voor hond:', dogId, error);
            return [];
        }
    }
    
    // **EXACT DEZELFDE METHODE ALS STAMBOOMMANAGER: Check of een hond foto's heeft**
    async checkDogHasPhotos(dogId) {
        const photos = await this.getDogPhotos(dogId);
        return photos.length > 0;
    }
    
    // **OPTIMIZED: Laad foto's voor alle honden in de stamboom in één keer**
    async loadAllPhotosForPedigree(pedigreeTree) {
        // Verzamel alle unieke stamboomnummers
        const uniqueStamboomnrs = new Set();
        const dogsInPedigree = [];
        
        // Functie om hond toe te voegen als die bestaat
        const addDog = (dog) => {
            if (dog && dog.stamboomnr && dog.id > 0) { // Alleen echte honden, geen virtuele pup
                uniqueStamboomnrs.add(dog.stamboomnr);
                dogsInPedigree.push(dog);
            }
        };
        
        // Verzamel alle honden uit de stamboom (behalve de virtuele toekomstige pup)
        addDog(pedigreeTree.father);
        addDog(pedigreeTree.mother);
        addDog(pedigreeTree.paternalGrandfather);
        addDog(pedigreeTree.paternalGrandmother);
        addDog(pedigreeTree.maternalGrandfather);
        addDog(pedigreeTree.maternalGrandmother);
        addDog(pedigreeTree.paternalGreatGrandfather1);
        addDog(pedigreeTree.paternalGreatGrandmother1);
        addDog(pedigreeTree.paternalGreatGrandfather2);
        addDog(pedigreeTree.paternalGreatGrandmother2);
        addDog(pedigreeTree.maternalGreatGrandfather1);
        addDog(pedigreeTree.maternalGreatGrandmother1);
        addDog(pedigreeTree.maternalGreatGrandfather2);
        addDog(pedigreeTree.maternalGreatGrandmother2);
        addDog(pedigreeTree.paternalGreatGreatGrandfather1);
        addDog(pedigreeTree.paternalGreatGreatGrandmother1);
        addDog(pedigreeTree.paternalGreatGreatGrandfather2);
        addDog(pedigreeTree.paternalGreatGreatGrandmother2);
        addDog(pedigreeTree.paternalGreatGreatGrandfather3);
        addDog(pedigreeTree.paternalGreatGreatGrandmother3);
        addDog(pedigreeTree.paternalGreatGreatGrandfather4);
        addDog(pedigreeTree.paternalGreatGreatGrandmother4);
        addDog(pedigreeTree.maternalGreatGreatGrandfather1);
        addDog(pedigreeTree.maternalGreatGreatGrandmother1);
        addDog(pedigreeTree.maternalGreatGreatGrandfather2);
        addDog(pedigreeTree.maternalGreatGreatGrandmother2);
        addDog(pedigreeTree.maternalGreatGreatGrandfather3);
        addDog(pedigreeTree.maternalGreatGreatGrandmother3);
        addDog(pedigreeTree.maternalGreatGreatGrandfather4);
        addDog(pedigreeTree.maternalGreatGreatGrandmother4);
        
        if (uniqueStamboomnrs.size === 0) return;
        
        try {
            // Haal alle foto's voor deze stamboomnummers in één query op
            const stamboomnrArray = Array.from(uniqueStamboomnrs);
            const { data: allPhotos, error } = await window.supabase
                .from('fotos')
                .select('*')
                .in('stamboomnr', stamboomnrArray);
            
            if (error) {
                console.error('Fout bij batch laden foto\'s:', error);
                return;
            }
            
            console.log(`ReuTeefStamboom: ${allPhotos?.length || 0} foto's gevonden voor ${stamboomnrArray.length} honden in stamboom`);
            
            // Groepeer foto's per stamboomnr
            const photosByStamboomnr = {};
            allPhotos.forEach(photo => {
                if (!photosByStamboomnr[photo.stamboomnr]) {
                    photosByStamboomnr[photo.stamboomnr] = [];
                }
                photosByStamboomnr[photo.stamboomnr].push(photo);
            });
            
            // Vul de cache voor elke hond
            dogsInPedigree.forEach(dog => {
                if (dog.stamboomnr) {
                    const cacheKey = `${dog.id}_${dog.stamboomnr}`;
                    const photos = photosByStamboomnr[dog.stamboomnr] || [];
                    this.dogPhotosCache.set(cacheKey, photos);
                    
                    if (photos.length > 0) {
                        console.log(`ReuTeefStamboom: ${photos.length} foto's gecached voor ${dog.naam} (${dog.stamboomnr})`);
                    }
                }
            });
            
            // **NIEUW: Batch check voor belangrijke info (opmerkingen/privé-notities)**
            await this.batchCheckImportantInfo(pedigreeTree);
            
        } catch (error) {
            console.error('Fout bij batch laden foto\'s:', error);
        }
    }
    
    /**
     * Toon toekomstige pup stamboom - GEFIXT: Werkt met zowel reu/teef parameters als directe titel
     * @param {Object} selectedTeef - De geselecteerde teef
     * @param {Object} selectedReu - De geselecteerde reu
     * @param {string} customTitle - Optionele aangepaste titel (voor nest aankondigingen)
     */
    async showFuturePuppyPedigree(selectedTeef, selectedReu, customTitle = null) {
        // **FIX: Zorg dat we geïnitialiseerd zijn voordat we verder gaan**
        if (!this.initialized) {
            await this.initialize();
        }
        
        // Bewaar de geselecteerde honden
        this.selectedTeef = selectedTeef;
        this.selectedReu = selectedReu;
        
        if (!this.coiCalculator) {
            console.error('❌ COICalculator niet beschikbaar');
            this.mainModule.showAlert('COI berekening niet beschikbaar', 'danger');
            return;
        }
        
        console.log('✅ ReuTeefStamboom: COICalculator beschikbaar voor toekomstige pup');
        
        // Maak een virtuele toekomstige pup
        const futurePuppy = {
            id: -999999,
            naam: this.t('futurePuppyName'),
            geslacht: 'onbekend',
            vader_id: selectedReu.id,
            moeder_id: selectedTeef.id,
            vader: selectedReu.naam,
            moeder: selectedTeef.naam,
            kennelnaam: this.t('combinedParents'),
            stamboomnr: 'VOORSPELD',
            geboortedatum: new Date().toISOString().split('T')[0],
            vachtkleur: `${selectedReu.vachtkleur || ''}/${selectedTeef.vachtkleur || ''}`.trim(),
            heupdysplasie: null,
            elleboogdysplasie: null,
            patella: null,
            ogen: null,
            ogenVerklaring: null,
            dandyWalker: null,
            schildklier: null,
            schildklierVerklaring: null,
            LUW: null, // LUW/LTV veld voor virtuele pup (altijd null)
            HC: null,
            PE: null,
            land: null,
            postcode: null,
            opmerkingen: null
        };
        
        console.log('🔍 Toekomstige pup aangemaakt voor COI berekening:', futurePuppy);
        
        try {
            // **VOOR TOEKOMSTIGE PUP: Maak tijdelijke COICalculator met virtuele pup**
            const tempAllDogs = [...this.allDogs, futurePuppy];
            const tempCOICalculator = new COICalculator(tempAllDogs);
            
            // Bereken COI voor toekomstige pup
            const coiResult = tempCOICalculator.calculateCOI(futurePuppy.id);
            console.log('✅ COI resultaat toekomstige pup:', coiResult);
            
            // Bereken exacte kinship (vader x moeder) en AVK 6 Gen voor toekomstige pup
            let kinshipValue = 0;
            if (tempCOICalculator && coiResult) {
                try {
                    kinshipValue = this.calculateAverageKinshipForFuturePuppy(tempCOICalculator, futurePuppy.id, 6);
                    console.log('✅ Kinship berekend voor toekomstige pup:', kinshipValue);
                } catch (kinshipError) {
                    console.error('❌ Fout bij berekenen kinship voor toekomstige pup:', kinshipError);
                }
            }
            
            const futureAvk = this.calculateAVK(tempCOICalculator, futurePuppy.id, 6);
            coiResult.kinship6Gen = kinshipValue.toFixed(3);
            coiResult.avk6Gen = futureAvk.avk;
            coiResult.avkUnique = futureAvk.uniqueAncestors;
            coiResult.avkTotal = futureAvk.totalPositions;
            
            // Bereken gezondheidsanalyse
            const healthAnalysis = await this.analyzeHealthInLine(futurePuppy, selectedTeef, selectedReu);
            console.log('✅ Gezondheidsanalyse resultaat:', healthAnalysis);
            
            // Bouw de stamboom structuur voor batch loading
            const pedigreeTree = this.buildFuturePuppyPedigreeTree(futurePuppy, selectedTeef, selectedReu);
            
            // **OPTIMIZED: Laad ALLE foto's in één keer voordat we renderen**
            await this.loadAllPhotosForPedigree(pedigreeTree);
            
            // Reset de stack bij het tonen van een nieuwe virtuele pup stamboom
            this.resetPedigreeStack();
            
            // Bewaar de huidige stamboom op de stack als startpunt
            const startState = {
                dogId: futurePuppy.id,
                dogName: this.t('futurePuppyName'),
                pedigreeTree: pedigreeTree,
                isFuturePuppy: true,
                coiResult: coiResult,
                healthAnalysis: healthAnalysis
            };
            this.pedigreeStack.push(startState);
            
            // Bewaar de huidige stamboom voor navigatie
            this.currentPedigreeTree = pedigreeTree;
            
            // Toon stamboom - GEFIXT: Gebruik customTitle als die is meegegeven, anders genereer zelf
            await this.createFuturePuppyModal(futurePuppy, selectedTeef, selectedReu, coiResult, healthAnalysis, customTitle, pedigreeTree);
            
        } catch (error) {
            console.error('❌ Fout bij tonen toekomstige pup stamboom:', error);
            this.mainModule.showAlert('Kon stamboom niet genereren. Probeer opnieuw.', 'danger');
        }
    }
    
    calculateAverageKinshipForFuturePuppy(tempCOICalculator, dogId, generations = 6) {
        if (!tempCOICalculator || !dogId || dogId === 0) return 0;
        
        try {
            const pup = typeof tempCOICalculator.getDogById === 'function'
                ? tempCOICalculator.getDogById(Number(dogId))
                : this.getDogByIdSync(dogId);
            if (!pup) return 0;
            const vaderId = Number(pup.vader_id ?? pup.vaderId);
            const moederId = Number(pup.moeder_id ?? pup.moederId);
            if (!Number.isFinite(vaderId) || vaderId <= 0 || !Number.isFinite(moederId) || moederId <= 0) return 0;
            
            const kinshipFn = typeof tempCOICalculator.calculateKinship === 'function'
                ? tempCOICalculator.calculateKinship.bind(tempCOICalculator)
                : (typeof tempCOICalculator._calculateKinship === 'function'
                    ? tempCOICalculator._calculateKinship.bind(tempCOICalculator)
                    : null);
            if (!kinshipFn) return 0;
            
            const kinship = kinshipFn(vaderId, moederId, generations);
            return Number.isFinite(kinship) ? kinship * 100 : 0;
        } catch (error) {
            console.error('Fout bij berekenen kinship voor toekomstige pup:', error);
            return 0;
        }
    }
    
    escapeHtml(value) {
        if (value === null || value === undefined) return '';
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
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
    
    async analyzeHealthInLine(futurePuppy, selectedTeef, selectedReu) {
        const analysis = {
            motherLine: { total: 0, counts: {} },
            fatherLine: { total: 0, counts: {} }
        };
        
        this.getHealthAnalysisGroups().forEach(group => {
            group.items.forEach(item => {
                analysis.motherLine.counts[item.key] = 0;
                analysis.fatherLine.counts[item.key] = 0;
            });
        });
        
        const motherAncestors = await this.collectAncestorsFromParent(selectedTeef, 6);
        const fatherAncestors = await this.collectAncestorsFromParent(selectedReu, 6);
        
        console.log(`📊 Moederlijn voorouders: ${motherAncestors.length}, Vaderlijn voorouders: ${fatherAncestors.length}`);
        
        for (const ancestor of motherAncestors) {
            analysis.motherLine.total++;
            this.updateHealthCounts(analysis.motherLine.counts, ancestor);
        }
        
        for (const ancestor of fatherAncestors) {
            analysis.fatherLine.total++;
            this.updateHealthCounts(analysis.fatherLine.counts, ancestor);
        }
        
        return analysis;
    }
    
    async collectAncestorsFromParent(parentDog, generations) {
        const ancestors = [];
        const queue = [{ dog: parentDog, generation: 1 }];
        const visited = new Set();
        
        while (queue.length > 0) {
            const { dog: currentDog, generation } = queue.shift();
            
            if (!currentDog || currentDog.id === undefined || currentDog.id === null || visited.has(currentDog.id) || generation > generations) {
                continue;
            }
            
            visited.add(currentDog.id);
            
            const cachedFullDog = this.getDogById(currentDog.id);
            const fullDog = cachedFullDog ? { ...currentDog, ...cachedFullDog } : currentDog;
            
            ancestors.push(fullDog);
            
            // CORRECTIE: Check beide vaderId en vader_id zoals StamboomManager
            const vaderId = fullDog.vaderId || fullDog.vader_id;
            if (vaderId) {
                const father = this.getDogById(vaderId);
                if (father) {
                    queue.push({ dog: father, generation: generation + 1 });
                }
            }
            
            // CORRECTIE: Check beide moederId en moeder_id zoals StamboomManager
            const moederId = fullDog.moederId || fullDog.moeder_id;
            if (moederId) {
                const mother = this.getDogById(moederId);
                if (mother) {
                    queue.push({ dog: mother, generation: generation + 1 });
                }
            }
        }
        
        return ancestors;
    }
    
    updateHealthCounts(counts, ancestor) {
        const inc = (key) => {
            counts[key] = (counts[key] || 0) + 1;
        };
        
        inc(this.getHDKey(ancestor.heupdysplasie) || 'hd_unknown');
        inc(this.getEDKey(ancestor.elleboogdysplasie) || 'ed_unknown');
        inc(this.getPLKey(ancestor.patella) || 'pl_unknown');
        inc(this.getEyesKey(ancestor.ogen) || 'eyes_unknown');
        inc(this.getDWLMKey(ancestor.dandyWalker !== undefined && ancestor.dandyWalker !== null ? ancestor.dandyWalker : ancestor.dandywalker) || 'dwlm_unknown');
        inc(this.getThyroidKey(ancestor.schildklier) || 'thyroid_unknown');
        inc(this.getLUWKey(ancestor.LUW !== undefined && ancestor.LUW !== null ? ancestor.LUW : ancestor.luw) || 'luw_unknown');
        inc(this.getHcPeKey(ancestor.HC !== undefined && ancestor.HC !== null ? ancestor.HC : ancestor.hc, 'hc') || 'hc_unknown');
        inc(this.getHcPeKey(ancestor.PE !== undefined && ancestor.PE !== null ? ancestor.PE : ancestor.pe, 'pe') || 'pe_unknown');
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
    
    /**
     * Maak de toekomstige pup modal - GEFIXT: Gebruik customTitle als die is meegegeven
     */
    async createFuturePuppyModal(futurePuppy, selectedTeef, selectedReu, coiResult, healthAnalysis, customTitle = null, pedigreeTree) {
        const modalId = 'rtc-futurePuppyModal';
        
        // Verwijder bestaande modal
        const existingModal = document.getElementById(modalId);
        if (existingModal) {
            existingModal.remove();
        }
        
        // GEFIXT: Bepaal de titel
        // Als er een customTitle is meegegeven, gebruik die direct
        // Anders genereer de titel met reu en teef namen
        let title;
        if (customTitle) {
            title = customTitle;
        } else {
            title = this.t('futurePuppyTitle', { 
                reu: selectedReu.naam || '?', 
                teef: selectedTeef.naam || '?' 
            });
        }
        
        const modalHTML = `
            <div class="modal fade" id="${modalId}" tabindex="-1" aria-labelledby="rtcFuturePuppyModalLabel" aria-hidden="true">
                <div class="modal-dialog modal-fullscreen">
                    <div class="modal-content">
                        <div class="modal-header bg-success text-white">
                            <h5 class="modal-title" id="rtcFuturePuppyModalLabel">
                                <i class="bi bi-diagram-3 me-2"></i> ${title}
                            </h5>
                            <div class="d-flex gap-2">
                                <button class="btn btn-sm btn-light btn-back" id="rtcBackButton" style="display: none;">
                                    <i class="bi bi-arrow-left me-1"></i> ${this.t('back')}
                                </button>
                                <button class="btn btn-sm btn-light btn-influence" id="rtcBtnInfluenceAnalysis">
                                    <i class="bi bi-dna me-1"></i> ${window.influenceAnalyzer ? window.influenceAnalyzer.getButtonTitle() : this.t('influenceAnalysis')}
                                </button>
                                <button class="btn btn-sm btn-light btn-print">
                                    <i class="bi bi-printer me-1"></i> ${this.t('print')}
                                </button>
                                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="${this.t('close')}"></button>
                            </div>
                        </div>
                        <div class="modal-body p-0" style="overflow: hidden;">
                            <div class="rtc-pedigree-mobile-wrapper" id="rtcFuturePuppyMobileWrapper">
                                <div class="rtc-pedigree-container-compact" id="rtcFuturePuppyContainer">
                                    <div class="text-center py-5">
                                        <div class="spinner-border text-success" role="status">
                                            <span class="visually-hidden">${this.t('loadingPedigree')}</span>
                                        </div>
                                        <p class="mt-3">${this.t('loadingPedigree')}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- GEÏSOLEERDE Popup overlay voor toekomstige pup details -->
            <div class="rtc-pedigree-popup-overlay" id="rtcPedigreePopupOverlay" style="display: none;">
                <div class="rtc-pedigree-popup-container" id="rtcPedigreePopupContainer"></div>
            </div>
            
            <style>
                /* UNIEKE PREFIX VOOR ALLE CSS - VOOR ISOLATIE */
                /* MOBIELE WRAPPER - ZELFDE ALS STAMBOOMMANAGER */
                .rtc-pedigree-mobile-wrapper {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    background: #f8f9fa;
                    position: relative;
                    border-radius: 12px;
                }
                
                /* HORIZONTALE PEDIGREE CONTAINER - ZELFDE ALS STAMBOOMMANAGER */
                .rtc-pedigree-container-compact {
                    padding: 15px !important;
                    margin: 0 !important;
                    width: 100% !important;
                    background: #f8f9fa;
                    overflow-x: auto !important;
                    overflow-y: auto !important;
                    position: relative;
                    min-height: 0 !important;
                    box-sizing: border-box !important;
                    border-radius: inherit;
                    display: flex !important;
                    justify-content: center !important; /* CENTREREN VAN ALLE GENERATIES */
                }
                
                .rtc-pedigree-grid-compact {
                    display: flex;
                    flex-direction: row;
                    height: auto;
                    min-width: fit-content;
                    padding: 10px 15px !important;
                    gap: 20px;
                    align-items: flex-start;
                    box-sizing: border-box !important;
                    margin: 0 auto !important; /* CENTREREN */
                }
                
                /* GENERATIE KOLOM - VERTICALE STACK VAN LIGGENDE CARDS */
                .rtc-pedigree-generation-col {
                    display: flex;
                    flex-direction: column;
                    height: auto;
                    justify-content: flex-start;
                    min-width: 0;
                }
                
                .rtc-pedigree-generation-col.gen0,
                .rtc-pedigree-generation-col.gen1,
                .rtc-pedigree-generation-col.gen2,
                .rtc-pedigree-generation-col.gen3,
                .rtc-pedigree-generation-col.gen4 {
                    gap: 4px !important;
                }
                
                /* BASIS LIGGENDE CARDS - ZELFDE ALS STAMBOOMMANAGER */
                .rtc-pedigree-card-compact.horizontal {
                    background: white;
                    border-radius: 6px;
                    border: 1px solid #dee2e6;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.08);
                    cursor: pointer;
                    transition: all 0.2s;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    margin: 0 !important;
                    padding: 0 !important;
                    flex-shrink: 0;
                }
                
                /* ZELFDE BREEDTE VOOR ALLE GENERATIES - VERSCHILLENDE HOOGTE */
                .rtc-pedigree-card-compact.horizontal.gen0,
                .rtc-pedigree-card-compact.horizontal.gen1,
                .rtc-pedigree-card-compact.horizontal.gen2 {
                    width: 160px !important;
                    height: 145px !important;
                }
                
                /* OVERGROOTOUDERS: 60% HOOGTE VAN NORMALE CARDS */
                .rtc-pedigree-card-compact.horizontal.gen3 {
                    width: 160px !important;
                    height: 70px !important;
                }
                
                /* OVER-OVERGROOTOUDERS: 34px HOOGTE (verhoogd om header te kunnen tonen) */
                .rtc-pedigree-card-compact.horizontal.gen4 {
                    width: 160px !important;
                    height: 34px !important;
                    min-height: 34px !important;
                }
                
                /* Hoofdhond extra styling */
                .rtc-pedigree-card-compact.horizontal.main-dog-compact {
                    border: 2px solid #198754 !important;
                    background: #f0fff4;
                    width: 170px !important;
                    height: 145px !important;
                }
                
                /* Geslacht kleuren */
                .rtc-pedigree-card-compact.horizontal.male {
                    border-left: 4px solid #0d6efd !important;
                }
                
                .rtc-pedigree-card-compact.horizontal.female {
                    border-left: 4px solid #dc3545 !important;
                }
                
                .rtc-pedigree-card-compact.horizontal:hover {
                    box-shadow: 0 2px 5px rgba(0,0,0,0.12);
                    transform: translateY(-1px);
                    z-index: 1;
                    position: relative;
                }
                
                .rtc-pedigree-card-compact.horizontal.empty {
                    background: #f8f9fa;
                    cursor: default;
                    opacity: 0.6;
                }
                
                .rtc-pedigree-card-compact.horizontal.empty:hover {
                    transform: none !important;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.08) !important;
                }
                
                /* CARD HEADER */
                .rtc-pedigree-card-header-compact.horizontal {
                    color: white;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    overflow: hidden;
                    flex-shrink: 0;
                }
                
                /* Header voor gen0, gen1, gen2 */
                .rtc-pedigree-card-compact.horizontal.gen0 .rtc-pedigree-card-header-compact.horizontal,
                .rtc-pedigree-card-compact.horizontal.gen1 .rtc-pedigree-card-header-compact.horizontal,
                .rtc-pedigree-card-compact.horizontal.gen2 .rtc-pedigree-card-header-compact.horizontal {
                    padding: 5px 8px;
                    font-size: 0.7rem;
                    min-height: 22px;
                }
                
                /* Header voor gen3 (overgrootouders) */
                .rtc-pedigree-card-compact.horizontal.gen3 .rtc-pedigree-card-header-compact.horizontal {
                    padding: 3px 6px;
                    font-size: 0.56rem;
                    min-height: 16px;
                }
                
                /* Header voor gen4 (over-overgrootouders) - ZELFDE ALS STAMBOOMMANAGER */
                .rtc-pedigree-card-compact.horizontal.gen4 .rtc-pedigree-card-header-compact.horizontal {
                    padding: 2px 4px !important;
                    font-size: 0.52rem !important;
                    min-height: 14px !important;
                    max-height: 14px !important;
                }
                
                .rtc-pedigree-card-header-compact.horizontal.bg-success {
                    background: #198754 !important;
                }
                
                .rtc-pedigree-card-header-compact.horizontal.bg-primary {
                    background: #0d6efd !important;
                }
                
                .rtc-pedigree-card-header-compact.horizontal.bg-secondary {
                    background: #6c757d !important;
                }
                
                .rtc-relation-compact {
                    display: flex;
                    align-items: center;
                    gap: 3px;
                    font-weight: 600;
                    overflow: hidden;
                    flex: 1;
                }
                
                .rtc-relation-text {
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    font-size: inherit;
                }
                
                .rtc-main-dot {
                    color: #ffc107;
                    font-size: 0.7rem;
                    flex-shrink: 0;
                }
                
                .rtc-gender-icon-compact {
                    flex-shrink: 0;
                    margin-left: 4px;
                }
                
                /* CARD BODY */
                .rtc-pedigree-card-body-compact.horizontal {
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    flex: 1;
                }
                
                /* Body voor gen0, gen1, gen2 */
                .rtc-pedigree-card-compact.horizontal.gen0 .rtc-pedigree-card-body-compact.horizontal,
                .rtc-pedigree-card-compact.horizontal.gen1 .rtc-pedigree-card-body-compact.horizontal,
                .rtc-pedigree-card-compact.horizontal.gen2 .rtc-pedigree-card-body-compact.horizontal {
                    padding: 6px 8px;
                }
                
                /* Body voor gen3 (overgrootouders) */
                .rtc-pedigree-card-compact.horizontal.gen3 .rtc-pedigree-card-body-compact.horizontal {
                    padding: 4px 6px;
                }
                
                /* Body voor gen4 (over-overgrootouders) - ZELFDE ALS STAMBOOMMANAGER */
                .rtc-pedigree-card-compact.horizontal.gen4 .rtc-pedigree-card-body-compact.horizontal {
                    padding: 2px 4px !important;
                    display: flex !important;
                    align-items: center !important;
                    justify-content: center !important;
                }
                
                /* CARD ROWS voor liggende layout */
                .rtc-card-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 4px;
                    overflow: hidden;
                }
                
                .rtc-card-row-1 {
                    margin-bottom: 2px;
                }
                
                .rtc-card-row-2 {
                    margin-bottom: 2px;
                }
                
                .rtc-card-row-3 {
                    margin-top: auto;
                }
                
                .rtc-card-row-1-only {
                    margin: 0 !important;
                    padding: 0 !important;
                    height: 100% !important;
                    align-items: center !important;
                    justify-content: center !important;
                }
                
                /* NAAM + KENNEL COMBINATIE STYLING */
                .rtc-dog-name-kennel-compact {
                    font-weight: 600;
                    color: #0d6efd;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    line-height: 1.1;
                    width: 100%;
                }
                
                /* STYLE VOOR GEN4 - ALLEEN NAAM MET KLEINE LETTERGROOTTE - ZELFDE ALS STAMBOOMMANAGER */
                .rtc-dog-name-kennel-only {
                    font-weight: 600;
                    color: #0d6efd;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    line-height: 1;
                    width: 100%;
                    font-size: 0.5rem;
                    text-align: center;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 2px;
                }
                
                /* TEKST GROOTTES PER GENERATIE */
                .rtc-pedigree-card-compact.horizontal.gen0 .rtc-dog-name-kennel-compact,
                .rtc-pedigree-card-compact.horizontal.gen1 .rtc-dog-name-kennel-compact,
                .rtc-pedigree-card-compact.horizontal.gen2 .rtc-dog-name-kennel-compact {
                    font-size: 0.75rem;
                }
                
                .rtc-pedigree-card-compact.horizontal.gen0 .rtc-dog-pedigree-compact,
                .rtc-pedigree-card-compact.horizontal.gen1 .rtc-dog-pedigree-compact,
                .rtc-pedigree-card-compact.horizontal.gen2 .rtc-dog-pedigree-compact,
                .rtc-pedigree-card-compact.horizontal.gen0 .rtc-dog-breed-compact,
                .rtc-pedigree-card-compact.horizontal.gen1 .rtc-dog-breed-compact,
                .rtc-pedigree-card-compact.horizontal.gen2 .rtc-dog-breed-compact {
                    font-size: 0.65rem;
                }
                
                .rtc-pedigree-card-compact.horizontal.gen0 .rtc-click-hint-compact,
                .rtc-pedigree-card-compact.horizontal.gen1 .rtc-click-hint-compact,
                .rtc-pedigree-card-compact.horizontal.gen2 .rtc-click-hint-compact {
                    font-size: 0.55rem;
                }
                
                /* Overgrootouders (gen3) */
                .rtc-pedigree-card-compact.horizontal.gen3 .rtc-dog-name-kennel-compact {
                    font-size: 0.6rem;
                }
                
                .rtc-pedigree-card-compact.horizontal.gen3 .rtc-dog-pedigree-compact,
                .rtc-pedigree-card-compact.horizontal.gen3 .rtc-dog-breed-compact {
                    font-size: 0.52rem;
                }
                
                .rtc-pedigree-card-compact.horizontal.gen3 .rtc-click-hint-compact {
                    font-size: 0.44rem;
                }
                
                /* Over-overgrootouders (gen4) - geen extra info, alleen naam */
                .rtc-pedigree-card-compact.horizontal.gen4 .rtc-dog-pedigree-compact,
                .rtc-pedigree-card-compact.horizontal.gen4 .rtc-dog-breed-compact,
                .rtc-pedigree-card-compact.horizontal.gen4 .rtc-click-hint-compact {
                    display: none !important;
                }
                
                /* Algemene tekst styling */
                .rtc-dog-pedigree-compact {
                    font-weight: 600;
                    color: #495057;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    line-height: 1.1;
                    flex: 1;
                }
                
                .rtc-dog-breed-compact {
                    color: #28a745;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    line-height: 1.1;
                    flex: 1;
                    text-align: right;
                }
                
                .rtc-no-data-text {
                    color: #6c757d;
                    font-style: italic;
                    line-height: 1.3;
                    font-size: 0.7rem;
                }
                
                /* Click hint met fototoestelicoon - IDENTIEK AAN STAMBOOMMANAGER */
                .rtc-click-hint-compact {
                    color: #6c757d;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 3px;
                    line-height: 1;
                    width: 100%;
                    padding-top: 2px;
                    border-top: 1px dashed #dee2e6;
                    font-size: 0.55rem;
                }
                
                .rtc-click-hint-compact .bi-camera {
                    color: #1a15f4;
                    font-size: 0.7rem;
                }
                
                /* UITROEPTEKEN STYLING - ZELFDE ALS STAMBOOMMANAGER */
                .rtc-click-hint-compact .bi-exclamation-triangle-fill,
                .rtc-dog-name-kennel-only .bi-exclamation-triangle-fill {
                    filter: drop-shadow(0 0 1px rgba(0,0,0,0.2));
                }
                
                /* Lege card styling */
                .rtc-pedigree-card-compact.horizontal.empty {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                
                /* VISUELE VERBINDINGEN */
                .rtc-pedigree-generation-col {
                    position: relative;
                }
                
                .rtc-pedigree-generation-col:not(:first-child)::before {
                    content: '';
                    position: absolute;
                    left: -10px;
                    top: 50%;
                    width: 10px;
                    height: 1px;
                    background: #adb5bd;
                    opacity: 0.5;
                }
                
                /* Overgrootouder en over-overgrootouder styling */
                .rtc-pedigree-card-compact.horizontal.gen3,
                .rtc-pedigree-card-compact.horizontal.gen4 {
                    opacity: 0.9;
                }
                
                .rtc-pedigree-card-compact.horizontal.gen3:hover,
                .rtc-pedigree-card-compact.horizontal.gen4:hover {
                    opacity: 1;
                }
                
                /* LUW/LTV BADGE STYLING */
                .badge-luw {
                    background-color: #17a2b8 !important;
                    color: white !important;
                }
                
                /* MOBIELE AANPASSINGEN */
                @media (max-width: 767px) {
                    #rtc-futurePuppyModal.modal.fade .modal-dialog {
                        max-width: 100%;
                        margin: 0.5rem auto;
                        height: auto;
                    }
                    
                    #rtc-futurePuppyModal.modal.fade .modal-content {
                        width: 100%;
                        height: auto;
                        margin: 0;
                        border-radius: 12px;
                        display: flex;
                        flex-direction: column;
                    }
                    
                    #rtc-futurePuppyModal.modal.fade .modal-header {
                        margin: 0;
                        padding: 0.75rem 1rem;
                        border: none;
                        width: 100%;
                        flex-shrink: 0;
                        min-height: auto;
                        z-index: 1;
                        border-radius: 12px 12px 0 0;
                    }
                    
                    #rtc-futurePuppyModal.modal.fade .modal-body {
                        width: 100%;
                        padding: 0;
                        margin: 0;
                        flex: 1 1 auto;
                        overflow: hidden;
                        min-height: 0;
                        max-height: 640px;
                        border-radius: 0 0 12px 12px;
                    }
                    
                    .rtc-pedigree-mobile-wrapper {
                        width: 100%;
                        height: 100%;
                        display: flex;
                        flex-direction: column;
                        background: #f8f9fa;
                        border-radius: 0 0 12px 12px;
                    }
                    
                    .rtc-pedigree-container-compact {
                        height: 640px !important;
                        overflow-x: auto !important;
                        overflow-y: hidden !important;
                        padding: 10px !important;
                        -webkit-overflow-scrolling: touch;
                        display: flex;
                        flex-direction: column;
                        border-radius: 0 0 12px 12px;
                        justify-content: center !important;
                    }
                    
                    .rtc-pedigree-grid-compact {
                        display: flex !important;
                        flex-direction: row !important;
                        flex-wrap: nowrap !important;
                        height: 100% !important;
                        min-width: max-content !important;
                        padding: 10px 15px !important;
                        gap: 15px !important;
                        margin: 0 auto !important;
                        align-items: stretch !important;
                        box-sizing: border-box !important;
                        width: auto !important;
                    }
                    
                    .rtc-pedigree-generation-col {
                        display: flex !important;
                        flex-direction: column !important;
                        height: 100% !important;
                        flex-shrink: 0 !important;
                        padding: 0 !important;
                        margin: 0 !important;
                        position: relative;
                        justify-content: center !important;
                        align-items: flex-start !important;
                    }
                    
                    .rtc-pedigree-generation-col.gen0 {
                        justify-content: center !important;
                        align-items: flex-start !important;
                        min-width: 220px !important;
                        width: 220px !important;
                        gap: 4px !important;
                    }
                    
                    .rtc-pedigree-generation-col.gen1 {
                        justify-content: center !important;
                        align-items: flex-start !important;
                        min-width: 220px !important;
                        width: 220px !important;
                        gap: 4px !important;
                    }
                    
                    .rtc-pedigree-generation-col.gen1 > .rtc-pedigree-card-compact.horizontal:nth-child(2) {
                        margin-top: -2px !important;
                    }
                    
                    .rtc-pedigree-generation-col.gen1 > .rtc-pedigree-card-compact.horizontal:nth-child(3) {
                        margin-top: 2px !important;
                    }
                    
                    .rtc-pedigree-generation-col.gen2 {
                        justify-content: center !important;
                        align-items: flex-start !important;
                        min-width: 220px !important;
                        width: 220px !important;
                        gap: 4px !important;
                    }
                    
                    .rtc-pedigree-generation-col.gen2 > .rtc-pedigree-card-compact.horizontal:nth-child(2),
                    .rtc-pedigree-generation-col.gen2 > .rtc-pedigree-card-compact.horizontal:nth-child(3) {
                        margin-top: -4px !important;
                    }
                    
                    .rtc-pedigree-generation-col.gen2 > .rtc-pedigree-card-compact.horizontal:nth-child(4),
                    .rtc-pedigree-generation-col.gen2 > .rtc-pedigree-card-compact.horizontal:nth-child(5) {
                        margin-top: 4px !important;
                    }
                    
                    .rtc-pedigree-generation-col.gen3 {
                        justify-content: center !important;
                        align-items: flex-start !important;
                        min-width: 220px !important;
                        width: 220px !important;
                        gap: 4px !important;
                    }
                    
                    .rtc-pedigree-generation-col.gen4 {
                        justify-content: center !important;
                        align-items: flex-start !important;
                        min-width: 220px !important;
                        width: 220px !important;
                        gap: 4px !important;
                    }
                    
                    .rtc-pedigree-card-compact.horizontal.gen0,
                    .rtc-pedigree-card-compact.horizontal.gen1,
                    .rtc-pedigree-card-compact.horizontal.gen2 {
                        width: 220px !important;
                        height: 145px !important;
                        margin: 0 !important;
                        flex-shrink: 0 !important;
                    }
                    
                    .rtc-pedigree-card-compact.horizontal.gen3 {
                        width: 220px !important;
                        height: 70px !important;
                        margin: 0 !important;
                        flex-shrink: 0 !important;
                    }
                    
                    .rtc-pedigree-card-compact.horizontal.gen4 {
                        width: 220px !important;
                        height: 34px !important;
                        margin: 0 !important;
                        flex-shrink: 0 !important;
                    }
                    
                    .rtc-pedigree-card-compact.horizontal.main-dog-compact {
                        width: 220px !important;
                        height: 145px !important;
                        margin: 0 !important;
                        flex-shrink: 0 !important;
                    }
                }
                
                @media (max-width: 480px) {
                    .rtc-pedigree-container-compact {
                        height: 640px !important;
                        padding: 8px !important;
                    }
                    
                    .rtc-pedigree-grid-compact {
                        padding: 8px 12px !important;
                        gap: 4px !important;
                    }
                    
                    .rtc-pedigree-card-compact.horizontal.gen0,
                    .rtc-pedigree-card-compact.horizontal.gen1,
                    .rtc-pedigree-card-compact.horizontal.gen2 {
                        width: 220px !important;
                        height: 145px !important;
                    }
                    
                    .rtc-pedigree-card-compact.horizontal.gen3 {
                        width: 220px !important;
                        height: 70px !important;
                    }
                    
                    .rtc-pedigree-card-compact.horizontal.gen4 {
                        width: 220px !important;
                        height: 34px !important;
                    }
                    
                    .rtc-pedigree-card-compact.horizontal.main-dog-compact {
                        width: 220px !important;
                        height: 145px !important;
                    }
                    
                    .rtc-pedigree-generation-col {
                        min-width: 220px !important;
                        width: 220px !important;
                    }
                    
                    .rtc-pedigree-generation-col.gen0,
                    .rtc-pedigree-generation-col.gen1,
                    .rtc-pedigree-generation-col.gen2,
                    .rtc-pedigree-generation-col.gen3,
                    .rtc-pedigree-generation-col.gen4 {
                        min-width: 220px !important;
                        width: 220px !important;
                    }
                }
                
                /* DESKTOP STYLES */
                @media (min-width: 768px) {
                    #rtc-futurePuppyModal.modal.fade .modal-dialog.modal-fullscreen {
                        width: 100vw !important;
                        height: 100vh !important;
                        margin: 0 !important;
                        max-width: none !important;
                        padding: 0 !important;
                    }
                    
                    #rtc-futurePuppyModal.modal.fade .modal-content {
                        width: 100% !important;
                        height: 100vh !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        border: none !important;
                        border-radius: 0 !important;
                        display: flex !important;
                        flex-direction: column !important;
                    }
                    
                    #rtc-futurePuppyModal.modal.fade .modal-header {
                        margin: 0 !important;
                        padding: 0.75rem 1rem !important;
                        border: none !important;
                        width: 100% !important;
                        flex-shrink: 0 !important;
                        min-height: auto !important;
                        z-index: 1;
                    }
                    
                    #rtc-futurePuppyModal.modal.fade .modal-body {
                        width: 100% !important;
                        padding: 0 !important;
                        margin: 0 !important;
                        flex: 1 1 auto !important;
                        overflow: hidden !important;
                        min-height: 0 !important;
                    }
                    
                    .rtc-pedigree-mobile-wrapper {
                        height: 100%;
                        border-radius: 0;
                    }
                    
                    .rtc-pedigree-container-compact {
                        height: calc(100vh - 60px) !important;
                        overflow-x: auto !important;
                        overflow-y: hidden !important;
                        align-items: center;
                        padding: 0 !important;
                        display: flex;
                        border-radius: 0;
                        justify-content: center !important;
                    }
                    
                    .rtc-pedigree-grid-compact {
                        flex-direction: row;
                        height: 100%;
                        min-width: fit-content;
                        padding: 0 20px !important;
                        gap: 25px;
                        align-items: center;
                        box-sizing: border-box !important;
                        margin: 0 auto !important; /* CENTREREN */
                    }
                    
                    .rtc-pedigree-generation-col {
                        display: flex;
                        flex-direction: column;
                        height: 100%;
                        justify-content: center;
                        min-width: 0;
                    }
                    
                    .rtc-pedigree-generation-col.gen0 {
                        gap: 4px !important;
                    }
                    
                    .rtc-pedigree-generation-col.gen1 {
                        gap: 4px !important;
                    }
                    
                    .rtc-pedigree-generation-col.gen2 {
                        gap: 4px !important;
                    }
                    
                    .rtc-pedigree-generation-col.gen3 {
                        gap: 4px !important;
                        justify-content: center;
                    }
                    
                    .rtc-pedigree-generation-col.gen4 {
                        gap: 4px !important;
                        justify-content: center;
                    }
                    
                    .rtc-pedigree-card-compact.horizontal.gen0,
                    .rtc-pedigree-card-compact.horizontal.gen1,
                    .rtc-pedigree-card-compact.horizontal.gen2 {
                        width: 200px !important;
                        height: 145px !important;
                    }
                    
                    .rtc-pedigree-card-compact.horizontal.gen3 {
                        width: 200px !important;
                        height: 70px !important;
                    }
                    
                    .rtc-pedigree-card-compact.horizontal.gen4 {
                        width: 200px !important;
                        height: 34px !important;
                    }
                    
                    .rtc-pedigree-card-compact.horizontal.main-dog-compact {
                        width: 200px !important;
                        height: 145px !important;
                    }
                    
                    .rtc-pedigree-card-compact.horizontal.gen0 .rtc-dog-name-kennel-compact,
                    .rtc-pedigree-card-compact.horizontal.gen1 .rtc-dog-name-kennel-compact,
                    .rtc-pedigree-card-compact.horizontal.gen2 .rtc-dog-name-kennel-compact {
                        font-size: 0.8rem;
                    }
                    
                    .rtc-pedigree-card-compact.horizontal.gen0 .rtc-dog-pedigree-compact,
                    .rtc-pedigree-card-compact.horizontal.gen1 .rtc-dog-pedigree-compact,
                    .rtc-pedigree-card-compact.horizontal.gen2 .rtc-dog-pedigree-compact,
                    .rtc-pedigree-card.compact.horizontal.gen2 .rtc-dog-breed-compact {
                        font-size: 0.7rem;
                    }
                    
                    .rtc-pedigree-card-compact.horizontal.gen0 .rtc-click-hint-compact,
                    .rtc-pedigree-card-compact.horizontal.gen1 .rtc-click-hint-compact,
                    .rtc-pedigree-card-compact.horizontal.gen2 .rtc-click-hint-compact {
                        font-size: 0.6rem;
                    }
                    
                    .rtc-pedigree-card-compact.horizontal.gen3 .rtc-dog-name-kennel-compact {
                        font-size: 0.64rem;
                    }
                    
                    .rtc-pedigree-card-compact.horizontal.gen3 .rtc-dog-pedigree-compact,
                    .rtc-pedigree-card-compact.horizontal.gen3 .rtc-dog-breed-compact {
                        font-size: 0.56rem;
                    }
                    
                    .rtc-pedigree-card-compact.horizontal.gen3 .rtc-click-hint-compact {
                        font-size: 0.48rem;
                    }
                }
                
                @media (min-width: 1024px) and (max-width: 1365px) {
                    .rtc-pedigree-container-compact {
                        height: calc(100vh - 60px) !important;
                    }
                    
                    .rtc-pedigree-grid-compact {
                        gap: 15px;
                        padding: 0 12px !important;
                    }
                    
                    .rtc-pedigree-card-compact.horizontal.gen0,
                    .rtc-pedigree-card-compact.horizontal.gen1,
                    .rtc-pedigree-card-compact.horizontal.gen2 {
                        width: 200px !important;
                        height: 145px !important;
                    }
                    
                    .rtc-pedigree-card-compact.horizontal.gen3 {
                        width: 200px !important;
                        height: 70px !important;
                    }
                    
                    .rtc-pedigree-card-compact.horizontal.gen4 {
                        width: 200px !important;
                        height: 34px !important;
                    }
                    
                    .rtc-pedigree-card-compact.horizontal.main-dog-compact {
                        width: 200px !important;
                        height: 145px !important;
                    }
                }
                
                /* GEÏSOLEERDE DETAIL POPUP STYLES - IDENTIEK AAN STAMBOOMMANAGER */
                .rtc-pedigree-popup-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0, 0, 0, 0.7);
                    z-index: 1060;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    animation: rtc-fadeIn 0.3s;
                    overflow-y: auto;
                }
                
                @keyframes rtc-fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                
                .rtc-pedigree-popup-container {
                    background: white;
                    border-radius: 12px;
                    max-width: 400px;
                    max-height: 80vh;
                    overflow-y: auto;
                    animation: rtc-slideUp 0.3s;
                    box-shadow: 0 8px 30px rgba(0,0,0,0.3);
                    width: calc(100% - 20px);
                    margin: 10px;
                }
                
                /* LANDSCAPE OVERZICHT VOOR TOEKOMSTIGE PUP POPUP */
                .rtc-pedigree-popup-container.rtc-future-puppy-popup-container {
                    max-width: 420px;
                    max-height: 88vh;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                }
                
                .rtc-future-puppy-popup {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    max-height: inherit;
                }
                
                .rtc-future-puppy-header {
                    background: linear-gradient(135deg, #198754 0%, #157347 100%);
                    padding: 10px 16px;
                    flex-shrink: 0;
                }
                
                .rtc-future-puppy-title-wrap {
                    display: flex;
                    flex-direction: column;
                    min-width: 0;
                    flex: 1;
                }
                
                .rtc-future-puppy-subtitle {
                    font-size: 0.78rem;
                    color: rgba(255, 255, 255, 0.88);
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    margin-top: 1px;
                }
                
                .rtc-future-puppy-body {
                    padding: 12px;
                    overflow-y: auto;
                    flex: 1;
                    min-height: 0;
                }
                
                .rtc-future-puppy-top-strip {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                    margin-bottom: 10px;
                }
                
                .rtc-fp-kpi-group {
                    display: grid;
                    grid-template-columns: repeat(3, minmax(0, 1fr));
                    gap: 8px;
                }
                
                .rtc-fp-kpi-box {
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
                
                .rtc-fp-kpi-label {
                    font-size: 0.68rem;
                    font-weight: 600;
                    color: #6c757d;
                    line-height: 1.15;
                    margin-bottom: 2px;
                }
                
                .rtc-fp-kpi-value {
                    font-size: 0.98rem;
                    font-weight: 700;
                    color: #212529;
                    line-height: 1.2;
                }
                
                .rtc-fp-summary-box {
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
                
                .rtc-fp-summary-title {
                    font-weight: 700;
                    display: flex;
                    align-items: center;
                    gap: 5px;
                    line-height: 1.2;
                }
                
                .rtc-fp-summary-meta {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 8px;
                    font-size: 0.74rem;
                    color: #1f4f82;
                }
                
                .rtc-fp-section-bar {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 8px;
                    margin-bottom: 8px;
                    padding-bottom: 4px;
                    border-bottom: 2px solid #e9ecef;
                    flex-wrap: wrap;
                }
                
                .rtc-fp-section-title {
                    margin: 0;
                    font-size: 0.92rem;
                    font-weight: 700;
                    color: #343a40;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                }
                
                .rtc-fp-line-legend {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    font-size: 0.73rem;
                    font-weight: 600;
                    color: #495057;
                }
                
                .rtc-fp-legend-chip {
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                }
                
                .rtc-fp-legend-badge {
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
                
                .rtc-fp-legend-badge.mother {
                    background: #fce4ec;
                    color: #ad1457;
                }
                
                .rtc-fp-legend-badge.father {
                    background: #e3f2fd;
                    color: #0d47a1;
                }
                
                .rtc-health-cards-grid {
                    display: grid;
                    grid-template-columns: 1fr;
                    gap: 8px;
                }
                
                .rtc-health-card {
                    background: #ffffff;
                    border: 1px solid #dee2e6;
                    border-top: 3px solid #6c757d;
                    border-radius: 8px;
                    overflow: hidden;
                    display: flex;
                    flex-direction: column;
                    min-width: 0;
                }
                
                .rtc-health-card-header {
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
                
                .rtc-health-card-title {
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
                
                .rtc-health-col-label {
                    text-align: center;
                    font-size: 0.68rem;
                    font-weight: 700;
                    border-radius: 4px;
                    padding: 1px 0;
                }
                
                .rtc-health-col-label.mother {
                    background: #fce4ec;
                    color: #ad1457;
                }
                
                .rtc-health-col-label.father {
                    background: #e3f2fd;
                    color: #0d47a1;
                }
                
                .rtc-health-card-body {
                    display: flex;
                    flex-direction: column;
                }
                
                .rtc-health-card-row {
                    display: grid;
                    grid-template-columns: minmax(0, 1fr) 44px 44px;
                    align-items: center;
                    gap: 4px;
                    padding: 2.5px 8px;
                    border-bottom: 1px solid #f1f3f5;
                    font-size: 0.74rem;
                    line-height: 1.25;
                }
                
                .rtc-health-card-row:last-child {
                    border-bottom: none;
                }
                
                .rtc-health-card-row.is-unknown {
                    background: #fafbfc;
                    color: #6c757d;
                }
                
                .rtc-health-row-label {
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
                
                .rtc-health-count {
                    text-align: center;
                    font-variant-numeric: tabular-nums;
                    font-weight: 600;
                    border-radius: 4px;
                    padding: 1px 4px;
                    font-size: 0.73rem;
                    color: #adb5bd;
                }
                
                .rtc-health-count.tone-good {
                    background: #d1e7dd;
                    color: #0f5132;
                }
                
                .rtc-health-count.tone-warn {
                    background: #fff3cd;
                    color: #664d03;
                }
                
                .rtc-health-count.tone-bad {
                    background: #f8d7da;
                    color: #842029;
                }
                
                .rtc-health-count.tone-unknown {
                    background: #e9ecef;
                    color: #495057;
                }
                
                .rtc-future-puppy-footer {
                    padding: 8px 16px;
                    flex-shrink: 0;
                    justify-content: space-between;
                    align-items: center;
                    gap: 10px;
                    flex-wrap: wrap;
                }
                
                .rtc-fp-footer-totals {
                    font-size: 0.76rem;
                    color: #495057;
                }
                
                .rtc-future-puppy-footer .rtc-popup-close-btn {
                    min-width: 110px;
                    padding: 5px 18px;
                    font-size: 0.88rem;
                }
                
                @media (min-width: 768px) {
                    .rtc-pedigree-popup-container.rtc-future-puppy-popup-container {
                        max-width: min(940px, 95vw);
                        width: min(940px, 95vw);
                        max-height: 92vh;
                    }
                    
                    .rtc-future-puppy-top-strip {
                        flex-direction: row;
                        align-items: stretch;
                    }
                    
                    .rtc-fp-kpi-group {
                        flex: 0 0 360px;
                    }
                    
                    .rtc-fp-summary-box {
                        flex: 1;
                    }
                    
                    .rtc-health-cards-grid {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                        gap: 9px;
                    }
                }
                
                @media (min-width: 1024px) {
                    .rtc-pedigree-popup-container.rtc-future-puppy-popup-container {
                        max-width: min(1240px, 96vw);
                        width: min(1240px, 96vw);
                        max-height: 94vh;
                    }
                    
                    .rtc-future-puppy-body {
                        padding: 10px 14px;
                    }
                    
                    .rtc-fp-kpi-group {
                        flex: 0 0 390px;
                    }
                    
                    .rtc-health-cards-grid {
                        grid-template-columns: repeat(3, minmax(0, 1fr));
                        gap: 9px;
                    }
                    
                    .rtc-health-card-header {
                        padding: 4px 9px;
                    }
                    
                    .rtc-health-card-row {
                        padding: 2.5px 9px;
                    }
                }
                
                @keyframes rtc-slideUp {
                    from { 
                        opacity: 0;
                        transform: translateY(30px);
                    }
                    to { 
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                
                .rtc-dog-detail-popup {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                }
                
                .rtc-popup-header {
                    background: #0d6efd;
                    color: white;
                    padding: 12px 16px;
                    border-radius: 12px 12px 0 0;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    position: sticky;
                    top: 0;
                    z-index: 1;
                }
                
                .rtc-popup-title {
                    margin: 0;
                    font-size: 1.1rem;
                    display: flex;
                    align-items: center;
                    flex: 1;
                }
                
                /* Eigen kruisje styling - WIT KRUISJE - IDENTIEK AAN STAMBOOMMANAGER */
                .rtc-popup-header .rtc-btn-close {
                    display: inline-block;
                    width: 24px;
                    height: 24px;
                    background: transparent;
                    border: none;
                    position: relative;
                    cursor: pointer;
                    opacity: 0.8;
                    z-index: 2;
                    filter: invert(1) grayscale(100%) brightness(200%) !important;
                }
                
                .rtc-popup-header .rtc-btn-close::before,
                .rtc-popup-header .rtc-btn-close::after {
                    content: '';
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    width: 18px;
                    height: 2px;
                    background: #000 !important;
                    transform-origin: center;
                }
                
                .rtc-popup-header .rtc-btn-close::before {
                    transform: translate(-50%, -50%) rotate(45deg);
                }
                
                .rtc-popup-header .rtc-btn-close::after {
                    transform: translate(-50%, -50%) rotate(-45deg);
                }
                
                .rtc-popup-header .rtc-btn-close:hover {
                    opacity: 1;
                }
                
                .rtc-popup-body {
                    padding: 15px;
                    flex: 1;
                    overflow-y: auto;
                    -webkit-overflow-scrolling: touch;
                }
                
                /* INFO SECTIES - IDENTIEK AAN STAMBOOMMANAGER */
                .rtc-info-section {
                    margin-bottom: 20px;
                }
                
                .rtc-info-section h6 {
                    color: #495057;
                    margin-bottom: 10px;
                    padding-bottom: 6px;
                    border-bottom: 2px solid #e9ecef;
                    display: flex;
                    align-items: center;
                    font-size: 1rem;
                }
                
                .rtc-info-grid {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }
                
                .rtc-info-row {
                    display: grid !important;
                    grid-template-columns: 1fr 1fr !important;
                    gap: 8px !important;
                    margin-bottom: 0 !important;
                    width: 100% !important;
                }
                
                .rtc-info-item {
                    display: flex;
                    flex-direction: column;
                    width: 100% !important;
                    min-width: 0 !important;
                }
                
                .rtc-info-item-half {
                    grid-column: span 1 !important;
                    width: 100% !important;
                }
                
                .rtc-info-item-full {
                    grid-column: 1 / -1 !important;
                    width: 100% !important;
                    margin-bottom: 4px;
                }
                
                /* DRIE WAARDES NAAST ELKAAR - ZELFDE ALS STAMBOOMMANAGER */
                .rtc-three-values-row {
                    display: flex !important;
                    flex-direction: row !important;
                    justify-content: space-between !important;
                    align-items: stretch !important;
                    gap: 8px !important;
                    margin: 10px 0 !important;
                    width: 100% !important;
                }
                
                .rtc-value-box {
                    flex: 1 !important;
                    display: flex !important;
                    flex-direction: column !important;
                    align-items: center !important;
                    justify-content: center !important;
                    text-align: center !important;
                    padding: 8px 4px !important;
                    background: #f8f9fa !important;
                    border-radius: 6px !important;
                    border: 1px solid #dee2e6 !important;
                    min-height: 60px !important;
                    min-width: 0 !important;
                }
                
                .rtc-value-label {
                    font-size: 0.68rem !important;
                    font-weight: 600 !important;
                    color: #495057 !important;
                    margin-bottom: 4px !important;
                    line-height: 1.2 !important;
                    white-space: normal !important;
                    word-break: break-word !important;
                    overflow-wrap: break-word !important;
                    hyphens: auto !important;
                    width: 100% !important;
                    display: block !important;
                }
                
                .rtc-value-number {
                    font-size: 0.85rem !important;
                    font-weight: bold !important;
                    line-height: 1.2 !important;
                    color: #212529 !important;
                }
                
                .rtc-coi-value {
                    font-weight: bold !important;
                }
                
                .rtc-info-label {
                    font-weight: 600;
                    color: #495057;
                    font-size: 0.9rem;
                    margin-bottom: 2px;
                    line-height: 1.2;
                }
                
                .rtc-info-value {
                    color: #212529;
                    font-size: 0.95rem;
                    line-height: 1.3;
                    word-break: break-word;
                }
                
                .rtc-remarks-box {
                    background: #f8f9fa;
                    border: 1px solid #dee2e6;
                    padding: 12px;
                    border-radius: 6px;
                    font-style: italic;
                    color: #495057;
                    font-size: 0.95rem;
                    line-height: 1.5;
                }
                
                /* THUMBNAILS SECTIE IN POPUP - IDENTIEK AAN STAMBOOMMANAGER */
                .photos-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 6px;
                    margin-bottom: 10px;
                    max-width: 240px;
                    margin-left: auto;
                    margin-right: auto;
                }
                
                .photo-thumbnail {
                    position: relative;
                    aspect-ratio: 1 / 1;
                    border-radius: 4px;
                    overflow: hidden;
                    cursor: pointer;
                    border: 2px solid transparent;
                    transition: all 0.2s;
                }
                
                .photo-thumbnail:hover {
                    border-color: #0d6efd;
                    transform: scale(1.05);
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
                    background: rgba(0, 0, 0, 0.3);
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
                    font-size: 1.2rem;
                }
                
                .photo-hint {
                    text-align: center;
                    margin-bottom: 15px;
                    font-size: 0.85rem;
                }
                
                .rtc-popup-footer {
                    padding: 16px 20px;
                    border-top: 1px solid #dee2e6;
                    display: flex;
                    justify-content: center;
                    background: #f8f9fa;
                    border-radius: 0 0 12px 12px;
                }
                
                .rtc-popup-close-btn {
                    min-width: 130px;
                    padding: 10px 25px;
                    font-size: 1rem;
                }
                
                /* HEALTH BADGES - IDENTIEK AAN STAMBOOMMANAGER */
                .badge-hd {
                    background-color: #dc3545 !important;
                    color: white !important;
                }
                
                .badge-ed {
                    background-color: #fd7e14 !important;
                    color: white !important;
                }
                
                .badge-pl {
                    background-color: #6f42c1 !important;
                    color: white !important;
                }
                
                .badge-eyes {
                    background-color: #20c997 !important;
                    color: white !important;
                }
                
                .badge-dandy {
                    background-color: #6610f2 !important;
                    color: white !important;
                }
                
                .badge-thyroid {
                    background-color: #e83e8c !important;
                    color: white !important;
                }
                
                .badge-luw {
                    background-color: #17a2b8 !important;
                    color: white !important;
                }
                
                .badge-hc {
                    background-color: #0d6efd !important;
                    color: white !important;
                }
                
                .badge-pe {
                    background-color: #6610f2 !important;
                    color: white !important;
                }
                
                /* RESPONSIVE STYLES */
                @media (max-width: 767px) {
                    /* DRIE WAARDES NAAST ELKAAR OP MOBIEL */
                    .rtc-three-values-row {
                        gap: 4px !important;
                        margin: 8px 0 !important;
                    }
                    
                    .rtc-value-box {
                        padding: 6px 3px !important;
                        min-height: 55px !important;
                    }
                    
                    .rtc-value-label {
                        font-size: 0.61rem !important;
                    }
                    
                    .rtc-value-number {
                        font-size: 0.8rem !important;
                    }
                }
                
                @media (max-width: 480px) {
                    .rtc-three-values-row {
                        gap: 3px !important;
                    }
                    
                    .rtc-value-box {
                        padding: 5px 2px !important;
                        min-height: 50px !important;
                    }
                    
                    .rtc-value-label {
                        font-size: 0.58rem !important;
                    }
                    
                    .rtc-value-number {
                        font-size: 0.75rem !important;
                    }
                }
            </style>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        this.currentModal = new bootstrap.Modal(document.getElementById(modalId));
        this.currentModal.show();
        
        // **NIEUW: Setup back button event**
        this.setupFuturePuppyModalEvents(pedigreeTree);
        
        // Render de stamboom - gebruik de meegegeven pedigreeTree (al geladen)
        await this.renderFuturePuppyPedigree(futurePuppy, selectedTeef, selectedReu, coiResult, healthAnalysis, pedigreeTree);
        
        // **EXACT DEZELFDE EVENT LISTENERS ALS STAMBOOMMANAGER - GEBRUIKT PHOTOVIEWER**
        this.setupPhotoEventListeners();
    }
    
    setupFuturePuppyModalEvents(pedigreeTree) {
        const modal = document.getElementById('rtc-futurePuppyModal');
        if (!modal) return;
        
        const printBtn = modal.querySelector('.btn-print');
        if (printBtn) {
            printBtn.addEventListener('click', () => {
                window.print();
            });
        }
        
        // **NIEUW: Back button event listener**
        const backBtn = modal.querySelector('.btn-back');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                this.goBackInPedigree();
            });
        }
        
        // NIEUW: Event listener voor DNA analyse knop
        const influenceBtn = modal.querySelector('.btn-influence');
        if (influenceBtn) {
            influenceBtn.addEventListener('click', () => {
                // Zorg dat InfluenceAnalyzer beschikbaar is
                if (window.influenceAnalyzer) {
                    // Initialiseer met deze module voor vertalingen
                    window.influenceAnalyzer.setMainModule(this);
                    
                    // Roep de analyse aan met de pedigreeTree
                    window.influenceAnalyzer.showInfluenceAnalysis(pedigreeTree);
                } else {
                    console.error('InfluenceAnalyzer niet beschikbaar');
                    this.mainModule.showAlert('DNA analyse module niet beschikbaar', 'warning');
                }
            });
        }
        
        // **NIEUW: Modal hidden event om stack te resetten**
        modal.addEventListener('hidden.bs.modal', () => {
            this.resetPedigreeStack();
            this.updateBackButtonVisibility();
        });
    }
    
    // **NIEUW: Update back button visibility**
    updateBackButtonVisibility() {
        const backButton = document.getElementById('rtcBackButton');
        if (backButton) {
            if (this.pedigreeStack.length > 1) {
                backButton.style.display = 'inline-block';
            } else {
                backButton.style.display = 'none';
            }
        }
    }
    
    // **NIEUW: Reset pedigree stack**
    resetPedigreeStack() {
        this.pedigreeStack = [];
        this.currentPedigreeTree = null;
    }
    
    // **NIEUW: Go back in pedigree stack (zoals StamboomManager)**
    async goBackInPedigree() {
        if (this.pedigreeStack.length <= 1) {
            // Geen vorige stamboom, sluit de popup als die open is
            const popupOverlay = document.getElementById('rtcPedigreePopupOverlay');
            if (popupOverlay && popupOverlay.style.display !== 'none') {
                popupOverlay.style.display = 'none';
            }
            return;
        }
        
        // Verwijder de huidige van de stack
        this.pedigreeStack.pop();
        
        // Haal de vorige op
        const previousState = this.pedigreeStack[this.pedigreeStack.length - 1];
        
        if (previousState && previousState.pedigreeTree) {
            let title;
            if (previousState.isFuturePuppy) {
                title = this.t('futurePuppyTitle', { 
                    reu: this.selectedReu?.naam || '?', 
                    teef: this.selectedTeef?.naam || '?' 
                });
            } else {
                title = this.t('pedigreeTitle').replace('{name}', previousState.dogName);
            }
            
            const modalTitle = document.getElementById('rtcFuturePuppyModalLabel');
            if (modalTitle) {
                modalTitle.textContent = title;
            }
            
            // Render de vorige stamboom
            await this.renderExistingPedigree(previousState.pedigreeTree, previousState.coiResult, previousState.healthAnalysis);
            this.updateBackButtonVisibility();
        }
    }
    
    // **NIEUW: Render bestaande stamboom (voor stack navigatie)**
    async renderExistingPedigree(pedigreeTree, savedCoiResult = null, savedHealthAnalysis = null) {
        const container = document.getElementById('rtcFuturePuppyContainer');
        if (!container) return;
        
        // Maak alle cards asynchroon
        const mainDogCard = await this.generateDogCard(pedigreeTree.mainDog, this.t('mainDog'), true, 0);
        const fatherCard = await this.generateDogCard(pedigreeTree.father, this.t('father'), false, 1);
        const motherCard = await this.generateDogCard(pedigreeTree.mother, this.t('mother'), false, 1);
        
        const paternalGrandfatherCard = await this.generateDogCard(pedigreeTree.paternalGrandfather, this.t('grandfather'), false, 2);
        const paternalGrandmotherCard = await this.generateDogCard(pedigreeTree.paternalGrandmother, this.t('grandmother'), false, 2);
        const maternalGrandfatherCard = await this.generateDogCard(pedigreeTree.maternalGrandfather, this.t('grandfather'), false, 2);
        const maternalGrandmotherCard = await this.generateDogCard(pedigreeTree.maternalGrandmother, this.t('grandmother'), false, 2);
        
        const paternalGreatGrandfather1Card = await this.generateDogCard(pedigreeTree.paternalGreatGrandfather1, this.t('greatGrandfather'), false, 3);
        const paternalGreatGrandmother1Card = await this.generateDogCard(pedigreeTree.paternalGreatGrandmother1, this.t('greatGrandmother'), false, 3);
        const paternalGreatGrandfather2Card = await this.generateDogCard(pedigreeTree.paternalGreatGrandfather2, this.t('greatGrandfather'), false, 3);
        const paternalGreatGrandmother2Card = await this.generateDogCard(pedigreeTree.paternalGreatGrandmother2, this.t('greatGrandmother'), false, 3);
        const maternalGreatGrandfather1Card = await this.generateDogCard(pedigreeTree.maternalGreatGrandfather1, this.t('greatGrandfather'), false, 3);
        const maternalGreatGrandmother1Card = await this.generateDogCard(pedigreeTree.maternalGreatGrandmother1, this.t('greatGrandmother'), false, 3);
        const maternalGreatGrandfather2Card = await this.generateDogCard(pedigreeTree.maternalGreatGrandfather2, this.t('greatGrandfather'), false, 3);
        const maternalGreatGrandmother2Card = await this.generateDogCard(pedigreeTree.maternalGreatGrandmother2, this.t('greatGrandmother'), false, 3);
        
        // Over-overgrootouders (generatie 4)
        const paternalGreatGreatGrandfather1Card = await this.generateDogCard(pedigreeTree.paternalGreatGreatGrandfather1, this.t('greatGreatGrandfather'), false, 4);
        const paternalGreatGreatGrandmother1Card = await this.generateDogCard(pedigreeTree.paternalGreatGreatGrandmother1, this.t('greatGreatGrandmother'), false, 4);
        const paternalGreatGreatGrandfather2Card = await this.generateDogCard(pedigreeTree.paternalGreatGreatGrandfather2, this.t('greatGreatGrandfather'), false, 4);
        const paternalGreatGreatGrandmother2Card = await this.generateDogCard(pedigreeTree.paternalGreatGreatGrandmother2, this.t('greatGreatGrandmother'), false, 4);
        const paternalGreatGreatGrandfather3Card = await this.generateDogCard(pedigreeTree.paternalGreatGreatGrandfather3, this.t('greatGreatGrandfather'), false, 4);
        const paternalGreatGreatGrandmother3Card = await this.generateDogCard(pedigreeTree.paternalGreatGreatGrandmother3, this.t('greatGreatGrandmother'), false, 4);
        const paternalGreatGreatGrandfather4Card = await this.generateDogCard(pedigreeTree.paternalGreatGreatGrandfather4, this.t('greatGreatGrandfather'), false, 4);
        const paternalGreatGreatGrandmother4Card = await this.generateDogCard(pedigreeTree.paternalGreatGreatGrandmother4, this.t('greatGreatGrandmother'), false, 4);
        const maternalGreatGreatGrandfather1Card = await this.generateDogCard(pedigreeTree.maternalGreatGreatGrandfather1, this.t('greatGreatGrandfather'), false, 4);
        const maternalGreatGreatGrandmother1Card = await this.generateDogCard(pedigreeTree.maternalGreatGreatGrandmother1, this.t('greatGreatGrandmother'), false, 4);
        const maternalGreatGreatGrandfather2Card = await this.generateDogCard(pedigreeTree.maternalGreatGreatGrandfather2, this.t('greatGreatGrandfather'), false, 4);
        const maternalGreatGreatGrandmother2Card = await this.generateDogCard(pedigreeTree.maternalGreatGreatGrandmother2, this.t('greatGreatGrandmother'), false, 4);
        const maternalGreatGreatGrandfather3Card = await this.generateDogCard(pedigreeTree.maternalGreatGreatGrandfather3, this.t('greatGreatGrandfather'), false, 4);
        const maternalGreatGreatGrandmother3Card = await this.generateDogCard(pedigreeTree.maternalGreatGreatGrandmother3, this.t('greatGreatGrandmother'), false, 4);
        const maternalGreatGreatGrandfather4Card = await this.generateDogCard(pedigreeTree.maternalGreatGreatGrandfather4, this.t('greatGreatGrandfather'), false, 4);
        const maternalGreatGreatGrandmother4Card = await this.generateDogCard(pedigreeTree.maternalGreatGreatGrandmother4, this.t('greatGreatGrandmother'), false, 4);
        
        const gridHTML = `
            <div class="rtc-pedigree-grid-compact">
                <div class="rtc-pedigree-generation-col gen0">
                    ${mainDogCard}
                </div>
                
                <div class="rtc-pedigree-generation-col gen1">
                    ${fatherCard}
                    ${motherCard}
                </div>
                
                <div class="rtc-pedigree-generation-col gen2">
                    ${paternalGrandfatherCard}
                    ${paternalGrandmotherCard}
                    ${maternalGrandfatherCard}
                    ${maternalGrandmotherCard}
                </div>
                
                <div class="rtc-pedigree-generation-col gen3">
                    ${paternalGreatGrandfather1Card}
                    ${paternalGreatGrandmother1Card}
                    ${paternalGreatGrandfather2Card}
                    ${paternalGreatGrandmother2Card}
                    ${maternalGreatGrandfather1Card}
                    ${maternalGreatGrandmother1Card}
                    ${maternalGreatGrandfather2Card}
                    ${maternalGreatGrandmother2Card}
                </div>
                
                <div class="rtc-pedigree-generation-col gen4">
                    ${paternalGreatGreatGrandfather1Card}
                    ${paternalGreatGreatGrandmother1Card}
                    ${paternalGreatGreatGrandfather2Card}
                    ${paternalGreatGreatGrandmother2Card}
                    ${paternalGreatGreatGrandfather3Card}
                    ${paternalGreatGreatGrandmother3Card}
                    ${paternalGreatGreatGrandfather4Card}
                    ${paternalGreatGreatGrandmother4Card}
                    ${maternalGreatGreatGrandfather1Card}
                    ${maternalGreatGreatGrandmother1Card}
                    ${maternalGreatGreatGrandfather2Card}
                    ${maternalGreatGreatGrandmother2Card}
                    ${maternalGreatGreatGrandfather3Card}
                    ${maternalGreatGreatGrandmother3Card}
                    ${maternalGreatGreatGrandfather4Card}
                    ${maternalGreatGreatGrandmother4Card}
                </div>
            </div>
        `;
        
        container.innerHTML = gridHTML;
        
        // Voeg click events toe aan alle cards (behalve virtuele pup)
        this.setupCardClickEvents();
        
        // Als de main dog een virtuele pup is, voeg speciale handler toe
        if (pedigreeTree.mainDog && pedigreeTree.mainDog.id === -999999) {
            const fallbackCoi = savedCoiResult || { coi6Gen: '0.000', coiAllGen: '0.000', kinship6Gen: '0.000', avk6Gen: '0.00', avkUnique: 0, avkTotal: 0 };
            const fallbackHealth = savedHealthAnalysis || { motherLine: { total: 0, counts: {} }, fatherLine: { total: 0, counts: {} } };
            setTimeout(() => {
                this.addFuturePuppyClickHandler(pedigreeTree.mainDog, fallbackCoi, fallbackHealth);
            }, 100);
        }
    }
    
    // **AANGEPASTE METHODE: Gebruikt nu PhotoViewer in plaats van eigen showLargePhoto**
    setupPhotoEventListeners() {
        const thumbnailClickHandler = (e) => {
            const thumbnail = e.target.closest('.photo-thumbnail');
            if (thumbnail) {
                e.preventDefault();
                e.stopPropagation();
                
                const photoSrc = thumbnail.getAttribute('data-photo-src');
                const dogName = thumbnail.getAttribute('data-dog-name') || '';
                
                console.log('ReuTeefStamboom: Foto geklikt, gebruik PhotoViewer, src:', photoSrc ? photoSrc.substring(0, 100) + '...' : 'geen src');
                
                if (photoSrc && photoSrc.trim() !== '') {
                    // Gebruik de globale PhotoViewer instance
                    if (window.photoViewer) {
                        window.photoViewer.showPhoto(photoSrc, dogName);
                    } else {
                        console.error('ReuTeefStamboom: PhotoViewer niet beschikbaar');
                    }
                } else {
                    console.error('ReuTeefStamboom: Geen geldige foto src gevonden in attribuut');
                    // Probeer img src als fallback
                    const imgElement = thumbnail.querySelector('img');
                    if (imgElement && imgElement.src) {
                        console.log('ReuTeefStamboom: Gebruik img src als fallback:', imgElement.src.substring(0, 100) + '...');
                        if (window.photoViewer) {
                            window.photoViewer.showPhoto(imgElement.src, dogName);
                        }
                    }
                }
            }
        };
        
        // Alleen listeners toevoegen voor onze eigen elementen
        document.addEventListener('click', thumbnailClickHandler);
        
        // Escape key handler voor onze eigen overlay (alleen voor popup)
        const escapeKeyHandler = (e) => {
            if (e.key === 'Escape') {
                const popupOverlay = document.getElementById('rtcPedigreePopupOverlay');
                if (popupOverlay && popupOverlay.style.display !== 'none') {
                    popupOverlay.style.display = 'none';
                }
            }
        };
        
        document.addEventListener('keydown', escapeKeyHandler);
    }
    
    async renderFuturePuppyPedigree(futurePuppy, selectedTeef, selectedReu, coiResult, healthAnalysis, pedigreeTree) {
        const container = document.getElementById('rtcFuturePuppyContainer');
        if (!container) return;
        
        // Gebruik de meegegeven pedigreeTree (al opgebouwd in showFuturePuppyPedigree)
        
        // Maak alle cards asynchroon - foto's zijn al gecached door loadAllPhotosForPedigree
        const mainDogCard = await this.generateDogCard(futurePuppy, this.t('mainDog'), true, 0);
        const fatherCard = await this.generateDogCard(selectedReu, this.t('father'), false, 1);
        const motherCard = await this.generateDogCard(selectedTeef, this.t('mother'), false, 1);
        
        const paternalGrandfatherCard = await this.generateDogCard(pedigreeTree.paternalGrandfather, this.t('grandfather'), false, 2);
        const paternalGrandmotherCard = await this.generateDogCard(pedigreeTree.paternalGrandmother, this.t('grandmother'), false, 2);
        const maternalGrandfatherCard = await this.generateDogCard(pedigreeTree.maternalGrandfather, this.t('grandfather'), false, 2);
        const maternalGrandmotherCard = await this.generateDogCard(pedigreeTree.maternalGrandmother, this.t('grandmother'), false, 2);
        
        const paternalGreatGrandfather1Card = await this.generateDogCard(pedigreeTree.paternalGreatGrandfather1, this.t('greatGrandfather'), false, 3);
        const paternalGreatGrandmother1Card = await this.generateDogCard(pedigreeTree.paternalGreatGrandmother1, this.t('greatGrandmother'), false, 3);
        const paternalGreatGrandfather2Card = await this.generateDogCard(pedigreeTree.paternalGreatGrandfather2, this.t('greatGrandfather'), false, 3);
        const paternalGreatGrandmother2Card = await this.generateDogCard(pedigreeTree.paternalGreatGrandmother2, this.t('greatGrandmother'), false, 3);
        const maternalGreatGrandfather1Card = await this.generateDogCard(pedigreeTree.maternalGreatGrandfather1, this.t('greatGrandfather'), false, 3);
        const maternalGreatGrandmother1Card = await this.generateDogCard(pedigreeTree.maternalGreatGrandmother1, this.t('greatGrandmother'), false, 3);
        const maternalGreatGrandfather2Card = await this.generateDogCard(pedigreeTree.maternalGreatGrandfather2, this.t('greatGrandfather'), false, 3);
        const maternalGreatGrandmother2Card = await this.generateDogCard(pedigreeTree.maternalGreatGrandmother2, this.t('greatGrandmother'), false, 3);
        
        // Over-overgrootouders (generatie 4) - MET VERTAALDE TEKSTEN
        const paternalGreatGreatGrandfather1Card = await this.generateDogCard(pedigreeTree.paternalGreatGreatGrandfather1, this.t('greatGreatGrandfather'), false, 4);
        const paternalGreatGreatGrandmother1Card = await this.generateDogCard(pedigreeTree.paternalGreatGreatGrandmother1, this.t('greatGreatGrandmother'), false, 4);
        const paternalGreatGreatGrandfather2Card = await this.generateDogCard(pedigreeTree.paternalGreatGreatGrandfather2, this.t('greatGreatGrandfather'), false, 4);
        const paternalGreatGreatGrandmother2Card = await this.generateDogCard(pedigreeTree.paternalGreatGreatGrandmother2, this.t('greatGreatGrandmother'), false, 4);
        const paternalGreatGreatGrandfather3Card = await this.generateDogCard(pedigreeTree.paternalGreatGreatGrandfather3, this.t('greatGreatGrandfather'), false, 4);
        const paternalGreatGreatGrandmother3Card = await this.generateDogCard(pedigreeTree.paternalGreatGreatGrandmother3, this.t('greatGreatGrandmother'), false, 4);
        const paternalGreatGreatGrandfather4Card = await this.generateDogCard(pedigreeTree.paternalGreatGreatGrandfather4, this.t('greatGreatGrandfather'), false, 4);
        const paternalGreatGreatGrandmother4Card = await this.generateDogCard(pedigreeTree.paternalGreatGreatGrandmother4, this.t('greatGreatGrandmother'), false, 4);
        const maternalGreatGreatGrandfather1Card = await this.generateDogCard(pedigreeTree.maternalGreatGreatGrandfather1, this.t('greatGreatGrandfather'), false, 4);
        const maternalGreatGreatGrandmother1Card = await this.generateDogCard(pedigreeTree.maternalGreatGreatGrandmother1, this.t('greatGreatGrandmother'), false, 4);
        const maternalGreatGreatGrandfather2Card = await this.generateDogCard(pedigreeTree.maternalGreatGreatGrandfather2, this.t('greatGreatGrandfather'), false, 4);
        const maternalGreatGreatGrandmother2Card = await this.generateDogCard(pedigreeTree.maternalGreatGreatGrandmother2, this.t('greatGreatGrandmother'), false, 4);
        const maternalGreatGreatGrandfather3Card = await this.generateDogCard(pedigreeTree.maternalGreatGreatGrandfather3, this.t('greatGreatGrandfather'), false, 4);
        const maternalGreatGreatGrandmother3Card = await this.generateDogCard(pedigreeTree.maternalGreatGreatGrandmother3, this.t('greatGreatGrandmother'), false, 4);
        const maternalGreatGreatGrandfather4Card = await this.generateDogCard(pedigreeTree.maternalGreatGreatGrandfather4, this.t('greatGreatGrandfather'), false, 4);
        const maternalGreatGreatGrandmother4Card = await this.generateDogCard(pedigreeTree.maternalGreatGreatGrandmother4, this.t('greatGreatGrandmother'), false, 4);
        
        const gridHTML = `
            <div class="rtc-pedigree-grid-compact">
                <!-- Generatie 0: Toekomstige Pup -->
                <div class="rtc-pedigree-generation-col gen0">
                    ${mainDogCard}
                </div>
                
                <!-- Generatie 1: Ouders -->
                <div class="rtc-pedigree-generation-col gen1">
                    ${fatherCard}
                    ${motherCard}
                </div>
                
                <!-- Generatie 2: Grootouders -->
                <div class="rtc-pedigree-generation-col gen2">
                    ${paternalGrandfatherCard}
                    ${paternalGrandmotherCard}
                    ${maternalGrandfatherCard}
                    ${maternalGrandmotherCard}
                </div>
                
                <!-- Generatie 3: Overgrootouders -->
                <div class="rtc-pedigree-generation-col gen3">
                    ${paternalGreatGrandfather1Card}
                    ${paternalGreatGrandmother1Card}
                    ${paternalGreatGrandfather2Card}
                    ${paternalGreatGrandmother2Card}
                    ${maternalGreatGrandfather1Card}
                    ${maternalGreatGrandmother1Card}
                    ${maternalGreatGrandfather2Card}
                    ${maternalGreatGrandmother2Card}
                </div>
                
                <!-- Generatie 4: Over-overgrootouders - MET HEADER! -->
                <div class="rtc-pedigree-generation-col gen4">
                    ${paternalGreatGreatGrandfather1Card}
                    ${paternalGreatGreatGrandmother1Card}
                    ${paternalGreatGreatGrandfather2Card}
                    ${paternalGreatGreatGrandmother2Card}
                    ${paternalGreatGreatGrandfather3Card}
                    ${paternalGreatGreatGrandmother3Card}
                    ${paternalGreatGreatGrandfather4Card}
                    ${paternalGreatGreatGrandmother4Card}
                    ${maternalGreatGreatGrandfather1Card}
                    ${maternalGreatGreatGrandmother1Card}
                    ${maternalGreatGreatGrandfather2Card}
                    ${maternalGreatGreatGrandmother2Card}
                    ${maternalGreatGreatGrandfather3Card}
                    ${maternalGreatGreatGrandmother3Card}
                    ${maternalGreatGreatGrandfather4Card}
                    ${maternalGreatGreatGrandmother4Card}
                </div>
            </div>
        `;
        
        container.innerHTML = gridHTML;
        
        // Voeg click events toe aan alle cards
        this.setupCardClickEvents();
        
        // Voeg click handler toe voor de toekomstige pup card
        setTimeout(() => {
            this.addFuturePuppyClickHandler(futurePuppy, coiResult, healthAnalysis);
        }, 100);
    }
    
    // **AANGEPASTE generateDogCard methode - MET UITROEPTEKEN TOEGEVOEGD!**
    async generateDogCard(dog, relation, isMainDog = false, generation = 0) {
        if (!dog) {
            return `
                <div class="rtc-pedigree-card-compact horizontal empty gen${generation}" data-dog-id="0">
                    <div class="rtc-pedigree-card-header-compact horizontal bg-secondary">
                        <div class="rtc-relation-compact">${relation}</div>
                    </div>
                    <div class="rtc-pedigree-card-body-compact horizontal text-center py-3">
                        <div class="rtc-no-data-text">${this.t('noData')}</div>
                    </div>
                </div>
            `;
        }
        
        const genderIcon = dog.geslacht === 'reuen' ? 'bi-gender-male text-primary' : 
                          dog.geslacht === 'teven' ? 'bi-gender-female text-danger' : 'bi-question-circle text-secondary';
        
        const mainDogClass = isMainDog ? 'main-dog-compact' : '';
        const headerColor = isMainDog ? 'bg-success' : 'bg-secondary';
        
        const hasPhotos = dog.id > 0 ? await this.checkDogHasPhotos(dog.id) : false;
        const cameraIcon = hasPhotos ? '<i class="bi bi-camera text-danger ms-1"></i>' : '';
        
        // **NIEUW: Check of de hond belangrijke informatie heeft (opmerkingen of privé-notities)**
        const hasImportantInfo = dog.id > 0 ? await this.dogHasImportantInfo(dog) : false;
        const warningIcon = hasImportantInfo ? 
            `<i class="bi bi-exclamation-triangle-fill text-danger ms-1" style="font-size: 0.7rem;" title="${this.t('hasImportantInfo') || 'Belangrijke informatie beschikbaar'}"></i>` : '';
        
        const combinedName = dog.naam || this.t('unknown');
        const showKennel = dog.kennelnaam && dog.kennelnaam.trim() !== '';
        const fullDisplayText = combinedName + (showKennel ? ` ${dog.kennelnaam}` : '');
        
        // **NIEUW: Combineer camera en waarschuwing iconen voor de click-hint en gen4**
        const infoIcons = cameraIcon + warningIcon;
        
        // **GEN4 - MET HEADER EN ICONEN!**
        if (generation === 4) {
            return `
                <div class="rtc-pedigree-card-compact horizontal ${dog.geslacht === 'reuen' ? 'male' : 'female'} ${mainDogClass} gen${generation}" 
                     data-dog-id="${dog.id}" 
                     data-dog-name="${dog.naam || ''}"
                     data-relation="${relation}"
                     data-generation="${generation}"
                     data-has-photos="${hasPhotos}"
                     data-has-important-info="${hasImportantInfo}">
                    <!-- HEADER TOEGEVOEGD - ZELFDE ALS STAMBOOMMANAGER -->
                    <div class="rtc-pedigree-card-header-compact horizontal ${headerColor}">
                        <div class="rtc-relation-compact">
                            <span class="rtc-relation-text">${relation}</span>
                            ${isMainDog ? '<span class="rtc-main-dot">★</span>' : ''}
                        </div>
                        <div class="rtc-gender-icon-compact">
                            <i class="bi ${genderIcon}"></i>
                        </div>
                    </div>
                    <div class="rtc-pedigree-card-body-compact horizontal">
                        <div class="rtc-card-row rtc-card-row-1-only">
                            <div class="rtc-dog-name-kennel-only" title="${fullDisplayText}">
                                ${fullDisplayText}
                                ${infoIcons}
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }
        
        // Voor andere generaties (0-3): originele layout met iconen in click-hint
        const breedText = dog.ras && dog.id !== -999999 ? 
                         `<div class="rtc-dog-breed-compact" title="${dog.ras}">${dog.ras}</div>` : '';
        
        return `
            <div class="rtc-pedigree-card-compact horizontal ${dog.geslacht === 'reuen' ? 'male' : 'female'} ${mainDogClass} gen${generation}" 
                 data-dog-id="${dog.id}" 
                 data-dog-name="${dog.naam || ''}"
                 data-relation="${relation}"
                 data-generation="${generation}"
                 data-has-photos="${hasPhotos}"
                 data-has-important-info="${hasImportantInfo}">
                <div class="rtc-pedigree-card-header-compact horizontal ${headerColor}">
                    <div class="rtc-relation-compact">
                        <span class="rtc-relation-text">${relation}</span>
                        ${isMainDog ? '<span class="rtc-main-dot">★</span>' : ''}
                    </div>
                    <div class="rtc-gender-icon-compact">
                        <i class="bi ${genderIcon}"></i>
                    </div>
                </div>
                <div class="rtc-pedigree-card-body-compact horizontal">
                    <div class="rtc-card-row rtc-card-row-1">
                        <div class="rtc-dog-name-kennel-compact" title="${fullDisplayText}">
                            ${fullDisplayText}
                        </div>
                    </div>
                    
                    <div class="rtc-card-row rtc-card-row-2">
                        ${dog.stamboomnr ? `
                        <div class="rtc-dog-pedigree-compact" title="${dog.stamboomnr}">
                            ${dog.stamboomnr}
                        </div>
                        ` : ''}
                        
                        ${breedText}
                    </div>
                    
                    <div class="rtc-card-row rtc-card-row-3">
                        <div class="rtc-click-hint-compact">
                            <i class="bi bi-info-circle"></i> ${this.t('clickForDetails')}${infoIcons}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    buildFuturePuppyPedigreeTree(futurePuppy, selectedTeef, selectedReu) {
        const pedigreeTree = {
            mainDog: futurePuppy,
            father: selectedReu,
            mother: selectedTeef,
            paternalGrandfather: null,
            paternalGrandmother: null,
            maternalGrandfather: null,
            maternalGrandmother: null,
            paternalGreatGrandfather1: null,
            paternalGreatGrandmother1: null,
            paternalGreatGrandfather2: null,
            paternalGreatGrandmother2: null,
            maternalGreatGrandfather1: null,
            maternalGreatGrandmother1: null,
            maternalGreatGrandfather2: null,
            maternalGreatGrandmother2: null,
            // Over-overgrootouders velden
            paternalGreatGreatGrandfather1: null,
            paternalGreatGreatGrandmother1: null,
            paternalGreatGreatGrandfather2: null,
            paternalGreatGreatGrandmother2: null,
            paternalGreatGreatGrandfather3: null,
            paternalGreatGreatGrandmother3: null,
            paternalGreatGreatGrandfather4: null,
            paternalGreatGreatGrandmother4: null,
            maternalGreatGreatGrandfather1: null,
            maternalGreatGreatGrandmother1: null,
            maternalGreatGreatGrandfather2: null,
            maternalGreatGreatGrandmother2: null,
            maternalGreatGreatGrandfather3: null,
            maternalGreatGreatGrandmother3: null,
            maternalGreatGreatGrandfather4: null,
            maternalGreatGreatGrandmother4: null
        };
        
        // CORRECTIE: Gebruik EXACT dezelfde structuur als StamboomManager
        // Check beide vaderId en vader_id
        if (selectedReu) {
            const vaderId = selectedReu.vaderId || selectedReu.vader_id;
            if (vaderId) {
                pedigreeTree.paternalGrandfather = this.getDogById(vaderId);
            }
        }
        
        if (selectedReu) {
            const moederId = selectedReu.moederId || selectedReu.moeder_id;
            if (moederId) {
                pedigreeTree.paternalGrandmother = this.getDogById(moederId);
            }
        }
        
        if (selectedTeef) {
            const vaderId = selectedTeef.vaderId || selectedTeef.vader_id;
            if (vaderId) {
                pedigreeTree.maternalGrandfather = this.getDogById(vaderId);
            }
        }
        
        if (selectedTeef) {
            const moederId = selectedTeef.moederId || selectedTeef.moeder_id;
            if (moederId) {
                pedigreeTree.maternalGrandmother = this.getDogById(moederId);
            }
        }
        
        // Overgrootouders - CORRECTIE: zelfde structuur als StamboomManager
        if (pedigreeTree.paternalGrandfather) {
            const vaderId = pedigreeTree.paternalGrandfather.vaderId || pedigreeTree.paternalGrandfather.vader_id;
            if (vaderId) {
                pedigreeTree.paternalGreatGrandfather1 = this.getDogById(vaderId);
            }
        }
        
        if (pedigreeTree.paternalGrandfather) {
            const moederId = pedigreeTree.paternalGrandfather.moederId || pedigreeTree.paternalGrandfather.moeder_id;
            if (moederId) {
                pedigreeTree.paternalGreatGrandmother1 = this.getDogById(moederId);
            }
        }
        
        if (pedigreeTree.paternalGrandmother) {
            const vaderId = pedigreeTree.paternalGrandmother.vaderId || pedigreeTree.paternalGrandmother.vader_id;
            if (vaderId) {
                pedigreeTree.paternalGreatGrandfather2 = this.getDogById(vaderId);
            }
        }
        
        if (pedigreeTree.paternalGrandmother) {
            const moederId = pedigreeTree.paternalGrandmother.moederId || pedigreeTree.paternalGrandmother.moeder_id;
            if (moederId) {
                pedigreeTree.paternalGreatGrandmother2 = this.getDogById(moederId);
            }
        }
        
        if (pedigreeTree.maternalGrandfather) {
            const vaderId = pedigreeTree.maternalGrandfather.vaderId || pedigreeTree.maternalGrandfather.vader_id;
            if (vaderId) {
                pedigreeTree.maternalGreatGrandfather1 = this.getDogById(vaderId);
            }
        }
        
        if (pedigreeTree.maternalGrandfather) {
            const moederId = pedigreeTree.maternalGrandfather.moederId || pedigreeTree.maternalGrandfather.moeder_id;
            if (moederId) {
                pedigreeTree.maternalGreatGrandmother1 = this.getDogById(moederId);
            }
        }
        
        if (pedigreeTree.maternalGrandmother) {
            const vaderId = pedigreeTree.maternalGrandmother.vaderId || pedigreeTree.maternalGrandmother.vader_id;
            if (vaderId) {
                pedigreeTree.maternalGreatGrandfather2 = this.getDogById(vaderId);
            }
        }
        
        if (pedigreeTree.maternalGrandmother) {
            const moederId = pedigreeTree.maternalGrandmother.moederId || pedigreeTree.maternalGrandmother.moeder_id;
            if (moederId) {
                pedigreeTree.maternalGreatGrandmother2 = this.getDogById(moederId);
            }
        }
        
        // Over-overgrootouders (generatie 4) - CORRECTIE: zelfde structuur als StamboomManager
        if (pedigreeTree.paternalGreatGrandfather1) {
            const vaderId = pedigreeTree.paternalGreatGrandfather1.vaderId || pedigreeTree.paternalGreatGrandfather1.vader_id;
            if (vaderId) {
                pedigreeTree.paternalGreatGreatGrandfather1 = this.getDogById(vaderId);
            }
        }
        
        if (pedigreeTree.paternalGreatGrandfather1) {
            const moederId = pedigreeTree.paternalGreatGrandfather1.moederId || pedigreeTree.paternalGreatGrandfather1.moeder_id;
            if (moederId) {
                pedigreeTree.paternalGreatGreatGrandmother1 = this.getDogById(moederId);
            }
        }
        
        if (pedigreeTree.paternalGreatGrandmother1) {
            const vaderId = pedigreeTree.paternalGreatGrandmother1.vaderId || pedigreeTree.paternalGreatGrandmother1.vader_id;
            if (vaderId) {
                pedigreeTree.paternalGreatGreatGrandfather2 = this.getDogById(vaderId);
            }
        }
        
        if (pedigreeTree.paternalGreatGrandmother1) {
            const moederId = pedigreeTree.paternalGreatGrandmother1.moederId || pedigreeTree.paternalGreatGrandmother1.moeder_id;
            if (moederId) {
                pedigreeTree.paternalGreatGreatGrandmother2 = this.getDogById(moederId);
            }
        }
        
        if (pedigreeTree.paternalGreatGrandfather2) {
            const vaderId = pedigreeTree.paternalGreatGrandfather2.vaderId || pedigreeTree.paternalGreatGrandfather2.vader_id;
            if (vaderId) {
                pedigreeTree.paternalGreatGreatGrandfather3 = this.getDogById(vaderId);
            }
        }
        
        if (pedigreeTree.paternalGreatGrandfather2) {
            const moederId = pedigreeTree.paternalGreatGrandfather2.moederId || pedigreeTree.paternalGreatGrandfather2.moeder_id;
            if (moederId) {
                pedigreeTree.paternalGreatGreatGrandmother3 = this.getDogById(moederId);
            }
        }
        
        if (pedigreeTree.paternalGreatGrandmother2) {
            const vaderId = pedigreeTree.paternalGreatGrandmother2.vaderId || pedigreeTree.paternalGreatGrandmother2.vader_id;
            if (vaderId) {
                pedigreeTree.paternalGreatGreatGrandfather4 = this.getDogById(vaderId);
            }
        }
        
        if (pedigreeTree.paternalGreatGrandmother2) {
            const moederId = pedigreeTree.paternalGreatGrandmother2.moederId || pedigreeTree.paternalGreatGrandmother2.moeder_id;
            if (moederId) {
                pedigreeTree.paternalGreatGreatGrandmother4 = this.getDogById(moederId);
            }
        }
        
        if (pedigreeTree.maternalGreatGrandfather1) {
            const vaderId = pedigreeTree.maternalGreatGrandfather1.vaderId || pedigreeTree.maternalGreatGrandfather1.vader_id;
            if (vaderId) {
                pedigreeTree.maternalGreatGreatGrandfather1 = this.getDogById(vaderId);
            }
        }
        
        if (pedigreeTree.maternalGreatGrandfather1) {
            const moederId = pedigreeTree.maternalGreatGrandfather1.moederId || pedigreeTree.maternalGreatGrandfather1.moeder_id;
            if (moederId) {
                pedigreeTree.maternalGreatGreatGrandmother1 = this.getDogById(moederId);
            }
        }
        
        if (pedigreeTree.maternalGreatGrandmother1) {
            const vaderId = pedigreeTree.maternalGreatGrandmother1.vaderId || pedigreeTree.maternalGreatGrandmother1.vader_id;
            if (vaderId) {
                pedigreeTree.maternalGreatGreatGrandfather2 = this.getDogById(vaderId);
            }
        }
        
        if (pedigreeTree.maternalGreatGrandmother1) {
            const moederId = pedigreeTree.maternalGreatGrandmother1.moederId || pedigreeTree.maternalGreatGrandmother1.moeder_id;
            if (moederId) {
                pedigreeTree.maternalGreatGreatGrandmother2 = this.getDogById(moederId);
            }
        }
        
        if (pedigreeTree.maternalGreatGrandfather2) {
            const vaderId = pedigreeTree.maternalGreatGrandfather2.vaderId || pedigreeTree.maternalGreatGrandfather2.vader_id;
            if (vaderId) {
                pedigreeTree.maternalGreatGreatGrandfather3 = this.getDogById(vaderId);
            }
        }
        
        if (pedigreeTree.maternalGreatGrandfather2) {
            const moederId = pedigreeTree.maternalGreatGrandfather2.moederId || pedigreeTree.maternalGreatGrandfather2.moeder_id;
            if (moederId) {
                pedigreeTree.maternalGreatGreatGrandmother3 = this.getDogById(moederId);
            }
        }
        
        if (pedigreeTree.maternalGreatGrandmother2) {
            const vaderId = pedigreeTree.maternalGreatGrandmother2.vaderId || pedigreeTree.maternalGreatGrandmother2.vader_id;
            if (vaderId) {
                pedigreeTree.maternalGreatGreatGrandfather4 = this.getDogById(vaderId);
            }
        }
        
        if (pedigreeTree.maternalGreatGrandmother2) {
            const moederId = pedigreeTree.maternalGreatGrandmother2.moederId || pedigreeTree.maternalGreatGrandmother2.moeder_id;
            if (moederId) {
                pedigreeTree.maternalGreatGreatGrandmother4 = this.getDogById(moederId);
            }
        }
        
        return pedigreeTree;
    }
    
    setupCardClickEvents() {
        const cards = document.querySelectorAll('.rtc-pedigree-card-compact.horizontal:not(.empty)');
        cards.forEach(card => {
            // Verwijder bestaande listeners om duplicates te voorkomen
            const newCard = card.cloneNode(true);
            card.parentNode.replaceChild(newCard, card);
            
            newCard.addEventListener('click', async (e) => {
                const dogId = parseInt(newCard.getAttribute('data-dog-id'));
                if (dogId === 0) return;
                
                // Speciale behandeling voor toekomstige pup - geen stamboom navigatie
                if (dogId === -999999) {
                    // Deze wordt afgehandeld door addFuturePuppyClickHandler
                    return;
                }
                
                const dog = this.getDogById(dogId);
                if (!dog) return;
                
                const relation = newCard.getAttribute('data-relation') || '';
                // **NIEUW: Toon popup met stamboom knop (zoals StamboomManager)**
                await this.showDogDetailPopupWithPedigreeButton(dog, relation);
            });
        });
    }
    
    // **NIEUW: Detailpopup met "Toon stamboom" knop (zoals StamboomManager)**
    async showDogDetailPopupWithPedigreeButton(dog, relation) {
        if (!this._isActive) return;
        
        let overlay = document.getElementById('rtcPedigreePopupOverlay');
        let container = document.getElementById('rtcPedigreePopupContainer');
        
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'rtcPedigreePopupOverlay';
            overlay.className = 'rtc-pedigree-popup-overlay';
            overlay.style.display = 'none';
            document.body.appendChild(overlay);
            
            container = document.createElement('div');
            container.id = 'rtcPedigreePopupContainer';
            container.className = 'rtc-pedigree-popup-container';
            overlay.appendChild(container);
        }
        
        // Verwijder landscape-klasse van toekomstige pup popup voor reguliere hondendetails
        container.classList.remove('rtc-future-puppy-popup-container');
        
        // **NIEUW: Gebruik dezelfde popup HTML als StamboomManager met "Toon stamboom" knop**
        const popupHTML = await this.getDogDetailPopupWithPedigreeButtonHTML(dog, relation);
        container.innerHTML = popupHTML;
        
        overlay.style.display = 'flex';
        
        const closeButtons = container.querySelectorAll('.rtc-btn-close, .rtc-popup-close-btn');
        closeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                overlay.style.display = 'none';
            });
        });
        
        // **NIEUW: Event listener voor de "Toon stamboom" knop**
        const showPedigreeBtn = container.querySelector('.rtc-show-pedigree-btn');
        if (showPedigreeBtn) {
            showPedigreeBtn.addEventListener('click', async () => {
                const dogId = parseInt(showPedigreeBtn.getAttribute('data-dog-id'));
                if (dogId) {
                    const selectedDog = await this.getDogById(dogId);
                    if (selectedDog) {
                        // Sluit de popup
                        overlay.style.display = 'none';
                        // Toon de nieuwe stamboom met stack navigatie
                        await this.showSelectedDogPedigree(selectedDog);
                    }
                }
            });
        }
        
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                overlay.style.display = 'none';
            }
        });
    }
    
    // **NIEUW: Toon stamboom van geselecteerde hond met stack navigatie**
    async showSelectedDogPedigree(dog) {
        if (!this.initialized) {
            await this.initialize();
        }
        
        // Bouw de stamboom structuur voor de geselecteerde hond
        const pedigreeTree = await this.buildPedigreeTree(dog.id);
        if (!pedigreeTree) {
            this.mainModule.showAlert("Kon stamboom niet genereren", "danger");
            return;
        }
        
        // Laad alle foto's voor de stamboom
        await this.loadAllPhotosForPedigree(pedigreeTree);
        
        // Bewaar de huidige stamboom op de stack
        const currentPedigreeState = {
            dogId: dog.id,
            dogName: dog.naam || this.t('unknown'),
            pedigreeTree: pedigreeTree,
            isFuturePuppy: false
        };
        
        // Als de stack leeg is of de laatste is anders, push de nieuwe
        if (this.pedigreeStack.length === 0 || 
            this.pedigreeStack[this.pedigreeStack.length - 1].dogId !== dog.id) {
            this.pedigreeStack.push(currentPedigreeState);
        }
        
        // Update de modal titel
        const title = this.t('pedigreeTitle').replace('{name}', dog.naam || this.t('unknown'));
        const modalTitle = document.getElementById('rtcFuturePuppyModalLabel');
        if (modalTitle) {
            modalTitle.textContent = title;
        }
        
        // Render de stamboom in de bestaande modal
        await this.renderExistingPedigree(pedigreeTree);
        
        // Update back button zichtbaarheid
        this.updateBackButtonVisibility();
    }
    
    // **NIEUW: Bouw stamboom structuur voor een echte hond (zoals StamboomManager)**
    async buildPedigreeTree(dogId) {
        const pedigreeTree = {
            mainDog: null,
            father: null,
            mother: null,
            paternalGrandfather: null,
            paternalGrandmother: null,
            maternalGrandfather: null,
            maternalGrandmother: null,
            paternalGreatGrandfather1: null,
            paternalGreatGrandmother1: null,
            paternalGreatGrandfather2: null,
            paternalGreatGrandmother2: null,
            maternalGreatGrandfather1: null,
            maternalGreatGrandmother1: null,
            maternalGreatGrandfather2: null,
            maternalGreatGrandmother2: null,
            paternalGreatGreatGrandfather1: null,
            paternalGreatGreatGrandmother1: null,
            paternalGreatGreatGrandfather2: null,
            paternalGreatGreatGrandmother2: null,
            paternalGreatGreatGrandfather3: null,
            paternalGreatGreatGrandmother3: null,
            paternalGreatGreatGrandfather4: null,
            paternalGreatGreatGrandmother4: null,
            maternalGreatGreatGrandfather1: null,
            maternalGreatGreatGrandmother1: null,
            maternalGreatGreatGrandfather2: null,
            maternalGreatGreatGrandmother2: null,
            maternalGreatGreatGrandfather3: null,
            maternalGreatGreatGrandmother3: null,
            maternalGreatGreatGrandfather4: null,
            maternalGreatGreatGrandmother4: null
        };
        
        const mainDog = this.getDogById(dogId);
        if (!mainDog) return null;
        
        pedigreeTree.mainDog = mainDog;
        
        // Ouders
        if (mainDog.vader_id || mainDog.vaderId) {
            const vaderId = mainDog.vader_id || mainDog.vaderId;
            pedigreeTree.father = this.getDogById(vaderId);
        }
        
        if (mainDog.moeder_id || mainDog.moederId) {
            const moederId = mainDog.moeder_id || mainDog.moederId;
            pedigreeTree.mother = this.getDogById(moederId);
        }
        
        // Grootouders (generatie 2)
        if (pedigreeTree.father) {
            const vaderId = pedigreeTree.father.vader_id || pedigreeTree.father.vaderId;
            const moederId = pedigreeTree.father.moeder_id || pedigreeTree.father.moederId;
            
            if (vaderId) pedigreeTree.paternalGrandfather = this.getDogById(vaderId);
            if (moederId) pedigreeTree.paternalGrandmother = this.getDogById(moederId);
        }
        
        if (pedigreeTree.mother) {
            const vaderId = pedigreeTree.mother.vader_id || pedigreeTree.mother.vaderId;
            const moederId = pedigreeTree.mother.moeder_id || pedigreeTree.mother.moederId;
            
            if (vaderId) pedigreeTree.maternalGrandfather = this.getDogById(vaderId);
            if (moederId) pedigreeTree.maternalGrandmother = this.getDogById(moederId);
        }
        
        // Overgrootouders (generatie 3)
        if (pedigreeTree.paternalGrandfather) {
            const vaderId = pedigreeTree.paternalGrandfather.vader_id || pedigreeTree.paternalGrandfather.vaderId;
            const moederId = pedigreeTree.paternalGrandfather.moeder_id || pedigreeTree.paternalGrandfather.moederId;
            
            if (vaderId) pedigreeTree.paternalGreatGrandfather1 = this.getDogById(vaderId);
            if (moederId) pedigreeTree.paternalGreatGrandmother1 = this.getDogById(moederId);
        }
        
        if (pedigreeTree.paternalGrandmother) {
            const vaderId = pedigreeTree.paternalGrandmother.vader_id || pedigreeTree.paternalGrandmother.vaderId;
            const moederId = pedigreeTree.paternalGrandmother.moeder_id || pedigreeTree.paternalGrandmother.moederId;
            
            if (vaderId) pedigreeTree.paternalGreatGrandfather2 = this.getDogById(vaderId);
            if (moederId) pedigreeTree.paternalGreatGrandmother2 = this.getDogById(moederId);
        }
        
        if (pedigreeTree.maternalGrandfather) {
            const vaderId = pedigreeTree.maternalGrandfather.vader_id || pedigreeTree.maternalGrandfather.vaderId;
            const moederId = pedigreeTree.maternalGrandfather.moeder_id || pedigreeTree.maternalGrandfather.moederId;
            
            if (vaderId) pedigreeTree.maternalGreatGrandfather1 = this.getDogById(vaderId);
            if (moederId) pedigreeTree.maternalGreatGrandmother1 = this.getDogById(moederId);
        }
        
        if (pedigreeTree.maternalGrandmother) {
            const vaderId = pedigreeTree.maternalGrandmother.vader_id || pedigreeTree.maternalGrandmother.vaderId;
            const moederId = pedigreeTree.maternalGrandmother.moeder_id || pedigreeTree.maternalGrandmother.moederId;
            
            if (vaderId) pedigreeTree.maternalGreatGrandfather2 = this.getDogById(vaderId);
            if (moederId) pedigreeTree.maternalGreatGrandmother2 = this.getDogById(moederId);
        }
        
        // Over-overgrootouders (generatie 4)
        if (pedigreeTree.paternalGreatGrandfather1) {
            const vaderId = pedigreeTree.paternalGreatGrandfather1.vader_id || pedigreeTree.paternalGreatGrandfather1.vaderId;
            const moederId = pedigreeTree.paternalGreatGrandfather1.moeder_id || pedigreeTree.paternalGreatGrandfather1.moederId;
            
            if (vaderId) pedigreeTree.paternalGreatGreatGrandfather1 = this.getDogById(vaderId);
            if (moederId) pedigreeTree.paternalGreatGreatGrandmother1 = this.getDogById(moederId);
        }
        
        if (pedigreeTree.paternalGreatGrandmother1) {
            const vaderId = pedigreeTree.paternalGreatGrandmother1.vader_id || pedigreeTree.paternalGreatGrandmother1.vaderId;
            const moederId = pedigreeTree.paternalGreatGrandmother1.moeder_id || pedigreeTree.paternalGreatGrandmother1.moederId;
            
            if (vaderId) pedigreeTree.paternalGreatGreatGrandfather2 = this.getDogById(vaderId);
            if (moederId) pedigreeTree.paternalGreatGreatGrandmother2 = this.getDogById(moederId);
        }
        
        if (pedigreeTree.paternalGreatGrandfather2) {
            const vaderId = pedigreeTree.paternalGreatGrandfather2.vader_id || pedigreeTree.paternalGreatGrandfather2.vaderId;
            const moederId = pedigreeTree.paternalGreatGrandfather2.moeder_id || pedigreeTree.paternalGreatGrandfather2.moederId;
            
            if (vaderId) pedigreeTree.paternalGreatGreatGrandfather3 = this.getDogById(vaderId);
            if (moederId) pedigreeTree.paternalGreatGreatGrandmother3 = this.getDogById(moederId);
        }
        
        if (pedigreeTree.paternalGreatGrandmother2) {
            const vaderId = pedigreeTree.paternalGreatGrandmother2.vader_id || pedigreeTree.paternalGreatGrandmother2.vaderId;
            const moederId = pedigreeTree.paternalGreatGrandmother2.moeder_id || pedigreeTree.paternalGreatGrandmother2.moederId;
            
            if (vaderId) pedigreeTree.paternalGreatGreatGrandfather4 = this.getDogById(vaderId);
            if (moederId) pedigreeTree.paternalGreatGreatGrandmother4 = this.getDogById(moederId);
        }
        
        if (pedigreeTree.maternalGreatGrandfather1) {
            const vaderId = pedigreeTree.maternalGreatGrandfather1.vader_id || pedigreeTree.maternalGreatGrandfather1.vaderId;
            const moederId = pedigreeTree.maternalGreatGrandfather1.moeder_id || pedigreeTree.maternalGreatGrandfather1.moederId;
            
            if (vaderId) pedigreeTree.maternalGreatGreatGrandfather1 = this.getDogById(vaderId);
            if (moederId) pedigreeTree.maternalGreatGreatGrandmother1 = this.getDogById(moederId);
        }
        
        if (pedigreeTree.maternalGreatGrandmother1) {
            const vaderId = pedigreeTree.maternalGreatGrandmother1.vader_id || pedigreeTree.maternalGreatGrandmother1.vaderId;
            const moederId = pedigreeTree.maternalGreatGrandmother1.moeder_id || pedigreeTree.maternalGreatGrandmother1.moederId;
            
            if (vaderId) pedigreeTree.maternalGreatGreatGrandfather2 = this.getDogById(vaderId);
            if (moederId) pedigreeTree.maternalGreatGreatGrandmother2 = this.getDogById(moederId);
        }
        
        if (pedigreeTree.maternalGreatGrandfather2) {
            const vaderId = pedigreeTree.maternalGreatGrandfather2.vader_id || pedigreeTree.maternalGreatGrandfather2.vaderId;
            const moederId = pedigreeTree.maternalGreatGrandfather2.moeder_id || pedigreeTree.maternalGreatGrandfather2.moederId;
            
            if (vaderId) pedigreeTree.maternalGreatGreatGrandfather3 = this.getDogById(vaderId);
            if (moederId) pedigreeTree.maternalGreatGreatGrandmother3 = this.getDogById(moederId);
        }
        
        if (pedigreeTree.maternalGreatGrandmother2) {
            const vaderId = pedigreeTree.maternalGreatGrandmother2.vader_id || pedigreeTree.maternalGreatGrandmother2.vaderId;
            const moederId = pedigreeTree.maternalGreatGrandmother2.moeder_id || pedigreeTree.maternalGreatGrandmother2.moederId;
            
            if (vaderId) pedigreeTree.maternalGreatGreatGrandfather4 = this.getDogById(vaderId);
            if (moederId) pedigreeTree.maternalGreatGreatGrandmother4 = this.getDogById(moederId);
        }
        
        return pedigreeTree;
    }
    
    // **AANGEPASTE POPUP HTML MET LUW/LTV VELD - TOEGEVOEGD TUSSEN DANDY WALKER EN SCHILDKLIER**
    async getDogDetailPopupWithPedigreeButtonHTML(dog, relation = '') {
        if (!dog) return '';
        
        // Haal priveinfo op
        const privateNotes = await this.getPrivateInfoForDog(dog.stamboomnr);
        const hasPrivateInfo = privateNotes !== null && privateNotes.trim() !== '';
        
        const genderText = dog.geslacht === 'reuen' ? this.t('male') : 
                          dog.geslacht === 'teven' ? this.t('female') : this.t('unknown');
        
        const coiValues = this.calculateCOI(dog.id);
        const coiColor = this.getCOIColor(coiValues.coi6Gen);
        
        const photos = await this.getDogPhotos(dog.id);
        
        const combinedName = dog.naam || this.t('unknown');
        const showKennel = dog.kennelnaam && dog.kennelnaam.trim() !== '';
        const kennelSuffix = showKennel ? ` ${dog.kennelnaam}` : '';
        const headerText = combinedName + kennelSuffix;
        
        let photosHTML = '';
        if (photos.length > 0) {
            photosHTML = `
                <div class="rtc-info-section mb-3">
                    <h6><i class="bi bi-camera me-1"></i> ${this.t('photos')} (${photos.length})</h6>
                    <div class="photos-grid" id="rtcPhotosGrid${dog.id}">
                        ${photos.map((photo, index) => {
                            let thumbnailUrl = photo.thumbnail || photo.data;
                            let fullSizeUrl = photo.data;
                            
                            return `
                                <div class="photo-thumbnail" 
                                     data-photo-id="${photo.id || index}" 
                                     data-dog-id="${dog.id}" 
                                     data-dog-name="${dog.naam || ''}"
                                     data-photo-index="${index}"
                                     data-photo-src="${fullSizeUrl}"
                                     data-thumbnail-src="${thumbnailUrl}">
                                    <img src="${thumbnailUrl}"
                                         alt="${dog.naam || ''} - ${photo.filename || ''}" 
                                         class="thumbnail-img"
                                         loading="lazy">
                                    <div class="photo-hover">
                                        <i class="bi bi-zoom-in"></i>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                    <div class="photo-hint">
                        <small class="text-muted"><i class="bi bi-info-circle me-1"></i> ${this.t('clickToEnlarge')}</small>
                    </div>
                </div>
            `;
        }
        
        let privateInfoHTML = '';
        if (hasPrivateInfo) {
            privateInfoHTML = `
                <div class="rtc-info-section mb-2">
                    <h6><i class="bi bi-lock-fill me-1"></i> ${this.t('privateInfo')}</h6>
                    <div class="rtc-remarks-box" style="background-color: #fff3cd; border-color: #ffeaa7;">
                        ${privateNotes}
                    </div>
                </div>
            `;
        } else {
            privateInfoHTML = `
                <div class="rtc-info-section mb-2">
                    <h6><i class="bi bi-lock me-1"></i> ${this.t('privateInfo')}</h6>
                    <div class="text-muted">
                        <i>${this.t('privateInfoOwnerOnly')}</i>
                    </div>
                </div>
            `;
        }
        
        // LUW/LTV badge genereren (controleer zowel LUW als luw)
        const luwValue = dog.LUW || dog.luw;
        const luwBadge = luwValue ? this.getLUWBadge(luwValue) : null;
        
        return `
            <div class="rtc-dog-detail-popup">
                <div class="rtc-popup-header">
                    <h5 class="rtc-popup-title">
                        <i class="bi ${dog.geslacht === 'reuen' ? 'bi-gender-male text-primary' : 'bi-gender-female text-danger'} me-2"></i>
                        ${headerText}
                    </h5>
                    <button type="button" class="rtc-btn-close" aria-label="${this.t('close')}"></button>
                </div>
                <div class="rtc-popup-body">
                    <!-- **NIEUW: "Toon stamboom" knop (zoals StamboomManager) -->
                    <div class="rtc-info-section mt-0 mb-3">
                        <button type="button" class="btn btn-primary w-100 rtc-show-pedigree-btn" data-dog-id="${dog.id}" data-dog-name="${dog.naam || ''}">
                            <i class="bi bi-diagram-3 me-2"></i> ${this.t('showPedigree')}
                        </button>
                    </div>
                    
                    ${photosHTML}
                    
                    <div class="rtc-info-section mb-2">
                        <h6><i class="bi bi-card-text me-1"></i> Basisgegevens</h6>
                        <div class="rtc-info-grid">
                            <div class="rtc-info-row">
                                ${dog.stamboomnr ? `
                                <div class="rtc-info-item rtc-info-item-half">
                                    <span class="rtc-info-label">${this.t('pedigreeNumber')}:</span>
                                    <span class="rtc-info-value">${dog.stamboomnr}</span>
                                </div>
                                ` : ''}
                                
                                ${dog.ras ? `
                                <div class="rtc-info-item rtc-info-item-half">
                                    <span class="rtc-info-label">${this.t('breed')}:</span>
                                    <span class="rtc-info-value">${dog.ras}</span>
                                </div>
                                ` : ''}
                            </div>
                            
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-half">
                                    <span class="rtc-info-label">${this.t('gender')}:</span>
                                    <span class="rtc-info-value">${genderText}</span>
                                </div>
                                
                                ${dog.vachtkleur ? `
                                <div class="rtc-info-item rtc-info-item-half">
                                    <span class="rtc-info-label">${this.t('coatColor')}:</span>
                                    <span class="rtc-info-value">${dog.vachtkleur}</span>
                                </div>
                                ` : ''}
                            </div>
                            
                            <div class="rtc-three-values-row">
                                <div class="rtc-value-box">
                                    <div class="rtc-value-label">${this.t('coi6Gen')}</div>
                                    <div class="rtc-value-number rtc-coi-value" style="color: ${coiColor} !important;">${coiValues.coi6Gen}%</div>
                                </div>
                                
                                <div class="rtc-value-box">
                                    <div class="rtc-value-label">${this.translateWithFallback('coiAllGen', 'COI Alle Gen', 'COI All Gen', 'COI Alle Gen')}</div>
                                    <div class="rtc-value-number">${coiValues.coiAllGen}%</div>
                                </div>
                                
                                <div class="rtc-value-box"${coiValues.avkTotal > 0 ? ` title="${coiValues.avkUnique}/${coiValues.avkTotal}"` : ''}>
                                    <div class="rtc-value-label">${this.translateWithFallback('avk6Gen', 'AVK 6 Gen', 'AVK 6 Gen', 'AVK 6 Gen')}</div>
                                    <div class="rtc-value-number">${coiValues.avk6Gen}%</div>
                                </div>
                            </div>
                            
                            ${dog.geboortedatum ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.t('birthDate')}:</span>
                                    <span class="rtc-info-value">${this.formatDate(dog.geboortedatum)}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${dog.overlijdensdatum ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.t('deathDate')}:</span>
                                    <span class="rtc-info-value">${this.formatDate(dog.overlijdensdatum)}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${dog.land ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.t('country')}:</span>
                                    <span class="rtc-info-value">${dog.land}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${dog.postcode ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.t('zipCode')}:</span>
                                    <span class="rtc-info-value">${dog.postcode}</span>
                                </div>
                            </div>
                            ` : ''}
                        </div>
                    </div>
                    
                    <div class="rtc-info-section mb-2">
                        <h6><i class="bi bi-heart-pulse me-1"></i> ${this.t('healthInfo')}</h6>
                        <div class="rtc-info-grid">
                            ${dog.heupdysplasie ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.t('hipDysplasia')}:</span>
                                    <span class="rtc-info-value">${this.getHealthBadge(dog.heupdysplasie, 'hip')}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${dog.elleboogdysplasie ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.t('elbowDysplasia')}:</span>
                                    <span class="rtc-info-value">${this.getHealthBadge(dog.elleboogdysplasie, 'elbow')}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${dog.patella ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.t('patellaLuxation')}:</span>
                                    <span class="rtc-info-value">${this.getHealthBadge(dog.patella, 'patella')}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${dog.ogen ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.t('eyes')}:</span>
                                    <span class="rtc-info-value">${this.getHealthBadge(dog.ogen, 'eyes')}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${dog.ogenverklaring ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.t('eyesExplanation')}:</span>
                                    <span class="rtc-info-value">${dog.ogenverklaring}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${dog.dandyWalker ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.t('dandyWalker')}:</span>
                                    <span class="rtc-info-value">${this.getHealthBadge(dog.dandyWalker, 'dandy')}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            <!-- LUW/LTV VELD - ALLEEN TONEN ALS ER EEN WAARDE IS INGEVULD -->
                            ${luwBadge ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">LÜW/LTV:</span>
                                    <span class="rtc-info-value">${luwBadge}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${dog.schildklier ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.t('thyroid')}:</span>
                                    <span class="rtc-info-value">${this.getHealthBadge(dog.schildklier, 'thyroid')}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${dog.schildklierverklaring ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.t('thyroidExplanation')}:</span>
                                    <span class="rtc-info-value">${dog.schildklierverklaring}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${this.hasKnownHealthValue(dog.HC || dog.hc) ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.translateWithFallback('hypercholestrolmia', 'Hypercholestrolmia', 'Hypercholestrolmia', 'Hypercholestrolmia')}:</span>
                                    <span class="rtc-info-value">${this.getHealthBadge(dog.HC || dog.hc, 'hc')}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${this.hasKnownHealthValue(dog.PE || dog.pe) ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.translateWithFallback('polioencephalopathyPE', 'Polioencephalopathy-PE', 'Polioencephalopathy-PE', 'Polioencephalopathy-PE')}:</span>
                                    <span class="rtc-info-value">${this.getHealthBadge(dog.PE || dog.pe, 'pe')}</span>
                                </div>
                            </div>
                            ` : ''}
                        </div>
                    </div>
                    
                    ${dog.opmerkingen ? `
                    <div class="rtc-info-section mb-2">
                        <h6><i class="bi bi-chat-text me-1"></i> ${this.t('remarks')}</h6>
                        <div class="rtc-remarks-box">
                            ${dog.opmerkingen}
                        </div>
                    </div>
                    ` : `
                    <div class="rtc-info-section mb-2">
                        <h6><i class="bi bi-chat-text me-1"></i> ${this.t('remarks')}</h6>
                        <div class="text-muted">${this.t('noRemarks')}</div>
                    </div>
                    `}
                    
                    ${privateInfoHTML}
                </div>
                <div class="rtc-popup-footer">
                    <button type="button" class="btn btn-secondary rtc-popup-close-btn">
                        <i class="bi bi-x-circle me-1"></i> ${this.t('closePopup')}
                    </button>
                </div>
            </div>
        `;
    }
    
    // **AANGEPASTE POPUP HTML VOOR VIRTUELE PUP (zonder LUW/LTV)**
    async getDogDetailPopupHTML(dog, relation = '') {
        if (!dog) return '';
        
        // Haal priveinfo op
        const privateNotes = await this.getPrivateInfoForDog(dog.stamboomnr);
        const hasPrivateInfo = privateNotes !== null && privateNotes.trim() !== '';
        
        const genderText = dog.geslacht === 'reuen' ? this.t('male') : 
                          dog.geslacht === 'teven' ? this.t('female') : this.t('unknown');
        
        const coiValues = this.calculateCOI(dog.id);
        const coiColor = this.getCOIColor(coiValues.coi6Gen);
        
        const photos = await this.getDogPhotos(dog.id);
        
        const combinedName = dog.naam || this.t('unknown');
        const showKennel = dog.kennelnaam && dog.kennelnaam.trim() !== '';
        const kennelSuffix = showKennel ? ` ${dog.kennelnaam}` : '';
        const headerText = combinedName + kennelSuffix;
        
        let photosHTML = '';
        if (photos.length > 0) {
            photosHTML = `
                <div class="rtc-info-section mb-3">
                    <h6><i class="bi bi-camera me-1"></i> ${this.t('photos')} (${photos.length})</h6>
                    <div class="photos-grid" id="rtcPhotosGrid${dog.id}">
                        ${photos.map((photo, index) => {
                            let thumbnailUrl = photo.thumbnail || photo.data;
                            let fullSizeUrl = photo.data;
                            
                            return `
                                <div class="photo-thumbnail" 
                                     data-photo-id="${photo.id || index}" 
                                     data-dog-id="${dog.id}" 
                                     data-dog-name="${dog.naam || ''}"
                                     data-photo-index="${index}"
                                     data-photo-src="${fullSizeUrl}"
                                     data-thumbnail-src="${thumbnailUrl}">
                                    <img src="${thumbnailUrl}"
                                         alt="${dog.naam || ''} - ${photo.filename || ''}" 
                                         class="thumbnail-img"
                                         loading="lazy">
                                    <div class="photo-hover">
                                        <i class="bi bi-zoom-in"></i>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                    <div class="photo-hint">
                        <small class="text-muted"><i class="bi bi-info-circle me-1"></i> ${this.t('clickToEnlarge')}</small>
                    </div>
                </div>
            `;
        }
        
        let privateInfoHTML = '';
        if (hasPrivateInfo) {
            privateInfoHTML = `
                <div class="rtc-info-section mb-2">
                    <h6><i class="bi bi-lock-fill me-1"></i> ${this.t('privateInfo')}</h6>
                    <div class="rtc-remarks-box" style="background-color: #fff3cd; border-color: #ffeaa7;">
                        ${privateNotes}
                    </div>
                </div>
            `;
        } else {
            privateInfoHTML = `
                <div class="rtc-info-section mb-2">
                    <h6><i class="bi bi-lock me-1"></i> ${this.t('privateInfo')}</h6>
                    <div class="text-muted">
                        <i>${this.t('privateInfoOwnerOnly')}</i>
                    </div>
                </div>
            `;
        }
        
        return `
            <div class="rtc-dog-detail-popup">
                <div class="rtc-popup-header">
                    <h5 class="rtc-popup-title">
                        <i class="bi ${dog.geslacht === 'reuen' ? 'bi-gender-male text-primary' : 'bi-gender-female text-danger'} me-2"></i>
                        ${headerText}
                    </h5>
                    <button type="button" class="rtc-btn-close" aria-label="${this.t('close')}"></button>
                </div>
                <div class="rtc-popup-body">
                    ${photosHTML}
                    
                    <div class="rtc-info-section mb-2">
                        <h6><i class="bi bi-card-text me-1"></i> Basisgegevens</h6>
                        <div class="rtc-info-grid">
                            <div class="rtc-info-row">
                                ${dog.stamboomnr ? `
                                <div class="rtc-info-item rtc-info-item-half">
                                    <span class="rtc-info-label">${this.t('pedigreeNumber')}:</span>
                                    <span class="rtc-info-value">${dog.stamboomnr}</span>
                                </div>
                                ` : ''}
                                
                                ${dog.ras ? `
                                <div class="rtc-info-item rtc-info-item-half">
                                    <span class="rtc-info-label">${this.t('breed')}:</span>
                                    <span class="rtc-info-value">${dog.ras}</span>
                                </div>
                                ` : ''}
                            </div>
                            
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-half">
                                    <span class="rtc-info-label">${this.t('gender')}:</span>
                                    <span class="rtc-info-value">${genderText}</span>
                                </div>
                                
                                ${dog.vachtkleur ? `
                                <div class="rtc-info-item rtc-info-item-half">
                                    <span class="rtc-info-label">${this.t('coatColor')}:</span>
                                    <span class="rtc-info-value">${dog.vachtkleur}</span>
                                </div>
                                ` : ''}
                            </div>
                            
                            <div class="rtc-three-values-row">
                                <div class="rtc-value-box">
                                    <div class="rtc-value-label">${this.t('coi6Gen')}</div>
                                    <div class="rtc-value-number rtc-coi-value" style="color: ${coiColor} !important;">${coiValues.coi6Gen}%</div>
                                </div>
                                
                                <div class="rtc-value-box">
                                    <div class="rtc-value-label">${this.translateWithFallback('coiAllGen', 'COI Alle Gen', 'COI All Gen', 'COI Alle Gen')}</div>
                                    <div class="rtc-value-number">${coiValues.coiAllGen}%</div>
                                </div>
                                
                                <div class="rtc-value-box"${coiValues.avkTotal > 0 ? ` title="${coiValues.avkUnique}/${coiValues.avkTotal}"` : ''}>
                                    <div class="rtc-value-label">${this.translateWithFallback('avk6Gen', 'AVK 6 Gen', 'AVK 6 Gen', 'AVK 6 Gen')}</div>
                                    <div class="rtc-value-number">${coiValues.avk6Gen}%</div>
                                </div>
                            </div>
                            
                            ${dog.geboortedatum ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.t('birthDate')}:</span>
                                    <span class="rtc-info-value">${this.formatDate(dog.geboortedatum)}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${dog.overlijdensdatum ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.t('deathDate')}:</span>
                                    <span class="rtc-info-value">${this.formatDate(dog.overlijdensdatum)}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${dog.land ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.t('country')}:</span>
                                    <span class="rtc-info-value">${dog.land}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${dog.postcode ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.t('zipCode')}:</span>
                                    <span class="rtc-info-value">${dog.postcode}</span>
                                </div>
                            </div>
                            ` : ''}
                        </div>
                    </div>
                    
                    <div class="rtc-info-section mb-2">
                        <h6><i class="bi bi-heart-pulse me-1"></i> ${this.t('healthInfo')}</h6>
                        <div class="rtc-info-grid">
                            ${dog.heupdysplasie ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.t('hipDysplasia')}:</span>
                                    <span class="rtc-info-value">${this.getHealthBadge(dog.heupdysplasie, 'hip')}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${dog.elleboogdysplasie ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.t('elbowDysplasia')}:</span>
                                    <span class="rtc-info-value">${this.getHealthBadge(dog.elleboogdysplasie, 'elbow')}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${dog.patella ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.t('patellaLuxation')}:</span>
                                    <span class="rtc-info-value">${this.getHealthBadge(dog.patella, 'patella')}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${dog.ogen ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.t('eyes')}:</span>
                                    <span class="rtc-info-value">${this.getHealthBadge(dog.ogen, 'eyes')}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${dog.ogenverklaring ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.t('eyesExplanation')}:</span>
                                    <span class="rtc-info-value">${dog.ogenverklaring}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${dog.dandyWalker ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.t('dandyWalker')}:</span>
                                    <span class="rtc-info-value">${this.getHealthBadge(dog.dandyWalker, 'dandy')}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${dog.schildklier ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.t('thyroid')}:</span>
                                    <span class="rtc-info-value">${this.getHealthBadge(dog.schildklier, 'thyroid')}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${dog.schildklierverklaring ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.t('thyroidExplanation')}:</span>
                                    <span class="rtc-info-value">${dog.schildklierverklaring}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${this.hasKnownHealthValue(dog.HC || dog.hc) ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.translateWithFallback('hypercholestrolmia', 'Hypercholestrolmia', 'Hypercholestrolmia', 'Hypercholestrolmia')}:</span>
                                    <span class="rtc-info-value">${this.getHealthBadge(dog.HC || dog.hc, 'hc')}</span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${this.hasKnownHealthValue(dog.PE || dog.pe) ? `
                            <div class="rtc-info-row">
                                <div class="rtc-info-item rtc-info-item-full">
                                    <span class="rtc-info-label">${this.translateWithFallback('polioencephalopathyPE', 'Polioencephalopathy-PE', 'Polioencephalopathy-PE', 'Polioencephalopathy-PE')}:</span>
                                    <span class="rtc-info-value">${this.getHealthBadge(dog.PE || dog.pe, 'pe')}</span>
                                </div>
                            </div>
                            ` : ''}
                        </div>
                    </div>
                    
                    ${dog.opmerkingen ? `
                    <div class="rtc-info-section mb-2">
                        <h6><i class="bi bi-chat-text me-1"></i> ${this.t('remarks')}</h6>
                        <div class="rtc-remarks-box">
                            ${dog.opmerkingen}
                        </div>
                    </div>
                    ` : `
                    <div class="rtc-info-section mb-2">
                        <h6><i class="bi bi-chat-text me-1"></i> ${this.t('remarks')}</h6>
                        <div class="text-muted">${this.t('noRemarks')}</div>
                    </div>
                    `}
                    
                    ${privateInfoHTML}
                </div>
                <div class="rtc-popup-footer">
                    <button type="button" class="btn btn-secondary rtc-popup-close-btn">
                        <i class="bi bi-x-circle me-1"></i> ${this.t('closePopup')}
                    </button>
                </div>
            </div>
        `;
    }
    
    addFuturePuppyClickHandler(futurePuppy, coiResult, healthAnalysis) {
        const futurePuppyCard = document.querySelector('.rtc-pedigree-card-compact.horizontal.main-dog-compact.gen0');
        if (futurePuppyCard) {
            futurePuppyCard.addEventListener('click', (e) => {
                e.stopPropagation();
                this.showFuturePuppyPopup(futurePuppy, coiResult, healthAnalysis);
            });
            
            futurePuppyCard.style.cursor = 'pointer';
            
            const clickHint = futurePuppyCard.querySelector('.rtc-click-hint-compact');
            if (clickHint) {
                clickHint.innerHTML = '<i class="bi bi-info-circle"></i> ' + this.t('clickForDetails');
            }
        }
    }
    
    showFuturePuppyPopup(futurePuppy, coiResult, healthAnalysis) {
        const coi6Color = this.getCOIColor(coiResult.coi6Gen);
        const tf = this.translateWithFallback.bind(this);
        const esc = this.escapeHtml.bind(this);
        
        const reuName = esc(this.selectedReu?.naam || '?');
        const teefName = esc(this.selectedTeef?.naam || '?');
        const motherTotal = healthAnalysis?.motherLine?.total || 0;
        const fatherTotal = healthAnalysis?.fatherLine?.total || 0;
        
        const motherLineLabel = tf('motherLine', 'Moederlijn', 'Mother line', 'Mutterlinie');
        const fatherLineLabel = tf('fatherLine', 'Vaderlijn', 'Father line', 'Vaterlinie');
        const motherShort = this.currentLang === 'en' ? 'Mo' : 'M';
        const fatherShort = this.currentLang === 'en' ? 'Fa' : 'V';
        const totalAncestorsLabel = tf('totalAncestors', 'Totaal voorouders', 'Total ancestors', 'Vorfahren gesamt');
        
        const healthAnalysisHTML = this.generateHealthAnalysisHTML(healthAnalysis);
        
        const popupHTML = `
            <div class="rtc-dog-detail-popup rtc-future-puppy-popup">
                <div class="rtc-popup-header rtc-future-puppy-header">
                    <div class="rtc-future-puppy-title-wrap">
                        <h5 class="rtc-popup-title">
                            <i class="bi bi-stars me-2" style="color: #ffc107;"></i>
                            ${esc(this.t('futurePuppyName'))}
                        </h5>
                        <div class="rtc-future-puppy-subtitle">${reuName} × ${teefName}</div>
                    </div>
                    <button type="button" class="rtc-btn-close" aria-label="${esc(this.t('close'))}"></button>
                </div>
                <div class="rtc-popup-body rtc-future-puppy-body">
                    <div class="rtc-future-puppy-top-strip">
                        <div class="rtc-fp-kpi-group">
                            <div class="rtc-fp-kpi-box">
                                <div class="rtc-fp-kpi-label">${esc(this.t('coi6Gen'))}</div>
                                <div class="rtc-fp-kpi-value rtc-coi-value" style="color: ${coi6Color} !important;">${esc(coiResult.coi6Gen || '0.000')}%</div>
                            </div>
                            <div class="rtc-fp-kpi-box">
                                <div class="rtc-fp-kpi-label">${esc(tf('coiAllGen', 'COI Alle Gen', 'COI All Gen', 'COI Alle Gen'))}</div>
                                <div class="rtc-fp-kpi-value">${esc(coiResult.coiAllGen || '0.000')}%</div>
                            </div>
                            <div class="rtc-fp-kpi-box"${coiResult.avkTotal > 0 ? ` title="${esc(coiResult.avkUnique)}/${esc(coiResult.avkTotal)}"` : ''}>
                                <div class="rtc-fp-kpi-label">${esc(tf('avk6Gen', 'AVK 6 Gen', 'AVK 6 Gen', 'AVK 6 Gen'))}</div>
                                <div class="rtc-fp-kpi-value">${esc(coiResult.avk6Gen || '0.00')}%</div>
                            </div>
                        </div>
                        <div class="rtc-fp-summary-box">
                            <div class="rtc-fp-summary-title">
                                <i class="bi bi-info-circle"></i>
                                <span>${esc(this.t('predictedPedigree'))}: ${reuName} × ${teefName}</span>
                            </div>
                            <div class="rtc-fp-summary-meta">
                                <span>${esc(totalAncestorsLabel)} (6 gen): <strong>${esc(motherLineLabel)}: ${motherTotal}</strong> · <strong>${esc(fatherLineLabel)}: ${fatherTotal}</strong></span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="rtc-fp-section-bar">
                        <h6 class="rtc-fp-section-title">
                            <i class="bi bi-heart-pulse text-danger"></i>
                            <span>${esc(this.t('healthInLine'))}</span>
                        </h6>
                        <div class="rtc-fp-line-legend">
                            <span class="rtc-fp-legend-chip">
                                <span class="rtc-fp-legend-badge mother">${motherShort}</span>
                                <span>${esc(motherLineLabel)} (${motherTotal})</span>
                            </span>
                            <span class="rtc-fp-legend-chip">
                                <span class="rtc-fp-legend-badge father">${fatherShort}</span>
                                <span>${esc(fatherLineLabel)} (${fatherTotal})</span>
                            </span>
                        </div>
                    </div>
                    
                    ${healthAnalysisHTML}
                </div>
                <div class="rtc-popup-footer rtc-future-puppy-footer">
                    <div class="rtc-fp-footer-totals">
                        ${esc(totalAncestorsLabel)}: <strong>${esc(motherLineLabel)} ${motherTotal}</strong> · <strong>${esc(fatherLineLabel)} ${fatherTotal}</strong>
                    </div>
                    <button type="button" class="btn btn-secondary rtc-popup-close-btn">
                        <i class="bi bi-x-circle me-1"></i> ${esc(this.t('closePopup'))}
                    </button>
                </div>
            </div>
        `;
        
        this.ensurePopupContainer();
        
        const overlay = document.getElementById('rtcPedigreePopupOverlay');
        const container = document.getElementById('rtcPedigreePopupContainer');
        
        if (container && overlay) {
            container.classList.add('rtc-future-puppy-popup-container');
            container.innerHTML = popupHTML;
            overlay.style.display = 'flex';
            this.setupIsolatedPopupEventListeners();
        }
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
                        <div class="rtc-health-card-row${isUnknownRow ? ' is-unknown' : ''}">
                            <span class="rtc-health-row-label" title="${esc(item.label)}">${esc(item.label)}</span>
                            <span class="rtc-health-count ${countClass(motherCount, item.tone)}">${motherCount}</span>
                            <span class="rtc-health-count ${countClass(fatherCount, item.tone)}">${fatherCount}</span>
                        </div>
                    `;
                })
                .join('');
            
            return `
                <section class="rtc-health-card" style="border-top-color: ${group.accent};">
                    <div class="rtc-health-card-header">
                        <span class="rtc-health-card-title" title="${esc(group.title)}">${esc(group.title)}</span>
                        <span class="rtc-health-col-label mother" title="${esc(motherLineLabel)}">${motherShort}</span>
                        <span class="rtc-health-col-label father" title="${esc(fatherLineLabel)}">${fatherShort}</span>
                    </div>
                    <div class="rtc-health-card-body">
                        ${rowsHTML}
                    </div>
                </section>
            `;
        }).join('');
        
        return `<div class="rtc-health-cards-grid">${cardsHTML}</div>`;
    }
    
    ensurePopupContainer() {
        if (!document.getElementById('rtcPedigreePopupOverlay')) {
            const overlayHTML = `
                <div class="rtc-pedigree-popup-overlay" id="rtcPedigreePopupOverlay" style="display: none;">
                    <div class="rtc-pedigree-popup-container" id="rtcPedigreePopupContainer"></div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', overlayHTML);
        }
    }
    
    setupIsolatedPopupEventListeners() {
        const overlay = document.getElementById('rtcPedigreePopupOverlay');
        const container = document.getElementById('rtcPedigreePopupContainer');
        
        if (!overlay || !container) return;
        
        const closeButtons = container.querySelectorAll('.rtc-btn-close, .rtc-popup-close-btn');
        
        const closePopup = () => {
            overlay.style.display = 'none';
        };
        
        closeButtons.forEach(btn => {
            btn.addEventListener('click', closePopup);
        });
        
        // Klik buiten popup om te sluiten
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                closePopup();
            }
        });
        
        // Escape key om popup te sluiten
        const escapeKeyHandler = (e) => {
            if (e.key === 'Escape') {
                closePopup();
            }
        };
        
        document.addEventListener('keydown', escapeKeyHandler);
        
        // Verwijder event listener bij sluiten
        overlay.addEventListener('animationend', function handler() {
            if (overlay.style.display === 'none') {
                document.removeEventListener('keydown', escapeKeyHandler);
                overlay.removeEventListener('animationend', handler);
            }
        });
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = ReuTeefStamboom;
}