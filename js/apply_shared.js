const fs = require('fs');
const path = require('path');

const BASE = 'c:/Users/Dell/Desktop/Tesla/';

// ── Each page: which nav link is active ────────────────────────
const PAGES = {
  'about.html':     'about',
  'faq.html':       'faq',
  'inventory.html': 'inventory',
  'privacy.html':   '',
  'terms.html':     '',
  'contact.html':   'contact',
};

// ── Head inject (Font Awesome + shared CSS + padding-top fix) ──
const HEAD_INJECT = `  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css"/>
  <link rel="stylesheet" href="css/style.css"/>
  <style>body { padding-top: 64px; }</style>`;

// ── Navbar builder ──────────────────────────────────────────────
// logo = <img> no SVG
function makeNavbar(activePage) {
  const items = [
    ['home',      'index.html',        'Home'],
    ['inventory', 'inventory.html',    'Inventory'],
    ['invest',    'index.html#invest', 'Invest'],
    ['plans',     'index.html#plans',  'Plans'],
    ['about',     'about.html',        'About'],
    ['faq',       'faq.html',          'FAQ'],
    ['contact',   'contact.html',      'Contact'],
  ];

  const links = items.map(([key, href, label]) => {
    const ac = key === activePage ? ' class="active"' : '';
    return `      <li><a href="${href}"${ac}>${label}</a></li>`;
  }).join('\n');

  const mobLinks = items.map(([key, href, label]) => {
    const ac = key === activePage ? ' class="active"' : '';
    return `    <a href="${href}"${ac}>${label}</a>`;
  }).join('\n');

  return `
  <!-- ═══ SHARED NAVBAR ═══ -->
  <nav class="navbar" id="navbar">
    <a href="index.html" class="nav-logo">
      <img src="assets/images/logo.png" alt="AppManageSphere" class="nav-logo-img"/>
      <span class="nav-logo-text">AppManageSphere</span>
    </a>

    <ul class="nav-links">
${links}
    </ul>

    <div class="nav-acts">
      <a href="#" class="btn-outline-sm">Login</a>
      <a href="#" class="btn-red-sm">Sign Up</a>
    </div>

    <button class="burger" id="burger" aria-label="Toggle menu">
      <span></span><span></span><span></span>
    </button>
  </nav>

  <div class="mob-nav" id="mobNav">
${mobLinks}
    <div class="mob-nav-btns">
      <a href="#" class="btn-outline-sm">Login</a>
      <a href="#" class="btn-red-sm">Sign Up</a>
    </div>
  </div>`;
}

// ── Shared footer ───────────────────────────────────────────────
const SHARED_FOOTER = `
  <!-- ═══ SHARED FOOTER ═══ -->
  <footer>
    <div class="ft-grid">
      <div class="ft-brand">
        <a href="index.html" class="nav-logo">
          <img src="assets/images/logo.png" alt="AppManageSphere" class="nav-logo-img"/>
          <span class="nav-logo-text">AppManageSphere</span>
        </a>
        <p>Your all-in-one investment platform for stocks, crypto, EVs, solar, and robotics.
           Trusted by investors in 89+ countries.</p>
        <div class="ft-socials">
          <a href="#" class="s-btn"><i class="fab fa-twitter"></i></a>
          <a href="#" class="s-btn"><i class="fab fa-telegram"></i></a>
          <a href="#" class="s-btn"><i class="fab fa-instagram"></i></a>
          <a href="#" class="s-btn"><i class="fab fa-linkedin-in"></i></a>
          <a href="#" class="s-btn"><i class="fab fa-youtube"></i></a>
        </div>
      </div>

      <div class="ft-col">
        <h4>Platform</h4>
        <ul>
          <li><a href="index.html#invest">Investments</a></li>
          <li><a href="index.html#invest">Stock Trading</a></li>
          <li><a href="#">Crypto Wallet</a></li>
          <li><a href="inventory.html">EV Marketplace</a></li>
          <li><a href="index.html#invest">Solar &amp; Energy</a></li>
          <li><a href="index.html#invest">Optimus Robotics</a></li>
        </ul>
      </div>

      <div class="ft-col">
        <h4>Company</h4>
        <ul>
          <li><a href="about.html">About Us</a></li>
          <li><a href="#">Careers</a></li>
          <li><a href="contact.html">Contact</a></li>
          <li><a href="#">Blog</a></li>
          <li><a href="faq.html">FAQ</a></li>
        </ul>
      </div>

      <div class="ft-col">
        <h4>Legal</h4>
        <ul>
          <li><a href="privacy.html">Privacy Policy</a></li>
          <li><a href="terms.html">Terms of Service</a></li>
          <li><a href="#">Risk Disclosure</a></li>
          <li><a href="#">AML Policy</a></li>
        </ul>
      </div>
    </div>

    <div class="ft-bottom">
      <span class="ft-copy">&copy; 2026 AppManageSphere. All rights reserved.</span>
      <span class="ft-risk"><strong>Risk Warning:</strong> Trading and investing involve
        significant risk. Past performance is not indicative of future results.
        Please read our full risk disclosure before committing any funds.</span>
    </div>
  </footer>

  <script src="js/main.js"></script>`;

// ── Patterns that identify old nav blocks in each page ─────────
const OLD_NAV_PATTERNS = [
  // About, faq, terms, privacy — use <header class="nav">
  /<header class="nav">[\s\S]*?<\/header>/,
  // Contact — uses <nav class="navbar"> with old classes
  /<nav class="navbar"[\s\S]*?<\/nav>\s*\n\s*<!-- Mobile nav -->\s*\n\s*<div class="mob-menu"[\s\S]*?<\/div>/,
  // Inventory — <header class="nav">
];

// ── Old footer patterns ─────────────────────────────────────────
const OLD_FOOTER_PATTERNS = [
  /<!-- FOOTER -->\s*\n\s*<footer>[\s\S]*?<\/footer>/,
  /<footer class="footer">[\s\S]*?<\/footer>/,
  /<!--\s*[=\s]*FOOTER[=\s]*-->\s*\n<footer>[\s\S]*?<\/footer>/,
  // fallback: bare footer with no preceding comment
  /<footer>[\s\S]*?<\/footer>/,
];

// ── Existing main.js script tag ─────────────────────────────────
const OLD_MAINJS = /<script src="js\/main\.js"><\/script>/g;

// ── Process each file ───────────────────────────────────────────
Object.entries(PAGES).forEach(([filename, activePage]) => {
  const filepath = BASE + filename;
  let html = fs.readFileSync(filepath, 'utf8');

  // 1. Remove existing Font Awesome link (we'll inject fresh)
  html = html.replace(/<link[^>]*font-awesome[^>]*\/>/gi, '');
  html = html.replace(/<link[^>]*font-awesome[^>]*>/gi, '');

  // 2. Remove existing css/style.css link
  html = html.replace(/<link[^>]*css\/style\.css[^>]*\/>/gi, '');
  html = html.replace(/<link[^>]*css\/style\.css[^>]*>/gi, '');

  // 3. Remove existing padding-top style
  html = html.replace(/\s*<style>body \{ padding-top: 64px; \}<\/style>/g, '');

  // 4. Remove existing main.js script tag
  html = html.replace(OLD_MAINJS, '');

  // 5. Inject head links before </head>
  html = html.replace('</head>', HEAD_INJECT + '\n</head>');

  // 6. Replace old navbar
  let navReplaced = false;
  for (const pat of OLD_NAV_PATTERNS) {
    if (pat.test(html)) {
      html = html.replace(pat, makeNavbar(activePage));
      navReplaced = true;
      break;
    }
  }
  if (!navReplaced) {
    console.warn(`  WARNING: no nav pattern matched in ${filename}`);
  }

  // Also strip leftover mobile menu blocks
  html = html.replace(/\s*<!-- Mobile nav -->\s*\n\s*<div class="mob-menu"[\s\S]*?<\/div>/, '');
  html = html.replace(/\s*<div class="mob-menu"[\s\S]*?<\/div>/, '');

  // 7. Replace old footer
  let footerReplaced = false;
  for (const pat of OLD_FOOTER_PATTERNS) {
    if (pat.test(html)) {
      html = html.replace(pat, SHARED_FOOTER);
      footerReplaced = true;
      break;
    }
  }
  // If inventory had no footer, add before </body>
  if (!footerReplaced) {
    html = html.replace('</body>', SHARED_FOOTER + '\n</body>');
    footerReplaced = true;
    console.log(`  ${filename}: no footer found — injected before </body>`);
  }

  // 8. Write back
  fs.writeFileSync(filepath, html, 'utf8');
  console.log(`  ${filename}: done`);
});

// ── Also update index.html logo to use <img> ───────────────────
let indexHtml = fs.readFileSync(BASE + 'index.html', 'utf8');

// Replace nav-logo SVG in navbar with img
indexHtml = indexHtml.replace(
  /<a href="index\.html" class="nav-logo">\s*<svg[\s\S]*?<\/svg>\s*<\/a>/,
  `<a href="index.html" class="nav-logo">
      <img src="assets/images/logo.png" alt="AppManageSphere" class="nav-logo-img"/>
      <span class="nav-logo-text">AppManageSphere</span>
    </a>`
);

// Replace footer brand logo SVG with img
indexHtml = indexHtml.replace(
  /<a href="index\.html" class="nav-logo">\s*<svg[\s\S]*?<\/svg>\s*<\/a>/,
  `<a href="index.html" class="nav-logo">
          <img src="assets/images/logo.png" alt="AppManageSphere" class="nav-logo-img"/>
          <span class="nav-logo-text">AppManageSphere</span>
        </a>`
);

fs.writeFileSync(BASE + 'index.html', indexHtml, 'utf8');
console.log('  index.html: logo updated');

console.log('\nAll pages updated successfully.');
