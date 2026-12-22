// /* enhance.js — new look + extras for Hidden Bonding. Load AFTER games.js. No existing logic is changed. */
// (() => {
// const q = id => document.getElementById(id);
// const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
// const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; };

// /* ---------- look ---------- */
// const css = el('style');
// css.textContent = `
// :root{--a1:#6d4aff;--a2:#d6408f;--d1:#a995ff;--d2:#ff8cc6;--teal:var(--a1);--sel:color-mix(in srgb,var(--teal) 14%,var(--card))}
// @media (prefers-color-scheme:dark){:root{--teal:var(--d1);--on:#140c2e}}
// body{background:radial-gradient(70% 60% at 0 0,color-mix(in srgb,var(--a1) 28%,transparent),transparent),radial-gradient(70% 60% at 100% 100%,color-mix(in srgb,var(--a2) 28%,transparent),transparent),var(--bg)}
// button{transition:transform .12s,filter .12s}button:active{transform:scale(.95)}
// button.main,.msg.me,.badge,.av.me{background:linear-gradient(135deg,var(--teal),color-mix(in srgb,var(--teal) 45%,var(--a2)));border-color:transparent}
// #join{background:transparent}#join h1{font-size:2.4rem;text-align:center}#join p{text-align:center}
// #join input,#join>button:not(.tog):not(.link){border-radius:999px}
// .app{box-shadow:0 20px 60px rgba(0,0,0,.18)}
// #log{background-color:var(--panel);background-image:radial-gradient(color-mix(in srgb,var(--teal) 16%,transparent) 1.5px,transparent 1.5px);background-size:22px 22px}
// .msg{box-shadow:0 2px 8px rgba(0,0,0,.07);cursor:pointer;flex:none}
// .msg.new{animation:pop .25s ease-out}@keyframes pop{from{transform:translateY(8px) scale(.96);opacity:0}}
// .msg.big{font-size:2.6rem;background:none;border-color:transparent;box-shadow:none;color:var(--ink)}
// .q{display:block!important;font-size:.82rem!important;text-align:left!important;border-left:3px solid currentColor;padding:2px 8px;margin-bottom:4px}
// .tool{border-radius:50%;width:42px;height:42px;padding:0;flex:none}
// #text{border-radius:22px}
// #mic.rec{background:#d4483b;color:#fff;animation:beat 1s infinite}@keyframes beat{50%{opacity:.6}}
// #rbar,#sbar{display:flex;gap:8px;align-items:center;padding:6px 12px;border-top:1px solid var(--line);background:var(--card)}
// #rbar span{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:var(--soft)}
// #sbar input{flex:1;min-width:0;padding:6px 12px}
// #mm,#th{position:fixed;z-index:20;display:flex;flex-wrap:wrap;gap:4px;padding:8px;background:var(--card);border:1px solid var(--line);border-radius:18px;box-shadow:0 10px 30px rgba(0,0,0,.3);max-width:280px}
// #mm button{padding:6px 9px}
// #th{right:12px;bottom:12px}#th button{width:34px;height:34px;padding:0;border-radius:50%;border:2px solid var(--card)}
// .ice{display:flex;flex-direction:column;gap:8px;align-items:center}.ice button{font-weight:400;border-radius:999px;font-size:.9rem}
// #log.blur>*{filter:blur(9px)}
// .fly{position:fixed;bottom:-40px;font-size:2rem;pointer-events:none;z-index:25;animation:fly 2.4s ease-in forwards}@keyframes fly{to{transform:translateY(-105vh) rotate(25deg);opacity:0}}
// @media (max-width:700px){footer{gap:3px;padding-inline:6px}.tool{width:36px;height:36px}#send{padding-inline:11px}}
// @media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
// document.head.append(css);

// const log = q('log'), text = q('text'), footer = document.querySelector('footer');
// const typed = () => text.dispatchEvent(new Event('input'));

// /* ---------- themes ---------- */
// const THEMES = [['#6d4aff','#d6408f','#a995ff','#ff8cc6'], ['#17695f','#2d7dd2','#4cc2ad','#7ab8ff'],
//   ['#c2410c','#be185d','#ffa066','#ff85ad'], ['#1d4ed8','#7c3aed','#8ab4ff','#c4a1ff'], ['#3f6212','#0f766e','#a9d65c','#5ed6c4']];
// const theme = i => ['--a1','--a2','--d1','--d2'].forEach((v, n) => document.documentElement.style.setProperty(v, (THEMES[i] || THEMES[0])[n]));
// theme(+store('hb_theme') || 0);
// let panel = null;
// const themeBtn = el('button', '', '🎨 Theme');
// themeBtn.onclick = e => {
//   e.stopPropagation();
//   if (panel) { panel.remove(); panel = null; return; }
//   panel = el('div'); panel.id = 'th';
//   THEMES.forEach((t, i) => { const b = el('button'); b.style.background = `linear-gradient(135deg,${t[0]},${t[1]})`; b.setAttribute('aria-label', 'Theme ' + (i + 1)); b.onclick = () => { theme(i); store('hb_theme', i); }; panel.append(b); });
//   document.body.append(panel);
// };
// document.querySelector('.side-act').append(themeBtn);
// themeBtn.style.marginTop = '6px';

// /* ---------- reply, react, copy ---------- */
// let reply = null, menu = null;
// const rbar = el('div'), rtext = el('span'), rx = el('button', '', '✕');
// rbar.id = 'rbar'; rbar.hidden = true; rbar.append(rtext, rx); footer.before(rbar);
// const clearReply = () => { reply = null; rbar.hidden = true; };
// rx.onclick = clearReply;
// const addQuote = () => {
//   if (!reply || !text.value.trim() || text.disabled) return;
//   text.value = (reply + '\n' + text.value.trim()).slice(0, 800);
//   clearReply();
// };
// // capture phase: runs before your own send handlers
// document.addEventListener('click', e => { if (e.target.id === 'send') addQuote(); }, true);
// document.addEventListener('keydown', e => {
//   if (e.target === text && e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) addQuote();
// }, true);

// function quoteOf(m) {
//   const c = m.cloneNode(true);
//   const who = m.classList.contains('me') ? S.name : (c.querySelector(':scope>b') || q('hTitle')).textContent;
//   c.querySelectorAll(':scope>b,:scope>span,:scope>div').forEach(x => x.remove());
//   const t = c.textContent.replace(/\s+/g, ' ').trim() || 'Attachment';
//   return '┃ ' + who + ': ' + (t.length > 60 ? t.slice(0, 60) + '…' : t);
// }
// const closeMenu = () => { if (menu) menu.remove(); menu = null; };
// document.addEventListener('click', e => {
//   if (panel && !panel.contains(e.target)) { panel.remove(); panel = null; }
//   closeMenu();
//   const m = e.target.closest('#log .msg');
//   if (!m || e.target.closest('a,button,img,video,audio')) return;
//   const quote = quoteOf(m), key = S.sel;
//   menu = el('div'); menu.id = 'mm';
//   ['❤️','😂','👍','😮','😢','🔥'].forEach(x => {
//     const b = el('button', '', x);
//     b.onclick = () => {   // a reaction is sent as a short reply
//       if (S.sel !== key || text.disabled) return;
//       const draft = text.value; reply = null; rbar.hidden = true;
//       text.value = quote + '\n' + x; send(); text.value = draft;
//     };
//     menu.append(b);
//   });
//   const r = el('button', '', '↩ Reply'), c = el('button', '', '📋 Copy');
//   r.onclick = () => { reply = quote; rtext.textContent = quote; rbar.hidden = false; text.focus(); };
//   const copy = m.cloneNode(true);
//   copy.querySelectorAll(':scope>b,:scope>span,:scope>div').forEach(x => x.remove());
//   c.onclick = () => navigator.clipboard.writeText(copy.textContent);
//   menu.append(r, c); document.body.append(menu);
//   const box = m.getBoundingClientRect();
//   menu.style.left = Math.max(8, Math.min(box.left, innerWidth - menu.offsetWidth - 8)) + 'px';
//   menu.style.top = Math.max(8, box.top - menu.offsetHeight - 4) + 'px';
// });

// /* ---------- voice notes ---------- */
// const mic = el('button', 'tool', '🎤'); mic.id = 'mic'; mic.title = 'Record a voice note'; mic.setAttribute('aria-label', mic.title);
// q('clip').after(mic);
// let rec = null, starting = false;
// mic.onclick = async () => {
//   if (rec) return rec.stop();
//   if (starting || text.disabled || q('clip').disabled) return;
//   starting = true;
//   const key = S.sel;
//   try {
//     const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
//     const parts = [], r = rec = new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
//     const stopLater = setTimeout(() => r.state === 'recording' && r.stop(), 120000);
//     r.ondataavailable = e => parts.push(e.data);
//     r.onstop = () => {
//       clearTimeout(stopLater); stream.getTracks().forEach(t => t.stop());
//       rec = null; mic.classList.remove('rec'); mic.textContent = '🎤';
//       if (!S || S.sel !== key) { q('err').textContent = 'Voice note discarded because you changed chats.'; return; }
//       const type = (r.mimeType || 'audio/webm').split(';')[0];
//       attach(new File(parts, 'voice-note.' + (type.includes('mp4') ? 'm4a' : 'webm'), { type }));
//     };
//     r.start(); mic.classList.add('rec'); mic.textContent = '⏹';
//   } catch (e) { rec = null; q('err').textContent = 'Allow microphone access to record a voice note.'; }
//   starting = false;
// };

// /* ---------- search + privacy blur ---------- */
// const sbar = el('div'), find = el('input');
// sbar.id = 'sbar'; sbar.hidden = true; find.placeholder = 'Search this chat'; sbar.append(find); log.before(sbar);
// const filter = () => { const v = sbar.hidden ? '' : find.value.toLowerCase(); log.querySelectorAll('.msg').forEach(m => m.hidden = !!v && !m.textContent.toLowerCase().includes(v)); };
// find.oninput = filter;
// const tool = (label, icon, fn) => { const b = el('button', '', icon); b.title = label; b.setAttribute('aria-label', label); b.onclick = fn; q('voice').before(b); };
// tool('Search chat', '🔍', () => { sbar.hidden = !sbar.hidden; find.value = ''; filter(); if (!sbar.hidden) find.focus(); });
// tool('Hide messages from people nearby', '🙈', () => log.classList.toggle('blur'));

// /* ---------- icebreakers, big emoji, effects ---------- */
// const ICE = ['Would you rather travel to the past or the future? ⏳', 'Two truths and a lie. You go first! 🤥', 'What song are you playing on repeat? 🎧',
//   'Describe your day in 3 emojis ✨', 'Chai or coffee? Defend your answer ☕', 'What is a small thing that made you smile today? 😊'];
// const FX = { '🎉': '🎉', '🎊': '🎊', '❤️': '❤️', '🎂': '🎂', '🔥': '🔥', 'happy birthday': '🎈', 'congratulations': '🎊', 'love you': '💖' };
// const seen = {};
// function burst(icon) {
//   for (let i = 0; i < 16; i++) {
//     const f = el('div', 'fly', icon);
//     f.style.left = Math.random() * 95 + 'vw'; f.style.animationDelay = Math.random() * .8 + 's';
//     document.body.append(f); setTimeout(() => f.remove(), 3500);
//   }
// }
// new MutationObserver(() => {
//   closeMenu();
//   const msgs = log.querySelectorAll('.msg');
//   msgs.forEach(m => {
//     const n = [...m.childNodes].find(x => x.nodeType === 3 && x.textContent.startsWith('┃ '));
//     if (n) {
//       const i = n.textContent.indexOf('\n');
//       if (i > 0) { const s = el('span', 'q', n.textContent.slice(2, i)); n.textContent = n.textContent.slice(i + 1); n.before(s); }
//     }
//     const body = [...m.childNodes].filter(x => x.nodeType === 3).map(x => x.textContent).join('').trim();
//     if (/^(\p{Extended_Pictographic}|\uFE0F|\u200D){1,8}$/u.test(body) && !m.querySelector('.q,div')) m.classList.add('big');
//   });
//   const key = S && S.sel;
//   if (!key) return;
//   const list = (S.chats[key] || []).filter(m => !m.sys), last = list[list.length - 1], t = last ? last.t : 0;
//   if (seen[key] !== undefined && t > seen[key] && msgs.length) {
//     msgs[msgs.length - 1].classList.add('new');
//     const low = String(last.text).split('\n').pop().toLowerCase();
//     const hit = Object.keys(FX).find(k => low.includes(k));
//     if (hit) burst(FX[hit]);
//   }
//   seen[key] = Math.max(t, seen[key] || 0);
//   if (!list.length && !text.disabled && !log.querySelector('.ice')) {
//     const box = el('div', 'ice');
//     [...ICE].sort(() => Math.random() - .5).slice(0, 3).forEach(s => { const b = el('button', '', s); b.onclick = () => { text.value = s; typed(); text.focus(); }; box.append(b); });
//     log.append(box);
//   }
//   filter();
// }).observe(log, { childList: true });

// // A reply or search belongs to one chat only
// let openKey = null;
// new MutationObserver(() => {
//   const k = S && S.sel;
//   if (k !== openKey) { openKey = k; clearReply(); sbar.hidden = true; find.value = ''; filter(); }
// }).observe(q('hTitle'), { childList: true });
// })();

// /* ---------- calls with Google Meet (needs meetLink in Code.gs) ---------- */
// (() => {
//   ['voice', 'video'].forEach(id => {
//     const btn = document.getElementById(id);
//     let busy = false;
//     btn.href = '#'; btn.removeAttribute('target');
//     btn.onclick = async e => {
//       e.preventDefault();
//       const err = document.getElementById('err'), to = targetId(), key = S && S.sel;
//       if (busy) return;
//       if (!to || !canSend()) { err.textContent = 'Open a chat with someone who is in the room first.'; return; }
//       busy = true;
//       const tab = window.open('', '_blank');   // opened now so the browser does not block it
//       if (tab) { tab.opener = null; tab.document.body.textContent = 'Creating your Google Meet…'; }
//       try {
//         const link = await call('meetLink', S.code, S.id);
//         await sendTo(key, to, (id === 'voice' ? '📞 Voice call (keep camera off): ' : '📹 Video call: ') + link);
//         listSig = ''; renderList(); if (key === S.sel) renderChat();
//         if (tab) tab.location.href = link;
//       } catch (x) {
//         if (tab) tab.close();
//         err.textContent = 'Call not started. ' + clean(x);
//       }
//       busy = false;
//     };
//   });
// })();


//----------------------------------222222222222222222222222222222----------------------------

// /* enhance.js — new look + extras for Hidden Bonding. Load AFTER games.js. No existing logic is changed. */
// (() => {
// const q = id => document.getElementById(id);
// const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
// const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; };

// /* ---------- look ---------- */
// const css = el('style');
// css.textContent = `
// :root{--a1:#6d4aff;--a2:#d6408f;--d1:#a995ff;--d2:#ff8cc6;--teal:var(--a1);--sel:color-mix(in srgb,var(--teal) 14%,var(--card))}
// @media (prefers-color-scheme:dark){:root{--teal:var(--d1);--on:#140c2e}}
// body{background:radial-gradient(70% 60% at 0 0,color-mix(in srgb,var(--a1) 28%,transparent),transparent),radial-gradient(70% 60% at 100% 100%,color-mix(in srgb,var(--a2) 28%,transparent),transparent),var(--bg)}
// button{transition:transform .12s,filter .12s}button:active{transform:scale(.95)}
// button.main,.msg.me,.badge,.av.me{background:linear-gradient(135deg,var(--teal),color-mix(in srgb,var(--teal) 45%,var(--a2)));border-color:transparent}
// #join{background:transparent}#join h1{font-size:2.4rem;text-align:center}#join p{text-align:center}
// #join input,#join>button:not(.tog):not(.link){border-radius:999px}
// .app{box-shadow:0 20px 60px rgba(0,0,0,.18)}
// #log{background-color:var(--panel);background-image:radial-gradient(color-mix(in srgb,var(--teal) 16%,transparent) 1.5px,transparent 1.5px);background-size:22px 22px}
// .msg{box-shadow:0 2px 8px rgba(0,0,0,.07);cursor:pointer;flex:none}
// .msg.new{animation:pop .25s ease-out}@keyframes pop{from{transform:translateY(8px) scale(.96);opacity:0}}
// .msg.big{font-size:2.6rem;background:none;border-color:transparent;box-shadow:none;color:var(--ink)}
// .q{display:block!important;font-size:.82rem!important;text-align:left!important;border-left:3px solid currentColor;padding:2px 8px;margin-bottom:4px}
// .tool{border-radius:50%;width:42px;height:42px;padding:0;flex:none}
// #text{border-radius:22px}
// #mic.rec{background:#d4483b;color:#fff;animation:beat 1s infinite}@keyframes beat{50%{opacity:.6}}
// #rbar,#sbar{display:flex;gap:8px;align-items:center;padding:6px 12px;border-top:1px solid var(--line);background:var(--card)}
// #rbar span{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:var(--soft)}
// #sbar input{flex:1;min-width:0;padding:6px 12px}
// #mm,#th{position:fixed;z-index:20;display:flex;flex-wrap:wrap;gap:4px;padding:8px;background:var(--card);border:1px solid var(--line);border-radius:18px;box-shadow:0 10px 30px rgba(0,0,0,.3);max-width:280px}
// #mm button{padding:6px 9px}
// #th{right:12px;bottom:12px}#th button{width:34px;height:34px;padding:0;border-radius:50%;border:2px solid var(--card)}
// .ice{display:flex;flex-direction:column;gap:8px;align-items:center}.ice button{font-weight:400;border-radius:999px;font-size:.9rem}
// #log.blur>*{filter:blur(9px)}
// .fly{position:fixed;bottom:-40px;font-size:2rem;pointer-events:none;z-index:25;animation:fly 2.4s ease-in forwards}@keyframes fly{to{transform:translateY(-105vh) rotate(25deg);opacity:0}}
// @media (max-width:700px){footer{gap:3px;padding-inline:6px}.tool{width:36px;height:36px}#send{padding-inline:11px}}
// @media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
// document.head.append(css);

// const log = q('log'), text = q('text'), footer = document.querySelector('footer');
// const typed = () => text.dispatchEvent(new Event('input'));

// /* ---------- themes ---------- */
// const THEMES = [['#6d4aff','#d6408f','#a995ff','#ff8cc6'], ['#17695f','#2d7dd2','#4cc2ad','#7ab8ff'],
//   ['#c2410c','#be185d','#ffa066','#ff85ad'], ['#1d4ed8','#7c3aed','#8ab4ff','#c4a1ff'], ['#3f6212','#0f766e','#a9d65c','#5ed6c4']];
// const theme = i => ['--a1','--a2','--d1','--d2'].forEach((v, n) => document.documentElement.style.setProperty(v, (THEMES[i] || THEMES[0])[n]));
// theme(+store('hb_theme') || 0);
// let panel = null;
// const themeBtn = el('button', '', '🎨 Theme');
// themeBtn.onclick = e => {
//   e.stopPropagation();
//   if (panel) { panel.remove(); panel = null; return; }
//   panel = el('div'); panel.id = 'th';
//   THEMES.forEach((t, i) => { const b = el('button'); b.style.background = `linear-gradient(135deg,${t[0]},${t[1]})`; b.setAttribute('aria-label', 'Theme ' + (i + 1)); b.onclick = () => { theme(i); store('hb_theme', i); }; panel.append(b); });
//   document.body.append(panel);
// };
// document.querySelector('.side-act').append(themeBtn);
// themeBtn.style.marginTop = '6px';

// /* ---------- reply, react, copy ---------- */
// let reply = null, menu = null;
// const rbar = el('div'), rtext = el('span'), rx = el('button', '', '✕');
// rbar.id = 'rbar'; rbar.hidden = true; rbar.append(rtext, rx); footer.before(rbar);
// const clearReply = () => { reply = null; rbar.hidden = true; };
// rx.onclick = clearReply;
// const addQuote = () => {
//   if (!reply || !text.value.trim() || text.disabled) return;
//   text.value = (reply + '\n' + text.value.trim()).slice(0, 800);
//   clearReply();
// };
// // capture phase: runs before your own send handlers
// document.addEventListener('click', e => { if (e.target.id === 'send') addQuote(); }, true);
// document.addEventListener('keydown', e => {
//   if (e.target === text && e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) addQuote();
// }, true);

// function quoteOf(m) {
//   const c = m.cloneNode(true);
//   const who = m.classList.contains('me') ? S.name : (c.querySelector(':scope>b') || q('hTitle')).textContent;
//   c.querySelectorAll(':scope>b,:scope>span,:scope>div').forEach(x => x.remove());
//   const t = c.textContent.replace(/\s+/g, ' ').trim() || 'Attachment';
//   return '┃ ' + who + ': ' + (t.length > 60 ? t.slice(0, 60) + '…' : t);
// }
// const closeMenu = () => { if (menu) menu.remove(); menu = null; };
// document.addEventListener('click', e => {
//   if (panel && !panel.contains(e.target)) { panel.remove(); panel = null; }
//   closeMenu();
//   const m = e.target.closest('#log .msg');
//   if (!m || e.target.closest('a,button,img,video,audio')) return;
//   const quote = quoteOf(m), key = S.sel;
//   menu = el('div'); menu.id = 'mm';
//   ['❤️','😂','👍','😮','😢','🔥'].forEach(x => {
//     const b = el('button', '', x);
//     b.onclick = () => {   // a reaction is sent as a short reply
//       if (S.sel !== key || text.disabled) return;
//       const draft = text.value; reply = null; rbar.hidden = true;
//       text.value = quote + '\n' + x; send(); text.value = draft;
//     };
//     menu.append(b);
//   });
//   const r = el('button', '', '↩ Reply'), c = el('button', '', '📋 Copy');
//   r.onclick = () => { reply = quote; rtext.textContent = quote; rbar.hidden = false; text.focus(); };
//   const copy = m.cloneNode(true);
//   copy.querySelectorAll(':scope>b,:scope>span,:scope>div').forEach(x => x.remove());
//   c.onclick = () => navigator.clipboard.writeText(copy.textContent);
//   menu.append(r, c); document.body.append(menu);
//   const box = m.getBoundingClientRect();
//   menu.style.left = Math.max(8, Math.min(box.left, innerWidth - menu.offsetWidth - 8)) + 'px';
//   menu.style.top = Math.max(8, box.top - menu.offsetHeight - 4) + 'px';
// });

// /* ---------- voice notes ---------- */
// const mic = el('button', 'tool', '🎤'); mic.id = 'mic'; mic.title = 'Record a voice note'; mic.setAttribute('aria-label', mic.title);
// q('clip').after(mic);
// let rec = null, starting = false;
// mic.onclick = async () => {
//   if (rec) return rec.stop();
//   if (starting || text.disabled || q('clip').disabled) return;
//   starting = true;
//   const key = S.sel;
//   try {
//     const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
//     const parts = [], r = rec = new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
//     const stopLater = setTimeout(() => r.state === 'recording' && r.stop(), 120000);
//     r.ondataavailable = e => parts.push(e.data);
//     r.onstop = () => {
//       clearTimeout(stopLater); stream.getTracks().forEach(t => t.stop());
//       rec = null; mic.classList.remove('rec'); mic.textContent = '🎤';
//       if (!S || S.sel !== key) { q('err').textContent = 'Voice note discarded because you changed chats.'; return; }
//       const type = (r.mimeType || 'audio/webm').split(';')[0];
//       attach(new File(parts, 'voice-note.' + (type.includes('mp4') ? 'm4a' : 'webm'), { type }));
//     };
//     r.start(); mic.classList.add('rec'); mic.textContent = '⏹';
//   } catch (e) { rec = null; q('err').textContent = 'Allow microphone access to record a voice note.'; }
//   starting = false;
// };

// /* ---------- search + privacy blur ---------- */
// const sbar = el('div'), find = el('input');
// sbar.id = 'sbar'; sbar.hidden = true; find.placeholder = 'Search this chat'; sbar.append(find); log.before(sbar);
// const filter = () => { const v = sbar.hidden ? '' : find.value.toLowerCase(); log.querySelectorAll('.msg').forEach(m => m.hidden = !!v && !m.textContent.toLowerCase().includes(v)); };
// find.oninput = filter;
// const tool = (label, icon, fn) => { const b = el('button', '', icon); b.title = label; b.setAttribute('aria-label', label); b.onclick = fn; q('voice').before(b); };
// tool('Search chat', '🔍', () => { sbar.hidden = !sbar.hidden; find.value = ''; filter(); if (!sbar.hidden) find.focus(); });
// tool('Hide messages from people nearby', '🙈', () => log.classList.toggle('blur'));

// /* ---------- icebreakers, big emoji, effects ---------- */
// const ICE = ['Would you rather travel to the past or the future? ⏳', 'Two truths and a lie. You go first! 🤥', 'What song are you playing on repeat? 🎧',
//   'Describe your day in 3 emojis ✨', 'Chai or coffee? Defend your answer ☕', 'What is a small thing that made you smile today? 😊'];
// const FX = { '🎉': '🎉', '🎊': '🎊', '❤️': '❤️', '🎂': '🎂', '🔥': '🔥', 'happy birthday': '🎈', 'congratulations': '🎊', 'love you': '💖' };
// const played = new WeakMap(), loadedAt = Date.now();
// function burst(icon) {
//   for (let i = 0; i < 16; i++) {
//     const f = el('div', 'fly', icon);
//     f.style.left = Math.random() * 95 + 'vw'; f.style.animationDelay = Math.random() * .8 + 's';
//     document.body.append(f); setTimeout(() => f.remove(), 3500);
//   }
// }
// new MutationObserver(() => {
//   closeMenu();
//   const msgs = log.querySelectorAll('.msg');
//   msgs.forEach(m => {
//     const n = [...m.childNodes].find(x => x.nodeType === 3 && x.textContent.startsWith('┃ '));
//     if (n) {
//       const i = n.textContent.indexOf('\n');
//       if (i > 0) { const s = el('span', 'q', n.textContent.slice(2, i)); n.textContent = n.textContent.slice(i + 1); n.before(s); }
//     }
//     const body = [...m.childNodes].filter(x => x.nodeType === 3).map(x => x.textContent).join('').trim();
//     if (/^(\p{Extended_Pictographic}|\uFE0F|\u200D){1,8}$/u.test(body) && !m.querySelector('.q,div')) m.classList.add('big');
//   });
//   const key = S && S.sel;
//   if (!key) return;
//   const list = (S.chats[key] || []).filter(m => !m.sys), visible = isVisible(key);
//   msgs.forEach((node, i) => {
//     const m = list[i];
//     if (!m) return;
//     let start = played.get(m);
//     if (start === undefined) {
//       if (!visible) { magic(node, null); return; }   // play it when the chat is opened
//       start = m.t > loadedAt - 120000 ? Date.now() : 0;
//       played.set(m, start);
//       if (start) {
//         node.classList.add('new');
//         const last = String(m.text).split('\n').pop().toLowerCase();
//         const hit = !/^[✨✍]/.test(last) && Object.keys(FX).find(k => last.includes(k));
//         if (hit) burst(FX[hit]);
//       }
//     }
//     magic(node, start ? (Date.now() - start) / 1000 : null);
//   });
//   if (!list.length && !text.disabled && !log.querySelector('.ice')) {
//     const box = el('div', 'ice');
//     [...ICE].sort(() => Math.random() - .5).slice(0, 3).forEach(s => { const b = el('button', '', s); b.onclick = () => { text.value = s; typed(); text.focus(); }; box.append(b); });
//     log.append(box);
//   }
//   filter();
// }).observe(log, { childList: true });

// /* ---------- neon pen + neon text ---------- */
// const NEON = ['#ff3df2', '#22e4ff', '#4dff88', '#ffe93d', '#ff7a2f'];
// const ABC = Array.from({ length: 94 }, (_, i) => String.fromCharCode(33 + i)).filter(c => c !== '.').join('');
// const MAX = ABC.length - 1, NS = 'http://www.w3.org/2000/svg';
// const glow = c => `0 0 4px #fff,0 0 10px ${c},0 0 22px ${c},0 0 40px ${c}`;
// css.textContent += `
// .magic{background:#0d0820;border-radius:14px;padding:12px;margin:2px 0 4px;width:min(260px,62vw)}
// .neon{color:#fff;font:400 2rem/1.25 Pacifico,cursive;text-align:center;overflow-wrap:anywhere}
// .magic.play .neon{animation:write 2.2s linear both}@keyframes write{from{clip-path:inset(-20% 100% -20% 0)}to{clip-path:inset(-20% -10% -20% 0)}}
// .magic svg{display:block;width:100%;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
// .magic.play path{stroke-dasharray:1 2;animation:ink linear both}@keyframes ink{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
// #pad{position:fixed;inset:0;z-index:28;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;background:rgba(8,4,20,.94)}
// #pad canvas{width:min(360px,100%,55dvh);aspect-ratio:1;border:1px solid #6d4aff;border-radius:18px;touch-action:none}
// #pad input{width:min(360px,100%);background:#1b1233;color:#fff}
// #pad div{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}#pad .dot{width:34px;height:34px;border-radius:50%;padding:0}#pad .dot.on{outline:3px solid #fff}
// @media (max-width:700px){#smile{display:none}}`;
// const font = el('link'); font.rel = 'stylesheet'; font.href = 'https://fonts.googleapis.com/css2?family=Pacifico&display=swap'; document.head.append(font);

// // Turns a marked message into neon art. age = seconds since it first appeared, null = no animation
// function magic(node, age) {
//   if (node.querySelector('.magic')) return;
//   const t = [...node.childNodes].find(x => x.nodeType === 3 && /^[✨✍]\d\|/.test(x.textContent));
//   if (!t) return;
//   const raw = t.textContent, color = NEON[+raw[1]] || NEON[0], data = raw.slice(3);
//   const box = el('div', 'magic' + (age !== null && age < 6 ? ' play' : ''));
//   if (raw[0] === '✨') {
//     const n = el('div', 'neon', data); n.style.textShadow = glow(color);
//     if (age !== null) n.style.animationDelay = -age + 's';
//     box.append(n);
//   } else {
//     const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `-4 -4 ${MAX + 8} ${MAX + 8}`);
//     svg.style.filter = `drop-shadow(0 0 3px ${color}) drop-shadow(0 0 8px ${color})`;
//     let at = 0;
//     data.split('.').forEach(st => {
//       let d = '';
//       for (let i = 0; i + 1 < st.length; i += 2) d += (i ? 'L' : 'M') + ABC.indexOf(st[i]) + ' ' + ABC.indexOf(st[i + 1]);
//       if (!d) return;
//       const p = document.createElementNS(NS, 'path'), dur = Math.min(1.5, .15 + st.length / 120);
//       p.setAttribute('d', d + 'l0 0'); p.setAttribute('pathLength', '1'); p.setAttribute('stroke', '#fff');
//       p.style.animationDuration = dur + 's'; p.style.animationDelay = at - (age || 0) + 's';
//       at += dur; svg.append(p);
//     });
//     box.append(svg);
//     if (at > 6 && age !== null && age < at) box.classList.add('play');
//   }
//   t.replaceWith(box);
// }

// function sendMagic(message) {
//   if (text.disabled) return;
//   const draft = text.value; clearReply();
//   text.value = message; send(); text.value = draft;
// }

// function openPad() {
//   if (text.disabled) return;
//   const key = S.sel, pad = el('div'), cv = el('canvas'), input = el('input'), dots = el('div'), acts = el('div');
//   pad.id = 'pad'; cv.width = cv.height = 600; input.placeholder = 'Or type neon text here'; input.maxLength = 80;
//   const x = cv.getContext('2d');
//   let color = 0, strokes = [], cur = null;
//   const draw = () => {
//     x.clearRect(0, 0, 600, 600); x.lineWidth = 10; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#fff'; x.shadowColor = NEON[color]; x.shadowBlur = 25;
//     strokes.forEach(st => { x.beginPath(); st.forEach((p, i) => i ? x.lineTo(p[0] * 600 / MAX, p[1] * 600 / MAX) : x.moveTo(p[0] * 600 / MAX, p[1] * 600 / MAX)); x.lineTo(st[st.length - 1][0] * 600 / MAX + .1, st[st.length - 1][1] * 600 / MAX); x.stroke(); });
//   };
//   const point = e => { const r = cv.getBoundingClientRect(), f = v => Math.max(0, Math.min(MAX, Math.round(v * MAX))); return [f((e.clientX - r.left) / r.width), f((e.clientY - r.top) / r.height)]; };
//   cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); strokes.push(cur = [point(e)]); draw(); };
//   cv.onpointermove = e => { if (!cur) return; const p = point(e), l = cur[cur.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) >= 2) { cur.push(p); draw(); } };
//   cv.onpointerup = cv.onpointercancel = () => cur = null;
//   NEON.forEach((c, i) => {
//     const b = el('button', 'dot' + (i ? '' : ' on')); b.style.background = c; b.setAttribute('aria-label', 'Neon colour ' + (i + 1));
//     b.onclick = () => { color = i; dots.querySelectorAll('.dot').forEach(d => d.classList.toggle('on', d === b)); draw(); };
//     dots.append(b);
//   });
//   const btn = (label, fn, cls) => { const b = el('button', cls, label); b.onclick = fn; acts.append(b); };
//   btn('Cancel', () => pad.remove());
//   btn('Undo', () => { strokes.pop(); draw(); });
//   btn('Send', () => {
//     if (S && S.sel === key) {
//       const words = input.value.trim();
//       if (words) sendMagic('✨' + color + '|' + words);
//       else if (strokes.length) {
//         let list = strokes, out;
//         for (;;) {   // thin the points until the drawing fits in one message
//           out = list.map(st => st.map(p => ABC[p[0]] + ABC[p[1]]).join('')).join('.');
//           if (out.length <= 790) break;
//           const next = list.map(st => st.filter((_, i) => i % 2 === 0 || i === st.length - 1));
//           if (next.join() === list.join()) { list = next.slice(0, -1); } else list = next;
//         }
//         sendMagic('✍' + color + '|' + out);
//       } else return;
//     }
//     pad.remove();
//   }, 'main');
//   pad.append(cv, input, dots, acts); document.body.append(pad);
// }
// const pen = el('button', 'tool', '✍️'); pen.title = 'Neon pen and text'; pen.setAttribute('aria-label', pen.title); pen.onclick = openPad; mic.after(pen);

// // Friendly label in the people list instead of the drawing code
// const oldPlain = plain;
// plain = m => /^✍\d\|/.test(m.text) ? '✍️ Neon drawing' : /^✨\d\|/.test(m.text) ? '✨ ' + m.text.slice(3) : oldPlain(m);

// // A reply or search belongs to one chat only
// let openKey = null;
// new MutationObserver(() => {
//   const k = S && S.sel;
//   if (k !== openKey) { openKey = k; clearReply(); sbar.hidden = true; find.value = ''; filter(); }
// }).observe(q('hTitle'), { childList: true });
// })();

// /* ---------- calls with Google Meet (needs meetLink in Code.gs) ---------- */
// (() => {
//   ['voice', 'video'].forEach(id => {
//     const btn = document.getElementById(id);
//     let busy = false;
//     btn.href = '#'; btn.removeAttribute('target');
//     btn.onclick = async e => {
//       e.preventDefault();
//       const err = document.getElementById('err'), to = targetId(), key = S && S.sel;
//       if (busy) return;
//       if (!to || !canSend()) { err.textContent = 'Open a chat with someone who is in the room first.'; return; }
//       busy = true;
//       const tab = window.open('', '_blank');   // opened now so the browser does not block it
//       if (tab) { tab.opener = null; tab.document.body.textContent = 'Creating your Google Meet…'; }
//       try {
//         const link = await call('meetLink', S.code, S.id);
//         await sendTo(key, to, (id === 'voice' ? '📞 Voice call (keep camera off): ' : '📹 Video call: ') + link);
//         listSig = ''; renderList(); if (key === S.sel) renderChat();
//         if (tab) tab.location.href = link;
//       } catch (x) {
//         if (tab) tab.close();
//         err.textContent = 'Call not started. ' + clean(x);
//       }
//       busy = false;
//     };
//   });
// })();

//------------------333333333333333333--------------

// /* enhance.js — new look + extras for Hidden Bonding. Load AFTER games.js. No existing logic is changed. */
// (() => {
// const q = id => document.getElementById(id);
// const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
// const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; };

// /* ---------- look ---------- */
// const css = el('style');
// css.textContent = `
// :root{--a1:#6d4aff;--a2:#d6408f;--d1:#a995ff;--d2:#ff8cc6;--teal:var(--a1);--sel:color-mix(in srgb,var(--teal) 14%,var(--card))}
// @media (prefers-color-scheme:dark){:root{--teal:var(--d1);--on:#140c2e}}
// body{background:radial-gradient(70% 60% at 0 0,color-mix(in srgb,var(--a1) 28%,transparent),transparent),radial-gradient(70% 60% at 100% 100%,color-mix(in srgb,var(--a2) 28%,transparent),transparent),var(--bg)}
// button{transition:transform .12s,filter .12s}button:active{transform:scale(.95)}
// button.main,.msg.me,.badge,.av.me{background:linear-gradient(135deg,var(--teal),color-mix(in srgb,var(--teal) 45%,var(--a2)));border-color:transparent}
// #join{background:transparent}#join h1{font-size:2.4rem;text-align:center}#join p{text-align:center}
// #join input,#join>button:not(.tog):not(.link){border-radius:999px}
// .app{box-shadow:0 20px 60px rgba(0,0,0,.18)}
// #log{background-color:var(--panel);background-image:radial-gradient(color-mix(in srgb,var(--teal) 16%,transparent) 1.5px,transparent 1.5px);background-size:22px 22px}
// .msg{box-shadow:0 2px 8px rgba(0,0,0,.07);cursor:pointer;flex:none}
// .msg.new{animation:pop .25s ease-out}@keyframes pop{from{transform:translateY(8px) scale(.96);opacity:0}}
// .msg.big{font-size:2.6rem;background:none;border-color:transparent;box-shadow:none;color:var(--ink)}
// .q{display:block!important;font-size:.82rem!important;text-align:left!important;border-left:3px solid currentColor;padding:2px 8px;margin-bottom:4px}
// .tool{border-radius:50%;width:42px;height:42px;padding:0;flex:none}
// #text{border-radius:22px}
// #mic.rec{background:#d4483b;color:#fff;animation:beat 1s infinite}@keyframes beat{50%{opacity:.6}}
// #rbar,#sbar{display:flex;gap:8px;align-items:center;padding:6px 12px;border-top:1px solid var(--line);background:var(--card)}
// #rbar span{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:var(--soft)}
// #sbar input{flex:1;min-width:0;padding:6px 12px}
// #mm,#th{position:fixed;z-index:20;display:flex;flex-wrap:wrap;gap:4px;padding:8px;background:var(--card);border:1px solid var(--line);border-radius:18px;box-shadow:0 10px 30px rgba(0,0,0,.3);max-width:280px}
// #mm button{padding:6px 9px}
// #th{right:12px;bottom:12px}#th button{width:34px;height:34px;padding:0;border-radius:50%;border:2px solid var(--card)}
// .ice{display:flex;flex-direction:column;gap:8px;align-items:center}.ice button{font-weight:400;border-radius:999px;font-size:.9rem}
// #log.blur>*{filter:blur(9px)}
// .fly{position:fixed;bottom:-40px;font-size:2rem;pointer-events:none;z-index:25;animation:fly 2.4s ease-in forwards}@keyframes fly{to{transform:translateY(-105vh) rotate(25deg);opacity:0}}
// @media (max-width:700px){footer{gap:3px;padding-inline:6px}.tool{width:36px;height:36px}#send{padding-inline:11px}}
// @media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
// document.head.append(css);

// const log = q('log'), text = q('text'), footer = document.querySelector('footer');
// const typed = () => text.dispatchEvent(new Event('input'));

// /* ---------- themes ---------- */
// const THEMES = [['#6d4aff','#d6408f','#a995ff','#ff8cc6'], ['#17695f','#2d7dd2','#4cc2ad','#7ab8ff'],
//   ['#c2410c','#be185d','#ffa066','#ff85ad'], ['#1d4ed8','#7c3aed','#8ab4ff','#c4a1ff'], ['#3f6212','#0f766e','#a9d65c','#5ed6c4'],
//   ['#be123c','#f97316','#ff8da1','#ffb270'], ['#9d174d','#7e22ce','#f9a8d4','#d8b4fe'], ['#0e7490','#4f46e5','#67e8f9','#a5b4fc'],
//   ['#854d0e','#b91c1c','#fcd34d','#fca5a5'], ['#334155','#0f172a','#cbd5e1','#94a3b8']];
// const theme = i => ['--a1','--a2','--d1','--d2'].forEach((v, n) => document.documentElement.style.setProperty(v, (THEMES[i] || THEMES[0])[n]));
// theme(+store('hb_theme') || 0);
// let panel = null;
// const themeBtn = el('button', '', '🎨 Theme');
// themeBtn.onclick = e => {
//   e.stopPropagation();
//   if (panel) { panel.remove(); panel = null; return; }
//   panel = el('div'); panel.id = 'th';
//   THEMES.forEach((t, i) => { const b = el('button'); b.style.background = `linear-gradient(135deg,${t[0]},${t[1]})`; b.setAttribute('aria-label', 'Theme ' + (i + 1)); b.onclick = () => { theme(i); store(S && S.sel ? 'hb_col:' + S.sel : 'hb_theme', i); }; panel.append(b); });
//   panel.prepend(el('small', '', 'Colour'));
//   wallChoices(panel);
//   document.body.append(panel);
// };
// document.querySelector('.side-act').append(themeBtn);
// themeBtn.style.marginTop = '6px';

// /* ---------- reply, react, copy ---------- */
// let reply = null, menu = null;
// const rbar = el('div'), rtext = el('span'), rx = el('button', '', '✕');
// rbar.id = 'rbar'; rbar.hidden = true; rbar.append(rtext, rx); footer.before(rbar);
// const clearReply = () => { reply = null; rbar.hidden = true; };
// rx.onclick = clearReply;
// const addQuote = () => {
//   if (!reply || !text.value.trim() || text.disabled) return;
//   text.value = (reply + '\n' + text.value.trim()).slice(0, 800);
//   clearReply();
// };
// function quoteOf(m) {
//   const c = m.cloneNode(true);
//   const who = m.classList.contains('me') ? S.name : (c.querySelector(':scope>b') || q('hTitle')).textContent;
//   c.querySelectorAll(':scope>b,:scope>span,:scope>div').forEach(x => x.remove());
//   const t = c.textContent.replace(/\s+/g, ' ').trim() || 'Attachment';
//   return '┃ ' + who + ': ' + (t.length > 60 ? t.slice(0, 60) + '…' : t);
// }
// const closeMenu = () => { if (menu) menu.remove(); menu = null; };
// document.addEventListener('click', e => {
//   if (panel && !panel.contains(e.target)) { panel.remove(); panel = null; }
//   closeMenu();
//   const m = e.target.closest('#log .msg');
//   if (!m || e.target.closest('a,button,img,video,audio')) return;
//   const quote = quoteOf(m), key = S.sel;
//   menu = el('div'); menu.id = 'mm';
//   ['❤️','😂','👍','😮','😢','🔥'].forEach(x => {
//     const b = el('button', '', x);
//     b.onclick = () => {   // a reaction is sent as a short reply
//       if (S.sel !== key || text.disabled) return;
//       const draft = text.value; reply = null; rbar.hidden = true;
//       text.value = quote + '\n' + x; send(); text.value = draft;
//     };
//     menu.append(b);
//   });
//   const r = el('button', '', '↩ Reply'), c = el('button', '', '📋 Copy');
//   r.onclick = () => { reply = quote; rtext.textContent = quote; rbar.hidden = false; text.focus(); };
//   const copy = m.cloneNode(true);
//   copy.querySelectorAll(':scope>b,:scope>span,:scope>div').forEach(x => x.remove());
//   c.onclick = () => navigator.clipboard.writeText(copy.textContent);
//   menu.append(r, c); document.body.append(menu);
//   const box = m.getBoundingClientRect();
//   menu.style.left = Math.max(8, Math.min(box.left, innerWidth - menu.offsetWidth - 8)) + 'px';
//   menu.style.top = Math.max(8, box.top - menu.offsetHeight - 4) + 'px';
// });

// /* ---------- voice notes ---------- */
// const mic = el('button', 'tool', '🎤'); mic.id = 'mic'; mic.title = 'Record a voice note'; mic.setAttribute('aria-label', mic.title);
// q('clip').after(mic);
// let rec = null, starting = false;
// mic.onclick = async () => {
//   if (rec) return rec.stop();
//   if (starting || text.disabled || q('clip').disabled) return;
//   starting = true;
//   const key = S.sel;
//   try {
//     const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
//     const parts = [], r = rec = new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
//     const stopLater = setTimeout(() => r.state === 'recording' && r.stop(), 120000);
//     r.ondataavailable = e => parts.push(e.data);
//     r.onstop = () => {
//       clearTimeout(stopLater); stream.getTracks().forEach(t => t.stop());
//       rec = null; mic.classList.remove('rec'); mic.textContent = '🎤';
//       if (!S || S.sel !== key) { q('err').textContent = 'Voice note discarded because you changed chats.'; return; }
//       const type = (r.mimeType || 'audio/webm').split(';')[0];
//       attach(new File(parts, 'voice-note.' + (type.includes('mp4') ? 'm4a' : 'webm'), { type }));
//     };
//     r.start(); mic.classList.add('rec'); mic.textContent = '⏹';
//   } catch (e) { rec = null; q('err').textContent = 'Allow microphone access to record a voice note.'; }
//   starting = false;
// };

// /* ---------- search + privacy blur ---------- */
// const sbar = el('div'), find = el('input');
// sbar.id = 'sbar'; sbar.hidden = true; find.placeholder = 'Search this chat'; sbar.append(find); log.before(sbar);
// const filter = () => { const v = sbar.hidden ? '' : find.value.toLowerCase(); log.querySelectorAll('.msg').forEach(m => m.hidden = !!v && !m.textContent.toLowerCase().includes(v)); };
// find.oninput = filter;
// const tool = (label, icon, fn) => { const b = el('button', '', icon); b.title = label; b.setAttribute('aria-label', label); b.onclick = fn; q('voice').before(b); };
// tool('Search chat', '🔍', () => { sbar.hidden = !sbar.hidden; find.value = ''; filter(); if (!sbar.hidden) find.focus(); });
// tool('Hide messages from people nearby', '🙈', () => log.classList.toggle('blur'));

// /* ---------- icebreakers, big emoji, effects ---------- */
// const ICE = ['Would you rather travel to the past or the future? ⏳', 'Two truths and a lie. You go first! 🤥', 'What song are you playing on repeat? 🎧',
//   'Describe your day in 3 emojis ✨', 'Chai or coffee? Defend your answer ☕', 'What is a small thing that made you smile today? 😊'];
// const FX = { '🎉': '🎉', '🎊': '🎊', '❤️': '❤️', '🎂': '🎂', '🔥': '🔥', 'happy birthday': '🎈', 'congratulations': '🎊', 'love you': '💖' };
// const played = new WeakMap(), loadedAt = Date.now();
// function burst(icon) {
//   for (let i = 0; i < 16; i++) {
//     const f = el('div', 'fly', icon);
//     f.style.left = Math.random() * 95 + 'vw'; f.style.animationDelay = Math.random() * .8 + 's';
//     document.body.append(f); setTimeout(() => f.remove(), 3500);
//   }
// }
// new MutationObserver(() => {
//   closeMenu();
//   const msgs = log.querySelectorAll('.msg');
//   msgs.forEach(m => {
//     const n = [...m.childNodes].find(x => x.nodeType === 3 && x.textContent.startsWith('┃ '));
//     if (n) {
//       const i = n.textContent.indexOf('\n');
//       if (i > 0) { const s = el('span', 'q', n.textContent.slice(2, i)); n.textContent = n.textContent.slice(i + 1); n.before(s); }
//     }
//     const body = [...m.childNodes].filter(x => x.nodeType === 3).map(x => x.textContent).join('').trim();
//     if (/^(\p{Extended_Pictographic}|\uFE0F|\u200D){1,8}$/u.test(body) && !m.querySelector('.q,div')) m.classList.add('big');
//   });
//   const key = S && S.sel;
//   if (!key) return;
//   const list = (S.chats[key] || []).filter(m => !m.sys), visible = isVisible(key);
//   const popped = [];
//   msgs.forEach((node, i) => {
//     const m = list[i];
//     if (!m) return;
//     if (/^(💥|🎨)\|/.test(String(m.text))) {   // pop and theme messages never stay as bubbles
//       node.style.display = 'none';
//       if (visible) popped.push([node, m]);
//       return;
//     }
//     let start = played.get(m);
//     if (start === undefined) {
//       if (!visible) { magic(node, null); return; }   // play it when the chat is opened
//       start = m.t > loadedAt - 120000 ? Date.now() : 0;
//       played.set(m, start);
//       if (start) {
//         node.classList.add('new');
//         const last = String(m.text).split('\n').pop().toLowerCase();
//         const hit = !/^[✨✍]/.test(last) && Object.keys(FX).find(k => last.includes(k));
//         if (hit) burst(FX[hit]);
//       }
//     }
//     magic(node, start ? (Date.now() - start) / 1000 : null);
//   });
//   if (popped.length) {
//     let redraw = false;
//     popped.forEach(([node, m]) => {
//       node.remove();
//       if (String(m.text).startsWith('🎨|')) { themeChip(key, m); redraw = true; return; }
//       S.chats[key] = S.chats[key].filter(x => x !== m);
//       showPop(String(m.text).slice(3), m.me ? '' : m.name);
//     });
//     save(); renderList();
//     if (redraw) renderChat();
//   }
//   if (!list.length && !text.disabled && !log.querySelector('.ice')) {
//     const box = el('div', 'ice');
//     [...ICE].sort(() => Math.random() - .5).slice(0, 3).forEach(s => { const b = el('button', '', s); b.onclick = () => { text.value = s; typed(); text.focus(); }; box.append(b); });
//     log.append(box);
//   }
//   filter();
//   settle();
// }).observe(log, { childList: true });

// /* ---------- neon pen + neon text ---------- */
// const NEON = ['#ff3df2', '#22e4ff', '#4dff88', '#ffe93d', '#ff7a2f'];
// const ABC = Array.from({ length: 94 }, (_, i) => String.fromCharCode(33 + i)).filter(c => c !== '.').join('');
// const MAX = ABC.length - 1, NS = 'http://www.w3.org/2000/svg';
// const glow = c => `0 0 2px #000,0 0 8px ${c},0 0 20px ${c}`;
// css.textContent += `
// .magic{background:#0d0820;border-radius:14px;padding:12px;margin:2px 0 4px;width:min(260px,62vw)}
// .neon{color:#fff;font:400 2rem/1.25 Pacifico,cursive;text-align:center;overflow-wrap:anywhere}
// .magic.play .neon{animation:write 2.2s linear both}@keyframes write{from{clip-path:inset(-20% 100% -20% 0)}to{clip-path:inset(-20% -10% -20% 0)}}
// .magic svg{display:block;width:100%;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
// .magic.play path{stroke-dasharray:1 2;animation:ink linear both}@keyframes ink{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
// #pad{position:fixed;inset:0;z-index:28;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;background:rgba(8,4,20,.94)}
// #pad canvas{width:min(360px,100%,55dvh);aspect-ratio:1;border:1px solid #6d4aff;border-radius:18px;touch-action:none}
// #pad input{width:min(360px,100%);background:#1b1233;color:#fff}
// #pad div{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}#pad .dot{width:34px;height:34px;border-radius:50%;padding:0}#pad .dot.on{outline:3px solid #fff}
// .msg.art,.msg.art.me{background:transparent;border-color:transparent;box-shadow:none;color:var(--ink)}
// .magic{background:transparent}
// #pad{background:rgba(8,4,20,.35)}#pad canvas{background:transparent;border:2px dashed #a995ff}
// #pop{background:transparent}#pop .magic{width:min(90vw,70dvh);animation:popin 4.5s ease forwards}`;
// const font = el('link'); font.rel = 'stylesheet'; font.href = 'https://fonts.googleapis.com/css2?family=Pacifico&display=swap'; document.head.append(font);

// // Turns a marked message into neon art. age = seconds since it first appeared, null = no animation
// function magic(node, age) {
//   if (node.querySelector('.magic')) return;
//   const t = [...node.childNodes].find(x => x.nodeType === 3 && /^[✨✍]\d\|/.test(x.textContent));
//   if (!t) return;
//   const raw = t.textContent, color = NEON[+raw[1]] || NEON[0], data = raw.slice(3);
//   const box = el('div', 'magic' + (age !== null && age < 6 ? ' play' : ''));
//   if (raw[0] === '✨') {
//     const n = el('div', 'neon', data); n.style.textShadow = glow(color); n.style.color = color;
//     if (age !== null) n.style.animationDelay = -age + 's';
//     box.append(n);
//   } else {
//     const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `-4 -4 ${MAX + 8} ${MAX + 8}`);
//     svg.style.filter = `drop-shadow(0 0 1px #000) drop-shadow(0 0 7px ${color})`;
//     let at = 0;
//     data.split('.').forEach(st => {
//       let d = '';
//       for (let i = 0; i + 1 < st.length; i += 2) d += (i ? 'L' : 'M') + ABC.indexOf(st[i]) + ' ' + ABC.indexOf(st[i + 1]);
//       if (!d) return;
//       const p = document.createElementNS(NS, 'path'), dur = Math.min(1.5, .15 + st.length / 120);
//       p.setAttribute('d', d + 'l0 0'); p.setAttribute('pathLength', '1'); p.setAttribute('stroke', color);
//       p.style.animationDuration = dur + 's'; p.style.animationDelay = at - (age || 0) + 's';
//       at += dur; svg.append(p);
//     });
//     box.append(svg);
//     if (at > 6 && age !== null && age < at) box.classList.add('play');
//   }
//   t.replaceWith(box);
//   node.classList.add('art');
// }

// function sendMagic(message) {
//   if (text.disabled) return;
//   const draft = text.value; clearReply();
//   text.value = message; send(); text.value = draft;
// }

// function openPad() {
//   if (text.disabled) return;
//   const key = S.sel, pad = el('div'), cv = el('canvas'), dots = el('div'), acts = el('div');
//   pad.id = 'pad'; cv.width = cv.height = 600; 
//   const x = cv.getContext('2d');
//   let color = 0, strokes = [], cur = null;
//   const draw = () => {
//     x.clearRect(0, 0, 600, 600); x.lineWidth = 10; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = NEON[color]; x.shadowColor = NEON[color]; x.shadowBlur = 25;
//     strokes.forEach(st => { x.beginPath(); st.forEach((p, i) => i ? x.lineTo(p[0] * 600 / MAX, p[1] * 600 / MAX) : x.moveTo(p[0] * 600 / MAX, p[1] * 600 / MAX)); x.lineTo(st[st.length - 1][0] * 600 / MAX + .1, st[st.length - 1][1] * 600 / MAX); x.stroke(); });
//   };
//   const point = e => { const r = cv.getBoundingClientRect(), f = v => Math.max(0, Math.min(MAX, Math.round(v * MAX))); return [f((e.clientX - r.left) / r.width), f((e.clientY - r.top) / r.height)]; };
//   cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); strokes.push(cur = [point(e)]); draw(); };
//   cv.onpointermove = e => { if (!cur) return; const p = point(e), l = cur[cur.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) >= 2) { cur.push(p); draw(); } };
//   cv.onpointerup = cv.onpointercancel = () => cur = null;
//   NEON.forEach((c, i) => {
//     const b = el('button', 'dot' + (i ? '' : ' on')); b.style.background = c; b.setAttribute('aria-label', 'Neon colour ' + (i + 1));
//     b.onclick = () => { color = i; dots.querySelectorAll('.dot').forEach(d => d.classList.toggle('on', d === b)); draw(); };
//     dots.append(b);
//   });
//   const btn = (label, fn, cls) => { const b = el('button', cls, label); b.onclick = fn; acts.append(b); };
//   btn('Cancel', () => pad.remove());
//   btn('Undo', () => { strokes.pop(); draw(); });
//   const pack = () => {   // thin the points until the drawing fits in one message
//     let list = strokes;
//     for (;;) {
//       const out = list.map(st => st.map(p => ABC[p[0]] + ABC[p[1]]).join('')).join('.');
//       if (out.length <= 780) return out;
//       const next = list.map(st => st.filter((_, i) => i % 2 === 0 || i === st.length - 1));
//       list = next.join() === list.join() ? next.slice(0, -1) : next;
//     }
//   };
//   btn('Send', () => {
//     if (!strokes.length) return;
//     if (S && S.sel === key) sendMagic('✍' + color + '|' + pack());
//     pad.remove();
//   }, 'main');
//   btn('💥 Pop', () => {
//     if (!strokes.length) return;
//     if (S && S.sel === key) sendMagic('💥|✍' + color + '|' + pack());
//     pad.remove();
//   }, 'main');
//   pad.append(cv, dots, acts); document.body.append(pad);
// }
// const pen = el('button', 'tool', '✍️'); pen.title = 'Neon pen and text'; pen.setAttribute('aria-label', pen.title); pen.onclick = openPad; mic.after(pen);

// // Friendly label in the people list instead of the drawing code
// const oldPlain = plain;
// plain = m => m.text.startsWith('🎨|') ? '🎨 Chat theme changed' : m.text.startsWith('💥|') ? '💥 Surprise message' : /^✍\d\|/.test(m.text) ? '✍️ Neon drawing' : /^✨\d\|/.test(m.text) ? '✨ ' + m.text.slice(3) : oldPlain(m);

// /* ---------- pop messages ---------- */
// css.textContent += `
// #pop{position:fixed;inset:0;z-index:26;display:grid;place-content:center;justify-items:center;gap:8px;padding:20px;text-align:center;pointer-events:none;background:rgba(8,4,20,.6);color:#fff}
// #pop b{font:400 clamp(2.6rem,13vw,6rem)/1.3 Pacifico,cursive;overflow-wrap:anywhere;max-width:92vw;text-shadow:0 0 8px #ff3df2,0 0 24px #ff3df2,0 0 48px #22e4ff;animation:popin 3.5s ease forwards}
// @keyframes popin{0%{transform:scale(.1) rotate(-15deg);opacity:0}15%{transform:scale(1.2) rotate(4deg);opacity:1}25%,75%{transform:scale(1);opacity:1}100%{transform:scale(2.4);opacity:0;filter:blur(12px)}}`;
// css.textContent += `
// #pop b{font-size:var(--size);max-width:88vw;max-height:80dvh;line-height:1.5;padding:0 .2em;overflow-wrap:break-word;animation:popshow .6s ease-out both}
// #pop .magic{animation:popshow .6s ease-out both}
// #pop.out>*{animation:popburst .7s ease-in forwards}#pop.out>span{opacity:0}
// @keyframes popshow{0%{transform:scale(.2) rotate(-10deg);opacity:0}70%{transform:scale(1.06);opacity:1}100%{transform:scale(1);opacity:1}}
// @keyframes popburst{30%{transform:scale(.92);opacity:1}100%{transform:scale(1.8);opacity:0;filter:blur(14px)}}`;
// function explode() {
//   for (let i = 0; i < 36; i++) {
//     const p = el('i'), a = i / 36 * Math.PI * 2, d = 25 + Math.random() * 30;
//     p.style.cssText = `position:fixed;left:50%;top:50%;width:10px;height:10px;border-radius:50%;pointer-events:none;z-index:27;background:${NEON[i % 5]};box-shadow:0 0 12px ${NEON[i % 5]}`;
//     document.body.append(p);
//     if (!p.animate) { p.remove(); continue; }
//     p.animate([{ transform: 'translate(0,0) scale(1.4)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}vmax,${Math.sin(a) * d}vmax) scale(.2)`, opacity: 0 }],
//       { duration: 900, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' }).onfinish = () => p.remove();
//   }
// }
// const popQueue = [];
// let popping = false;
// function showPop(words, from) {
//   if (words !== undefined) popQueue.push([words, from]);
//   if (popping || !popQueue.length) return;
//   popping = true;
//   const [w, f] = popQueue.shift(), layer = el('div');
//   layer.id = 'pop'; layer.setAttribute('role', 'status');
//   if (/^✍\d\|/.test(w)) { const art = el('div'); art.append(w); magic(art, 0); layer.append(art.firstChild); }
//   else layer.append(el('b', '', w));
//   const by = el('span', '', f ? 'from ' + f : ''); by.style.textShadow = '0 0 6px #000';
//   layer.append(by);
//   document.body.append(layer);
//   // wait until it has fully appeared (or been written), hold it, then burst
//   const isArt = /^✍\d\|/.test(w);
//   const hold = isArt
//     ? w.slice(3).split('.').reduce((t, st) => t + Math.min(1.5, .15 + st.length / 120), 0) * 1000 + 2500
//     : 3000 + w.length * 60;
//   layer.style.setProperty('--size', w.length <= 8 ? '18vmin' : w.length <= 25 ? '12vmin' : '8vmin');
//   setTimeout(() => {
//     layer.classList.add('out');
//     setTimeout(explode, 200);
//     setTimeout(() => { layer.remove(); popping = false; showPop(); }, 700);
//   }, hold);
// }

// /* ---------- one tidy composer ---------- */
// css.textContent += `
// #tray,#sty{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 10px;border-top:1px solid var(--line);background:var(--card)}
// #tray button{flex:1;min-width:70px;font-size:.85rem}#sty button{padding:6px 12px;border-radius:999px;font-size:.85rem}
// #sty button.on{outline:3px solid var(--teal)}#sty .dot{width:30px;height:30px;padding:0}
// #wrap{flex:1;min-width:0;position:relative;display:flex}
// #wrap #text{width:100%;padding-right:44px}
// #spark{position:absolute;right:4px;bottom:4px;width:36px;height:36px;padding:0;border:0;background:transparent;border-radius:50%;font-size:1.15rem}
// .media{position:relative;width:fit-content;max-width:100%}
// .msg .media img{object-fit:contain;cursor:zoom-in;height:auto;width:auto}
// .dl{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:rgba(0,0,0,.4);color:#fff!important;font-size:.95rem;text-decoration:none!important}
// .media>.dl.over{position:absolute;top:8px;right:6px;z-index:1}
// #view{position:fixed;inset:0;z-index:35;display:grid;place-items:center;background:rgba(0,0,0,.9);padding:12px}
// #view img{max-width:calc(100vw - 24px);max-height:calc(100dvh - 90px);object-fit:contain}
// #view .bar{position:absolute;top:max(10px,env(safe-area-inset-top));right:12px;display:flex;gap:10px}
// #view .bar>*{width:40px;height:40px;padding:0;font-size:1.1rem;border:0;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.18);color:#fff;text-decoration:none}
// #send{height:42px;flex:none}footer{padding-bottom:max(10px,env(safe-area-inset-bottom))}`;
// const gameBtn = footer.querySelector('[title="Play games"]'), playTop = document.querySelector('.pane header [title^="Play a game"]');
// [q('clip'), pen, gameBtn, playTop].forEach(b => b && (b.hidden = true));   // reached through ➕ instead

// const tray = el('div'), sty = el('div'); tray.id = 'tray'; sty.id = 'sty'; tray.hidden = sty.hidden = true; footer.before(tray, sty);
// const round = (label, icon) => { const b = el('button', 'tool', icon); b.title = label; b.setAttribute('aria-label', label); return b; };
// const plus = round('Add file, drawing or game', '➕'), spark = round('Neon and pop text', '✨');
// const wrap = el('div'); wrap.id = 'wrap'; text.before(wrap); wrap.append(text, spark);
// spark.className = ''; spark.id = 'spark'; spark.type = 'button';
// footer.prepend(plus);
// [['📎 File', q('clip')], ['✍️ Draw', pen], ['🎮 Games', gameBtn]].forEach(([label, target]) => {
//   if (!target) return;
//   const b = el('button', '', label); b.onclick = () => { tray.hidden = true; target.click(); }; tray.append(b);
// });
// plus.onclick = () => { tray.hidden = !tray.hidden; sty.hidden = true; q('emojis').hidden = true; };

// let mode = '', tint = 0;
// const paint = () => {
//   sty.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
//   sty.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('on', i === tint));
//   text.style.textShadow = mode ? `0 0 8px ${NEON[tint]}` : '';
//   text.style.borderColor = mode ? NEON[tint] : '';
//   text.placeholder = mode === '💥' ? 'Type your pop message' : mode ? 'Type your neon message' : 'Message';
//   spark.textContent = mode || '✨';
// };
// [['', 'Normal'], ['✨', '✨ Neon'], ['💥', '💥 Pop']].forEach(([m, label]) => {
//   const b = el('button', '', label); b.dataset.m = m; b.onclick = () => { mode = m; paint(); text.focus(); }; sty.append(b);
// });
// NEON.forEach((c, i) => {
//   const b = el('button', 'dot'); b.style.background = c; b.setAttribute('aria-label', 'Neon colour ' + (i + 1));
//   b.onclick = () => { tint = i; mode = mode || '✨'; paint(); }; sty.append(b);
// });
// spark.onclick = () => { sty.hidden = !sty.hidden; tray.hidden = true; paint(); };

// // turns the typed text into neon or pop just before your own send code reads it
// const addStyle = () => {
//   const v = text.value.trim();
//   if (!mode || !v || text.disabled || /^(✨|💥)\d?\|/.test(v)) return;
//   if (mode === '💥') clearReply();
//   text.value = ((mode === '💥' ? '💥|' : '✨' + tint + '|') + v).slice(0, 800);
//   mode = ''; sty.hidden = true; paint();
// };
// document.addEventListener('click', e => { if (e.target.id === 'send') { addStyle(); addQuote(); } }, true);
// document.addEventListener('keydown', e => {
//   if (e.target === text && e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) { addStyle(); addQuote(); }
// }, true);

// // microphone when the box is empty, Send when there is text
// const swap = () => setTimeout(() => {
//   const has = !!text.value.trim() && !rec;
//   q('send').hidden = !has; mic.hidden = has;
//   plus.disabled = spark.disabled = text.disabled;
// });
// ['click', 'input', 'keyup'].forEach(t => document.addEventListener(t, swap));
// document.addEventListener('click', e => { if (!e.target.closest('#tray,#sty,footer')) tray.hidden = sty.hidden = true; });
// new MutationObserver(swap).observe(q('hStatus'), { childList: true });
// swap();

// /* ---------- download button for photos, videos, audio ---------- */
// function addDownloads() {
//   if (!S || !S.sel) return;
//   log.querySelectorAll('.msg img,.msg video,.msg audio').forEach(media => {
//     if (media.parentNode.querySelector('.dl')) return;
//     const f = (S.chats[S.sel] || []).map(m => m.file).find(x => x && fileCache[x.fid] && fileCache[x.fid].url === media.getAttribute('src'));
//     const name = (f && f.name) || media.alt || 'attachment';
//     const a = el('a', 'dl' + (media.tagName === 'AUDIO' ? '' : ' over'), '⬇');
//     a.href = media.getAttribute('src'); a.download = name;
//     a.title = 'Download'; a.setAttribute('aria-label', 'Download ' + name);
//     media.parentNode.classList.add('media');
//     media.parentNode.append(a);
//   });
// }
// new MutationObserver(addDownloads).observe(log, { childList: true });
// addDownloads();

// /* ---------- tap a photo to see it big ---------- */
// let viewer = null;
// const closeView = () => { if (viewer) viewer.remove(); viewer = null; };
// log.addEventListener('click', e => {
//   const img = e.target.closest('.msg img');
//   if (!img || log.classList.contains('blur')) return;
//   closeView();
//   viewer = el('div'); viewer.id = 'view';
//   const big = el('img'), bar = el('div', 'bar'), save_ = el('a', '', '⬇'), close = el('button', '', '✕');
//   big.src = img.src; big.alt = img.alt;
//   save_.href = img.src; save_.download = img.alt || 'photo.jpg'; save_.setAttribute('aria-label', 'Download');
//   close.setAttribute('aria-label', 'Close'); close.onclick = closeView;
//   bar.append(save_, close); viewer.append(big, bar);
//   viewer.onclick = v => { if (v.target === viewer) closeView(); };
//   document.body.append(viewer);
// });
// document.addEventListener('keydown', e => { if (e.key === 'Escape') closeView(); });

// /* ---------- stay where you are reading + new message counter ---------- */
// css.textContent += `
// #jumpbox{position:relative;height:0;z-index:4}
// #jump{position:absolute;right:12px;bottom:10px;height:40px;min-width:40px;padding:0 10px;border-radius:20px;box-shadow:0 4px 14px rgba(0,0,0,.3)}
// #jump b{margin-left:6px;background:var(--teal);color:var(--on);border-radius:10px;padding:1px 7px;font-size:.8rem}
// #th{top:64px;right:12px;bottom:auto;align-items:center}#th small{width:100%;color:var(--soft)}#th{max-height:70dvh;overflow:auto}
// #th #reset,#th #share{width:100%;height:auto;padding:9px;border-radius:12px;font-size:.85rem}`;
// var stick = true, keepTop = 0, shownKey = null, lastOne = null;
// const readSet = new WeakSet();
// const jumpBox = el('div'), jump = el('button'); jumpBox.id = 'jumpbox'; jump.id = 'jump'; jump.hidden = true;
// jump.setAttribute('aria-label', 'Go to latest message'); jumpBox.append(jump); log.after(jumpBox);
// const nearBottom = () => log.scrollHeight - log.scrollTop - log.clientHeight < 80;
// const chatList = () => (S && S.sel && S.chats[S.sel]) || [];
// function counter() {
//   if (stick) chatList().forEach(m => readSet.add(m));
//   const n = chatList().filter(m => !m.me && !m.sys && !readSet.has(m)).length;
//   jump.hidden = stick || !S || !S.sel;
//   jump.textContent = '↓';
//   if (n) jump.append(el('b', '', n > 99 ? '99+' : String(n)));
// }
// function settle() {
//   if (sbar.hidden) log.scrollTop = stick ? log.scrollHeight : keepTop;
//   counter();
// }
// const oldRender = renderChat;
// renderChat = () => {
//   const key = S && S.sel, list = chatList(), last = list[list.length - 1];
//   stick = key !== shownKey || nearBottom() || !!(last && last.me && last !== lastOne);   // your own message jumps down
//   keepTop = log.scrollTop; shownKey = key; lastOne = last;
//   oldRender();
//   if (!stick) log.scrollTop = keepTop;
// };
// log.addEventListener('scroll', () => { stick = nearBottom(); keepTop = log.scrollTop; counter(); });
// log.addEventListener('load', () => { if (stick) log.scrollTop = log.scrollHeight; }, true);   // photos finishing
// jump.onclick = () => { stick = true; log.scrollTop = log.scrollHeight; counter(); };

// /* ---------- chat wallpaper (only on your own device) ---------- */
// const tintBg = (a, b) => `linear-gradient(160deg,${a}55,${b}55)`;
// const WALLS = ['', tintBg('#ff9a62', '#d6408f'), tintBg('#22c1ff', '#3b5bff'), tintBg('#4dd68a', '#0f766e'), tintBg('#3a1c71', '#0b1026'),
//   'radial-gradient(#ffd34d66 2px,transparent 3px),radial-gradient(#8a6dff55 2px,transparent 3px)',
//   tintBg('#f9d423', '#ff4e50'), tintBg('#fbc2eb', '#a18cd1'), tintBg('#00c9a7', '#845ec2'),
//   'repeating-linear-gradient(45deg,#ff6fa522 0 14px,transparent 14px 28px)',
//   'repeating-linear-gradient(0deg,#4f8cff30 0 1px,transparent 1px 26px),repeating-linear-gradient(90deg,#4f8cff30 0 1px,transparent 1px 26px)',
//   'radial-gradient(circle at 20% 20%,#ff3df255,transparent 45%),radial-gradient(circle at 80% 75%,#22e4ff55,transparent 45%)'];
// const wallKey = () => 'hb_wall:' + (S && S.sel);
// var wallNow = null, wallUrl = '';
// function showWall() {
//   let v = store(wallKey()) || '';
//   if (!WALLS.includes(v) && !v.startsWith('data:image/')) v = '';   // anything broken becomes the default
//   const colour = +((S && S.sel && store('hb_col:' + S.sel)) || store('hb_theme') || 0) || 0;
//   const now = colour + '|' + v;
//   if (now === wallNow) return;
//   wallNow = now;
//   if (wallUrl) { URL.revokeObjectURL(wallUrl); wallUrl = ''; }
//   if (v.startsWith('data:')) {
//     try { wallUrl = URL.createObjectURL(new Blob([Uint8Array.from(atob(v.split(',')[1]), c => c.charCodeAt(0))], { type: 'image/jpeg' })); }
//     catch (e) { v = ''; }
//   }
//   log.style.backgroundImage = wallUrl ? `url("${wallUrl}")` : v;
//   log.style.backgroundSize = wallUrl ? 'cover' : v === WALLS[5] ? '46px 46px,31px 31px' : '';
//   log.style.backgroundPosition = wallUrl ? 'center' : '';
//   theme(colour);
// }
// const setWall = v => { store(wallKey(), v); if ((store(wallKey()) || '') !== v) q('err').textContent = 'That photo is too large to save.'; showWall(); };
// const photoPick = el('input'); photoPick.type = 'file'; photoPick.accept = 'image/*'; photoPick.hidden = true; document.body.append(photoPick);
// // any photo becomes a light wallpaper (about 150 KB or less)
// function makeWall(blob) {
//   return new Promise((ok, no) => {
//     const img = new Image(), url = URL.createObjectURL(blob);
//     img.onload = () => {
//       URL.revokeObjectURL(url);
//       let side = 900, out;
//       do {
//         const k = Math.min(1, side / Math.max(img.width, img.height)), cv = document.createElement('canvas');
//         cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
//         cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
//         out = cv.toDataURL('image/jpeg', .65); side -= 150;
//       } while (out.length > 200000 && side >= 300);
//       ok(out);
//     };
//     img.onerror = () => { URL.revokeObjectURL(url); no(new Error('bad photo')); };
//     img.src = url;
//   });
// }
// photoPick.onchange = async () => {
//   const f = photoPick.files[0]; photoPick.value = '';
//   if (!f) return;
//   try { setWall(await makeWall(f)); }
//   catch (e) { q('err').textContent = 'That photo could not be opened. Try a JPG or PNG.'; }
// };
// function wallChoices(box) {
//   if (!S || !S.sel) return;
//   box.append(el('small', '', 'Wallpaper for this chat'));
//   WALLS.forEach((w, i) => {
//     const b = el('button'); b.style.background = w || 'var(--panel)'; b.style.backgroundSize = i === 5 ? '17px 17px,11px 11px' : '';
//     b.setAttribute('aria-label', i ? 'Wallpaper ' + i : 'Default wallpaper'); b.onclick = () => setWall(w); box.append(b);
//   });
//   const own = el('button', '', '🖼️'); own.title = 'Use your own photo'; own.setAttribute('aria-label', own.title); own.onclick = () => photoPick.click(); box.append(own);
//   const share = el('button', 'main', isGroupKey(S.sel) ? '👥 Set this theme for the group' : '👥 Set this theme for both');
//   share.id = 'share'; share.disabled = text.disabled;
//   share.onclick = () => { shareTheme(); box.remove(); panel = null; };
//   const reset = el('button', '', '↺ Default theme'); reset.id = 'reset';
//   reset.onclick = () => { store('hb_col:' + S.sel, 0); setWall(''); };
//   box.append(reset, share);
// }
// themeBtn.textContent = '🎨'; themeBtn.title = 'Chat theme'; themeBtn.setAttribute('aria-label', 'Chat theme');
// themeBtn.style.marginTop = ''; q('voice').before(themeBtn);
// new MutationObserver(showWall).observe(q('hTitle'), { childList: true });
// showWall();
// (async () => {
//   let keys = [];
//   try { keys = Object.keys(localStorage).filter(k => k.startsWith('hb_wall:')); } catch (e) {}
//   for (const k of keys) {
//     const v = store(k) || '';
//     if (v.startsWith('data:') && v.length > 200000) {
//       try { store(k, await makeWall(await (await fetch(v)).blob())); } catch (e) { store(k, ''); }
//     }
//   }
// })();

// /* ---------- shared theme: history note + own photo ---------- */
// // turns the theme message into a permanent chip, and applies it on the receiving side
// function themeChip(key, m) {
//   const [, colour, wall] = String(m.text).split('|'), file = m.file;
//   m.sys = true; delete m.file;
//   m.text = '🎨 ' + (m.me ? 'You' : m.name) + ' changed the chat theme';
//   if (m.me) return;
//   if (THEMES[+colour]) store('hb_col:' + key, +colour);
//   if (wall === 'photo' && file) receivePhoto(key, file);
//   else if (WALLS[+wall] !== undefined) store('hb_wall:' + key, WALLS[+wall]);
//   showWall();
// }

// async function receivePhoto(key, f) {
//   try {
//     await loadFile(f);
//     while (loading[f.fid]) await new Promise(r => setTimeout(r, 300));
//     if (!fileCache[f.fid]) throw new Error('not loaded');
//     const blob = await (await fetch(fileCache[f.fid].url)).blob();
//     const url = await makeWall(blob);
//     store('hb_wall:' + key, url);
//     if (store('hb_wall:' + key) !== url) throw new Error('storage full');
//     showWall();
//   } catch (e) { if (S) q('err').textContent = 'The wallpaper photo could not be loaded. Ask them to share it again.'; }
// }

// async function shareTheme() {
//   const key = S.sel, to = targetId(), v = store(wallKey()) || '';
//   const colour = +(store('hb_col:' + key) || store('hb_theme') || 0);
//   if (!to) return;
//   if (!v.startsWith('data:')) return sendMagic('🎨|' + colour + '|' + WALLS.indexOf(v));
//   if (sharingWall) return;
//   sharingWall = true;
//   try {
//     prog('Sharing wallpaper…');
//     const blob = await (await fetch(v)).blob(), b64 = await toBase64(blob);
//     const fid = random(20), parts = Math.ceil(b64.length / CHUNK);
//     await pool(parts, i => call('putChunk', S.code, S.id, fid, i, b64.slice(i * CHUNK, (i + 1) * CHUNK)));
//     fileCache[fid] = { url: URL.createObjectURL(blob) };
//     await sendTo(key, to, '🎨|' + colour + '|photo', { fid, name: 'wallpaper.jpg', type: blob.type || 'image/jpeg', size: blob.size, parts });
//     listSig = ''; renderList(); if (S.sel === key) renderChat();
//   } catch (e) { q('err').textContent = 'Theme not shared. ' + clean(e); }
//   prog(''); sharingWall = false;
// }
// let sharingWall = false;

// /* ---------- instant delivery: direct link for one-to-one chats, server stays the backup ---------- */
// const INSTANT = true;   // set to false to use only the server
// let peer = null, peerFor = '';
// const links = {};
// const loadPeer = () => window.Peer ? Promise.resolve() : new Promise((ok, no) => {
//   const sc = el('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js';
//   sc.onload = ok; sc.onerror = () => { sc.remove(); no(); }; document.head.append(sc);
// });
// const plainText = t => typeof t === 'string' && t.length <= 800 && !/^(💥|🎨|@@G)/.test(t);
// function listen(c) {
//   const id = c.peer.slice(4);
//   c.on('open', () => { links[id] = { c, at: Date.now() }; });
//   c.on('data', d => receiveLive(id, d));
//   c.on('close', () => { if (links[id] && links[id].c === c) delete links[id]; });
//   c.on('error', () => {});
// }
// async function keepLinked() {
//   if (!INSTANT) return;
//   if (!S || isPub()) { if (peer) { peer.destroy(); peer = null; peerFor = ''; } return; }
//   try { await loadPeer(); } catch (e) { return; }
//   if (!S) return;
//   if (!peer || peer.destroyed || peerFor !== S.id) {
//     if (peer) peer.destroy();
//     Object.keys(links).forEach(k => delete links[k]);
//     peerFor = S.id; peer = new Peer('hbc-' + S.id);
//     peer.on('connection', listen); peer.on('error', () => {});
//     peer.on('open', keepLinked);
//     return;
//   }
//   if (peer.disconnected) return peer.reconnect();
//   const u = S.sel && !isGroupKey(S.sel) && userOf(S.sel), old = u && links[u.id];
//   if (!u || !u.online || !peer.open || (old && (old.c.open || Date.now() - old.at < 10000))) return;
//   const c = peer.connect('hbc-' + u.id, { reliable: true });
//   links[u.id] = { c, at: Date.now() }; listen(c);
// }
// setInterval(keepLinked, 3000);

// const fresh = new WeakMap();   // when a server message was first seen here
// const reals = key => (S.chats[key] || []).filter(m => !m.me && !m.sys && !m.live);
// function receiveLive(id, d) {
//   const u = S && !isPub() && users.find(x => x.id === id);
//   if (!u || !plainText(d)) return;
//   const key = keyName(u.name), known = reals(key), last = known[known.length - 1];
//   if (!isVisible(key)) return;   // closed chats are handled by the server, which keeps unread counts right
//   if (last && last.text === d && Date.now() - (fresh.get(last) || 0) < 5000) return;   // server was faster
//   (S.chats[key] = S.chats[key] || []).push({ live: true, pending: true, text: d, t: Date.now(), name: u.name, known: new Set(known) });
//   S.names[key] = u.name;
//   renderChat();
//   renderList();
// }
// // swaps the instant copy for the real message when the server delivers it
// function tidyLive() {
//   const key = S && S.sel;
//   if (!key || !S.chats[key]) return;
//   reals(key).forEach(m => { if (!fresh.has(m)) fresh.set(m, Date.now()); });
//   const used = new Set();
//   S.chats[key] = S.chats[key].filter(m => {
//     if (!m.live) return true;
//     const real = m.known && reals(key).find(r => !used.has(r) && !m.known.has(r) && r.text === m.text);
//     if (!real) return !!m.known && Date.now() - m.t < 60000;
//     used.add(real);
//     if (played.has(m)) played.set(real, played.get(m));   // don't replay the animation
//     return false;
//   });
// }
// const renderNow = renderChat;
// renderChat = () => { tidyLive(); renderNow(); };

// const serverCall = call;
// call = (fn, ...args) => {
//   if (fn === 'send' && !args[4] && plainText(args[3])) {
//     const u = users.find(x => x.id === args[2]), link = u && links[u.id];
//     if (link && link.c.open) { try { link.c.send(args[3]); } catch (e) {} }
//   }
//   return serverCall(fn, ...args);
// };

// // keep the phone keyboard open while sending
// [q('send'), spark].forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));

// // A reply or search belongs to one chat only
// let openKey = null;
// new MutationObserver(() => {
//   const k = S && S.sel;
//   if (k !== openKey) { openKey = k; clearReply(); sbar.hidden = true; find.value = ''; filter(); }
// }).observe(q('hTitle'), { childList: true });
// })();

// /* ---------- calls with Google Meet (needs meetLink in Code.gs) ---------- */
// (() => {
//   ['voice', 'video'].forEach(id => {
//     const btn = document.getElementById(id);
//     let busy = false;
//     btn.href = '#'; btn.removeAttribute('target');
//     btn.onclick = async e => {
//       e.preventDefault();
//       const err = document.getElementById('err'), to = targetId(), key = S && S.sel;
//       if (busy) return;
//       if (!to || !canSend()) { err.textContent = 'Open a chat with someone who is in the room first.'; return; }
//       busy = true;
//       const tab = window.open('', '_blank');   // opened now so the browser does not block it
//       if (tab) { tab.opener = null; tab.document.body.textContent = 'Creating your Google Meet…'; }
//       try {
//         const link = await call('meetLink', S.code, S.id);
//         await sendTo(key, to, (id === 'voice' ? '📞 Voice call (keep camera off): ' : '📹 Video call: ') + link);
//         listSig = ''; renderList(); if (key === S.sel) renderChat();
//         if (tab) tab.location.href = link;
//       } catch (x) {
//         if (tab) tab.close();
//         err.textContent = 'Call not started. ' + clean(x);
//       }
//       busy = false;
//     };
//   });
// })();


//----444444444444444-----------Green tick

// /* enhance.js — new look + extras for Hidden Bonding. Load AFTER games.js. No existing logic is changed. */
// (() => {
// const q = id => document.getElementById(id);
// const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
// const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; };

// /* ---------- look ---------- */
// const css = el('style');
// css.textContent = `
// :root{--a1:#6d4aff;--a2:#d6408f;--d1:#a995ff;--d2:#ff8cc6;--teal:var(--a1);--sel:color-mix(in srgb,var(--teal) 14%,var(--card))}
// @media (prefers-color-scheme:dark){:root{--teal:var(--d1);--on:#140c2e}}
// body{background:radial-gradient(70% 60% at 0 0,color-mix(in srgb,var(--a1) 28%,transparent),transparent),radial-gradient(70% 60% at 100% 100%,color-mix(in srgb,var(--a2) 28%,transparent),transparent),var(--bg)}
// button{transition:transform .12s,filter .12s}button:active{transform:scale(.95)}
// button.main,.msg.me,.badge,.av.me{background:linear-gradient(135deg,var(--teal),color-mix(in srgb,var(--teal) 45%,var(--a2)));border-color:transparent}
// #join{background:transparent}#join h1{font-size:2.4rem;text-align:center}#join p{text-align:center}
// #join input,#join>button:not(.tog):not(.link){border-radius:999px}
// .app{box-shadow:0 20px 60px rgba(0,0,0,.18)}
// #log{background-color:var(--panel);background-image:radial-gradient(color-mix(in srgb,var(--teal) 16%,transparent) 1.5px,transparent 1.5px);background-size:22px 22px}
// .msg{box-shadow:0 2px 8px rgba(0,0,0,.07);cursor:pointer;flex:none}
// .msg.new{animation:pop .25s ease-out}@keyframes pop{from{transform:translateY(8px) scale(.96);opacity:0}}
// .msg.big{font-size:2.6rem;background:none;border-color:transparent;box-shadow:none;color:var(--ink)}
// .q{display:block!important;font-size:.82rem!important;text-align:left!important;border-left:3px solid currentColor;padding:2px 8px;margin-bottom:4px}
// .tool{border-radius:50%;width:42px;height:42px;padding:0;flex:none}
// #text{border-radius:22px}
// #mic.rec{background:#d4483b;color:#fff;animation:beat 1s infinite}@keyframes beat{50%{opacity:.6}}
// #rbar,#sbar{display:flex;gap:8px;align-items:center;padding:6px 12px;border-top:1px solid var(--line);background:var(--card)}
// #rbar span{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:var(--soft)}
// #sbar input{flex:1;min-width:0;padding:6px 12px}
// #mm,#th{position:fixed;z-index:20;display:flex;flex-wrap:wrap;gap:4px;padding:8px;background:var(--card);border:1px solid var(--line);border-radius:18px;box-shadow:0 10px 30px rgba(0,0,0,.3);max-width:280px}
// #mm button{padding:6px 9px}
// #th{right:12px;bottom:12px}#th button{width:34px;height:34px;padding:0;border-radius:50%;border:2px solid var(--card)}
// .ice{display:flex;flex-direction:column;gap:8px;align-items:center}.ice button{font-weight:400;border-radius:999px;font-size:.9rem}
// #log.blur>*{filter:blur(9px)}
// .fly{position:fixed;bottom:-40px;font-size:2rem;pointer-events:none;z-index:25;animation:fly 2.4s ease-in forwards}@keyframes fly{to{transform:translateY(-105vh) rotate(25deg);opacity:0}}
// @media (max-width:700px){footer{gap:3px;padding-inline:6px}.tool{width:36px;height:36px}#send{padding-inline:11px}}
// @media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
// document.head.append(css);

// const log = q('log'), text = q('text'), footer = document.querySelector('footer');
// const typed = () => text.dispatchEvent(new Event('input'));

// /* ---------- themes ---------- */
// const THEMES = [['#6d4aff','#d6408f','#a995ff','#ff8cc6'], ['#17695f','#2d7dd2','#4cc2ad','#7ab8ff'],
//   ['#c2410c','#be185d','#ffa066','#ff85ad'], ['#1d4ed8','#7c3aed','#8ab4ff','#c4a1ff'], ['#3f6212','#0f766e','#a9d65c','#5ed6c4'],
//   ['#be123c','#f97316','#ff8da1','#ffb270'], ['#9d174d','#7e22ce','#f9a8d4','#d8b4fe'], ['#0e7490','#4f46e5','#67e8f9','#a5b4fc'],
//   ['#854d0e','#b91c1c','#fcd34d','#fca5a5'], ['#334155','#0f172a','#cbd5e1','#94a3b8']];
// const theme = i => ['--a1','--a2','--d1','--d2'].forEach((v, n) => document.documentElement.style.setProperty(v, (THEMES[i] || THEMES[0])[n]));
// theme(+store('hb_theme') || 0);
// let panel = null;
// const themeBtn = el('button', '', '🎨 Theme');
// themeBtn.onclick = e => {
//   e.stopPropagation();
//   if (panel) { panel.remove(); panel = null; return; }
//   panel = el('div'); panel.id = 'th';
//   THEMES.forEach((t, i) => { const b = el('button'); b.style.background = `linear-gradient(135deg,${t[0]},${t[1]})`; b.setAttribute('aria-label', 'Theme ' + (i + 1)); b.onclick = () => { theme(i); store(S && S.sel ? 'hb_col:' + S.sel : 'hb_theme', i); }; panel.append(b); });
//   panel.prepend(el('small', '', 'Colour'));
//   wallChoices(panel);
//   document.body.append(panel);
// };
// document.querySelector('.side-act').append(themeBtn);
// themeBtn.style.marginTop = '6px';

// /* ---------- reply, react, copy ---------- */
// let reply = null, menu = null;
// const rbar = el('div'), rtext = el('span'), rx = el('button', '', '✕');
// rbar.id = 'rbar'; rbar.hidden = true; rbar.append(rtext, rx); footer.before(rbar);
// const clearReply = () => { reply = null; rbar.hidden = true; };
// rx.onclick = clearReply;
// const addQuote = () => {
//   if (!reply || !text.value.trim() || text.disabled) return;
//   text.value = (reply + '\n' + text.value.trim()).slice(0, 800);
//   clearReply();
// };
// function quoteOf(m) {
//   const c = m.cloneNode(true);
//   const who = m.classList.contains('me') ? S.name : (c.querySelector(':scope>b') || q('hTitle')).textContent;
//   c.querySelectorAll(':scope>b,:scope>span,:scope>div').forEach(x => x.remove());
//   const t = c.textContent.replace(/\s+/g, ' ').trim() || 'Attachment';
//   return '┃ ' + who + ': ' + (t.length > 60 ? t.slice(0, 60) + '…' : t);
// }
// const closeMenu = () => { if (menu) menu.remove(); menu = null; };
// document.addEventListener('click', e => {
//   if (panel && !panel.contains(e.target)) { panel.remove(); panel = null; }
//   closeMenu();
//   const m = e.target.closest('#log .msg');
//   if (!m || e.target.closest('a,button,img,video,audio')) return;
//   const quote = quoteOf(m), key = S.sel;
//   menu = el('div'); menu.id = 'mm';
//   ['❤️','😂','👍','😮','😢','🔥'].forEach(x => {
//     const b = el('button', '', x);
//     b.onclick = () => {   // a reaction is sent as a short reply
//       if (S.sel !== key || text.disabled) return;
//       const draft = text.value; reply = null; rbar.hidden = true;
//       text.value = quote + '\n' + x; send(); text.value = draft;
//     };
//     menu.append(b);
//   });
//   const r = el('button', '', '↩ Reply'), c = el('button', '', '📋 Copy');
//   r.onclick = () => { reply = quote; rtext.textContent = quote; rbar.hidden = false; text.focus(); };
//   const copy = m.cloneNode(true);
//   copy.querySelectorAll(':scope>b,:scope>span,:scope>div').forEach(x => x.remove());
//   c.onclick = () => navigator.clipboard.writeText(copy.textContent);
//   menu.append(r, c, deleteButton(m, key)); document.body.append(menu);
//   const box = m.getBoundingClientRect();
//   menu.style.left = Math.max(8, Math.min(box.left, innerWidth - menu.offsetWidth - 8)) + 'px';
//   menu.style.top = Math.max(8, box.top - menu.offsetHeight - 4) + 'px';
// });

// /* ---------- voice notes ---------- */
// const mic = el('button', 'tool', '🎤'); mic.id = 'mic'; mic.title = 'Record a voice note'; mic.setAttribute('aria-label', mic.title);
// q('clip').after(mic);
// let rec = null, starting = false;
// mic.onclick = async () => {
//   if (rec) return rec.stop();
//   if (starting || text.disabled || q('clip').disabled) return;
//   starting = true;
//   const key = S.sel;
//   try {
//     const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
//     const parts = [], r = rec = new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
//     const stopLater = setTimeout(() => r.state === 'recording' && r.stop(), 120000);
//     r.ondataavailable = e => parts.push(e.data);
//     r.onstop = () => {
//       clearTimeout(stopLater); stream.getTracks().forEach(t => t.stop());
//       rec = null; mic.classList.remove('rec'); mic.textContent = '🎤';
//       if (!S || S.sel !== key) { q('err').textContent = 'Voice note discarded because you changed chats.'; return; }
//       const type = (r.mimeType || 'audio/webm').split(';')[0];
//       attach(new File(parts, 'voice-note.' + (type.includes('mp4') ? 'm4a' : 'webm'), { type }));
//     };
//     r.start(); mic.classList.add('rec'); mic.textContent = '⏹';
//   } catch (e) { rec = null; q('err').textContent = 'Allow microphone access to record a voice note.'; }
//   starting = false;
// };

// /* ---------- search + privacy blur ---------- */
// const sbar = el('div'), find = el('input');
// sbar.id = 'sbar'; sbar.hidden = true; find.placeholder = 'Search this chat'; sbar.append(find); log.before(sbar);
// const filter = () => { const v = sbar.hidden ? '' : find.value.toLowerCase(); log.querySelectorAll('.msg').forEach(m => m.hidden = !!v && !m.textContent.toLowerCase().includes(v)); };
// find.oninput = filter;
// const tool = (label, icon, fn) => { const b = el('button', '', icon); b.title = label; b.setAttribute('aria-label', label); b.onclick = fn; q('voice').before(b); };
// tool('Search chat', '🔍', () => { sbar.hidden = !sbar.hidden; find.value = ''; filter(); if (!sbar.hidden) find.focus(); });
// tool('Hide messages from people nearby', '🙈', () => log.classList.toggle('blur'));

// /* ---------- icebreakers, big emoji, effects ---------- */
// const ICE = ['Would you rather travel to the past or the future? ⏳', 'Two truths and a lie. You go first! 🤥', 'What song are you playing on repeat? 🎧',
//   'Describe your day in 3 emojis ✨', 'Chai or coffee? Defend your answer ☕', 'What is a small thing that made you smile today? 😊'];
// const FX = { '🎉': '🎉', '🎊': '🎊', '❤️': '❤️', '🎂': '🎂', '🔥': '🔥', 'happy birthday': '🎈', 'congratulations': '🎊', 'love you': '💖' };
// const played = new WeakMap(), loadedAt = Date.now();
// function burst(icon) {
//   for (let i = 0; i < 16; i++) {
//     const f = el('div', 'fly', icon);
//     f.style.left = Math.random() * 95 + 'vw'; f.style.animationDelay = Math.random() * .8 + 's';
//     document.body.append(f); setTimeout(() => f.remove(), 3500);
//   }
// }
// new MutationObserver(() => {
//   closeMenu();
//   const msgs = log.querySelectorAll('.msg');
//   msgs.forEach(m => {
//     const n = [...m.childNodes].find(x => x.nodeType === 3 && x.textContent.startsWith('┃ '));
//     if (n) {
//       const i = n.textContent.indexOf('\n');
//       if (i > 0) { const s = el('span', 'q', n.textContent.slice(2, i)); n.textContent = n.textContent.slice(i + 1); n.before(s); }
//     }
//     const body = [...m.childNodes].filter(x => x.nodeType === 3).map(x => x.textContent).join('').trim();
//     if (/^(\p{Extended_Pictographic}|\uFE0F|\u200D){1,8}$/u.test(body) && !m.querySelector('.q,div')) m.classList.add('big');
//   });
//   const key = S && S.sel;
//   if (!key) return;
//   const list = (S.chats[key] || []).filter(m => !m.sys), visible = isVisible(key);
//   const popped = [];
//   msgs.forEach((node, i) => {
//     const m = list[i];
//     if (!m) return;
//     if (/^(💥|🎨)\|/.test(String(m.text))) {   // pop and theme messages never stay as bubbles
//       node.style.display = 'none';
//       if (visible) popped.push([node, m]);
//       return;
//     }
//     let start = played.get(m);
//     if (start === undefined) {
//       if (!visible) { magic(node, null); return; }   // play it when the chat is opened
//       start = m.t > loadedAt - 120000 ? Date.now() : 0;
//       played.set(m, start);
//       if (start) {
//         node.classList.add('new');
//         const last = String(m.text).split('\n').pop().toLowerCase();
//         const hit = !/^[✨✍]/.test(last) && Object.keys(FX).find(k => last.includes(k));
//         if (hit) burst(FX[hit]);
//       }
//     }
//     magic(node, start ? (Date.now() - start) / 1000 : null);
//   });
//   if (popped.length) {
//     let redraw = false;
//     popped.forEach(([node, m]) => {
//       node.remove();
//       if (String(m.text).startsWith('🎨|')) { themeChip(key, m); redraw = true; return; }
//       S.chats[key] = S.chats[key].filter(x => x !== m);
//       showPop(String(m.text).slice(3), m.me ? '' : m.name);
//     });
//     save(); renderList();
//     if (redraw) renderChat();
//   }
//   if (!list.length && !text.disabled && !log.querySelector('.ice')) {
//     const box = el('div', 'ice');
//     [...ICE].sort(() => Math.random() - .5).slice(0, 3).forEach(s => { const b = el('button', '', s); b.onclick = () => { text.value = s; typed(); text.focus(); }; box.append(b); });
//     log.append(box);
//   }
//   filter();
//   settle();
// }).observe(log, { childList: true });

// /* ---------- neon pen + neon text ---------- */
// const NEON = ['#ff3df2', '#22e4ff', '#4dff88', '#ffe93d', '#ff7a2f'];
// const ABC = Array.from({ length: 94 }, (_, i) => String.fromCharCode(33 + i)).filter(c => c !== '.').join('');
// const MAX = ABC.length - 1, NS = 'http://www.w3.org/2000/svg';
// const glow = c => `0 0 2px #000,0 0 8px ${c},0 0 20px ${c}`;
// css.textContent += `
// .magic{background:#0d0820;border-radius:14px;padding:12px;margin:2px 0 4px;width:min(260px,62vw)}
// .neon{color:#fff;font:400 2rem/1.25 Pacifico,cursive;text-align:center;overflow-wrap:anywhere}
// .magic.play .neon{animation:write 2.2s linear both}@keyframes write{from{clip-path:inset(-20% 100% -20% 0)}to{clip-path:inset(-20% -10% -20% 0)}}
// .magic svg{display:block;width:100%;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
// .magic.play path{stroke-dasharray:1 2;animation:ink linear both}@keyframes ink{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
// #pad{position:fixed;inset:0;z-index:28;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;background:rgba(8,4,20,.94)}
// #pad canvas{width:min(360px,100%,55dvh);aspect-ratio:1;border:1px solid #6d4aff;border-radius:18px;touch-action:none}
// #pad input{width:min(360px,100%);background:#1b1233;color:#fff}
// #pad div{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}#pad .dot{width:34px;height:34px;border-radius:50%;padding:0}#pad .dot.on{outline:3px solid #fff}
// .msg.art,.msg.art.me{background:transparent;border-color:transparent;box-shadow:none;color:var(--ink)}
// .magic{background:transparent}
// #pad{background:rgba(8,4,20,.35)}#pad canvas{background:transparent;border:2px dashed #a995ff}
// #pop{background:transparent}#pop .magic{width:min(90vw,70dvh);animation:popin 4.5s ease forwards}`;
// const font = el('link'); font.rel = 'stylesheet'; font.href = 'https://fonts.googleapis.com/css2?family=Pacifico&display=swap'; document.head.append(font);

// // Turns a marked message into neon art. age = seconds since it first appeared, null = no animation
// function magic(node, age) {
//   if (node.querySelector('.magic')) return;
//   const t = [...node.childNodes].find(x => x.nodeType === 3 && /^[✨✍]\d\|/.test(x.textContent));
//   if (!t) return;
//   const raw = t.textContent, color = NEON[+raw[1]] || NEON[0], data = raw.slice(3);
//   const box = el('div', 'magic' + (age !== null && age < 6 ? ' play' : ''));
//   if (raw[0] === '✨') {
//     const n = el('div', 'neon', data); n.style.textShadow = glow(color); n.style.color = color;
//     if (age !== null) n.style.animationDelay = -age + 's';
//     box.append(n);
//   } else {
//     const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `-4 -4 ${MAX + 8} ${MAX + 8}`);
//     svg.style.filter = `drop-shadow(0 0 1px #000) drop-shadow(0 0 7px ${color})`;
//     let at = 0;
//     data.split('.').forEach(st => {
//       let d = '';
//       for (let i = 0; i + 1 < st.length; i += 2) d += (i ? 'L' : 'M') + ABC.indexOf(st[i]) + ' ' + ABC.indexOf(st[i + 1]);
//       if (!d) return;
//       const p = document.createElementNS(NS, 'path'), dur = Math.min(1.5, .15 + st.length / 120);
//       p.setAttribute('d', d + 'l0 0'); p.setAttribute('pathLength', '1'); p.setAttribute('stroke', color);
//       p.style.animationDuration = dur + 's'; p.style.animationDelay = at - (age || 0) + 's';
//       at += dur; svg.append(p);
//     });
//     box.append(svg);
//     if (at > 6 && age !== null && age < at) box.classList.add('play');
//   }
//   t.replaceWith(box);
//   node.classList.add('art');
// }

// function sendMagic(message) {
//   if (text.disabled) return;
//   const draft = text.value; clearReply();
//   text.value = message; send(); text.value = draft;
// }

// function openPad() {
//   if (text.disabled) return;
//   const key = S.sel, pad = el('div'), cv = el('canvas'), dots = el('div'), acts = el('div');
//   pad.id = 'pad'; cv.width = cv.height = 600; 
//   const x = cv.getContext('2d');
//   let color = 0, strokes = [], cur = null;
//   const draw = () => {
//     x.clearRect(0, 0, 600, 600); x.lineWidth = 10; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = NEON[color]; x.shadowColor = NEON[color]; x.shadowBlur = 25;
//     strokes.forEach(st => { x.beginPath(); st.forEach((p, i) => i ? x.lineTo(p[0] * 600 / MAX, p[1] * 600 / MAX) : x.moveTo(p[0] * 600 / MAX, p[1] * 600 / MAX)); x.lineTo(st[st.length - 1][0] * 600 / MAX + .1, st[st.length - 1][1] * 600 / MAX); x.stroke(); });
//   };
//   const point = e => { const r = cv.getBoundingClientRect(), f = v => Math.max(0, Math.min(MAX, Math.round(v * MAX))); return [f((e.clientX - r.left) / r.width), f((e.clientY - r.top) / r.height)]; };
//   cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); strokes.push(cur = [point(e)]); draw(); };
//   cv.onpointermove = e => { if (!cur) return; const p = point(e), l = cur[cur.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) >= 2) { cur.push(p); draw(); } };
//   cv.onpointerup = cv.onpointercancel = () => cur = null;
//   NEON.forEach((c, i) => {
//     const b = el('button', 'dot' + (i ? '' : ' on')); b.style.background = c; b.setAttribute('aria-label', 'Neon colour ' + (i + 1));
//     b.onclick = () => { color = i; dots.querySelectorAll('.dot').forEach(d => d.classList.toggle('on', d === b)); draw(); };
//     dots.append(b);
//   });
//   const btn = (label, fn, cls) => { const b = el('button', cls, label); b.onclick = fn; acts.append(b); };
//   btn('Cancel', () => pad.remove());
//   btn('Undo', () => { strokes.pop(); draw(); });
//   const pack = () => {   // thin the points until the drawing fits in one message
//     let list = strokes;
//     for (;;) {
//       const out = list.map(st => st.map(p => ABC[p[0]] + ABC[p[1]]).join('')).join('.');
//       if (out.length <= 780) return out;
//       const next = list.map(st => st.filter((_, i) => i % 2 === 0 || i === st.length - 1));
//       list = next.join() === list.join() ? next.slice(0, -1) : next;
//     }
//   };
//   btn('Send', () => {
//     if (!strokes.length) return;
//     if (S && S.sel === key) sendMagic('✍' + color + '|' + pack());
//     pad.remove();
//   }, 'main');
//   btn('💥 Pop', () => {
//     if (!strokes.length) return;
//     if (S && S.sel === key) sendMagic('💥|✍' + color + '|' + pack());
//     pad.remove();
//   }, 'main');
//   pad.append(cv, dots, acts); document.body.append(pad);
// }
// const pen = el('button', 'tool', '✍️'); pen.title = 'Neon pen and text'; pen.setAttribute('aria-label', pen.title); pen.onclick = openPad; mic.after(pen);

// // Friendly label in the people list instead of the drawing code
// const oldPlain = plain;
// plain = m => m.text.startsWith('🎨|') ? '🎨 Chat theme changed' : m.text.startsWith('💥|') ? '💥 Surprise message' : /^✍\d\|/.test(m.text) ? '✍️ Neon drawing' : /^✨\d\|/.test(m.text) ? '✨ ' + m.text.slice(3) : oldPlain(m);

// /* ---------- pop messages ---------- */
// css.textContent += `
// #pop{position:fixed;inset:0;z-index:26;display:grid;place-content:center;justify-items:center;gap:8px;padding:20px;text-align:center;pointer-events:none;background:rgba(8,4,20,.6);color:#fff}
// #pop b{font:400 clamp(2.6rem,13vw,6rem)/1.3 Pacifico,cursive;overflow-wrap:anywhere;max-width:92vw;text-shadow:0 0 8px #ff3df2,0 0 24px #ff3df2,0 0 48px #22e4ff;animation:popin 3.5s ease forwards}
// @keyframes popin{0%{transform:scale(.1) rotate(-15deg);opacity:0}15%{transform:scale(1.2) rotate(4deg);opacity:1}25%,75%{transform:scale(1);opacity:1}100%{transform:scale(2.4);opacity:0;filter:blur(12px)}}`;
// css.textContent += `
// #pop b{font-size:var(--size);max-width:88vw;max-height:80dvh;line-height:1.5;padding:0 .2em;overflow-wrap:break-word;animation:popshow .6s ease-out both}
// #pop .magic{animation:popshow .6s ease-out both}
// #pop.out>*{animation:popburst .7s ease-in forwards}#pop.out>span{opacity:0}
// @keyframes popshow{0%{transform:scale(.2) rotate(-10deg);opacity:0}70%{transform:scale(1.06);opacity:1}100%{transform:scale(1);opacity:1}}
// @keyframes popburst{30%{transform:scale(.92);opacity:1}100%{transform:scale(1.8);opacity:0;filter:blur(14px)}}`;
// function explode() {
//   for (let i = 0; i < 36; i++) {
//     const p = el('i'), a = i / 36 * Math.PI * 2, d = 25 + Math.random() * 30;
//     p.style.cssText = `position:fixed;left:50%;top:50%;width:10px;height:10px;border-radius:50%;pointer-events:none;z-index:27;background:${NEON[i % 5]};box-shadow:0 0 12px ${NEON[i % 5]}`;
//     document.body.append(p);
//     if (!p.animate) { p.remove(); continue; }
//     p.animate([{ transform: 'translate(0,0) scale(1.4)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}vmax,${Math.sin(a) * d}vmax) scale(.2)`, opacity: 0 }],
//       { duration: 900, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' }).onfinish = () => p.remove();
//   }
// }
// const popQueue = [];
// let popping = false;
// function showPop(words, from) {
//   if (words !== undefined) popQueue.push([words, from]);
//   if (popping || !popQueue.length) return;
//   popping = true;
//   const [w, f] = popQueue.shift(), layer = el('div');
//   layer.id = 'pop'; layer.setAttribute('role', 'status');
//   if (/^✍\d\|/.test(w)) { const art = el('div'); art.append(w); magic(art, 0); layer.append(art.firstChild); }
//   else layer.append(el('b', '', w));
//   const by = el('span', '', f ? 'from ' + f : ''); by.style.textShadow = '0 0 6px #000';
//   layer.append(by);
//   document.body.append(layer);
//   // wait until it has fully appeared (or been written), hold it, then burst
//   const isArt = /^✍\d\|/.test(w);
//   const hold = isArt
//     ? w.slice(3).split('.').reduce((t, st) => t + Math.min(1.5, .15 + st.length / 120), 0) * 1000 + 2500
//     : 3000 + w.length * 60;
//   layer.style.setProperty('--size', w.length <= 8 ? '18vmin' : w.length <= 25 ? '12vmin' : '8vmin');
//   setTimeout(() => {
//     layer.classList.add('out');
//     setTimeout(explode, 200);
//     setTimeout(() => { layer.remove(); popping = false; showPop(); }, 700);
//   }, hold);
// }

// /* ---------- one tidy composer ---------- */
// css.textContent += `
// #tray,#sty{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 10px;border-top:1px solid var(--line);background:var(--card)}
// #tray button{flex:1;min-width:70px;font-size:.85rem}#sty button{padding:6px 12px;border-radius:999px;font-size:.85rem}
// #sty button.on{outline:3px solid var(--teal)}#sty .dot{width:30px;height:30px;padding:0}
// #wrap{flex:1;min-width:0;position:relative;display:flex}
// #wrap #text{width:100%;padding-right:44px}
// #spark{position:absolute;right:4px;bottom:4px;width:36px;height:36px;padding:0;border:0;background:transparent;border-radius:50%;font-size:1.15rem}
// .media{position:relative;width:fit-content;max-width:100%}
// .msg .media img{object-fit:contain;cursor:zoom-in;height:auto;width:auto}
// .dl{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:rgba(0,0,0,.4);color:#fff!important;font-size:.95rem;text-decoration:none!important}
// .media>.dl.over{position:absolute;top:8px;right:6px;z-index:1}
// #view{position:fixed;inset:0;z-index:35;display:grid;place-items:center;background:rgba(0,0,0,.9);padding:12px}
// #view img{max-width:calc(100vw - 24px);max-height:calc(100dvh - 90px);object-fit:contain}
// #view .bar{position:absolute;top:max(10px,env(safe-area-inset-top));right:12px;display:flex;gap:10px}
// #view .bar>*{width:40px;height:40px;padding:0;font-size:1.1rem;border:0;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.18);color:#fff;text-decoration:none}
// #send{height:42px;flex:none}footer{padding-bottom:max(10px,env(safe-area-inset-bottom))}`;
// const gameBtn = footer.querySelector('[title="Play games"]'), playTop = document.querySelector('.pane header [title^="Play a game"]');
// [q('clip'), pen, gameBtn, playTop].forEach(b => b && (b.hidden = true));   // reached through ➕ instead

// const tray = el('div'), sty = el('div'); tray.id = 'tray'; sty.id = 'sty'; tray.hidden = sty.hidden = true; footer.before(tray, sty);
// const round = (label, icon) => { const b = el('button', 'tool', icon); b.title = label; b.setAttribute('aria-label', label); return b; };
// const plus = round('Add file, drawing or game', '➕'), spark = round('Neon and pop text', '✨');
// const wrap = el('div'); wrap.id = 'wrap'; text.before(wrap); wrap.append(text, spark);
// spark.className = ''; spark.id = 'spark'; spark.type = 'button';
// footer.prepend(plus);
// [['📎 File', q('clip')], ['✍️ Draw', pen], ['🎮 Games', gameBtn]].forEach(([label, target]) => {
//   if (!target) return;
//   const b = el('button', '', label); b.onclick = () => { tray.hidden = true; target.click(); }; tray.append(b);
// });
// plus.onclick = () => { tray.hidden = !tray.hidden; sty.hidden = true; q('emojis').hidden = true; };

// let mode = '', tint = 0;
// const paint = () => {
//   sty.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
//   sty.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('on', i === tint));
//   text.style.textShadow = mode ? `0 0 8px ${NEON[tint]}` : '';
//   text.style.borderColor = mode ? NEON[tint] : '';
//   text.placeholder = mode === '💥' ? 'Type your pop message' : mode ? 'Type your neon message' : 'Message';
//   spark.textContent = mode || '✨';
// };
// [['', 'Normal'], ['✨', '✨ Neon'], ['💥', '💥 Pop']].forEach(([m, label]) => {
//   const b = el('button', '', label); b.dataset.m = m; b.onclick = () => { mode = m; paint(); text.focus(); }; sty.append(b);
// });
// NEON.forEach((c, i) => {
//   const b = el('button', 'dot'); b.style.background = c; b.setAttribute('aria-label', 'Neon colour ' + (i + 1));
//   b.onclick = () => { tint = i; mode = mode || '✨'; paint(); }; sty.append(b);
// });
// spark.onclick = () => { sty.hidden = !sty.hidden; tray.hidden = true; paint(); };

// // turns the typed text into neon or pop just before your own send code reads it
// const addStyle = () => {
//   const v = text.value.trim();
//   if (!mode || !v || text.disabled || /^(✨|💥)\d?\|/.test(v)) return;
//   if (mode === '💥') clearReply();
//   text.value = ((mode === '💥' ? '💥|' : '✨' + tint + '|') + v).slice(0, 800);
//   mode = ''; sty.hidden = true; paint();
// };
// document.addEventListener('click', e => { if (e.target.id === 'send') { addStyle(); addQuote(); } }, true);
// document.addEventListener('keydown', e => {
//   if (e.target === text && e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) { addStyle(); addQuote(); }
// }, true);

// // microphone when the box is empty, Send when there is text
// const swap = () => setTimeout(() => {
//   const has = !!text.value.trim() && !rec;
//   q('send').hidden = !has; mic.hidden = has;
//   plus.disabled = spark.disabled = text.disabled;
// });
// ['click', 'input', 'keyup'].forEach(t => document.addEventListener(t, swap));
// document.addEventListener('click', e => { if (!e.target.closest('#tray,#sty,footer')) tray.hidden = sty.hidden = true; });
// new MutationObserver(swap).observe(q('hStatus'), { childList: true });
// swap();

// /* ---------- download button for photos, videos, audio ---------- */
// function addDownloads() {
//   if (!S || !S.sel) return;
//   log.querySelectorAll('.msg img,.msg video,.msg audio').forEach(media => {
//     if (media.parentNode.querySelector('.dl')) return;
//     const f = (S.chats[S.sel] || []).map(m => m.file).find(x => x && fileCache[x.fid] && fileCache[x.fid].url === media.getAttribute('src'));
//     const name = (f && f.name) || media.alt || 'attachment';
//     const a = el('a', 'dl' + (media.tagName === 'AUDIO' ? '' : ' over'), '⬇');
//     a.href = media.getAttribute('src'); a.download = name;
//     a.title = 'Download'; a.setAttribute('aria-label', 'Download ' + name);
//     media.parentNode.classList.add('media');
//     media.parentNode.append(a);
//   });
// }
// new MutationObserver(addDownloads).observe(log, { childList: true });
// addDownloads();

// /* ---------- tap a photo to see it big ---------- */
// let viewer = null;
// const closeView = () => { if (viewer) viewer.remove(); viewer = null; };
// log.addEventListener('click', e => {
//   const img = e.target.closest('.msg img');
//   if (!img || log.classList.contains('blur')) return;
//   closeView();
//   viewer = el('div'); viewer.id = 'view';
//   const big = el('img'), bar = el('div', 'bar'), save_ = el('a', '', '⬇'), close = el('button', '', '✕');
//   big.src = img.src; big.alt = img.alt;
//   save_.href = img.src; save_.download = img.alt || 'photo.jpg'; save_.setAttribute('aria-label', 'Download');
//   close.setAttribute('aria-label', 'Close'); close.onclick = closeView;
//   bar.append(save_, close); viewer.append(big, bar);
//   viewer.onclick = v => { if (v.target === viewer) closeView(); };
//   document.body.append(viewer);
// });
// document.addEventListener('keydown', e => { if (e.key === 'Escape') closeView(); });

// /* ---------- stay where you are reading + new message counter ---------- */
// css.textContent += `
// #jumpbox{position:relative;height:0;z-index:4}
// #jump{position:absolute;right:12px;bottom:10px;height:40px;min-width:40px;padding:0 10px;border-radius:20px;box-shadow:0 4px 14px rgba(0,0,0,.3)}
// #jump b{margin-left:6px;background:var(--teal);color:var(--on);border-radius:10px;padding:1px 7px;font-size:.8rem}
// #th{top:64px;right:12px;bottom:auto;align-items:center}#th small{width:100%;color:var(--soft)}#th{max-height:70dvh;overflow:auto}
// #th #reset,#th #share{width:100%;height:auto;padding:9px;border-radius:12px;font-size:.85rem}`;
// var stick = true, keepTop = 0, shownKey = null, lastOne = null;
// const readSet = new WeakSet();
// const jumpBox = el('div'), jump = el('button'); jumpBox.id = 'jumpbox'; jump.id = 'jump'; jump.hidden = true;
// jump.setAttribute('aria-label', 'Go to latest message'); jumpBox.append(jump); log.after(jumpBox);
// const nearBottom = () => log.scrollHeight - log.scrollTop - log.clientHeight < 80;
// const chatList = () => (S && S.sel && S.chats[S.sel]) || [];
// function counter() {
//   if (stick) chatList().forEach(m => readSet.add(m));
//   const n = chatList().filter(m => !m.me && !m.sys && !readSet.has(m)).length;
//   jump.hidden = stick || !S || !S.sel;
//   jump.textContent = '↓';
//   if (n) jump.append(el('b', '', n > 99 ? '99+' : String(n)));
// }
// function settle() {
//   if (sbar.hidden) log.scrollTop = stick ? log.scrollHeight : keepTop;
//   counter();
// }
// const oldRender = renderChat;
// renderChat = () => {
//   const key = S && S.sel, list = chatList(), last = list[list.length - 1];
//   stick = key !== shownKey || nearBottom() || !!(last && last.me && last !== lastOne);   // your own message jumps down
//   keepTop = log.scrollTop; shownKey = key; lastOne = last;
//   oldRender();
//   if (!stick) log.scrollTop = keepTop;
// };
// log.addEventListener('scroll', () => { stick = nearBottom(); keepTop = log.scrollTop; counter(); });
// log.addEventListener('load', () => { if (stick) log.scrollTop = log.scrollHeight; }, true);   // photos finishing
// jump.onclick = () => { stick = true; log.scrollTop = log.scrollHeight; counter(); };

// /* ---------- chat wallpaper (only on your own device) ---------- */
// const tintBg = (a, b) => `linear-gradient(160deg,${a}55,${b}55)`;
// const WALLS = ['', tintBg('#ff9a62', '#d6408f'), tintBg('#22c1ff', '#3b5bff'), tintBg('#4dd68a', '#0f766e'), tintBg('#3a1c71', '#0b1026'),
//   'radial-gradient(#ffd34d66 2px,transparent 3px),radial-gradient(#8a6dff55 2px,transparent 3px)',
//   tintBg('#f9d423', '#ff4e50'), tintBg('#fbc2eb', '#a18cd1'), tintBg('#00c9a7', '#845ec2'),
//   'repeating-linear-gradient(45deg,#ff6fa522 0 14px,transparent 14px 28px)',
//   'repeating-linear-gradient(0deg,#4f8cff30 0 1px,transparent 1px 26px),repeating-linear-gradient(90deg,#4f8cff30 0 1px,transparent 1px 26px)',
//   'radial-gradient(circle at 20% 20%,#ff3df255,transparent 45%),radial-gradient(circle at 80% 75%,#22e4ff55,transparent 45%)'];
// const wallKey = () => 'hb_wall:' + (S && S.sel);
// var wallNow = null, wallUrl = '';
// function showWall() {
//   let v = store(wallKey()) || '';
//   if (!WALLS.includes(v) && !v.startsWith('data:image/')) v = '';   // anything broken becomes the default
//   const colour = +((S && S.sel && store('hb_col:' + S.sel)) || store('hb_theme') || 0) || 0;
//   const now = colour + '|' + v;
//   if (now === wallNow) return;
//   wallNow = now;
//   if (wallUrl) { URL.revokeObjectURL(wallUrl); wallUrl = ''; }
//   if (v.startsWith('data:')) {
//     try { wallUrl = URL.createObjectURL(new Blob([Uint8Array.from(atob(v.split(',')[1]), c => c.charCodeAt(0))], { type: 'image/jpeg' })); }
//     catch (e) { v = ''; }
//   }
//   log.style.backgroundImage = wallUrl ? `url("${wallUrl}")` : v;
//   log.style.backgroundSize = wallUrl ? 'cover' : v === WALLS[5] ? '46px 46px,31px 31px' : '';
//   log.style.backgroundPosition = wallUrl ? 'center' : '';
//   theme(colour);
// }
// const setWall = v => { store(wallKey(), v); if ((store(wallKey()) || '') !== v) q('err').textContent = 'That photo is too large to save.'; showWall(); };
// const photoPick = el('input'); photoPick.type = 'file'; photoPick.accept = 'image/*'; photoPick.hidden = true; document.body.append(photoPick);
// // any photo becomes a light wallpaper (about 150 KB or less)
// function makeWall(blob) {
//   return new Promise((ok, no) => {
//     const img = new Image(), url = URL.createObjectURL(blob);
//     img.onload = () => {
//       URL.revokeObjectURL(url);
//       let side = 900, out;
//       do {
//         const k = Math.min(1, side / Math.max(img.width, img.height)), cv = document.createElement('canvas');
//         cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
//         cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
//         out = cv.toDataURL('image/jpeg', .65); side -= 150;
//       } while (out.length > 200000 && side >= 300);
//       ok(out);
//     };
//     img.onerror = () => { URL.revokeObjectURL(url); no(new Error('bad photo')); };
//     img.src = url;
//   });
// }
// photoPick.onchange = async () => {
//   const f = photoPick.files[0]; photoPick.value = '';
//   if (!f) return;
//   try { setWall(await makeWall(f)); }
//   catch (e) { q('err').textContent = 'That photo could not be opened. Try a JPG or PNG.'; }
// };
// function wallChoices(box) {
//   if (!S || !S.sel) return;
//   box.append(el('small', '', 'Wallpaper for this chat'));
//   WALLS.forEach((w, i) => {
//     const b = el('button'); b.style.background = w || 'var(--panel)'; b.style.backgroundSize = i === 5 ? '17px 17px,11px 11px' : '';
//     b.setAttribute('aria-label', i ? 'Wallpaper ' + i : 'Default wallpaper'); b.onclick = () => setWall(w); box.append(b);
//   });
//   const own = el('button', '', '🖼️'); own.title = 'Use your own photo'; own.setAttribute('aria-label', own.title); own.onclick = () => photoPick.click(); box.append(own);
//   const share = el('button', 'main', isGroupKey(S.sel) ? '👥 Set this theme for the group' : '👥 Set this theme for both');
//   share.id = 'share'; share.disabled = text.disabled;
//   share.onclick = () => { shareTheme(); box.remove(); panel = null; };
//   const reset = el('button', '', '↺ Default theme'); reset.id = 'reset';
//   reset.onclick = () => { store('hb_col:' + S.sel, 0); setWall(''); };
//   box.append(reset, share);
// }
// themeBtn.textContent = '🎨'; themeBtn.title = 'Chat theme'; themeBtn.setAttribute('aria-label', 'Chat theme');
// themeBtn.style.marginTop = ''; q('voice').before(themeBtn);
// new MutationObserver(showWall).observe(q('hTitle'), { childList: true });
// showWall();
// (async () => {
//   let keys = [];
//   try { keys = Object.keys(localStorage).filter(k => k.startsWith('hb_wall:')); } catch (e) {}
//   for (const k of keys) {
//     const v = store(k) || '';
//     if (v.startsWith('data:') && v.length > 200000) {
//       try { store(k, await makeWall(await (await fetch(v)).blob())); } catch (e) { store(k, ''); }
//     }
//   }
// })();

// /* ---------- shared theme: history note + own photo ---------- */
// // turns the theme message into a permanent chip, and applies it on the receiving side
// function themeChip(key, m) {
//   const [, colour, wall] = String(m.text).split('|'), file = m.file;
//   m.sys = true; delete m.file;
//   m.text = '🎨 ' + (m.me ? 'You' : m.name) + ' changed the chat theme';
//   if (m.me) return;
//   if (THEMES[+colour]) store('hb_col:' + key, +colour);
//   if (wall === 'photo' && file) receivePhoto(key, file);
//   else if (WALLS[+wall] !== undefined) store('hb_wall:' + key, WALLS[+wall]);
//   showWall();
// }

// async function receivePhoto(key, f) {
//   try {
//     await loadFile(f);
//     while (loading[f.fid]) await new Promise(r => setTimeout(r, 300));
//     if (!fileCache[f.fid]) throw new Error('not loaded');
//     const blob = await (await fetch(fileCache[f.fid].url)).blob();
//     const url = await makeWall(blob);
//     store('hb_wall:' + key, url);
//     if (store('hb_wall:' + key) !== url) throw new Error('storage full');
//     showWall();
//   } catch (e) { if (S) q('err').textContent = 'The wallpaper photo could not be loaded. Ask them to share it again.'; }
// }

// async function shareTheme() {
//   const key = S.sel, to = targetId(), v = store(wallKey()) || '';
//   const colour = +(store('hb_col:' + key) || store('hb_theme') || 0);
//   if (!to) return;
//   if (!v.startsWith('data:')) return sendMagic('🎨|' + colour + '|' + WALLS.indexOf(v));
//   if (sharingWall) return;
//   sharingWall = true;
//   try {
//     prog('Sharing wallpaper…');
//     const blob = await (await fetch(v)).blob(), b64 = await toBase64(blob);
//     const fid = random(20), parts = Math.ceil(b64.length / CHUNK);
//     await pool(parts, i => call('putChunk', S.code, S.id, fid, i, b64.slice(i * CHUNK, (i + 1) * CHUNK)));
//     fileCache[fid] = { url: URL.createObjectURL(blob) };
//     await sendTo(key, to, '🎨|' + colour + '|photo', { fid, name: 'wallpaper.jpg', type: blob.type || 'image/jpeg', size: blob.size, parts });
//     listSig = ''; renderList(); if (S.sel === key) renderChat();
//   } catch (e) { q('err').textContent = 'Theme not shared. ' + clean(e); }
//   prog(''); sharingWall = false;
// }
// let sharingWall = false;

// /* ---------- instant delivery: direct link for one-to-one chats, server stays the backup ---------- */
// const INSTANT = true;   // set to false to use only the server
// let peer = null, peerFor = '';
// const links = {};
// const loadPeer = () => window.Peer ? Promise.resolve() : new Promise((ok, no) => {
//   const sc = el('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js';
//   sc.onload = ok; sc.onerror = () => { sc.remove(); no(); }; document.head.append(sc);
// });
// const plainText = t => typeof t === 'string' && t.length <= 800 && !/^(💥|🎨|🗑|👁|@@G)/.test(t);
// function listen(c) {
//   const id = c.peer.slice(4);
//   c.on('open', () => { c.heard = Date.now(); links[id] = { c, at: Date.now() }; });
//   c.on('data', d => { c.heard = Date.now(); receiveLive(id, d); });
//   c.on('close', () => { if (links[id] && links[id].c === c) delete links[id]; });
//   c.on('error', () => {});
// }
// async function keepLinked() {
//   if (!INSTANT) return;
//   if (!S || isPub()) { if (peer) { peer.destroy(); peer = null; peerFor = ''; } return; }
//   try { await loadPeer(); } catch (e) { return; }
//   if (!S) return;
//   if (!peer || peer.destroyed || peerFor !== S.id) {
//     if (peer) peer.destroy();
//     Object.keys(links).forEach(k => delete links[k]);
//     peerFor = S.id; peer = new Peer('hbc-' + S.id);
//     peer.on('connection', listen); peer.on('error', () => {});
//     peer.on('open', keepLinked);
//     return;
//   }
//   if (peer.disconnected) return peer.reconnect();
//   const u = S.sel && !isGroupKey(S.sel) && userOf(S.sel), old = u && links[u.id];
//   if (!u || !u.online || !peer.open || (old && (old.c.open || Date.now() - old.at < 10000))) return;
//   const c = peer.connect('hbc-' + u.id, { reliable: true });
//   links[u.id] = { c, at: Date.now() }; listen(c);
// }
// setInterval(keepLinked, 3000);

// const fresh = new WeakMap();   // when a server message was first seen here
// const reals = key => (S.chats[key] || []).filter(m => !m.me && !m.sys && !m.live);
// function receiveLive(id, d) {
//   const u = S && !isPub() && users.find(x => x.id === id);
//   if (!u) return;
//   if (typeof d === 'string' && d.startsWith('👁|')) return gotSeen(keyName(u.name), +d.slice(d.indexOf('|') + 1));
//   if (!plainText(d)) return;
//   const key = keyName(u.name), known = reals(key), last = known[known.length - 1];
//   if (!isVisible(key)) return;   // closed chats are handled by the server, which keeps unread counts right
//   if (last && last.text === d && Date.now() - (fresh.get(last) || 0) < 5000) return;   // server was faster
//   (S.chats[key] = S.chats[key] || []).push({ live: true, pending: true, text: d, t: Date.now(), name: u.name, known: new Set(known) });
//   S.names[key] = u.name;
//   renderChat();
//   renderList();
// }
// // swaps the instant copy for the real message when the server delivers it
// function tidyLive() {
//   const key = S && S.sel;
//   if (!key || !S.chats[key]) return;
//   reals(key).forEach(m => { if (!fresh.has(m)) fresh.set(m, Date.now()); });
//   const used = new Set();
//   S.chats[key] = S.chats[key].filter(m => {
//     if (!m.live) return true;
//     const real = m.known && reals(key).find(r => !used.has(r) && !m.known.has(r) && r.text === m.text);
//     if (!real) return !!m.known && Date.now() - m.t < 60000;
//     used.add(real);
//     if (played.has(m)) played.set(real, played.get(m));   // don't replay the animation
//     return false;
//   });
// }
// const renderNow = renderChat;
// renderChat = () => { tidyLive(); renderNow(); };

// const serverCall = call;
// call = (fn, ...args) => {
//   if (fn === 'send' && !args[4] && plainText(args[3])) {
//     const u = users.find(x => x.id === args[2]), link = u && links[u.id];
//     if (link && link.c.open) { try { link.c.send(args[3]); } catch (e) {} }
//   }
//   return serverCall(fn, ...args);
// };

// // keep the phone keyboard open while sending
// [q('send'), spark].forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));

// /* ---------- cancel an upload ---------- */
// css.textContent += `#cancelUp{margin-left:10px;width:26px;height:26px;padding:0;border-radius:50%;font-size:.8rem}`;
// let job = null;
// attach = async file => {
//   const to = targetId(), key = S.sel, me = S;
//   if (!to || sending || job) { q('err').textContent = to ? 'Wait for the current upload to finish.' : 'Open a chat first.'; return; }
//   const mine = job = { stop: false };
//   const show = (t, canStop) => {
//     if (job !== mine) return;
//     prog(t);
//     if (!canStop) return;
//     const x = el('button', '', '✕'); x.id = 'cancelUp'; x.title = 'Cancel'; x.setAttribute('aria-label', 'Cancel sending');
//     x.onclick = () => { mine.stop = true; job = null; prog(''); sending = false; renderHead(); };
//     q('prog').append(x);
//   };
//   const stopped = () => mine.stop || S !== me;
//   sending = true; renderHead(); q('err').textContent = '';
//   try {
//     show('Preparing ' + file.name + '…', true);
//     const blob = await shrink(file);
//     if (blob.size > MAX_FILE) throw new Error('File is too large. The limit is 3 MB.');
//     const b64 = await toBase64(blob), fid = random(20), parts = Math.ceil(b64.length / CHUNK);
//     let done = 0;
//     await pool(parts, async i => {
//       if (stopped()) return;
//       await call('putChunk', me.code, me.id, fid, i, b64.slice(i * CHUNK, (i + 1) * CHUNK));
//       if (!stopped()) show('Sending ' + file.name + '… ' + Math.round(++done / parts * 100) + '%', true);
//     });
//     if (!stopped()) {
//       show('Finishing…', false);   // too late to cancel from here
//       const meta = { fid, name: blob.name || file.name, type: blob.type || file.type, size: blob.size, parts };
//       const caption = text.value.trim();
//       fileCache[fid] = { url: URL.createObjectURL(new Blob([blob], { type: safeType(meta.type) })) };
//       text.value = ''; text.style.height = '';
//       await sendTo(key, to, caption, meta);
//       listSig = ''; renderList(); if (key === S.sel) renderChat();
//     }
//   } catch (e) { if (!stopped()) q('err').textContent = 'Not sent. ' + clean(e); }
//   if (job === mine) { job = null; prog(''); sending = false; renderHead(); }
// };

// /* ---------- delete for me / for everyone ---------- */
// const GONE = '🚫 This message was deleted';
// function redrawChat() {
//   const list = chatList(); lastOne = list[list.length - 1];   // stay where you are
//   save(); listSig = ''; renderList(); renderChat();
// }
// function deleteForMe(key, item) {
//   S.chats[key] = (S.chats[key] || []).filter(x => x !== item);
//   redrawChat();
// }
// async function deleteForAll(key, item) {
//   const to = targetId();
//   if (!to || S.sel !== key) return;
//   try { await call('send', S.code, S.id, to, '🗑|' + item.n, null); }
//   catch (e) { q('err').textContent = 'Not deleted. ' + clean(e); return; }
//   item.text = GONE; item.deleted = true; delete item.file;
//   redrawChat();
// }
// function deleteButton(node, key) {
//   const item = (S.chats[key] || []).filter(x => !x.sys)[[...log.querySelectorAll('.msg')].indexOf(node)];
//   const b = el('button', '', '🗑 Delete');
//   b.onclick = e => {
//     e.stopPropagation();
//     if (!item) return closeMenu();
//     const choice = (label, fn) => { const c = el('button', '', label); c.onclick = fn; menu.append(c); };
//     menu.textContent = '';
//     choice('Delete for me', () => deleteForMe(key, item));
//     if (item.me && item.n && !item.deleted && canSend()) choice('Delete for everyone', () => deleteForAll(key, item));
//     choice('☑ Select more', () => startSelect(key, item));
//     choice('Cancel', () => {});
//   };
//   return b;
// }
// // someone deleted their message: only the person who sent it can remove it
// function applyDeletes() {
//   if (!S) return;
//   let changed = false;
//   Object.keys(S.chats).forEach(key => {
//     const orders = S.chats[key].filter(m => !m.me && !m.sys && String(m.text).startsWith('🗑|'));
//     orders.forEach(order => {
//       const ids = new Set(order.text.slice(order.text.indexOf('|') + 1).split(',').map(Number));
//       S.chats[key].forEach(m => { if (ids.has(m.n) && !m.me && m.name === order.name) { m.text = GONE; m.deleted = true; delete m.file; } });
//       if (S.unread[key]) S.unread[key]--;
//       changed = true;
//     });
//     if (orders.length) S.chats[key] = S.chats[key].filter(m => !orders.includes(m));
//   });
//   if (changed) { save(); listSig = ''; }
// }
// const listNow = renderList;
// renderList = () => { applyDeletes(); listNow(); };
// const chatNow = renderChat;
// renderChat = () => { applyDeletes(); chatNow(); };

// /* ---------- select several messages ---------- */
// css.textContent += `#pickbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px;padding-bottom:max(10px,env(safe-area-inset-bottom));border-top:1px solid var(--line);background:var(--card)}
// #pickbar b{flex:1;min-width:90px}#pickbar button{padding:8px 12px;font-size:.85rem}
// .msg.picked{outline:3px solid var(--gold);outline-offset:2px}`;
// let picked = null, pickKey = null;   // picked is a Set only while selecting
// const pickBar = el('div'), pickCount = el('b'), pickMine = el('button', '', 'Delete for me'), pickAll = el('button', 'main', 'For everyone'), pickStop = el('button', '', '✕');
// pickBar.id = 'pickbar'; pickBar.hidden = true; pickStop.setAttribute('aria-label', 'Cancel selection');
// pickBar.append(pickCount, pickMine, pickAll, pickStop); footer.before(pickBar);
// function paintPicked() {
//   if (!picked) return;
//   const list = chatList().filter(m => !m.sys);
//   log.querySelectorAll('.msg').forEach((node, i) => node.classList.toggle('picked', picked.has(list[i])));
//   const all = [...picked];
//   pickCount.textContent = all.length + ' selected';
//   pickMine.disabled = !all.length;
//   pickAll.hidden = !all.length || !all.every(m => m.me && m.n && !m.deleted) || !canSend();
// }
// function stopSelect() {
//   picked = null; pickBar.hidden = true; footer.hidden = false;
//   log.querySelectorAll('.picked').forEach(n => n.classList.remove('picked'));
// }
// function startSelect(key, item) {
//   closeMenu();
//   picked = new Set([item]); pickKey = key;
//   pickBar.hidden = false; footer.hidden = true; tray.hidden = sty.hidden = rbar.hidden = q('emojis').hidden = true; reply = null;
//   paintPicked();
// }
// log.addEventListener('click', e => {
//   if (!picked) return;
//   e.preventDefault(); e.stopPropagation();
//   const node = e.target.closest('.msg');
//   if (!node) return;
//   const item = chatList().filter(m => !m.sys)[[...log.querySelectorAll('.msg')].indexOf(node)];
//   if (!item || item.pending) return;
//   if (!picked.delete(item)) {
//     if (picked.size >= 50) { q('err').textContent = 'You can select up to 50 messages.'; return; }
//     picked.add(item);
//   }
//   paintPicked();
// }, true);
// pickStop.onclick = stopSelect;
// pickMine.onclick = () => {
//   const gone = picked;
//   S.chats[pickKey] = (S.chats[pickKey] || []).filter(m => !gone.has(m));
//   stopSelect(); redrawChat();
// };
// pickAll.onclick = async () => {
//   const items = [...picked], to = targetId();
//   if (!to || S.sel !== pickKey) return;
//   stopSelect();
//   // shows as deleted at once; restored if the server does not accept it
//   const before = items.map(m => ({ text: m.text, file: m.file }));
//   items.forEach(m => { m.text = GONE; m.deleted = true; delete m.file; });
//   redrawChat();
//   try { await call('send', S.code, S.id, to, '🗑|' + items.map(m => m.n).join(','), null); }
//   catch (e) {
//     if (!S) return;
//     items.forEach((m, i) => { m.text = before[i].text; if (before[i].file) m.file = before[i].file; delete m.deleted; });
//     redrawChat(); q('err').textContent = 'Not deleted. ' + clean(e);
//   }
// };
// new MutationObserver(paintPicked).observe(log, { childList: true });
// new MutationObserver(() => { if (picked && (!S || S.sel !== pickKey)) stopSelect(); }).observe(q('hTitle'), { childList: true });

// /* ---------- green ticks when seen (direct link only, no server requests) ---------- */
// css.textContent += `.msg span .tick{font-style:normal;font-weight:800;color:#5dff9b;text-shadow:0 0 2px #000,0 0 2px #000}`;
// function gotSeen(key, n) {
//   if (!n) return;
//   S.seenUp = S.seenUp || {};
//   if (n <= (S.seenUp[key] || 0)) return;
//   S.seenUp[key] = n; save(); paintTicks();   // only the ticks change, the chat is not redrawn
// }
// function paintTicks() {
//   const up = (S && S.sel && S.seenUp && S.seenUp[S.sel]) || 0;
//   const list = chatList().filter(m => !m.sys);
//   log.querySelectorAll('.msg').forEach((node, i) => {
//     const m = list[i], time = node.querySelector(':scope>span:last-of-type');
//     if (!m || !m.me || !m.n || !(m.read || m.n <= up) || !time || time.querySelector('.tick')) return;
//     time.textContent = time.textContent.replace(/\s*[✓…]+$/, ' ');
//     time.append(el('i', 'tick', '✓✓'));
//   });
// }
// new MutationObserver(paintTicks).observe(log, { childList: true });

// // tells the other person which of their messages is on my screen
// function reportSeen() {
//   if (!S || !S.sel || isGroupKey(S.sel) || !isVisible(S.sel)) return;
//   const u = userOf(S.sel), link = u && links[u.id];
//   if (!link || !link.c.open) return;
//   const n = reals(S.sel).reduce((top, m) => Math.max(top, m.n || 0), 0);
//   if (n > (link.seen || 0)) { try { link.c.send('👁|' + n); link.seen = n; } catch (e) {} }
// }
// setInterval(reportSeen, 700);

// /* ---------- reliable seen mark + healthy direct link ---------- */
// // "read" is only reported to the server once a message has been on screen (no extra requests)
// ackFor = () => {
//   let low = S.last;
//   Object.keys(S.chats).forEach(k => {
//     const n = S.unread[k] || 0;
//     if (n) S.chats[k].filter(m => !m.me && !m.sys && !m.live).slice(-n).forEach(m => { if (m.n && m.n - 1 < low) low = m.n - 1; });
//   });
//   return low;
// };
// const openNow = openChat;
// openChat = key => { openNow(key); poll(true); };   // report "seen" at once

// css.textContent += `#hStatus.fast::after{content:' · ⚡ instant'}`;
// setInterval(() => {
//   Object.keys(links).forEach(id => {
//     const c = links[id].c;
//     if (!c.open) return;
//     if (Date.now() - c.heard > 10000) { c.close(); delete links[id]; return; }   // silent for too long
//     try { c.send('👁|0'); } catch (e) {}
//   });
//   const u = S && S.sel && !isGroupKey(S.sel) && userOf(S.sel);
//   q('hStatus').classList.toggle('fast', !!(u && links[u.id] && links[u.id].c.open));
// }, 2500);

// // A reply or search belongs to one chat only
// let openKey = null;
// new MutationObserver(() => {
//   const k = S && S.sel;
//   if (k !== openKey) { openKey = k; clearReply(); sbar.hidden = true; find.value = ''; filter(); }
// }).observe(q('hTitle'), { childList: true });
// })();

// /* ---------- calls with Google Meet (needs meetLink in Code.gs) ---------- */
// (() => {
//   ['voice', 'video'].forEach(id => {
//     const btn = document.getElementById(id);
//     let busy = false;
//     btn.href = '#'; btn.removeAttribute('target');
//     btn.onclick = async e => {
//       e.preventDefault();
//       const err = document.getElementById('err'), to = targetId(), key = S && S.sel;
//       if (busy) return;
//       if (!to || !canSend()) { err.textContent = 'Open a chat with someone who is in the room first.'; return; }
//       busy = true;
//       const tab = window.open('', '_blank');   // opened now so the browser does not block it
//       if (tab) { tab.opener = null; tab.document.body.textContent = 'Creating your Google Meet…'; }
//       try {
//         const link = await call('meetLink', S.code, S.id);
//         await sendTo(key, to, (id === 'voice' ? '📞 Voice call (keep camera off): ' : '📹 Video call: ') + link);
//         listSig = ''; renderList(); if (key === S.sel) renderChat();
//         if (tab) tab.location.href = link;
//       } catch (x) {
//         if (tab) tab.close();
//         err.textContent = 'Call not started. ' + clean(x);
//       }
//       busy = false;
//     };
//   });
// })();

//-----------55555555555555----welcome page


// /* enhance.js — new look + extras for Hidden Bonding. Load AFTER games.js. No existing logic is changed. */
// (() => {
// const q = id => document.getElementById(id);
// const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
// const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; };

// /* ---------- look ---------- */
// const css = el('style');
// css.textContent = `
// :root{--a1:#6d4aff;--a2:#d6408f;--d1:#a995ff;--d2:#ff8cc6;--teal:var(--a1);--sel:color-mix(in srgb,var(--teal) 14%,var(--card))}
// @media (prefers-color-scheme:dark){:root{--teal:var(--d1);--on:#140c2e}}
// body{background:radial-gradient(70% 60% at 0 0,color-mix(in srgb,var(--a1) 28%,transparent),transparent),radial-gradient(70% 60% at 100% 100%,color-mix(in srgb,var(--a2) 28%,transparent),transparent),var(--bg)}
// button{transition:transform .12s,filter .12s}button:active{transform:scale(.95)}
// button.main,.msg.me,.badge,.av.me{background:linear-gradient(135deg,var(--teal),color-mix(in srgb,var(--teal) 45%,var(--a2)));border-color:transparent}
// #join{background:transparent}#join h1{font-size:2.4rem;text-align:center}#join p{text-align:center}
// #join input,#join>button:not(.tog):not(.link){border-radius:999px}
// .app{box-shadow:0 20px 60px rgba(0,0,0,.18)}
// #log{background-color:var(--panel);background-image:radial-gradient(color-mix(in srgb,var(--teal) 16%,transparent) 1.5px,transparent 1.5px);background-size:22px 22px}
// .msg{box-shadow:0 2px 8px rgba(0,0,0,.07);cursor:pointer;flex:none}
// .msg.new{animation:pop .25s ease-out}@keyframes pop{from{transform:translateY(8px) scale(.96);opacity:0}}
// .msg.big{font-size:2.6rem;background:none;border-color:transparent;box-shadow:none;color:var(--ink)}
// .q{display:block!important;font-size:.82rem!important;text-align:left!important;border-left:3px solid currentColor;padding:2px 8px;margin-bottom:4px}
// .tool{border-radius:50%;width:42px;height:42px;padding:0;flex:none}
// #text{border-radius:22px}
// #mic.rec{background:#d4483b;color:#fff;animation:beat 1s infinite}@keyframes beat{50%{opacity:.6}}
// #rbar,#sbar{display:flex;gap:8px;align-items:center;padding:6px 12px;border-top:1px solid var(--line);background:var(--card)}
// #rbar span{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:var(--soft)}
// #sbar input{flex:1;min-width:0;padding:6px 12px}
// #mm,#th{position:fixed;z-index:20;display:flex;flex-wrap:wrap;gap:4px;padding:8px;background:var(--card);border:1px solid var(--line);border-radius:18px;box-shadow:0 10px 30px rgba(0,0,0,.3);max-width:280px}
// #mm button{padding:6px 9px}
// #th{right:12px;bottom:12px}#th button{width:34px;height:34px;padding:0;border-radius:50%;border:2px solid var(--card)}
// .ice{display:flex;flex-direction:column;gap:8px;align-items:center}.ice button{font-weight:400;border-radius:999px;font-size:.9rem}
// #log.blur>*{filter:blur(9px)}
// .fly{position:fixed;bottom:-40px;font-size:2rem;pointer-events:none;z-index:25;animation:fly 2.4s ease-in forwards}@keyframes fly{to{transform:translateY(-105vh) rotate(25deg);opacity:0}}
// @media (max-width:700px){footer{gap:3px;padding-inline:6px}.tool{width:36px;height:36px}#send{padding-inline:11px}}
// @media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
// document.head.append(css);

// const log = q('log'), text = q('text'), footer = document.querySelector('footer');
// const typed = () => text.dispatchEvent(new Event('input'));

// /* ---------- themes ---------- */
// const THEMES = [['#6d4aff','#d6408f','#a995ff','#ff8cc6'], ['#17695f','#2d7dd2','#4cc2ad','#7ab8ff'],
//   ['#c2410c','#be185d','#ffa066','#ff85ad'], ['#1d4ed8','#7c3aed','#8ab4ff','#c4a1ff'], ['#3f6212','#0f766e','#a9d65c','#5ed6c4'],
//   ['#be123c','#f97316','#ff8da1','#ffb270'], ['#9d174d','#7e22ce','#f9a8d4','#d8b4fe'], ['#0e7490','#4f46e5','#67e8f9','#a5b4fc'],
//   ['#854d0e','#b91c1c','#fcd34d','#fca5a5'], ['#334155','#0f172a','#cbd5e1','#94a3b8']];
// const theme = i => ['--a1','--a2','--d1','--d2'].forEach((v, n) => document.documentElement.style.setProperty(v, (THEMES[i] || THEMES[0])[n]));
// theme(+store('hb_theme') || 0);
// let panel = null;
// const themeBtn = el('button', '', '🎨 Theme');
// themeBtn.onclick = e => {
//   e.stopPropagation();
//   if (panel) { panel.remove(); panel = null; return; }
//   panel = el('div'); panel.id = 'th';
//   THEMES.forEach((t, i) => { const b = el('button'); b.style.background = `linear-gradient(135deg,${t[0]},${t[1]})`; b.setAttribute('aria-label', 'Theme ' + (i + 1)); b.onclick = () => { theme(i); store(S && S.sel ? 'hb_col:' + S.sel : 'hb_theme', i); }; panel.append(b); });
//   panel.prepend(el('small', '', 'Colour'));
//   wallChoices(panel);
//   document.body.append(panel);
// };
// document.querySelector('.side-act').append(themeBtn);
// themeBtn.style.marginTop = '6px';

// /* ---------- reply, react, copy ---------- */
// let reply = null, menu = null;
// const rbar = el('div'), rtext = el('span'), rx = el('button', '', '✕');
// rbar.id = 'rbar'; rbar.hidden = true; rbar.append(rtext, rx); footer.before(rbar);
// const clearReply = () => { reply = null; rbar.hidden = true; };
// rx.onclick = clearReply;
// const addQuote = () => {
//   if (!reply || !text.value.trim() || text.disabled) return;
//   text.value = (reply + '\n' + text.value.trim()).slice(0, 800);
//   clearReply();
// };
// function quoteOf(m) {
//   const c = m.cloneNode(true);
//   const who = m.classList.contains('me') ? S.name : (c.querySelector(':scope>b') || q('hTitle')).textContent;
//   c.querySelectorAll(':scope>b,:scope>span,:scope>div').forEach(x => x.remove());
//   const t = c.textContent.replace(/\s+/g, ' ').trim() || 'Attachment';
//   return '┃ ' + who + ': ' + (t.length > 60 ? t.slice(0, 60) + '…' : t);
// }
// const closeMenu = () => { if (menu) menu.remove(); menu = null; };
// document.addEventListener('click', e => {
//   if (panel && !panel.contains(e.target)) { panel.remove(); panel = null; }
//   closeMenu();
//   const m = e.target.closest('#log .msg');
//   if (!m || e.target.closest('a,button,img,video,audio')) return;
//   const quote = quoteOf(m), key = S.sel;
//   menu = el('div'); menu.id = 'mm';
//   ['❤️','😂','👍','😮','😢','🔥'].forEach(x => {
//     const b = el('button', '', x);
//     b.onclick = () => {   // a reaction is sent as a short reply
//       if (S.sel !== key || text.disabled) return;
//       const draft = text.value; reply = null; rbar.hidden = true;
//       text.value = quote + '\n' + x; send(); text.value = draft;
//     };
//     menu.append(b);
//   });
//   const r = el('button', '', '↩ Reply'), c = el('button', '', '📋 Copy');
//   r.onclick = () => { reply = quote; rtext.textContent = quote; rbar.hidden = false; text.focus(); };
//   const copy = m.cloneNode(true);
//   copy.querySelectorAll(':scope>b,:scope>span,:scope>div').forEach(x => x.remove());
//   c.onclick = () => navigator.clipboard.writeText(copy.textContent);
//   menu.append(r, c, deleteButton(m, key)); document.body.append(menu);
//   const box = m.getBoundingClientRect();
//   menu.style.left = Math.max(8, Math.min(box.left, innerWidth - menu.offsetWidth - 8)) + 'px';
//   menu.style.top = Math.max(8, box.top - menu.offsetHeight - 4) + 'px';
// });

// /* ---------- voice notes ---------- */
// const mic = el('button', 'tool', '🎤'); mic.id = 'mic'; mic.title = 'Record a voice note'; mic.setAttribute('aria-label', mic.title);
// q('clip').after(mic);
// let rec = null, starting = false;
// mic.onclick = async () => {
//   if (rec) return rec.stop();
//   if (starting || text.disabled || q('clip').disabled) return;
//   starting = true;
//   const key = S.sel;
//   try {
//     const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
//     const parts = [], r = rec = new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
//     const stopLater = setTimeout(() => r.state === 'recording' && r.stop(), 120000);
//     r.ondataavailable = e => parts.push(e.data);
//     r.onstop = () => {
//       clearTimeout(stopLater); stream.getTracks().forEach(t => t.stop());
//       rec = null; mic.classList.remove('rec'); mic.textContent = '🎤';
//       if (!S || S.sel !== key) { q('err').textContent = 'Voice note discarded because you changed chats.'; return; }
//       const type = (r.mimeType || 'audio/webm').split(';')[0];
//       attach(new File(parts, 'voice-note.' + (type.includes('mp4') ? 'm4a' : 'webm'), { type }));
//     };
//     r.start(); mic.classList.add('rec'); mic.textContent = '⏹';
//   } catch (e) { rec = null; q('err').textContent = 'Allow microphone access to record a voice note.'; }
//   starting = false;
// };

// /* ---------- search + privacy blur ---------- */
// const sbar = el('div'), find = el('input');
// sbar.id = 'sbar'; sbar.hidden = true; find.placeholder = 'Search this chat'; sbar.append(find); log.before(sbar);
// const filter = () => { const v = sbar.hidden ? '' : find.value.toLowerCase(); log.querySelectorAll('.msg').forEach(m => m.hidden = !!v && !m.textContent.toLowerCase().includes(v)); };
// find.oninput = filter;
// const tool = (label, icon, fn) => { const b = el('button', '', icon); b.title = label; b.setAttribute('aria-label', label); b.onclick = fn; q('voice').before(b); };
// tool('Search chat', '🔍', () => { sbar.hidden = !sbar.hidden; find.value = ''; filter(); if (!sbar.hidden) find.focus(); });
// tool('Hide messages from people nearby', '🙈', () => log.classList.toggle('blur'));

// /* ---------- icebreakers, big emoji, effects ---------- */
// const ICE = ['Would you rather travel to the past or the future? ⏳', 'Two truths and a lie. You go first! 🤥', 'What song are you playing on repeat? 🎧',
//   'Describe your day in 3 emojis ✨', 'Chai or coffee? Defend your answer ☕', 'What is a small thing that made you smile today? 😊'];
// const FX = { '🎉': '🎉', '🎊': '🎊', '❤️': '❤️', '🎂': '🎂', '🔥': '🔥', 'happy birthday': '🎈', 'congratulations': '🎊', 'love you': '💖' };
// const played = new WeakMap(), loadedAt = Date.now();
// function burst(icon) {
//   for (let i = 0; i < 16; i++) {
//     const f = el('div', 'fly', icon);
//     f.style.left = Math.random() * 95 + 'vw'; f.style.animationDelay = Math.random() * .8 + 's';
//     document.body.append(f); setTimeout(() => f.remove(), 3500);
//   }
// }
// new MutationObserver(() => {
//   closeMenu();
//   const msgs = log.querySelectorAll('.msg');
//   msgs.forEach(m => {
//     const n = [...m.childNodes].find(x => x.nodeType === 3 && x.textContent.startsWith('┃ '));
//     if (n) {
//       const i = n.textContent.indexOf('\n');
//       if (i > 0) { const s = el('span', 'q', n.textContent.slice(2, i)); n.textContent = n.textContent.slice(i + 1); n.before(s); }
//     }
//     const body = [...m.childNodes].filter(x => x.nodeType === 3).map(x => x.textContent).join('').trim();
//     if (/^(\p{Extended_Pictographic}|\uFE0F|\u200D){1,8}$/u.test(body) && !m.querySelector('.q,div')) m.classList.add('big');
//   });
//   const key = S && S.sel;
//   if (!key) return;
//   const list = (S.chats[key] || []).filter(m => !m.sys), visible = isVisible(key);
//   const popped = [];
//   msgs.forEach((node, i) => {
//     const m = list[i];
//     if (!m) return;
//     if (/^(💥|🎨)\|/.test(String(m.text))) {   // pop and theme messages never stay as bubbles
//       node.style.display = 'none';
//       if (visible) popped.push([node, m]);
//       return;
//     }
//     let start = played.get(m);
//     if (start === undefined) {
//       if (!visible) { magic(node, null); return; }   // play it when the chat is opened
//       start = m.t > loadedAt - 120000 ? Date.now() : 0;
//       played.set(m, start);
//       if (start) {
//         node.classList.add('new');
//         const last = String(m.text).split('\n').pop().toLowerCase();
//         const hit = !/^[✨✍]/.test(last) && Object.keys(FX).find(k => last.includes(k));
//         if (hit) burst(FX[hit]);
//       }
//     }
//     magic(node, start ? (Date.now() - start) / 1000 : null);
//   });
//   if (popped.length) {
//     let redraw = false;
//     popped.forEach(([node, m]) => {
//       node.remove();
//       if (String(m.text).startsWith('🎨|')) { themeChip(key, m); redraw = true; return; }
//       S.chats[key] = S.chats[key].filter(x => x !== m);
//       showPop(String(m.text).slice(3), m.me ? '' : m.name);
//     });
//     save(); renderList();
//     if (redraw) renderChat();
//   }
//   if (!list.length && !text.disabled && !log.querySelector('.ice')) {
//     const box = el('div', 'ice');
//     [...ICE].sort(() => Math.random() - .5).slice(0, 3).forEach(s => { const b = el('button', '', s); b.onclick = () => { text.value = s; typed(); text.focus(); }; box.append(b); });
//     log.append(box);
//   }
//   filter();
//   settle();
// }).observe(log, { childList: true });

// /* ---------- neon pen + neon text ---------- */
// const NEON = ['#ff3df2', '#22e4ff', '#4dff88', '#ffe93d', '#ff7a2f'];
// const ABC = Array.from({ length: 94 }, (_, i) => String.fromCharCode(33 + i)).filter(c => c !== '.').join('');
// const MAX = ABC.length - 1, NS = 'http://www.w3.org/2000/svg';
// const glow = c => `0 0 2px #000,0 0 8px ${c},0 0 20px ${c}`;
// css.textContent += `
// .magic{background:#0d0820;border-radius:14px;padding:12px;margin:2px 0 4px;width:min(260px,62vw)}
// .neon{color:#fff;font:400 2rem/1.25 Pacifico,cursive;text-align:center;overflow-wrap:anywhere}
// .magic.play .neon{animation:write 2.2s linear both}@keyframes write{from{clip-path:inset(-20% 100% -20% 0)}to{clip-path:inset(-20% -10% -20% 0)}}
// .magic svg{display:block;width:100%;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
// .magic.play path{stroke-dasharray:1 2;animation:ink linear both}@keyframes ink{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
// #pad{position:fixed;inset:0;z-index:28;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;background:rgba(8,4,20,.94)}
// #pad canvas{width:min(360px,100%,55dvh);aspect-ratio:1;border:1px solid #6d4aff;border-radius:18px;touch-action:none}
// #pad input{width:min(360px,100%);background:#1b1233;color:#fff}
// #pad div{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}#pad .dot{width:34px;height:34px;border-radius:50%;padding:0}#pad .dot.on{outline:3px solid #fff}
// .msg.art,.msg.art.me{background:transparent;border-color:transparent;box-shadow:none;color:var(--ink)}
// .magic{background:transparent}
// #pad{background:rgba(8,4,20,.35)}#pad canvas{background:transparent;border:2px dashed #a995ff}
// #pop{background:transparent}#pop .magic{width:min(90vw,70dvh);animation:popin 4.5s ease forwards}`;
// const font = el('link'); font.rel = 'stylesheet'; font.href = 'https://fonts.googleapis.com/css2?family=Pacifico&display=swap'; document.head.append(font);

// // Turns a marked message into neon art. age = seconds since it first appeared, null = no animation
// function magic(node, age) {
//   if (node.querySelector('.magic')) return;
//   const t = [...node.childNodes].find(x => x.nodeType === 3 && /^[✨✍]\d\|/.test(x.textContent));
//   if (!t) return;
//   const raw = t.textContent, color = NEON[+raw[1]] || NEON[0], data = raw.slice(3);
//   const box = el('div', 'magic' + (age !== null && age < 6 ? ' play' : ''));
//   if (raw[0] === '✨') {
//     const n = el('div', 'neon', data); n.style.textShadow = glow(color); n.style.color = color;
//     if (age !== null) n.style.animationDelay = -age + 's';
//     box.append(n);
//   } else {
//     const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `-4 -4 ${MAX + 8} ${MAX + 8}`);
//     svg.style.filter = `drop-shadow(0 0 1px #000) drop-shadow(0 0 7px ${color})`;
//     let at = 0;
//     data.split('.').forEach(st => {
//       let d = '';
//       for (let i = 0; i + 1 < st.length; i += 2) d += (i ? 'L' : 'M') + ABC.indexOf(st[i]) + ' ' + ABC.indexOf(st[i + 1]);
//       if (!d) return;
//       const p = document.createElementNS(NS, 'path'), dur = Math.min(1.5, .15 + st.length / 120);
//       p.setAttribute('d', d + 'l0 0'); p.setAttribute('pathLength', '1'); p.setAttribute('stroke', color);
//       p.style.animationDuration = dur + 's'; p.style.animationDelay = at - (age || 0) + 's';
//       at += dur; svg.append(p);
//     });
//     box.append(svg);
//     if (at > 6 && age !== null && age < at) box.classList.add('play');
//   }
//   t.replaceWith(box);
//   node.classList.add('art');
// }

// function sendMagic(message) {
//   if (text.disabled) return;
//   const draft = text.value; clearReply();
//   text.value = message; send(); text.value = draft;
// }

// function openPad() {
//   if (text.disabled) return;
//   const key = S.sel, pad = el('div'), cv = el('canvas'), dots = el('div'), acts = el('div');
//   pad.id = 'pad'; cv.width = cv.height = 600; 
//   const x = cv.getContext('2d');
//   let color = 0, strokes = [], cur = null;
//   const draw = () => {
//     x.clearRect(0, 0, 600, 600); x.lineWidth = 10; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = NEON[color]; x.shadowColor = NEON[color]; x.shadowBlur = 25;
//     strokes.forEach(st => { x.beginPath(); st.forEach((p, i) => i ? x.lineTo(p[0] * 600 / MAX, p[1] * 600 / MAX) : x.moveTo(p[0] * 600 / MAX, p[1] * 600 / MAX)); x.lineTo(st[st.length - 1][0] * 600 / MAX + .1, st[st.length - 1][1] * 600 / MAX); x.stroke(); });
//   };
//   const point = e => { const r = cv.getBoundingClientRect(), f = v => Math.max(0, Math.min(MAX, Math.round(v * MAX))); return [f((e.clientX - r.left) / r.width), f((e.clientY - r.top) / r.height)]; };
//   cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); strokes.push(cur = [point(e)]); draw(); };
//   cv.onpointermove = e => { if (!cur) return; const p = point(e), l = cur[cur.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) >= 2) { cur.push(p); draw(); } };
//   cv.onpointerup = cv.onpointercancel = () => cur = null;
//   NEON.forEach((c, i) => {
//     const b = el('button', 'dot' + (i ? '' : ' on')); b.style.background = c; b.setAttribute('aria-label', 'Neon colour ' + (i + 1));
//     b.onclick = () => { color = i; dots.querySelectorAll('.dot').forEach(d => d.classList.toggle('on', d === b)); draw(); };
//     dots.append(b);
//   });
//   const btn = (label, fn, cls) => { const b = el('button', cls, label); b.onclick = fn; acts.append(b); };
//   btn('Cancel', () => pad.remove());
//   btn('Undo', () => { strokes.pop(); draw(); });
//   const pack = () => {   // thin the points until the drawing fits in one message
//     let list = strokes;
//     for (;;) {
//       const out = list.map(st => st.map(p => ABC[p[0]] + ABC[p[1]]).join('')).join('.');
//       if (out.length <= 780) return out;
//       const next = list.map(st => st.filter((_, i) => i % 2 === 0 || i === st.length - 1));
//       list = next.join() === list.join() ? next.slice(0, -1) : next;
//     }
//   };
//   btn('Send', () => {
//     if (!strokes.length) return;
//     if (S && S.sel === key) sendMagic('✍' + color + '|' + pack());
//     pad.remove();
//   }, 'main');
//   btn('💥 Pop', () => {
//     if (!strokes.length) return;
//     if (S && S.sel === key) sendMagic('💥|✍' + color + '|' + pack());
//     pad.remove();
//   }, 'main');
//   pad.append(cv, dots, acts); document.body.append(pad);
// }
// const pen = el('button', 'tool', '✍️'); pen.title = 'Neon pen and text'; pen.setAttribute('aria-label', pen.title); pen.onclick = openPad; mic.after(pen);

// // Friendly label in the people list instead of the drawing code
// const oldPlain = plain;
// plain = m => m.text.startsWith('🎨|') ? '🎨 Chat theme changed' : m.text.startsWith('💥|') ? '💥 Surprise message' : /^✍\d\|/.test(m.text) ? '✍️ Neon drawing' : /^✨\d\|/.test(m.text) ? '✨ ' + m.text.slice(3) : oldPlain(m);

// /* ---------- pop messages ---------- */
// css.textContent += `
// #pop{position:fixed;inset:0;z-index:26;display:grid;place-content:center;justify-items:center;gap:8px;padding:20px;text-align:center;pointer-events:none;background:rgba(8,4,20,.6);color:#fff}
// #pop b{font:400 clamp(2.6rem,13vw,6rem)/1.3 Pacifico,cursive;overflow-wrap:anywhere;max-width:92vw;text-shadow:0 0 8px #ff3df2,0 0 24px #ff3df2,0 0 48px #22e4ff;animation:popin 3.5s ease forwards}
// @keyframes popin{0%{transform:scale(.1) rotate(-15deg);opacity:0}15%{transform:scale(1.2) rotate(4deg);opacity:1}25%,75%{transform:scale(1);opacity:1}100%{transform:scale(2.4);opacity:0;filter:blur(12px)}}`;
// css.textContent += `
// #pop b{font-size:var(--size);max-width:88vw;max-height:80dvh;line-height:1.5;padding:0 .2em;overflow-wrap:break-word;animation:popshow .6s ease-out both}
// #pop .magic{animation:popshow .6s ease-out both}
// #pop.out>*{animation:popburst .7s ease-in forwards}#pop.out>span{opacity:0}
// @keyframes popshow{0%{transform:scale(.2) rotate(-10deg);opacity:0}70%{transform:scale(1.06);opacity:1}100%{transform:scale(1);opacity:1}}
// @keyframes popburst{30%{transform:scale(.92);opacity:1}100%{transform:scale(1.8);opacity:0;filter:blur(14px)}}`;
// function explode() {
//   for (let i = 0; i < 36; i++) {
//     const p = el('i'), a = i / 36 * Math.PI * 2, d = 25 + Math.random() * 30;
//     p.style.cssText = `position:fixed;left:50%;top:50%;width:10px;height:10px;border-radius:50%;pointer-events:none;z-index:27;background:${NEON[i % 5]};box-shadow:0 0 12px ${NEON[i % 5]}`;
//     document.body.append(p);
//     if (!p.animate) { p.remove(); continue; }
//     p.animate([{ transform: 'translate(0,0) scale(1.4)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}vmax,${Math.sin(a) * d}vmax) scale(.2)`, opacity: 0 }],
//       { duration: 900, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' }).onfinish = () => p.remove();
//   }
// }
// const popQueue = [];
// let popping = false;
// function showPop(words, from) {
//   if (words !== undefined) popQueue.push([words, from]);
//   if (popping || !popQueue.length) return;
//   popping = true;
//   const [w, f] = popQueue.shift(), layer = el('div');
//   layer.id = 'pop'; layer.setAttribute('role', 'status');
//   if (/^✍\d\|/.test(w)) { const art = el('div'); art.append(w); magic(art, 0); layer.append(art.firstChild); }
//   else layer.append(el('b', '', w));
//   const by = el('span', '', f ? 'from ' + f : ''); by.style.textShadow = '0 0 6px #000';
//   layer.append(by);
//   document.body.append(layer);
//   // wait until it has fully appeared (or been written), hold it, then burst
//   const isArt = /^✍\d\|/.test(w);
//   const hold = isArt
//     ? w.slice(3).split('.').reduce((t, st) => t + Math.min(1.5, .15 + st.length / 120), 0) * 1000 + 2500
//     : 3000 + w.length * 60;
//   layer.style.setProperty('--size', w.length <= 8 ? '18vmin' : w.length <= 25 ? '12vmin' : '8vmin');
//   setTimeout(() => {
//     layer.classList.add('out');
//     setTimeout(explode, 200);
//     setTimeout(() => { layer.remove(); popping = false; showPop(); }, 700);
//   }, hold);
// }

// /* ---------- one tidy composer ---------- */
// css.textContent += `
// #tray,#sty{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 10px;border-top:1px solid var(--line);background:var(--card)}
// #tray button{flex:1;min-width:70px;font-size:.85rem}#sty button{padding:6px 12px;border-radius:999px;font-size:.85rem}
// #sty button.on{outline:3px solid var(--teal)}#sty .dot{width:30px;height:30px;padding:0}
// #wrap{flex:1;min-width:0;position:relative;display:flex}
// #wrap #text{width:100%;padding-right:44px}
// #spark{position:absolute;right:4px;bottom:4px;width:36px;height:36px;padding:0;border:0;background:transparent;border-radius:50%;font-size:1.15rem}
// .media{position:relative;width:fit-content;max-width:100%}
// .msg .media img{object-fit:contain;cursor:zoom-in;height:auto;width:auto}
// .dl{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:rgba(0,0,0,.4);color:#fff!important;font-size:.95rem;text-decoration:none!important}
// .media>.dl.over{position:absolute;top:8px;right:6px;z-index:1}
// #view{position:fixed;inset:0;z-index:35;display:grid;place-items:center;background:rgba(0,0,0,.9);padding:12px}
// #view img{max-width:calc(100vw - 24px);max-height:calc(100dvh - 90px);object-fit:contain}
// #view .bar{position:absolute;top:max(10px,env(safe-area-inset-top));right:12px;display:flex;gap:10px}
// #view .bar>*{width:40px;height:40px;padding:0;font-size:1.1rem;border:0;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.18);color:#fff;text-decoration:none}
// #send{height:42px;flex:none}footer{padding-bottom:max(10px,env(safe-area-inset-bottom))}`;
// const gameBtn = footer.querySelector('[title="Play games"]'), playTop = document.querySelector('.pane header [title^="Play a game"]');
// [q('clip'), pen, gameBtn, playTop].forEach(b => b && (b.hidden = true));   // reached through ➕ instead

// const tray = el('div'), sty = el('div'); tray.id = 'tray'; sty.id = 'sty'; tray.hidden = sty.hidden = true; footer.before(tray, sty);
// const round = (label, icon) => { const b = el('button', 'tool', icon); b.title = label; b.setAttribute('aria-label', label); return b; };
// const plus = round('Add file, drawing or game', '➕'), spark = round('Neon and pop text', '✨');
// const wrap = el('div'); wrap.id = 'wrap'; text.before(wrap); wrap.append(text, spark);
// spark.className = ''; spark.id = 'spark'; spark.type = 'button';
// footer.prepend(plus);
// [['📎 File', q('clip')], ['✍️ Draw', pen], ['🎮 Games', gameBtn]].forEach(([label, target]) => {
//   if (!target) return;
//   const b = el('button', '', label); b.onclick = () => { tray.hidden = true; target.click(); }; tray.append(b);
// });
// plus.onclick = () => { tray.hidden = !tray.hidden; sty.hidden = true; q('emojis').hidden = true; };

// let mode = '', tint = 0;
// const paint = () => {
//   sty.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
//   sty.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('on', i === tint));
//   text.style.textShadow = mode ? `0 0 8px ${NEON[tint]}` : '';
//   text.style.borderColor = mode ? NEON[tint] : '';
//   text.placeholder = mode === '💥' ? 'Type your pop message' : mode ? 'Type your neon message' : 'Message';
//   spark.textContent = mode || '✨';
// };
// [['', 'Normal'], ['✨', '✨ Neon'], ['💥', '💥 Pop']].forEach(([m, label]) => {
//   const b = el('button', '', label); b.dataset.m = m; b.onclick = () => { mode = m; paint(); text.focus(); }; sty.append(b);
// });
// NEON.forEach((c, i) => {
//   const b = el('button', 'dot'); b.style.background = c; b.setAttribute('aria-label', 'Neon colour ' + (i + 1));
//   b.onclick = () => { tint = i; mode = mode || '✨'; paint(); }; sty.append(b);
// });
// spark.onclick = () => { sty.hidden = !sty.hidden; tray.hidden = true; paint(); };

// // turns the typed text into neon or pop just before your own send code reads it
// const addStyle = () => {
//   const v = text.value.trim();
//   if (!mode || !v || text.disabled || /^(✨|💥)\d?\|/.test(v)) return;
//   if (mode === '💥') clearReply();
//   text.value = ((mode === '💥' ? '💥|' : '✨' + tint + '|') + v).slice(0, 800);
//   mode = ''; sty.hidden = true; paint();
// };
// document.addEventListener('click', e => { if (e.target.id === 'send') { addStyle(); addQuote(); } }, true);
// document.addEventListener('keydown', e => {
//   if (e.target === text && e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) { addStyle(); addQuote(); }
// }, true);

// // microphone when the box is empty, Send when there is text
// const swap = () => setTimeout(() => {
//   const has = !!text.value.trim() && !rec;
//   q('send').hidden = !has; mic.hidden = has;
//   plus.disabled = spark.disabled = text.disabled;
// });
// ['click', 'input', 'keyup'].forEach(t => document.addEventListener(t, swap));
// document.addEventListener('click', e => { if (!e.target.closest('#tray,#sty,footer')) tray.hidden = sty.hidden = true; });
// new MutationObserver(swap).observe(q('hStatus'), { childList: true });
// swap();

// /* ---------- download button for photos, videos, audio ---------- */
// function addDownloads() {
//   if (!S || !S.sel) return;
//   log.querySelectorAll('.msg img,.msg video,.msg audio').forEach(media => {
//     if (media.parentNode.querySelector('.dl')) return;
//     const f = (S.chats[S.sel] || []).map(m => m.file).find(x => x && fileCache[x.fid] && fileCache[x.fid].url === media.getAttribute('src'));
//     const name = (f && f.name) || media.alt || 'attachment';
//     const a = el('a', 'dl' + (media.tagName === 'AUDIO' ? '' : ' over'), '⬇');
//     a.href = media.getAttribute('src'); a.download = name;
//     a.title = 'Download'; a.setAttribute('aria-label', 'Download ' + name);
//     media.parentNode.classList.add('media');
//     media.parentNode.append(a);
//   });
// }
// new MutationObserver(addDownloads).observe(log, { childList: true });
// addDownloads();

// /* ---------- tap a photo to see it big ---------- */
// let viewer = null;
// const closeView = () => { if (viewer) viewer.remove(); viewer = null; };
// log.addEventListener('click', e => {
//   const img = e.target.closest('.msg img');
//   if (!img || log.classList.contains('blur')) return;
//   closeView();
//   viewer = el('div'); viewer.id = 'view';
//   const big = el('img'), bar = el('div', 'bar'), save_ = el('a', '', '⬇'), close = el('button', '', '✕');
//   big.src = img.src; big.alt = img.alt;
//   save_.href = img.src; save_.download = img.alt || 'photo.jpg'; save_.setAttribute('aria-label', 'Download');
//   close.setAttribute('aria-label', 'Close'); close.onclick = closeView;
//   bar.append(save_, close); viewer.append(big, bar);
//   viewer.onclick = v => { if (v.target === viewer) closeView(); };
//   document.body.append(viewer);
// });
// document.addEventListener('keydown', e => { if (e.key === 'Escape') closeView(); });

// /* ---------- stay where you are reading + new message counter ---------- */
// css.textContent += `
// #jumpbox{position:relative;height:0;z-index:4}
// #jump{position:absolute;right:12px;bottom:10px;height:40px;min-width:40px;padding:0 10px;border-radius:20px;box-shadow:0 4px 14px rgba(0,0,0,.3)}
// #jump b{margin-left:6px;background:var(--teal);color:var(--on);border-radius:10px;padding:1px 7px;font-size:.8rem}
// #th{top:64px;right:12px;bottom:auto;align-items:center}#th small{width:100%;color:var(--soft)}#th{max-height:70dvh;overflow:auto}
// #th #reset,#th #share{width:100%;height:auto;padding:9px;border-radius:12px;font-size:.85rem}`;
// var stick = true, keepTop = 0, shownKey = null, lastOne = null;
// const readSet = new WeakSet();
// const jumpBox = el('div'), jump = el('button'); jumpBox.id = 'jumpbox'; jump.id = 'jump'; jump.hidden = true;
// jump.setAttribute('aria-label', 'Go to latest message'); jumpBox.append(jump); log.after(jumpBox);
// const nearBottom = () => log.scrollHeight - log.scrollTop - log.clientHeight < 80;
// const chatList = () => (S && S.sel && S.chats[S.sel]) || [];
// function counter() {
//   if (stick) chatList().forEach(m => readSet.add(m));
//   const n = chatList().filter(m => !m.me && !m.sys && !readSet.has(m)).length;
//   jump.hidden = stick || !S || !S.sel;
//   jump.textContent = '↓';
//   if (n) jump.append(el('b', '', n > 99 ? '99+' : String(n)));
// }
// function settle() {
//   if (sbar.hidden) log.scrollTop = stick ? log.scrollHeight : keepTop;
//   counter();
// }
// const oldRender = renderChat;
// renderChat = () => {
//   const key = S && S.sel, list = chatList(), last = list[list.length - 1];
//   stick = key !== shownKey || nearBottom() || !!(last && last.me && last !== lastOne);   // your own message jumps down
//   keepTop = log.scrollTop; shownKey = key; lastOne = last;
//   oldRender();
//   if (!stick) log.scrollTop = keepTop;
// };
// log.addEventListener('scroll', () => { stick = nearBottom(); keepTop = log.scrollTop; counter(); });
// log.addEventListener('load', () => { if (stick) log.scrollTop = log.scrollHeight; }, true);   // photos finishing
// jump.onclick = () => { stick = true; log.scrollTop = log.scrollHeight; counter(); };

// /* ---------- chat wallpaper (only on your own device) ---------- */
// const tintBg = (a, b) => `linear-gradient(160deg,${a}55,${b}55)`;
// const WALLS = ['', tintBg('#ff9a62', '#d6408f'), tintBg('#22c1ff', '#3b5bff'), tintBg('#4dd68a', '#0f766e'), tintBg('#3a1c71', '#0b1026'),
//   'radial-gradient(#ffd34d66 2px,transparent 3px),radial-gradient(#8a6dff55 2px,transparent 3px)',
//   tintBg('#f9d423', '#ff4e50'), tintBg('#fbc2eb', '#a18cd1'), tintBg('#00c9a7', '#845ec2'),
//   'repeating-linear-gradient(45deg,#ff6fa522 0 14px,transparent 14px 28px)',
//   'repeating-linear-gradient(0deg,#4f8cff30 0 1px,transparent 1px 26px),repeating-linear-gradient(90deg,#4f8cff30 0 1px,transparent 1px 26px)',
//   'radial-gradient(circle at 20% 20%,#ff3df255,transparent 45%),radial-gradient(circle at 80% 75%,#22e4ff55,transparent 45%)'];
// const wallKey = () => 'hb_wall:' + (S && S.sel);
// var wallNow = null, wallUrl = '';
// function showWall() {
//   let v = store(wallKey()) || '';
//   if (!WALLS.includes(v) && !v.startsWith('data:image/')) v = '';   // anything broken becomes the default
//   const colour = +((S && S.sel && store('hb_col:' + S.sel)) || store('hb_theme') || 0) || 0;
//   const now = colour + '|' + v;
//   if (now === wallNow) return;
//   wallNow = now;
//   if (wallUrl) { URL.revokeObjectURL(wallUrl); wallUrl = ''; }
//   if (v.startsWith('data:')) {
//     try { wallUrl = URL.createObjectURL(new Blob([Uint8Array.from(atob(v.split(',')[1]), c => c.charCodeAt(0))], { type: 'image/jpeg' })); }
//     catch (e) { v = ''; }
//   }
//   log.style.backgroundImage = wallUrl ? `url("${wallUrl}")` : v;
//   log.style.backgroundSize = wallUrl ? 'cover' : v === WALLS[5] ? '46px 46px,31px 31px' : '';
//   log.style.backgroundPosition = wallUrl ? 'center' : '';
//   theme(colour);
// }
// const setWall = v => { store(wallKey(), v); if ((store(wallKey()) || '') !== v) q('err').textContent = 'That photo is too large to save.'; showWall(); };
// const photoPick = el('input'); photoPick.type = 'file'; photoPick.accept = 'image/*'; photoPick.hidden = true; document.body.append(photoPick);
// // any photo becomes a light wallpaper (about 150 KB or less)
// function makeWall(blob) {
//   return new Promise((ok, no) => {
//     const img = new Image(), url = URL.createObjectURL(blob);
//     img.onload = () => {
//       URL.revokeObjectURL(url);
//       let side = 900, out;
//       do {
//         const k = Math.min(1, side / Math.max(img.width, img.height)), cv = document.createElement('canvas');
//         cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
//         cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
//         out = cv.toDataURL('image/jpeg', .65); side -= 150;
//       } while (out.length > 200000 && side >= 300);
//       ok(out);
//     };
//     img.onerror = () => { URL.revokeObjectURL(url); no(new Error('bad photo')); };
//     img.src = url;
//   });
// }
// photoPick.onchange = async () => {
//   const f = photoPick.files[0]; photoPick.value = '';
//   if (!f) return;
//   try { setWall(await makeWall(f)); }
//   catch (e) { q('err').textContent = 'That photo could not be opened. Try a JPG or PNG.'; }
// };
// function wallChoices(box) {
//   if (!S || !S.sel) return;
//   box.append(el('small', '', 'Wallpaper for this chat'));
//   WALLS.forEach((w, i) => {
//     const b = el('button'); b.style.background = w || 'var(--panel)'; b.style.backgroundSize = i === 5 ? '17px 17px,11px 11px' : '';
//     b.setAttribute('aria-label', i ? 'Wallpaper ' + i : 'Default wallpaper'); b.onclick = () => setWall(w); box.append(b);
//   });
//   const own = el('button', '', '🖼️'); own.title = 'Use your own photo'; own.setAttribute('aria-label', own.title); own.onclick = () => photoPick.click(); box.append(own);
//   const share = el('button', 'main', isGroupKey(S.sel) ? '👥 Set this theme for the group' : '👥 Set this theme for both');
//   share.id = 'share'; share.disabled = text.disabled;
//   share.onclick = () => { shareTheme(); box.remove(); panel = null; };
//   const reset = el('button', '', '↺ Default theme'); reset.id = 'reset';
//   reset.onclick = () => { store('hb_col:' + S.sel, 0); setWall(''); };
//   box.append(reset, share);
// }
// themeBtn.textContent = '🎨'; themeBtn.title = 'Chat theme'; themeBtn.setAttribute('aria-label', 'Chat theme');
// themeBtn.style.marginTop = ''; q('voice').before(themeBtn);
// new MutationObserver(showWall).observe(q('hTitle'), { childList: true });
// showWall();
// (async () => {
//   let keys = [];
//   try { keys = Object.keys(localStorage).filter(k => k.startsWith('hb_wall:')); } catch (e) {}
//   for (const k of keys) {
//     const v = store(k) || '';
//     if (v.startsWith('data:') && v.length > 200000) {
//       try { store(k, await makeWall(await (await fetch(v)).blob())); } catch (e) { store(k, ''); }
//     }
//   }
// })();

// /* ---------- shared theme: history note + own photo ---------- */
// // turns the theme message into a permanent chip, and applies it on the receiving side
// function themeChip(key, m) {
//   const [, colour, wall] = String(m.text).split('|'), file = m.file;
//   m.sys = true; delete m.file;
//   m.text = '🎨 ' + (m.me ? 'You' : m.name) + ' changed the chat theme';
//   if (m.me) return;
//   if (THEMES[+colour]) store('hb_col:' + key, +colour);
//   if (wall === 'photo' && file) receivePhoto(key, file);
//   else if (WALLS[+wall] !== undefined) store('hb_wall:' + key, WALLS[+wall]);
//   showWall();
// }

// async function receivePhoto(key, f) {
//   try {
//     await loadFile(f);
//     while (loading[f.fid]) await new Promise(r => setTimeout(r, 300));
//     if (!fileCache[f.fid]) throw new Error('not loaded');
//     const blob = await (await fetch(fileCache[f.fid].url)).blob();
//     const url = await makeWall(blob);
//     store('hb_wall:' + key, url);
//     if (store('hb_wall:' + key) !== url) throw new Error('storage full');
//     showWall();
//   } catch (e) { if (S) q('err').textContent = 'The wallpaper photo could not be loaded. Ask them to share it again.'; }
// }

// async function shareTheme() {
//   const key = S.sel, to = targetId(), v = store(wallKey()) || '';
//   const colour = +(store('hb_col:' + key) || store('hb_theme') || 0);
//   if (!to) return;
//   if (!v.startsWith('data:')) return sendMagic('🎨|' + colour + '|' + WALLS.indexOf(v));
//   if (sharingWall) return;
//   sharingWall = true;
//   try {
//     prog('Sharing wallpaper…');
//     const blob = await (await fetch(v)).blob(), b64 = await toBase64(blob);
//     const fid = random(20), parts = Math.ceil(b64.length / CHUNK);
//     await pool(parts, i => call('putChunk', S.code, S.id, fid, i, b64.slice(i * CHUNK, (i + 1) * CHUNK)));
//     fileCache[fid] = { url: URL.createObjectURL(blob) };
//     await sendTo(key, to, '🎨|' + colour + '|photo', { fid, name: 'wallpaper.jpg', type: blob.type || 'image/jpeg', size: blob.size, parts });
//     listSig = ''; renderList(); if (S.sel === key) renderChat();
//   } catch (e) { q('err').textContent = 'Theme not shared. ' + clean(e); }
//   prog(''); sharingWall = false;
// }
// let sharingWall = false;

// /* ---------- instant delivery: direct link for one-to-one chats, server stays the backup ---------- */
// const INSTANT = true;   // set to false to use only the server
// let peer = null, peerFor = '';
// const links = {};
// const loadPeer = () => window.Peer ? Promise.resolve() : new Promise((ok, no) => {
//   const sc = el('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js';
//   sc.onload = ok; sc.onerror = () => { sc.remove(); no(); }; document.head.append(sc);
// });
// const plainText = t => typeof t === 'string' && t.length <= 800 && !/^(💥|🎨|🗑|👁|@@G)/.test(t);
// function listen(c) {
//   const id = c.peer.slice(4);
//   c.on('open', () => { c.heard = Date.now(); links[id] = { c, at: Date.now() }; });
//   c.on('data', d => { c.heard = Date.now(); receiveLive(id, d); });
//   c.on('close', () => { if (links[id] && links[id].c === c) delete links[id]; });
//   c.on('error', () => {});
// }
// async function keepLinked() {
//   if (!INSTANT) return;
//   if (!S || isPub()) { if (peer) { peer.destroy(); peer = null; peerFor = ''; } return; }
//   try { await loadPeer(); } catch (e) { return; }
//   if (!S) return;
//   if (!peer || peer.destroyed || peerFor !== S.id) {
//     if (peer) peer.destroy();
//     Object.keys(links).forEach(k => delete links[k]);
//     peerFor = S.id; peer = new Peer('hbc-' + S.id);
//     peer.on('connection', listen); peer.on('error', () => {});
//     peer.on('open', keepLinked);
//     return;
//   }
//   if (peer.disconnected) return peer.reconnect();
//   const u = S.sel && !isGroupKey(S.sel) && userOf(S.sel), old = u && links[u.id];
//   if (!u || !u.online || !peer.open || (old && (old.c.open || Date.now() - old.at < 10000))) return;
//   const c = peer.connect('hbc-' + u.id, { reliable: true });
//   links[u.id] = { c, at: Date.now() }; listen(c);
// }
// setInterval(keepLinked, 3000);

// const fresh = new WeakMap();   // when a server message was first seen here
// const reals = key => (S.chats[key] || []).filter(m => !m.me && !m.sys && !m.live);
// function receiveLive(id, d) {
//   const u = S && !isPub() && users.find(x => x.id === id);
//   if (!u) return;
//   if (typeof d === 'string' && d.startsWith('👁|')) return gotSeen(keyName(u.name), +d.slice(d.indexOf('|') + 1));
//   if (!plainText(d)) return;
//   const key = keyName(u.name), known = reals(key), last = known[known.length - 1];
//   if (!isVisible(key)) return;   // closed chats are handled by the server, which keeps unread counts right
//   if (last && last.text === d && Date.now() - (fresh.get(last) || 0) < 5000) return;   // server was faster
//   (S.chats[key] = S.chats[key] || []).push({ live: true, pending: true, text: d, t: Date.now(), name: u.name, known: new Set(known) });
//   S.names[key] = u.name;
//   renderChat();
//   renderList();
// }
// // swaps the instant copy for the real message when the server delivers it
// function tidyLive() {
//   const key = S && S.sel;
//   if (!key || !S.chats[key]) return;
//   reals(key).forEach(m => { if (!fresh.has(m)) fresh.set(m, Date.now()); });
//   const used = new Set();
//   S.chats[key] = S.chats[key].filter(m => {
//     if (!m.live) return true;
//     const real = m.known && reals(key).find(r => !used.has(r) && !m.known.has(r) && r.text === m.text);
//     if (!real) return !!m.known && Date.now() - m.t < 60000;
//     used.add(real);
//     if (played.has(m)) played.set(real, played.get(m));   // don't replay the animation
//     return false;
//   });
// }
// const renderNow = renderChat;
// renderChat = () => { tidyLive(); renderNow(); };

// const serverCall = call;
// call = (fn, ...args) => {
//   if (fn === 'send' && !args[4] && plainText(args[3])) {
//     const u = users.find(x => x.id === args[2]), link = u && links[u.id];
//     if (link && link.c.open) { try { link.c.send(args[3]); } catch (e) {} }
//   }
//   return serverCall(fn, ...args);
// };

// // keep the phone keyboard open while sending
// [q('send'), spark].forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));

// /* ---------- cancel an upload ---------- */
// css.textContent += `#cancelUp{margin-left:10px;width:26px;height:26px;padding:0;border-radius:50%;font-size:.8rem}`;
// let job = null;
// attach = async file => {
//   const to = targetId(), key = S.sel, me = S;
//   if (!to || sending || job) { q('err').textContent = to ? 'Wait for the current upload to finish.' : 'Open a chat first.'; return; }
//   const mine = job = { stop: false };
//   const show = (t, canStop) => {
//     if (job !== mine) return;
//     prog(t);
//     if (!canStop) return;
//     const x = el('button', '', '✕'); x.id = 'cancelUp'; x.title = 'Cancel'; x.setAttribute('aria-label', 'Cancel sending');
//     x.onclick = () => { mine.stop = true; job = null; prog(''); sending = false; renderHead(); };
//     q('prog').append(x);
//   };
//   const stopped = () => mine.stop || S !== me;
//   sending = true; renderHead(); q('err').textContent = '';
//   try {
//     show('Preparing ' + file.name + '…', true);
//     const blob = await shrink(file);
//     if (blob.size > MAX_FILE) throw new Error('File is too large. The limit is 3 MB.');
//     const b64 = await toBase64(blob), fid = random(20), parts = Math.ceil(b64.length / CHUNK);
//     let done = 0;
//     await pool(parts, async i => {
//       if (stopped()) return;
//       await call('putChunk', me.code, me.id, fid, i, b64.slice(i * CHUNK, (i + 1) * CHUNK));
//       if (!stopped()) show('Sending ' + file.name + '… ' + Math.round(++done / parts * 100) + '%', true);
//     });
//     if (!stopped()) {
//       show('Finishing…', false);   // too late to cancel from here
//       const meta = { fid, name: blob.name || file.name, type: blob.type || file.type, size: blob.size, parts };
//       const caption = text.value.trim();
//       fileCache[fid] = { url: URL.createObjectURL(new Blob([blob], { type: safeType(meta.type) })) };
//       text.value = ''; text.style.height = '';
//       await sendTo(key, to, caption, meta);
//       listSig = ''; renderList(); if (key === S.sel) renderChat();
//     }
//   } catch (e) { if (!stopped()) q('err').textContent = 'Not sent. ' + clean(e); }
//   if (job === mine) { job = null; prog(''); sending = false; renderHead(); }
// };

// /* ---------- delete for me / for everyone ---------- */
// const GONE = '🚫 This message was deleted';
// function redrawChat() {
//   const list = chatList(); lastOne = list[list.length - 1];   // stay where you are
//   save(); listSig = ''; renderList(); renderChat();
// }
// function deleteForMe(key, item) {
//   S.chats[key] = (S.chats[key] || []).filter(x => x !== item);
//   redrawChat();
// }
// async function deleteForAll(key, item) {
//   const to = targetId();
//   if (!to || S.sel !== key) return;
//   try { await call('send', S.code, S.id, to, '🗑|' + item.n, null); }
//   catch (e) { q('err').textContent = 'Not deleted. ' + clean(e); return; }
//   item.text = GONE; item.deleted = true; delete item.file;
//   redrawChat();
// }
// function deleteButton(node, key) {
//   const item = (S.chats[key] || []).filter(x => !x.sys)[[...log.querySelectorAll('.msg')].indexOf(node)];
//   const b = el('button', '', '🗑 Delete');
//   b.onclick = e => {
//     e.stopPropagation();
//     if (!item) return closeMenu();
//     const choice = (label, fn) => { const c = el('button', '', label); c.onclick = fn; menu.append(c); };
//     menu.textContent = '';
//     choice('Delete for me', () => deleteForMe(key, item));
//     if (item.me && item.n && !item.deleted && canSend()) choice('Delete for everyone', () => deleteForAll(key, item));
//     choice('☑ Select more', () => startSelect(key, item));
//     choice('Cancel', () => {});
//   };
//   return b;
// }
// // someone deleted their message: only the person who sent it can remove it
// function applyDeletes() {
//   if (!S) return;
//   let changed = false;
//   Object.keys(S.chats).forEach(key => {
//     const orders = S.chats[key].filter(m => !m.me && !m.sys && String(m.text).startsWith('🗑|'));
//     orders.forEach(order => {
//       const ids = new Set(order.text.slice(order.text.indexOf('|') + 1).split(',').map(Number));
//       S.chats[key].forEach(m => { if (ids.has(m.n) && !m.me && m.name === order.name) { m.text = GONE; m.deleted = true; delete m.file; } });
//       if (S.unread[key]) S.unread[key]--;
//       changed = true;
//     });
//     if (orders.length) S.chats[key] = S.chats[key].filter(m => !orders.includes(m));
//   });
//   if (changed) { save(); listSig = ''; }
// }
// const listNow = renderList;
// renderList = () => { applyDeletes(); listNow(); };
// const chatNow = renderChat;
// renderChat = () => { applyDeletes(); chatNow(); };

// /* ---------- select several messages ---------- */
// css.textContent += `#pickbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px;padding-bottom:max(10px,env(safe-area-inset-bottom));border-top:1px solid var(--line);background:var(--card)}
// #pickbar b{flex:1;min-width:90px}#pickbar button{padding:8px 12px;font-size:.85rem}
// .msg.picked{outline:3px solid var(--gold);outline-offset:2px}`;
// let picked = null, pickKey = null;   // picked is a Set only while selecting
// const pickBar = el('div'), pickCount = el('b'), pickMine = el('button', '', 'Delete for me'), pickAll = el('button', 'main', 'For everyone'), pickStop = el('button', '', '✕');
// pickBar.id = 'pickbar'; pickBar.hidden = true; pickStop.setAttribute('aria-label', 'Cancel selection');
// pickBar.append(pickCount, pickMine, pickAll, pickStop); footer.before(pickBar);
// function paintPicked() {
//   if (!picked) return;
//   const list = chatList().filter(m => !m.sys);
//   log.querySelectorAll('.msg').forEach((node, i) => node.classList.toggle('picked', picked.has(list[i])));
//   const all = [...picked];
//   pickCount.textContent = all.length + ' selected';
//   pickMine.disabled = !all.length;
//   pickAll.hidden = !all.length || !all.every(m => m.me && m.n && !m.deleted) || !canSend();
// }
// function stopSelect() {
//   picked = null; pickBar.hidden = true; footer.hidden = false;
//   log.querySelectorAll('.picked').forEach(n => n.classList.remove('picked'));
// }
// function startSelect(key, item) {
//   closeMenu();
//   picked = new Set([item]); pickKey = key;
//   pickBar.hidden = false; footer.hidden = true; tray.hidden = sty.hidden = rbar.hidden = q('emojis').hidden = true; reply = null;
//   paintPicked();
// }
// log.addEventListener('click', e => {
//   if (!picked) return;
//   e.preventDefault(); e.stopPropagation();
//   const node = e.target.closest('.msg');
//   if (!node) return;
//   const item = chatList().filter(m => !m.sys)[[...log.querySelectorAll('.msg')].indexOf(node)];
//   if (!item || item.pending) return;
//   if (!picked.delete(item)) {
//     if (picked.size >= 50) { q('err').textContent = 'You can select up to 50 messages.'; return; }
//     picked.add(item);
//   }
//   paintPicked();
// }, true);
// pickStop.onclick = stopSelect;
// pickMine.onclick = () => {
//   const gone = picked;
//   S.chats[pickKey] = (S.chats[pickKey] || []).filter(m => !gone.has(m));
//   stopSelect(); redrawChat();
// };
// pickAll.onclick = async () => {
//   const items = [...picked], to = targetId();
//   if (!to || S.sel !== pickKey) return;
//   stopSelect();
//   // shows as deleted at once; restored if the server does not accept it
//   const before = items.map(m => ({ text: m.text, file: m.file }));
//   items.forEach(m => { m.text = GONE; m.deleted = true; delete m.file; });
//   redrawChat();
//   try { await call('send', S.code, S.id, to, '🗑|' + items.map(m => m.n).join(','), null); }
//   catch (e) {
//     if (!S) return;
//     items.forEach((m, i) => { m.text = before[i].text; if (before[i].file) m.file = before[i].file; delete m.deleted; });
//     redrawChat(); q('err').textContent = 'Not deleted. ' + clean(e);
//   }
// };
// new MutationObserver(paintPicked).observe(log, { childList: true });
// new MutationObserver(() => { if (picked && (!S || S.sel !== pickKey)) stopSelect(); }).observe(q('hTitle'), { childList: true });

// /* ---------- green ticks when seen (direct link only, no server requests) ---------- */
// css.textContent += `.msg span .tick{font-style:normal;font-weight:800;color:#5dff9b;text-shadow:0 0 2px #000,0 0 2px #000}`;
// function gotSeen(key, n) {
//   if (!n) return;
//   S.seenUp = S.seenUp || {};
//   if (n <= (S.seenUp[key] || 0)) return;
//   S.seenUp[key] = n; save(); paintTicks();   // only the ticks change, the chat is not redrawn
// }
// function paintTicks() {
//   const up = (S && S.sel && S.seenUp && S.seenUp[S.sel]) || 0;
//   const list = chatList().filter(m => !m.sys);
//   log.querySelectorAll('.msg').forEach((node, i) => {
//     const m = list[i], time = node.querySelector(':scope>span:last-of-type');
//     if (!m || !m.me || !m.n || !(m.read || m.n <= up) || !time || time.querySelector('.tick')) return;
//     time.textContent = time.textContent.replace(/\s*[✓…]+$/, ' ');
//     time.append(el('i', 'tick', '✓✓'));
//   });
// }
// new MutationObserver(paintTicks).observe(log, { childList: true });

// // tells the other person which of their messages is on my screen
// function reportSeen() {
//   if (!S || !S.sel || isGroupKey(S.sel) || !isVisible(S.sel)) return;
//   const u = userOf(S.sel), link = u && links[u.id];
//   if (!link || !link.c.open) return;
//   const n = reals(S.sel).reduce((top, m) => Math.max(top, m.n || 0), 0);
//   if (n > (link.seen || 0)) { try { link.c.send('👁|' + n); link.seen = n; } catch (e) {} }
// }
// setInterval(reportSeen, 700);

// /* ---------- reliable seen mark + healthy direct link ---------- */
// // "read" is only reported to the server once a message has been on screen (no extra requests)
// ackFor = () => {
//   let low = S.last;
//   Object.keys(S.chats).forEach(k => {
//     const n = S.unread[k] || 0;
//     if (n) S.chats[k].filter(m => !m.me && !m.sys && !m.live).slice(-n).forEach(m => { if (m.n && m.n - 1 < low) low = m.n - 1; });
//   });
//   return low;
// };
// const openNow = openChat;
// openChat = key => { openNow(key); poll(true); };   // report "seen" at once

// css.textContent += `#hStatus.fast::after{content:' · ⚡ instant'}`;
// setInterval(() => {
//   Object.keys(links).forEach(id => {
//     const c = links[id].c;
//     if (!c.open) return;
//     if (Date.now() - c.heard > 10000) { c.close(); delete links[id]; return; }   // silent for too long
//     try { c.send('👁|0'); } catch (e) {}
//   });
//   const u = S && S.sel && !isGroupKey(S.sel) && userOf(S.sel);
//   q('hStatus').classList.toggle('fast', !!(u && links[u.id] && links[u.id].c.open));
// }, 2500);

// /* ---------- welcome page, then slide into the chat ---------- */
// css.textContent += `
// .app{position:relative;overflow:hidden;overflow:clip}
// .app .side,.app.open .side{display:flex;width:100%;border:0;transition:transform .3s ease}
// .app.open .side{transform:translateX(-30%)}
// .app .pane,.app.open .pane{display:flex;position:absolute;inset:0;z-index:2;background:var(--panel)}
// .app .pane{transform:translateX(100%);visibility:hidden;transition:transform .3s ease,visibility 0s .3s}
// .app.open .pane{transform:none;visibility:visible;transition:transform .3s ease}
// .app .back{display:block}
// #hello{padding:22px 16px 6px;text-align:center}#hello b{display:block;font-size:1.6rem}#hello span{color:var(--soft)}
// @media (prefers-reduced-motion:reduce){.app .side,.app .pane{transition:none!important}}`;
// const app = q('chat'), hello = el('div'), helloName = el('b'), helloInfo = el('span');
// hello.id = 'hello'; hello.append(helloName, helloInfo); q('count').before(hello);
// function greet() {
//   if (!S) return;
//   const on = users.filter(u => u.online).length;
//   helloName.textContent = 'Welcome, ' + S.name + ' 👋';
//   helloInfo.textContent = on ? '🟢 ' + on + ' online now · tap a name to chat' : 'No one else is online right now';
// }
// const listBefore = renderList;
// renderList = () => { listBefore(); greet(); };

// // no chat counts as open while the welcome page is showing
// function closeChat() {
//   if (!S || app.classList.contains('open')) return;
//   S.sel = null; save(); listSig = ''; renderAll();
// }
// q('back').addEventListener('click', () => {
//   setTimeout(closeChat, 300);   // after the slide
//   if (history.state && history.state.hb) history.back();
// });
// new MutationObserver(() => { if (!app.hidden) closeChat(); }).observe(app, { attributes: true, attributeFilter: ['hidden'] });
// // the phone's own back button also returns to the welcome page
// new MutationObserver(() => {
//   if (app.classList.contains('open') && !(history.state && history.state.hb)) history.pushState({ hb: 1 }, '');
// }).observe(app, { attributes: true, attributeFilter: ['class'] });
// window.addEventListener('popstate', () => { if (app.classList.contains('open')) q('back').click(); });
// app.addEventListener('scroll', () => { app.scrollLeft = 0; });

// // A reply or search belongs to one chat only
// let openKey = null;
// new MutationObserver(() => {
//   const k = S && S.sel;
//   if (k !== openKey) { openKey = k; clearReply(); sbar.hidden = true; find.value = ''; filter(); }
// }).observe(q('hTitle'), { childList: true });
// })();

// /* ---------- calls with Google Meet (needs meetLink in Code.gs) ---------- */
// (() => {
//   ['voice', 'video'].forEach(id => {
//     const btn = document.getElementById(id);
//     let busy = false;
//     btn.href = '#'; btn.removeAttribute('target');
//     btn.onclick = async e => {
//       e.preventDefault();
//       const err = document.getElementById('err'), to = targetId(), key = S && S.sel;
//       if (busy) return;
//       if (!to || !canSend()) { err.textContent = 'Open a chat with someone who is in the room first.'; return; }
//       busy = true;
//       const tab = window.open('', '_blank');   // opened now so the browser does not block it
//       if (tab) { tab.opener = null; tab.document.body.textContent = 'Creating your Google Meet…'; }
//       try {
//         const link = await call('meetLink', S.code, S.id);
//         await sendTo(key, to, (id === 'voice' ? '📞 Voice call (keep camera off): ' : '📹 Video call: ') + link);
//         listSig = ''; renderList(); if (key === S.sel) renderChat();
//         if (tab) tab.location.href = link;
//       } catch (x) {
//         if (tab) tab.close();
//         err.textContent = 'Call not started. ' + clean(x);
//       }
//       busy = false;
//     };
//   });
// })();

//-----------6666666---Instant and speed enhance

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
  ['#c2410c','#be185d','#ffa066','#ff85ad'], ['#1d4ed8','#7c3aed','#8ab4ff','#c4a1ff'], ['#3f6212','#0f766e','#a9d65c','#5ed6c4'],
  ['#be123c','#f97316','#ff8da1','#ffb270'], ['#9d174d','#7e22ce','#f9a8d4','#d8b4fe'], ['#0e7490','#4f46e5','#67e8f9','#a5b4fc'],
  ['#854d0e','#b91c1c','#fcd34d','#fca5a5'], ['#334155','#0f172a','#cbd5e1','#94a3b8']];
const theme = i => ['--a1','--a2','--d1','--d2'].forEach((v, n) => document.documentElement.style.setProperty(v, (THEMES[i] || THEMES[0])[n]));
theme(+store('hb_theme') || 0);
let panel = null;
const themeBtn = el('button', '', '🎨 Theme');
themeBtn.onclick = e => {
  e.stopPropagation();
  if (panel) { panel.remove(); panel = null; return; }
  panel = el('div'); panel.id = 'th';
  THEMES.forEach((t, i) => { const b = el('button'); b.style.background = `linear-gradient(135deg,${t[0]},${t[1]})`; b.setAttribute('aria-label', 'Theme ' + (i + 1)); b.onclick = () => { theme(i); store(S && S.sel ? 'hb_col:' + S.sel : 'hb_theme', i); }; panel.append(b); });
  panel.prepend(el('small', '', 'Colour'));
  wallChoices(panel);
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
  menu.append(r, c, deleteButton(m, key)); document.body.append(menu);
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
const played = new WeakMap(), loadedAt = Date.now();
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
  const list = (S.chats[key] || []).filter(m => !m.sys), visible = isVisible(key);
  const popped = [];
  msgs.forEach((node, i) => {
    const m = list[i];
    if (!m) return;
    if (/^(💥|🎨)\|/.test(String(m.text))) {   // pop and theme messages never stay as bubbles
      node.style.display = 'none';
      if (visible) popped.push([node, m]);
      return;
    }
    let start = played.get(m);
    if (start === undefined) {
      if (!visible) { magic(node, null); return; }   // play it when the chat is opened
      start = m.t > loadedAt - 120000 ? Date.now() : 0;
      played.set(m, start);
      if (start) {
        node.classList.add('new');
        const last = String(m.text).split('\n').pop().toLowerCase();
        const hit = !/^[✨✍]/.test(last) && Object.keys(FX).find(k => last.includes(k));
        if (hit) burst(FX[hit]);
      }
    }
    magic(node, start ? (Date.now() - start) / 1000 : null);
  });
  if (popped.length) {
    let redraw = false;
    popped.forEach(([node, m]) => {
      node.remove();
      if (String(m.text).startsWith('🎨|')) { themeChip(key, m); redraw = true; return; }
      S.chats[key] = S.chats[key].filter(x => x !== m);
      showPop(String(m.text).slice(3), m.me ? '' : m.name);
    });
    save(); renderList();
    if (redraw) renderChat();
  }
  if (!list.length && !text.disabled && !log.querySelector('.ice')) {
    const box = el('div', 'ice');
    [...ICE].sort(() => Math.random() - .5).slice(0, 3).forEach(s => { const b = el('button', '', s); b.onclick = () => { text.value = s; typed(); text.focus(); }; box.append(b); });
    log.append(box);
  }
  filter();
  settle();
}).observe(log, { childList: true });

/* ---------- neon pen + neon text ---------- */
const NEON = ['#ff3df2', '#22e4ff', '#4dff88', '#ffe93d', '#ff7a2f'];
const ABC = Array.from({ length: 94 }, (_, i) => String.fromCharCode(33 + i)).filter(c => c !== '.').join('');
const MAX = ABC.length - 1, NS = 'http://www.w3.org/2000/svg';
const glow = c => `0 0 2px #000,0 0 8px ${c},0 0 20px ${c}`;
css.textContent += `
.magic{background:#0d0820;border-radius:14px;padding:12px;margin:2px 0 4px;width:min(260px,62vw)}
.neon{color:#fff;font:400 2rem/1.25 Pacifico,cursive;text-align:center;overflow-wrap:anywhere}
.magic.play .neon{animation:write 2.2s linear both}@keyframes write{from{clip-path:inset(-20% 100% -20% 0)}to{clip-path:inset(-20% -10% -20% 0)}}
.magic svg{display:block;width:100%;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.magic.play path{stroke-dasharray:1 2;animation:ink linear both}@keyframes ink{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
#pad{position:fixed;inset:0;z-index:28;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;background:rgba(8,4,20,.94)}
#pad canvas{width:min(360px,100%,55dvh);aspect-ratio:1;border:1px solid #6d4aff;border-radius:18px;touch-action:none}
#pad input{width:min(360px,100%);background:#1b1233;color:#fff}
#pad div{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}#pad .dot{width:34px;height:34px;border-radius:50%;padding:0}#pad .dot.on{outline:3px solid #fff}
.msg.art,.msg.art.me{background:transparent;border-color:transparent;box-shadow:none;color:var(--ink)}
.magic{background:transparent}
#pad{background:rgba(8,4,20,.35)}#pad canvas{background:transparent;border:2px dashed #a995ff}
#pop{background:transparent}#pop .magic{width:min(90vw,70dvh);animation:popin 4.5s ease forwards}`;
const font = el('link'); font.rel = 'stylesheet'; font.href = 'https://fonts.googleapis.com/css2?family=Pacifico&display=swap'; document.head.append(font);

// Turns a marked message into neon art. age = seconds since it first appeared, null = no animation
function magic(node, age) {
  if (node.querySelector('.magic')) return;
  const t = [...node.childNodes].find(x => x.nodeType === 3 && /^[✨✍]\d\|/.test(x.textContent));
  if (!t) return;
  const raw = t.textContent, color = NEON[+raw[1]] || NEON[0], data = raw.slice(3);
  const box = el('div', 'magic' + (age !== null && age < 6 ? ' play' : ''));
  if (raw[0] === '✨') {
    const n = el('div', 'neon', data); n.style.textShadow = glow(color); n.style.color = color;
    if (age !== null) n.style.animationDelay = -age + 's';
    box.append(n);
  } else {
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `-4 -4 ${MAX + 8} ${MAX + 8}`);
    svg.style.filter = `drop-shadow(0 0 1px #000) drop-shadow(0 0 7px ${color})`;
    let at = 0;
    data.split('.').forEach(st => {
      let d = '';
      for (let i = 0; i + 1 < st.length; i += 2) d += (i ? 'L' : 'M') + ABC.indexOf(st[i]) + ' ' + ABC.indexOf(st[i + 1]);
      if (!d) return;
      const p = document.createElementNS(NS, 'path'), dur = Math.min(1.5, .15 + st.length / 120);
      p.setAttribute('d', d + 'l0 0'); p.setAttribute('pathLength', '1'); p.setAttribute('stroke', color);
      p.style.animationDuration = dur + 's'; p.style.animationDelay = at - (age || 0) + 's';
      at += dur; svg.append(p);
    });
    box.append(svg);
    if (at > 6 && age !== null && age < at) box.classList.add('play');
  }
  t.replaceWith(box);
  node.classList.add('art');
}

function sendMagic(message) {
  if (text.disabled) return;
  const draft = text.value; clearReply();
  text.value = message; send(); text.value = draft;
}

function openPad() {
  if (text.disabled) return;
  const key = S.sel, pad = el('div'), cv = el('canvas'), dots = el('div'), acts = el('div');
  pad.id = 'pad'; cv.width = cv.height = 600; 
  const x = cv.getContext('2d');
  let color = 0, strokes = [], cur = null;
  const draw = () => {
    x.clearRect(0, 0, 600, 600); x.lineWidth = 10; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = NEON[color]; x.shadowColor = NEON[color]; x.shadowBlur = 25;
    strokes.forEach(st => { x.beginPath(); st.forEach((p, i) => i ? x.lineTo(p[0] * 600 / MAX, p[1] * 600 / MAX) : x.moveTo(p[0] * 600 / MAX, p[1] * 600 / MAX)); x.lineTo(st[st.length - 1][0] * 600 / MAX + .1, st[st.length - 1][1] * 600 / MAX); x.stroke(); });
  };
  const point = e => { const r = cv.getBoundingClientRect(), f = v => Math.max(0, Math.min(MAX, Math.round(v * MAX))); return [f((e.clientX - r.left) / r.width), f((e.clientY - r.top) / r.height)]; };
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); strokes.push(cur = [point(e)]); draw(); };
  cv.onpointermove = e => { if (!cur) return; const p = point(e), l = cur[cur.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) >= 2) { cur.push(p); draw(); } };
  cv.onpointerup = cv.onpointercancel = () => cur = null;
  NEON.forEach((c, i) => {
    const b = el('button', 'dot' + (i ? '' : ' on')); b.style.background = c; b.setAttribute('aria-label', 'Neon colour ' + (i + 1));
    b.onclick = () => { color = i; dots.querySelectorAll('.dot').forEach(d => d.classList.toggle('on', d === b)); draw(); };
    dots.append(b);
  });
  const btn = (label, fn, cls) => { const b = el('button', cls, label); b.onclick = fn; acts.append(b); };
  btn('Cancel', () => pad.remove());
  btn('Undo', () => { strokes.pop(); draw(); });
  const pack = () => {   // thin the points until the drawing fits in one message
    let list = strokes;
    for (;;) {
      const out = list.map(st => st.map(p => ABC[p[0]] + ABC[p[1]]).join('')).join('.');
      if (out.length <= 780) return out;
      const next = list.map(st => st.filter((_, i) => i % 2 === 0 || i === st.length - 1));
      list = next.join() === list.join() ? next.slice(0, -1) : next;
    }
  };
  btn('Send', () => {
    if (!strokes.length) return;
    if (S && S.sel === key) sendMagic('✍' + color + '|' + pack());
    pad.remove();
  }, 'main');
  btn('💥 Pop', () => {
    if (!strokes.length) return;
    if (S && S.sel === key) sendMagic('💥|✍' + color + '|' + pack());
    pad.remove();
  }, 'main');
  pad.append(cv, dots, acts); document.body.append(pad);
}
const pen = el('button', 'tool', '✍️'); pen.title = 'Neon pen and text'; pen.setAttribute('aria-label', pen.title); pen.onclick = openPad; mic.after(pen);

// Friendly label in the people list instead of the drawing code
const oldPlain = plain;
plain = m => m.text.startsWith('🎨|') ? '🎨 Chat theme changed' : m.text.startsWith('💥|') ? '💥 Surprise message' : /^✍\d\|/.test(m.text) ? '✍️ Neon drawing' : /^✨\d\|/.test(m.text) ? '✨ ' + m.text.slice(3) : oldPlain(m);

/* ---------- pop messages ---------- */
css.textContent += `
#pop{position:fixed;inset:0;z-index:26;display:grid;place-content:center;justify-items:center;gap:8px;padding:20px;text-align:center;pointer-events:none;background:rgba(8,4,20,.6);color:#fff}
#pop b{font:400 clamp(2.6rem,13vw,6rem)/1.3 Pacifico,cursive;overflow-wrap:anywhere;max-width:92vw;text-shadow:0 0 8px #ff3df2,0 0 24px #ff3df2,0 0 48px #22e4ff;animation:popin 3.5s ease forwards}
@keyframes popin{0%{transform:scale(.1) rotate(-15deg);opacity:0}15%{transform:scale(1.2) rotate(4deg);opacity:1}25%,75%{transform:scale(1);opacity:1}100%{transform:scale(2.4);opacity:0;filter:blur(12px)}}`;
css.textContent += `
#pop b{font-size:var(--size);max-width:88vw;max-height:80dvh;line-height:1.5;padding:0 .2em;overflow-wrap:break-word;animation:popshow .6s ease-out both}
#pop .magic{animation:popshow .6s ease-out both}
#pop.out>*{animation:popburst .7s ease-in forwards}#pop.out>span{opacity:0}
@keyframes popshow{0%{transform:scale(.2) rotate(-10deg);opacity:0}70%{transform:scale(1.06);opacity:1}100%{transform:scale(1);opacity:1}}
@keyframes popburst{30%{transform:scale(.92);opacity:1}100%{transform:scale(1.8);opacity:0;filter:blur(14px)}}`;
function explode() {
  for (let i = 0; i < 36; i++) {
    const p = el('i'), a = i / 36 * Math.PI * 2, d = 25 + Math.random() * 30;
    p.style.cssText = `position:fixed;left:50%;top:50%;width:10px;height:10px;border-radius:50%;pointer-events:none;z-index:27;background:${NEON[i % 5]};box-shadow:0 0 12px ${NEON[i % 5]}`;
    document.body.append(p);
    if (!p.animate) { p.remove(); continue; }
    p.animate([{ transform: 'translate(0,0) scale(1.4)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}vmax,${Math.sin(a) * d}vmax) scale(.2)`, opacity: 0 }],
      { duration: 900, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' }).onfinish = () => p.remove();
  }
}
const popQueue = [];
let popping = false;
function showPop(words, from) {
  if (words !== undefined) popQueue.push([words, from]);
  if (popping || !popQueue.length) return;
  popping = true;
  const [w, f] = popQueue.shift(), layer = el('div');
  layer.id = 'pop'; layer.setAttribute('role', 'status');
  if (/^✍\d\|/.test(w)) { const art = el('div'); art.append(w); magic(art, 0); layer.append(art.firstChild); }
  else layer.append(el('b', '', w));
  const by = el('span', '', f ? 'from ' + f : ''); by.style.textShadow = '0 0 6px #000';
  layer.append(by);
  document.body.append(layer);
  // wait until it has fully appeared (or been written), hold it, then burst
  const isArt = /^✍\d\|/.test(w);
  const hold = isArt
    ? w.slice(3).split('.').reduce((t, st) => t + Math.min(1.5, .15 + st.length / 120), 0) * 1000 + 2500
    : 3000 + w.length * 60;
  layer.style.setProperty('--size', w.length <= 8 ? '18vmin' : w.length <= 25 ? '12vmin' : '8vmin');
  setTimeout(() => {
    layer.classList.add('out');
    setTimeout(explode, 200);
    setTimeout(() => { layer.remove(); popping = false; showPop(); }, 700);
  }, hold);
}

/* ---------- one tidy composer ---------- */
css.textContent += `
#tray,#sty{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 10px;border-top:1px solid var(--line);background:var(--card)}
#tray button{flex:1;min-width:70px;font-size:.85rem}#sty button{padding:6px 12px;border-radius:999px;font-size:.85rem}
#sty button.on{outline:3px solid var(--teal)}#sty .dot{width:30px;height:30px;padding:0}
#wrap{flex:1;min-width:0;position:relative;display:flex}
#wrap #text{width:100%;padding-right:44px}
#spark{position:absolute;right:4px;bottom:4px;width:36px;height:36px;padding:0;border:0;background:transparent;border-radius:50%;font-size:1.15rem}
.media{position:relative;width:fit-content;max-width:100%}
.msg .media img{object-fit:contain;cursor:zoom-in;height:auto;width:auto}
.dl{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:rgba(0,0,0,.4);color:#fff!important;font-size:.95rem;text-decoration:none!important}
.media>.dl.over{position:absolute;top:8px;right:6px;z-index:1}
#view{position:fixed;inset:0;z-index:35;display:grid;place-items:center;background:rgba(0,0,0,.9);padding:12px}
#view img{max-width:calc(100vw - 24px);max-height:calc(100dvh - 90px);object-fit:contain}
#view .bar{position:absolute;top:max(10px,env(safe-area-inset-top));right:12px;display:flex;gap:10px}
#view .bar>*{width:40px;height:40px;padding:0;font-size:1.1rem;border:0;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.18);color:#fff;text-decoration:none}
#send{height:42px;flex:none}footer{padding-bottom:max(10px,env(safe-area-inset-bottom))}`;
const gameBtn = footer.querySelector('[title="Play games"]'), playTop = document.querySelector('.pane header [title^="Play a game"]');
[q('clip'), pen, gameBtn, playTop].forEach(b => b && (b.hidden = true));   // reached through ➕ instead

const tray = el('div'), sty = el('div'); tray.id = 'tray'; sty.id = 'sty'; tray.hidden = sty.hidden = true; footer.before(tray, sty);
const round = (label, icon) => { const b = el('button', 'tool', icon); b.title = label; b.setAttribute('aria-label', label); return b; };
const plus = round('Add file, drawing or game', '➕'), spark = round('Neon and pop text', '✨');
const wrap = el('div'); wrap.id = 'wrap'; text.before(wrap); wrap.append(text, spark);
spark.className = ''; spark.id = 'spark'; spark.type = 'button';
footer.prepend(plus);
[['📎 File', q('clip')], ['✍️ Draw', pen], ['🎮 Games', gameBtn]].forEach(([label, target]) => {
  if (!target) return;
  const b = el('button', '', label); b.onclick = () => { tray.hidden = true; target.click(); }; tray.append(b);
});
plus.onclick = () => { tray.hidden = !tray.hidden; sty.hidden = true; q('emojis').hidden = true; };

let mode = '', tint = 0;
const paint = () => {
  sty.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
  sty.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('on', i === tint));
  text.style.textShadow = mode ? `0 0 8px ${NEON[tint]}` : '';
  text.style.borderColor = mode ? NEON[tint] : '';
  text.placeholder = mode === '💥' ? 'Type your pop message' : mode ? 'Type your neon message' : 'Message';
  spark.textContent = mode || '✨';
};
[['', 'Normal'], ['✨', '✨ Neon'], ['💥', '💥 Pop']].forEach(([m, label]) => {
  const b = el('button', '', label); b.dataset.m = m; b.onclick = () => { mode = m; paint(); text.focus(); }; sty.append(b);
});
NEON.forEach((c, i) => {
  const b = el('button', 'dot'); b.style.background = c; b.setAttribute('aria-label', 'Neon colour ' + (i + 1));
  b.onclick = () => { tint = i; mode = mode || '✨'; paint(); }; sty.append(b);
});
spark.onclick = () => { sty.hidden = !sty.hidden; tray.hidden = true; paint(); };

// turns the typed text into neon or pop just before your own send code reads it
const addStyle = () => {
  const v = text.value.trim();
  if (!mode || !v || text.disabled || /^(✨|💥)\d?\|/.test(v)) return;
  if (mode === '💥') clearReply();
  text.value = ((mode === '💥' ? '💥|' : '✨' + tint + '|') + v).slice(0, 800);
  mode = ''; sty.hidden = true; paint();
};
document.addEventListener('click', e => { if (e.target.id === 'send') { addStyle(); addQuote(); } }, true);
document.addEventListener('keydown', e => {
  if (e.target === text && e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) { addStyle(); addQuote(); }
}, true);

// microphone when the box is empty, Send when there is text
const swap = () => setTimeout(() => {
  const has = !!text.value.trim() && !rec;
  q('send').hidden = !has; mic.hidden = has;
  plus.disabled = spark.disabled = text.disabled;
});
['click', 'input', 'keyup'].forEach(t => document.addEventListener(t, swap));
document.addEventListener('click', e => { if (!e.target.closest('#tray,#sty,footer')) tray.hidden = sty.hidden = true; });
new MutationObserver(swap).observe(q('hStatus'), { childList: true });
swap();

/* ---------- download button for photos, videos, audio ---------- */
function addDownloads() {
  if (!S || !S.sel) return;
  log.querySelectorAll('.msg img,.msg video,.msg audio').forEach(media => {
    if (media.parentNode.querySelector('.dl')) return;
    const f = (S.chats[S.sel] || []).map(m => m.file).find(x => x && fileCache[x.fid] && fileCache[x.fid].url === media.getAttribute('src'));
    const name = (f && f.name) || media.alt || 'attachment';
    const a = el('a', 'dl' + (media.tagName === 'AUDIO' ? '' : ' over'), '⬇');
    a.href = media.getAttribute('src'); a.download = name;
    a.title = 'Download'; a.setAttribute('aria-label', 'Download ' + name);
    media.parentNode.classList.add('media');
    media.parentNode.append(a);
  });
}
new MutationObserver(addDownloads).observe(log, { childList: true });
addDownloads();

/* ---------- tap a photo to see it big ---------- */
let viewer = null;
const closeView = () => { if (viewer) viewer.remove(); viewer = null; };
log.addEventListener('click', e => {
  const img = e.target.closest('.msg img');
  if (!img || log.classList.contains('blur')) return;
  closeView();
  viewer = el('div'); viewer.id = 'view';
  const big = el('img'), bar = el('div', 'bar'), save_ = el('a', '', '⬇'), close = el('button', '', '✕');
  big.src = img.src; big.alt = img.alt;
  save_.href = img.src; save_.download = img.alt || 'photo.jpg'; save_.setAttribute('aria-label', 'Download');
  close.setAttribute('aria-label', 'Close'); close.onclick = closeView;
  bar.append(save_, close); viewer.append(big, bar);
  viewer.onclick = v => { if (v.target === viewer) closeView(); };
  document.body.append(viewer);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeView(); });

/* ---------- stay where you are reading + new message counter ---------- */
css.textContent += `
#jumpbox{position:relative;height:0;z-index:4}
#jump{position:absolute;right:12px;bottom:10px;height:40px;min-width:40px;padding:0 10px;border-radius:20px;box-shadow:0 4px 14px rgba(0,0,0,.3)}
#jump b{margin-left:6px;background:var(--teal);color:var(--on);border-radius:10px;padding:1px 7px;font-size:.8rem}
#th{top:64px;right:12px;bottom:auto;align-items:center}#th small{width:100%;color:var(--soft)}#th{max-height:70dvh;overflow:auto}
#th #reset,#th #share{width:100%;height:auto;padding:9px;border-radius:12px;font-size:.85rem}`;
var stick = true, keepTop = 0, shownKey = null, lastOne = null;
const readSet = new WeakSet();
const jumpBox = el('div'), jump = el('button'); jumpBox.id = 'jumpbox'; jump.id = 'jump'; jump.hidden = true;
jump.setAttribute('aria-label', 'Go to latest message'); jumpBox.append(jump); log.after(jumpBox);
const nearBottom = () => log.scrollHeight - log.scrollTop - log.clientHeight < 80;
const chatList = () => (S && S.sel && S.chats[S.sel]) || [];
function counter() {
  if (stick) chatList().forEach(m => readSet.add(m));
  const n = chatList().filter(m => !m.me && !m.sys && !readSet.has(m)).length;
  jump.hidden = stick || !S || !S.sel;
  jump.textContent = '↓';
  if (n) jump.append(el('b', '', n > 99 ? '99+' : String(n)));
}
function settle() {
  if (sbar.hidden) log.scrollTop = stick ? log.scrollHeight : keepTop;
  counter();
}
const oldRender = renderChat;
renderChat = () => {
  const key = S && S.sel, list = chatList(), last = list[list.length - 1];
  stick = key !== shownKey || nearBottom() || !!(last && last.me && last !== lastOne);   // your own message jumps down
  keepTop = log.scrollTop; shownKey = key; lastOne = last;
  oldRender();
  if (!stick) log.scrollTop = keepTop;
};
log.addEventListener('scroll', () => { stick = nearBottom(); keepTop = log.scrollTop; counter(); });
log.addEventListener('load', () => { if (stick) log.scrollTop = log.scrollHeight; }, true);   // photos finishing
jump.onclick = () => { stick = true; log.scrollTop = log.scrollHeight; counter(); };

/* ---------- chat wallpaper (only on your own device) ---------- */
const tintBg = (a, b) => `linear-gradient(160deg,${a}55,${b}55)`;
const WALLS = ['', tintBg('#ff9a62', '#d6408f'), tintBg('#22c1ff', '#3b5bff'), tintBg('#4dd68a', '#0f766e'), tintBg('#3a1c71', '#0b1026'),
  'radial-gradient(#ffd34d66 2px,transparent 3px),radial-gradient(#8a6dff55 2px,transparent 3px)',
  tintBg('#f9d423', '#ff4e50'), tintBg('#fbc2eb', '#a18cd1'), tintBg('#00c9a7', '#845ec2'),
  'repeating-linear-gradient(45deg,#ff6fa522 0 14px,transparent 14px 28px)',
  'repeating-linear-gradient(0deg,#4f8cff30 0 1px,transparent 1px 26px),repeating-linear-gradient(90deg,#4f8cff30 0 1px,transparent 1px 26px)',
  'radial-gradient(circle at 20% 20%,#ff3df255,transparent 45%),radial-gradient(circle at 80% 75%,#22e4ff55,transparent 45%)'];
const wallKey = () => 'hb_wall:' + (S && S.sel);
var wallNow = null, wallUrl = '';
function showWall() {
  let v = store(wallKey()) || '';
  if (!WALLS.includes(v) && !v.startsWith('data:image/')) v = '';   // anything broken becomes the default
  const colour = +((S && S.sel && store('hb_col:' + S.sel)) || store('hb_theme') || 0) || 0;
  const now = colour + '|' + v;
  if (now === wallNow) return;
  wallNow = now;
  if (wallUrl) { URL.revokeObjectURL(wallUrl); wallUrl = ''; }
  if (v.startsWith('data:')) {
    try { wallUrl = URL.createObjectURL(new Blob([Uint8Array.from(atob(v.split(',')[1]), c => c.charCodeAt(0))], { type: 'image/jpeg' })); }
    catch (e) { v = ''; }
  }
  log.style.backgroundImage = wallUrl ? `url("${wallUrl}")` : v;
  log.style.backgroundSize = wallUrl ? 'cover' : v === WALLS[5] ? '46px 46px,31px 31px' : '';
  log.style.backgroundPosition = wallUrl ? 'center' : '';
  theme(colour);
}
const setWall = v => { store(wallKey(), v); if ((store(wallKey()) || '') !== v) q('err').textContent = 'That photo is too large to save.'; showWall(); };
const photoPick = el('input'); photoPick.type = 'file'; photoPick.accept = 'image/*'; photoPick.hidden = true; document.body.append(photoPick);
// any photo becomes a light wallpaper (about 150 KB or less)
function makeWall(blob) {
  return new Promise((ok, no) => {
    const img = new Image(), url = URL.createObjectURL(blob);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let side = 900, out;
      do {
        const k = Math.min(1, side / Math.max(img.width, img.height)), cv = document.createElement('canvas');
        cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        out = cv.toDataURL('image/jpeg', .65); side -= 150;
      } while (out.length > 200000 && side >= 300);
      ok(out);
    };
    img.onerror = () => { URL.revokeObjectURL(url); no(new Error('bad photo')); };
    img.src = url;
  });
}
photoPick.onchange = async () => {
  const f = photoPick.files[0]; photoPick.value = '';
  if (!f) return;
  try { setWall(await makeWall(f)); }
  catch (e) { q('err').textContent = 'That photo could not be opened. Try a JPG or PNG.'; }
};
function wallChoices(box) {
  if (!S || !S.sel) return;
  box.append(el('small', '', 'Wallpaper for this chat'));
  WALLS.forEach((w, i) => {
    const b = el('button'); b.style.background = w || 'var(--panel)'; b.style.backgroundSize = i === 5 ? '17px 17px,11px 11px' : '';
    b.setAttribute('aria-label', i ? 'Wallpaper ' + i : 'Default wallpaper'); b.onclick = () => setWall(w); box.append(b);
  });
  const own = el('button', '', '🖼️'); own.title = 'Use your own photo'; own.setAttribute('aria-label', own.title); own.onclick = () => photoPick.click(); box.append(own);
  const share = el('button', 'main', isGroupKey(S.sel) ? '👥 Set this theme for the group' : '👥 Set this theme for both');
  share.id = 'share'; share.disabled = text.disabled;
  share.onclick = () => { shareTheme(); box.remove(); panel = null; };
  const reset = el('button', '', '↺ Default theme'); reset.id = 'reset';
  reset.onclick = () => { store('hb_col:' + S.sel, 0); setWall(''); };
  box.append(reset, share);
}
themeBtn.textContent = '🎨'; themeBtn.title = 'Chat theme'; themeBtn.setAttribute('aria-label', 'Chat theme');
themeBtn.style.marginTop = ''; q('voice').before(themeBtn);
new MutationObserver(showWall).observe(q('hTitle'), { childList: true });
showWall();
(async () => {
  let keys = [];
  try { keys = Object.keys(localStorage).filter(k => k.startsWith('hb_wall:')); } catch (e) {}
  for (const k of keys) {
    const v = store(k) || '';
    if (v.startsWith('data:') && v.length > 200000) {
      try { store(k, await makeWall(await (await fetch(v)).blob())); } catch (e) { store(k, ''); }
    }
  }
})();

/* ---------- shared theme: history note + own photo ---------- */
// turns the theme message into a permanent chip, and applies it on the receiving side
function themeChip(key, m) {
  const [, colour, wall] = String(m.text).split('|'), file = m.file;
  m.sys = true; delete m.file;
  m.text = '🎨 ' + (m.me ? 'You' : m.name) + ' changed the chat theme';
  if (m.me) return;
  if (THEMES[+colour]) store('hb_col:' + key, +colour);
  if (wall === 'photo' && file) receivePhoto(key, file);
  else if (WALLS[+wall] !== undefined) store('hb_wall:' + key, WALLS[+wall]);
  showWall();
}

async function receivePhoto(key, f) {
  try {
    await loadFile(f);
    while (loading[f.fid]) await new Promise(r => setTimeout(r, 300));
    if (!fileCache[f.fid]) throw new Error('not loaded');
    const blob = await (await fetch(fileCache[f.fid].url)).blob();
    const url = await makeWall(blob);
    store('hb_wall:' + key, url);
    if (store('hb_wall:' + key) !== url) throw new Error('storage full');
    showWall();
  } catch (e) { if (S) q('err').textContent = 'The wallpaper photo could not be loaded. Ask them to share it again.'; }
}

async function shareTheme() {
  const key = S.sel, to = targetId(), v = store(wallKey()) || '';
  const colour = +(store('hb_col:' + key) || store('hb_theme') || 0);
  if (!to) return;
  if (!v.startsWith('data:')) return sendMagic('🎨|' + colour + '|' + WALLS.indexOf(v));
  if (sharingWall) return;
  sharingWall = true;
  try {
    prog('Sharing wallpaper…');
    const blob = await (await fetch(v)).blob(), b64 = await toBase64(blob);
    const fid = random(20), parts = Math.ceil(b64.length / CHUNK);
    await pool(parts, i => call('putChunk', S.code, S.id, fid, i, b64.slice(i * CHUNK, (i + 1) * CHUNK)));
    fileCache[fid] = { url: URL.createObjectURL(blob) };
    await sendTo(key, to, '🎨|' + colour + '|photo', { fid, name: 'wallpaper.jpg', type: blob.type || 'image/jpeg', size: blob.size, parts });
    listSig = ''; renderList(); if (S.sel === key) renderChat();
  } catch (e) { q('err').textContent = 'Theme not shared. ' + clean(e); }
  prog(''); sharingWall = false;
}
let sharingWall = false;

/* ---------- instant delivery: direct link for one-to-one chats, server stays the backup ---------- */
const INSTANT = true;   // set to false to use only the server
let peer = null, peerFor = '';
const links = {}, heardFrom = {};
const loadPeer = () => window.Peer ? Promise.resolve() : new Promise((ok, no) => {
  const sc = el('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js';
  sc.onload = ok; sc.onerror = () => { sc.remove(); no(); }; document.head.append(sc);
});
const plainText = t => typeof t === 'string' && t.length <= 800 && !/^(💥|🎨|🗑|👁|@@G)/.test(t);
function listen(c) {
  const id = c.peer.slice(4);
  c.on('open', () => { c.heard = Date.now(); links[id] = { c, at: Date.now() }; });
  c.on('data', d => {
    c.heard = heardFrom[id] = Date.now();
    if (!links[id] || !links[id].c.open) links[id] = { c, at: Date.now() };   // use the channel that works
    receiveLive(id, d);
  });
  c.on('close', () => { if (links[id] && links[id].c === c) delete links[id]; });
  c.on('error', () => {});
}
async function keepLinked() {
  if (!INSTANT) return;
  if (!S || isPub()) { if (peer) { peer.destroy(); peer = null; peerFor = ''; } return; }
  try { await loadPeer(); } catch (e) { return; }
  if (!S) return;
  if (!peer || peer.destroyed || peerFor !== S.id) {
    if (peer) peer.destroy();
    Object.keys(links).forEach(k => delete links[k]);
    peerFor = S.id; peer = new Peer('hbc-' + S.id);
    peer.on('connection', listen); peer.on('error', () => {});
    peer.on('open', keepLinked);
    return;
  }
  if (peer.disconnected) return peer.reconnect();
  const u = S.sel && !isGroupKey(S.sel) && userOf(S.sel), old = u && links[u.id];
  if (!u || !u.online || !peer.open || (old && (old.c.open || Date.now() - old.at < 10000))) return;
  const c = peer.connect('hbc-' + u.id, { reliable: true });
  links[u.id] = { c, at: Date.now() }; listen(c);
}
setInterval(keepLinked, 3000);

const fresh = new WeakMap();   // when a server message was first seen here
const reals = key => (S.chats[key] || []).filter(m => !m.me && !m.sys && !m.live);
function receiveLive(id, d) {
  const u = S && !isPub() && users.find(x => x.id === id);
  if (!u) return;
  if (typeof d === 'string' && d.startsWith('👁|')) return gotSeen(keyName(u.name), +d.slice(d.indexOf('|') + 1));
  if (!plainText(d)) return;
  const key = keyName(u.name), known = reals(key), last = known[known.length - 1];
  if (!isVisible(key)) return;   // closed chats are handled by the server, which keeps unread counts right
  if (last && last.text === d && Date.now() - (fresh.get(last) || 0) < 5000) return;   // server was faster
  (S.chats[key] = S.chats[key] || []).push({ live: true, pending: true, text: d, t: Date.now(), name: u.name, known: new Set(known) });
  S.names[key] = u.name;
  renderChat();
  renderList();
}
// swaps the instant copy for the real message when the server delivers it
function tidyLive() {
  const key = S && S.sel;
  if (!key || !S.chats[key]) return;
  reals(key).forEach(m => { if (!fresh.has(m)) fresh.set(m, Date.now()); });
  const used = new Set();
  S.chats[key] = S.chats[key].filter(m => {
    if (!m.live) return true;
    const real = m.known && reals(key).find(r => !used.has(r) && !m.known.has(r) && r.text === m.text);
    if (!real) return !!m.known && Date.now() - m.t < 60000;
    used.add(real);
    if (played.has(m)) played.set(real, played.get(m));   // don't replay the animation
    return false;
  });
}
const renderNow = renderChat;
renderChat = () => { tidyLive(); renderNow(); };

const serverCall = call;
call = (fn, ...args) => {
  if (fn === 'send' && !args[4] && plainText(args[3])) {
    const u = users.find(x => x.id === args[2]), link = u && links[u.id];
    if (link && link.c.open) { try { link.c.send(args[3]); } catch (e) {} }
  }
  return serverCall(fn, ...args);
};

// keep the phone keyboard open while sending
[q('send'), spark].forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));

/* ---------- cancel an upload ---------- */
css.textContent += `#cancelUp{margin-left:10px;width:26px;height:26px;padding:0;border-radius:50%;font-size:.8rem}`;
let job = null;
attach = async file => {
  const to = targetId(), key = S.sel, me = S;
  if (!to || sending || job) { q('err').textContent = to ? 'Wait for the current upload to finish.' : 'Open a chat first.'; return; }
  const mine = job = { stop: false };
  const show = (t, canStop) => {
    if (job !== mine) return;
    prog(t);
    if (!canStop) return;
    const x = el('button', '', '✕'); x.id = 'cancelUp'; x.title = 'Cancel'; x.setAttribute('aria-label', 'Cancel sending');
    x.onclick = () => { mine.stop = true; job = null; prog(''); sending = false; renderHead(); };
    q('prog').append(x);
  };
  const stopped = () => mine.stop || S !== me;
  sending = true; renderHead(); q('err').textContent = '';
  try {
    show('Preparing ' + file.name + '…', true);
    const blob = await shrink(file);
    if (blob.size > MAX_FILE) throw new Error('File is too large. The limit is 3 MB.');
    const b64 = await toBase64(blob), fid = random(20), parts = Math.ceil(b64.length / CHUNK);
    let done = 0;
    await pool(parts, async i => {
      if (stopped()) return;
      await call('putChunk', me.code, me.id, fid, i, b64.slice(i * CHUNK, (i + 1) * CHUNK));
      if (!stopped()) show('Sending ' + file.name + '… ' + Math.round(++done / parts * 100) + '%', true);
    });
    if (!stopped()) {
      show('Finishing…', false);   // too late to cancel from here
      const meta = { fid, name: blob.name || file.name, type: blob.type || file.type, size: blob.size, parts };
      const caption = text.value.trim();
      fileCache[fid] = { url: URL.createObjectURL(new Blob([blob], { type: safeType(meta.type) })) };
      text.value = ''; text.style.height = '';
      await sendTo(key, to, caption, meta);
      listSig = ''; renderList(); if (key === S.sel) renderChat();
    }
  } catch (e) { if (!stopped()) q('err').textContent = 'Not sent. ' + clean(e); }
  if (job === mine) { job = null; prog(''); sending = false; renderHead(); }
};

/* ---------- delete for me / for everyone ---------- */
const GONE = '🚫 This message was deleted';
function redrawChat() {
  const list = chatList(); lastOne = list[list.length - 1];   // stay where you are
  save(); listSig = ''; renderList(); renderChat();
}
function deleteForMe(key, item) {
  S.chats[key] = (S.chats[key] || []).filter(x => x !== item);
  redrawChat();
}
async function deleteForAll(key, item) {
  const to = targetId();
  if (!to || S.sel !== key) return;
  try { await call('send', S.code, S.id, to, '🗑|' + item.n, null); }
  catch (e) { q('err').textContent = 'Not deleted. ' + clean(e); return; }
  item.text = GONE; item.deleted = true; delete item.file;
  redrawChat();
}
function deleteButton(node, key) {
  const item = (S.chats[key] || []).filter(x => !x.sys)[[...log.querySelectorAll('.msg')].indexOf(node)];
  const b = el('button', '', '🗑 Delete');
  b.onclick = e => {
    e.stopPropagation();
    if (!item) return closeMenu();
    const choice = (label, fn) => { const c = el('button', '', label); c.onclick = fn; menu.append(c); };
    menu.textContent = '';
    choice('Delete for me', () => deleteForMe(key, item));
    if (item.me && item.n && !item.deleted && canSend()) choice('Delete for everyone', () => deleteForAll(key, item));
    choice('☑ Select more', () => startSelect(key, item));
    choice('Cancel', () => {});
  };
  return b;
}
// someone deleted their message: only the person who sent it can remove it
function applyDeletes() {
  if (!S) return;
  let changed = false;
  Object.keys(S.chats).forEach(key => {
    const orders = S.chats[key].filter(m => !m.me && !m.sys && String(m.text).startsWith('🗑|'));
    orders.forEach(order => {
      const ids = new Set(order.text.slice(order.text.indexOf('|') + 1).split(',').map(Number));
      S.chats[key].forEach(m => { if (ids.has(m.n) && !m.me && m.name === order.name) { m.text = GONE; m.deleted = true; delete m.file; } });
      if (S.unread[key]) S.unread[key]--;
      changed = true;
    });
    if (orders.length) S.chats[key] = S.chats[key].filter(m => !orders.includes(m));
  });
  if (changed) { save(); listSig = ''; }
}
const listNow = renderList;
renderList = () => { applyDeletes(); listNow(); };
const chatNow = renderChat;
renderChat = () => { applyDeletes(); chatNow(); };

/* ---------- select several messages ---------- */
css.textContent += `#pickbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px;padding-bottom:max(10px,env(safe-area-inset-bottom));border-top:1px solid var(--line);background:var(--card)}
#pickbar b{flex:1;min-width:90px}#pickbar button{padding:8px 12px;font-size:.85rem}
.msg.picked{outline:3px solid var(--gold);outline-offset:2px}`;
let picked = null, pickKey = null;   // picked is a Set only while selecting
const pickBar = el('div'), pickCount = el('b'), pickMine = el('button', '', 'Delete for me'), pickAll = el('button', 'main', 'For everyone'), pickStop = el('button', '', '✕');
pickBar.id = 'pickbar'; pickBar.hidden = true; pickStop.setAttribute('aria-label', 'Cancel selection');
pickBar.append(pickCount, pickMine, pickAll, pickStop); footer.before(pickBar);
function paintPicked() {
  if (!picked) return;
  const list = chatList().filter(m => !m.sys);
  log.querySelectorAll('.msg').forEach((node, i) => node.classList.toggle('picked', picked.has(list[i])));
  const all = [...picked];
  pickCount.textContent = all.length + ' selected';
  pickMine.disabled = !all.length;
  pickAll.hidden = !all.length || !all.every(m => m.me && m.n && !m.deleted) || !canSend();
}
function stopSelect() {
  picked = null; pickBar.hidden = true; footer.hidden = false;
  log.querySelectorAll('.picked').forEach(n => n.classList.remove('picked'));
}
function startSelect(key, item) {
  closeMenu();
  picked = new Set([item]); pickKey = key;
  pickBar.hidden = false; footer.hidden = true; tray.hidden = sty.hidden = rbar.hidden = q('emojis').hidden = true; reply = null;
  paintPicked();
}
log.addEventListener('click', e => {
  if (!picked) return;
  e.preventDefault(); e.stopPropagation();
  const node = e.target.closest('.msg');
  if (!node) return;
  const item = chatList().filter(m => !m.sys)[[...log.querySelectorAll('.msg')].indexOf(node)];
  if (!item || item.pending) return;
  if (!picked.delete(item)) {
    if (picked.size >= 50) { q('err').textContent = 'You can select up to 50 messages.'; return; }
    picked.add(item);
  }
  paintPicked();
}, true);
pickStop.onclick = stopSelect;
pickMine.onclick = () => {
  const gone = picked;
  S.chats[pickKey] = (S.chats[pickKey] || []).filter(m => !gone.has(m));
  stopSelect(); redrawChat();
};
pickAll.onclick = async () => {
  const items = [...picked], to = targetId();
  if (!to || S.sel !== pickKey) return;
  stopSelect();
  // shows as deleted at once; restored if the server does not accept it
  const before = items.map(m => ({ text: m.text, file: m.file }));
  items.forEach(m => { m.text = GONE; m.deleted = true; delete m.file; });
  redrawChat();
  try { await call('send', S.code, S.id, to, '🗑|' + items.map(m => m.n).join(','), null); }
  catch (e) {
    if (!S) return;
    items.forEach((m, i) => { m.text = before[i].text; if (before[i].file) m.file = before[i].file; delete m.deleted; });
    redrawChat(); q('err').textContent = 'Not deleted. ' + clean(e);
  }
};
new MutationObserver(paintPicked).observe(log, { childList: true });
new MutationObserver(() => { if (picked && (!S || S.sel !== pickKey)) stopSelect(); }).observe(q('hTitle'), { childList: true });

/* ---------- green ticks when seen (direct link only, no server requests) ---------- */
css.textContent += `.msg span .tick{font-style:normal;font-weight:800;color:#5dff9b;text-shadow:0 0 2px #000,0 0 2px #000}`;
function gotSeen(key, n) {
  if (!n) return;
  S.seenUp = S.seenUp || {};
  if (n <= (S.seenUp[key] || 0)) return;
  S.seenUp[key] = n; save(); paintTicks();   // only the ticks change, the chat is not redrawn
}
function paintTicks() {
  const up = (S && S.sel && S.seenUp && S.seenUp[S.sel]) || 0;
  const list = chatList().filter(m => !m.sys);
  log.querySelectorAll('.msg').forEach((node, i) => {
    const m = list[i], time = node.querySelector(':scope>span:last-of-type');
    if (!m || !m.me || !m.n || !(m.read || m.n <= up) || !time || time.querySelector('.tick')) return;
    time.textContent = time.textContent.replace(/\s*[✓…]+$/, ' ');
    time.append(el('i', 'tick', '✓✓'));
  });
}
new MutationObserver(paintTicks).observe(log, { childList: true });

// tells the other person which of their messages is on my screen
function reportSeen() {
  if (!S || !S.sel || isGroupKey(S.sel) || !isVisible(S.sel)) return;
  const u = userOf(S.sel), link = u && links[u.id];
  if (!link || !link.c.open) return;
  const n = reals(S.sel).reduce((top, m) => Math.max(top, m.n || 0), 0);
  if (n > (link.seen || 0)) { try { link.c.send('👁|' + n); link.seen = n; } catch (e) {} }
}
setInterval(reportSeen, 700);

/* ---------- reliable seen mark + healthy direct link ---------- */
// "read" is only reported to the server once a message has been on screen (no extra requests)
ackFor = () => {
  let low = S.last;
  Object.keys(S.chats).forEach(k => {
    const n = S.unread[k] || 0;
    if (n) S.chats[k].filter(m => !m.me && !m.sys && !m.live).slice(-n).forEach(m => { if (m.n && m.n - 1 < low) low = m.n - 1; });
  });
  return low;
};
const openNow = openChat;
openChat = key => { openNow(key); poll(true); };   // report "seen" at once

css.textContent += `
@media (max-width:700px){
.pane header{gap:2px;padding:8px 6px}
.pane header button,.pane header a{flex:none;width:32px;height:36px;padding:0;margin:0;border:0;background:none;font-size:1.1rem;display:grid;place-items:center}
.pane header #exitGroup{width:auto;padding:0 6px;font-size:.75rem}
.pane header [hidden]{display:none!important}
.pane header .av{width:34px;height:34px;margin-right:4px}}`;
setInterval(() => {
  Object.keys(links).forEach(id => {
    const c = links[id].c;
    if (!c.open) return;
    if (Date.now() - Math.max(c.heard, heardFrom[id] || 0) > 12000) { c.close(); delete links[id]; return; }   // silent for too long
    try { c.send('👁|0'); } catch (e) {}
  });
}, 2500);

/* ---------- welcome page, then slide into the chat ---------- */
css.textContent += `
.app{position:relative;overflow:hidden;overflow:clip}
.app .side,.app.open .side{display:flex;width:100%;border:0;transition:transform .3s ease}
.app.open .side{transform:translateX(-30%)}
.app .pane,.app.open .pane{display:flex;position:absolute;inset:0;z-index:2;background:var(--panel)}
.app .pane{transform:translateX(100%);visibility:hidden;transition:transform .3s ease,visibility 0s .3s}
.app.open .pane{transform:none;visibility:visible;transition:transform .3s ease}
.app .back{display:block}
#hello{padding:22px 16px 6px;text-align:center}#hello b{display:block;font-size:1.6rem}#hello span{color:var(--soft)}
@media (prefers-reduced-motion:reduce){.app .side,.app .pane{transition:none!important}}`;
const app = q('chat'), hello = el('div'), helloName = el('b'), helloInfo = el('span');
hello.id = 'hello'; hello.append(helloName, helloInfo); q('count').before(hello);
function greet() {
  if (!S) return;
  const on = users.filter(u => u.online).length;
  helloName.textContent = 'Welcome, ' + S.name + ' 👋';
  helloInfo.textContent = on ? '🟢 ' + on + ' online now · tap a name to chat' : 'No one else is online right now';
}
const listBefore = renderList;
renderList = () => { listBefore(); greet(); };

// no chat counts as open while the welcome page is showing
function closeChat() {
  if (!S || app.classList.contains('open')) return;
  S.sel = null; save(); listSig = ''; renderAll();
}
q('back').addEventListener('click', () => {
  setTimeout(closeChat, 300);   // after the slide
  if (history.state && history.state.hb) history.back();
});
new MutationObserver(() => { if (!app.hidden) closeChat(); }).observe(app, { attributes: true, attributeFilter: ['hidden'] });
// the phone's own back button also returns to the welcome page
new MutationObserver(() => {
  if (app.classList.contains('open') && !(history.state && history.state.hb)) history.pushState({ hb: 1 }, '');
}).observe(app, { attributes: true, attributeFilter: ['class'] });
window.addEventListener('popstate', () => { if (app.classList.contains('open')) q('back').click(); });
app.addEventListener('scroll', () => { app.scrollLeft = 0; });

/* ---------- chat type line + "came online" alert ---------- */
css.textContent += `
#kind{padding:4px 12px;font-size:.78rem;text-align:center;color:var(--soft);background:var(--card);border-bottom:1px solid var(--line)}
#came{position:fixed;top:max(70px,env(safe-area-inset-top));left:0;right:0;margin:auto;width:fit-content;z-index:30;max-width:90%;border-radius:999px;background:var(--ink);color:var(--bg);box-shadow:0 8px 24px rgba(0,0,0,.35);font-size:.9rem;animation:pop .25s ease-out}`;
const kind = el('div'); kind.id = 'kind'; kind.hidden = true; document.querySelector('.pane header').after(kind);
function showKind() {
  if (!S || !S.sel) { kind.hidden = true; return; }
  const group = isGroupKey(S.sel), u = !group && userOf(S.sel);
  let label = (isPub() ? '🌐 Public room' : '🔒 Private room') + ' · ' + (group ? 'group members only' : 'only you two');
  if (!group && u) {
    const link = links[u.id];
    label += link && link.c.open ? ' · ⚡ direct'
      : isPub() || !INSTANT ? ' · via server'
      : !peer || !peer.open ? ' · via server (link service not reached)'
      : ' · via server (no direct link)';
  }
  kind.hidden = false;
  if (kind.textContent !== label) kind.textContent = label;
}
setInterval(showKind, 1000);
new MutationObserver(showKind).observe(q('hTitle'), { childList: true });

let room = null, joinedAt = 0;
const lastOnline = {};
function announce(u) {
  const old = q('came'); if (old) old.remove();
  const b = el('button', '', '🟢 ' + u.name + ' is online'); b.id = 'came'; b.setAttribute('role', 'status');
  b.onclick = () => { b.remove(); openChat(keyName(u.name)); };   // tap to chat with them
  document.body.append(b); setTimeout(() => b.remove(), 5000);
}
function watchOnline() {
  if (!S) { room = null; return; }
  if (room !== S) { room = S; joinedAt = Date.now(); Object.keys(lastOnline).forEach(k => delete lastOnline[k]); }
  users.forEach(u => {
    if (!u.online) return;
    const k = keyName(u.name);
    // skip people already there when you entered, and short network blips
    if (Date.now() - joinedAt > 8000 && Date.now() - (lastOnline[k] || 0) > 60000) announce(u);
    lastOnline[k] = Date.now();
  });
}
const listEarlier = renderList;
renderList = () => { listEarlier(); watchOnline(); };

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
