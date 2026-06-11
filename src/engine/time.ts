export function getCalendar(hours: number) {
    const totalDays = Math.floor(hours / 24);
    const timeOfDay = hours % 24;
    const year = Math.floor(totalDays / 84) + 1;
    const dayOfYear = totalDays % 84;
    const seasonIdx = Math.floor(dayOfYear / 21);
    const dayOfSeason = (dayOfYear % 21) + 1;
    
    // 0: Spring, 1: Summer, 2: Autumn, 3: Winter
    const seasons = ['နွေဦး (Spring)', 'နွေ (Summer)', 'ဆောင်းဦး (Autumn)', 'ဆောင်း (Winter)'];
    
    // Day/Night indicator
    const isNight = timeOfDay < 6 || timeOfDay > 18;

    return {
        year,
        season: seasons[seasonIdx],
        dayOfSeason,
        hour: Math.floor(timeOfDay),
        isNight
    };
}

export function getVisualTimeEffects(hours: number) {
    const timeOfDay = hours % 24;
    let brightness = 100;
    let sepia = 0;
    
    if (timeOfDay >= 18 && timeOfDay <= 20) {
        // Dusk
        brightness = 100 - ((timeOfDay - 18) / 2) * 50; // 100 -> 50
        sepia = ((timeOfDay - 18) / 2) * 40; // 0 -> 40
    } else if (timeOfDay > 20 || timeOfDay < 5) {
        // Night
        brightness = 50;
        sepia = 40;
    } else if (timeOfDay >= 5 && timeOfDay <= 7) {
        // Dawn
        brightness = 50 + ((timeOfDay - 5) / 2) * 50; // 50 -> 100
        sepia = 40 - ((timeOfDay - 5) / 2) * 40; // 40 -> 0
    } else {
        // Day
        brightness = 100;
        sepia = 0;
    }
    
    return { brightness, sepia };
}
