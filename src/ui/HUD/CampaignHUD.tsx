import React from 'react';
import { useGameState, dispatchGameAction } from '../../state/useGameStore.ts';
import { t } from '../../i18n/messages.ts';
import { getCalendar } from '../../engine/time.ts';

export default function CampaignHUD() {
    const state = useGameState();
    const party = state.playerParty;

    const cal = getCalendar(state.time);
    const timeIcon = cal.isNight ? '🌙' : '☀️';

    return (
        <div className="absolute top-0 left-0 w-full p-4 pointer-events-none z-10 flex flex-col space-y-4">
            <div className="flex justify-between items-start">
                <div className="pointer-events-auto bg-[#e6d5b0] border-2 border-[#8b6533] px-6 py-2 rounded-r-lg shadow-lg flex flex-col items-center">
                    <span className="text-xl font-bold font-serif text-[#4a3419]">{t('game.title')}</span>
                    <span className="text-sm font-semibold text-[#8b6533]">
                        {state.timeFlowActive ? (party.targetPos ? '▶ လျှောက်လှမ်းနေသည် (Moving)' : '▶ အနားယူစောင့်ဆိုင်းနေသည် (Waiting)') : '⏸ ရပ်တန့်နေသည် (Paused)'}
                    </span>
                </div>

                <div className="pointer-events-auto flex items-stretch space-x-1 font-serif shadow-lg rounded-l-lg overflow-hidden border-2 border-[#8b6533] bg-[#8b6533]">
                    <div className="flex bg-[#e6d5b0] px-4 py-2 space-x-6 items-center">
                        <div className="flex items-center space-x-2 text-[#4a3419] min-w-[220px]">
                            <span className="text-2xl">{timeIcon}</span>
                            <div className="flex flex-col leading-tight pb-1">
                                <span className="font-bold text-sm tracking-wide">Year {cal.year}, {cal.season}</span>
                                <span className="font-bold text-lg">Day {cal.dayOfSeason} <span className="text-[#8b6533] ml-1">({cal.hour.toString().padStart(2, '0')}:00)</span></span>
                            </div>
                        </div>
                        <div className="w-px h-8 bg-[#a88653]"></div>
                        <div className="flex items-center space-x-2 text-[#4a3419]">
                            <span className="text-xl">💰</span>
                            <span className="font-bold text-lg">{party.gold}</span>
                        </div>
                        <div className="w-px h-8 bg-[#a88653]"></div>
                        <button 
                            onClick={() => dispatchGameAction({ type: 'TOGGLE_PARTY_PANEL' })}
                            className="flex items-center space-x-2 text-[#4a3419] hover:bg-[#e6d5b0] p-1 rounded transition-colors active:scale-95"
                            title="Open Party Panel"
                        >
                            <span className="text-xl">⚔️</span>
                            <span className="font-bold text-lg">{party.troops}</span>
                        </button>
                        <div className="w-px h-8 bg-[#a88653]"></div>
                        <button 
                            onClick={() => dispatchGameAction({ type: 'TOGGLE_DIPLOMACY_PANEL' })}
                            className="flex items-center space-x-2 text-[#4a3419] hover:bg-[#e6d5b0] p-1 rounded transition-colors active:scale-95"
                            title="Open Diplomacy Panel"
                        >
                            <span className="text-xl">📜</span>
                            <span className="font-bold text-lg">Diplomacy</span>
                        </button>
                    </div>
                    
                    <button 
                        onClick={() => dispatchGameAction({ type: 'TOGGLE_TIME' })}
                        className={`px-6 font-bold text-xl transition-colors hover:brightness-110 active:brightness-90 ${state.timeFlowActive ? 'bg-[#8b2b2b] text-[#f4e4bc]' : 'bg-[#3d5a80] text-[#f4e4bc]'}`}
                        title={state.timeFlowActive ? "Pause Time" : "Wait Here (Advance Time)"}
                    >
                        {state.timeFlowActive ? '⏸ Pause' : '▶ Wait'}
                    </button>
                </div>
            </div>
        </div>
    );
}
