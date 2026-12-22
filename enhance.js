/* enhance.js — new look + extras for Hidden Bonding. Load AFTER games.js. No existing logic is changed. */
(() => {
const q = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; };

/* ---------- look ---------- */
const css = el('style');
css.textContent = `
:root{--a1:#6d4aff;--a2:#d6408f;--d1:#a995ff;--d2:#ff8cc6;--teal:var(--a1);--sel:color-mix(in srgb,var(--teal) 14%,var(--card))}
@media (prefers-color-scheme:dark){:root{--teal:var(--d1);--on:#140c2e}}
body{background:radial-gradient(70% 60% at 0 0,color-mix(in srgb,var(--a1) 28%,transparent),transparent),radial-gradient(70% 60% at 100% 100%,color-mix(in srgb,var(--a2) 28%,transparent),transparent),var(--bg)}
button{transition:transform .12s,filter .12s}button:active{transform:scale(.95)}
button.main,.msg.me,.badge,.av.me{background:linear-gradient(135deg,var(--teal),color-mix(in srgb,var(--teal) 45%,var(--a2)));border-color:transparent}
#join{background:transparent}#join h1{font-size:2.4rem;text-align:center}#join p{text-align:center}
#join input,#join>button:not(.tog):not(.link){border-radius:999px}
.app{box-shadow:0 20px 60px rgba(0,0,0,.18)}
#log{background-color:var(--panel);background-image:radial-gradient(color-mix(in srgb,var(--teal) 16%,transparent) 1.5px,transparent 1.5px);background-size:22px 22px}
.msg{box-shadow:0 2px 8px rgba(0,0,0,.07);cursor:pointer;flex:none}
.msg.new{animation:pop .25s ease-out}@keyframes pop{from{transform:translateY(8px) scale(.96);opacity:0}}
.msg.big{font-size:2.6rem;background:none;border-color:transparent;box-shadow:none;color:var(--ink)}
.q{display:block!important;font-size:.82rem!important;text-align:left!important;border-left:3px solid currentColor;padding:2px 8px;margin-bottom:4px}
.tool{border-radius:50%;width:42px;height:42px;padding:0;flex:none}
#text{border-radius:22px}
#mic.rec{background:#d4483b;color:#fff;animation:beat 1s infinite}@keyframes beat{50%{opacity:.6}}
#rbar,#sbar{display:flex;gap:8px;align-items:center;padding:6px 12px;border-top:1px solid var(--line);background:var(--card)}
#rbar span{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:var(--soft)}
#sbar input{flex:1;min-width:0;padding:6px 12px}
#mm,#th{position:fixed;z-index:20;display:flex;flex-wrap:wrap;gap:4px;padding:8px;background:var(--card);border:1px solid var(--line);border-radius:18px;box-shadow:0 10px 30px rgba(0,0,0,.3);max-width:280px}
#mm button{padding:6px 9px}
#th{right:12px;bottom:12px}#th button{width:34px;height:34px;padding:0;border-radius:50%;border:2px solid var(--card)}
.ice{display:flex;flex-direction:column;gap:8px;align-items:center}.ice button{font-weight:400;border-radius:999px;font-size:.9rem}
#log.blur>*{filter:blur(9px)}
.fly{position:fixed;bottom:-40px;font-size:2rem;pointer-events:none;z-index:25;animation:fly 2.4s ease-in forwards}@keyframes fly{to{transform:translateY(-105vh) rotate(25deg);opacity:0}}
@media (max-width:700px){footer{gap:3px;padding-inline:6px}.tool{width:36px;height:36px}#send{padding-inline:11px}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
document.head.append(css);

const log = q('log'), text = q('text'), footer = document.querySelector('footer');
const typed = () => text.dispatchEvent(new Event('input'));

/* ---------- themes ---------- */
const THEMES = [['#6d4aff','#d6408f','#a995ff','#ff8cc6'], ['#17695f','#2d7dd2','#4cc2ad','#7ab8ff'],
  ['#c2410c','#be185d','#ffa066','#ff85ad'], ['#1d4ed8','#7c3aed','#8ab4ff','#c4a1ff'], ['#3f6212','#0f766e','#a9d65c','#5ed6c4']];
const theme = i => ['--a1','--a2','--d1','--d2'].forEach((v, n) => document.documentElement.style.setProperty(v, (THEMES[i] || THEMES[0])[n]));
theme(+store('hb_theme') || 0);
let panel = null;
const themeBtn = el('button', '', '🎨 Theme');
themeBtn.onclick = e => {
  e.stopPropagation();
  if (panel) { panel.remove(); panel = null; return; }
  panel = el('div'); panel.id = 'th';
  THEMES.forEach((t, i) => { const b = el('button'); b.style.background = `linear-gradient(135deg,${t[0]},${t[1]})`; b.setAttribute('aria-label', 'Theme ' + (i + 1)); b.onclick = () => { theme(i); store('hb_theme', i); }; panel.append(b); });
  document.body.append(panel);
};
document.querySelector('.side-act').append(themeBtn);
themeBtn.style.marginTop = '6px';

/* ---------- reply, react, copy ---------- */
let reply = null, menu = null;
const rbar = el('div'), rtext = el('span'), rx = el('button', '', '✕');
rbar.id = 'rbar'; rbar.hidden = true; rbar.append(rtext, rx); footer.before(rbar);
const clearReply = () => { reply = null; rbar.hidden = true; };
rx.onclick = clearReply;
const addQuote = () => {
  if (!reply || !text.value.trim() || text.disabled) return;
  text.value = (reply + '\n' + text.value.trim()).slice(0, 800);
  clearReply();
};
// capture phase: runs before your own send handlers
document.addEventListener('click', e => { if (e.target.id === 'send') addQuote(); }, true);
document.addEventListener('keydown', e => {
  if (e.target === text && e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) addQuote();
}, true);

function quoteOf(m) {
  const c = m.cloneNode(true);
  const who = m.classList.contains('me') ? S.name : (c.querySelector(':scope>b') || q('hTitle')).textContent;
  c.querySelectorAll(':scope>b,:scope>span,:scope>div').forEach(x => x.remove());
  const t = c.textContent.replace(/\s+/g, ' ').trim() || 'Attachment';
  return '┃ ' + who + ': ' + (t.length > 60 ? t.slice(0, 60) + '…' : t);
}
const closeMenu = () => { if (menu) menu.remove(); menu = null; };
document.addEventListener('click', e => {
  if (panel && !panel.contains(e.target)) { panel.remove(); panel = null; }
  closeMenu();
  const m = e.target.closest('#log .msg');
  if (!m || e.target.closest('a,button,img,video,audio')) return;
  const quote = quoteOf(m), key = S.sel;
  menu = el('div'); menu.id = 'mm';
  ['❤️','😂','👍','😮','😢','🔥'].forEach(x => {
    const b = el('button', '', x);
    b.onclick = () => {   // a reaction is sent as a short reply
      if (S.sel !== key || text.disabled) return;
      const draft = text.value; reply = null; rbar.hidden = true;
      text.value = quote + '\n' + x; send(); text.value = draft;
    };
    menu.append(b);
  });
  const r = el('button', '', '↩ Reply'), c = el('button', '', '📋 Copy');
  r.onclick = () => { reply = quote; rtext.textContent = quote; rbar.hidden = false; text.focus(); };
  const copy = m.cloneNode(true);
  copy.querySelectorAll(':scope>b,:scope>span,:scope>div').forEach(x => x.remove());
  c.onclick = () => navigator.clipboard.writeText(copy.textContent);
  menu.append(r, c); document.body.append(menu);
  const box = m.getBoundingClientRect();
  menu.style.left = Math.max(8, Math.min(box.left, innerWidth - menu.offsetWidth - 8)) + 'px';
  menu.style.top = Math.max(8, box.top - menu.offsetHeight - 4) + 'px';
});

/* ---------- voice notes ---------- */
const mic = el('button', 'tool', '🎤'); mic.id = 'mic'; mic.title = 'Record a voice note'; mic.setAttribute('aria-label', mic.title);
q('clip').after(mic);
let rec = null, starting = false;
mic.onclick = async () => {
  if (rec) return rec.stop();
  if (starting || text.disabled || q('clip').disabled) return;
  starting = true;
  const key = S.sel;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const parts = [], r = rec = new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
    const stopLater = setTimeout(() => r.state === 'recording' && r.stop(), 120000);
    r.ondataavailable = e => parts.push(e.data);
    r.onstop = () => {
      clearTimeout(stopLater); stream.getTracks().forEach(t => t.stop());
      rec = null; mic.classList.remove('rec'); mic.textContent = '🎤';
      if (!S || S.sel !== key) { q('err').textContent = 'Voice note discarded because you changed chats.'; return; }
      const type = (r.mimeType || 'audio/webm').split(';')[0];
      attach(new File(parts, 'voice-note.' + (type.includes('mp4') ? 'm4a' : 'webm'), { type }));
    };
    r.start(); mic.classList.add('rec'); mic.textContent = '⏹';
  } catch (e) { rec = null; q('err').textContent = 'Allow microphone access to record a voice note.'; }
  starting = false;
};

/* ---------- search + privacy blur ---------- */
const sbar = el('div'), find = el('input');
sbar.id = 'sbar'; sbar.hidden = true; find.placeholder = 'Search this chat'; sbar.append(find); log.before(sbar);
const filter = () => { const v = sbar.hidden ? '' : find.value.toLowerCase(); log.querySelectorAll('.msg').forEach(m => m.hidden = !!v && !m.textContent.toLowerCase().includes(v)); };
find.oninput = filter;
const tool = (label, icon, fn) => { const b = el('button', '', icon); b.title = label; b.setAttribute('aria-label', label); b.onclick = fn; q('voice').before(b); };
tool('Search chat', '🔍', () => { sbar.hidden = !sbar.hidden; find.value = ''; filter(); if (!sbar.hidden) find.focus(); });
tool('Hide messages from people nearby', '🙈', () => log.classList.toggle('blur'));

/* ---------- icebreakers, big emoji, effects ---------- */
const ICE = ['Would you rather travel to the past or the future? ⏳', 'Two truths and a lie. You go first! 🤥', 'What song are you playing on repeat? 🎧',
  'Describe your day in 3 emojis ✨', 'Chai or coffee? Defend your answer ☕', 'What is a small thing that made you smile today? 😊'];
const FX = { '🎉': '🎉', '🎊': '🎊', '❤️': '❤️', '🎂': '🎂', '🔥': '🔥', 'happy birthday': '🎈', 'congratulations': '🎊', 'love you': '💖' };
const seen = {};
function burst(icon) {
  for (let i = 0; i < 16; i++) {
    const f = el('div', 'fly', icon);
    f.style.left = Math.random() * 95 + 'vw'; f.style.animationDelay = Math.random() * .8 + 's';
    document.body.append(f); setTimeout(() => f.remove(), 3500);
  }
}
new MutationObserver(() => {
  closeMenu();
  const msgs = log.querySelectorAll('.msg');
  msgs.forEach(m => {
    const n = [...m.childNodes].find(x => x.nodeType === 3 && x.textContent.startsWith('┃ '));
    if (n) {
      const i = n.textContent.indexOf('\n');
      if (i > 0) { const s = el('span', 'q', n.textContent.slice(2, i)); n.textContent = n.textContent.slice(i + 1); n.before(s); }
    }
    const body = [...m.childNodes].filter(x => x.nodeType === 3).map(x => x.textContent).join('').trim();
    if (/^(\p{Extended_Pictographic}|\uFE0F|\u200D){1,8}$/u.test(body) && !m.querySelector('.q,div')) m.classList.add('big');
  });
  const key = S && S.sel;
  if (!key) return;
  const list = (S.chats[key] || []).filter(m => !m.sys), last = list[list.length - 1], t = last ? last.t : 0;
  if (seen[key] !== undefined && t > seen[key] && msgs.length) {
    msgs[msgs.length - 1].classList.add('new');
    const low = String(last.text).split('\n').pop().toLowerCase();
    const hit = Object.keys(FX).find(k => low.includes(k));
    if (hit) burst(FX[hit]);
  }
  seen[key] = Math.max(t, seen[key] || 0);
  if (!list.length && !text.disabled && !log.querySelector('.ice')) {
    const box = el('div', 'ice');
    [...ICE].sort(() => Math.random() - .5).slice(0, 3).forEach(s => { const b = el('button', '', s); b.onclick = () => { text.value = s; typed(); text.focus(); }; box.append(b); });
    log.append(box);
  }
  filter();
}).observe(log, { childList: true });

// A reply or search belongs to one chat only
let openKey = null;
new MutationObserver(() => {
  const k = S && S.sel;
  if (k !== openKey) { openKey = k; clearReply(); sbar.hidden = true; find.value = ''; filter(); }
}).observe(q('hTitle'), { childList: true });
})();

/* ---------- calls with Google Meet (needs meetLink in Code.gs) ---------- */
(() => {
  ['voice', 'video'].forEach(id => {
    const btn = document.getElementById(id);
    let busy = false;
    btn.href = '#'; btn.removeAttribute('target');
    btn.onclick = async e => {
      e.preventDefault();
      const err = document.getElementById('err'), to = targetId(), key = S && S.sel;
      if (busy) return;
      if (!to || !canSend()) { err.textContent = 'Open a chat with someone who is in the room first.'; return; }
      busy = true;
      const tab = window.open('', '_blank');   // opened now so the browser does not block it
      if (tab) { tab.opener = null; tab.document.body.textContent = 'Creating your Google Meet…'; }
      try {
        const link = await call('meetLink', S.code, S.id);
        await sendTo(key, to, (id === 'voice' ? '📞 Voice call (keep camera off): ' : '📹 Video call: ') + link);
        listSig = ''; renderList(); if (key === S.sel) renderChat();
        if (tab) tab.location.href = link;
      } catch (x) {
        if (tab) tab.close();
        err.textContent = 'Call not started. ' + clean(x);
      }
      busy = false;
    };
  });
})();
