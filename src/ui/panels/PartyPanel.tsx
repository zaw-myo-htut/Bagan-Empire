import React from 'react';
import { useGameState, dispatchGameAction } from '../../state/useGameStore.ts';

export default function PartyPanel() {
    const state = useGameState();
    if (state.activePanel !== 'party') return null;

    const party = state.playerParty;
    const healthColor = party.health > 70 ? 'bg-green-500' : party.health > 30 ? 'bg-amber-500' : 'bg-red-500';

    return (
        <div className="absolute inset-0 bg-black/60 z-20 flex items-center justify-center p-8 backdrop-blur-sm">
            <div className="bg-[#f0e3c4] border-4 border-[#8b6533] w-full max-w-2xl h-[75vh] flex flex-col shadow-2xl overflow-hidden rounded-md animate-in fade-in zoom-in duration-200">
                
                {/* Header */}
                <div className="bg-gradient-to-b from-[#4a3419] to-[#2c1e0e] text-[#f4e4bc] p-6 text-center border-b-4 border-[#8b6533] relative">
                    <h1 className="text-4xl font-serif font-bold tracking-wider">တပ်ဖွဲ့ (Party)</h1>
                </div>

                {/* Content */}
                <div className="flex-1 p-8 overflow-y-auto space-y-8 text-[#4a3419] font-serif">
                    <div className="grid grid-cols-3 gap-6 text-center">
                        <div className="bg-[#e6d5b0] border-2 border-[#a88653] rounded-lg p-6 shadow-md flex flex-col items-center justify-center hover:scale-105 transition-transform">
                            <span className="text-4xl mb-2">⚔️</span>
                            <span className="text-sm font-bold uppercase tracking-widest text-[#8b6533]">Troops</span>
                            <span className="text-3xl font-bold">{party.troops}</span>
                        </div>
                        <div className="bg-[#e6d5b0] border-2 border-[#a88653] rounded-lg p-6 shadow-md flex flex-col items-center justify-center hover:scale-105 transition-transform">
                            <span className="text-4xl mb-2">❤️</span>
                            <span className="text-sm font-bold uppercase tracking-widest text-[#a33]">Health</span>
                            <span className="text-3xl font-bold">{Math.floor(party.health)}%</span>
                        </div>
                        <div className="bg-[#e6d5b0] border-2 border-[#a88653] rounded-lg p-6 shadow-md flex flex-col items-center justify-center hover:scale-105 transition-transform">
                            <span className="text-4xl mb-2">🔥</span>
                            <span className="text-sm font-bold uppercase tracking-widest text-[#e67e22]">Morale</span>
                            <span className="text-3xl font-bold">{party.morale}%</span>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {/* Health Recovery Bar */}
                        <div className="bg-[#e6d5b0] border-2 border-[#a88653] p-5 rounded-md shadow-inner">
                            <label className="text-sm font-bold uppercase tracking-widest flex justify-between mb-2">
                                <span className="flex items-center space-x-2"><span className="text-lg">❤️</span> <span>Health Recovery</span></span>
                                <span>{Math.floor(party.health)}%</span>
                            </label>
                            <div className="w-full bg-[#382712] rounded-full h-4 border border-[#8b6533] overflow-hidden">
                                <div className={`h-full ${healthColor} transition-all duration-300 ease-out`} style={{width: `${party.health}%`}}></div>
                            </div>
                        </div>
                        
                        {/* Experience Bar */}
                        <div className="bg-[#e6d5b0] border-2 border-[#a88653] p-5 rounded-md shadow-inner">
                            <label className="text-sm font-bold uppercase tracking-widest flex justify-between mb-2">
                                <span className="flex items-center space-x-2"><span className="text-lg">⭐</span> <span>Level {party.level} Experience</span></span>
                                <span>{Math.floor(party.experience)} / 100</span>
                            </label>
                            <div className="w-full bg-[#382712] rounded-full h-4 border border-[#8b6533] overflow-hidden">
                                <div className="h-full bg-blue-500 transition-all duration-300 ease-out" style={{width: `${party.experience}%`}}></div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <div className="bg-[#e6d5b0] border border-[#a88653] p-6 rounded-md shadow-inner space-y-4">
                            <h3 className="text-xl font-bold border-b border-[#a88653] pb-2 text-[#4a3419]">Skills <span className="text-sm font-normal float-right">Points: {party.skillPoints}</span></h3>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <span className="font-bold flex items-center gap-2"><span className="text-xl">⚔️</span> Tactics (Level {party.skills.tactics})</span>
                                    {party.skillPoints > 0 && (
                                        <button onClick={() => dispatchGameAction({ type: 'ALLOCATE_SKILL', skill: 'tactics' })} className="bg-[#a88653] text-[#f4e4bc] px-2 py-1 rounded text-sm hover:bg-[#c2a272]">+</button>
                                    )}
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="font-bold flex items-center gap-2"><span className="text-xl">👑</span> Leadership (Level {party.skills.leadership})</span>
                                    {party.skillPoints > 0 && (
                                        <button onClick={() => dispatchGameAction({ type: 'ALLOCATE_SKILL', skill: 'leadership' })} className="bg-[#a88653] text-[#f4e4bc] px-2 py-1 rounded text-sm hover:bg-[#c2a272]">+</button>
                                    )}
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="font-bold flex items-center gap-2"><span className="text-xl">💰</span> Trade (Level {party.skills.trade})</span>
                                    {party.skillPoints > 0 && (
                                        <button onClick={() => dispatchGameAction({ type: 'ALLOCATE_SKILL', skill: 'trade' })} className="bg-[#a88653] text-[#f4e4bc] px-2 py-1 rounded text-sm hover:bg-[#c2a272]">+</button>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="bg-[#e6d5b0] border border-[#a88653] p-6 rounded-md shadow-inner space-y-4">
                            <h3 className="text-xl font-bold border-b border-[#a88653] pb-2 text-[#4a3419]">Inventory</h3>
                            <div className="space-y-2 text-lg">
                                <div className="flex justify-between"><span>🌾 Grain (Food)</span> <strong>{party.inventory.grain} units</strong></div>
                                <div className="flex justify-between"><span>⛏️ Iron</span> <strong>{party.inventory.iron} units</strong></div>
                                <div className="flex justify-between"><span>🐎 Horses</span> <strong>{party.inventory.horse} mounts</strong></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer bar */}
                <div className="bg-[#382712] p-4 border-t-4 border-[#8b6533] flex justify-end">
                    <button 
                        onClick={() => dispatchGameAction({ type: 'TOGGLE_PARTY_PANEL' })}
                        className="bg-[#3d5a80] hover:bg-[#293d56] text-[#f4e4bc] border-2 border-[#202f43] py-2 px-8 rounded font-bold uppercase tracking-wider shadow-md transform transition active:scale-95"
                    >
                        အိုကေ (Close)
                    </button>
                </div>

            </div>
        </div>
    );
}
