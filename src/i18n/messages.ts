export const t = (key: string): string => {
    const messages: Record<string, string> = {
        'game.title': 'ပဂံဘုရင့်နိုင်ငံ (Pagan Empire)',
        'hud.time': 'အချိန်',
        'hud.gold': 'ရွှေ',
        'hud.troops': 'တပ်ဖွဲ့',
        'settlement.welcome': 'မှ ကြိုဆိုပါသည်',
        'settlement.recruit': 'စစ်သားစုဆောင်းရန်',
        'settlement.leave': 'ထွက်ခွာမည်',
        'action.recruit.success': 'စစ်သား ၅ ဦး စုဆောင်းပြီးပြီ',
        'action.recruit.fail': 'ရွှေ မလုံလောက်ပါ (လိုအပ်ချက်: ၁၀၀)',
    };
    return messages[key] || key;
};
