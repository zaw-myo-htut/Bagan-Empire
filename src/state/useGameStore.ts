import { useSyncExternalStore } from 'react';
import { engine } from '../engine/GameEngine.ts';
import { GameState, GameAction } from '../engine/types.ts';

export function useGameState(): GameState {
    return useSyncExternalStore(
        (listener) => engine.subscribe(listener),
        () => engine.getState()
    );
}

export function dispatchGameAction(action: GameAction) {
    engine.dispatch(action);
}
