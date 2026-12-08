export function segregatePurses(purses = []) {
    const pointPurses = {
        'Combined Points': [],
        'Uncategorized': []
    };
    const spendPurses = [];

    purses.forEach(purse => {
        if (!purse) return;

        if (purse.ext?.type === 'Qualifying') {
            spendPurses.push(purse);
        } else if (purse.ext?.type === 'Points') {
            const category = purse.ext?.parentPurse ? 'Combined Points' : 'Uncategorized';
            pointPurses[category].push(purse);
        }
    });

    return { pointPurses, spendPurses };
}