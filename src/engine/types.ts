export type Position = [number, number]; // [lat, lng]

export interface Inventory {
    grain: number;
    iron: number;
    horse: number;
}

export interface MarketItem {
    price: number;
    stock: number;
}

export interface Market {
    grain: MarketItem;
    iron: MarketItem;
    horse: MarketItem;
}

export interface Skills {
    tactics: number;
    leadership: number;
    trade: number;
}

export interface Quest {
    id: string;
    giverSettlementId: string;
    type: 'deliver_grain' | 'eliminate_bandits';
    targetId: string; // Settlement ID or Party ID
    reward: number;
    deadlineHour: number;
}

export interface Party {
    id: string;
    name: string;
    isPlayer: boolean;
    position: Position;
    targetPos: Position | null;
    targetSettlementId: string | null;
    troops: number;
    health: number;
    morale: number;
    gold: number;
    speed: number;
    kingdomId: string | null;
    isHostile: boolean;
    experience: number;
    level: number;
    vision: number;
    inventory: Inventory;
    skills: Skills;
    skillPoints: number;
}

export interface Settlement {
    id: string;
    name: string;
    position: Position;
    type: 'town' | 'castle' | 'village';
    kingdomId: string;
    buildings: Record<string, number>;
    activeConstruction: string | null;
    constructionProgress: number; // inside game hours
    market: Market;
    availableQuest: Quest | null;
    isDiscovered: boolean;
}

export interface Kingdom {
    id: string;
    name: string;
    color: string;
}

export type DiplomaticStatus = 'war' | 'peace' | 'non-aggression';

export interface GameState {
    time: number; // game hours
    playerParty: Party;
    parties: Record<string, Party>;
    settlements: Record<string, Settlement>;
    kingdoms: Record<string, Kingdom>;
    diplomacy: Record<string, DiplomaticStatus>;
    activeQuests: Quest[];
    activePanel: 'settlement' | 'party' | 'encounter' | 'battleResult' | 'diplomacy' | null;
    activeSettlementId: string | null;
    activeEncounterId: string | null;
    battleResult: { won: boolean; troopsLost: number; goldGained: number; enemyName: string } | null;
    timeFlowActive: boolean;
}

export type GameAction =
    | { type: 'SET_PARTY_TARGET'; position: Position }
    | { type: 'SET_SETTLEMENT_TARGET'; settlementId: string }
    | { type: 'ARRIVE_SETTLEMENT'; settlementId: string }
    | { type: 'LEAVE_SETTLEMENT' }
    | { type: 'RECRUIT_TROOPS' }
    | { type: 'TOGGLE_TIME' }
    | { type: 'TOGGLE_PARTY_PANEL' }
    | { type: 'RESOLVE_BATTLE' }
    | { type: 'RETREAT_BATTLE' }
    | { type: 'CLOSE_BATTLE_RESULT' }
    | { type: 'START_CONSTRUCTION'; settlementId: string; buildingId: string }
    | { type: 'CANCEL_CONSTRUCTION'; settlementId: string }
    | { type: 'ALLOCATE_SKILL'; skill: keyof Skills }
    | { type: 'BUY_ITEM'; settlementId: string; item: keyof Inventory; amount: number }
    | { type: 'SELL_ITEM'; settlementId: string; item: keyof Inventory; amount: number }
    | { type: 'ACCEPT_QUEST'; settlementId: string }
    | { type: 'COMPLETE_QUEST'; questId: string }
    | { type: 'TOGGLE_DIPLOMACY_PANEL' }
    | { type: 'SET_DIPLOMACY_STATUS'; kingdomId: string; status: DiplomaticStatus; cost?: number };

