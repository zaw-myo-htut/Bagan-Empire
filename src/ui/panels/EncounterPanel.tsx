import React from 'react';
import { useGameState, dispatchGameAction } from '../../state/useGameStore.ts';

export default function EncounterPanel() {
    const state = useGameState();
    
    if (state.activePanel === 'encounter' && state.activeEncounterId) {
        const enemy = state.parties[state.activeEncounterId];
        const player = state.playerParty;

        if (!enemy) return null;

        return (
            <div className="absolute inset-0 bg-black/80 z-50 flex items-center justify-center p-8 backdrop-blur-md">
                <div className="bg-[#f0e3c4] border-4 border-[#8b2b2b] w-full max-w-2xl flex flex-col shadow-2xl rounded-md overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-b from-[#4a1212] to-[#2c0a0a] text-[#f4e4bc] p-6 text-center border-b-4 border-[#8b2b2b]">
                        <h1 className="text-4xl font-serif font-bold tracking-wider">တိုက်ပွဲ (Encounter)</h1>
                    </div>

                    <div className="p-8 space-y-8 font-serif text-[#4a3419]">
                        <div className="text-center text-xl font-bold bg-[#e6d5b0] p-4 border border-[#a88653] shadow-inner">
                            You have encountered {enemy.name}!
                        </div>

                        <div className="flex justify-between items-center px-4">
                            {/* Player stats */}
                            <div className="flex flex-col items-center">
                                <span className="text-2xl font-bold">{player.name}</span>
                                <span className="text-xl">⚔️ {player.troops} Troops</span>
                                <span className="text-lg">❤️ {player.health}% Health</span>
                            </div>

                            <span className="text-4xl text-[#8b2b2b] font-bold">VS</span>

                            {/* Enemy stats */}
                            <div className="flex flex-col items-center">
                                <span className="text-2xl font-bold">{enemy.name}</span>
                                <span className="text-xl">⚔️ {enemy.troops} Troops</span>
                                <span className="text-lg">❤️ {enemy.health}% Health</span>
                            </div>
                        </div>

                        <div className="flex justify-center space-x-6 pt-4">
                            <button 
                                onClick={() => dispatchGameAction({ type: 'RESOLVE_BATTLE' })}
                                className="bg-[#8b2b2b] hover:bg-[#6b1e1e] text-[#f4e4bc] border-2 border-[#4a1212] py-3 px-8 rounded font-bold uppercase tracking-wider shadow-md transform transition active:scale-95"
                            >
                                ⚔️ Send Troops (Auto-Resolve)
                            </button>
                            <button 
                                onClick={() => dispatchGameAction({ type: 'RETREAT_BATTLE' })}
                                className="bg-[#3d5a80] hover:bg-[#293d56] text-[#f4e4bc] border-2 border-[#202f43] py-3 px-8 rounded font-bold uppercase tracking-wider shadow-md transform transition active:scale-95"
                            >
                                🏃 Retreat
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (state.activePanel === 'battleResult' && state.battleResult) {
        const res = state.battleResult;
        return (
            <div className="absolute inset-0 bg-black/80 z-50 flex items-center justify-center p-8 backdrop-blur-md">
                <div className="bg-[#f0e3c4] border-4 border-[#8b6533] w-full max-w-xl flex flex-col shadow-2xl rounded-md overflow-hidden text-center font-serif text-[#4a3419]">
                    <div className={`p-6 border-b-4 border-[#8b6533] text-[#f4e4bc] ${res.won ? 'bg-green-800' : 'bg-red-900'}`}>
                        <h1 className="text-4xl font-bold tracking-wider">{res.won ? 'အောင်ပွဲ (Victory!)' : 'ရှုံးနိမ့်ခြင်း (Defeat!)'}</h1>
                    </div>
                    <div className="p-8 space-y-6">
                        <p className="text-xl">Battle against {res.enemyName} has concluded.</p>
                        <div className="flex flex-col items-center space-y-2 text-lg">
                            {res.won ? (
                                <>
                                    <span className="font-bold text-green-700">Enemy forces routed!</span>
                                    <span>☠️ You lost {res.troopsLost} troops.</span>
                                    <span>💰 You gained {res.goldGained} gold.</span>
                                </>
                            ) : (
                                <>
                                    <span className="font-bold text-red-700">Your forces were crushed!</span>
                                    <span>☠️ You lost {res.troopsLost} troops.</span>
                                    <span>You managed to escape with your life.</span>
                                </>
                            )}
                        </div>
                        <button 
                            onClick={() => dispatchGameAction({ type: 'CLOSE_BATTLE_RESULT' })}
                            className="mt-4 bg-[#3d5a80] hover:bg-[#293d56] text-[#f4e4bc] border-2 border-[#202f43] py-2 px-8 rounded font-bold tracking-wider shadow-md transform transition active:scale-95"
                        >
                            Continue
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return null;
}
