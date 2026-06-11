import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useGameState, dispatchGameAction } from '../state/useGameStore.ts';
import { getVisualTimeEffects } from '../engine/time.ts';
import { engine } from '../engine/GameEngine.ts';
import { getDistance } from '../engine/movement.ts';

const createVectorIcon = (svgContent: string, color: string, isMoving: boolean, pulseColor?: string) => {
    return L.divIcon({
        className: 'bg-transparent border-0',
        html: `
            <div style="filter: drop-shadow(2px 6px 12px rgba(0,0,0,0.6)); transform-origin: center bottom;" class="relative w-[56px] h-[56px] flex items-center justify-center ${isMoving ? 'animate-bounce' : ''} transition-transform duration-300 hover:scale-[1.15]">
                ${pulseColor ? `<div class="absolute inset-0 rounded-full animate-ping opacity-30" style="background-color: ${pulseColor}"></div>` : ''}
                <div class="absolute bottom-[-4px] left-1/2 -translate-x-1/2 w-8 h-2 bg-black/50 rounded-[100%] blur-[3px]"></div>
                <svg class="relative z-10" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="100%" height="100%" fill="${color}" stroke="#e6d5b0" stroke-width="1.2">
                    ${svgContent}
                </svg>
            </div>
        `,
        iconSize: [56, 56],
        iconAnchor: [28, 56],
        popupAnchor: [0, -56],
    });
};

const createTreeIcon = (size: number) => L.divIcon({
    className: 'bg-transparent border-0',
    html: `
        <div class="relative w-[${size}px] h-[${size}px] flex items-center justify-center animate-sway" style="transform-origin: center bottom; filter: drop-shadow(0px 4px 6px rgba(0,0,0,0.4));">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="100%" height="100%" opacity="0.85">
                <path d="M12 2C7 2 4 6 4 10c0 3.3 2 6.2 5 7.4V22h6v-4.6c3-1.2 5-4.1 5-7.4 0-4-3-8-8-8zm0 13c-2.8 0-5-2.2-5-5s2.2-5 5-5 5 2.2 5 5-2.2 5-5 5z" fill="#1b4d24"/>
                <path d="M11 17h2v5h-2z" fill="#3e2723"/>
            </svg>
        </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size/2, size],
});

// Beautiful SVG paths for map immersion
const playerSvg = `<path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/>`;
const enemySvg = `<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>`;
const settlementSvg = `<path d="M12 3L4 9v12h16V9l-8-6zm0 2.5l5 3.75V19h-3v-4H10v4H7v-9.75l5-3.75z"/>`;
const castleSvg = `<path d="M21 9v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9L1 9V5h4v4h2V5h4v4h2V5h4v4h2V5h4v4h-2zM10 14h4v8h-4v-8z"/>`;

// Seed some decorative trees
const TREES = Array.from({ length: 60 }).map((_, i) => {
    return { 
        id: i, 
        position: [18 + (Math.sin(i * 12.3) * 6), 95 + (Math.cos(i * 45.6) * 4)] as [number, number], 
        size: 24 + ((i * 7) % 20) 
    };
});

function MapClickHandler() {
    useMapEvents({
        click(e) {
            dispatchGameAction({ type: 'SET_PARTY_TARGET', position: [e.latlng.lat, e.latlng.lng] });
        }
    });
    return null;
}

function CameraController() {
    const map = useMap();
    const [isFollowing, setIsFollowing] = useState(true);

    useMapEvents({
        dragstart: () => setIsFollowing(false),
    });

    useEffect(() => {
        let frame: number;
        const update = () => {
            if (isFollowing) {
                const pos = engine.getState().playerParty.position;
                map.setView(pos, map.getZoom(), { animate: false });
            }
            frame = requestAnimationFrame(update);
        };
        update();
        return () => cancelAnimationFrame(frame);
    }, [isFollowing, map]);

    if (isFollowing) return null;

    return (
        <div className="absolute bottom-6 right-6 z-[1000]">
            <button 
                onPointerDown={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    setIsFollowing(true);
                }}
                className="bg-[#3d5a80] hover:bg-[#293d56] text-[#f4e4bc] border-4 border-[#202f43] py-3 px-6 rounded-full font-bold shadow-[0_8px_16px_rgba(0,0,0,0.6)] animate-bounce font-serif tracking-wide"
            >
                🎯 နေရာသို့ ပြန်သွားမည် (Center)
            </button>
        </div>
    );
}

const EnvironmentalEffects = () => {
    return (
        <div className="absolute inset-0 pointer-events-none z-[400] overflow-hidden mix-blend-overlay opacity-[0.25]">
            <div className="absolute top-[10%] w-[800px] h-[300px] bg-white blur-[80px] rounded-full animate-drift-slow"></div>
            <div className="absolute top-[40%] w-[1200px] h-[400px] bg-white blur-[100px] rounded-full animate-drift-medium"></div>
            <div className="absolute top-[70%] w-[600px] h-[250px] bg-white blur-[60px] rounded-full animate-drift-fast opacity-80"></div>
        </div>
    );
};

export default function GameMap() {
    const state = useGameState();
    const { brightness, sepia } = getVisualTimeEffects(state.time);

    return (
        <div 
            className="w-full h-full relative overflow-hidden bg-[#2c3e50]"
            style={{ 
                filter: `brightness(${brightness}%) sepia(${sepia}%)`,
                transition: 'filter 0.5s linear'
            }}
        >
            <EnvironmentalEffects />
            
            <MapContainer 
                center={[21.0, 95.0]} 
                zoom={6} 
                className="w-full h-full z-0 font-sans"
                zoomControl={false}
            >
            <CameraController />
            <TileLayer
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Physical_Map/MapServer/tile/{z}/{y}/{x}"
                attribution="Tiles &copy; Esri"
            />
            <MapClickHandler />

            {TREES.map(tree => (
                <Marker 
                    key={`tree_${tree.id}`} 
                    position={tree.position} 
                    icon={createTreeIcon(tree.size)}
                    interactive={false}
                />
            ))}

            {Object.values(state.settlements).filter(s => s.isDiscovered).map(settlement => {
                const isCastle = settlement.type === 'castle';
                const hasQuest = settlement.availableQuest !== null;
                const sIcon = createVectorIcon(isCastle ? castleSvg : settlementSvg, state.kingdoms[settlement.kingdomId].color, false, hasQuest ? '#ffd700' : undefined);
                
                return (
                    <Marker 
                        key={settlement.id} 
                        position={settlement.position} 
                        icon={sIcon}
                        eventHandlers={{
                            click: (e) => {
                                L.DomEvent.stopPropagation(e.originalEvent);
                                dispatchGameAction({ type: 'SET_SETTLEMENT_TARGET', settlementId: settlement.id });
                            }
                        }}
                    >
                        <Popup className="font-serif shadow-xl rounded-md border-2 border-[#8b6533]">
                            <strong className="text-xl text-[#8b6533] block border-b border-[#a88653] pb-1 mb-1">
                                {settlement.name} {hasQuest && <span className="bg-yellow-400 text-yellow-900 text-xs px-1 rounded ml-1 animate-pulse">QUEST</span>}
                            </strong>
                            <span className="text-[#4a3419] font-bold">{state.kingdoms[settlement.kingdomId].name}</span>
                        </Popup>
                    </Marker>
                );
            })}

            {Object.values(state.parties).filter(p => !p.isPlayer && getDistance(state.playerParty.position, p.position) <= state.playerParty.vision).map(party => {
                const isMoving = party.targetPos !== null && state.timeFlowActive;
                return (
                    <Marker 
                        key={party.id} 
                        position={party.position} 
                        icon={createVectorIcon(enemySvg, party.isHostile ? '#8b2b2b' : '#3d5a80', isMoving, party.isHostile ? '#ff4444' : undefined)}
                        interactive={false}
                    >
                        <Popup>
                            <strong className="text-lg text-[#8b2b2b]">{party.name}</strong>
                            <br/><span className="text-sm font-bold text-[#4a3419]">Level: {party.level} | Troops: {party.troops}</span>
                        </Popup>
                    </Marker>
                );
            })}

            <Marker 
                position={state.playerParty.position} 
                icon={createVectorIcon(playerSvg, '#3d5a80', state.playerParty.targetPos !== null && state.timeFlowActive)}
            >
                <Popup>
                    <strong className="text-lg text-[#3d5a80]">Your Party</strong>
                </Popup>
            </Marker>
        </MapContainer>
        </div>
    );
}

