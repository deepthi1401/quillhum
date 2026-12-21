// Surprise books, two for each stamp. Every one is free with the author's permission or out of copyright. Links last looked at on CHECKED.
export const CHECKED = '19 December 2026';
const ob = p => `https://www.obooko.com/${p}`, se = p => `https://standardebooks.org/ebooks/${p}`;
const book = (kind, title, by, tease, note, url) => ({ kind, title, by, tease, note, url, from: url.includes('obooko') ? 'Obooko' : 'Standard Ebooks' });
export const GIFTS = {
  'First nibble': [
    book('Dark paranormal romance', 'A Dark Kiss of Rapture', 'Sylvia Day', 'A fallen angel who lives for one-night pleasures meets the one woman who could undo him.', 'For adults. Steamy, with blood and danger.', ob('free-romance-books/romance-novels-dark-kiss-of-rapture-syliva-day')),
    book('Fairy tales', 'The Necklace of Princess Fiorimonde', 'Mary De Morgan', 'A beautiful princess with a wicked secret turns each of her suitors into a bead on her necklace.', 'Old-fashioned fairy-tale peril.', se('mary-de-morgan/the-necklace-of-princess-fiorimonde'))],
  'One hour': [
    book('Fantasy romance', 'Becoming a Goddess', 'Mac Flynn', 'She wakes up a goddess in a world of magic. He is a dragon god, as icy as he is powerful.', 'First in a series.', ob('free-romance-books/becoming-a-goddess-the-dragon-gods-wife-book-1')),
    book('Fairy fantasy', 'Phantastes', 'George MacDonald', 'A young man wakes to find his bedroom turning into a forest, and walks straight into Fairy Land.', 'A dreamy classic in older English.', se('george-macdonald/phantastes'))],
  'Ten hours': [
    book('Vampire romance', 'Immortal Promise', 'L. R. Wards', 'The vampire raised to lead his kind had given up on love. Then he saw her.', 'For adults. Possessive hero.', ob('free-romance-books/immortalpromise-wards')),
    book('Gothic classic', 'Dracula', 'Bram Stoker', 'The original dark and dangerous count, told through letters and diaries.', 'Horror, blood and death.', se('bram-stoker/dracula'))],
  'Three days running': [
    book('Dragon shifter romance', 'Caught By the Dragon', 'Mac Flynn', 'A bad blind date ends with her in chains, on her way to an auction held by dragon lords.', 'For adults. Includes kidnapping and captivity. First in a series.', ob('free-romance-books/caught-by-the-dragon-maiden-to-the-dragon-1-alpha-dragon-shifter-romance')),
    book('Gothic romance', 'The Phantom of the Opera', 'Gaston Leroux', 'A masked genius under the Paris Opera will do anything to make her his.', 'Obsession, kidnapping and death.', se('gaston-leroux/the-phantom-of-the-opera/alexander-teixeira-de-mattos'))],
  'Full week': [
    book('Dark fae romance', 'Blindsight', 'Kait Nolan', 'A captive seer is offered freedom by a fae assassin. One touch shows her the end of the world.', 'For adults. War, violence and captivity.', ob('free-romance-books/download-blindsight-kait-nolan')),
    book('Fairy fantasy', 'The King of Elfland’s Daughter', 'Lord Dunsany', 'A prince crosses the twilight border to steal an elf princess from a land where time stands still.', 'A poetic classic in older English.', se('lord-dunsany/the-king-of-elflands-daughter'))],
  'Full month': [
    book('Dark paranormal romance', 'The Recruit', 'Elizabeth Kelly', 'She trains to hunt the vampires who killed her sister. Her instructor is a werewolf, and off limits.', 'For adults. Steamy, with murder and violence. First in a series.', ob('free-romance-books/the-recruit-book-one')),
    book('Fantasy romance', 'The Wood Beyond the World', 'William Morris', 'He sails after three strangers from a vision, and finds a cruel enchantress and the maid she keeps.', 'A classic in very old-style English.', se('william-morris/the-wood-beyond-the-world'))],
  'First book': [
    book('Fantasy romance', 'Dragon Spell', 'Mac Flynn', 'Her grandmother is kidnapped into a world of witches, demons and dragons. She has to follow.', 'First in a series.', ob('free-romance-books/dragon-spell-fated-touch-flynn')),
    book('Gothic romance', 'Jane Eyre', 'Charlotte Brontë', 'A brooding master, a lonely house, and something locked away upstairs.', 'Childhood cruelty and mental illness.', se('charlotte-bronte/jane-eyre'))],
  'Five books': [
    book('Urban fantasy romance', 'Godhunter', 'Amy Sumida', 'The old gods are real, and not kind. She hunts them, one at a time.', 'For adults. Violence. First in a series.', ob('free-romance-books/free-romance-godhunter-amy-sumida')),
    book('The first dark romance', 'Wuthering Heights', 'Emily Brontë', 'Heathcliff and Cathy: obsession, revenge, and a love that will not stay buried.', 'Abuse, cruelty and death.', se('emily-bronte/wuthering-heights'))],
  'Night reader': [
    book('Dark historical romance', 'Catching Caroline', 'Sylvia Day', 'London’s wickedest rake wants her forever. She has a secret that could cost him his life.', 'For adults. Very steamy.', ob('free-romance-books/catching-caroline-sylvia-day')),
    book('Gothic classic', 'The Picture of Dorian Gray', 'Oscar Wilde', 'He stays young and beautiful while his portrait shows every sin.', 'Murder, suicide and drug use.', se('oscar-wilde/the-picture-of-dorian-gray'))],
};
