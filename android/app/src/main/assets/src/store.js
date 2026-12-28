/* DANGEROUS FIGHT - HJÄLPMEDEL and FUSK shops */
/* Everything is bought with Cyber-Credits earned by playing. The game has no
   purchases for real money: it is made for children too. */

// Hjälpmedel: one-match boosts against the computer, bought in packs.
// Each one is used up when a match starts with it switched on.
export const HELPERS = {
    shield: { icon: '🛡️', name: 'TORNSKÖLD', desc: 'Ditt torn tar ingen skada de första 30 sekunderna.' },
    energy: { icon: '⚡', name: 'FULL ENERGI', desc: 'Börja matchen med 3 laddade svärdsvågor.' },
    rage: { icon: '🔥', name: 'RASERI DIREKT', desc: 'RASERI-mätaren är full från start.' },
    revive: { icon: '❤️', name: 'SNABB ÅTERUPPSTÅNDELSE', desc: 'Din samuraj kommer tillbaka efter 1 sekund i stället för 3.' }
};

export const HELPER_PACKS = [
    { id: 'helper_shield_3', helpers: { shield: 3 }, cost: 60 },
    { id: 'helper_energy_5', helpers: { energy: 5 }, cost: 60 },
    { id: 'helper_rage_3', helpers: { rage: 3 }, cost: 75 },
    { id: 'helper_revive_5', helpers: { revive: 5 }, cost: 50 },
    { id: 'helper_mega', helpers: { shield: 5, energy: 5, rage: 5, revive: 5 }, cost: 250, badge: 'MEGA-PAKET' }
];

// Fusk: bought once, yours forever, switched on and off before a match
// against the computer (never online)
export const CHEATS = {
    god: { icon: '👑', name: 'GUDSLÄGE', desc: 'Din samuraj tar ingen skada alls.' },
    tower: { icon: '🏰', name: 'ODÖDLIGT TORN', desc: 'Ditt torn kan inte falla.' },
    energy: { icon: '♾️', name: 'OÄNDLIG ENERGI', desc: 'Svärdsvågorna tar aldrig slut.' },
    damage: { icon: '💥', name: 'SUPERSKADA', desc: 'Du gör tre gånger så mycket skada.' },
    slow: { icon: '🐌', name: 'SEG DATOR', desc: 'Datorn tänker långsamt och dashar svagt.' },
    speed: { icon: '💨', name: 'SUPERFART', desc: 'Din samuraj dashar 50 % snabbare.' },
    homing: { icon: '🎯', name: 'MÅLSÖKANDE SVÄRDSVÅGOR', desc: 'Dina svärdsvågor svänger mot datorns samuraj.' },
    rage: { icon: '🔥', name: 'EVIGT RASERI', desc: 'RASERI-mätaren fylls på direkt igen.' },
    freeze: { icon: '🧊', name: 'FRYST DATOR', desc: 'Datorn står helt still de första 15 sekunderna.' },
    lava: { icon: '🥾', name: 'LAVASKOR', desc: 'Du kan gå rakt genom lavan utan att brännas.' },
    credits: { icon: '💰', name: 'DUBBLA CREDITS', desc: 'Du får dubbelt så många Cyber-Credits efter varje match.' }
};

export const CHEAT_PACKS = [
    { id: 'cheat_god', cheats: ['god'], cost: 800 },
    { id: 'cheat_tower', cheats: ['tower'], cost: 700 },
    { id: 'cheat_energy', cheats: ['energy'], cost: 500 },
    { id: 'cheat_damage', cheats: ['damage'], cost: 600 },
    { id: 'cheat_slow', cheats: ['slow'], cost: 400 },
    { id: 'cheat_speed', cheats: ['speed'], cost: 400 },
    { id: 'cheat_homing', cheats: ['homing'], cost: 500 },
    { id: 'cheat_rage', cheats: ['rage'], cost: 500 },
    { id: 'cheat_freeze', cheats: ['freeze'], cost: 300 },
    { id: 'cheat_lava', cheats: ['lava'], cost: 250 },
    { id: 'cheat_credits', cheats: ['credits'], cost: 600 },
    { id: 'cheat_all', cheats: Object.keys(CHEATS), cost: 4000, badge: 'ALLT FUSK' }
];

export class CreditStore {
    constructor(upgradeMgr) {
        this.upgradeMgr = upgradeMgr;
        this.status = '';
    }

    owns(pack) {
        const owned = this.upgradeMgr.state.cheats || {};
        return !!pack.cheats && pack.cheats.every((k) => owned[k]);
    }

    // ALLT FUSK never costs more than the fusk that is still missing
    price(pack) {
        if (!pack.cheats || pack.cheats.length < 2) return pack.cost;
        const owned = this.upgradeMgr.state.cheats || {};
        const missing = CHEAT_PACKS
            .filter((p) => p.cheats.length === 1 && !owned[p.cheats[0]])
            .reduce((sum, p) => sum + p.cost, 0);
        return Math.min(pack.cost, missing);
    }

    canBuy(pack) {
        return !this.owns(pack) && this.upgradeMgr.state.credits >= this.price(pack);
    }

    // Returns true when it was bought; `status` says what happened
    buy(pack) {
        if (this.owns(pack)) return false;
        if (!this.upgradeMgr.spendCredits(this.price(pack))) {
            this.status = 'Du har inte råd än. Spela matcher och klara uppdrag för fler ⚡';
            return false;
        }
        if (pack.cheats) {
            this.upgradeMgr.unlockCheats(pack.cheats);
            this.status = 'Fusket är ditt för alltid! Slå på det innan en match mot datorn.';
        } else {
            this.upgradeMgr.addHelpers(pack.helpers);
            this.status = 'Köpt! Slå på hjälpmedlen innan en match mot datorn.';
        }
        return true;
    }
}
