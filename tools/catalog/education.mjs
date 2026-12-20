import { C, PAL, mosaicGrid, splitSteps, cleanSteps } from './geom.mjs';

// 3x5 / 4x5 pixel block patterns for Numbers 0-9 and full Turkish + Global Alphabet (A-Z + Ç,Ğ,İ,Ö,Ş,Ü)
// Every build fits easily in a 36-piece set (<= 16 squares)!
const DIGITS = [
  ['0', 'Sıfır (0)', 'Number 0', ['###', '#.#', '#.#', '#.#', '###']],
  ['1', 'Bir (1)', 'Number 1', ['.#.', '##.', '.#.', '.#.', '###']],
  ['2', 'İki (2)', 'Number 2', ['###', '..#', '###', '#..', '###']],
  ['3', 'Üç (3)', 'Number 3', ['###', '..#', '###', '..#', '###']],
  ['4', 'Dört (4)', 'Number 4', ['#.#', '#.#', '###', '..#', '..#']],
  ['5', 'Beş (5)', 'Number 5', ['###', '#..', '###', '..#', '###']],
  ['6', 'Altı (6)', 'Number 6', ['###', '#..', '###', '#.#', '###']],
  ['7', 'Yedi (7)', 'Number 7', ['###', '..#', '..#', '.#.', '.#.']],
  ['8', 'Sekiz (8)', 'Number 8', ['###', '#.#', '###', '#.#', '###']],
  ['9', 'Dokuz (9)', 'Number 9', ['###', '#.#', '###', '..#', '###']],
];

const LETTERS = [
  ['a', 'A Harfi', 'Letter A', ['.#.', '#.#', '###', '#.#', '#.#']],
  ['b', 'B Harfi', 'Letter B', ['##.', '#.#', '##.', '#.#', '##.']],
  ['c', 'C Harfi', 'Letter C', ['###', '#..', '#..', '#..', '###']],
  ['cc', 'Ç Harfi', 'Letter Ç', ['###', '#..', '#..', '###', '.#.']],
  ['d', 'D Harfi', 'Letter D', ['##.', '#.#', '#.#', '#.#', '##.']],
  ['e', 'E Harfi', 'Letter E', ['###', '#..', '##.', '#..', '###']],
  ['f', 'F Harfi', 'Letter F', ['###', '#..', '##.', '#..', '#..']],
  ['g', 'G Harfi', 'Letter G', ['###', '#..', '#.#', '#.#', '###']],
  ['gg', 'Ğ Harfi', 'Letter Ğ', ['.#.', '###', '#..', '#.#', '###']],
  ['h', 'H Harfi', 'Letter H', ['#.#', '#.#', '###', '#.#', '#.#']],
  ['i_dotless', 'I Harfi', 'Letter I', ['###', '.#.', '.#.', '.#.', '###']],
  ['i', 'İ Harfi', 'Letter İ', ['.#.', '...', '.#.', '.#.', '.#.']],
  ['j', 'J Harfi', 'Letter J', ['###', '..#', '..#', '#.#', '###']],
  ['k', 'K Harfi', 'Letter K', ['#.#', '#.#', '##.', '#.#', '#.#']],
  ['l', 'L Harfi', 'Letter L', ['#..', '#..', '#..', '#..', '###']],
  ['m', 'M Harfi', 'Letter M', ['#...#', '##.##', '#.#.#', '#...#', '#...#']],
  ['n', 'N Harfi', 'Letter N', ['#..#', '##.#', '#.##', '#..#', '#..#']],
  ['o', 'O Harfi', 'Letter O', ['###', '#.#', '#.#', '#.#', '###']],
  ['oo', 'Ö Harfi', 'Letter Ö', ['#.#', '...', '###', '#.#', '###']],
  ['p', 'P Harfi', 'Letter P', ['###', '#.#', '###', '#..', '#..']],
  ['q', 'Q Harfi', 'Letter Q', ['###.', '#.#.', '#.#.', '###.', '..##']],
  ['r', 'R Harfi', 'Letter R', ['##.', '#.#', '##.', '#.#', '#.#']],
  ['s', 'S Harfi', 'Letter S', ['###', '#..', '###', '..#', '###']],
  ['ss', 'Ş Harfi', 'Letter Ş', ['###', '#..', '###', '..#', '.#.']],
  ['t', 'T Harfi', 'Letter T', ['###', '.#.', '.#.', '.#.', '.#.']],
  ['u', 'U Harfi', 'Letter U', ['#.#', '#.#', '#.#', '#.#', '###']],
  ['uu', 'Ü Harfi', 'Letter Ü', ['#.#', '...', '#.#', '#.#', '###']],
  ['v', 'V Harfi', 'Letter V', ['#.#', '#.#', '#.#', '#.#', '.#.']],
  ['w', 'W Harfi', 'Letter W', ['#...#', '#...#', '#.#.#', '##.##', '#...#']],
  ['x', 'X Harfi', 'Letter X', ['#.#', '#.#', '.#.', '#.#', '#.#']],
  ['y', 'Y Harfi', 'Letter Y', ['#.#', '#.#', '.#.', '.#.', '.#.']],
  ['z', 'Z Harfi', 'Letter Z', ['###', '..#', '.#.', '#..', '###']],
];

function makeGlyph(id, nameTr, nameEn, grid, colorIdx, isDigit) {
  const col = PAL[colorIdx % PAL.length];
  const tiles = mosaicGrid(grid, { '#': col });
  const steps = splitSteps(tiles, [
    [isDigit ? 'Üst kısımdaki kareleri yere diz.' : 'Harfin üst kısmını yere diz.',
     isDigit ? 'Lay the upper squares flat on the floor.' : 'Lay the top portion of the letter flat.'],
    [isDigit ? 'Alt kareleri ekleyip rakamı tamamla!' : 'Kalan kareleri ekleyip harfi tamamla!',
     isDigit ? 'Add the remaining squares to finish the number!' : 'Finish the letter with the remaining squares!'],
  ]);
  return {
    id,
    nameTr,
    nameEn,
    category: 'egitim',
    level: 1,
    is2D: true,
    tipTr: isDigit
      ? 'Rakamları yere kurup yanına o sayı kadar üçgen dizerek eğlenceli sayma oyunu oynayın!'
      : 'Çocuğunuzun isminin baş harflerini yan yana kurarak eğlenceli okuma-yazma oyunu oynayın!',
    tipEn: isDigit
      ? 'Build the number and place that many triangles beside it for a hands-on counting game!'
      : 'Spell your child\'s initials side by side for playful hands-on letter learning!',
    steps: cleanSteps(steps),
  };
}

export const EDUCATION_MODELS = [
  ...DIGITS.map(([k, tr, en, grid], i) => makeGlyph(`rakam_${k}`, tr, en, grid, i, true)),
  ...LETTERS.map(([k, tr, en, grid], i) => makeGlyph(`harf_${k}`, tr, en, grid, i + 2, false)),
];
