// COICalculator V12.0 - EXACTE KINSHIP / WRIGHT COI BEREKENING

class COICalculator {
    constructor(allDogs = []) {
        this.allDogs = [];
        this._dogMap = new Map();
        this._coiCache = new Map();
        this._allGenKinshipCache = new Map();
        this._readyPromise = Promise.resolve();

        if (Array.isArray(allDogs) && allDogs.length > 0) {
            this._setDogs(allDogs);
            console.log(`✅ COICalculator V12.0: ${this._dogMap.size} honden geladen (exacte kinship/Wright-methode)`);
        } else if (
            typeof window !== 'undefined' &&
            ((window.hondenService && typeof window.hondenService.getHonden === 'function') || window.supabase)
        ) {
            this._readyPromise = this.loadDogsFromDatabase().then(() => {
                console.log(`✅ COICalculator V12.0: ${this._dogMap.size} honden geladen uit database (exacte kinship/Wright-methode)`);
            });
        } else {
            console.log('✅ COICalculator V12.0: geïnitialiseerd met 0 honden (exacte kinship/Wright-methode)');
        }
    }

    // Wacht tot automatisch laden uit database klaar is (optioneel te awaiten door aanroepers)
    ready() {
        return this._readyPromise;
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
        this._clearCaches();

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

    _clearCaches() {
        this._coiCache.clear();
        this._allGenKinshipCache.clear();
    }

    // Honden laden uit database met paginatie
    async loadDogsFromDatabase() {
        try {
            if (typeof window === 'undefined' || !window.hondenService || typeof window.hondenService.getHonden !== 'function') {
                console.warn('COICalculator: window.hondenService.getHonden is niet beschikbaar');
                return;
            }

            console.log('📥 COICalculator: Start met laden honden uit database...');

            let allDogs = [];
            let currentPage = 1;
            const pageSize = 1000;
            let hasMorePages = true;

            while (hasMorePages) {
                console.log(`COICalculator: Laden pagina ${currentPage}...`);

                const result = await window.hondenService.getHonden(currentPage, pageSize);

                if (result && Array.isArray(result.honden) && result.honden.length > 0) {
                    allDogs = allDogs.concat(result.honden);
                    console.log(`COICalculator: Pagina ${currentPage} geladen: ${result.honden.length} honden`);

                    hasMorePages = Boolean(result.heeftVolgende);
                    currentPage++;

                    if (currentPage > 100) {
                        console.warn("COICalculator: Veiligheidslimiet bereikt: te veel pagina's geladen");
                        break;
                    }
                } else {
                    hasMorePages = false;
                }

                await new Promise(resolve => setTimeout(resolve, 100));
            }

            allDogs.sort((a, b) => (a.naam || '').localeCompare(b.naam || ''));
            this._setDogs(allDogs);

            console.log(`✅ COICalculator: TOTAAL ${this._dogMap.size} honden geladen uit database`);
        } catch (error) {
            console.error('❌ COICalculator: Fout bij laden honden uit database:', error);
        }
    }

    getDogById(id) {
        const normalizedId = this._normalizeId(id, true);
        if (normalizedId === null) return undefined;
        return this._dogMap.get(normalizedId);
    }

    /**
     * Berekent exacte inteeltcoëfficiënten (COI / Wright's F) voor een hond.
     * - coi5Gen: exacte COI binnen een 5-generatie stamboom (inclusief 1 + F_A, zonder dubbeltelling)
     * - coi6Gen: exacte COI binnen een 6-generatie stamboom (inclusief 1 + F_A, zonder dubbeltelling)
     * - coiAllGen: exacte COI over alle beschikbare generaties in de database (Φ(vader, moeder))
     */
    calculateCOI(dogId) {
        try {
            const normalizedId = this._normalizeId(dogId, true);
            if (normalizedId === null || this._dogMap.size === 0) {
                return {
                    coiAllGen: '0.000',
                    coi5Gen: '0.000',
                    coi6Gen: '0.000'
                };
            }

            const dog = this.getDogById(normalizedId);
            if (!dog || !dog.vader_id || !dog.moeder_id) {
                return {
                    coiAllGen: '0.000',
                    coi5Gen: '0.000',
                    coi6Gen: '0.000'
                };
            }

            const coi5Gen = this._calculateExactCOI(normalizedId, 5);
            const coi6Gen = this._calculateExactCOI(normalizedId, 6);
            const coiAllGen = this._calculateExactCOI(normalizedId, null);

            return {
                coiAllGen: (coiAllGen * 100).toFixed(3),
                coi5Gen: (coi5Gen * 100).toFixed(3),
                coi6Gen: (coi6Gen * 100).toFixed(3)
            };
        } catch (error) {
            console.error('❌ COI berekeningsfout:', error);
            return {
                coiAllGen: '0.000',
                coi5Gen: '0.000',
                coi6Gen: '0.000'
            };
        }
    }

    /**
     * Exacte COI van een hond: F(X) = Φ(vader(X), moeder(X))
     * @param {number} dogId
     * @param {number|null} maxGenerations - aantal generaties (bijv. 5 of 6), of null voor alle generaties
     */
    _calculateExactCOI(dogId, maxGenerations = null) {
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

        // Bouw een cyclusvrije topologische ordening van alle voorouders van deze hond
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
            const limitedCache = new Map();
            result = this._computeDepthLimitedKinship(
                dog.vader_id,
                maxGenerations - 1,
                dog.moeder_id,
                maxGenerations - 1,
                topoIndex,
                safeParents,
                limitedCache
            );
        }

        // Wiskundige grenzen: 0 <= F <= 1
        result = Math.max(0, Math.min(result, 1));
        this._coiCache.set(cacheKey, result);
        return result;
    }

    /**
     * Bouwt een strikt cyclusvrije topologische ordening (oudste voorouders eerst).
     * Fase 1: BFS bepaalt de kortste diepte per voorouder zodat elke node op de juiste
     *         diepte wordt uitgebreid binnen maxGenerations.
     * Fase 2: Enkelvoudige post-order DFS garandeert topoIndex(ouder) < topoIndex(kind)
     *         en slaat eventuele foutieve cycluskoppelingen veilig over.
     */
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

        const state = new Map(); // 1 = bezig (op callstack), 2 = voltooid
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
                    console.warn(`COICalculator: Cyclus gedetecteerd bij hond ${id} -> vader ${vaderId}; koppeling overgeslagen.`);
                    vaderId = null;
                    hasCycle = true;
                } else {
                    dfs(vaderId);
                }
            }

            if (moederId !== null) {
                if (state.get(moederId) === 1) {
                    console.warn(`COICalculator: Cyclus gedetecteerd bij hond ${id} -> moeder ${moederId}; koppeling overgeslagen.`);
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

    /**
     * Exacte recursieve verwantschap (Malécot / Emik & Terrill) over alle generaties.
     * - Φ(A, A) = 0.5 * (1 + Φ(vader(A), moeder(A)))
     * - Φ(A, B) = 0.5 * (Φ(A, vader(B)) + Φ(A, moeder(B))) wanneer B jonger is dan A (hogere topoIndex)
     */
    _computeAllGenKinship(id1, id2, topoIndex, safeParents, cache = this._allGenKinshipCache) {
        if (id1 === null || id2 === null) return 0;

        // Zorg voor een vaste volgorde op basis van topologische index (voor efficiënte caching)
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
            // b heeft gegarandeerd een hogere topoIndex dan a, dus b is nooit een voorouder van a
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

    /**
     * Exacte diepte-gelimiteerde recursieve verwantschap (komt exact overeen met Wright's
     * disjuncte-padenformule inclusief (1 + F_A) voor alle lussen die volledig binnen maxGenerations vallen).
     */
    _computeDepthLimitedKinship(id1, rem1, id2, rem2, topoIndex, safeParents, cache) {
        if (id1 === null || id2 === null) return 0;

        let a = id1;
        let rA = rem1;
        let b = id2;
        let rB = rem2;

        const idxA = topoIndex.get(a);
        const idxB = topoIndex.get(b);
        if (idxA === undefined || idxB === undefined) return 0;

        // Zorg dat b altijd de jongere hond is (hogere topoIndex), zodat we nooit voorbij een gemeenschappelijke voorouder afdalen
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
            // b is strikt jonger dan a; als het generatiebudget van b op is, zijn b's ouders buiten de stamboomkaart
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

    /**
     * Bereken verwantschap (kinship / coancestry) tussen twee willekeurige honden.
     * De COI van een toekomstig pup uit deze twee honden is gelijk aan calculateKinship(vaderId, moederId).
     */
    calculateKinship(id1, id2, maxGenerations = null) {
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

        if (maxGenerations === null) {
            const cache = hasCycle ? new Map() : this._allGenKinshipCache;
            return this._computeAllGenKinship(a, b, topoIndex, safeParents, cache);
        }
        return this._computeDepthLimitedKinship(
            a,
            maxGenerations - 1,
            b,
            maxGenerations - 1,
            topoIndex,
            safeParents,
            new Map()
        );
    }

    /**
     * Berekent exacte AVK (Ahnenverlustkoeffizient / Ancestor Loss Coefficient) over maxGenerations (standaard 6).
     * Formule: (aantal unieke bekende voorouders / totaal aantal bekende voorouderposities in gen 1..N) * 100
     * Zonder generatie 0 (de hond zelf); maximaal 126 posities bij 6 generaties (2+4+8+16+32+64).
     */
    calculateAVK(dogId, maxGenerations = 6) {
        const maxPositions = maxGenerations > 0 ? Math.pow(2, maxGenerations + 1) - 2 : 0;
        const normalizedId = this._normalizeId(dogId, true);
        if (normalizedId === null || this._dogMap.size === 0 || maxGenerations <= 0) {
            return { avk: '0.00', uniqueAncestors: 0, totalPositions: 0, maxPositions };
        }

        const rootDog = this.getDogById(normalizedId);
        if (!rootDog) {
            return { avk: '0.00', uniqueAncestors: 0, totalPositions: 0, maxPositions };
        }

        const uniqueIds = new Set();
        let totalPositions = 0;

        const visit = (id, gen, activePath) => {
            if (gen > maxGenerations) return;
            const curId = this._normalizeId(id);
            if (curId === null || activePath.has(curId)) return;

            const dog = this.getDogById(curId);
            if (!dog) return;

            totalPositions++;
            uniqueIds.add(curId);

            if (gen < maxGenerations) {
                activePath.add(curId);
                if (dog.vader_id !== null) visit(dog.vader_id, gen + 1, activePath);
                if (dog.moeder_id !== null) visit(dog.moeder_id, gen + 1, activePath);
                activePath.delete(curId);
            }
        };

        const rootPath = new Set([normalizedId]);
        if (rootDog.vader_id !== null) visit(rootDog.vader_id, 1, rootPath);
        if (rootDog.moeder_id !== null) visit(rootDog.moeder_id, 1, rootPath);

        const avkValue = totalPositions > 0 ? (uniqueIds.size / totalPositions) * 100 : 0;
        return {
            avk: avkValue.toFixed(2),
            uniqueAncestors: uniqueIds.size,
            totalPositions,
            maxPositions
        };
    }

    // Backward-compatible aliassen voor oudere modules (zoals StamboomManager) die nog V11.0-methodenamen aanroepen
    _getAllAncestors(dogId, maxGenerations = 6, currentGen = 0, result = new Map(), activePath = new Set()) {
        if (currentGen > maxGenerations) return result;

        const id = this._normalizeId(dogId);
        if (id === null || activePath.has(id)) return result;

        const dog = this.getDogById(id);
        if (!dog) return result;

        result.set(id, (result.get(id) || 0) + 1);

        if (currentGen < maxGenerations) {
            activePath.add(id);
            if (dog.vader_id !== null) {
                this._getAllAncestors(dog.vader_id, maxGenerations, currentGen + 1, result, activePath);
            }
            if (dog.moeder_id !== null) {
                this._getAllAncestors(dog.moeder_id, maxGenerations, currentGen + 1, result, activePath);
            }
            activePath.delete(id);
        }

        return result;
    }

    _calculateKinship(id1, id2, maxGenerations = null) {
        return this.calculateKinship(id1, id2, maxGenerations);
    }

    _calculateStandardCOI(dogId, maxGenerations = 5) {
        return this._calculateExactCOI(dogId, maxGenerations);
    }

    _calculateScientificHomozygotie(dogId, generations = null) {
        return this._calculateExactCOI(dogId, generations);
    }

    // Vergelijk berekende COI met officiële databasewaarden (dog.ik)
    validateAgainstDatabase() {
        console.log('\n🔬 VALIDATIE TEGEN DATABASE');
        console.log('ID  | Naam           | Officieel IK | AllGen COI | 6-gen COI | 5-gen COI | Verschil (AllGen)');
        console.log('----|----------------|--------------|------------|-----------|-----------|------------------');

        let totalDiff = 0;
        let count = 0;

        for (const dog of this._dogMap.values()) {
            if (dog.ik === null || dog.ik === undefined || dog.ik === '') continue;
            const official = parseFloat(dog.ik);
            if (!Number.isFinite(official)) continue;
            if (!dog.vader_id || !dog.moeder_id) continue;

            const result = this.calculateCOI(dog.id);
            const allGen = parseFloat(result.coiAllGen);
            const diff = allGen - official;
            totalDiff += Math.abs(diff);
            count++;

            if (count <= 20) {
                console.log(
                    `${String(dog.id).padStart(3)} | ${(dog.naam || '').padEnd(14)} | ` +
                    `${official.toFixed(3).padStart(11)}% | ` +
                    `${result.coiAllGen.padStart(9)}% | ` +
                    `${result.coi6Gen.padStart(8)}% | ` +
                    `${result.coi5Gen.padStart(8)}% | ` +
                    `${diff >= 0 ? '+' : ''}${diff.toFixed(3)}%`
                );
            }
        }

        if (count > 0) {
            console.log(`\nGemiddeld absoluut verschil (AllGen): ${(totalDiff / count).toFixed(3)}%`);
            console.log(`Geteste honden: ${count}`);
        } else {
            console.log('Geen honden met geldige dog.ik waarde gevonden.');
        }
    }
}

if (typeof window !== 'undefined') {
    window.COICalculator = COICalculator;
    console.log('✅ COICalculator V12.0 geladen (exacte kinship/Wright-methode)');
}
