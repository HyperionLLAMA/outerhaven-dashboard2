// Export CSV = Tengku's Prosp format (21 Nov 2026). Real fund names / headlines from the live list.
import assert from 'node:assert/strict';
globalThis.window = { supabase: { createClient: () => ({}) }, location: { search: '', hostname: 'x', hash: '' }, addEventListener() {} };
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.document = { documentElement: { dataset: {} }, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] };
const { toCsv, firmOf, cleanHeadline, CSV_HEAD, nameParts, signalCols } = await import('../../hq/linkedhelper.js');
assert.equal(CSV_HEAD.slice(0, 12).join(','), 'name,email,phoneNumber,headline,jobTitle,location,company,websiteUrl,linkedin_url,Custom Column,firstName,lastName');
assert.deepEqual(nameParts('Dr. Hunter Powell, PhD'), ['Hunter', 'Powell']);
assert.deepEqual(nameParts('Eduardo G.'), ['Eduardo', 'G.']);
for (const [n, f] of [['VamosVentures Fund II, L.P.', 'VamosVentures'], ['BFF II US Feeder LP', 'BFF'], ['82VS QP Seed Fund I, LP', '82VS'], ['IMB PARTNERS SBIC I, L.P.', 'IMB Partners'],
  ['EVENT CAPITAL STRATEGIES FUND I, LP', 'Event Capital'], ['Embedded Ventures 2025-I LLC', 'Embedded Ventures'], ['Tamarind Hill Fund III, L.P.', 'Tamarind Hill']]) assert.equal(firmOf(n), f, n);
assert.equal(cleanHeadline('New York, New York, United States - Professional Profile', 'X'), '');
assert.equal(cleanHeadline('Executive Officer, Director', 'X'), '');
assert.equal(cleanHeadline('Founder & Managing Partner, YK ...', 'YK Bioventures'), 'Founder & Managing Partner at YK Bioventures');
assert.equal(cleanHeadline('Fanatic of Amazing Products and ...', 'X'), '');
const csv = toCsv([{ kind: 'fund', s: { company_name: 'Tamarind Hill Fund III, L.P.' }, p: { name: 'Mark Shary', title: 'Managing Partner at Tamarind Hill Fund', linkedin: 'https://www.linkedin.com/in/markdshary' }, loc: 'WORTHINGTON, OH' }]);
assert.ok(csv.split('\n')[1].startsWith('Mark Shary,,,Managing Partner at Tamarind Hill Fund,Managing Partner,"Worthington, OH",Tamarind Hill,,https://www.linkedin.com/in/markdshary,'));
assert.ok(csv.split('\n')[1].includes(',Mark,Shary,'));
assert.equal(csv.split('\n')[0].split(',').length, csv.split('\n')[1].replace(/"[^"]*"/g, 'x').split(',').length, 'every row has every column');
// Signal columns: Praxos Fund II (live, $12.5M of $50M), Two Bear Fund II (closed at $122.8M), a credit maturity.
const praxos = signalCols({ kind: 'fund', s: { company_name: 'Praxos Fund II LP', list: 'live', stage: 'raising', sold: 12489296, offering: 50000000, first_sale: '2026-05-24', strategy: 'other' } });
assert.equal(praxos.signal, 'raising Praxos Fund II: $12.5M of $50M so far'); assert.equal(praxos.firstSale, 'May 2026'); assert.equal(praxos.strategy, '');
assert.equal(signalCols({ kind: 'fund', s: { company_name: 'TWO BEAR CAPITAL FUND II, LP', list: 'fund1', stage: 'closed', sold: 122755000 } }).signal, 'closed Two Bear Capital Fund II at $122.8M');
const cr = signalCols({ kind: 'credit', s: { debt_current: 5e6, debt_noncurrent: 110e6, revenue: 400e6, sic_desc: 'Services', flags: { maturities: { form: '10-Q', items: [{ date: '2099-03-07', kind: 'revolver' }] } } } });
assert.equal(cr.signal, 'revolver maturing Mar 2099 (10-Q)'); assert.equal(cr.debt, '$115M');
console.log('lh csv ok');
