import React, { useState } from 'react';
import { useGameState, dispatchGameAction } from '../../state/useGameStore.ts';
import { t } from '../../i18n/messages.ts';
import { BUILDINGS } from '../../engine/buildings.ts';

type SETTLEMENT_TAB = 'upgrades' | 'market' | 'quests';

export default function SettlementPanel() {
    const state = useGameState();
    const [activeTab, setActiveTab] = useState<SETTLEMENT_TAB>('upgrades');
    
    if (state.activePanel !== 'settlement' || !state.activeSettlementId) return null;

    const settlement = state.settlements[state.activeSettlementId];
    const kingdom = state.kingdoms[settlement.kingdomId];
    const playerGold = state.playerParty.gold;
    const inventory = state.playerParty.inventory;
    const tradeSkill = Math.max(1, state.playerParty.skills.trade);

    return (
        <div className="absolute inset-0 bg-black/60 z-20 flex items-center justify-center p-8 backdrop-blur-sm">
            <div className="bg-[#f0e3c4] border-4 border-[#8b6533] w-full max-w-5xl h-[85vh] flex flex-col shadow-2xl overflow-hidden rounded-md">
                
                {/* Header */}
                <div className="bg-gradient-to-b from-[#4a3419] to-[#2c1e0e] text-[#f4e4bc] p-6 text-center border-b-4 border-[#8b6533] relative flex justify-center items-center">
                    <div>
                        <h1 className="text-4xl font-serif font-bold tracking-wider">{settlement.name}</h1>
                        <h2 className="text-lg opacity-80 uppercase tracking-widest mt-2" style={{color: kingdom.color}}>{kingdom.name}</h2>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 p-6 overflow-y-auto space-y-6 text-[#4a3419] font-serif flex gap-6">
                    <div className="w-1/3 flex flex-col space-y-4">
                        <div className="bg-[#e6d5b0] border border-[#a88653] p-4 rounded text-center text-lg italic shadow-inner">
                            {settlement.name} {t('settlement.welcome')}
                        </div>

                        {/* Navigation Tabs */}
                        <div className="bg-[#e6d5b0] border-2 border-[#a88653] p-4 rounded-md space-y-3 flex flex-col">
                            <h3 className="font-bold text-lg border-b border-[#a88653] pb-2 text-center">Town Services</h3>
                            <button 
                                onClick={() => setActiveTab('upgrades')}
                                className={`py-2 px-4 rounded font-bold transition ${activeTab === 'upgrades' ? 'bg-[#3d5a80] text-white border-2 border-[#202f43]' : 'bg-[#e6d5b0] text-[#4a3419] border border-[#a88653] hover:bg-[#d4c39e]'}`}
                            >
                                🏗️ Upgrades
                            </button>
                            <button 
                                onClick={() => setActiveTab('market')}
                                className={`py-2 px-4 rounded font-bold transition ${activeTab === 'market' ? 'bg-[#3d5a80] text-white border-2 border-[#202f43]' : 'bg-[#e6d5b0] text-[#4a3419] border border-[#a88653] hover:bg-[#d4c39e]'}`}
                            >
                                ⚖️ Market (Trade)
                            </button>
                            <button 
                                onClick={() => setActiveTab('quests')}
                                className={`relative py-2 px-4 rounded font-bold transition ${activeTab === 'quests' ? 'bg-[#3d5a80] text-white border-2 border-[#202f43]' : 'bg-[#e6d5b0] text-[#4a3419] border border-[#a88653] hover:bg-[#d4c39e]'}`}
                            >
                                📜 Quests
                                {settlement.availableQuest && (
                                    <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs px-2 py-1 rounded-full animate-bounce">!</span>
                                )}
                            </button>
                        </div>

                        {/* Actions Box */}
                        <div className="bg-[#e6d5b0] border-2 border-[#a88653] p-4 rounded-md space-y-4">
                            <h3 className="font-bold text-lg border-b border-[#a88653] pb-2 text-center">Military</h3>
                            <button 
                                onClick={() => dispatchGameAction({ type: 'RECRUIT_TROOPS'})}
                                disabled={playerGold < 100}
                                className={`w-full py-3 px-4 rounded font-bold shadow-md transform transition active:scale-95 border-2 ${playerGold >= 100 ? 'bg-[#3d5a80] hover:bg-[#293d56] text-[#f4e4bc] border-[#202f43]' : 'bg-gray-400 text-gray-600 border-gray-500 cursor-not-allowed opacity-50'}`}
                            >
                                ⚔️ {t('settlement.recruit')} (100 Gold)
                            </button>
                        </div>
                    </div>

                    <div className="w-2/3 bg-[#e6d5b0] border-2 border-[#a88653] p-6 rounded-md shadow-inner flex flex-col">
                        {activeTab === 'upgrades' && (
                            <>
                        <h3 className="font-bold text-2xl border-b border-[#a88653] pb-4 mb-4">Construction & Upgrades</h3>
                        
                        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                            {Object.values(BUILDINGS).map(building => {
                                const level = settlement.buildings[building.id] || 0;
                                const cost = building.baseCost * (level + 1);
                                const isMaxLevel = level >= building.maxLevel;
                                const isConstructing = settlement.activeConstruction === building.id;
                                const isBlocked = settlement.activeConstruction && !isConstructing;

                                return (
                                    <div key={building.id} className="bg-[#f0e3c4] border border-[#8b6533] p-4 rounded-lg flex items-center shadow-md">
                                        <div className="text-4xl mr-4">{building.icon}</div>
                                        <div className="flex-1">
                                            <div className="flex justify-between items-center mb-1">
                                                <h4 className="font-bold text-xl">{building.name}</h4>
                                                <span className="text-[#8b6533] font-bold">Level {level} / {building.maxLevel}</span>
                                            </div>
                                            <p className="text-sm opacity-80 mb-2">{building.description}</p>
                                            
                                            {isConstructing ? (
                                                <div className="mt-2 space-y-2">
                                                    <div className="w-full bg-[#382712] rounded-full h-3 border border-[#8b6533] overflow-hidden">
                                                        <div className="h-full bg-amber-500 transition-all duration-300 ease-out" 
                                                             style={{width: `${(settlement.constructionProgress / (building.baseTime * (level + 1))) * 100}%`}}></div>
                                                    </div>
                                                    <div className="flex flex-row justify-between text-xs font-bold text-[#8b2b2b]">
                                                        <span>Constructing level {level + 1}...</span>
                                                        <button 
                                                            className="underline hover:text-red-600 cursor-pointer"
                                                            onClick={() => dispatchGameAction({ type: 'CANCEL_CONSTRUCTION', settlementId: settlement.id })}
                                                        >
                                                            Cancel (50% Refund)
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="mt-2 flex justify-between items-center">
                                                    {!isMaxLevel && (
                                                        <span className={`font-bold ${playerGold >= cost ? 'text-green-800' : 'text-red-800'}`}>💰 Cost: {cost} Gold</span>
                                                    )}
                                                    
                                                    {!isMaxLevel ? (
                                                        <button 
                                                            onClick={() => dispatchGameAction({ type: 'START_CONSTRUCTION', settlementId: settlement.id, buildingId: building.id })}
                                                            disabled={isBlocked || playerGold < cost}
                                                            className={`ml-auto border-2 py-1 px-4 rounded font-bold transition-all
                                                                ${(isBlocked || playerGold < cost) 
                                                                    ? 'bg-gray-400 border-gray-500 text-gray-700 opacity-50 cursor-not-allowed' 
                                                                    : 'bg-[#a88653] border-[#8b6533] text-[#2c1e0e] hover:bg-[#c2a272] shadow active:scale-95'}`}
                                                        >
                                                            Build Lvl {level + 1}
                                                        </button>
                                                    ) : (
                                                        <span className="ml-auto text-green-800 font-bold uppercase text-sm border-2 border-green-800 px-2 py-1 rounded">Max Level</span>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                            </>
                        )}
                        
                        {activeTab === 'market' && (
                            <>
                                <h3 className="font-bold text-2xl border-b border-[#a88653] pb-4 mb-4 flex justify-between items-end">
                                    <span>Town Market</span>
                                    <span className="text-sm font-normal">Your Gold: <strong>{playerGold}</strong></span>
                                </h3>
                                <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                                    {(['grain', 'iron', 'horse'] as const).map(item => {
                                        const marketData = settlement.market[item];
                                        // Trade skill affects prices
                                        const basePrice = marketData.price;
                                        const buyPrice = Math.max(1, basePrice - (tradeSkill - 1) * 2);
                                        const sellPrice = Math.max(1, Math.floor(basePrice * 0.8) + (tradeSkill - 1) * 2);
                                        
                                        const iconMap = { grain: '🌾', iron: '⛏️', horse: '🐎' };
                                        const nameMap = { grain: 'Grain (Food)', iron: 'Iron', horse: 'Horses' };

                                        return (
                                            <div key={item} className="bg-[#f0e3c4] border border-[#8b6533] p-4 rounded-lg shadow-md flex items-center">
                                                <div className="text-4xl w-12 text-center mr-4">{iconMap[item]}</div>
                                                <div className="flex-1 grid grid-cols-2 lg:grid-cols-4 gap-4 items-center">
                                                    <div>
                                                        <h4 className="font-bold text-lg">{nameMap[item]}</h4>
                                                        <div className="text-sm">In Town: <strong>{marketData.stock}</strong></div>
                                                    </div>
                                                    
                                                    <div className="text-center">
                                                        <div className="text-sm opacity-80">You Own</div>
                                                        <div className="font-bold text-lg">{inventory[item]}</div>
                                                    </div>
                                                    
                                                    <button 
                                                        disabled={playerGold < buyPrice || marketData.stock < 1}
                                                        onClick={() => dispatchGameAction({ type: 'BUY_ITEM', settlementId: settlement.id, item, amount: 1 })}
                                                        className={`flex flex-col items-center justify-center p-2 border-2 rounded font-bold
                                                            ${(playerGold < buyPrice || marketData.stock < 1) ? 'opacity-50 grayscale cursor-not-allowed bg-gray-300 border-gray-400' : 'bg-green-100 hover:bg-green-200 border-green-600 text-green-900 active:scale-95 transition-transform'}`}
                                                    >
                                                        <span>Buy 1</span>
                                                        <span className="text-sm">💰 {buyPrice}</span>
                                                    </button>
                                                    
                                                    <button 
                                                        disabled={inventory[item] < 1}
                                                        onClick={() => dispatchGameAction({ type: 'SELL_ITEM', settlementId: settlement.id, item, amount: 1 })}
                                                        className={`flex flex-col items-center justify-center p-2 border-2 rounded font-bold
                                                            ${inventory[item] < 1 ? 'opacity-50 grayscale cursor-not-allowed bg-gray-300 border-gray-400' : 'bg-red-100 hover:bg-red-200 border-red-600 text-red-900 active:scale-95 transition-transform'}`}
                                                    >
                                                        <span>Sell 1</span>
                                                        <span className="text-sm">💰 {sellPrice}</span>
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </>
                        )}
                        
                        {activeTab === 'quests' && (
                            <>
                                <h3 className="font-bold text-2xl border-b border-[#a88653] pb-4 mb-4">Elders & Quests</h3>
                                <div className="flex-1 overflow-y-auto space-y-6 pr-2">
                                    
                                    {/* Available Quest from this settlement */}
                                    {settlement.availableQuest ? (
                                        <div className="bg-[#f0e3c4] border border-[#a88653] p-6 rounded-lg shadow-md relative overflow-hidden">
                                            <div className="absolute top-0 right-0 bg-[#8b2b2b] text-white text-xs font-bold px-3 py-1 rounded-bl-lg">NEW QUEST</div>
                                            <h4 className="font-bold text-xl mb-2 text-[#4a3419]">Village Elder Request</h4>
                                            
                                            {settlement.availableQuest.type === 'deliver_grain' && (
                                                <p className="mb-4">"Our people are starving, and the trade routes are unsafe. We need <strong>5 Grain</strong> delivered to <strong>{state.settlements[settlement.availableQuest.targetId]?.name}</strong> before {Math.floor(settlement.availableQuest.deadlineHour)} hours."</p>
                                            )}
                                            {settlement.availableQuest.type === 'eliminate_bandits' && (
                                                <p className="mb-4">"Bandits are terrorizing our outskirts. Please hunt down <strong>{state.parties[settlement.availableQuest.targetId]?.name || 'the bandits'}</strong> and bring us peace."</p>
                                            )}
                                            
                                            <div className="flex justify-between items-center border-t border-[#a88653] pt-4 mt-2">
                                                <span className="text-green-800 font-bold">Reward: 💰 {settlement.availableQuest.reward} Gold</span>
                                                <button 
                                                    onClick={() => dispatchGameAction({ type: 'ACCEPT_QUEST', settlementId: settlement.id })}
                                                    className="bg-[#3d5a80] hover:bg-[#293d56] text-[#f4e4bc] px-6 py-2 rounded font-bold transition shadow-md active:scale-95 text-sm uppercase tracking-wider"
                                                >
                                                    Accept Quest
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-center p-8 text-[#8b6533] italic border-2 border-dashed border-[#a88653] rounded-lg">
                                            There are no notable figures looking for help here at the moment. Return later.
                                        </div>
                                    )}

                                    {/* Active quests related to this settlement */}
                                    {state.activeQuests.length > 0 && (
                                        <div>
                                            <h4 className="font-bold text-lg mb-3 mt-6 border-b border-[#a88653] pb-1">Your Active Tasks here</h4>
                                            <div className="space-y-3">
                                                {state.activeQuests.filter(q => q.type === 'deliver_grain' && q.targetId === settlement.id).map(quest => (
                                                    <div key={quest.id} className="bg-[#e6d5b0] border border-[#8b6533] p-4 rounded-lg flex justify-between items-center bg-opacity-50">
                                                        <div>
                                                            <div className="font-bold">Deliver 5 Grain</div>
                                                            <div className="text-sm opacity-80">Reward: {quest.reward} Gold</div>
                                                        </div>
                                                        {inventory.grain >= 5 ? (
                                                            <button 
                                                                onClick={() => dispatchGameAction({ type: 'COMPLETE_QUEST', questId: quest.id })}
                                                                className="bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded font-bold shadow transition active:scale-95"
                                                            >
                                                                Complete & Claim
                                                            </button>
                                                        ) : (
                                                            <span className="text-red-800 font-bold text-sm bg-red-100 px-3 py-1 rounded">Need 5 Grain ({inventory.grain}/5)</span>
                                                        )}
                                                    </div>
                                                ))}
                                                {state.activeQuests.filter(q => q.type === 'deliver_grain' && q.targetId === settlement.id).length === 0 && (
                                                    <div className="text-sm opacity-70 italic text-center">No active tasks can be completed at this town.</div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {/* Footer bar */}
                <div className="bg-[#382712] p-4 border-t-4 border-[#8b6533] flex justify-end">
                    <button 
                        onClick={() => dispatchGameAction({ type: 'LEAVE_SETTLEMENT' })}
                        className="bg-[#8b2b2b] hover:bg-[#6b1e1e] text-[#f4e4bc] border-2 border-[#4a1212] py-2 px-8 rounded font-bold uppercase tracking-wider shadow-md transform transition active:scale-95"
                    >
                        {t('settlement.leave')}
                    </button>
                </div>

            </div>
        </div>
    );
}
