import { Position } from './types.ts';

export function getDistance(a: Position, b: Position): number {
    const dy = a[0] - b[0];
    const dx = a[1] - b[1];
    return Math.sqrt(dx * dx + dy * dy);
}

export function moveToward(current: Position, target: Position, distanceToMove: number): Position {
    const dist = getDistance(current, target);
    if (dist <= distanceToMove) return [...target];
    
    const ratio = distanceToMove / dist;
    const dy = target[0] - current[0];
    const dx = target[1] - current[1];
    
    return [current[0] + dy * ratio, current[1] + dx * ratio];
}
