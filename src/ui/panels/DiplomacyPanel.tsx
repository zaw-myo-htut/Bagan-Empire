import React from 'react';
import { useGameState, dispatchGameAction } from '../../state/useGameStore.ts';
import { DiplomaticStatus } from '../../engine/types.ts';

export default function DiplomacyPanel() {
    const state = useGameState();

    if (state.activePanel !== 'diplomacy') return null;

    const { kingdoms, diplomacy } = state;
    const playerGold = state.playerParty.gold;
    const leadership = Math.max(1, state.playerParty.skills.leadership);

    // Costs to change status based on player's leadership skill.
    // Making peace or non-aggression pact is cheaper with higher leadership.
    // War is always free (or maybe costs some morale, but for now free).
    const actionCost = Math.max(50, 400 - (leadership - 1) * 50);

    const handleDiplomacy = (kingdomId: string, status: DiplomaticStatus, cost: number) => {
        if (state.playerParty.gold >= cost) {
            // Deduct gold in next step dispatch (wait, GameAction doesn't deduct gold directly for diplomacy, let's update GameEngine to deduct gold for SET_DIPLOMACY_STATUS)
            dispatchGameAction({ type: 'SET_DIPLOMACY_STATUS', kingdomId, status, cost } as any);
        }
    };

    const getStatusText = (status: DiplomaticStatus) => {
        switch(status) {
            case 'war': return <span className="text-red-700 font-bold uppercase tracking-widest pl-2">⚔ War</span>;
            case 'peace': return <span className="text-green-700 font-bold uppercase tracking-widest pl-2">🕊 Peace</span>;
            case 'non-aggression': return <span className="text-blue-700 font-bold uppercase tracking-widest pl-2">🤝 Pact</span>;
            default: return null;
        }
    };

    return (
        <div className="absolute inset-0 bg-black/60 z-30 flex items-center justify-center p-8 backdrop-blur-sm">
            <div className="bg-[#f0e3c4] border-4 border-[#8b6533] w-full max-w-4xl h-[70vh] flex flex-col shadow-2xl overflow-hidden rounded-md font-serif text-[#4a3419]">
                
                {/* Header */}
                <div className="bg-gradient-to-b from-[#4a3419] to-[#2c1e0e] text-[#f4e4bc] p-6 text-center border-b-4 border-[#8b6533] relative">
                     <h1 className="text-4xl font-serif font-bold tracking-wider">Diplomacy & Factions</h1>
                     <button 
                        onClick={() => dispatchGameAction({ type: 'TOGGLE_DIPLOMACY_PANEL' })}
                        className="absolute right-4 top-4 bg-[#8b2b2b] hover:bg-[#6b2020] text-white w-10 h-10 rounded-full font-bold text-xl flex items-center justify-center border-2 border-[#f4e4bc] shadow-lg active:scale-95"
                    >
                        &times;
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 p-8 overflow-y-auto space-y-6">
                    <div className="bg-[#e6d5b0] border border-[#a88653] p-4 rounded text-center text-lg italic shadow-inner">
                        Forge alliances, negotiate treaties, or declare war on neighboring kingdoms. Your Leadership skill ({leadership}) reduces influence costs.
                        <br/>Your Gold: <strong>{playerGold}</strong>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {Object.values(kingdoms).map(kingdom => {
                            const currentStatus = diplomacy[kingdom.id] || 'peace';
                            return (
                                <div key={kingdom.id} className="bg-[#e6d5b0] border-2 border-[#a88653] p-6 rounded-md shadow-inner flex flex-col space-y-4">
                                    <div className="flex justify-between items-center border-b border-[#a88653] pb-2">
                                        <h3 className="text-2xl font-bold" style={{ color: kingdom.color }}>{kingdom.name}</h3>
                                        <span className="text-lg bg-[#f0e3c4] px-3 py-1 rounded border border-[#a88653]">
                                            Status: {getStatusText(currentStatus)}
                                        </span>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 gap-3 mt-4 flex-1">
                                        {currentStatus !== 'war' && (
                                            <button 
                                                onClick={() => handleDiplomacy(kingdom.id, 'war', 0)}
                                                className="bg-red-100 hover:bg-red-200 border-2 border-red-700 text-red-900 py-3 px-4 rounded font-bold shadow-md transform transition active:scale-95 flex justify-between"
                                            >
                                                <span>Declare War</span>
                                                <span>Free</span>
                                            </button>
                                        )}
                                        
                                        {currentStatus === 'war' && (
                                            <button 
                                                disabled={playerGold < actionCost}
                                                onClick={() => handleDiplomacy(kingdom.id, 'peace', actionCost)}
                                                className={`py-3 px-4 rounded font-bold shadow-md transform transition border-2 flex justify-between ${playerGold >= actionCost ? 'bg-green-100 hover:bg-green-200 border-green-700 text-green-900 active:scale-95' : 'bg-gray-300 border-gray-500 text-gray-500 opacity-50 cursor-not-allowed'}`}
                                            >
                                                <span>Offer Peace Treaty</span>
                                                <span>💰 {actionCost}</span>
                                            </button>
                                        )}
                                        
                                        {currentStatus === 'peace' && (
                                            <button 
                                                disabled={playerGold < actionCost}
                                                onClick={() => handleDiplomacy(kingdom.id, 'non-aggression', actionCost)}
                                                className={`py-3 px-4 rounded font-bold shadow-md transform transition border-2 flex justify-between ${playerGold >= actionCost ? 'bg-blue-100 hover:bg-blue-200 border-blue-700 text-blue-900 active:scale-95' : 'bg-gray-300 border-gray-500 text-gray-500 opacity-50 cursor-not-allowed'}`}
                                            >
                                                <span>Form Non-Aggression Pact</span>
                                                <span>💰 {actionCost}</span>
                                            </button>
                                        )}
                                        
                                        {currentStatus === 'non-aggression' && (
                                            <button 
                                                onClick={() => handleDiplomacy(kingdom.id, 'peace', 0)}
                                                className="bg-[#e6d5b0] hover:bg-[#d4c39e] border-2 border-[#a88653] text-[#4a3419] py-3 px-4 rounded font-bold shadow-md transform transition active:scale-95 flex justify-between"
                                            >
                                                <span>Break Pact (Return to Peace)</span>
                                                <span>Free</span>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

            </div>
        </div>
    );
}
