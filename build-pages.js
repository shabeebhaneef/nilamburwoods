/**
 * build-pages.js — Nilamburwoods trust pages
 * Builds the static info pages (About, How it works, Showrooms, Delivery, Warranty,
 * FAQ, Wood guide, 1/2/3 BHK packages and the "Custom furnishing for [Project] flat"
 * pages) plus sitemap.xml. Run: node build-pages.js
 *
 * Facts we do not have yet are written with todo('...'), which renders a yellow
 * "To confirm" chip. The script lists them at the end. Search for todo( to fill them in.
 * Project pages come from data/projects.json (one entry = one page). Entries with
 * "draft": true are noindex and left out of the sitemap.
 *
 * No images are used on purpose (no stock or AI images). No ad pixel, no analytics.
 */
const fs = require('fs');
const path = require('path');

const SITE = 'https://nilamburwoods.com';
const WA_NUMBER = '919567974697';
const YEAR = new Date().getFullYear();

let todoCount = 0;
const todosByPage = {};
let currentPage = '';
function todo(text) {
  todoCount++;
  todosByPage[currentPage] = (todosByPage[currentPage] || 0) + 1;
  return `<span class="todo">To confirm: ${text}</span>`;
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Source-coded WhatsApp link: the ref code is appended so a lead shows which page it came from.
function wa(ref, message) {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(`${message} (ref: ${ref})`)}`;
}
const TEL = 'tel:+919567974697';
const PHONE = '+91 95679 74697';
const WA_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>`;

const NAV = [
  ['/#listings', 'Browse'],
  ['/how-it-works/', 'How it works'],
  ['/showrooms/', 'Showrooms'],
  ['/delivery/', 'Delivery'],
  ['/packages/', 'Flat packages'],
  ['/wood-guide/', 'Wood guide'],
  ['/faq/', 'FAQ'],
  ['/about/', 'About'],
];

// Structured data for search engines and AI tools. "<" is escaped so the JSON can never close the script tag.
const ldJson = obj => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;
const plain = html => String(html).replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

function layout({ url, title, desc, body, noindex = false, crumbs = [], schema = [] }) {
  const canonical = `${SITE}${url}`;
  const nav = NAV.map(([href, label]) =>
    `<li><a href="${href}"${href === url ? ' aria-current="page"' : ''}>${label}</a></li>`).join('');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)} | Nilambur Woods</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="robots" content="${noindex ? 'noindex, nofollow' : 'index, follow'}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${canonical}">
  <meta property="og:title" content="${esc(title)} | Nilambur Woods">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:locale" content="en_IN">
  <meta property="og:site_name" content="Nilambur Woods">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/pages.css">
  ${schema.map(ldJson).join('\n  ')}
</head>
<body>
<header class="nav">
  <div class="nav-inner">
    <a href="/" class="nav-logo">Nilambur<em>woods</em></a>
    <nav id="site-nav" aria-label="Main navigation"><ul class="nav-links">${nav}<li class="nav-menu-cta"><a href="${TEL}">Call ${PHONE}</a></li></ul></nav>
    <a class="nav-cta" href="${TEL}" aria-label="Call ${PHONE}">Call us</a>
    <button class="nav-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="site-nav"><span></span><span></span><span></span></button>
  </div>
</header>
<main>
${body}
</main>
<footer class="footer">
  <div class="container">
    <div class="footer-grid">
      <div>
        <p><strong style="color:#FAFAF7">Nilambur Woods</strong></p>
        <p>An independent furniture listing service for Thiruvananthapuram. Browse online, see the piece at a partner showroom, pay at the showroom.</p>
      </div>
      <div>
        <h4>Learn</h4>
        <ul>
          <li><a href="/how-it-works/">How it works</a></li>
          <li><a href="/wood-guide/">Wood guide</a></li>
          <li><a href="/faq/">FAQ</a></li>
          <li><a href="/warranty/">Warranty and care</a></li>
        </ul>
      </div>
      <div>
        <h4>Visit and buy</h4>
        <ul>
          <li><a href="/showrooms/">Partner showrooms</a></li>
          <li><a href="/delivery/">Delivery and assembly</a></li>
          <li><a href="/packages/">1, 2 and 3 BHK packages</a></li>
          <li><a href="/furnishing/">Furnishing a new flat</a></li>
          <li><a href="/about/">About</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">© ${YEAR} Nilambur Woods, Thiruvananthapuram, Kerala. Call or WhatsApp <a href="${TEL}">${PHONE}</a>.<br>Based in Thiruvananthapuram. Apartment projects in ${NEARBY} on request.</div>
  </div>
</footer>
<a href="${wa('float-' + (url.replace(/\//g, '') || 'home'), "Hi, I'm browsing Nilambur Woods and have a question.")}" class="float-wa" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${WA_SVG}</a>
<script>
(function () {
  var nav = document.querySelector('.nav'), btn = nav && nav.querySelector('.nav-toggle');
  if (!btn) return;
  function setOpen(open) {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  btn.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
  nav.querySelectorAll('#site-nav a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); btn.focus(); } });
})();
</script>
<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "1426d76e54ef4734bc7827be44165472"}'></script><!-- End Cloudflare Web Analytics -->
</body>
</html>
`;
}

// Nearby districts: apartment projects only, on request. Thiruvananthapuram stays the main focus.
const NEARBY = 'Kollam, Kottayam and Kanyakumari districts';
const NEARBY_LINE = `<p>Furnishing an apartment in ${NEARBY.replace(' districts', '')}? We take those projects on request. <a href="${wa('nearby-districts', "Hi, I'm furnishing an apartment outside Thiruvananthapuram.")}" target="_blank" rel="noopener">Message us</a>.</p>`;

// Condition for free delivery, shown right under every "free delivery" mention (marked with *).
const FREE_DELIVERY_TEXT = 'Free delivery is for 15 km around our partner showroom, on goods above ₹14,999.';
const FREE_NOTE = `<p class="fineprint">* ${FREE_DELIVERY_TEXT}</p>`;

function hero(eyebrow, h1, lede, crumbs, note = '') {
  const trail = ['<a href="/">Home</a>', ...(crumbs || []), esc(h1)].join(' / ');
  return `<section class="page-hero"><div class="container narrow">
  <p class="crumbs">${trail}</p>
  <p class="eyebrow">${esc(eyebrow)}</p>
  <h1>${esc(h1)}</h1>
  <p class="lede">${lede}</p>${note}
</div></section>`;
}
function cta(ref, heading, text, msg) {
  return `<section class="cta-band"><div class="container">
  <h2>${heading}</h2>
  <p>${text}</p>
  <div class="btn-row"><a class="btn" href="${TEL}">Call ${PHONE}</a><a class="btn wa" href="${wa(ref, msg)}" target="_blank" rel="noopener">${WA_SVG.replace('<svg', '<svg width="18" height="18"')} Message us on WhatsApp</a></div>
</div></section>`;
}

const DVI = `<div class="table-wrap"><table class="t">
  <thead><tr><th>Tag</th><th>What it means</th><th>How it reads on a listing</th></tr></thead>
  <tbody>
    <tr><td><span class="tag declared">Declared</span></td><td>The partner shop tells us the wood and the details. Nilambur Woods has not checked them.</td><td>"Declared by [shop]: teak"</td></tr>
    <tr><td><span class="tag inspected">Inspected</span></td><td>Someone from Nilambur Woods looked at the piece, or at the timber bill, and wrote down what they saw, with the date.</td><td>"Inspected on [date]: timber bill seen"</td></tr>
  </tbody></table></div>
  <p>Unless a listing says Inspected, treat it as Declared. We do not move a listing to Inspected without a record of the bill or the inspection.</p>`;

const pages = [];
function add(def) { pages.push(def); }

// ───────────────────────────── About ─────────────────────────────
add({
  url: '/about/', title: 'About Nilambur Woods',
  desc: 'Who runs Nilambur Woods, why it exists, and what we do and do not do. An independent solid-wood furniture listing service in Thiruvananthapuram.',
  build() {
    return hero('About', 'About Nilambur Woods', 'A small, independent way to find solid-wood furniture in Thiruvananthapuram, and to see it in person before you pay.') + `
<section class="section"><div class="container narrow">
  <h2>What we are</h2>
  <p>Nilambur Woods lists furniture from partner showrooms in Thiruvananthapuram. You browse here, then visit the showroom, see and touch the piece, and pay at the showroom. We are a listing and introduction service. We are not the shop, and we do not make the furniture.</p>
  <h2>Why it exists</h2>
  <p>${todo('founder story: why you started this, in your own words, two or three short paragraphs')}</p>
  <div class="photo-slot">Photo of the founder goes here ${todo('a real photo, no stock image')}</div>
  <h2>How we earn, in one line</h2>
  <p>Each partner shop pays us a commission when a customer we introduced buys. You are not charged by us. The full explanation is on <a href="/how-it-works/">How it works</a>.</p>
  <h2>What we promise, and what we do not</h2>
  <ul>
    <li>We show real pieces and say plainly what we know and what we have not checked. See <a href="#dvi">Declared and Inspected</a> below.</li>
    <li>We do not claim a wood species, origin or grade unless a bill or an inspection backs it.</li>
    <li>We do not take payment online. We do not run paid ads.</li>
    <li>We use one WhatsApp number, +91 95679 74697, for all enquiries.</li>
  </ul>
  <h2 id="dvi">Declared and Inspected</h2>
  ${DVI}
  <h2>Partners</h2>
  <p>We work with partner showrooms in Thiruvananthapuram. Call us first on <a href="${TEL}">${PHONE}</a> and we will tell you which showroom has the piece and arrange your visit. See <a href="/showrooms/">Partner showrooms</a>.</p>
</div></section>` + cta('about', 'Questions before you visit?', 'Message us on WhatsApp. A person replies.', "Hi, I have a question about Nilambur Woods.");
  },
});

// ───────────────────────────── How it works ─────────────────────────────
add({
  url: '/how-it-works/', title: 'How it works: browse, visit, pay at the showroom',
  desc: 'Browse online, visit a partner showroom, see the piece, pay at the showroom. No online payment. How Nilambur Woods earns its commission, explained plainly.',
  build() {
    return hero('How it works', 'How it works', 'Browse online, see the piece in person, pay at the showroom. Nothing is paid online.') + `
<section class="section"><div class="container">
  <ol class="steps">
    <li><strong>Browse</strong>Look through the listings and the packages, and note the piece you like.</li>
    <li><strong>Call us first</strong>Call <a href="${TEL}">${PHONE}</a>. We confirm the piece is on display, tell you which partner showroom has it and arrange your visit.</li>
    <li><strong>Visit</strong>Go to the showroom we arranged. See the piece, check the joints and finish, and ask your questions.</li>
    <li><strong>Pay at the showroom</strong>You pay the showroom directly, and the invoice comes from the showroom.</li>
    <li><strong>Delivery</strong>The showroom arranges delivery and assembly. See <a href="/delivery/">Delivery and assembly</a>.</li>
  </ol>
</div></section>
<section class="section alt"><div class="container narrow">
  <h2>No online payment</h2>
  <p>This website has no cart and no payment page. We never ask for an advance by UPI, transfer or card. If anyone claiming to be Nilambur Woods asks you to pay online, do not pay, and tell us on WhatsApp.</p>
  <h2>How Nilambur Woods earns money</h2>
  <p>When you buy from a partner showroom after we introduced you, the showroom pays Nilambur Woods a commission. The commission is paid by the shop out of its sale. We do not charge you a fee for the introduction.</p>
  <div class="callout"><p>${todo('whether to publish the commission range (the hub records 5 to 8% of the invoice value excluding GST, with a 60 to 90 day attribution window) or only say "a commission". Written here without a number until you decide')}</p></div>
  <p>${todo('confirm that the price you see on this site is the price on the showroom invoice, with no markup for the commission, before this sentence is published as fact')}</p>
  <h2>Why we explain this</h2>
  <p>A listing service with a hidden business model is hard to trust. Knowing who pays whom is part of deciding whether our recommendations are fair, so we say it up front.</p>
  <h2>What we have and have not checked</h2>
  <p>Each listing carries one of two tags.</p>
  ${DVI}
</div></section>` + cta('how-it-works', 'Ready to visit a showroom?', 'Tell us which piece you like and we will say which showroom has it and when you can go.', "Hi, I'd like to see a piece at a partner showroom.");
  },
});

// ───────────────────────────── Showrooms ─────────────────────────────
add({
  url: '/showrooms/', title: 'Partner showrooms in Thiruvananthapuram',
  desc: 'Nilambur Woods works with partner showrooms in Thiruvananthapuram. Call us first on +91 95679 74697: we confirm the piece is on display and arrange your visit.',
  build() {
    return hero('Partner showrooms', 'Partner showrooms', 'Call us first. We tell you where the piece is and arrange your visit.') + `
<section class="section"><div class="container">
  <div class="card">
    <p class="eyebrow">Call us first</p>
    <h3><a href="${TEL}">${PHONE}</a></h3>
    <p>Our partner showrooms are in several locations in and around Thiruvananthapuram.</p>
    <p>Call us and tell us what you are looking for. Based on what you need, we will arrange a showroom visit or a home visit, and help with any other guidance along the way.</p>
    <div class="btn-row">
      <a class="btn" href="${TEL}">Call ${PHONE}</a>
      <a class="btn wa" href="${wa('showroom', "Hi, I'd like to visit a partner showroom.")}" target="_blank" rel="noopener">Message us on WhatsApp</a>
    </div>
  </div>
  <div class="photo-slot">Showroom photos ${todo('real photos of each showroom, taken with the shop owner\'s permission')}</div>
  <h2>Before you go</h2>
  <ul>
    <li>Call us first on <a href="${TEL}">${PHONE}</a> so we can confirm the piece is on display and who will meet you.</li>
    <li>Bring the room measurements, and photos of the room if you have them.</li>
    <li>Use the checklist in the <a href="/wood-guide/#checklist">wood guide</a> to inspect the piece.</li>
    <li>You pay the showroom, not Nilambur Woods. See <a href="/how-it-works/">How it works</a>.</li>
  </ul>
  <p class="notice">Each showroom is an independent business. Nilambur Woods lists its furniture and introduces customers; the sale, invoice, warranty and delivery are between you and the showroom.</p>
</div></section>` + cta('showrooms', 'Not sure which showroom is nearer?', 'Tell us your area and we will suggest one.', "Hi, which showroom is nearest to me?");
  },
});

// ───────────────────────────── Delivery ─────────────────────────────
add({
  url: '/delivery/', title: 'Delivery and assembly',
  desc: 'How delivery works for furniture from Nilambur Woods partner showrooms: free delivery within 15 km of our partner showroom on goods above ₹14,999, with any extra work for your home quoted by phone.',
  build() {
    return hero('Delivery and assembly', 'Delivery and assembly', 'Delivery is free*. Here is what is included and what to tell us before it arrives.', [], FREE_NOTE) + `
<section class="section"><div class="container narrow">
  <h2>What you pay</h2>
  <div class="table-wrap"><table class="t">
    <thead><tr><th>Situation</th><th>Charge</th></tr></thead>
    <tbody>
      <tr><td>Delivery</td><td>Free*</td></tr>
      <tr><td>Dismantling and reassembly needed (for example a wardrobe that must go to an upper floor)</td><td>Call us and we will tell you before you buy</td></tr>
    </tbody></table></div>
  ${FREE_NOTE}
  <h2>Assembly</h2>
  <p>A carpenter supports assembly at your home. Tell us the floor, whether there is a lift, and the width of the stairs and doors, so we can say before you buy whether a piece will fit through.</p>
  <h2>How long it takes</h2>
  <p>Call us on +91 95679 74697 and we will give you the timing for the piece you want.</p>
  <h2>On the day</h2>
  <ul>
    <li>Check the piece against what you saw at the showroom before signing the delivery note.</li>
    <li>Note any scratch or damage on the delivery note and message us the same day.</li>
    <li>Delivery is arranged by the showroom ${todo('confirm who carries out delivery and who is responsible for damage in transit')}.</li>
  </ul>
  <h2>Where we deliver</h2>
  <p><strong>Thiruvananthapuram:</strong> our home base. Delivery is free*. Outside 15 km, or for smaller orders, call us on +91 95679 74697 and we will tell you the charge before you buy.</p>
  ${FREE_NOTE}
  <p><strong>${NEARBY}:</strong> we take on full apartment furnishing projects on request. Each one is planned case by case: call us with your flat and handover date, and we will tell you what we can do and the delivery cost.</p>
  <p>Call us on +91 95679 74697 to check your address.</p>
</div></section>` + cta('delivery', 'Want a delivery quote?', 'Send your area and the piece you are looking at.', "Hi, can you quote delivery to my address?");
  },
});

// ───────────────────────────── Warranty ─────────────────────────────
add({
  url: '/warranty/', title: 'Warranty and care',
  desc: 'What warranty covers, who handles a claim, and how to look after solid-wood furniture in Kerala\'s climate.',
  build() {
    return hero('Warranty and care', 'Warranty and care', 'Who stands behind a piece after you take it home, and how to keep it looking good.') + `
<section class="section"><div class="container narrow">
  <h2>Who handles a warranty claim</h2>
  <p>The sale is between you and the partner showroom, so warranty comes from the showroom. Nilambur Woods will help you reach the showroom and follow up if a claim is not answered. ${todo('confirm Nilambur Woods will follow up on claims, and how')}</p>
  <h2>What is covered</h2>
  <div class="table-wrap"><table class="t">
    <thead><tr><th>Partner</th><th>Covered</th><th>Period</th><th>Not covered</th></tr></thead>
    <tbody>
      <tr><td>Partner showrooms</td><td>${todo('written warranty terms')}</td><td>${todo('period')}</td><td>${todo('exclusions')}</td></tr>
    </tbody></table></div>
  <p>Ask for the warranty terms in writing on the invoice. Terms that exist only as a promise are hard to enforce later.</p>
  <h2>How to make a claim</h2>
  <ol>
    <li>Take clear photos of the problem and of the piece as a whole.</li>
    <li>Keep the invoice. Message us on WhatsApp with the photos and invoice number.</li>
    <li>${todo('claim steps and expected response time, from each partner')}</li>
  </ol>
  <h2>Looking after solid wood in Kerala</h2>
  <p>These are general care points for solid-wood furniture, not a warranty condition.</p>
  <ul>
    <li><strong>Humidity:</strong> wood swells in the monsoon and shrinks in the dry months. Keep furniture a little away from walls, and avoid damp floors and leaking windows.</li>
    <li><strong>Direct sun and heat:</strong> long exposure fades polish and can dry the wood. Use curtains or move the piece.</li>
    <li><strong>Cleaning:</strong> wipe with a soft dry or slightly damp cloth, then dry. Avoid soaking, and avoid harsh chemical cleaners.</li>
    <li><strong>Spills and heat marks:</strong> wipe spills at once and use coasters and mats under hot items.</li>
    <li><strong>Termites:</strong> keep storage areas dry and check the back and underside of pieces now and then. If you see fine powder or mud trails, call a pest-control service early.</li>
    <li><strong>Polish:</strong> ${todo('the polish or finish used by each partner and how often to refresh it')}</li>
  </ul>
  <p class="notice">Normal movement in solid wood, such as small seasonal gaps at joints, is not always a defect. Ask the showroom what to expect for the piece you are buying.</p>
</div></section>` + cta('warranty', 'Need help with a claim?', 'Send us the photos and the invoice number.', "Hi, I need help with a warranty claim.");
  },
});

// ───────────────────────────── FAQ ─────────────────────────────
const FAQ = [
  ['Do I pay online or in advance?', 'No. There is no online payment on this site. You see the piece at the showroom and pay there. Be careful of anyone asking for an advance in our name.'],
  ['Who do I pay?', 'The partner showroom. The invoice comes from the showroom. Nilambur Woods does not collect money from customers.'],
  ['Does it cost more because of Nilambur Woods?', `Nilambur Woods is paid a commission by the shop, not by you. ${todo('confirm that listed prices are the same as the showroom invoice price')}`],
  ['Is the furniture solid wood? Is it Nilambur teak?', 'Each listing says what the shop declares. A "Declared" tag means the shop told us and we have not checked. An "Inspected" tag means we saw the piece or the timber bill, and we note the date. We make no wood-origin claim without one of these. See the <a href="/wood-guide/">wood guide</a>.'],
  ['Can I see the piece before buying?', `Yes, that is the point. Call us first on <a href="${TEL}">${PHONE}</a> and we will arrange a visit to the partner showroom that has it. See <a href="/showrooms/">Partner showrooms</a>.`],
  ['How much is delivery?', `Delivery is free*. Call us if a piece needs dismantling or reassembly. See <a href="/delivery/">Delivery and assembly</a>.</p>${FREE_NOTE.slice(0, -'</p>'.length)}`],
  ['How long does delivery take?', 'Call us on +91 95679 74697 and we will give you the timing for the piece you want.'],
  ['Can I get a custom size or finish?', `${todo('each partner\'s policy on custom sizes and finishes, price impact and lead time')}`],
  ['What warranty do I get?', `Warranty comes from the showroom. ${todo('terms')} See <a href="/warranty/">Warranty and care</a>.`],
  ['Can I return or exchange a piece?', `${todo('partner policy on returns and exchanges for stock pieces and for made-to-order pieces')}`],
  ['What if something is damaged on delivery?', 'Note it on the delivery note, take photos, and message us the same day.'],
  ['Do you do whole-flat furnishing?', 'Yes, we are setting up packages for 1, 2 and 3 BHK flats. Call us for a quote. See <a href="/packages/">Flat packages</a>, or find your project under <a href="/furnishing/">New flats</a>.'],
  ['Do you work outside Thiruvananthapuram?', `Our showrooms and day-to-day work are in Thiruvananthapuram. For full apartment furnishing we also take projects in ${NEARBY}, case by case. Call us on +91 95679 74697.`],
  ['Who do I contact?', 'WhatsApp +91 95679 74697. It is the only number we use.'],
];
add({
  url: '/faq/', title: 'Frequently asked questions',
  schema: () => [{
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: FAQ.filter(([, a]) => !a.includes('class="todo"')).map(([q, a]) => ({
      '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) },
    })),
  }],
  desc: 'Answers on payment, delivery, wood, warranty, custom orders and returns for furniture from Nilambur Woods partner showrooms in Thiruvananthapuram.',
  build() {
    return hero('FAQ', 'Frequently asked questions', 'The questions people ask before they visit.') + `
<section class="section"><div class="container narrow">
${FAQ.map(([q, a]) => `  <details class="faq"><summary>${esc(q)}</summary><p>${a}</p></details>`).join('\n')}
</div></section>` + cta('faq', 'Question not here?', 'Ask on WhatsApp and we will add it.', "Hi, I have a question that isn't on the FAQ.");
  },
});

// ───────────────────────────── Wood guide ─────────────────────────────
add({
  url: '/wood-guide/', title: 'Wood guide: how to judge furniture before you buy',
  desc: 'A plain guide to solid wood, plywood, MDF and veneer, common furniture woods, what to check in a showroom and what to ask a seller.',
  build() {
    return hero('Wood guide', 'How to judge furniture before you buy', 'Plain words, no sales talk. Use it on any showroom floor, including ours.') + `
<section class="section"><div class="container narrow">
  <h2>Solid wood and engineered wood</h2>
  <ul>
    <li><strong>Solid wood:</strong> cut from a tree, with grain running through the whole piece. It can be sanded and repaired, and it moves a little with humidity.</li>
    <li><strong>Plywood:</strong> thin layers of wood glued crosswise. Strong and stable. Quality varies a lot by grade and glue.</li>
    <li><strong>MDF and particle board:</strong> wood fibres or chips pressed with glue. Smooth and cheaper, but weak against water and hard to repair. Fine for some interiors, a poor choice for damp areas.</li>
    <li><strong>Veneer:</strong> a thin slice of real wood glued on a base. It can look like solid wood. Ask what the base is.</li>
  </ul>
  <p>None of these is dishonest in itself. What matters is that the label matches what you are buying. A "solid wood" label on a veneered MDF board is the problem.</p>
  <h2>Common woods in Kerala furniture</h2>
  <p>General, widely known points only. We make no claim here about any specific piece. For a piece, see its tag: Declared or Inspected.</p>
  <div class="table-wrap"><table class="t">
    <thead><tr><th>Wood</th><th>What people value it for</th><th>Keep in mind</th></tr></thead>
    <tbody>
      <tr><td>Teak</td><td>Durable, stable, good natural resistance to moisture and insects.</td><td>Expensive. Grade, age and source vary, which is why a bill matters.</td></tr>
      <tr><td>Mahogany</td><td>Even grain, takes polish well.</td><td>"Mahogany" is sometimes used loosely for other woods. Ask for the species.</td></tr>
      <tr><td>Jackfruit (plavu)</td><td>Widely used in Kerala homes, works well for many pieces.</td><td>Needs good seasoning and treatment.</td></tr>
      <tr><td>Rubberwood</td><td>Plantation wood, affordable, takes finish well.</td><td>Needs proper treatment against insects and moisture. Fine indoors.</td></tr>
      <tr><td>Acacia, earleaf (Acacia auriculiformis)</td><td>Widely grown in Kerala. Hard and fairly heavy, with brown heartwood and a visible grain. Used for beds, tables and doors.</td><td>The pale outer wood (sapwood) is less durable than the brown heartwood. Needs proper drying, or it can crack.</td></tr>
      <tr><td>Acacia, mangium (Acacia mangium)</td><td>Fast-growing plantation wood. Lighter, easier to work and usually cheaper than earleaf acacia.</td><td>Softer and less durable than earleaf acacia. Needs treatment against insects and moisture.</td></tr>
      <tr><td>Acacia, babul (karuvelam, Acacia nilotica)</td><td>Very hard, heavy and tough. Used for frames and parts that take wear.</td><td>Hard to work and can split. Usually available only in smaller sizes.</td></tr>    </tbody></table></div>
  <p>"Acacia" on a label can mean any of these. Ask which acacia it is, and whether the piece is heartwood.</p>
  <p>${todo('which woods you actually list, and whether you hold timber bills, so this table can be cut to what you sell')}</p>
  <h2 id="checklist">What to check in the showroom</h2>
  <ol>
    <li><strong>Joints:</strong> look for dovetail or mortise-and-tenon joints in drawers and frames, not only nails, staples or glue.</li>
    <li><strong>Grain and colour:</strong> panels on the same piece should match reasonably. Odd patches can mean filler or a different wood.</li>
    <li><strong>Edges and underside:</strong> look where polish is thin. Edges show whether it is solid wood, veneer or laminate.</li>
    <li><strong>Drawers and doors:</strong> they should open smoothly and close flush. Check the runners and hinges.</li>
    <li><strong>Weight:</strong> a solid piece feels heavy. Lift a corner if you can.</li>
    <li><strong>Moisture and warping:</strong> look for bowed tops, gaps at joints and swollen edges.</li>
    <li><strong>Finish and smell:</strong> a strong chemical smell can mean a fresh coat covering something. Run a hand over the surface.</li>
  </ol>
  <h2>Questions to ask any seller</h2>
  <ul>
    <li>Which wood is it, exactly, and for which parts (frame, top, back, drawers)?</li>
    <li>Where does it come from, and is there a bill?</li>
    <li>Has the wood been seasoned?</li>
    <li>What warranty is there, in writing, and who repairs it?</li>
    <li>What is the repair or return policy?</li>
    <li>What is the delivery cost, and is assembly included?</li>
  </ul>
  <p>Open this page on your phone at the showroom. ${todo('a one-page printable version of the checklist')}</p>
  <h2>Declared and Inspected: how we label our listings</h2>
  ${DVI}
</div></section>` + cta('wood-guide', 'Want us to check a piece with you?', 'Send the listing and we will say what we know and what we have not checked.', "Hi, can you tell me what is verified about a listing?");
  },
});

// ───────────────────────────── Packages ─────────────────────────────
const PACKAGES = {
  1: { rooms: ['Living area', 'Bedroom', 'Dining corner'], items: ['Sofa or seating', 'TV unit or console', 'Bed with mattress option', 'Wardrobe', 'Dining table and chairs'] },
  2: { rooms: ['Living area', 'Master bedroom', 'Second bedroom', 'Dining area'], items: ['Sofa set and centre table', 'TV unit', 'Two beds', 'Two wardrobes', 'Dining table and chairs', 'Side tables'] },
  3: { rooms: ['Living area', 'Master bedroom', 'Two more bedrooms', 'Dining area'], items: ['Sofa set and centre table', 'TV unit', 'Three beds', 'Three wardrobes', 'Dining table and chairs', 'Side tables', 'Study or work table'] },
};
for (const n of [1, 2, 3]) {
  const p = PACKAGES[n];
  add({
    url: `/packages/${n}-bhk/`, title: `${n} BHK furniture package in Thiruvananthapuram`,
    desc: `A ${n} BHK furniture package for flats in Thiruvananthapuram: what is included and how to get a quote by phone.`,
    build() {
      return hero(`${n} BHK package`, `${n} BHK furniture package`, `Furnish a ${n} BHK flat from one list. Call us for a quote.`, ['<a href="/packages/">Flat packages</a>']) + `
<section class="section"><div class="container narrow">
  <p class="notice" style="margin-top:0">Draft: the room and item list below is a starting point to discuss with the partner. It is not an offer until the contents and price are confirmed. ${todo('the real package contents')}</p>
  <h2>What is in the package</h2>
  <p><strong>Rooms:</strong> ${p.rooms.join(', ')}.</p>
  <ul>${p.items.map(i => `<li>${i}</li>`).join('')}</ul>
  <p>${todo('for each item: wood or material, size, finish, and Declared or Inspected tag')}</p>
  <h2>Price</h2>
  <p>Call us on +91 95679 74697 for a quote. Delivery is free*.</p>
  ${FREE_NOTE}
  <h2>Lead time</h2>
  <p>Call us for the timing.</p>
  <h2>How it works</h2>
  <ol>
    <li>Call us on <a href="${TEL}">${PHONE}</a> with your flat type and project.</li>
    <li>Visit the partner showroom we arrange and see the pieces.</li>
    <li>Confirm the list and sizes, and pay at the showroom.</li>
    <li>Delivery and assembly are arranged by the showroom. See <a href="/delivery/">Delivery and assembly</a>.</li>
  </ol>
  <p>Looking at a specific project? Find it under <a href="/furnishing/">New flats</a>, or ask us on WhatsApp.</p>
  ${NEARBY_LINE}
</div></section>` + cta(`package-${n}bhk`, `Furnishing a ${n} BHK flat?`, 'Tell us the project and the handover month.', `Hi, I'm interested in the ${n} BHK package.`);
    },
  });
}
add({
  url: '/packages/', title: '1, 2 and 3 BHK furniture packages',
  desc: 'Furniture packages for 1, 2 and 3 BHK flats in Thiruvananthapuram from Nilambur Woods partner showrooms. Call for a quote.',
  build() {
    return hero('Flat packages', '1, 2 and 3 BHK furniture packages', 'Furnish the whole flat from one list instead of piece by piece. Choose the flat size, see what is in it, and call us for a quote.') + `
<section class="section"><div class="container">
  <div class="cards">
${[1, 2, 3].map(n => `    <div class="card"><h3>${n} BHK</h3><p>${PACKAGES[n].rooms.join(', ')}.</p><p>Price: call for a quote</p><div class="btn-row"><a class="btn ghost" href="/packages/${n}-bhk/">See the ${n} BHK package</a></div></div>`).join('\n')}
  </div>
  <p>Moving into a new flat? Find your project under <a href="/furnishing/">New flats</a>.</p>
  ${NEARBY_LINE}
  <p class="notice">Packages are being finalised with our partner showrooms. The contents on these pages are a starting point, not a final offer.</p>
</div></section>` + cta('packages', 'Not sure which package fits?', 'Tell us the flat size and your budget.', "Hi, which furniture package suits my flat?");
  },
});

// ───────────────────────────── Project pages ─────────────────────────────
// Flat types without the bracketed note, or '' when not confirmed.
const typesShort = pr => (!pr.listedTypes || pr.listedTypes.startsWith('Not confirmed')) ? '' : pr.listedTypes.split(' (')[0];
const CHECKLIST = `<h2 id="checklist">Handover checklist for a new flat</h2>
  <ol>
    <li>Measure every room, including door widths, lift size and stair width, so pieces can be carried in.</li>
    <li>Mark the position of power points, AC points, switches and any wall niches before choosing furniture.</li>
    <li>Check wall types. Hollow or thin walls need a different fixing method for wall-mounted units.</li>
    <li>Plan wardrobes and built-in storage first, then loose furniture around them.</li>
    <li>Check where doors and windows open, and leave room for them.</li>
    <li>Check floor levels and leaks before delivery, especially in the monsoon.</li>
    <li>Ask the builder or association about lift timings, delivery rules and any charge for moving in.</li>
  </ol>`;
const projects = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'projects.json'), 'utf8'));
for (const pr of projects) {
  add({
    url: `/furnishing/${pr.slug}/`,
    title: `Custom furnishing for ${pr.name} flat`,
    desc: `Furniture for flats at ${pr.name}, ${pr.area || pr.locality}${typesShort(pr) ? ` (${typesShort(pr)})` : ''}: furnishing notes, packages and partner showrooms. Not affiliated with the builder.`,
    noindex: !!pr.draft,
    draft: !!pr.draft,
    build() {
      const types = (pr.flatTypes || []).map(Number).filter(n => PACKAGES[n]);
      const ref = `project-${pr.slug}`;
      return hero('Custom furnishing', `Custom furnishing for ${pr.name} flat`,
        `Moving into ${esc(pr.name)}${pr.area ? ' in ' + esc(pr.area) : ''}? Notes for furnishing a flat here, and packages to start from.`, ['<a href="/furnishing/">New flats</a>']) + `
<section class="section"><div class="container narrow">
  ${pr.draft ? '<p class="callout"><strong>Draft page.</strong> Not indexed, not in the sitemap. Set "draft": false in data/projects.json after the details below are verified.</p>' : ''}
  <p class="notice" style="margin-top:0">Nilambur Woods is an independent furniture listing service. We are not affiliated with ${esc(pr.builder)} or ${esc(pr.name)}. The project name is used only to say where the flats are.</p>
  <h2>About ${esc(pr.name)}</h2>
  ${pr.about ? `<p>${esc(pr.about)}</p>` : ''}
  <p><strong>Area:</strong> ${esc(pr.area || pr.locality)}${pr.area ? ` <small>(K-RERA locality: ${esc(pr.locality)})</small>` : ''}</p>
  ${pr.listedTypes ? `<p><strong>Flat types:</strong> ${esc(pr.listedTypes)}<br><small>Source: ${esc(pr.typesSource)}</small></p>` : types.length ? `<p><strong>Flat types:</strong> ${types.map(n => n + ' BHK').join(', ')}</p>` : pr.draft ? `<p><strong>Flat types:</strong> ${todo('flat types')}</p>` : ''}
  <p><strong>Promoter (as registered):</strong> ${esc(pr.builder)}</p>
  ${pr.units ? `<p><strong>Size:</strong> ${esc(pr.units)}${pr.areaSqm ? `, about ${esc(pr.areaSqm)} sq m plot area` : ''} (from the K-RERA listing)</p>` : ''}
  <p><strong>Handover:</strong> ${esc(pr.handover || '')} ${pr.source ? `<br><small>Source: ${esc(pr.source)}</small>` : todo('source for the handover date')}</p>
  ${pr.tips && pr.tips.length ? `<h2>Furnishing notes for ${esc(pr.name)}</h2>
  <ul>${pr.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
  <h2>Packages for your flat</h2>
  <div class="cards">
  ${types.length ? types.map(n => `<div class="card"><h3>${n} BHK</h3><p>${PACKAGES[n].rooms.join(', ')}.</p><p>Price: call for a quote</p><div class="btn-row"><a class="btn ghost" href="/packages/${n}-bhk/">See the ${n} BHK package</a></div></div>`).join('') : '<div class="card"><h3>1, 2 and 3 BHK</h3><p>We have not confirmed which flat types this project has. See all packages and pick the one that matches your flat.</p><div class="btn-row"><a class="btn ghost" href="/packages/">See all packages</a></div></div>'}
  </div>
  ${types.length ? '<p>Packages shown match the flat types listed for this project. Yours is different? <a href="/packages/">See all packages</a>.</p>' : ''}
  <p>Before you order, go through our <a href="/furnishing/#checklist">handover checklist</a>. Call us a few weeks before handover so pieces are ready when you get the keys.</p>
  ${pr.draft ? `<h2>See real work</h2>
  <div class="photo-slot">Two or three delivered-home photos, with the owner's permission, no faces or private interiors ${todo('photos')}</div>` : ''}
  <p>You see every piece at a partner showroom and pay there; nothing is paid online. <a href="/how-it-works/">How it works</a>.</p>
  <div class="btn-row"><a class="btn wa" href="${wa(ref, `Hi, I'm furnishing a flat at ${pr.name}. Please share details.`)}" target="_blank" rel="noopener">${WA_SVG.replace('<svg', '<svg width="18" height="18"')} Message us about ${esc(pr.name)}</a></div>
</div></section>`;
    },
  });
}

// ───────────────────────────── Project index ─────────────────────────────
// Lists only published projects (draft: false), in projects.json order (registered completion date).
// While none are published the page shows a short message and stays noindex and out of the sitemap.
const published = projects.filter(pr => !pr.draft);
const monthYear = iso => iso ? new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }) : '';
add({
  url: '/furnishing/', title: 'Furnishing a new flat in Thiruvananthapuram',
  desc: 'Furniture for flats nearing handover in Thiruvananthapuram, project by project: packages, a handover checklist and partner showrooms. Nilambur Woods is not affiliated with any builder.',
  noindex: published.length === 0,
  draft: published.length === 0,
  build() {
    const list = published.length
      ? `<div class="cards">
${published.map(pr => `    <div class="card"><p class="eyebrow">${esc(pr.area || pr.locality.replace(/, Thiruvananthapuram$/, ''))}</p><h3>${esc(pr.name)}</h3><p>${typesShort(pr) ? esc(typesShort(pr)) + '. ' : ''}Registered completion: ${esc(monthYear(pr.handoverISO))}</p><div class="btn-row"><a class="btn ghost" href="/furnishing/${pr.slug}/">Furnishing for ${esc(pr.name)}</a></div></div>`).join('\n')}
  </div>
  <p class="notice">Completion dates are the dates registered with K-RERA. Builders can extend them. Nilambur Woods is not affiliated with any of these builders or projects; the names are used only to say where the flats are.</p>`
      : `<p>Project pages are being prepared. Tell us your project and handover month on WhatsApp and we will plan the furniture with you.</p>`;
    return hero('New flats', 'Furnishing a new flat', 'Getting the keys to a new flat soon? Find your project, see the packages and plan the furniture before handover.', ['<a href="/packages/">Flat packages</a>']) + `
<section class="section"><div class="container">
  ${list}
  ${CHECKLIST}
  <p>Your project is not listed? The <a href="/packages/">1, 2 and 3 BHK packages</a> work for any flat.</p>
  ${NEARBY_LINE}
</div></section>` + cta('furnishing-index', 'Furnishing a new flat?', 'Tell us the project and the handover month.', "Hi, I'm furnishing a new flat. Can you help?");
  },
});

// ───────────────────────────── Write files ─────────────────────────────
for (const pg of pages) {
  currentPage = pg.url;
  const body = pg.build();
  // Breadcrumb trail from the URL: Home > parent section (if any) > this page
  const parts = pg.url.split('/').filter(Boolean);
  const trail = [['Home', '/']];
  if (parts.length > 1) {
    const parent = pages.find(p => p.url === '/' + parts[0] + '/');
    if (parent) trail.push([parent.title, parent.url]);
  }
  trail.push([pg.title, pg.url]);
  const breadcrumb = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: trail.map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + u })),
  };
  const schema = [breadcrumb, ...(pg.schema ? pg.schema() : [])];
  const html = layout({ url: pg.url, title: pg.title, desc: pg.desc, body, noindex: pg.noindex, schema });
  const dir = path.join(__dirname, pg.url.replace(/^\//, ''));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
}

// sitemap.xml (home + all non-draft pages) and robots.txt
const urls = ['/', ...pages.filter(p => !p.draft).map(p => p.url)];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url>\n    <loc>${SITE}${u}</loc>\n    <changefreq>${u === '/' ? 'daily' : 'monthly'}</changefreq>\n    <priority>${u === '/' ? '1.0' : '0.7'}</priority>\n  </url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(__dirname, 'sitemap.xml'), sitemap, 'utf8');
fs.writeFileSync(path.join(__dirname, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`, 'utf8');

// llms.txt: a plain summary of the site for AI tools (https://llmstxt.org). Built from the page list so it stays in step.
const listed = pages.filter(p => !p.draft && !p.noindex);
const section = (heading, filter) => {
  const rows = listed.filter(filter).map(p => `- [${p.title}](${SITE}${p.url}): ${p.desc}`);
  return rows.length ? `## ${heading}\n\n${rows.join('\n')}\n` : '';
};
const llms = `# Nilambur Woods

> Nilambur Woods is an independent listing and introduction service for solid-wood furniture in Thiruvananthapuram (Trivandrum), Kerala, India. Customers browse furniture online, call +91 95679 74697, and we arrange a visit to the partner showroom that has the piece, or a home visit. The customer sees the piece in person and pays the showroom directly; nothing is paid online. Showrooms pay Nilambur Woods a commission, so customers are not charged by us.

- Phone and WhatsApp: +91 95679 74697 (the only number we use)
- Area: Thiruvananthapuram; full apartment furnishing also taken in ${NEARBY}, case by case
- Delivery: ${plain(FREE_DELIVERY_TEXT)}
- Prices: not listed online; call for a quote
- Furniture listings with photos: ${SITE}/#listings

${section('About and how it works', p => ['/about/', '/how-it-works/', '/showrooms/', '/delivery/', '/warranty/', '/faq/'].includes(p.url))}
${section('Guides', p => p.url === '/wood-guide/')}
${section('Flat packages', p => p.url.startsWith('/packages/'))}
${section('Furnishing for apartment projects', p => p.url.startsWith('/furnishing/'))}`;
fs.writeFileSync(path.join(__dirname, 'llms.txt'), llms.replace(/\n{3,}/g, '\n\n'), 'utf8');

console.log(`✅  Built ${pages.length} pages (${urls.length} in sitemap)`);
console.log(`⚠️   ${todoCount} "To confirm" placeholders still to fill:`);
for (const [p, c] of Object.entries(todosByPage)) console.log(`     ${String(c).padStart(2)}  ${p}`);
