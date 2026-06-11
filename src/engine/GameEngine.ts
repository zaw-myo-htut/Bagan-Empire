import { GameState, GameAction } from './types.ts';
import { INITIAL_STATE } from './constants.ts';
import { moveToward, getDistance } from './movement.ts';
import { BUILDINGS } from './buildings.ts';

export class GameEngine {
    private state: GameState;
    private listeners: Set<() => void> = new Set();
    private lastTickTime: number = performance.now();

    constructor() {
        this.state = JSON.parse(JSON.stringify(INITIAL_STATE));
    }

    getState(): GameState {
        return this.state;
    }

    subscribe(listener: () => void): () => void {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }

    private notify() {
        this.listeners.forEach(l => l());
    }

    dispatch(action: GameAction) {
        let stateChanged = false;
        switch(action.type) {
            case 'SET_PARTY_TARGET':
                this.state.playerParty.targetPos = action.position;
                this.state.playerParty.targetSettlementId = null;
                this.state.activePanel = null;
                this.state.timeFlowActive = true;
                stateChanged = true;
                break;
            case 'SET_SETTLEMENT_TARGET':
                const settlement = this.state.settlements[action.settlementId];
                if (settlement) {
                    this.state.playerParty.targetPos = settlement.position;
                    this.state.playerParty.targetSettlementId = action.settlementId;
                    this.state.activePanel = null;
                    this.state.timeFlowActive = true;
                    stateChanged = true;
                }
                break;
            case 'ARRIVE_SETTLEMENT':
                this.state.playerParty.targetPos = null;
                this.state.playerParty.targetSettlementId = null;
                this.state.activePanel = 'settlement';
                this.state.activeSettlementId = action.settlementId;
                this.state.timeFlowActive = false;
                stateChanged = true;
                break;
            case 'LEAVE_SETTLEMENT':
                this.state.activePanel = null;
                this.state.activeSettlementId = null;
                stateChanged = true;
                break;
            case 'RECRUIT_TROOPS':
                if (this.state.playerParty.gold >= 100) {
                    this.state.playerParty.gold -= 100;
                    this.state.playerParty.troops += 5;
                    stateChanged = true;
                }
                break;
            case 'TOGGLE_TIME':
                this.state.timeFlowActive = !this.state.timeFlowActive;
                if (!this.state.timeFlowActive) {
                    this.state.playerParty.targetPos = null;
                    this.state.playerParty.targetSettlementId = null;
                }
                stateChanged = true;
                break;
            case 'TOGGLE_PARTY_PANEL':
                if (this.state.activePanel === 'party') {
                    this.state.activePanel = null;
                } else {
                    this.state.activePanel = 'party';
                    this.state.timeFlowActive = false;
                }
                stateChanged = true;
                break;
            case 'RESOLVE_BATTLE': {
                if (this.state.activeEncounterId) {
                    const enemy = this.state.parties[this.state.activeEncounterId];
                    if (enemy) {
                        const playerPower = this.state.playerParty.troops * (this.state.playerParty.health / 100);
                        const enemyPower = enemy.troops * (enemy.health / 100);
                        
                        // Simple resolution
                        const isWin = playerPower >= enemyPower * 0.8; // Player has slight advantage or random
                        let troopsLost = 0;
                        let goldGained = 0;

                        if (isWin) {
                            troopsLost = Math.floor(this.state.playerParty.troops * (enemyPower / playerPower) * 0.2);
                            goldGained = enemy.gold;
                            this.state.playerParty.gold += goldGained;
                            
                            this.state.playerParty.experience += 40 * enemy.level;
                            if (this.state.playerParty.experience >= 100) {
                                const levelsGained = Math.floor(this.state.playerParty.experience / 100);
                                this.state.playerParty.level += levelsGained;
                                this.state.playerParty.skillPoints += levelsGained;
                                this.state.playerParty.experience %= 100;
                            }
                            
                            this.state.playerParty.troops = Math.max(1, this.state.playerParty.troops - troopsLost);
                            
                            // Check quests
                            const qIdx = this.state.activeQuests.findIndex(q => q.type === 'eliminate_bandits' && q.targetId === this.state.activeEncounterId);
                            if (qIdx !== -1) {
                                this.state.playerParty.gold += this.state.activeQuests[qIdx].reward;
                                this.state.activeQuests.splice(qIdx, 1);
                            }

                            // Remove enemy
                            delete this.state.parties[this.state.activeEncounterId];
                        } else {
                            troopsLost = Math.floor(this.state.playerParty.troops * 0.5); // lose half
                            this.state.playerParty.troops = Math.max(1, this.state.playerParty.troops - troopsLost);
                        }
                        
                        this.state.activePanel = 'battleResult';
                        this.state.battleResult = {
                            won: isWin,
                            troopsLost,
                            goldGained,
                            enemyName: enemy.name
                        };
                    }
                    this.state.activeEncounterId = null;
                }
                stateChanged = true;
                break;
            }
            case 'RETREAT_BATTLE': {
                if (this.state.activeEncounterId) {
                    // Small retreating penalty
                    this.state.playerParty.morale = Math.max(0, this.state.playerParty.morale - 10);
                    const enemy = this.state.parties[this.state.activeEncounterId];
                    
                    // Bounce player back to prevent immediate re-encounter
                    if (enemy) {
                        const dy = this.state.playerParty.position[0] - enemy.position[0];
                        const dx = this.state.playerParty.position[1] - enemy.position[1];
                        const dist = Math.sqrt(dx*dx + dy*dy) || 1;
                        this.state.playerParty.position = [
                            this.state.playerParty.position[0] + (dy/dist) * 0.1,
                            this.state.playerParty.position[1] + (dx/dist) * 0.1
                        ];
                    }
                    
                    this.state.activeEncounterId = null;
                    this.state.activePanel = null;
                    this.state.playerParty.targetPos = null;
                }
                stateChanged = true;
                break;
            }
            case 'CLOSE_BATTLE_RESULT': {
                this.state.activePanel = null;
                this.state.battleResult = null;
                stateChanged = true;
                break;
            }
            case 'START_CONSTRUCTION': {
                const settlement = this.state.settlements[action.settlementId];
                const building = BUILDINGS[action.buildingId];
                if (settlement && building && !settlement.activeConstruction) {
                    const currentLevel = settlement.buildings[action.buildingId] || 0;
                    const cost = building.baseCost * (currentLevel + 1);
                    if (this.state.playerParty.gold >= cost && currentLevel < building.maxLevel) {
                        this.state.playerParty.gold -= cost;
                        settlement.activeConstruction = action.buildingId;
                        settlement.constructionProgress = 0;
                        stateChanged = true;
                    }
                }
                break;
            }
            case 'CANCEL_CONSTRUCTION': {
                const settlement = this.state.settlements[action.settlementId];
                if (settlement && settlement.activeConstruction) {
                    const building = BUILDINGS[settlement.activeConstruction];
                    const currentLevel = settlement.buildings[settlement.activeConstruction] || 0;
                    const cost = building.baseCost * (currentLevel + 1);
                    this.state.playerParty.gold += Math.floor(cost * 0.5); // 50% refund
                    settlement.activeConstruction = null;
                    settlement.constructionProgress = 0;
                    stateChanged = true;
                }
                break;
            }
            case 'TOGGLE_DIPLOMACY_PANEL': {
                if (this.state.activePanel === 'diplomacy') {
                    this.state.activePanel = null;
                } else {
                    this.state.activePanel = 'diplomacy';
                }
                stateChanged = true;
                break;
            }
            case 'SET_DIPLOMACY_STATUS': {
                if (action.cost && this.state.playerParty.gold >= action.cost) {
                    this.state.playerParty.gold -= action.cost;
                }
                this.state.diplomacy[action.kingdomId] = action.status;
                stateChanged = true;
                break;
            }
        }

        if (stateChanged) {
            this.state = { ...this.state, playerParty: { ...this.state.playerParty }, parties: { ...this.state.parties }, settlements: { ...this.state.settlements }, diplomacy: { ...this.state.diplomacy } };
            this.notify();
        }
    }

    tick(timestamp: number) {
        const dt = (timestamp - this.lastTickTime) / 1000;
        this.lastTickTime = timestamp;

        if (!this.state.timeFlowActive) return;

        let stateChanged = false;
        
        if (this.state.playerParty.health < 100 && this.state.timeFlowActive) {
            this.state.playerParty.health = Math.min(100, this.state.playerParty.health + dt * 1.5);
            stateChanged = true;
        }

        // Time moves forward
        const timeStep = dt * 8;
        this.state.time += timeStep; 
        stateChanged = true; // ensure we re-render day cycle
        
        // Random quest generation
        if (Math.random() < 0.003) { // Small chance per tick
            const settlements = Object.values(this.state.settlements);
            const rSett = settlements[Math.floor(Math.random() * settlements.length)];
            if (!rSett.availableQuest) {
                const type = Math.random() > 0.5 ? 'deliver_grain' : 'eliminate_bandits';
                const availableBandits = Object.keys(this.state.parties).filter(id => this.state.parties[id].isHostile);
                const banditId = availableBandits.length > 0 ? availableBandits[Math.floor(Math.random() * availableBandits.length)] : 'bandit_1';

                rSett.availableQuest = {
                    id: Math.random().toString(36).substr(2, 9),
                    giverSettlementId: rSett.id,
                    type,
                    targetId: type === 'deliver_grain' ? settlements[Math.floor(Math.random() * settlements.length)].id : banditId,
                    reward: Math.floor(Math.random() * 200) + 100,
                    deadlineHour: this.state.time + 100
                };
            }
        }
        
        // Settlement constructions
        for (const [id, settlement] of Object.entries(this.state.settlements)) {
            if (settlement.activeConstruction) {
                const building = BUILDINGS[settlement.activeConstruction];
                if (building) {
                    settlement.constructionProgress += timeStep;
                    const currentLevel = settlement.buildings[settlement.activeConstruction] || 0;
                    const requiredTime = building.baseTime * (currentLevel + 1);
                    if (settlement.constructionProgress >= requiredTime) {
                        settlement.buildings[settlement.activeConstruction] = currentLevel + 1;
                        settlement.activeConstruction = null;
                        settlement.constructionProgress = 0;
                    }
                }
            }
        }
        
        // Fog of War: Discover settlements
        const visionRad = this.state.playerParty.vision;
        for (const sett of Object.values(this.state.settlements)) {
            if (!sett.isDiscovered && getDistance(this.state.playerParty.position, sett.position) <= visionRad) {
                sett.isDiscovered = true;
                stateChanged = true;
            }
        }

        // Movement
        const party = this.state.playerParty;
        if (party.targetPos) {
            const stepAmount = party.speed * dt;
            party.position = moveToward(party.position, party.targetPos, stepAmount);
            party.experience += dt * 2;
            if (party.experience >= 100) {
                const levelsGained = Math.floor(party.experience / 100);
                party.level += levelsGained;
                party.skillPoints += levelsGained;
                party.experience %= 100;
            }
            stateChanged = true;

            // Check arrival at settlement
            if (getDistance(party.position, party.targetPos) < 0.05) {
                if (party.targetSettlementId) {
                    this.dispatch({ type: 'ARRIVE_SETTLEMENT', settlementId: party.targetSettlementId });
                    return; // dispatch handles state ref exchange
                } else {
                    party.targetPos = null;
                    this.state.timeFlowActive = false;
                }
            }
        } else {
            // Just waiting, time flows
            stateChanged = true;
        }

        // Check for encounters and update AI movement
        for (const [id, npc] of Object.entries(this.state.parties)) {
            const isHostile = npc.kingdomId ? this.state.diplomacy[npc.kingdomId] === 'war' : npc.isHostile;
            if (isHostile) {
                const distToPlayer = getDistance(party.position, npc.position);
                
                // Trigger encounter
                if (distToPlayer < 0.05) {
                    this.state.activePanel = 'encounter';
                    this.state.activeEncounterId = id;
                    this.state.timeFlowActive = false;
                    party.targetPos = null; // stop moving
                    stateChanged = true;
                    break;
                } else if (distToPlayer < npc.vision && this.state.timeFlowActive) {
                    // Chase player
                    const stepAmount = npc.speed * dt;
                    npc.position = moveToward(npc.position, party.position, stepAmount);
                    stateChanged = true;
                }
            } else {
                // If not hostile and has a kingdom, maybe it wanders?
                // Just to add some life to the game map.
                if (this.state.timeFlowActive && Math.random() < 0.01) {
                     // Random jitter for neutral/friendly armies to look alive
                     npc.position = [
                         npc.position[0] + (Math.random() - 0.5) * 0.05,
                         npc.position[1] + (Math.random() - 0.5) * 0.05
                     ];
                     stateChanged = true;
                }
            }
        }

        if (stateChanged) {
            this.state = { ...this.state, playerParty: { ...this.state.playerParty }, parties: { ...this.state.parties }, settlements: { ...this.state.settlements } };
            this.notify();
        }
    }
}

export const engine = new GameEngine();

// Start engine loop
const frameLoop = (time: number) => {
    engine.tick(time);
    requestAnimationFrame(frameLoop);
};
requestAnimationFrame(frameLoop);
