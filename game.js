(function (window) {
    'use strict';

    const INGREDIENTS = [
        { id: 'lyS', name: 'Ly nhỏ', icon: '🥛', group: 'drink', cost: 1000, unlockShift: 1, openingStock: 3 },
        { id: 'lyM', name: 'Ly vừa', icon: '🥤', group: 'drink', cost: 1500, unlockShift: 1, openingStock: 4 },
        { id: 'lyL', name: 'Ly lớn', icon: '🧋', group: 'drink', cost: 2000, unlockShift: 3, openingStock: 0 },
        { id: 'traChanh', name: 'Cốt trà chanh', icon: '🍋', group: 'drink', cost: 3000, unlockShift: 1, openingStock: 6 },
        { id: 'traTac', name: 'Cốt trà tắc', icon: '🍊', group: 'drink', cost: 3000, unlockShift: 2, openingStock: 0 },
        { id: 'da', name: 'Đá viên', icon: '🧊', group: 'drink', cost: 500, unlockShift: 1, openingStock: 8 },
        { id: 'caVien', name: 'Cá viên', icon: '🍡', group: 'fry', cost: 4000, unlockShift: 1, openingStock: 4 },
        { id: 'boVien', name: 'Bò viên', icon: '🥩', group: 'fry', cost: 5000, unlockShift: 2, openingStock: 0 },
        { id: 'tomVien', name: 'Tôm viên', icon: '🦐', group: 'fry', cost: 6000, unlockShift: 3, openingStock: 0 },
        { id: 'caNho', name: 'Cá nhỏ', icon: '🐟', group: 'fry', cost: 4000, unlockShift: 4, openingStock: 0 },
        { id: 'tuong', name: 'Tương ớt', icon: '🌶️', group: 'fry', cost: 500, unlockShift: 1, openingStock: 5 }
    ].map(Object.freeze);

    const DRINK_STEPS = Object.freeze(['Rót trà', 'Thêm đá và đặt lên khay']);
    const FRY_STEPS = Object.freeze(['Thả vào chảo', 'Gắp ra đĩa và chấm tương']);

    function recipe(id, name, icon, station, ingredients, price, unlockShift, description) {
        return Object.freeze({
            id, name, icon, station, price, unlockShift, description,
            ingredients: Object.freeze(ingredients),
            steps: station === 'drink' ? DRINK_STEPS : FRY_STEPS
        });
    }

    const RECIPES = [
        recipe('trachanh-s', 'Trà chanh S', '🍋', 'drink', ['lyS', 'traChanh', 'da'], 12000, 1, 'Một ly nhỏ, chua dịu và mát lạnh.'),
        recipe('trachanh-m', 'Trà chanh M', '🥤', 'drink', ['lyM', 'traChanh', 'da'], 15000, 1, 'Trà chanh mát lạnh trong ly vừa.'),
        recipe('cavien', 'Cá viên chiên', '🍡', 'fry', ['caVien', 'tuong'], 12000, 1, 'Xiên cá viên vàng ruộm, kèm một chấm tương ớt.'),
        recipe('tratac-s', 'Trà tắc S', '🍊', 'drink', ['lyS', 'traTac', 'da'], 15000, 2, 'Ly nhỏ thơm mùi vỏ tắc.'),
        recipe('tratac-m', 'Trà tắc M', '🥤', 'drink', ['lyM', 'traTac', 'da'], 18000, 2, 'Vị tắc chua thanh, vừa đủ một ly.'),
        recipe('bovien', 'Bò viên chiên', '🍢', 'fry', ['boVien', 'tuong'], 16000, 2, 'Bò viên dai nhẹ, chiên thơm rồi chấm tương.'),
        recipe('trachanh-l', 'Trà chanh L', '🍋', 'drink', ['lyL', 'traChanh', 'da'], 18000, 3, 'Ly lớn cho những buổi chiều nóng.'),
        recipe('tratac-l', 'Trà tắc L', '🧋', 'drink', ['lyL', 'traTac', 'da'], 21000, 3, 'Ly trà tắc lớn, nhâm nhi trên đường về.'),
        recipe('tomvien', 'Tôm viên chiên', '🦐', 'fry', ['tomVien', 'tuong'], 17000, 3, 'Tôm viên giòn rìa, mềm bên trong.'),
        recipe('canho', 'Cá nhỏ chiên giòn', '🐟', 'fry', ['caNho', 'tuong'], 17000, 4, 'Cá nhỏ vàng giòn, ăn cùng tương ớt.')
    ];

    const ingredientById = new Map(INGREDIENTS.map(item => [item.id, item]));
    const recipeById = new Map(RECIPES.map(item => [item.id, item]));

    const CUSTOMERS = {
        bao: { name: 'Bảo', icon: '🐈‍⬛', image: 'art/customers/tuxedo.png', thanks: ['Mát ghê. Mai đạp xe ngang mình lại ghé nha!', 'Đúng món mình thèm. Nghỉ chân ở đây lát rồi mình đạp tiếp.'] },
        linh: { name: 'Linh', icon: '🐱', image: 'art/customers/grey.png', thanks: ['Chấm thêm miếng tương là đúng vị mình thích.', 'Để mình ngồi ghế đầu hẻm ăn rồi đợi bạn ghé.'] },
        mai: { name: 'Mai', icon: '🐈', image: 'art/customers/ginger.png', thanks: ['Cảm ơn Aley! Mình đem theo ra bờ kè ngồi ngắm sông.', 'Mình có mang sách. Chiều nay chắc ngồi bên sông tới lúc lên đèn.'] },
        hanh: { name: 'Cô Hạnh', icon: '😺', image: 'art/customers/calico.png', thanks: ['Vị này làm cô nhớ xe ăn vặt đầu hẻm ngày trước.', 'Cảm ơn con, bữa sau đi chợ cô lại ghé.'] },
        nam: { name: 'Nam', icon: '😸', image: 'art/customers/cream.png', thanks: ['Vừa kịp chuyến xe nữa. Cảm ơn Aley nha!', 'Mình ngồi ăn ở ghế chờ một lát. Hẹn Aley bữa khác.'] },
        an: { name: 'An', icon: '😻', image: 'art/customers/brown.png', thanks: ['Quầy thơm quá. Bữa sau mình rủ thêm bạn ghé.', 'Mình đem qua đầu hẻm chia với Linh nha. Cảm ơn Aley!'] }
    };

    const SHIFT_NAMES = ['Xế chiều', 'Chạng vạng', 'Tối lên đèn', 'Chiều cuối tuần'];
    const ORDERS = [
        [
            ['bao', ['trachanh-m'], 'Aley ơi, cho mình một ly trà chanh M. Đạp xe tới đây khát quá!'],
            ['linh', ['cavien'], 'Mùi chiên thơm quá. Cho mình một xiên cá viên với tương ớt nha.'],
            ['mai', ['trachanh-s'], 'Cho mình trà chanh S nha. Bé mèo dưới quầy đang canh tiệm hả?'],
            ['nam', ['trachanh-m', 'cavien'], 'Cho mình trà chanh M với cá viên chiên nha. Mình đem qua trạm xe ăn.']
        ],
        [
            ['hanh', ['tratac-s'], 'Thấy con mới có trà tắc. Pha cho cô một ly S uống thử nha.'],
            ['bao', ['bovien'], 'Hôm qua uống rồi, hôm nay cho mình một phần bò viên chiên.'],
            ['linh', ['tratac-m', 'cavien'], 'Cho mình trà tắc M với cá viên nha. Vừa đủ ngồi chờ bạn.'],
            ['an', ['trachanh-s', 'bovien'], 'Linh khen đồ chiên ở đây ngon. Mình lấy trà chanh S và một phần bò viên nha.']
        ],
        [
            ['mai', ['trachanh-l'], 'Nay mình đi bộ dọc bờ kè, cho mình một trà chanh L đem theo nha.'],
            ['an', ['tomvien'], 'Nghe Linh bảo nay có món mới. Chiên mình một phần tôm viên nha.'],
            ['hanh', ['tratac-m', 'bovien'], 'Cho cô trà tắc M và bò viên chiên. Cô đợi ở ghế bên này nghen.'],
            ['nam', ['tratac-l', 'tomvien'], 'Trà tắc L và tôm viên nha. Từ trạm xe nhìn sang thấy quầy lên đèn ấm ghê!']
        ],
        [
            ['hanh', ['canho'], 'Có cá nhỏ rồi hả con? Chiên cho cô một phần vàng giòn nha.'],
            ['bao', ['tratac-l', 'cavien'], 'Mình mới đạp xe về. Cho một trà tắc L với cá viên nha.'],
            ['mai', ['trachanh-m', 'canho'], 'Cho mình trà chanh M với cá nhỏ chiên giòn, ngồi ngay trước tiệm ăn luôn.'],
            ['an', ['trachanh-l', 'tomvien'], 'Cho mình trà chanh L với tôm viên. Mình đem qua rủ Linh ăn chung.']
        ]
    ];

    const LATER_ORDERS = [
        [
            ['bao', ['trachanh-l'], 'Trời vừa hửng nắng. Cho mình một trà chanh L nha.'],
            ['linh', ['tomvien', 'tratac-s'], 'Cho mình tôm viên với trà tắc S, Aley ơi.'],
            ['hanh', ['tratac-m'], 'Pha cô trà tắc M nha. Cô ngồi đây hóng gió một lát.'],
            ['nam', ['canho', 'trachanh-s'], 'Cá nhỏ chiên giòn với trà chanh S nha. Chuyến xe còn lâu mới tới.']
        ],
        [
            ['mai', ['tratac-l'], 'Mình cho bé mèo chào một cái rồi lấy trà tắc L nha!'],
            ['nam', ['cavien'], 'Aley ơi, chiên mình một phần cá viên mang qua bên trạm xe nha.'],
            ['an', ['bovien', 'trachanh-m'], 'Trà chanh M với bò viên chiên nha. Nay mình về sớm, còn ghé qua nhà Linh được.'],
            ['hanh', ['tomvien', 'tratac-s'], 'Cho cô gói tôm viên với trà tắc S. Cô đi thêm một vòng chợ rồi về.']
        ],
        [
            ['an', ['trachanh-s'], 'Cho mình ly trà chanh S nha. Bữa nay mình ghé ngang có một lát thôi.'],
            ['mai', ['bovien', 'tratac-m'], 'Một phần bò viên và trà tắc M nha. Mình có mang sách ngồi đọc.'],
            ['bao', ['canho'], 'Cho mình thử phần cá nhỏ chiên giòn nha. Hôm bữa cô Hạnh khen quá.'],
            ['linh', ['trachanh-l', 'tomvien'], 'Cho mình trà chanh L với tôm viên. Mình ngồi ghế quen nha.']
        ]
    ];

    const QUESTS = [
        { id: 'first', name: 'Mở hàng may mắn', description: 'Phục vụ đúng đơn đầu tiên.', stat: 'lifetimeServed', goal: 1, reward: 5000 },
        { id: 'shift', name: 'Một ca trọn vẹn', description: 'Phục vụ hết khách trong một ca.', stat: 'shifts', goal: 1, reward: 10000 },
        { id: 'variety', name: 'Sổ tay đủ vị', description: 'Phục vụ đủ 10 món khác nhau.', stat: 'variety', goal: RECIPES.length, reward: 20000 },
        { id: 'regulars', name: 'Quán quen trong hẻm', description: 'Phục vụ 24 lượt khách.', stat: 'lifetimeServed', goal: 24, reward: 30000 }
    ];

    const STORAGE_KEY = 'aley-street-snacks-v2';
    const BACKUP_KEY = `${STORAGE_KEY}.backup`;
    const LEGACY_KEY = 'tiemAnVat_saveData';
    const SAVE_VERSION = 2;
    const MAX_STOCK = 999;
    const STARTING_CASH = 100000;
    const FRY_TIP = 500;
    const FRY_TIMING = Object.freeze({ sweetStart: 750, sweetEnd: 2250, duration: 3000 });
    const currency = new Intl.NumberFormat('vi-VN');
    const listeners = new Set();

    let lastSaved = null;
    let saveAvailable = true;
    let feedback = { type: 'info', text: 'Chọn món khách gọi trong sổ công thức để bắt đầu.' };
    let state = load();

    function ordersForShift(shift) {
        return ORDERS[shift - 1] || LATER_ORDERS[(shift - ORDERS.length - 1) % LATER_ORDERS.length];
    }

    function customerFor(current) {
        const order = ordersForShift(current.shift)[current.served];
        if (!order) return null;
        const [portrait, items, quote] = order;
        const { name, icon, image, thanks } = CUSTOMERS[portrait];
        const visits = current.visits[portrait] || 0;
        return {
            name, icon, image, portrait, quote, items: [...items],
            total: items.reduce((total, id) => total + recipeById.get(id).price, 0),
            thanks: thanks[visits % thanks.length],
            visits
        };
    }

    function freshState() {
        return {
            shift: 1,
            cash: STARTING_CASH,
            served: 0,
            lifetimeServed: 0,
            shiftEarnings: 0,
            shiftTips: 0,
            shiftQuestRewards: 0,
            catTip: 0,
            catPats: 0,
            inventory: Object.fromEntries(INGREDIENTS.map(item => [item.id, item.openingStock])),
            prep: null,
            tray: [],
            tipDishes: [],
            recipeBook: [],
            visits: {},
            claimedQuests: [],
            sound: false
        };
    }

    function integer(value, fallback = 0, minimum = 0, maximum = Number.MAX_SAFE_INTEGER) {
        return Number.isSafeInteger(value) ? Math.min(maximum, Math.max(minimum, value)) : fallback;
    }

    function isRecord(value) {
        return value !== null && typeof value === 'object' && !Array.isArray(value);
    }

    function knownValues(value, accepts) {
        return Array.isArray(value) ? [...new Set(value.filter(accepts))] : [];
    }

    function recipeAvailable(id, shift) {
        const entry = recipeById.get(id);
        return Boolean(entry && entry.unlockShift <= shift);
    }

    function matchingItems(expected, actual) {
        return expected.length === actual.length && expected.every(id => actual.includes(id));
    }

    function fryTimingFor(prep) {
        if (!Number.isSafeInteger(prep.startedAt)) return null;
        return {
            ...FRY_TIMING,
            startedAt: prep.startedAt,
            reducedMotion: Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
        };
    }

    function canSupply(id, current) {
        const item = ingredientById.get(id);
        const customer = customerFor(current);
        if (!item || !customer || current.cash >= item.cost) return false;
        const missingRecipes = customer.items.filter(recipeId => !current.tray.includes(recipeId));
        const need = missingRecipes.filter(recipeId => recipeById.get(recipeId).ingredients.includes(id)).length;
        return current.inventory[id] < need;
    }

    function restore(data) {
        if (!isRecord(data) || !Number.isSafeInteger(data.shift) || data.shift < 1 ||
            !Number.isSafeInteger(data.cash) || data.cash < 0 || !isRecord(data.inventory)) return null;

        const current = freshState();
        current.shift = integer(data.shift, 1, 1);
        const goal = ordersForShift(current.shift).length;
        current.cash = data.cash;
        current.served = integer(data.served, 0, 0, goal);
        current.lifetimeServed = integer(data.lifetimeServed, current.served, current.served);
        current.shiftEarnings = integer(data.shiftEarnings);
        current.shiftTips = integer(data.shiftTips, 0, 0, current.served * FRY_TIP);
        current.shiftQuestRewards = integer(data.shiftQuestRewards);
        current.catTip = integer(data.catTip, 0, 0, 500);
        current.catPats = integer(data.catPats);
        current.sound = data.sound === true;
        current.recipeBook = knownValues(data.recipeBook, id => recipeAvailable(id, current.shift));
        current.claimedQuests = knownValues(data.claimedQuests, id => QUESTS.some(quest => quest.id === id));

        for (const item of INGREDIENTS) {
            current.inventory[item.id] = integer(data.inventory[item.id], 0, 0, MAX_STOCK);
        }

        if (isRecord(data.visits)) {
            for (const id of Object.keys(CUSTOMERS)) {
                current.visits[id] = integer(data.visits[id], 0, 0, current.lifetimeServed);
            }
        }

        if (current.served === goal) return current;
        current.tray = knownValues(data.tray, id => recipeAvailable(id, current.shift)).slice(0, 2);
        current.tipDishes = knownValues(data.tipDishes, id => current.tray.includes(id) && recipeById.get(id).station === 'fry');

        const draft = data.prep;
        if (isRecord(draft) && recipeAvailable(draft.recipeId, current.shift) &&
            !current.tray.includes(draft.recipeId) && current.tray.length < 2) {
            const entry = recipeById.get(draft.recipeId);
            const ingredients = knownValues(draft.ingredients, id => {
                const item = ingredientById.get(id);
                return item && item.group === entry.station && item.unlockShift <= current.shift && current.inventory[id] > 0;
            });
            const step = matchingItems(entry.ingredients, ingredients)
                ? integer(draft.step, 0, 0, entry.steps.length - 1)
                : 0;
            current.prep = { recipeId: draft.recipeId, ingredients, step };
            if (entry.station === 'fry' && step > 0 && Number.isSafeInteger(draft.startedAt) && draft.startedAt >= 0 && draft.startedAt <= Date.now()) {
                current.prep.startedAt = draft.startedAt;
            }
        }
        return current;
    }

    function read(key) {
        try {
            const raw = window.localStorage.getItem(key);
            return raw === null ? null : JSON.parse(raw);
        } catch {
            return null;
        }
    }

    function load() {
        for (const key of [STORAGE_KEY, BACKUP_KEY]) {
            const saved = read(key);
            const restored = saved?.version === SAVE_VERSION ? restore(saved.state) : null;
            if (restored) {
                lastSaved = JSON.stringify({ version: SAVE_VERSION, state: restored });
                return restored;
            }
        }

        const current = freshState();
        const legacy = read(LEGACY_KEY);
        if (!isRecord(legacy) || !Number.isSafeInteger(legacy.money) || legacy.money < 0) return current;

        current.cash = legacy.money;
        const oldCupKeys = { lyS: 'cupS', lyM: 'cupM', lyL: 'cupL' };
        if (isRecord(legacy.inv)) {
            for (const item of INGREDIENTS) {
                const carriedStock = integer(legacy.inv[oldCupKeys[item.id] || item.id], 0, 0, MAX_STOCK);
                current.inventory[item.id] = Math.max(item.openingStock, carriedStock);
            }
        }
        feedback = { type: 'info', text: 'Aley đã mang tiền và nguyên liệu từ tiệm cũ sang ca mở hàng.' };
        return current;
    }

    function save({ reset = false } = {}) {
        const raw = JSON.stringify({ version: SAVE_VERSION, state });
        try {
            const storage = window.localStorage;
            storage.setItem(STORAGE_KEY, raw);
            saveAvailable = true;
            try {
                storage.setItem(BACKUP_KEY, reset ? raw : lastSaved || raw);
            } catch {
                // The current save is still usable when only one copy fits.
            }
            lastSaved = raw;
        } catch {
            saveAvailable = false;
            if (reset) lastSaved = null;
        }
    }

    function questsFor(current) {
        const shifts = current.shift - 1 + Number(current.served === ordersForShift(current.shift).length);
        const stats = { shifts, lifetimeServed: current.lifetimeServed, variety: current.recipeBook.length };
        return QUESTS.map(quest => ({
            id: quest.id, name: quest.name, description: quest.description, goal: quest.goal, reward: quest.reward,
            progress: Math.min(quest.goal, stats[quest.stat]),
            complete: stats[quest.stat] >= quest.goal
        }));
    }

    function shiftBonus(shift) {
        return Math.min(10000 + (shift - 1) * 2000, 18000);
    }

    function unlocksFor(shift) {
        return RECIPES.filter(entry => entry.unlockShift === shift).map(entry => entry.id);
    }

    function getState() {
        const orders = ordersForShift(state.shift);
        const closed = state.served === orders.length;
        const prep = state.prep && {
            recipeId: state.prep.recipeId,
            ingredients: [...state.prep.ingredients],
            step: state.prep.step,
            stepLabel: recipeById.get(state.prep.recipeId).steps[state.prep.step],
            fryTiming: fryTimingFor(state.prep)
        };
        const bonus = closed ? shiftBonus(state.shift) : 0;

        return {
            shift: state.shift,
            shiftName: SHIFT_NAMES[(state.shift - 1) % SHIFT_NAMES.length],
            cash: state.cash,
            reputation: state.lifetimeServed,
            served: state.served,
            lifetimeServed: state.lifetimeServed,
            goal: orders.length,
            phase: closed ? 'summary' : 'service',
            inventory: { ...state.inventory },
            customer: customerFor(state),
            prep,
            tray: [...state.tray],
            trayTips: Object.fromEntries(state.tipDishes.map(id => [id, FRY_TIP])),
            feedback: { ...feedback },
            summary: closed ? {
                served: state.served,
                earnings: state.shiftEarnings,
                bonus,
                tips: state.shiftTips,
                questRewards: state.shiftQuestRewards,
                catTip: state.catTip,
                total: state.shiftEarnings + state.shiftTips + bonus + state.shiftQuestRewards + state.catTip,
                unlocks: unlocksFor(state.shift + 1),
                customers: orders.map(([id]) => CUSTOMERS[id].name)
            } : null,
            newRecipes: state.shift > 1 ? unlocksFor(state.shift) : [],
            emergencyStock: closed ? [] : INGREDIENTS.filter(item => canSupply(item.id, state)).map(item => item.id),
            sound: state.sound,
            quests: questsFor(state),
            cat: { petted: state.catPats > 0, tipped: state.catTip > 0 },
            saveAvailable
        };
    }

    const soundFiles = {
        music: ['nhac-nen.mp3', 0.16, true],
        pet: ['meo-meo.mp3', 0.42, false],
        serve: ['thu-tien.mp3', 0.32, false],
        pour: ['rot-nuoc.mp3', 0.32, false],
        fry: ['chien-xao.mp3', 0.28, true],
        finish: ['boong.mp3', 0.3, false],
        mistake: ['bip-loi.mp3', 0.16, false]
    };
    const sounds = new Map();

    function play(name, restart = true) {
        if (!state.sound || window.document?.hidden || typeof window.Audio !== 'function') return;
        try {
            let clip = sounds.get(name);
            if (!clip) {
                const [file, volume, loop] = soundFiles[name];
                clip = new window.Audio(file);
                clip.volume = volume;
                clip.loop = loop;
                sounds.set(name, clip);
            }
            if (restart) clip.currentTime = 0;
            if (restart || clip.paused) clip.play()?.catch(() => {});
        } catch {
            // Audio availability does not affect gameplay.
        }
    }

    function syncSound() {
        if (!state.sound || window.document?.hidden) {
            for (const clip of sounds.values()) clip.pause();
            return;
        }
        play('music', false);
        if (state.prep?.step > 0 && recipeById.get(state.prep.recipeId).station === 'fry') {
            play('fry', false);
        } else {
            sounds.get('fry')?.pause();
        }
    }

    function publish(type, text, sound, changed = true) {
        feedback = { type, text };
        if (changed) save();
        syncSound();
        if (sound) play(sound);
        const snapshot = getState();
        for (const listener of listeners) listener(snapshot);
        return snapshot;
    }

    function warn(text) {
        return publish('warning', text, 'mistake', false);
    }

    function select(id) {
        const entry = recipeById.get(id);
        if (!entry) return warn('Món này không có trong sổ công thức.');
        if (entry.unlockShift > state.shift) return warn(`Món này sẽ mở ở ca ${entry.unlockShift}.`);
        if (state.prep?.recipeId === id) return getState();
        if (state.prep?.step > 0) return warn('Hoàn thành hoặc dọn phần đang làm rồi chọn món tiếp theo nha.');
        if (state.tray.includes(id)) return warn('Món này đã nằm trên khay rồi.');
        if (state.tray.length === 2) return warn('Khay đã đầy. Hãy giao đơn hoặc dọn một món trước.');
        state.prep = { recipeId: id, ingredients: [], step: 0 };
        return publish('info', `Chọn nguyên liệu để làm ${entry.name.toLocaleLowerCase('vi')}.`);
    }

    function chooseIngredient(id) {
        const item = ingredientById.get(id);
        const draft = state.prep;
        if (!draft) return warn('Chọn một món trong sổ công thức trước nha.');
        if (draft.step > 0) return warn('Món đang chế biến. Hoàn thành hoặc dọn phần này để chọn lại.');
        if (!item || item.unlockShift > state.shift) return warn('Nguyên liệu này chưa có ở quầy.');
        if (recipeById.get(draft.recipeId).station !== item.group) return warn('Nguyên liệu này nằm ở quầy bên kia.');

        const index = draft.ingredients.indexOf(id);
        if (index >= 0) {
            draft.ingredients.splice(index, 1);
            return publish('info', `Đã cất ${item.name.toLocaleLowerCase('vi')} về quầy.`);
        }
        if (state.inventory[id] === 0) return warn(`Hết ${item.name.toLocaleLowerCase('vi')}. Ghé kho để thêm nha.`);

        draft.ingredients.push(id);
        const entry = recipeById.get(draft.recipeId);
        const message = matchingItems(entry.ingredients, draft.ingredients)
            ? `Đã đủ nguyên liệu. ${entry.steps[0]} thôi!`
            : `Đã lấy ${item.name.toLocaleLowerCase('vi')}.`;
        return publish('info', message);
    }

    function prepare() {
        const draft = state.prep;
        if (!draft) return warn('Chọn món và lấy nguyên liệu trước nha.');

        const entry = recipeById.get(draft.recipeId);
        const extra = draft.ingredients.filter(id => !entry.ingredients.includes(id));
        const missing = entry.ingredients.filter(id => !draft.ingredients.includes(id) || state.inventory[id] < 1);
        if (extra.length || missing.length) {
            const names = ids => ids.map(id => ingredientById.get(id).name.toLocaleLowerCase('vi')).join(', ');
            const changes = [];
            if (extra.length) changes.push(`Cất ${names(extra)}.`);
            if (missing.length) changes.push(`Thêm ${names(missing)}.`);
            return warn(changes.join(' '));
        }

        draft.step++;
        if (draft.step < entry.steps.length) {
            if (entry.station === 'drink') return publish('info', 'Đã rót trà. Thêm đá cho mát nha.', 'pour');

            draft.startedAt = Date.now();
            const timing = fryTimingFor(draft);
            const message = timing.reducedMotion
                ? 'Xiên đã vàng. Gắp ra đĩa để khách thưởng thêm tiền boa.'
                : 'Gắp khi vạch đi qua đoạn vàng để nhận boa. Bạn vẫn có thể gắp bất cứ lúc nào.';
            return publish('info', message);
        }

        const timing = fryTimingFor(draft);
        const elapsed = timing ? Date.now() - timing.startedAt : 0;
        const earnsTip = timing && (timing.reducedMotion || (elapsed >= timing.sweetStart && elapsed <= timing.sweetEnd));
        for (const id of entry.ingredients) state.inventory[id]--;
        state.tray.push(entry.id);
        state.prep = null;
        if (earnsTip) state.tipDishes.push(entry.id);
        const message = earnsTip
            ? `${entry.name} vừa độ giòn. Tiền boa +${amount(FRY_TIP)} khi giao đơn.`
            : `${entry.name} đã xong, nằm trên khay rồi.`;
        return publish('success', message, 'finish');
    }

    function clear(id) {
        if (typeof id === 'string') {
            const index = state.tray.indexOf(id);
            if (index < 0) return getState();
            state.tray.splice(index, 1);
            state.tipDishes = state.tipDishes.filter(dishId => dishId !== id);
            return publish('info', `Đã bỏ ${recipeById.get(id).name.toLocaleLowerCase('vi')} khỏi khay.`);
        }
        if (state.prep) {
            state.prep = null;
            return publish('info', 'Đã dọn phần đang làm. Nguyên liệu đã về quầy.');
        }
        if (!state.tray.length) return getState();
        state.tray = [];
        state.tipDishes = [];
        return publish('info', 'Đã dọn các món trên khay.');
    }

    function amount(value) {
        return `${currency.format(value)}đ`;
    }

    function claimQuests() {
        const earned = questsFor(state).filter(quest => quest.complete && !state.claimedQuests.includes(quest.id));
        const reward = earned.reduce((total, quest) => total + quest.reward, 0);
        state.claimedQuests.push(...earned.map(quest => quest.id));
        state.cash += reward;
        state.shiftQuestRewards += reward;
        return earned;
    }

    function serve() {
        const customer = customerFor(state);
        if (!customer) return getState();
        const missing = customer.items.filter(id => !state.tray.includes(id));
        const extra = state.tray.filter(id => !customer.items.includes(id));
        if (missing.length || extra.length) {
            const names = ids => ids.map(id => recipeById.get(id).name).join(' và ');
            const changes = [];
            if (extra.length) changes.push(`Bỏ ${names(extra)} khỏi khay.`);
            if (missing.length) changes.push(`Đơn của ${customer.name} còn thiếu ${names(missing)}.`);
            return warn(changes.join(' '));
        }

        const tips = state.tipDishes.length * FRY_TIP;
        state.tray = [];
        state.tipDishes = [];
        state.prep = null;
        state.cash += customer.total + tips;
        state.shiftEarnings += customer.total;
        state.shiftTips += tips;
        state.served++;
        state.lifetimeServed++;
        state.visits[customer.portrait] = customer.visits + 1;
        state.recipeBook = [...new Set([...state.recipeBook, ...customer.items])];

        if (state.served === ordersForShift(state.shift).length) state.cash += shiftBonus(state.shift);
        const earned = claimQuests();
        const reward = earned.map(quest => `“${quest.name}” +${amount(quest.reward)}.`).join(' ');
        const tipText = tips ? ` Boa +${amount(tips)}.` : '';
        const sale = `${customer.name}: “${customer.thanks}” +${amount(customer.total)}.${tipText}`;
        return publish('success', reward ? `${sale} ${reward}` : sale, 'serve');
    }

    function buy(value) {
        const id = typeof value === 'string' ? value : value?.id;
        const item = ingredientById.get(id);
        if (!item || item.unlockShift > state.shift) return warn('Nguyên liệu này chưa có ở kho.');

        const requested = typeof value === 'string' ? 1 : integer(value?.quantity, 1, 1, 10);
        const quantity = Math.min(requested, MAX_STOCK - state.inventory[id], Math.floor(state.cash / item.cost));
        const name = item.name.toLocaleLowerCase('vi');
        if (quantity > 0) {
            state.cash -= item.cost * quantity;
            state.inventory[id] += quantity;
            return publish('success', `Đã nhập ${quantity} ${name}.`, 'serve');
        }

        if (canSupply(id, state)) {
            state.inventory[id]++;
            return publish('success', `Bạn hàng đầu hẻm gửi tặng ${name} để Aley làm đơn này.`);
        }
        return warn(state.inventory[id] >= MAX_STOCK ? 'Kho nguyên liệu này đã đầy.' : `Chưa đủ tiền mua ${name}.`);
    }

    function pet() {
        state.catPats++;
        if (!state.catTip) {
            state.catTip = 500;
            state.cash += state.catTip;
            return publish('success', `Meo! Bé mèo khều đồng xu ${amount(state.catTip)} dưới chân quầy cho Aley.`, 'pet');
        }

        const messages = [
            'Bé mèo dụi đầu vào tay Aley rồi nằm cuộn tròn.',
            'Bé mèo lim dim, đuôi vẫn khẽ đung đưa.',
            'Meo! Bé mèo ngẩng lên rồi lại nằm canh quầy.'
        ];
        return publish('info', messages[(state.catPats - 2) % messages.length], 'pet');
    }

    function next() {
        if (state.served !== ordersForShift(state.shift).length) return warn('Còn khách đang đợi ở quầy.');
        state.shift++;
        state.served = 0;
        state.shiftEarnings = 0;
        state.shiftTips = 0;
        state.shiftQuestRewards = 0;
        state.catTip = 0;
        state.catPats = 0;
        state.prep = null;
        state.tray = [];
        state.tipDishes = [];

        for (const item of INGREDIENTS) {
            if (item.unlockShift <= state.shift) {
                state.inventory[item.id] = Math.max(state.inventory[item.id], item.unlockShift === state.shift ? 3 : 2);
            }
        }

        const unlocked = unlocksFor(state.shift).map(id => recipeById.get(id).name);
        const message = unlocked.length
            ? `Mở ca mới. Sổ công thức có thêm ${unlocked.join(', ')}.`
            : 'Mở ca mới. Bạn hàng đã gửi thêm một ít nguyên liệu đầu ca.';
        return publish('success', message, 'finish');
    }

    function dispatch(action, value) {
        if (action === 'sound') {
            state.sound = !state.sound;
            return publish('info', state.sound ? 'Đã bật âm thanh.' : 'Đã tắt âm thanh.');
        }
        if (action === 'reset') {
            state = freshState();
            save({ reset: true });
            return publish('info', 'Tiệm đã sẵn sàng cho ca mở hàng.', null, false);
        }
        if (action === 'next') return next();
        if (state.served === ordersForShift(state.shift).length) return getState();

        switch (action) {
            case 'select': return select(value);
            case 'ingredient': return chooseIngredient(value);
            case 'prepare': return prepare();
            case 'clear': return clear(value);
            case 'serve': return serve();
            case 'buy': return buy(value);
            case 'pet': return pet();
            default: return getState();
        }
    }

    function subscribe(listener) {
        listeners.add(listener);
        listener(getState());
        return () => listeners.delete(listener);
    }

    window.document?.addEventListener('visibilitychange', syncSound);
    window.AleyGame = Object.freeze({
        INGREDIENTS: Object.freeze(INGREDIENTS),
        RECIPES: Object.freeze(RECIPES),
        getState, subscribe, dispatch
    });
})(window);
