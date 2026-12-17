// verklein.js — bouwsel verkleinen voor YouTube (grens 524.288 bytes): per <script> terser, per <style> csso zonder herstructureren.
// Gebruik: node verklein.js <in.html> <uit.html>
// v066: terser comprimeert nu ook (compress) en geeft lokale namen een korte naam (mangle). Globale namen blijven precies hetzelfde (toplevel: uit),
// want alle scripts delen één globale scope. pure_getters uit: 'void el.offsetWidth' (opnieuw indelen vóór een overgang) blijft staan.
// Scheelt ongeveer 47 kB (9%); het spel laadt en start daardoor ook iets sneller.
const fs = require('fs'), { minify } = require('terser'), csso = require('csso');
(async () => {
  const [,, inn, uit] = process.argv; let h = fs.readFileSync(inn, 'utf8'); const delen = []; let pos = 0;
  const re = /(<script\b[^>]*>)([\s\S]*?)(<\/script>)|(<style\b[^>]*>)([\s\S]*?)(<\/style>)/g; let m;
  while ((m = re.exec(h))) {
    delen.push(h.slice(pos, m.index));
    if (m[1]) { const open = m[1]; let code = m[2];
      if (/type=["']?(module|application\/json|text\/plain)/.test(open) || /\bsrc=/.test(open) || !code.trim()) delen.push(m[0]);
      else { const r = await minify(code, { compress: { pure_getters: false, keep_fargs: true, passes: 1 }, mangle: { toplevel: false }, toplevel: false, format: { comments: false, ascii_only: false, semicolons: true }, ecma: 2020 }); delen.push(open + r.code + m[3]); } }
    else { const r = csso.minify(m[5], { restructure: false, comments: false }); delen.push(m[4] + r.css + m[6]); }
    pos = re.lastIndex; }
  delen.push(h.slice(pos)); const out = delen.join('');
  fs.writeFileSync(uit, out); console.log('verkleind', Buffer.byteLength(h), '->', Buffer.byteLength(out), 'bytes');
})().catch(e => { console.error('FOUT', e.message); process.exit(1); });
