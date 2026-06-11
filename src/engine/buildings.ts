export interface Building {
    id: string;
    name: string;
    description: string;
    icon: string;
    maxLevel: number;
    baseCost: number; // Cost = baseCost * (currentLevel + 1)
    baseTime: number; // Time in game hours = baseTime * (currentLevel + 1)
}

export const BUILDINGS: Record<string, Building> = {
    'farms': { id: 'farms', name: 'လယ်ယာ (Farms)', description: 'Produces food, boosting party health recovery and town prosperity.', icon: '🌾', maxLevel: 3, baseCost: 200, baseTime: 48 }, // 2 days
    'walls': { id: 'walls', name: 'မြို့ရိုး (Walls)', description: 'Upgrades defensive fortifications to resist sieges.', icon: '🧱', maxLevel: 3, baseCost: 500, baseTime: 72 }, // 3 days
    'militia': { id: 'militia', name: 'ပြည်သူ့စစ် (Militia Barracks)', description: 'Increases the quantity and quality of recruitable troops.', icon: '⛺', maxLevel: 3, baseCost: 350, baseTime: 48 },
};
