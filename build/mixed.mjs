// "Mixed Review": original questions, one for each skill and question type in the student's practice list.
import assert from 'assert/strict';
const frac = (n, d) => `<span class="frac"><span>${n}</span><span>${d}</span></span>`;
const typed = (q, a, h, x, o = {}, vis) => ({ t: 'in', q, vis, p: [{ k: 'num', a, ...o }], h, x });
const eq = (a, b, c, d) => `<span class="eq">${frac(a, b)} = ${frac(c, d)}</span>`;
const row = 'SCSSCSC';   // S square, C circle
const names = { S: 'square', C: 'circle', T: 'triangle' };
const shape = { S: x => `<rect x="${x + 10}" y="8" width="44" height="44" fill="#2a8f86"/>`, C: x => `<circle cx="${x + 32}" cy="30" r="23" fill="#e0912f"/>`, T: x => `<path d="M${x + 32} 7L${x + 57} 52H${x + 7}Z" fill="#6a5acd"/>` };
const draw = row => `<svg class="nl" viewBox="0 0 ${row.length * 64} 60" style="max-width:${row.length * 60}px" role="img" aria-label="${[...row].map(c => names[c]).join(', ')}">${[...row].map((c, i) => shape[c](i * 64)).join('')}</svg>`;
const shapes = draw(row);

const list = [
  typed('Find the missing number so that the two ratios are equivalent: 7:12 and 70:?', 120, 'How do you get from 7 to 70?', '7 × 10 = 70, so 12 × 10 = 120.', { pre: '70 :' }),
  typed('Find the missing number so that the two ratios are equivalent: 9:4 and 63:?', 28, 'How do you get from 9 to 63?', '9 × 7 = 63, so 4 × 7 = 28.', { pre: '63 :' }),
  { t: 'mc', q: 'A carpenter shares 4 equal boards evenly among 36 birdhouses. How much wood does each birdhouse get?', o: [`${frac(1, 8)} of a board`, '9 boards', `${frac(1, 9)} of a board`, '8 boards'], a: [2], h: 'Divide the boards by the birdhouses.', x: `4 ÷ 36 = ${frac(4, 36)} = ${frac(1, 9)}, so each birdhouse gets ${frac(1, 9)} of a board.` },
  typed('A ferry crosses a channel that is 2,340 meters wide in 6 minutes. What is its speed?', 390, 'Speed = distance ÷ time.', '2,340 ÷ 6 = 390 meters per minute.', { post: 'meters per minute' }),
  typed('Convert the weight.', 720, '1 pound = 16 ounces.', '45 × 16 = 720 ounces.', { pre: '45 pounds =', post: 'ounces' }),
  typed('Convert the weight.', 7, '16 ounces = 1 pound.', '112 ÷ 16 = 7 pounds.', { pre: '112 ounces =', post: 'pounds' }),
  typed('Convert the length.', 504, '1 yard = 36 inches.', '14 × 36 = 504 inches.', { pre: '14 yards =', post: 'inches' }),
  typed('Convert the capacity.', 13, '4 quarts = 1 gallon.', '52 ÷ 4 = 13 gallons.', { pre: '52 quarts =', post: 'gallons' }),
  typed('Convert the mass.', 3700, '1 kilogram = 1,000 grams.', '3.7 × 1,000 = 3,700 grams.', { post: 'grams = 3.7 kilograms' }),
  typed('Convert the length.', 93, '1 centimeter = 10 millimeters.', '9.3 × 10 = 93 millimeters.', { post: 'millimeters = 9.3 centimeters' }),
  { t: 'in', q: 'Look at the picture. What is the ratio of squares to circles?', vis: shapes, p: [{ k: 'num', a: 4 }, { k: 'num', a: 3, pre: '<b>:</b>' }], h: 'Count the squares first, then the circles.', x: 'There are 4 squares and 3 circles, so the ratio is 4:3.' },
  typed('A garage has 37 cars on the first level and 26 cars on the second level. What is the ratio of first-level cars to all the cars?', 37, 'Which number of cars is named first?', '37 + 26 = 63 cars in all, so the ratio is 37:63.', { post: ': 63' }),
  typed('A potter glazed 3 bowls in 12 minutes this morning. In the afternoon there are 8 more bowls to glaze. At the same rate, how many minutes will the 8 bowls take?', 32, 'Find the time for 1 bowl.', '12 ÷ 3 = 4 minutes for each bowl, and 4 × 8 = 32 minutes.', { post: 'minutes' }),
  typed('A machine fills 95 cups with juice in 5 minutes. At the same rate, how many cups does it fill in 7 minutes?', 133, 'Find the number of cups for 1 minute.', '95 ÷ 5 = 19 cups each minute, and 19 × 7 = 133 cups.', { post: 'cups' }),
  typed(`Solve the proportion for <i>n</i>: ${eq(4, '<i>n</i>', 36, 81)}`, 9, 'How do you get from 36 to 4?', '36 ÷ 9 = 4, so 81 ÷ 9 = 9.', { pre: '<i>n</i> =' }),
  typed(`Solve the proportion for <i>k</i>: ${eq(1, '<i>k</i>', 7, 56)}`, 8, 'How do you get from 7 to 1?', '7 ÷ 7 = 1, so 56 ÷ 7 = 8.', { pre: '<i>k</i> =' }),
];
/* Each answer again, worked out from the numbers in the question. */
[70 * 12 / 7, 63 * 4 / 9, null, 2340 / 6, 45 * 16, 112 / 16, 14 * 3 * 12, 52 / 4, 3.7 * 1000, 9.3 * 10, [...row].filter(c => c === 'S').length, 63 - 26, 12 / 3 * 8, 95 / 5 * 7, 4 * 81 / 36, 56 / 7]
  .forEach((v, i) => v === null ? assert.equal(36 / 4, 9) : assert(Math.abs(v - list[i].p[0].a) < 1e-9, 'mixed review ' + (i + 1)));
assert.equal([...row].filter(c => c === 'C').length, 3);

/* ---------- second practice list ---------- */
const pick = (q, o, right, h, x) => ({ t: 'mc', q, o, a: [o.indexOf(right)], h, x });
const same = (a, b, c, d) => a * d === b * c ? 'Yes' : 'No';
const dec = 'Divide. Give the exact answer as a decimal.';
const more = grid => [
  typed(dec, 1.25, 'Multiply both numbers by 10 first.', '70 ÷ 56 = 1.25.', { pre: '7 ÷ 5.6 =', dec: 1 }),
  typed(dec, 3.75, 'Multiply both numbers by 10 first.', '30 ÷ 8 = 3.75.', { pre: '3 ÷ 0.8 =', dec: 1 }),
  typed('Divide. Round your answer to the nearest tenth.', 626.5, 'Divide to the hundredths place, then round.', '4,385.6 ÷ 7 = 626.51…, which rounds to 626.5.', { pre: '4,385.6 ÷ 7 ≈', dec: 1 }),
  typed(dec, 31.25, 'Multiply both numbers by 100 first.', '500 ÷ 16 = 31.25.', { pre: '5 ÷ 0.16 =', dec: 1 }),
  typed('Find the missing number so that the two ratios are equivalent: 8:72 and 1:?', 9, 'How do you get from 8 to 1?', '8 ÷ 8 = 1, so 72 ÷ 8 = 9.', { pre: '1 :' }),
  typed('Find the missing number so that the two ratios are equivalent: 5:12 and ?:96', 40, 'How do you get from 12 to 96?', '12 × 8 = 96, so 5 × 8 = 40.', { post: ': 96' }),
  pick('Huda mixes 3 spoons of cocoa with 12 spoons of sugar. How much cocoa does she use for each spoon of sugar?', [`${frac(1, 12)} of a spoon`, '4 spoons', '3 spoons', `${frac(1, 4)} of a spoon`], `${frac(1, 4)} of a spoon`, 'Divide the cocoa by the sugar.', `3 ÷ 12 = ${frac(3, 12)} = ${frac(1, 4)}.`),
  typed('A tram covers 87 miles in 3 hours. What is its average speed?', 29, 'Speed = distance ÷ time.', '87 ÷ 3 = 29 miles per hour.', { post: 'miles per hour' }),
  typed('Convert the capacity.', 108, '1 gallon = 4 quarts.', '27 × 4 = 108 quarts.', { pre: '27 gallons =', post: 'quarts' }),
  typed('Convert the length.', 456, '1 foot = 12 inches.', '38 × 12 = 456 inches.', { pre: '38 feet =', post: 'inches' }),
  pick('Karim laid 135 tiles in 45 minutes. Sara laid 104 tiles in 32 minutes. Who worked faster?', ['Karim', 'Sara'], 'Sara', 'Find the number of tiles in 1 minute.', 'Karim: 135 ÷ 45 = 3 tiles per minute. Sara: 104 ÷ 32 = 3.25 tiles per minute. Sara is faster.'),
  pick('Omar earned $46.50 for 6 hours of work. Dina earned $38 for 5 hours of work. Who earns more per hour?', ['Omar', 'Dina'], 'Omar', 'Divide the money by the hours.', 'Omar: $46.50 ÷ 6 = $7.75. Dina: $38 ÷ 5 = $7.60. Omar earns more per hour.'),
  pick('Tamer swam 8 lengths in 20 minutes. Jana swam 14 lengths in 40 minutes. Who swam faster?', ['Tamer', 'Jana'], 'Tamer', 'Compare the lengths for the same time.', 'In 40 minutes Tamer swims 8 × 2 = 16 lengths and Jana swims 14. Tamer is faster.'),
  pick('Ali made $51.60 in 6 hours at a bakery. Rana made $43.50 in 5 hours at a bookstore. Who makes more money per hour?', ['Ali', 'Rana'], 'Rana', 'Divide the money by the hours.', 'Ali: $51.60 ÷ 6 = $8.60. Rana: $43.50 ÷ 5 = $8.70. Rana makes more per hour.'),
  pick('Mona sold 16 candles for $28.80 in all. Hady sold 24 candles of the same kind for $42.00 in all. Whose candles are the better buy?', ['Mona', 'Hady'], 'Hady', 'The better buy has the lower price for 1 candle.', 'Mona: $28.80 ÷ 16 = $1.80 each. Hady: $42.00 ÷ 24 = $1.75 each. Hady’s candles are the better buy.'),
  pick('A teacher paid $94.50 for 7 museum tickets. What was the price per ticket?', ['$1.35 per ticket', '$13.50 per ticket'], '$13.50 per ticket', 'Estimate first: 7 × 10 = 70.', '$94.50 ÷ 7 = $13.50.'),
  { q: 'Nour earns $9 for every 20 minutes of dog walking. Complete the table in the boxes under the graph. Then graph all four pairs (minutes, money).', vis: '<table class="rtab"><tr><th>Minutes</th><td>20</td><td>40</td><td>60</td><td>80</td></tr><tr><th>Money ($)</th><td>9</td><td>?</td><td>?</td><td>?</td></tr></table>',
    ...grid({ xmax: 100, ymax: 45, xstep: 20, ystep: 9, xlabel: 'Minutes', ylabel: 'Money ($)' }, [20, 40, 60, 80].map(m => [m, m / 20 * 9])), p: [40, 60, 80].map(m => ({ k: 'num', a: m / 20 * 9, lab: `${m} minutes: money ($)` })),
    h: 'How many groups of 20 minutes are there?', x: '9 × 2 = 18, 9 × 3 = 27 and 9 × 4 = 36. The points are (20, 9), (40, 18), (60, 27) and (80, 36).' },
  pick('Yasmin’s fruit salad has 6 grapes and 9 strawberries. Fares’s fruit salad has 8 grapes and 12 strawberries. Do they have the same ratio of grapes to strawberries?', ['Yes', 'No'], same(6, 9, 8, 12), 'Write both ratios in simplest form.', '6:9 = 2:3 and 8:12 = 2:3, so the ratios are the same.'),
  pick('A team played 5 home games and 7 away games in May. In June it played 7 home games and 10 away games. Was the ratio of home games to away games the same in both months?', ['Yes', 'No'], same(5, 7, 7, 10), 'Make one of the terms equal.', '5:7 = 35:49 and 7:10 = 35:50, so the ratios are different.'),
];

/* ---------- third practice list ---------- */
const count = (row, c) => [...row].filter(x => x === c).length;
const text = (x, y, t) => `<text x="${x}" y="${y}" style="text-anchor:end;font-size:22px">${t}</text>`;
const work = (label, body) => `<svg class="nl" viewBox="0 0 170 84" style="max-width:170px" role="img" aria-label="${label}">${body}</svg>`;
const long = (d, n) => work(`${n} divided by ${d}`, text(56, 56, d) + `<path class="ax" d="M64 64Q74 46 64 28H${84 + n.length * 13}"/><text x="78" y="56" style="text-anchor:start;font-size:22px">${n}</text>`);
// lines up numbers with one decimal place, or none
const column = (a, sign, b) => { const x = t => 120 + (t.includes('.') ? 19 : 0); return work(`${a} ${sign === '+' ? 'plus' : 'minus'} ${b}`, text(x(a), 26, a) + text(x(b), 56, b) + text(66, 56, sign) + '<path class="ax" d="M46 68H146"/>'); };
const ratio = (row, q, a, b, h, x) => ({ t: 'in', q, vis: draw(row), p: [{ k: 'num', a }, { k: 'num', a: b, pre: '<b>:</b>' }], h, x });
const D = { dec: 1 };
const third = [
  ratio('CTTCTTCT', 'Look at the picture. What is the ratio of all the shapes to circles?', 8, 3, 'Count every shape first.', 'There are 8 shapes in all and 3 of them are circles, so the ratio is 8:3.'),
  ratio('SCTSCSSTC', 'Look at the picture. What is the ratio of squares to all the shapes?', 4, 9, 'Count the squares first, then every shape.', 'There are 4 squares and 9 shapes in all, so the ratio is 4:9.'),
  typed('Multiply.', 2.04, 'Multiply 34 × 6, then place the decimal point.', '34 × 6 = 204. The factors have 2 decimal places in all, so the product is 2.04.', { pre: '3.4 × 0.6 =', ...D }),
  typed(dec, 2.35, 'Write 9.4 as 9.40 and keep dividing.', '9.40 ÷ 4 = 2.35. Check: 2.35 × 4 = 9.4.', D, long('4', '9.4')),
  typed('Add.', 76.3, 'Start with the tenths and regroup.', '6 tenths + 7 tenths = 13 tenths, so regroup. 47.6 + 28.7 = 76.3.', D, column('47.6', '+', '28.7')),
  typed(dec, 4.76, 'Write 23.8 as 23.80 and keep dividing.', '23.80 ÷ 5 = 4.76. Check: 4.76 × 5 = 23.8.', D, long('5', '23.8')),
  typed('Subtract.', 6.6, 'Write 7 as 7.0 first.', '7.0 − 0.4 = 6.6.', D, column('7', '−', '0.4')),
  typed(dec, 14.5, 'Write 58 as 58.0 and keep dividing.', '58.0 ÷ 4 = 14.5. Check: 14.5 × 4 = 58.', D, long('4', '58')),
  typed(dec, 24.7, 'Put the decimal point in the answer above the one in 74.1.', '74.1 ÷ 3 = 24.7. Check: 24.7 × 3 = 74.1.', D, long('3', '74.1')),
  typed(dec, 8.5, 'Multiply both numbers by 10 first.', '51 ÷ 6 = 8.5.', D, long('0.6', '5.1')),
  typed(dec, 67.25, 'Multiply both numbers by 10. Dividing by a number less than 1 gives a bigger answer.', '538 ÷ 8 = 67.25. The answer is bigger than 53.8 because 0.8 is less than 1.', { pre: '53.8 ÷ 0.8 =', ...D }),
  typed(dec, 15.4, 'Multiply both numbers by 10 first.', '385 ÷ 25 = 15.4.', D, long('2.5', '38.5')),
  typed(dec, 4.5, 'Multiply both numbers by 10 first.', '54 ÷ 12 = 4.5.', { pre: '5.4 ÷ 1.2 =', ...D }),
  typed(dec, 12.3, 'Divide the tens, the ones, then the tenths.', '36.9 ÷ 3 = 12.3.', { pre: '36.9 ÷ 3 =', ...D }),
  typed(dec, 0.7, '5.6 is less than 8, so the answer is less than 1.', '56 tenths ÷ 8 = 7 tenths, so the answer is 0.7, not 7.', { pre: '5.6 ÷ 8 =', ...D }),
  typed(dec, 129.35, 'Write 517.4 as 517.40 and keep dividing.', '517.40 ÷ 4 = 129.35. Check: 129.35 × 4 = 517.4.', D, long('4', '517.4')),
  typed(dec, 76.5, 'Multiply both numbers by 10. Dividing by a number less than 1 gives a bigger answer.', '612 ÷ 8 = 76.5. The answer is bigger than 61.2 because 0.8 is less than 1.', D, long('0.8', '61.2')),
];

/* ---------- the first four questions of the first practice list ---------- */
const tenth = 'Divide. Round your answer to the nearest tenth.', stop = 'Divide to the hundredths place, then round.';
const fourth = [
  typed(tenth, 263.3, stop, '9,214 ÷ 35 = 263.25…, which rounds to 263.3.', { pre: '9,214 ÷ 35 ≈', ...D }),
  typed(tenth, 730.8, stop, '4,385 ÷ 6 = 730.83…, which rounds to 730.8.', { pre: '4,385 ÷ 6 ≈', ...D }),
  typed(dec, 13.75, 'Multiply both numbers by 10 first.', '330 ÷ 24 = 13.75.', { pre: '33 ÷ 2.4 =', ...D }),
  typed(tenth, 0.6, '31.4 is less than 52, so the answer is less than 1.', '31.4 ÷ 52 = 0.60…, which rounds to 0.6.', { pre: '31.4 ÷ 52 ≈', ...D }),
];
const near = (a, b) => assert(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);
export default grid => {
  const second = more(grid), typedAnswers = second.filter(q => q.t === 'in').map(q => q.p[0].a), chosen = second.filter(q => q.t === 'mc').map(q => q.a[0]);
  [7 / 5.6, 3 / 0.8, Math.round(4385.6 / 7 * 10) / 10, 5 / 0.16, 72 / 8, 5 * 96 / 12, 87 / 3, 27 * 4, 38 * 12].forEach((v, i) => near(typedAnswers[i], v));
  // cocoa, then the first person (0) or the second (1), tickets, Yes (0) or No (1)
  assert.deepEqual(chosen, [3, +(104 / 32 > 135 / 45), +(38 / 5 > 46.5 / 6), +(14 / 40 > 8 / 20), +(43.5 / 5 > 51.6 / 6), +(42 / 24 < 28.8 / 16), +(94.5 / 7 === 13.5), 0, 1]);
  [8, count('SCTSCSSTC', 'S')].forEach((v, i) => near(third[i].p[0].a, v));
  [count('CTTCTTCT', 'C'), 'SCTSCSSTC'.length].forEach((v, i) => near(third[i].p[1].a, v));
  // the numbers are read from what the student sees
  for (const q of third.slice(2)) {
    const seen = q.p[0].pre || q.vis.match(/aria-label="([^"]+)"/)[1], [a, b] = seen.match(/[\d.]+/g).map(Number);
    near(q.p[0].a, /÷|divided/.test(seen) ? a / b : /×/.test(seen) ? a * b : /plus/.test(seen) ? a + b : a - b);
  }
  for (const { p: [{ pre, a }] } of fourth) {
    const [n, d] = pre.replace(/,/g, '').match(/[\d.]+/g).map(Number);
    near(a, pre.includes('≈') ? Math.round(n / d * 10) / 10 : n / d);
  }
  return [...list, ...second, ...third, ...fourth].map((q, i) => ({ id: `MR-${i + 1}`, ...q }));
};
