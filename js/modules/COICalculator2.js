// COICalculator2 V10.0 - EXACTE KINSHIP / WRIGHT COI BEREKENING (6 GEN, 3 DECIMALEN)

class COICalculator2 {
    constructor(allDogs = []) {
        this.allDogs = [];
        this._dogMap = new Map();
        this._coiCache = new Map();
        this._allGenKinshipCache = new Map();

        this._setDogs(allDogs);
        console.log(`✅ COICalculator2 V10.0: ${this._dogMap.size} honden geladen (exacte kinship/Wright-methode, 6 gen, 3 decimalen)`);
    }

    // Normaliseer database-ID's (voorkomt string vs number mismatches)
    _normalizeId(id, allowNegative = false) {
        if (id === null || id === undefined || id === '') return null;
        const num = Number(id);
        if (!Number.isFinite(num)) return null;
        return allowNegative ? (num !== 0 ? num : null) : (num > 0 ? num : null);
    }

    // Vul _dogMap en wis alle caches
    _setDogs(dogs) {
        this.allDogs = Array.isArray(dogs) ? dogs : [];
        this._dogMap.clear();
        this._coiCache.clear();
        this._allGenKinshipCache.clear();

        for (const dog of this.allDogs) {
            const id = this._normalizeId(dog?.id, true);
            if (id !== null) {
                this._dogMap.set(id, {
                    ...dog,
                    id,
                    vader_id: this._normalizeId(dog.vader_id ?? dog.vaderId, false),
                    moeder_id: this._normalizeId(dog.moeder_id ?? dog.moederId, false)
                });
            }
        }
    }

    // Laad alle honden via paginatie
    static async loadAllDogsWithPagination(service) {
        try {
            console.log('📥 COICalculator2: Start paginatie om ALLE honden te laden...');

            let allDogs = [];
            let currentPage = 1;
            const pageSize = 1000;
            let hasMorePages = true;

            while (hasMorePages) {
                console.log(`📄 Laad pagina ${currentPage}...`);

                let result;
                try {
                    result = await service.getHonden(currentPage, pageSize);
                } catch (error) {
                    console.error(`❌ Fout bij laden pagina ${currentPage}:`, error);
                    break;
                }

                let dogsArray = [];
                let explicitHasMore = false;

                if (Array.isArray(result)) {
                    dogsArray = result;
                    hasMorePages = dogsArray.length === pageSize;
                } else if (result && Array.isArray(result.honden)) {
                    dogsArray = result.honden;
                    if (typeof result.heeftVolgende === 'boolean') {
                        explicitHasMore = true;
                        hasMorePages = result.heeftVolgende;
                    } else {
                        hasMorePages = dogsArray.length === pageSize;
                    }
                } else if (result && Array.isArray(result.data)) {
                    dogsArray = result.data;
                    hasMorePages = result.data.length === pageSize;
                } else {
                    console.warn('⚠️ Onbekend resultaat formaat bij paginatie:', result);
                    hasMorePages = false;
                    if (result) dogsArray = [result];
                }

                if (dogsArray.length > 0) {
                    allDogs = allDogs.concat(dogsArray);
                    console.log(`   ➡ Pagina ${currentPage}: ${dogsArray.length} honden (totaal: ${allDogs.length})`);
                } else {
                    console.log(`   ➡ Pagina ${currentPage}: Geen honden gevonden`);
                    hasMorePages = false;
                }

                if (!hasMorePages || (!explicitHasMore && dogsArray.length < pageSize)) {
                    hasMorePages = false;
                } else {
                    currentPage++;
                }

                if (currentPage > 100) {
                    console.warn("⚠️ Veiligheidslimiet bereikt: te veel pagina's geladen");
                    break;
                }

                await new Promise(resolve => setTimeout(resolve, 50));
            }

            console.log(`✅ Paginatie voltooid: ${allDogs.length} honden geladen`);
            allDogs.sort((a, b) => (a.naam || '').localeCompare(b.naam || ''));
            return allDogs;
        } catch (error) {
            console.error('❌ FATALE FOUT bij paginatie:', error);
            return [];
        }
    }

    // Laad alle honden via Supabase direct
    static async loadAllDogsFromSupabase(supabaseClient) {
        try {
            console.log('📥 COICalculator2: Laad honden direct vanuit Supabase...');

            let allDogs = [];
            let start = 0;
            const pageSize = 1000;
            let hasMore = true;

            while (hasMore) {
                console.log(`📄 Laad batch ${start} tot ${start + pageSize}...`);

                const { data, error } = await supabaseClient
                    .from('honden')
                    .select('*')
                    .order('id', { ascending: true })
                    .range(start, start + pageSize - 1);

                if (error) {
                    console.error('❌ Supabase error:', error);
                    break;
                }

                if (data && data.length > 0) {
                    allDogs = allDogs.concat(data);
                    console.log(`   ➡ Batch: ${data.length} honden (totaal: ${allDogs.length})`);

                    if (data.length < pageSize) {
                        hasMore = false;
                    } else {
                        start += pageSize;
                    }
                } else {
                    hasMore = false;
                }

                if (start > 100000) {
                    console.warn('⚠️ Veiligheidslimiet bereikt');
                    break;
                }

                await new Promise(resolve => setTimeout(resolve, 50));
            }

            console.log(`✅ Supabase laden voltooid: ${allDogs.length} honden`);
            return allDogs;
        } catch (error) {
            console.error('❌ Fout bij Supabase direct laden:', error);
            return [];
        }
    }

    // Factory methode om calculator te maken met paginatie
    static async createWithPagination(service) {
        console.log('🔄 COICalculator2.createWithPagination() gestart');

        let allDogs = [];

        if (service && typeof service.getHonden === 'function') {
            allDogs = await COICalculator2.loadAllDogsWithPagination(service);
        } else if (typeof window !== 'undefined' && window.supabase) {
            allDogs = await COICalculator2.loadAllDogsFromSupabase(window.supabase);
        } else if (typeof window !== 'undefined' && window.hondenService && typeof window.hondenService.getHonden === 'function') {
            console.log('🔄 Gebruik window.hondenService');
            allDogs = await COICalculator2.loadAllDogsWithPagination(window.hondenService);
        } else {
            console.error('❌ Geen geldige service gevonden voor paginatie');
            return null;
        }

        if (allDogs.length === 0) {
            console.error('❌ Geen honden geladen via paginatie!');
            return null;
        }

        console.log(`✅ COICalculator2 gemaakt met ${allDogs.length} honden via paginatie`);
        return new COICalculator2(allDogs);
    }

    getDogById(id) {
        const normalizedId = this._normalizeId(id, true);
        if (normalizedId === null) return undefined;
        return this._dogMap.get(normalizedId);
    }

    /**
     * Berekent exacte 6-generatie COI (Wright's F) als string met 3 decimalen,
     * inclusief (1 + F_A), zonder dubbeltelling en zonder foutieve vaste 25%-afkorting.
     */
    calculateCOI(dogId, maxGenerations = 6) {
        try {
            const normalizedId = this._normalizeId(dogId, true);
            if (normalizedId === null) return '0.000';

            const dog = this.getDogById(normalizedId);
            if (!dog) {
                console.log(`❌ Hond ${normalizedId} niet gevonden in database`);
                return '0.000';
            }

            if (!dog.vader_id || !dog.moeder_id) {
                return '0.000';
            }

            const coi = this._calculateExactCOI(normalizedId, maxGenerations);
            const result = (coi * 100).toFixed(3);

            console.log(`✅ ${dog.naam} (ID: ${dog.id}): COI ${maxGenerations === null ? 'all' : maxGenerations}-gen = ${result}%`);

            if (dog.ik !== null && dog.ik !== undefined && dog.ik !== '') {
                const officialIK = parseFloat(dog.ik);
                if (Number.isFinite(officialIK)) {
                    console.log(`   Officiële database: IK = ${officialIK.toFixed(3)}%`);
                }
            }

            return result;
        } catch (error) {
            console.error('❌ FATALE FOUT:', error);
            return '0.000';
        }
    }

    /**
     * Berekent exacte combinatie-COI tussen teef en reu (zonder volledige array te kopiëren).
     * De COI van een toekomstige pup is gelijk aan de kinship tussen beide ouderdieren.
     */
    calculateCombinationCOI(femaleId, maleId, maxGenerations = 6) {
        try {
            const fId = this._normalizeId(femaleId);
            const mId = this._normalizeId(maleId);
            if (fId === null || mId === null) return '0.000';

            const female = this.getDogById(fId);
            const male = this.getDogById(mId);

            if (!female || !male) {
                console.log('❌ Teef of reu niet gevonden');
                return '0.000';
            }

            const kinship = this.calculateKinship(fId, mId, maxGenerations);
            const result = (kinship * 100).toFixed(3);

            console.log(`✅ Combinatie COI: ${female.naam} × ${male.naam} = ${result}%`);
            return result;
        } catch (error) {
            console.error('❌ Fout bij combinatie COI berekening:', error);
            return '0.000';
        }
    }

    /**
     * Exacte verwantschap (kinship / coancestry) tussen twee honden.
     */
    calculateKinship(id1, id2, maxGenerations = 6) {
        const a = this._normalizeId(id1);
        const b = this._normalizeId(id2);
        if (a === null || b === null || !this.getDogById(a) || !this.getDogById(b)) {
            return 0;
        }

        const { topoIndex, safeParents, hasCycle } = this._buildPedigreeOrder(
            '__virtual__',
            maxGenerations,
            { vader_id: a, moeder_id: b }
        );

        let result;
        if (maxGenerations === null) {
            const cache = hasCycle ? new Map() : this._allGenKinshipCache;
            result = this._computeAllGenKinship(a, b, topoIndex, safeParents, cache);
        } else {
            result = this._computeDepthLimitedKinship(
                a,
                maxGenerations - 1,
                b,
                maxGenerations - 1,
                topoIndex,
                safeParents,
                new Map()
            );
        }

        return Math.max(0, Math.min(result, 1));
    }

    /**
     * Exacte COI van een hond: F(X) = Φ(vader(X), moeder(X))
     */
    _calculateExactCOI(dogId, maxGenerations = 6) {
        const normalizedId = this._normalizeId(dogId, true);
        if (normalizedId === null) return 0;

        const cacheKey = `${normalizedId}_${maxGenerations === null ? 'all' : maxGenerations}`;
        if (this._coiCache.has(cacheKey)) {
            return this._coiCache.get(cacheKey);
        }

        const dog = this.getDogById(normalizedId);
        if (!dog || !dog.vader_id || !dog.moeder_id) {
            return 0;
        }

        const { topoIndex, safeParents, hasCycle } = this._buildPedigreeOrder(normalizedId, maxGenerations);

        let result;
        if (maxGenerations === null) {
            const cache = hasCycle ? new Map() : this._allGenKinshipCache;
            result = this._computeAllGenKinship(
                dog.vader_id,
                dog.moeder_id,
                topoIndex,
                safeParents,
                cache
            );
        } else {
            result = this._computeDepthLimitedKinship(
                dog.vader_id,
                maxGenerations - 1,
                dog.moeder_id,
                maxGenerations - 1,
                topoIndex,
                safeParents,
                new Map()
            );
        }

        result = Math.max(0, Math.min(result, 1));
        this._coiCache.set(cacheKey, result);
        return result;
    }

    // Backward-compatible wrapper voor quickTest en eventuele directe aanroepen
    _calculateComplexCOI(dogId, maxGenerations = 6) {
        return this._calculateExactCOI(dogId, maxGenerations);
    }

    // 2-fase BFS + post-order DFS voor strikt cyclusvrije topologische ordening
    _buildPedigreeOrder(rootId, maxGenerations = null, overrideParents = null) {
        const minDepth = new Map();
        const rawParents = new Map();
        const queue = [[rootId, 0]];
        minDepth.set(rootId, 0);

        let head = 0;
        while (head < queue.length) {
            const [id, depth] = queue[head++];
            const parents = (id === rootId && overrideParents)
                ? overrideParents
                : this.getDogById(id);

            const canExpand = maxGenerations === null || depth < maxGenerations;
            const vaderId = (canExpand && parents?.vader_id) ? parents.vader_id : null;
            const moederId = (canExpand && parents?.moeder_id) ? parents.moeder_id : null;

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
                    console.warn(`COICalculator2: Cyclus gedetecteerd bij hond ${id} -> vader ${vaderId}; koppeling overgeslagen.`);
                    vaderId = null;
                    hasCycle = true;
                } else {
                    dfs(vaderId);
                }
            }

            if (moederId !== null) {
                if (state.get(moederId) === 1) {
                    console.warn(`COICalculator2: Cyclus gedetecteerd bij hond ${id} -> moeder ${moederId}; koppeling overgeslagen.`);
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

    _computeAllGenKinship(id1, id2, topoIndex, safeParents, cache = this._allGenKinshipCache) {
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
        if (cache.has(cacheKey)) {
            return cache.get(cacheKey);
        }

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
        if (cache.has(cacheKey)) {
            return cache.get(cacheKey);
        }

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
        } else {
            if (rB <= 0) {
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
        }

        cache.set(cacheKey, kinship);
        return kinship;
    }

    // Check ouder-kind combinatie (vader-dochter of moeder-zoon) - behouden voor diagnostiek/tests
    _isParentChildCombination(dog) {
        if (!dog || !dog.vader_id || !dog.moeder_id) return false;

        const vader = this.getDogById(dog.vader_id);
        const moeder = this.getDogById(dog.moeder_id);
        if (!vader || !moeder) return false;

        if (vader.id === moeder.vader_id) return true;
        if (moeder.id === vader.moeder_id) return true;
        return false;
    }

    // Check broer-zus combinatie - behouden voor diagnostiek/tests
    _isFullSiblingCombination(dog) {
        if (!dog || !dog.vader_id || !dog.moeder_id) return false;

        const vader = this.getDogById(dog.vader_id);
        const moeder = this.getDogById(dog.moeder_id);
        if (!vader || !moeder) return false;

        return Boolean(
            vader.vader_id && vader.moeder_id &&
            moeder.vader_id && moeder.moeder_id &&
            vader.vader_id === moeder.vader_id &&
            vader.moeder_id === moeder.moeder_id
        );
    }

    // Debug functies
    _debugStamboom(dogId, depth, currentDepth = 0, prefix = '') {
        if (currentDepth > depth) return;

        const dog = this.getDogById(dogId);
        if (!dog) {
            console.log(`${prefix}[Hond ID ${dogId} niet gevonden]`);
            return;
        }

        console.log(`${prefix}${dog.naam} (${dog.id}) [V:${dog.vader_id}, M:${dog.moeder_id}]`);

        if (dog.vader_id && currentDepth < depth) {
            this._debugStamboom(dog.vader_id, depth, currentDepth + 1, prefix + '  ├─V ');
        }
        if (dog.moeder_id && currentDepth < depth) {
            this._debugStamboom(dog.moeder_id, depth, currentDepth + 1, prefix + '  └─M ');
        }
    }

    testParentChildCombination(dogId) {
        console.log(`\n🧪 TEST OUDER-KIND COMBINATIE VOOR ID: ${dogId}`);

        const dog = this.getDogById(dogId);
        if (!dog) {
            console.log(`❌ Hond ${dogId} niet gevonden in database`);
            return;
        }

        console.log(`   Hond: ${dog.naam} (ID: ${dog.id})`);
        console.log(`   Vader ID: ${dog.vader_id}, Moeder ID: ${dog.moeder_id}`);
        console.log(`   Is ouder-kind combinatie: ${this._isParentChildCombination(dog)}`);
        console.log(`   Is broer-zus combinatie: ${this._isFullSiblingCombination(dog)}`);
        console.log(`   Exacte COI 6-gen: ${this.calculateCOI(dog.id)}%`);
    }

    _isAncestorOf(dogId, ancestorId, maxDepth, currentDepth = 0, visited = new Set()) {
        const currentId = this._normalizeId(dogId);
        const targetId = this._normalizeId(ancestorId);
        if (currentId === null || targetId === null || currentDepth > maxDepth || visited.has(currentId)) {
            return false;
        }

        if (currentId === targetId) return true;

        visited.add(currentId);
        const dog = this.getDogById(currentId);
        if (!dog) return false;

        if (dog.vader_id && this._isAncestorOf(dog.vader_id, targetId, maxDepth, currentDepth + 1, visited)) {
            return true;
        }
        if (dog.moeder_id && this._isAncestorOf(dog.moeder_id, targetId, maxDepth, currentDepth + 1, visited)) {
            return true;
        }

        return false;
    }

    checkDatabase() {
        console.log(`\n📊 DATABASE CHECK:`);
        console.log(`   Totale honden in COI calculator: ${this._dogMap.size}`);

        if (this._dogMap.size === 0) {
            console.log('   ❌ GEEN HONDEN GELADEN! COI berekeningen werken niet.');
            return;
        }

        if (this._dogMap.size < 100) {
            console.warn(`   ⚠️ WAARSCHUWING: Slechts ${this._dogMap.size} honden geladen. Dit is waarschijnlijk niet de volledige database!`);
        }

        let withParents = 0;
        let missingParent = 0;
        for (const dog of this._dogMap.values()) {
            if (dog.vader_id && dog.moeder_id) withParents++;
            if (dog.vader_id && !this.getDogById(dog.vader_id)) missingParent++;
            if (dog.moeder_id && !this.getDogById(dog.moeder_id)) missingParent++;
        }

        console.log(`   Honden met beide ouders: ${withParents}/${this._dogMap.size} (${Math.round(withParents / this._dogMap.size * 100)}%)`);
        console.log(`   Ontbrekende ouder referenties: ${missingParent}`);
    }

    quickTest(dogId) {
        console.log(`\n⚡ QUICK TEST VOOR ID: ${dogId}`);

        const dog = this.getDogById(dogId);
        if (!dog) {
            console.log(`   ❌ Hond ${dogId} niet gevonden`);
            return;
        }

        console.log(`   ${dog.naam} (ID: ${dog.id})`);
        console.log(`   Vader: ${dog.vader_id}, Moeder: ${dog.moeder_id}`);

        for (const gen of [3, 5, 6, 10, 25]) {
            const coi = this._calculateExactCOI(dog.id, gen);
            console.log(`   ${String(gen).padStart(2)} generaties: ${(coi * 100).toFixed(6)}%`);
        }
        const allGen = this._calculateExactCOI(dog.id, null);
        console.log(`   Alle generaties: ${(allGen * 100).toFixed(6)}%`);
    }

    verifyDataCompleteness(dogId) {
        console.log(`\n🔍 VERIFY DATA COMPLETENESS FOR ID: ${dogId}`);

        const dog = this.getDogById(dogId);
        if (!dog) {
            console.log('   ❌ Hoofdhond niet gevonden');
            return false;
        }

        console.log(`   Hoofdhond: ${dog.naam} (ID: ${dog.id}) gevonden`);

        let missingAncestors = 0;
        let totalAncestorsChecked = 0;

        const checkAncestors = (startId, maxDepth, currentDepth = 1, prefix = '', visited = new Set()) => {
            if (currentDepth > maxDepth || visited.has(startId)) return;
            visited.add(startId);

            const currentDog = this.getDogById(startId);
            if (!currentDog) return;

            if (currentDog.vader_id) {
                totalAncestorsChecked++;
                const vader = this.getDogById(currentDog.vader_id);
                if (!vader) {
                    console.log(`   ${prefix}❌ Vader ID ${currentDog.vader_id} niet gevonden`);
                    missingAncestors++;
                }
                checkAncestors(currentDog.vader_id, maxDepth, currentDepth + 1, prefix + '  ', visited);
            }

            if (currentDog.moeder_id) {
                totalAncestorsChecked++;
                const moeder = this.getDogById(currentDog.moeder_id);
                if (!moeder) {
                    console.log(`   ${prefix}❌ Moeder ID ${currentDog.moeder_id} niet gevonden`);
                    missingAncestors++;
                }
                checkAncestors(currentDog.moeder_id, maxDepth, currentDepth + 1, prefix + '  ', visited);
            }
        };

        checkAncestors(dog.id, 3);
        console.log(`   ${missingAncestors} van ${totalAncestorsChecked} voorouders niet gevonden`);
        return missingAncestors === 0;
    }
}

// Maak globaal beschikbaar
if (typeof window !== 'undefined') {
    window.COICalculator2 = COICalculator2;
    console.log('✅ COICalculator2 V10.0 geladen (exacte kinship/Wright-methode, met paginatie)');

    window.createCOICalculatorWithAllDogs = async function() {
        console.log('🔄 COICalculator2: Probeer calculator te maken met alle honden...');

        let service = null;

        if (window.hondenService && typeof window.hondenService.getHonden === 'function') {
            service = window.hondenService;
            console.log('✅ Gebruik window.hondenService');
        } else if (window.db && typeof window.db.getHonden === 'function') {
            service = window.db;
            console.log('✅ Gebruik window.db');
        } else if (window.supabase) {
            console.log('✅ Gebruik window.supabase');
            service = {
                getHonden: async (page, pageSize) => {
                    const start = (page - 1) * pageSize;
                    const { data, error } = await window.supabase
                        .from('honden')
                        .select('*')
                        .order('id', { ascending: true })
                        .range(start, start + pageSize - 1);

                    if (error) throw error;
                    return { honden: data, heeftVolgende: data.length === pageSize };
                }
            };
        } else {
            console.error('❌ Geen database service gevonden');
            return null;
        }

        const calculator = await COICalculator2.createWithPagination(service);

        if (calculator) {
            console.log(`✅ COICalculator2 succesvol gemaakt met ${calculator._dogMap.size} honden`);
            calculator.checkDatabase();
        }

        return calculator;
    };
}
