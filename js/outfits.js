// ========================================
// 👕 OUTFITS DO MÁRCIO
// ========================================

const BASE_PATH = '../assets/images/Marcio';

export const DEFAULT_OUTFIT_ID = 'classic';

// 🧥 Lista de outfits
export const OUTFITS = [
    {
        id: 'classic',
        name: 'Clássico',
        folder: `${BASE_PATH}`,
        preview: `${BASE_PATH}/Marcio.svg`,
        mission: null
    },
    {
        id: 'azul',
        name: 'Fato Azul',
        folder: `${BASE_PATH}/Roupas/Marcio_azul`,
        preview: `${BASE_PATH}/Roupas/Marcio_azul/Marcio.svg`,
        mission: {
            stat: 'trashCollected',
            required: 5,
            description: 'Collect 5 pieces of trash.'
        }
    },
    {
        id: 'verde',
        name: 'Fato Verde',
        folder: `${BASE_PATH}/Roupas/Marcio_verde`,
        preview: `${BASE_PATH}/Roupas/Marcio_verde/Marcio.svg`,
        mission: {
            stat: 'trashSortedCorrect',
            required: 10,
            description: 'Recycle 10 pieces of trash correctly.'
        }
    },
    {
        id: 'laranja',
        name: 'Fato Laranja',
        folder: `${BASE_PATH}/Roupas/Marcio_laranja`,
        preview: `${BASE_PATH}/Roupas/Marcio_laranja/Marcio.svg`,
        mission: {
            stat: 'trashCollected',
            required: 20,
            description: 'Collect 20 pieces of trash in total.'
        }
    },
    {
        id: 'praia',
        name: 'Fato Praia',
        folder: `${BASE_PATH}/Roupas/Marcio_Praia`,
        preview: `${BASE_PATH}/Roupas/Marcio_Praia/Marcio.svg`,
        mission: {
            stat: 'trashSortedCorrect',
            required: 25,
            description: 'Recycle 25 pieces of trash correctly.'
        }
    },
    {
        id: 'natal',
        name: 'Fato Natal',
        folder: `${BASE_PATH}/Roupas/Marcio_Natal`,
        preview: `${BASE_PATH}/Roupas/Marcio_Natal/Marcio.svg`,
        mission: {
            stat: 'gamesWon',
            required: 3,
            description: 'Win 3 games.'
        }
    },
    {
        id: 'halloween',
        name: 'Fato Halloween',
        folder: `${BASE_PATH}/Roupas/Mario_Halloween`,
        preview: `${BASE_PATH}/Roupas/Mario_Halloween/Marcio.svg`,
        mission: {
            stat: 'gamesWon',
            required: 6,
            description: 'Win 6 games.'
        }
    }
];

// 🔍 Buscar outfit por ID
export function getOutfitById(id) {
    return OUTFITS.find(outfit => outfit.id === id);
}

// ========================================
// 💾 OUTFITS DESBLOQUEADOS
// ========================================
const UNLOCK_STORAGE_KEY = 'ecoDashUnlockedOutfits';
const UNLOCK_ANIMATION_QUEUE_KEY = 'ecoDashUnlockAnimationQueue';

function readJsonFromStorage(key, fallback) {
    try {
    const raw = sessionStorage.getItem(key);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        if (parsed === null || parsed === undefined) return fallback;
        return parsed;
    } catch (error) {
        console.warn(`Falha ao ler ${key}:`, error);
        return fallback;
    }
}

function writeJsonToStorage(key, value) {
    try {
    sessionStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.warn(`Falha ao guardar ${key}:`, error);
    }
}

// Garante que o outfit padrão está sempre desbloqueado
function ensureDefaultUnlocked(set) {
    if (!set.has(DEFAULT_OUTFIT_ID)) {
        set.add(DEFAULT_OUTFIT_ID);
    }
    return set;
}

// 🔓 Obter IDs desbloqueados
export function getUnlockedOutfitIds() {
    const stored = readJsonFromStorage(UNLOCK_STORAGE_KEY, []);
    const set = new Set(Array.isArray(stored) ? stored : []);
    return ensureDefaultUnlocked(set);
}

// ✅ Verifica se um outfit está desbloqueado
export function isOutfitUnlocked(id) {
    return getUnlockedOutfitIds().has(id);
}

// 🔓 Marcar outfit como desbloqueado
export function markOutfitUnlocked(id, { queueAnimation = true } = {}) {
    if (!id) return false;
    const set = getUnlockedOutfitIds();
    if (set.has(id)) return false;
    set.add(id);
    writeJsonToStorage(UNLOCK_STORAGE_KEY, Array.from(set));
    if (queueAnimation) {
        enqueueUnlockAnimation(id);
    }
    return true;
}

// ➕ Adiciona animação de desbloqueio à fila
export function enqueueUnlockAnimation(id) {
    if (!id) return;
    const queue = readJsonFromStorage(UNLOCK_ANIMATION_QUEUE_KEY, []);
    if (!Array.isArray(queue)) {
        writeJsonToStorage(UNLOCK_ANIMATION_QUEUE_KEY, [id]);
        return;
    }
    if (!queue.includes(id)) {
        queue.push(id);
        writeJsonToStorage(UNLOCK_ANIMATION_QUEUE_KEY, queue);
    }
}

// 📤 Consome fila de animações
export function consumeUnlockAnimationQueue() {
    const queue = readJsonFromStorage(UNLOCK_ANIMATION_QUEUE_KEY, []);
    writeJsonToStorage(UNLOCK_ANIMATION_QUEUE_KEY, []);
    return Array.isArray(queue) ? queue : [];
}

// ========================================
// 🎯 Missões e progressos
// ========================================
export function getMissionState(outfit, stats = {}) {
    if (!outfit) return { locked: true, progress: 0, required: 0, value: 0 };

    if (isOutfitUnlocked(outfit.id) || !outfit.mission) {
        return {
            locked: false,
            progress: outfit.mission ? Math.min(stats[outfit.mission.stat] || 0, outfit.mission.required) : null,
            required: outfit.mission ? outfit.mission.required : null,
            value: outfit.mission ? stats[outfit.mission.stat] || 0 : null
        };
    }

    const value = stats[outfit.mission.stat] || 0;
    return {
        locked: value < outfit.mission.required,
        progress: Math.min(value, outfit.mission.required),
        required: outfit.mission.required,
        value
    };
}

// 🔓 Outfits prontos para desbloquear
export function getOutfitsReadyToUnlock(stats = {}) {
    return OUTFITS.filter(outfit => {
        if (!outfit.mission) return false;
        if (isOutfitUnlocked(outfit.id)) return false;
        const value = stats[outfit.mission.stat] || 0;
        return value >= outfit.mission.required;
    });
}
