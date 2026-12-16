/* Pack Mentor — a step-by-step mentor for Cub Scout leaders, built on the
   Cub Pack Program Guide (National Edition 1.0). Renders into <div id="pack-mentor">. */
(function () {
'use strict';

var ADV = window.PACK_MENTOR_ADV || {};
var CFG = Object.assign({
  council: 'Cascade Pacific Council',
  donateUrl: 'https://cpcscouting.org/donate/impact/',
  givePhone: '(503) 225-5754',
  giveBlurb: 'Gifts to the council fund camperships, camp properties, training for volunteers like you, and the program support that keeps packs running across Oregon and Southwest Washington.',
  printUrl: 'https://cpcscouting.org/council/news/hit-the-easy-button-for-pack-den-meetings/'
}, window.PACK_MENTOR_CONFIG || {});

/* ---------- Program data from the guide ---------- */
const RANKS = {
  lion:{name:'Lion',grade:'Kindergarten',ages:'5–6',len:'about 45 minutes',
    who:'Lions are five. They cannot read, cannot sit still for more than about eight minutes, and are delighted by everything. Your den succeeds on energy and repetition, not content.',
    camp:'Your Lions go to Tiger Camp next summer — usually all of Tigers in the Wild plus several Tiger electives. Sign up as a den.'},
  tiger:{name:'Tiger',grade:'1st grade',ages:'6–7',len:'45–60 minutes',
    who:'Tigers are learning to read, learning to lose, and learning that rules apply to them too. Every Tiger comes with an adult partner — hand each partner one meeting to lead.',
    camp:'Your Tigers go to Wolf Camp — usually all of Paws on the Path and up to seven Wolf electives.'},
  wolf:{name:'Wolf',grade:'2nd grade',ages:'7–8',len:'about 60 minutes',
    who:'This is the year parents start dropping off. Recruit an assistant den leader and two parents who will stay, by name, for a specific job, before the first meeting.',
    camp:'Your Wolves go to Bear Camp — usually most of Bear Habitat and up to seven Bear electives.'},
  bear:{name:'Bear',grade:'3rd grade',ages:'8–9',len:'60–75 minutes',
    who:'Bears want real jobs and real tools, and they notice when something is “for little kids.” Appoint a denner each month and let them do it imperfectly.',
    camp:'Your Bears go to Webelos Camp — up to eight Webelos electives, plus the archery and BB pins.'},
  webelos:{name:'Webelos',grade:'4th grade',ages:'9–10',len:'about 75 minutes',
    who:'Webelos are on the bridge. Half program, half preparation for a troop. Put two joint activities with a troop on the calendar now.',
    camp:'Your Webelos go to Arrow of Light Camp — Engineer, Swimming, Into the Woods and Knife Safety are usually on offer.'},
  aol:{name:'Arrow of Light',grade:'5th grade',ages:'10–11',len:'75–90 minutes',
    who:'These Scouts are finishing Cub Scouting. Crossover is the whole year, not one night: every required adventure must be recorded before Blue and Gold in February.',
    camp:'Your Scouts go to summer camp with the Scouts BSA troop they cross into. It is the strongest predictor they are still registered a year later.'}
};
const ROLES = Object.keys(RANKS).map(k => ({id:k, label:RANKS[k].name+' Den Leader', sub:RANKS[k].grade}))
  .concat([{id:'cubmaster',label:'Cubmaster',sub:'Runs the pack meeting'},{id:'chair',label:'Committee Chair',sub:'Runs the business side'}]);

const DEN_CAL = [
 ['2026-08-31','event','Back to the Pack','Recruiting night. Stand with a sign and collect names.'],
 ['2026-09-07','off','Labor Day — no meeting'],
 ['2026-09-14','den','Character and Leadership',0],
 ['2026-09-21','den','Character and Leadership',1],
 ['2026-09-28','pack','Pack meeting: Character and Leadership','Say the word “camp” to parents tonight. Each camp runs several sessions and they book up.'],
 ['2026-10-05','plm','Parent and leader meeting','Bring your den report and supply needs. Summer camp: put two or three candidate weeks in front of parents and pick one together.'],
 ['2026-10-12','den','Outdoors',0],
 ['2026-10-19','den','Outdoors',1],
 ['2026-10-26','pack','Pack meeting: Outdoors','Push the fall campout. First Bobcats are recognized tonight.'],
 ['2026-11-02','plm','Parent and leader meeting','Summer camp: name the cost, and say out loud that campership help exists.'],
 ['2026-11-09','den','Citizenship',0],
 ['2026-11-16','den','Citizenship',1],
 ['2026-11-23','off','Thanksgiving week — no meeting'],
 ['2026-11-30','pack','Pack meeting: Citizenship','Flag ceremony done properly. Service project kicks off.'],
 ['2026-12-07','plm','Parent and leader meeting','Summer camp: give families the date they must answer by, ahead of camp’s own deadline.'],
 ['2026-12-14','den','Family and Reverence',0],
 ['2026-12-21','pack','Pack meeting: Family and Reverence','Short, warm, family-heavy. The night the adults get thanked by name.'],
 ['2026-12-28','off','Winter break — no meeting'],
 ['2027-01-04','off','Winter break — no meeting'],
 ['2027-01-11','den','Family and Reverence',1],
 ['2027-01-18','pack','Pack meeting: Pinewood Derby','The biggest night of the year.'],
 ['2027-01-25','plm','Parent and leader meeting','Summer camp registration is open. Collect the yes and hold the den’s week together.'],
 ['2027-02-01','den','Personal Safety',0],
 ['2027-02-08','den','Personal Safety',1],
 ['2027-02-15','pack','Blue and Gold banquet','Arrow of Light crossover the same night. Your den is recognized; badges of rank come in April.'],
 ['2027-02-22','plm','Parent and leader meeting','Summer camp: last call. Chase the maybes by phone, not email.'],
 ['2027-03-01','den','Personal Fitness',0],
 ['2027-03-08','den','Personal Fitness',1],
 ['2027-03-15','off','Spring break — no meeting'],
 ['2027-03-22','pack','Pack meeting: Personal Fitness','Your last required adventure is done. Tell families which two electives are left.'],
 ['2027-03-29','plm','Parent and leader meeting','Campership help, and get health forms out to families.'],
 ['2027-04-05','elective','Elective — your den’s choice',0],
 ['2027-04-12','elective','Elective — your den’s choice',1],
 ['2027-04-19','pack','Pack meeting: rank advancement','Badges of rank presented tonight. Have everything recorded five days before, so the advancement chair can buy the badges.'],
 ['2027-04-26','plm','Parent and leader meeting'],
 ['2027-05-03','event','End-of-year pack celebration'],
 ['2027-06-07','camp','Summer camp season','CAMP'],
 ['2027-08-16','plm','Parent and leader meeting'],
 ['2027-08-30','event','Back to the Pack','Next year’s recruiting night. Your den moves up a rank.']
];
const AOL_CAL = [
 ['2026-08-31','event','Back to the Pack','Recruiting night.'],
 ['2026-09-07','off','Labor Day — no meeting'],
 ['2026-09-14','den','Character and Leadership',0,'One meeting for Bobcat, and start the Personal Fitness 14-day plan. The troop visit (Bobcat meeting 2) happens on a troop’s own meeting night.'],
 ['2026-09-21','den','Outdoors',0],
 ['2026-09-28','pack','Pack meeting: Character and Leadership','Tell parents now that next summer’s camp is a troop week, and it books early.'],
 ['2026-10-05','plm','Parent and leader meeting','Pick the troop now. Troop camp weeks are chosen and paid for months earlier than Cub camp.'],
 ['2026-10-12','den','Outdoors',1,'The campout itself (meeting 3) is an overnight. Pair it with Personal Fitness meeting 1, camp cooking.'],
 ['2026-10-19','den','Citizenship',0],
 ['2026-10-26','pack','Pack meeting: Outdoors'],
 ['2026-11-02','plm','Parent and leader meeting','Ask the Scoutmaster which week the troop goes to camp, and what it costs.'],
 ['2026-11-09','den','Citizenship',1],
 ['2026-11-16','den','Family and Reverence',0],
 ['2026-11-23','off','Thanksgiving week — no meeting'],
 ['2026-11-30','pack','Pack meeting: Citizenship'],
 ['2026-12-07','plm','Parent and leader meeting','Get families onto the troop’s camp roster before crossover, not after.'],
 ['2026-12-14','den','Family and Reverence',1],
 ['2026-12-21','pack','Pack meeting: Family and Reverence'],
 ['2026-12-28','off','Winter break — no meeting'],
 ['2027-01-04','off','Winter break — no meeting'],
 ['2027-01-11','den','Personal Safety',0],
 ['2027-01-18','pack','Pack meeting: Pinewood Derby'],
 ['2027-01-25','plm','Parent and leader meeting','Every crossing Scout should be on the troop’s summer camp roster.'],
 ['2027-02-01','den','Personal Safety',1,'First Aid has a third meeting. Run it as a long session or an extra night before February 8.'],
 ['2027-02-08','den','Personal Fitness',1,'Finish Personal Fitness and record everything. Last den meeting before crossover.'],
 ['2027-02-15','pack','Blue and Gold: Arrow of Light crossover','Your den’s last night as Cub Scouts. Rehearse the ceremony the week before.'],
 ['2027-02-22','plm','Parent and leader meeting','After crossover, camp belongs to the troop. Confirm every Scout is signed up.'],
 ['2027-03-01','event','Crossed over','No den meeting. Go to a troop meeting with your Scouts instead.'],
 ['2027-03-08','event','Follow-up week','Call any Scout who has not landed in a troop.'],
 ['2027-04-05','off','Reserve','Use only if your den fell behind and crossover slipped.'],
 ['2027-06-07','camp','Scouts BSA summer camp','Go with the troop your den is crossing into.']
];
const PACK_MONTHS = [
 {d:'2026-09-28',theme:'Character and Leadership',plan:'First pack meeting of the year. Keep it to 50 minutes. Gathering: Scout Law Match. Main activity: the Oath Relay — the Scout Oath cut into phrases, one set per den, assembled in order.',
  minute:'Tonight some of you said the Scout Oath for the first time. It starts with three words — “on my honor.” That means when you say you will do something, people can stop worrying about whether it gets done. That is a big thing to be trusted with. You are eight. Start now.'},
 {d:'2026-10-26',theme:'Outdoors',plan:'Sell camping. Gathering: Pack the Pack. Main activity: four camp stations — tent race, square knot, Leave No Trace sort, and STOP if you are lost. Sign-up table by the exit.',
  minute:'Out on the trail, the person at the front sets the pace, but the person at the back decides how fast the group actually goes. A Scout looks back. If somebody is struggling, you slow down. That is what “help other people at all times” looks like when there is nobody watching.'},
 {d:'2026-11-30',theme:'Citizenship',plan:'Invite a guest who serves — five minutes, briefed in advance, three question cards ready. Kick off the service project: dens decorate collection boxes and take them home.',
  minute:'We had a guest tonight who spends their working life taking care of people they have never met. Nobody made them do that. Somewhere along the way they decided that is who they were going to be. You get to decide that too, and you get to start deciding it now.'},
 {d:'2026-12-21',theme:'Family and Reverence',plan:'Forty-five minutes maximum. Tradition Wall. Count the service cans out loud. Recognize every den leader by name — volunteer resignations cluster in January.',
  minute:'We counted the cans tonight and it was a big number. But the number is not the point. Somebody is going to eat a meal this month because a seven-year-old carried a can of green beans into this room. You will never meet them. Do it anyway. That is what a good turn is.'},
 {d:'2027-01-18',theme:'Pinewood Derby',plan:'Track set up 90 minutes early. Weigh-in opens an hour before. Every car races every lane. Scouts vote design awards with stickers — aim for more than half going home with something.',
  minute:'Some of you won tonight and some of you did not, and I want to tell you something about that. In about a week, nobody will remember who was fastest. What people will remember is who helped somebody carry their car up, and who shook a hand after losing. That is the part you control.'},
 {d:'2027-02-15',theme:'Personal Safety • Blue and Gold',plan:'The banquet is the pack meeting. Arrow of Light presentation and crossover is the heart of the night. Program under 45 minutes, not counting dinner.',
  minute:'This is the month Scouting has its birthday, and tonight you watched Scouts you have known for years walk across a bridge and not come back. That is what this is for. Nobody crosses that bridge in a night. They got there on the Tuesday they did not feel like coming, and came. Every one of you is on that same walk.'},
 {d:'2027-03-22',theme:'Personal Fitness',plan:'Pack Olympics — six stations, no overall winner. Tug of war ends with kids against adults. Announce summer camp with a deposit deadline.',
  minute:'Everybody in this room found something tonight they were not very good at. That is not a problem — that is the whole point. A Scout is Brave, and being brave mostly means being willing to be bad at something in front of other people while you learn it.'},
 {d:'2027-04-19',theme:'Pack choice • Rank advancement',plan:'Pick one: Raingutter Regatta, Space Derby, bike rodeo, STEM night, nature night, or talent show. Budget twenty minutes for badges of rank.',
  minute:'Tonight we handed out badges for a whole year of work, and not one of you earned it in a night — you earned it on the Tuesday you did not feel like coming, and came. A Scout is Friendly, and friendly is not a feeling — it is a thing you do. You did both this year.'}
];
const PACK_FORMAT = [['−20 min','Gathering activity — a den runs it on rotation'],['0:00','Opening ceremony — flag, Pledge, Oath and Law'],['0:05','Welcome — name every new family out loud'],['0:08','Den demonstrations — two or three dens, two minutes each'],['0:20','Main activity or theme event'],['0:40','Advancement — Scout and parent, in front of the pack'],['0:52','The next two dates only, on a board behind you'],['0:55','Cubmaster’s Minute, then the Living Circle']];
const CHAIR_MONTHS = {
 8:'Leaders in place and trained. Calendar printed. Recruiting night ready. Dues and budget communicated to families.',
 9:'Applications from recruiting night submitted within two weeks. New leaders registered and SYT-current. Fundraiser kickoff.',
 10:'Fundraiser runs. Pinewood Derby chair recruited. Check that every den has an assistant den leader.',
 11:'Fundraiser closes and settles. Blue and Gold planning starts.',
 12:'Verify Safeguarding Youth Training for every adult on the roster, and note the expirations coming this year. Blue and Gold planning continues.',
 1:'Pinewood Derby. Mid-year budget check.',
 2:'Blue and Gold and the Arrow of Light crossover — confirm the Scoutmaster will be there. Push every den to finish and record its last required adventure.',
 3:'Last required adventure finishes March 8 — chase the records. Summer camp deposits. Begin recruiting next year’s leaders.',
 4:'Order badges of rank the first week. Year-end review: advancement, retention, service hours, camp attendance.',
 5:'Annual program planning conference — three hours that decide whether next year runs itself.',
 6:'Day camp and resident camp. Order next year’s handbooks and awards. Confirm fall meeting space.',
 7:'Day camp and resident camp. Confirm fall meeting space.'
};
const AFFIRM = [
 'You do not have to be an expert. You have to read next week’s plan on Sunday and show up. That is the job, and you are already doing it.',
 'A meeting that ran long is not a failure. Next time, cut the second activity, never the closing.',
 'Every Scout who heard their own name tonight had a good night. You did that.',
 'Fifteen minutes on Sunday saves an hour of improvising on Tuesday. You have got this.',
 'The girls and the boys in your den are learning the same Oath, the same Law, and the same courage. Your job is to make room for every one of them.',
 'Raise the sign and wait. Do not shout. It takes eight seconds in September and three by October.',
 'You are not doing this alone. Ask one specific parent, in person, for one specific job. Most people say yes.',
 'A good meeting nobody recorded did not happen on paper. Ten minutes in the parking lot, and every Scout gets their badge.',
 'The quiet Scout who will not share in the circle can share at home. That is not a failing Scout. That is a Scout who trusts you enough to come back.',
 'Burned out is information, not a verdict. Say it out loud at the leaders’ meeting. The fix is almost always one more adult.',
 'You will forget something. Somebody will spill something. The Scouts will remember that you came.',
 'Doing your best is the motto, for you too. Your best this week counts.'
];

/* ---------- Icons ---------- */
const ICON = {
 home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/></svg>',
 year:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
 plans:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-5a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h5z"/></svg>',
 adv:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 2 4 6v6c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6z"/><path d="m9 12 2 2 4-4"/></svg>',
 give:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s-7-4.5-9.3-9A5 5 0 0 1 12 6a5 5 0 0 1 9.3 6c-2.3 4.5-9.3 9-9.3 9z"/></svg>',
 setup:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>'
};
const LOGO = '<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><path d="M17 3 L30 27 H4 Z" fill="#003F87"/><path d="M17 11 L23 23 H11 Z" fill="#E3A008"/><rect x="15.5" y="27" width="3" height="4" fill="#003F87"/></svg>';
const COMPASS = '<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="13" fill="none" stroke="#5E4300" stroke-width="2"/><path d="M15 5 18 15 15 25 12 15Z" fill="#5E4300"/></svg>';
const PRINTER = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#003F87" stroke-width="2" aria-hidden="true" style="flex:none"><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7"/></svg>';

/* ---------- Helpers ---------- */
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl = u => /^https?:\/\//i.test(String(u||'')) ? esc(u) : '#';
function linkify(t){
  return esc(t).replace(/\b((?:[a-z0-9-]+\.)*(?:scouting\.org|vimeo\.com|scoutlife\.org|cdc\.gov|myplate\.gov|arborday\.org|bicyclecards\.com|militaryholidaycardchallenge\.com|usaultimate\.org|boots4troops\.org)(?:\/[^\s·,;)]*)?)/gi, m => {
    const clean = m.replace(/[.]+$/, ''); const tail = m.slice(clean.length);
    return '<a href="https://' + clean + '" target="_blank" rel="noopener">' + clean + '</a>' + tail;
  });
}
const TODAY = (() => { const d = new Date(); d.setHours(0,0,0,0); return d; })();
const isoLocal = d => d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
const parseD = s => { const p = s.split('-').map(Number); return new Date(p[0], p[1]-1, p[2]); };
const fmt = (s, o) => parseD(s).toLocaleDateString('en-US', o || {month:'short', day:'numeric'});
const wk = s => parseD(s).toLocaleDateString('en-US', {weekday:'short'});
const isDen = r => !!RANKS[r];
const advFor = (rank, theme) => ADV[rank].find(a => a.theme === theme);
const dayIdx = () => Math.floor((TODAY - new Date(TODAY.getFullYear(),0,0)) / 864e5);
function greet(){ const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; }

/* ---------- Meeting schedule ---------- */
const THEME_ORDER = ['Character and Leadership','Outdoors','Citizenship','Family and Reverence','Personal Safety','Personal Fitness'];
const BLACKOUT = [['2026-09-07','2026-09-07'],['2026-11-22','2026-11-28'],['2026-12-24','2027-01-04']];
const SEASON_END = '2027-05-31';
const DEFAULT_START = '2026-09-14';
const WD = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const ORD = [[1,'1st'],[2,'2nd'],[3,'3rd'],[4,'4th'],[5,'Last']];
const FREQ = [['guide','Follow the guide’s calendar (Mondays, about twice a month)'],['weekly','Every week'],['biweekly','Every other week'],
  ['1-3','Twice a month — 1st and 3rd'],['2-4','Twice a month — 2nd and 4th'],
  ['m1','Once a month — 1st'],['m2','Once a month — 2nd'],['m3','Once a month — 3rd'],['m4','Once a month — 4th']];
const PLM_FALLBACK = {
  '2027-04-26':'Year-end review: advancement, retention, service hours and camp attendance. Start recruiting next year’s leaders.',
  '2027-08-16':'Leaders in place and trained, the calendar printed, and recruiting night ready.'
};
const inBlackout = iso => BLACKOUT.some(b => iso >= b[0] && iso <= b[1]);
const addDays = (iso, n) => { const d = parseD(iso); d.setDate(d.getDate() + n); return isoLocal(d); };
function nthWeekday(y, m0, n, wd){
  if (n === 5) { const d = new Date(y, m0 + 1, 0); while (d.getDay() !== wd) d.setDate(d.getDate() - 1); return d; }
  const d = new Date(y, m0, 1); while (d.getDay() !== wd) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + 7 * (n - 1)); return d;
}
const monthStart = d => isoLocal(new Date(d.getFullYear(), d.getMonth(), 1));

/* Height of any fixed/sticky site header (Divi, WP admin bar) covering the top of the window */
function headerOffset(){
  let el = document.elementFromPoint(Math.round(window.innerWidth/2), 2), off = 0;
  while (el && el !== document.body && el !== document.documentElement) {
    const p = getComputedStyle(el).position;
    if (p === 'fixed' || p === 'sticky') { const b = el.getBoundingClientRect().bottom; if (b > 0 && b < window.innerHeight/2) off = b; break; }
    el = el.parentElement;
  }
  return off;
}

/* ---------- Storage (this browser only, until the shared database arrives) ---------- */
const KEY = 'packmentor.v1';
function load(){ try { const v = JSON.parse(localStorage.getItem(KEY)); if (v) return Object.assign(blank(), v); } catch (e) {} return blank(); }
function blank(){ return {role:null, girls:false, denName:'', pack:'', scouts:[], adv:{}, elect:{}, prep:{}, entered:{}}; }

/* ======================================================================= */
function boot(root){
  if (root.getAttribute('data-pm-booted')) return;
  root.setAttribute('data-pm-booted', '1');
  if (!ADV.lion) { root.innerHTML = '<p class="pm-loading">Pack Mentor could not load its meeting plans. Reload the page, or ask the site administrator to check that the plugin is active.</p>'; return; }

  root.innerHTML =
    '<div class="pm-bar"><div class="pm-brand">' + LOGO + '<div><div class="pm-brand-name">Pack Mentor</div><div class="pm-brand-sub" id="pm-brandSub"></div></div></div>' +
    '<nav class="pm-tabs" id="pm-tabs" aria-label="Pack Mentor sections"></nav></div>' +
    '<div class="pm-main" id="pm-main"></div><div class="pm-toast" id="pm-toast" role="status" hidden></div>';
  const q = s => root.querySelector(s), qa = s => root.querySelectorAll(s);
  const main = q('#pm-main');
  let S = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const view = {adv:null, meeting:0, rank:null, runner:null};
  let tick = null, advSel = null;
  const TODAY_ISO = isoLocal(TODAY);

  /* ---------- Schedule: the leader's own meeting rhythm ---------- */
  function sched(){
    const s = S.sched || {};
    S.sched = {
      den: Object.assign({mode:'guide', wd:1, start:DEFAULT_START}, s.den || {}),
      pack: Object.assign({mode:'guide', ord:4, wd:1}, s.pack || {}),
      over: s.over || {}, skip: s.skip || {}, packOver: s.packOver || {}
    };
    return S.sched;
  }
  function packDate(i){
    const s = sched();
    if (s.packOver[i]) return s.packOver[i];
    const g = PACK_MONTHS[i].d;
    if (s.pack.mode === 'guide') return g;
    const p = parseD(g);
    return isoLocal(nthWeekday(p.getFullYear(), p.getMonth(), +s.pack.ord, +s.pack.wd));
  }
  function denSeq(rank){
    const out = [];
    THEME_ORDER.forEach(t => { const a = advFor(rank, t); a.meetings.forEach((m, mi) => out.push({kind:'den', key:a.id + '#' + mi, advId:a.id, mi:mi})); });
    if (rank !== 'aol') out.push({kind:'elective', key:'elective#0', mi:0}, {kind:'elective', key:'elective#1', mi:1});
    return out;
  }
  function denSlots(rank){
    const s = sched(), d = s.den;
    if (d.mode === 'guide') return (rank === 'aol' ? AOL_CAL : DEN_CAL).filter(e => e[1] === 'den' || e[1] === 'elective').map(e => e[0]).filter(x => !s.skip[x]);
    const packs = {}; for (let i = 0; i < PACK_MONTHS.length; i++) packs[packDate(i)] = 1;
    const wd = +d.wd, out = [], end = parseD(SEASON_END);
    const x = parseD(d.start || DEFAULT_START); while (x.getDay() !== wd) x.setDate(x.getDate() + 1);
    const first = new Date(x);
    for (; x <= end; x.setDate(x.getDate() + 7)) {
      const iso = isoLocal(x), n = Math.ceil(x.getDate() / 7), w = Math.round((x - first) / 6048e5);
      const ok = d.mode === 'weekly' || (d.mode === 'biweekly' && w % 2 === 0) || (d.mode === '1-3' && (n === 1 || n === 3)) ||
        (d.mode === '2-4' && (n === 2 || n === 4)) || (d.mode.charAt(0) === 'm' && n === +d.mode.charAt(1));
      if (ok && !inBlackout(iso) && !packs[iso] && !s.skip[iso]) out.push(iso);
    }
    return out;
  }
  function deadline(rank){ return rank === 'aol' ? addDays(packDate(5), -1) : addDays(packDate(7), -5); }
  function scheduleText(){
    const d = sched().den;
    if (d.mode === 'guide') return 'Your den follows the guide’s calendar (Mondays, about twice a month).';
    const day = WD[+d.wd] + 's';
    const how = {weekly:'every week', biweekly:'every other week', '1-3':'on the 1st and 3rd ' + WD[+d.wd] + ' of the month', '2-4':'on the 2nd and 4th ' + WD[+d.wd] + ' of the month'}[d.mode] ||
      ('once a month, on the ' + ORD[+d.mode.charAt(1) - 1][1] + ' ' + WD[+d.wd]);
    return 'Your den meets ' + (d.mode.charAt(0) === 'm' || d.mode.indexOf('-') > 0 ? how : how + ' on ' + day) + ', starting ' + fmt(d.start || DEFAULT_START, {month:'long', day:'numeric'}) + '.';
  }

  /* Every item on the calendar: den meetings, pack meetings, events, and monthly parent-and-leader topics */
  function timeline(rank){
    const s = sched(), items = [];
    if (rank) {
      const slots = denSlots(rank);
      denSeq(rank).forEach((m, i) => {
        const date = s.over[m.key] || slots[i] || null, moved = !!s.over[m.key];
        if (m.kind === 'den') {
          const a = ADV[rank].find(x => x.id === m.advId), mt = a.meetings[m.mi];
          items.push({kind:'den', key:m.key, date:date, moved:moved, advId:a.id, mi:m.mi, title:a.title + ' — meeting ' + (m.mi+1) + ': ' + mt.title, short:a.title + ' — meeting ' + (m.mi+1), sub:mt.title, body:mt.goal});
        } else {
          items.push({kind:'elective', key:m.key, date:date, moved:moved, title:'Elective — your den’s choice (' + (m.mi+1) + ' of 2)', short:'Elective — your den’s choice', sub:'Meeting ' + (m.mi+1) + ' of 2',
            body:'Pick two with your Scouts from scouting.org/program-updates/cub-scout-elective-adventures — choose things you can run in your meeting space.'});
        }
      });
    }
    (rank === 'aol' ? AOL_CAL : DEN_CAL).forEach(e => {
      if (e[1] === 'pack') {
        const i = PACK_MONTHS.findIndex(p => p.d === e[0]);
        items.push({kind:'pack', packIdx:i, date:packDate(i), moved:!!s.packOver[i], title: rank ? e[2] : 'Pack meeting: ' + PACK_MONTHS[i].theme, body: rank ? (e[3] || '') : PACK_MONTHS[i].plan});
      } else if (e[1] === 'event' || e[1] === 'camp') {
        items.push({kind:e[1], date:e[0], title:e[2], body: e[3] === 'CAMP' ? (rank ? RANKS[rank].camp : 'Get as many Scouts to camp as you can. It is the strongest predictor they come back in the fall.') : (e[3] || '')});
      } else if (e[1] === 'plm') {
        items.push({kind:'plm', month:monthStart(parseD(e[0])), title:'Recommended Parent and Leader Meeting Topic', body: e[3] || PLM_FALLBACK[e[0]] || ''});
      }
    });
    return items;
  }
  const sortKey = it => it.kind === 'plm' ? it.month : it.date;
  const byDate = (a, b) => sortKey(a) < sortKey(b) ? -1 : sortKey(a) > sortKey(b) ? 1 : (a.kind === 'plm' ? -1 : b.kind === 'plm' ? 1 : 0);
  const isPast = it => it.kind === 'plm' ? it.month < monthStart(TODAY) : it.date < TODAY_ISO;
  const monthName = (iso, len) => parseD(iso).toLocaleDateString('en-US', {month: len || 'long'});
  function plmCard(items){
    const p = items.filter(i => i.kind === 'plm' && i.month >= monthStart(TODAY)).sort(byDate)[0];
    if (!p) return '';
    return '<section class="pm-card pm-stack" style="gap:8px"><div class="pm-row"><span class="pm-pill pm-plm">Parents & leaders</span><b>' + monthName(p.month) + '</b></div>' +
      '<h3>' + esc(p.title) + '</h3><p>' + esc(p.body) + '</p><p class="pm-muted">Hold it whenever works for your pack this month.</p></section>';
  }

  /* "Change date" controls, shared by This week and Year */
  function changeBtn(it){
    if (it.kind === 'den' || it.kind === 'elective') return '<button type="button" class="pm-btn pm-small" data-edit="d|' + esc(it.key) + '|' + (it.date || '') + '|' + (it.moved ? 1 : 0) + '">Change date</button>';
    if (it.kind === 'pack') return '<button type="button" class="pm-btn pm-small" data-edit="p|' + it.packIdx + '|' + it.date + '|' + (it.moved ? 1 : 0) + '">Change date</button>';
    return '';
  }
  function openEditor(btn){
    qa('.pm-editslot').forEach(x => { x.innerHTML = ''; });
    const parts = btn.dataset.edit.split('|'), kind = parts[0], id = parts[1], date = parts[2], moved = parts[3] === '1';
    const slot = btn.closest('[data-item]').querySelector('.pm-editslot');
    slot.innerHTML = '<div class="pm-editor pm-stack" data-kind="' + kind + '" data-id="' + esc(id) + '" data-date="' + date + '">' +
      '<div class="pm-row" style="align-items:flex-end"><label class="pm-field" for="pm-edDate">New date<input type="date" id="pm-edDate" value="' + date + '"></label>' +
      '<button type="button" class="pm-btn pm-primary pm-small" data-act="save">Save date</button>' +
      (kind === 'd' && date && !moved ? '<button type="button" class="pm-btn pm-small" data-act="skip">We’re not meeting this day</button>' : '') +
      (moved ? '<button type="button" class="pm-btn pm-small" data-act="reset">Back to my regular schedule</button>' : '') +
      '<button type="button" class="pm-btn pm-small" data-act="cancel">Cancel</button></div>' +
      (kind === 'd' && date && !moved ? '<p class="pm-muted">“We’re not meeting this day” moves this meeting and every one after it back one meeting.</p>' : '') +
      '</div>';
    const inp = slot.querySelector('input'); if (inp) inp.focus();
  }
  function editorAction(btn){
    const ed = btn.closest('.pm-editor'), kind = ed.dataset.kind, id = ed.dataset.id, s = sched(), act = btn.dataset.act;
    if (act === 'cancel') { ed.parentNode.innerHTML = ''; return; }
    if (act === 'save') {
      const v = ed.querySelector('input').value;
      if (!v) { toast('Pick a date first.'); return; }
      if (kind === 'd') s.over[id] = v; else s.packOver[id] = v;
      toast('Moved to ' + wk(v) + ' ' + fmt(v, {month:'long', day:'numeric'}) + '. Tell families at your next meeting.');
    }
    if (act === 'skip') { s.skip[ed.dataset.date] = 1; toast('Skipped ' + fmt(ed.dataset.date) + '. Later meetings moved back one.'); }
    if (act === 'reset') { if (kind === 'd') delete s.over[id]; else delete s.packOver[id]; toast('Back on your regular schedule.'); }
    save(); rerender();
  }
  function rerender(){ ({home:renderHome, year:renderYear}[cur()] || renderHome)(); }

  function toast(msg){ const t = q('#pm-toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast._); toast._ = setTimeout(() => { t.hidden = true; }, 3800); }

  /* ---------- Router (hashes are prefixed pm- so the theme ignores them) ---------- */
  const ROUTES = ['home','year','plans','adv','give','setup'];
  function cur(){ const h = location.hash.slice(1); return h.indexOf('pm-') === 0 && ROUTES.indexOf(h.slice(3)) > -1 ? h.slice(3) : 'home'; }
  function go(v){ if (location.hash === '#pm-' + v) { route(); } else { location.hash = 'pm-' + v; } }
  function scrollToApp(){
    const off = headerOffset(), top = root.getBoundingClientRect().top;
    if (top < off) window.scrollTo({top: window.scrollY + top - off - 8, behavior: 'smooth'});
  }
  function tabList(){
    const t = [['home','This week'],['year','Year'],['plans','Plans']];
    if (isDen(S.role)) t.push(['adv','Advancement']);
    t.push(['give','Give'],['setup','Setup']);
    return t;
  }
  function route(initial){
    clearInterval(tick);
    const h = cur();
    if (!S.role && h !== 'setup') { q('#pm-tabs').innerHTML = ''; q('#pm-brandSub').textContent = CFG.council; renderSetup(true); if (!initial) scrollToApp(); return; }
    q('#pm-tabs').innerHTML = tabList().map(t => '<button type="button" class="pm-tab" data-go="' + t[0] + '"' + (h === t[0] ? ' aria-current="page"' : '') + '>' + ICON[t[0]] + t[1] + '</button>').join('');
    const role = ROLES.find(r => r.id === S.role);
    q('#pm-brandSub').textContent = role ? role.label + (S.denName ? ' • ' + S.denName : '') : CFG.council;
    if (h !== 'plans') { view.runner = null; }
    ({home:renderHome, year:renderYear, plans:renderPlans, adv:renderAdvancement, give:renderGive, setup:() => renderSetup(false)}[h])();
    if (!initial) scrollToApp();
  }
  window.addEventListener('hashchange', () => { const h = location.hash; if (h === '' || h.indexOf('#pm-') === 0) route(); });

  /* One click handler for navigation buttons anywhere in the app */
  root.addEventListener('click', e => {
    const ed = e.target.closest('[data-edit],[data-act]');
    if (ed && root.contains(ed)) { e.preventDefault(); if (ed.dataset.edit) openEditor(ed); else editorAction(ed); return; }
    const t = e.target.closest('[data-go],[data-open],[data-run]');
    if (!t || !root.contains(t)) return;
    e.preventDefault();
    if (t.dataset.go) return go(t.dataset.go);
    const id = t.dataset.open || t.dataset.run;
    view.adv = id; view.meeting = +t.dataset.m || 0; view.rank = id.split('-')[0];
    view.runner = t.dataset.run ? {i:0} : null;
    if (cur() === 'plans') { renderPlans(); scrollToApp(); } else go('plans');
  });

  /* ---------- Setup ---------- */
  function renderSetup(first){
    const r = S.role;
    main.innerHTML = '<div class="pm-stack">' +
      (first ? '<div><div class="pm-eyebrow">Welcome</div><h1>You said yes. That was the hard part.</h1></div>' +
        '<div class="pm-mentor">' + COMPASS + '<div>Whatever brought you here — a sign-up sheet, a den with no leader, a kid who would not stop asking — you can do this, and we are here to help. Tell me which job is yours this year and I will walk you through it, one week at a time.<span class="pm-sig">Your mentor</span></div></div>'
      : '<div><div class="pm-eyebrow">Setup</div><h1>Your role and your den</h1></div>') +
      '<section class="pm-card pm-stack"><h2>Which job is yours this year?</h2><div class="pm-rolegrid">' +
        ROLES.map(x => '<button type="button" class="pm-role" data-r="' + x.id + '" aria-pressed="' + (x.id === r) + '"><b>' + esc(x.label) + '</b><span>' + esc(x.sub) + '</span></button>').join('') +
      '</div></section>' +
      '<section class="pm-card pm-stack" id="pm-denBox"' + (isDen(r) ? '' : ' hidden') + '><h2>Your den</h2>' +
        '<div class="pm-grid2"><label class="pm-field" for="pm-denName">Den name or number<input type="text" id="pm-denName" value="' + esc(S.denName) + '" placeholder="Den 3"></label>' +
        '<label class="pm-field" for="pm-packNo">Pack number<input type="text" id="pm-packNo" value="' + esc(S.pack) + '" placeholder="Pack 101"></label></div>' +
        '<label class="pm-field" for="pm-scoutList">Your Scouts — first names only, one per line<textarea id="pm-scoutList" rows="6" placeholder="Maya&#10;Jordan&#10;Ava&#10;Eli">' + esc(S.scouts.map(s => s.name).join('\n')) + '</textarea></label>' +
        '<label class="pm-check" for="pm-girls"><input type="checkbox" id="pm-girls"' + (S.girls ? ' checked' : '') + '><span><b>My den includes girls.</b> A registered female adult 21 or over must be present at every meeting and activity.</span></label>' +
        '<p class="pm-muted">Names stay in this browser on this device. Use first names or initials — never last names, addresses, or medical details.</p>' +
      '</section>' + scheduleCard(r) +
      '<div class="pm-row"><button type="button" class="pm-btn pm-primary" id="pm-saveSetup">' + (first ? 'Start my year' : 'Save') + '</button>' +
        (first ? '<button type="button" class="pm-btn" id="pm-demo">Try it with sample Scouts</button>' : '<button type="button" class="pm-btn" id="pm-reset">Clear everything on this device</button>') + '</div>' +
      '<div id="pm-resetConfirm" hidden class="pm-safety"><b>Erase all Scouts and records on this device?</b> This cannot be undone. <div class="pm-row" style="margin-top:8px"><button type="button" class="pm-btn pm-small" id="pm-resetYes">Yes, erase</button><button type="button" class="pm-btn pm-small" id="pm-resetNo">Keep them</button></div></div>' +
    '</div>';
    let pick = r;
    qa('.pm-role').forEach(b => b.onclick = () => { pick = b.dataset.r; qa('.pm-role').forEach(x => x.setAttribute('aria-pressed', x === b)); q('#pm-denBox').hidden = !isDen(pick); q('#pm-denSched').hidden = !isDen(pick); q('#pm-schedBox').hidden = false; });
    q('#pm-freq').onchange = () => { q('#pm-freqDetail').hidden = q('#pm-freq').value === 'guide'; };
    q('#pm-packMode').onchange = () => { q('#pm-packDetail').hidden = q('#pm-packMode').value === 'guide'; };
    qa('[data-unskip]').forEach(b => b.onclick = () => { delete sched().skip[b.dataset.unskip]; save(); b.remove(); toast('That date is back on your schedule.'); });
    const commit = names => {
      if (!pick) { toast('Pick the job that is yours first.'); return false; }
      S.role = pick; S.girls = q('#pm-girls').checked; S.denName = q('#pm-denName').value.trim(); S.pack = q('#pm-packNo').value.trim();
      const sc = sched();
      sc.den = {mode:q('#pm-freq').value, wd:+q('#pm-wd').value, start:q('#pm-start').value || DEFAULT_START};
      sc.pack = {mode:q('#pm-packMode').value, ord:+q('#pm-packOrd').value, wd:+q('#pm-packWd').value};
      const old = {}; S.scouts.forEach(s => { old[s.name] = s.id; });
      S.scouts = names.map((n, i) => ({id: old[n] || ('s' + Date.now().toString(36) + i), name: n}));
      save(); return true;
    };
    q('#pm-saveSetup').onclick = () => {
      if (commit(q('#pm-scoutList').value.split('\n').map(s => s.trim()).filter(Boolean))) { toast(first ? 'Welcome aboard. Here is your week.' : 'Saved.'); go('home'); }
    };
    if (q('#pm-demo')) q('#pm-demo').onclick = () => {
      if (!pick) { pick = 'wolf'; }
      q('#pm-denName').value = 'Den 4 (sample)';
      if (commit(['Maya','Jordan','Ava','Eli','Sofia','Marcus'])) { seedDemo(); go('home'); }
    };
    if (q('#pm-reset')) {
      q('#pm-reset').onclick = () => { q('#pm-resetConfirm').hidden = false; };
      q('#pm-resetNo').onclick = () => { q('#pm-resetConfirm').hidden = true; };
      q('#pm-resetYes').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} S = blank(); go('home'); };
    }
  }
  function scheduleCard(r){
    const sc = sched(), d = sc.den, p = sc.pack;
    const opts = (list, val) => list.map(o => '<option value="' + o[0] + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('');
    const wdOpts = val => opts(WD.map((w, i) => [i, w]), val);
    const skipped = Object.keys(sc.skip).sort();
    return '<section class="pm-card pm-stack" id="pm-schedBox"' + (r ? '' : ' hidden') + '><h2>When do you meet?</h2>' +
      '<div class="pm-stack" id="pm-denSched"' + (isDen(r) ? '' : ' hidden') + '>' +
        '<label class="pm-field" for="pm-freq">How often does your den meet?<select id="pm-freq">' + opts(FREQ, d.mode) + '</select></label>' +
        '<div class="pm-grid2" id="pm-freqDetail"' + (d.mode === 'guide' ? ' hidden' : '') + '>' +
          '<label class="pm-field" for="pm-wd">Day of the week<select id="pm-wd">' + wdOpts(d.wd) + '</select></label>' +
          '<label class="pm-field" for="pm-start">First den meeting on or after<input type="date" id="pm-start" value="' + esc(d.start || DEFAULT_START) + '"></label></div>' +
        '<p class="pm-muted">We leave out Labor Day, Thanksgiving week, winter break (Dec 24 – Jan 4) and pack meeting nights. To skip another date, such as spring break, or to move one meeting, use “Change date” on the Year tab.</p>' +
        (skipped.length ? '<div class="pm-stack pm-tight"><b>Dates you skipped</b><div class="pm-row">' + skipped.map(x => '<button type="button" class="pm-pill" data-unskip="' + x + '" aria-label="Put ' + fmt(x) + ' back on the schedule">' + wk(x) + ' ' + fmt(x) + ' ✕</button>').join('') + '</div><p class="pm-muted">Tap a date to put it back.</p></div>' : '') +
      '</div>' +
      '<label class="pm-field" for="pm-packMode">When does your pack meet?<select id="pm-packMode">' + opts([['guide','Use the guide’s dates (Mondays)'],['custom','The same week and day every month']], p.mode) + '</select></label>' +
      '<div class="pm-grid2" id="pm-packDetail"' + (p.mode === 'guide' ? ' hidden' : '') + '>' +
        '<label class="pm-field" for="pm-packOrd">Week of the month<select id="pm-packOrd">' + opts(ORD, p.ord) + '</select></label>' +
        '<label class="pm-field" for="pm-packWd">Day of the week<select id="pm-packWd">' + wdOpts(p.wd) + '</select></label></div>' +
    '</section>';
  }
  function seedDemo(){
    if (!isDen(S.role)) return;
    const bob = ADV[S.role][0], out = advFor(S.role, 'Outdoors');
    S.scouts.forEach((s, i) => {
      S.adv[s.id] = {};
      S.adv[s.id][bob.id] = {reqs: Object.fromEntries(bob.reqs.map(r => [r[0], '2026-09-21'])), approved: '2026-09-21'};
      S.adv[s.id][out.id] = {reqs: Object.fromEntries(out.reqs.filter((r, j) => i < 4 || j < 2).map(r => [r[0], '2026-10-19']))};
      if (i < 4) S.adv[s.id][out.id].approved = '2026-10-19';
    });
    save();
  }

  /* ---------- This week ---------- */
  function printCTA(){
    return '<section class="pm-card pm-printcta">' + PRINTER + '<div class="pm-stack pm-tight" style="min-width:0"><h3>Want a binder copy?</h3><p>Download the printer-friendly Pack Program Guide — every role guide and meeting plan, ready to print double-sided.</p><div style="margin-top:6px"><a class="pm-btn pm-small pm-primary" href="' + safeUrl(CFG.printUrl) + '" target="_blank" rel="noopener">Get the printable guide</a></div></div></section>';
  }
  function renderHome(){
    const role = S.role, name = ROLES.find(r => r.id === role).label;
    let h = '<div class="pm-stack"><div><div class="pm-eyebrow">' + TODAY.toLocaleDateString('en-US', {weekday:'long', month:'long', day:'numeric'}) + '</div><h1>' + greet() + ', ' + esc(name) + '.</h1></div>' +
      '<div class="pm-mentor">' + COMPASS + '<div>' + esc(AFFIRM[dayIdx() % AFFIRM.length]) + '<span class="pm-sig">From your mentor</span></div></div>';
    h += isDen(role) ? denHome(role) : role === 'cubmaster' ? cubHome() : chairHome();
    h += printCTA();
    h += '<div class="pm-safety"><b>Every time, no exceptions.</b> Two registered adults with current Safeguarding Youth Training at every meeting, and a registered female adult 21 or over any time girls are present. SYT expires every 12 months.</div>';
    main.innerHTML = h + '</div>';
    bindPrep();
  }
  function denHome(rank){
    const items = timeline(rank);
    const upcoming = items.filter(i => i.kind !== 'plm' && i.date && i.date >= TODAY_ISO).sort(byDate).slice(0, 2);
    const nextDen = items.filter(i => i.kind === 'den' && i.date && i.date >= TODAY_ISO).sort(byDate)[0];
    let h = '<section class="pm-stack"><div class="pm-row pm-between"><h2>The next two things on your calendar</h2><button type="button" class="pm-btn pm-small" data-go="setup">Change meeting schedule</button></div>' +
      '<p class="pm-muted">The guide’s rule that keeps packs alive: every family leaves every meeting knowing the next two dates. Here they are.</p>' +
      '<div class="pm-stack">' + (upcoming.length ? upcoming.map(eventCard).join('') : '<div class="pm-card"><p>Nothing else is on your calendar this program year.</p></div>') + '</div></section>';
    if (nextDen) {
      const a = ADV[rank].find(x => x.id === nextDen.advId), m = a.meetings[nextDen.mi], pk = a.id + '#' + nextDen.mi;
      const before = sectionItems(m.body, 'Before the meeting'), sup = sectionItems(m.body, 'Supplies');
      const nDone = Object.keys(S.prep[pk] || {}).length, total = before.length + sup.length;
      h += '<section class="pm-card pm-feature pm-stack"><div><div class="pm-eyebrow">Get ready for ' + wk(nextDen.date) + ' ' + fmt(nextDen.date) + '</div><h2>' + esc(a.title) + ' — ' + esc(m.title) + '</h2></div>' +
        '<p><b>Goal:</b> ' + esc(m.goal) + '</p>' +
        '<div class="pm-row"><span class="pm-pill pm-den">' + esc(m.covers) + '</span><span class="pm-pill" id="pm-prepCount">' + nDone + ' of ' + total + ' ready</span></div>' +
        '<div class="pm-progress" aria-hidden="true"><i id="pm-prepBar" style="width:' + (total ? Math.round(nDone/total*100) : 0) + '%"></i></div>' +
        '<div><h3 style="margin-bottom:4px">Before the meeting</h3>' + before.map((t, i) => prepRow(pk, 'b' + i, t)).join('') + '</div>' +
        '<div><h3 style="margin-bottom:4px">Supplies</h3>' + sup.map((t, i) => prepRow(pk, 's' + i, t)).join('') + '</div>' +
        '<div class="pm-row"><button type="button" class="pm-btn pm-primary" data-open="' + a.id + '" data-m="' + nextDen.mi + '">Open the full plan</button><button type="button" class="pm-btn" data-run="' + a.id + '" data-m="' + nextDen.mi + '">Run this meeting</button></div>' +
      '</section>';
    }
    h += plmCard(items);
    const p = pendingCount();
    h += '<section class="pm-grid2">' +
      '<div class="pm-card pm-stack"><div class="pm-eyebrow">Advancement</div><h3>' + p.ready + ' adventure' + (p.ready === 1 ? '' : 's') + ' ready for you to approve</h3><p class="pm-muted">' + p.toEnter + ' approved item' + (p.toEnter === 1 ? '' : 's') + ' still to enter in Scoutbook.</p><div><button type="button" class="pm-btn pm-small" data-go="adv">Open advancement</button></div></div>' +
      '<div class="pm-card pm-stack"><div class="pm-eyebrow">Who you are leading</div><h3>' + esc(RANKS[rank].grade) + ', ages ' + RANKS[rank].ages + '</h3><p>' + esc(RANKS[rank].who) + '</p></div>' +
    '</section>';
    return h;
  }
  const KIND_PILL = {den:['Den meeting','pm-den'], elective:['Den meeting','pm-den'], pack:['Pack meeting','pm-pack'], event:['Pack event',''], camp:['Summer camp',''], plm:['Parents & leaders','pm-plm']};
  function eventCard(it){
    const kp = KIND_PILL[it.kind];
    return '<div class="pm-card pm-stack" style="gap:8px" data-item><div class="pm-row"><span class="pm-pill ' + kp[1] + '">' + kp[0] + '</span><b>' + wk(it.date) + ' ' + fmt(it.date) + '</b>' + (it.moved ? '<span class="pm-pill">Date changed</span>' : '') + '</div>' +
      '<h3>' + esc(it.title) + '</h3>' + (it.body ? '<p>' + linkify(it.body) + '</p>' : '') +
      '<div class="pm-row">' + (it.kind === 'den' ? '<button type="button" class="pm-btn pm-small" data-open="' + it.advId + '" data-m="' + it.mi + '">Open plan</button>' : '') + changeBtn(it) + '</div><div class="pm-editslot"></div></div>';
  }
  function sectionItems(body, head){ const out = []; let on = false; body.forEach(p => { if (p.h) { on = p.h === head; return; } if (on) out.push(p.t); }); return out; }
  function prepRow(pk, k, t){ const done = (S.prep[pk] || {})[k]; return '<label class="pm-check' + (done ? ' pm-done' : '') + '"><input type="checkbox" data-pk="' + esc(pk) + '" data-k="' + k + '"' + (done ? ' checked' : '') + '><span>' + linkify(t) + '</span></label>'; }
  function bindPrep(){
    qa('input[data-pk]').forEach(c => c.onchange = () => {
      const pk = c.dataset.pk; S.prep[pk] = S.prep[pk] || {};
      if (c.checked) S.prep[pk][c.dataset.k] = 1; else delete S.prep[pk][c.dataset.k];
      save(); c.closest('.pm-check').classList.toggle('pm-done', c.checked);
      const all = Array.from(qa('input[data-pk]')), n = all.filter(x => x.checked).length;
      q('#pm-prepCount').textContent = n + ' of ' + all.length + ' ready'; q('#pm-prepBar').style.width = Math.round(n/all.length*100) + '%';
      if (n === all.length) toast('Everything is ready. Go have fun — they will remember that you came.');
    });
  }
  function cubHome(){
    let i = PACK_MONTHS.findIndex((p, k) => packDate(k) >= TODAY_ISO); if (i < 0) i = PACK_MONTHS.length - 1;
    const pm = PACK_MONTHS[i], d = packDate(i), moved = !!sched().packOver[i];
    return '<section class="pm-card pm-feature pm-stack" data-item><div><div class="pm-eyebrow">Your next pack meeting • ' + wk(d) + ' ' + fmt(d, {month:'long', day:'numeric'}) + (moved ? ' • date changed' : '') + '</div><h2>' + esc(pm.theme) + '</h2></div>' +
      '<p>' + esc(pm.plan) + '</p>' +
      '<div class="pm-row">' + changeBtn({kind:'pack', packIdx:i, date:d, moved:moved}) + '<button type="button" class="pm-btn pm-small" data-go="setup">Change meeting schedule</button></div><div class="pm-editslot"></div>' +
      '<div><h3 style="margin-bottom:8px">Sixty minutes, hard stop</h3><dl class="pm-ros">' + PACK_FORMAT.map(r => '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>').join('') + '</dl></div>' +
      '<div class="pm-plan"><h3>This month’s Cubmaster’s Minute</h3><p class="pm-say">' + esc(pm.minute) + '</p><p class="pm-muted">The best ones name something you actually saw that night. Swap in a Scout’s name if you can.</p></div></section>' +
      plmCard(timeline(null)) +
      '<section class="pm-grid2"><div class="pm-card pm-stack"><div class="pm-eyebrow">The quiet sign</div><p>Raise the Scout sign and wait. Never shout, never count down. Eight seconds in September, three by October.</p></div>' +
      '<div class="pm-card pm-stack"><div class="pm-eyebrow">Once a month, ask each den leader</div><p>What went well? What do you need? Which family is drifting? Are you covered for next month?</p></div></section>';
  }
  function chairHome(){
    const m = TODAY.getMonth() + 1;
    return '<section class="pm-card pm-feature pm-stack"><div class="pm-eyebrow">This month on the business calendar</div><h2>' + TODAY.toLocaleDateString('en-US', {month:'long'}) + '</h2><p>' + esc(CHAIR_MONTHS[m]) + '</p></section>' +
      '<section class="pm-card pm-stack"><div class="pm-eyebrow">Next month</div><p>' + esc(CHAIR_MONTHS[m % 12 + 1]) + '</p></section>' +
      plmCard(timeline(null)) +
      '<div class="pm-mentor">' + COMPASS + '<div>An event with no chair is an event you are chairing, whether you meant to or not. Your job is to recruit that person, hand them the playbook, check in twice, and thank them in public.<span class="pm-sig">From the guide</span></div></div>' +
      '<section class="pm-card pm-stack"><div class="pm-eyebrow">Ten minutes on the first of every month</div><p>Pull the training report and email anyone whose Safeguarding Youth Training expires in the next 45 days. It is the difference between a clean renewal and a scramble.</p></section>';
  }

  /* ---------- Year ---------- */
  function tlRow(it, rank, isNext){
    const kp = KIND_PILL[it.kind], dl = rank ? deadline(rank) : null;
    const late = rank && (it.kind === 'den' || it.kind === 'elective') && it.date && it.date > dl;
    const dateCol = it.kind === 'plm' ? monthName(it.month, 'short') + '<small>Any date</small>'
      : it.date ? fmt(it.date) + '<small>' + wk(it.date) + '</small>' : '—<small>No date</small>';
    return '<li class="' + (it.date || it.kind === 'plm' ? (isPast(it) ? 'pm-past' : isNext ? 'pm-now' : '') : '') + '" data-item><div class="pm-d">' + dateCol + '</div><div class="pm-stack pm-tight" style="min-width:0">' +
      '<div class="pm-row"><span class="pm-pill ' + kp[1] + '">' + kp[0] + '</span>' + (isNext ? '<span class="pm-pill pm-good">Up next</span>' : '') + (it.moved ? '<span class="pm-pill">Date changed</span>' : '') + (late ? '<span class="pm-pill pm-warn">After the ' + fmt(dl) + ' records deadline</span>' : '') + '</div>' +
      '<h3>' + esc(it.short || it.title) + '</h3>' +
      (it.sub || it.body ? '<p class="pm-muted">' + linkify(it.kind === 'den' || it.kind === 'elective' ? it.sub : it.body) + '</p>' : '') +
      (it.kind === 'den' || it.kind === 'elective' || it.kind === 'pack' ? '<div class="pm-row">' + (it.kind === 'den' ? '<button type="button" class="pm-btn pm-small" data-open="' + it.advId + '" data-m="' + it.mi + '">Open plan</button>' : '') + changeBtn(it) + '</div>' : '') +
      '<div class="pm-editslot"></div></div></li>';
  }
  function renderYear(){
    const role = S.role;
    if (role === 'chair') {
      const items = Object.keys(CHAIR_MONTHS).map(Number).sort((a, b) => ((a+4) % 12) - ((b+4) % 12)).map(m => [new Date(2026, m-1, 1).toLocaleDateString('en-US', {month:'long'}), CHAIR_MONTHS[m]]);
      main.innerHTML = '<div class="pm-stack"><div><div class="pm-eyebrow">2026–2027</div><h1>The business calendar</h1></div><ul class="pm-timeline">' +
        items.map(i => '<li><div class="pm-d">' + esc(i[0].slice(0, 3)) + '</div><div class="pm-stack pm-tight"><h3>' + esc(i[0]) + '</h3><p>' + esc(i[1]) + '</p></div></li>').join('') + '</ul></div>';
      return;
    }
    const rank = isDen(role) ? role : null;
    const items = timeline(rank), dated = items.filter(i => i.date || i.kind === 'plm').sort(byDate), undated = items.filter(i => !i.date && i.kind !== 'plm');
    const next = dated.find(i => i.kind !== 'plm' && i.date >= TODAY_ISO);
    let warn = '';
    if (rank) {
      const dl = deadline(rank), late = items.filter(i => (i.kind === 'den' || i.kind === 'elective') && i.date && i.date > dl).length, n = undated.length + late;
      if (n) warn = '<div class="pm-mentor">' + COMPASS + '<div>' + n + ' of your ' + denSeq(rank).length + ' den meetings ' + (n === 1 ? 'doesn’t' : 'don’t') + ' fit before the ' + fmt(dl, {month:'long', day:'numeric'}) + ' records deadline. That’s normal for dens that meet less often. Run meetings 1 and 2 of a shorter adventure as one longer meeting, add a few extra nights, or use “Change date” to place them yourself.<span class="pm-sig">From your mentor</span></div></div>';
    }
    main.innerHTML = '<div class="pm-stack"><div><div class="pm-eyebrow">' + (rank ? esc(RANKS[rank].name) + ' den' : 'Pack') + ' • 2026–2027</div><h1>Your year at a glance</h1></div>' +
      '<div class="pm-row pm-between"><p class="pm-muted" style="flex:1;min-width:220px">' + (rank ? esc(scheduleText()) + ' Each required adventure takes two or three den meetings.' : 'Eight pack meetings, September through April.') + '</p><button type="button" class="pm-btn pm-small" data-go="setup">Change meeting schedule</button></div>' +
      warn +
      '<ul class="pm-timeline">' + dated.map(i => tlRow(i, rank, i === next)).join('') + '</ul>' +
      (undated.length ? '<section class="pm-stack"><h2>Needs a date</h2><p class="pm-muted">Your schedule runs out before these meetings. Give each one a date, or combine it with another meeting.</p><ul class="pm-timeline">' + undated.map(i => tlRow(i, rank, false)).join('') + '</ul></section>' : '') +
    '</div>';
  }

  /* ---------- Plans ---------- */
  function renderPlans(){
    clearInterval(tick);
    if (view.adv) return view.runner ? renderRunner() : renderAdventure();
    const rank = view.rank || (isDen(S.role) ? S.role : 'lion');
    main.innerHTML = '<div class="pm-stack"><div><div class="pm-eyebrow">Adventure meeting plans</div><h1>Six required adventures, written out meeting by meeting</h1></div>' +
      '<div class="pm-seg" role="group" aria-label="Rank">' + Object.keys(RANKS).map(k => '<button type="button" data-rank="' + k + '" aria-pressed="' + (k === rank) + '">' + RANKS[k].name + '</button>').join('') + '</div>' +
      '<p class="pm-muted">' + esc(RANKS[rank].grade) + ' • meetings run ' + esc(RANKS[rank].len) + '. Prefer paper? <a href="' + safeUrl(CFG.printUrl) + '" target="_blank" rel="noopener">Get the printable guide</a>.</p>' +
      '<div class="pm-grid2">' + ADV[rank].map(a => '<button type="button" class="pm-advcard" data-open="' + a.id + '" data-m="0"><span class="pm-eyebrow">' + esc(a.theme) + '</span><span class="pm-t">' + esc(a.title) + '</span><span class="pm-muted">' + a.meetings.length + ' meetings • ' + a.reqs.length + ' requirements</span></button>').join('') + '</div></div>';
    qa('[data-rank]').forEach(b => b.onclick = () => { view.rank = b.dataset.rank; renderPlans(); });
  }
  function currentAdv(){ const rank = view.adv.split('-')[0]; return {rank: rank, a: ADV[rank].find(x => x.id === view.adv)}; }
  function renderAdventure(){
    const c = currentAdv(), rank = c.rank, a = c.a, mi = Math.min(view.meeting, a.meetings.length-1), m = a.meetings[mi];
    main.innerHTML = '<div class="pm-stack">' +
      '<div><button type="button" class="pm-btn pm-small" id="pm-back">← All ' + esc(RANKS[rank].name) + ' adventures</button></div>' +
      '<div><div class="pm-eyebrow">' + esc(RANKS[rank].name) + ' • Required • ' + esc(a.theme) + '</div><h1>' + esc(a.title) + '</h1></div>' +
      '<div class="pm-mentor">' + COMPASS + '<div>' + esc(a.summary[0] || '') + '<span class="pm-sig">If you read nothing else</span></div></div>' +
      (a.summary.length > 1 ? '<ul class="pm-bullets">' + a.summary.slice(1).map(s => '<li>' + linkify(s) + '</li>').join('') + '</ul>' : '') +
      '<details class="pm-card"><summary><b>The requirements (' + a.reqs.length + ')</b></summary><ul class="pm-reqs">' + a.reqs.map(r => '<li><b>' + r[0] + '</b><span>' + esc(r[1]) + '</span></li>').join('') + '</ul>' + a.reqnote.map(n => '<p class="pm-muted" style="margin-top:10px">' + linkify(n) + '</p>').join('') + '</details>' +
      '<div class="pm-seg" role="group" aria-label="Meeting">' + a.meetings.map((x, i) => '<button type="button" data-mi="' + i + '" aria-pressed="' + (i === mi) + '">Meeting ' + (i+1) + '</button>').join('') + '</div>' +
      '<section class="pm-card pm-feature pm-stack"><div><div class="pm-eyebrow">Meeting ' + (mi+1) + ' • ' + esc(m.covers) + '</div><h2>' + esc(m.title) + '</h2></div>' +
        '<p><b>Goal:</b> ' + esc(m.goal) + '</p>' +
        (m.ros.length ? '<div><h3 style="margin-bottom:8px">Run of show</h3><dl class="pm-ros">' + m.ros.map(r => '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>').join('') + '</dl></div><div><button type="button" class="pm-btn pm-primary" id="pm-run">Run this meeting</button></div>' : '') +
      '</section>' +
      '<article class="pm-card pm-plan">' + renderBody(m.body) + '</article>' +
      (a.notes.length ? '<section class="pm-card pm-stack"><h2>Leader notes</h2><ul class="pm-bullets">' + a.notes.map(n => '<li>' + linkify(n) + '</li>').join('') + '</ul></section>' : '') +
      (a.safety.length ? '<section class="pm-safety"><b>Safety — before this adventure</b><ul class="pm-bullets" style="margin-top:8px">' + a.safety.map(n => '<li>' + linkify(n) + '</li>').join('') + '</ul></section>' : '') +
    '</div>';
    q('#pm-back').onclick = () => { view.adv = null; view.rank = rank; renderPlans(); scrollToApp(); };
    qa('[data-mi]').forEach(b => b.onclick = () => { view.meeting = +b.dataset.mi; renderAdventure(); });
    if (q('#pm-run')) q('#pm-run').onclick = () => { view.runner = {i:0}; renderRunner(); scrollToApp(); };
  }
  function renderBody(body){
    let h = '', list = false, mode = '';
    const close = () => { if (list) { h += '</ul>'; list = false; } };
    body.forEach(p => {
      if (p.h) { close(); if (p.h === 'Say something like') { mode = 'say'; return; } mode = p.h === 'Send home with families' ? 'home' : ''; h += '<h3>' + esc(p.h) + '</h3>'; return; }
      if (mode === 'say') { h += '<p class="pm-say">' + esc(p.t) + '</p>'; mode = ''; return; }
      if (p.b || mode === 'home') { if (!list) { h += '<ul' + (mode === 'home' ? ' class="pm-homebox"' : '') + '>'; list = true; } h += '<li>' + linkify(p.t) + '</li>'; return; }
      close(); h += '<p>' + linkify(p.t) + '</p>';
    });
    close(); return h;
  }

  /* ---------- Meeting runner, behind the Safeguarding Youth check ---------- */
  function renderRunner(){
    const c = currentAdv(), a = c.a, m = a.meetings[view.meeting], R = view.runner;
    if (!R.cleared) return renderGate(a, R);
    const seg = m.ros[R.i], mins = parseInt(seg[0], 10) || 0, sec = sectionFor(m.body, seg[1]);
    main.innerHTML = '<div class="pm-stack">' +
      '<div class="pm-row pm-between"><button type="button" class="pm-btn pm-small" id="pm-exit">← Back to the plan</button><span class="pm-pill">Segment ' + (R.i+1) + ' of ' + m.ros.length + '</span></div>' +
      '<div class="pm-eyebrow">' + esc(a.title) + ' • ' + esc(m.title) + '</div>' +
      '<div class="pm-card pm-feature pm-stack"><div class="pm-big">' + esc(seg[1]) + '</div><div class="pm-row"><span class="pm-pill pm-pack">' + esc(seg[0]) + '</span><span class="pm-clock" id="pm-clock">0:00</span></div>' +
      (sec ? '<div class="pm-plan">' + renderBody(sec) + '</div>' : '') + '</div>' +
      '<div class="pm-row"><button type="button" class="pm-btn" id="pm-prev"' + (R.i === 0 ? ' disabled' : '') + '>Previous</button><button type="button" class="pm-btn pm-primary" id="pm-next">' + (R.i === m.ros.length-1 ? 'Finish meeting' : 'Next segment') + '</button></div>' +
      '<p class="pm-muted">Running long? Cut the second activity, never the closing.</p></div>';
    R.segStart = R.segStart || Date.now();
    clearInterval(tick);
    tick = setInterval(() => { const el = q('#pm-clock'); if (!el) { clearInterval(tick); return; } const s = Math.floor((Date.now() - R.segStart) / 1000); el.textContent = Math.floor(s/60) + ':' + String(s % 60).padStart(2, '0'); el.classList.toggle('pm-over', !!mins && s > mins*60); }, 1000);
    q('#pm-exit').onclick = () => { clearInterval(tick); view.runner = null; renderAdventure(); scrollToApp(); };
    q('#pm-prev').onclick = () => { R.i--; R.segStart = Date.now(); renderRunner(); scrollToApp(); };
    q('#pm-next').onclick = () => {
      if (R.i === m.ros.length-1) { clearInterval(tick); view.runner = null; renderAdventure(); scrollToApp(); toast(isDen(S.role) ? 'Meeting done. Now the ten minutes that matter: record it in Advancement while it is fresh.' : 'Meeting done. Well run.'); }
      else { R.i++; R.segStart = Date.now(); renderRunner(); scrollToApp(); }
    };
  }
  function renderGate(a, R){
    const items = [
      ['At least two registered adults, 21 or over, are here — and both have current Safeguarding Youth Training.'],
      ['A registered female adult 21 or over is here.', 'Required any time girls are present.', 'fem'],
      ['No adult will be alone with a Scout who is not their own child — in person, in a car, or by message.'],
      ['Parents know they may observe this meeting at any time.']];
    const need = S.girls ? items : items.filter(x => x[2] !== 'fem');
    main.innerHTML = '<div class="pm-stack">' +
      '<div><button type="button" class="pm-btn pm-small" id="pm-exit">← Back to the plan</button></div>' +
      '<div><div class="pm-eyebrow">Before we start • ' + esc(a.title) + '</div><h1>Safeguarding Youth check</h1></div>' +
      '<div class="pm-mentor">' + COMPASS + '<div>This takes ten seconds and it protects every Scout and every adult in the room. If any box can’t be checked tonight, we don’t start — and that is the right call.<span class="pm-sig">Every time, no exceptions</span></div></div>' +
      '<section class="pm-card">' + need.map((x, i) => '<label class="pm-check" for="pm-gate' + i + '"><input type="checkbox" class="pm-gate" id="pm-gate' + i + '"><span>' + esc(x[0]) + (x[1] ? ' <span class="pm-muted">' + esc(x[1]) + '</span>' : '') + '</span></label>').join('') +
        (S.girls ? '' : '<label class="pm-check" for="pm-girlsTonight"><input type="checkbox" id="pm-girlsTonight"><span class="pm-muted">Girls are attending tonight</span></label>') + '</section>' +
      '<div class="pm-row"><button type="button" class="pm-btn pm-primary" id="pm-go" disabled>Start the meeting</button></div>' +
      '<div class="pm-safety"><b>Can’t check every box?</b> Wait for a second registered adult to arrive, or call your assistant den leader or the Cubmaster. If no one can come, reschedule. Never run a meeting with one adult.</div></div>';
    const upd = () => { q('#pm-go').disabled = !Array.from(qa('.pm-gate')).every(c => c.checked); };
    qa('.pm-gate').forEach(c => c.onchange = upd);
    if (q('#pm-girlsTonight')) q('#pm-girlsTonight').onchange = e => { if (e.target.checked) { S.girls = true; save(); renderGate(a, R); } };
    q('#pm-exit').onclick = () => { view.runner = null; renderAdventure(); scrollToApp(); };
    q('#pm-go').onclick = () => { R.cleared = true; R.segStart = Date.now(); renderRunner(); scrollToApp(); };
  }
  function sectionFor(body, label){
    const key = label.split(':').slice(-1)[0].split(/[,(]/)[0].trim().toLowerCase(), kind = label.split(':')[0].trim().toLowerCase();
    let start = key.length > 3 ? body.findIndex(p => p.h && p.h.toLowerCase().indexOf(key) > -1) : -1;
    if (start < 0) start = body.findIndex(p => p.h && p.h.toLowerCase().indexOf(kind) === 0);
    if (start < 0) return null;
    const out = [];
    for (let i = start + 1; i < body.length; i++) { if (body[i].h && body[i].h !== 'Say something like') break; out.push(body[i]); }
    return out;
  }

  /* ---------- Advancement ---------- */
  function rec(sid, aid){ S.adv[sid] = S.adv[sid] || {}; S.adv[sid][aid] = S.adv[sid][aid] || {reqs:{}}; return S.adv[sid][aid]; }
  function pendingCount(){
    let ready = 0, toEnter = 0; const rank = S.role; if (!isDen(rank)) return {ready, toEnter};
    S.scouts.forEach(s => {
      ADV[rank].forEach(a => { const r = (S.adv[s.id] || {})[a.id]; if (!r) return; if (a.reqs.every(x => r.reqs[x[0]]) && !r.approved) ready++; if (r.approved && !S.entered[s.id + '|' + a.id]) toEnter++; });
      (S.elect[s.id] || []).forEach(e => { if (!S.entered[s.id + '|el|' + e.name]) toEnter++; });
    });
    return {ready, toEnter};
  }
  function renderAdvancement(){
    const rank = S.role;
    if (!isDen(rank)) { go('home'); return; }
    if (!S.scouts.length) { main.innerHTML = '<div class="pm-stack"><h1>Advancement</h1><div class="pm-card pm-stack"><p>Add your Scouts’ first names in Setup and this becomes your den’s tracking sheet.</p><div><button type="button" class="pm-btn pm-primary" data-go="setup">Add Scouts</button></div></div></div>'; return; }
    advSel = advSel && ADV[rank].some(a => a.id === advSel) ? advSel : ADV[rank][0].id;
    const a = ADV[rank].find(x => x.id === advSel), today = isoLocal(TODAY);
    const rows = S.scouts.map(s => {
      const r = (S.adv[s.id] || {})[a.id] || {reqs:{}}, full = a.reqs.every(x => r.reqs[x[0]]);
      return '<tr><td><b>' + esc(s.name) + '</b></td>' + a.reqs.map(x => '<td><button type="button" class="pm-cell' + (r.reqs[x[0]] ? ' pm-on' : '') + '" data-s="' + s.id + '" data-q="' + x[0] + '" aria-label="' + esc(s.name) + ' requirement ' + x[0] + (r.reqs[x[0]] ? ' done' : '') + '"' + (r.approved ? ' disabled' : '') + '>' + (r.reqs[x[0]] ? '✓' : x[0]) + '</button></td>').join('') +
        '<td>' + (r.approved ? '<span class="pm-pill pm-good">Approved ' + fmt(r.approved) + '</span> <button type="button" class="pm-btn pm-small" data-undo="' + s.id + '">Undo</button>'
          : full ? '<button type="button" class="pm-btn pm-small pm-gold" data-ap="' + s.id + '">Approve</button>' : '<span class="pm-muted">' + Object.keys(r.reqs).length + '/' + a.reqs.length + '</span>') + '</td></tr>';
    }).join('');
    const rankRows = S.scouts.map(s => {
      const req = ADV[rank].filter(x => ((S.adv[s.id] || {})[x.id] || {}).approved).length, el = (S.elect[s.id] || []).length, bob = !!((S.adv[s.id] || {})[ADV[rank][0].id] || {}).approved;
      const pct = Math.round((Math.min(req, 6) + Math.min(el, 2)) / 8 * 100);
      return '<div class="pm-stack" style="gap:6px"><div class="pm-row pm-between"><b>' + esc(s.name) + '</b><span class="pm-muted" style="font-variant-numeric:tabular-nums">' + req + '/6 required • ' + Math.min(el, 2) + '/2 electives</span></div><div class="pm-progress"><i style="width:' + pct + '%"></i></div>' +
        '<div class="pm-row">' + (req >= 6 && el >= 2 ? '<span class="pm-pill pm-good">Ready for ' + esc(RANKS[rank].name) + ' badge</span>' : '') + (!bob ? '<span class="pm-pill pm-warn">Bobcat first</span>' : '') + (S.elect[s.id] || []).map(e => '<span class="pm-pill">' + esc(e.name) + '</span>').join('') + '</div></div>';
    }).join('');
    const toEnter = [];
    S.scouts.forEach(s => {
      ADV[rank].forEach(x => { const r = (S.adv[s.id] || {})[x.id]; if (r && r.approved && !S.entered[s.id + '|' + x.id]) toEnter.push([s.id + '|' + x.id, s.name + ' — ' + x.title + ' (completed ' + fmt(r.approved) + ')']); });
      (S.elect[s.id] || []).forEach(e => { if (!S.entered[s.id + '|el|' + e.name]) toEnter.push([s.id + '|el|' + e.name, s.name + ' — ' + e.name + ' elective (completed ' + fmt(e.date) + ')']); });
    });
    main.innerHTML = '<div class="pm-stack"><div><div class="pm-eyebrow">' + esc(RANKS[rank].name) + ' den' + (S.denName ? ' • ' + esc(S.denName) : '') + '</div><h1>Advancement</h1></div>' +
      '<p class="pm-muted">You approve as the den leader. There is no test and no minimum standard of skill — the Scout does their best and participates. Tap a requirement when a Scout completes it.</p>' +
      '<div class="pm-seg" role="group" aria-label="Adventure">' + ADV[rank].map(x => '<button type="button" data-a="' + x.id + '" aria-pressed="' + (x.id === advSel) + '">' + esc(x.title) + '</button>').join('') + '</div>' +
      '<details class="pm-card"><summary><b>' + esc(a.title) + ' requirements</b></summary><ul class="pm-reqs">' + a.reqs.map(r => '<li><b>' + r[0] + '</b><span>' + esc(r[1]) + '</span></li>').join('') + '</ul></details>' +
      '<div class="pm-tablewrap"><table class="pm-advtable"><thead><tr><th>Scout</th>' + a.reqs.map(x => '<th>Req ' + x[0] + '</th>').join('') + '<th>Adventure</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<section class="pm-card pm-stack"><h2>Toward the badge of rank</h2><p class="pm-muted">' + (rank === 'aol' ? 'Six required adventures plus two electives. Arrow of Light is presented at Blue and Gold on ' + fmt(packDate(5), {month:'long', day:'numeric'}) : 'Six required adventures plus two electives. Badges are presented at the ' + fmt(packDate(7), {month:'long', day:'numeric'}) + ' pack meeting') + ' — have everything recorded by ' + fmt(deadline(rank), {month:'long', day:'numeric'}) + '.</p>' + rankRows +
        '<form id="pm-elForm" class="pm-row" style="align-items:flex-end"><label class="pm-field" for="pm-elScout" style="flex:1;min-width:140px">Scout<select id="pm-elScout">' + S.scouts.map(s => '<option value="' + s.id + '">' + esc(s.name) + '</option>').join('') + '</select></label>' +
        '<label class="pm-field" for="pm-elName" style="flex:2;min-width:180px">Elective completed<input type="text" id="pm-elName" placeholder="e.g. Summertime Fun"></label><button class="pm-btn" type="submit">Record elective</button></form></section>' +
      '<section class="pm-card pm-stack"><h2>To enter in Scoutbook</h2><p class="pm-muted">Scoutbook Plus is the official record, and it is what the advancement chair orders badges from. Copy this list, enter it there, then tick each one off.</p>' +
        (toEnter.length ? '<div>' + toEnter.map(x => '<label class="pm-check"><input type="checkbox" data-en="' + esc(x[0]) + '"><span>' + esc(x[1]) + '</span></label>').join('') + '</div>' +
          '<div class="pm-row"><button type="button" class="pm-btn pm-primary" id="pm-copyList">Copy list</button><a class="pm-btn" href="https://advancements.scouting.org" target="_blank" rel="noopener">Open Scoutbook Plus</a></div>' +
          '<textarea id="pm-copyText" rows="4" hidden readonly>' + esc(toEnter.map(x => x[1]).join('\n')) + '</textarea>'
        : '<p>All caught up. Every approved adventure is entered.</p>') +
      '</section></div>';
    qa('[data-a]').forEach(b => b.onclick = () => { advSel = b.dataset.a; renderAdvancement(); });
    qa('.pm-cell').forEach(b => b.onclick = () => { const r = rec(b.dataset.s, a.id), k = b.dataset.q; if (r.reqs[k]) delete r.reqs[k]; else r.reqs[k] = today; save(); renderAdvancement(); });
    qa('[data-ap]').forEach(b => b.onclick = () => { rec(b.dataset.ap, a.id).approved = today; save(); const nm = S.scouts.find(s => s.id === b.dataset.ap).name; toast(nm + ' earned ' + a.title + '! Say it out loud at the next pack meeting.'); renderAdvancement(); });
    qa('[data-undo]').forEach(b => b.onclick = () => { const r = rec(b.dataset.undo, a.id); delete r.approved; delete S.entered[b.dataset.undo + '|' + a.id]; save(); renderAdvancement(); });
    qa('[data-en]').forEach(c => c.onchange = () => { if (c.checked) S.entered[c.dataset.en] = today; else delete S.entered[c.dataset.en]; save(); setTimeout(renderAdvancement, 350); });
    q('#pm-elForm').onsubmit = e => { e.preventDefault(); const n = q('#pm-elName').value.trim(); if (!n) return; const sid = q('#pm-elScout').value; (S.elect[sid] = S.elect[sid] || []).push({name: n, date: today}); save(); toast('Elective recorded.'); renderAdvancement(); };
    if (q('#pm-copyList')) q('#pm-copyList').onclick = () => {
      const t = q('#pm-copyText');
      const fallback = () => { t.hidden = false; t.select(); toast('The list is selected below — copy it from the box.'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t.value).then(() => toast('Copied. Paste it wherever you keep your Scoutbook notes.'), fallback); else fallback();
    };
  }

  /* ---------- Give ---------- */
  function renderGive(){
    main.innerHTML = '<div class="pm-stack"><div><div class="pm-eyebrow">Value for value</div><h1>Free to use. Kept alive by people who found it useful.</h1></div>' +
      '<div class="pm-mentor">' + COMPASS + '<div>If Pack Mentor gave you back a Sunday evening, or helped a Scout get a badge that might have slipped through the cracks, consider passing some of that value forward to the council that serves Scouts like yours.<span class="pm-sig">No paywall, ever</span></div></div>' +
      '<section class="pm-card pm-feature pm-stack"><div class="pm-eyebrow">Supporting</div><h2>' + esc(CFG.council) + ', Scouting America</h2>' +
        '<p>' + esc(CFG.giveBlurb) + '</p>' +
        '<div class="pm-row"><a class="pm-btn pm-gold" href="' + safeUrl(CFG.donateUrl) + '" target="_blank" rel="noopener">Give to ' + esc(CFG.council) + '</a></div>' +
        (CFG.givePhone ? '<p class="pm-muted">Giving questions: the council development office, ' + esc(CFG.givePhone) + '. Giving is never required and never changes what you can use here.</p>' : '<p class="pm-muted">Giving is never required and never changes what you can use here.</p>') +
      '</section>' +
      '<section class="pm-card pm-stack"><h3>Other ways to give back</h3><ul class="pm-bullets"><li>Tell another den leader about Pack Mentor.</li><li>Recruit one parent, in person, for one specific job.</li><li>Thank your den leaders by name at the December pack meeting.</li></ul></section></div>';
  }

  route(true);
}

function start(){ const el = document.getElementById('pack-mentor'); if (el) boot(el); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
