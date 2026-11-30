'use strict';
/* Calex OS · iconos detallados (volumen, brillo, sombras y detalles propios). Sustituye también todos los emojis por iconos vectoriales. */
(()=>{
let N=0;const uid=()=>'i'+(++N);
const SHARED=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs id="cxdefs">
<linearGradient id="cxg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".48" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
<filter id="cxs" x="-25%" y="-25%" width="150%" height="160%"><feDropShadow dx="0" dy="2.4" stdDeviation="2.2" flood-color="#000" flood-opacity=".38"/></filter>
<filter id="cxs2" x="-25%" y="-25%" width="150%" height="160%"><feDropShadow dx="0" dy="1.4" stdDeviation="1.2" flood-color="#000" flood-opacity=".35"/></filter>
<filter id="cxglow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<linearGradient id="cxmetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f6fa"/><stop offset=".35" stop-color="#b9c0cc"/><stop offset=".6" stop-color="#e9edf3"/><stop offset="1" stop-color="#8b93a1"/></linearGradient>
<radialGradient id="cxglass" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#9fd8ff"/><stop offset=".45" stop-color="#2f7fd6"/><stop offset="1" stop-color="#0a2a66"/></radialGradient>
</defs></svg>`;
document.body.insertAdjacentHTML('afterbegin',SHARED);

/* tile: fondo en squircle con degradado, brillo de cristal y borde luminoso */
const tile=(c1,c2,inner,extra='')=>{const id=uid();return `<svg viewBox="0 0 100 100" width="100%" height="100%" style="display:block"><defs><linearGradient id="${id}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="100" height="100" rx="22.5" fill="url(#${id})"/>${extra}${inner}<rect width="100" height="100" rx="22.5" fill="url(#cxg)"/><rect x=".6" y=".6" width="98.8" height="98.8" rx="22" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width="1.2"/></svg>`};
const G=(id,stops,o={})=>`<linearGradient id="${id}" x1="${o.x1||0}" y1="${o.y1||0}" x2="${o.x2||0}" y2="${o.y2||1}">${stops.map((s,i)=>`<stop offset="${s[0]}" stop-color="${s[1]}"${s[2]!=null?` stop-opacity="${s[2]}"`:''}/>`).join('')}</linearGradient>`;
const R=(id,stops,o={})=>`<radialGradient id="${id}" cx="${o.cx||.5}" cy="${o.cy||.5}" r="${o.r||.5}">${stops.map(s=>`<stop offset="${s[0]}" stop-color="${s[1]}"${s[2]!=null?` stop-opacity="${s[2]}"`:''}/>`).join('')}</radialGradient>`;

const D=new Date();
const MON=['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'];
const ICONS={
calex:()=>{const a=uid(),b=uid();return tile('#5a3df0','#e0409a',`<defs>${R(a,[[0,'#fff',.95],[.35,'#d9c9ff',.55],[1,'#7a5cff',0]])}${R(b,[[0,'#ff9de0'],[1,'#7a3fe4']],{cx:.4,cy:.35,r:.7})}</defs>
<circle cx="50" cy="52" r="30" fill="url(#${b})" filter="url(#cxs)"/><circle cx="50" cy="52" r="42" fill="url(#${a})" opacity=".55"/>
<path d="M50 24l5.6 15.4L71 45l-15.4 5.6L50 66l-5.6-15.4L29 45l15.4-5.6z" fill="#fff" filter="url(#cxglow)"/>
<path d="M72 62l2.4 6.6 6.6 2.4-6.6 2.4L72 80l-2.4-6.6L63 71l6.6-2.4z" fill="#fff" opacity=".95"/><circle cx="30" cy="68" r="2.4" fill="#fff" opacity=".8"/><circle cx="76" cy="30" r="1.8" fill="#fff" opacity=".7"/>`)},
store:()=>{const a=uid(),b=uid();return tile('#ff7a96','#e0204f',`<defs>${G(a,[[0,'#fff'],[1,'#ffd5df']])}${G(b,[[0,'#ff5c80'],[1,'#c4123e']])}</defs>
<path d="M36 36v-4a14 14 0 0 1 28 0v4" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round" filter="url(#cxs2)"/>
<path d="M22 38h56l-4 40a6 6 0 0 1-6 5.4H32a6 6 0 0 1-6-5.4z" fill="url(#${a})" filter="url(#cxs)"/><path d="M22 38h56l-1.4 14H23.4z" fill="#fff" opacity=".45"/>
<path d="M50 50l4.2 8.6 9.4 1.4-6.8 6.6 1.6 9.4-8.4-4.4-8.4 4.4 1.6-9.4-6.8-6.6 9.4-1.4z" fill="url(#${b})"/>`)},
files:()=>{const a=uid(),b=uid(),c=uid();return tile('#ffd66b','#ff9a1f',`<defs>${G(a,[[0,'#f0a000'],[1,'#c97200']])}${G(b,[[0,'#ffe58a'],[1,'#ffab1a']])}${G(c,[[0,'#fff'],[1,'#dfe6f1']])}</defs>
<path d="M13 28a6 6 0 0 1 6-6h19l8 8h35a6 6 0 0 1 6 6v36a6 6 0 0 1-6 6H19a6 6 0 0 1-6-6z" fill="url(#${a})"/>
<g transform="rotate(-4 50 50)"><rect x="20" y="30" width="58" height="34" rx="3" fill="url(#${c})" filter="url(#cxs2)"/><path d="M26 38h40M26 44h30" stroke="#b6c2d6" stroke-width="2.4" stroke-linecap="round"/></g>
<rect x="26" y="27" width="58" height="34" rx="3" fill="#fff" transform="rotate(3 50 50)" filter="url(#cxs2)"/>
<path d="M11 46a6 6 0 0 1 6-6h66a6 6 0 0 1 6 6v33a6 6 0 0 1-6 6H17a6 6 0 0 1-6-6z" fill="url(#${b})" filter="url(#cxs)"/><path d="M12 46.6a5.6 5.6 0 0 1 5.6-5.6h64.8a5.6 5.6 0 0 1 5.6 5.6" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.6"/>`)},
browser:()=>{const a=uid();return tile('#5ecbff','#1666e0',`<defs>${R(a,[[0,'#bfe8ff'],[.4,'#3d9bf0'],[1,'#0b3f9e']],{cx:.35,cy:.3,r:.8})}</defs>
<circle cx="50" cy="53" r="33" fill="url(#${a})" filter="url(#cxs)"/>
<g fill="#5bcf7a" opacity=".92"><path d="M34 40c4-6 12-6 16-2s0 9-5 10-6 6-12 3-3-8 1-11z"/><path d="M56 56c6-2 14 1 14 8s-7 11-12 8-4-14-2-16z"/><path d="M60 34c4-2 9 0 9 4s-5 6-8 4-3-6-1-8z"/></g>
<g fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="1.4"><ellipse cx="50" cy="53" rx="14" ry="33"/><ellipse cx="50" cy="53" rx="26" ry="33"/><path d="M17 53h66M22 38h56M22 68h56"/></g>
<ellipse cx="40" cy="36" rx="14" ry="8" fill="#fff" opacity=".35" transform="rotate(-28 40 36)"/>
<circle cx="50" cy="53" r="33" fill="none" stroke="#0b3f9e" stroke-opacity=".5" stroke-width="1.5"/>`)},
settings:()=>{const a=uid();return tile('#8fa0ba','#3c4658',`<defs>${G(a,[[0,'#f6f8fb'],[.3,'#bcc5d3'],[.6,'#eef1f6'],[1,'#7e8797']],{x2:1,y2:1})}</defs>
<g filter="url(#cxs)"><circle cx="50" cy="50" r="31" fill="none" stroke="url(#${a})" stroke-width="13" stroke-dasharray="12.1 12.1" transform="rotate(8 50 50)"/><circle cx="50" cy="50" r="27" fill="url(#${a})"/></g>
<circle cx="50" cy="50" r="27" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.4"/><circle cx="50" cy="50" r="11" fill="#2a3140"/><circle cx="50" cy="50" r="11" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.6"/>
<circle cx="50" cy="50" r="5" fill="url(#${a})"/><path d="M33 36a24 24 0 0 1 22-9" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2.4" stroke-linecap="round"/>`)},
notes:()=>{const a=uid();return tile('#ffe89a','#ffb21a',`<defs>${G(a,[[0,'#fffbe0'],[1,'#ffe582']])}</defs>
<rect x="21" y="23" width="58" height="62" rx="5" fill="url(#${a})" filter="url(#cxs)"/><rect x="21" y="23" width="58" height="15" rx="5" fill="#ff9d1a"/><rect x="21" y="32" width="58" height="6" fill="#ff9d1a"/>
<g fill="#5d4a1c">${[28,38,48,58,68,72].slice(0,5).map(x=>`<circle cx="${x+4}" cy="23" r="2.6"/>`).join('')}</g>
<g stroke="#c9a94a" stroke-width="2.2" stroke-linecap="round"><path d="M28 48h44M28 57h44M28 66h28"/></g><path d="M62 76l12-24 6 3-12 24-8 3z" fill="#e0443a" filter="url(#cxs2)"/><path d="M60 78l2-6 6 3z" fill="#f2d3a1"/>`)},
calc:()=>{const a=uid(),b=uid();return tile('#76859a','#2b3544',`<defs>${G(a,[[0,'#e8ecf3'],[1,'#a9b2c1']])}${G(b,[[0,'#1c4a45'],[1,'#0b2a28']])}</defs>
<rect x="22" y="14" width="56" height="72" rx="8" fill="url(#${a})" filter="url(#cxs)"/><rect x="28" y="20" width="44" height="16" rx="3.5" fill="url(#${b})"/><text x="68" y="33" text-anchor="end" font-family="monospace" font-size="12" fill="#7dffb4" font-weight="700">128</text>
${[0,1,2,3].map(r=>[0,1,2,3].map(c=>`<rect x="${28+c*11.2}" y="${42+r*10.6}" width="9" height="8" rx="2.2" fill="${c===3?'#ff9a1a':'#fff'}" stroke="${c===3?'#cf7400':'#c3cad6'}" stroke-width=".8"/>`).join('')).join('')}`)},
terminal:()=>{const a=uid();return tile('#4b5468','#0c0f16',`<defs>${G(a,[[0,'#2d3445'],[1,'#0a0d13']])}</defs>
<rect x="14" y="20" width="72" height="60" rx="7" fill="url(#${a})" filter="url(#cxs)"/><path d="M14 27a7 7 0 0 1 7-7h58a7 7 0 0 1 7 7v4H14z" fill="#394156"/><circle cx="23" cy="26" r="2.3" fill="#ff5f57"/><circle cx="30" cy="26" r="2.3" fill="#febc2e"/><circle cx="37" cy="26" r="2.3" fill="#28c840"/>
<g filter="url(#cxglow)" fill="none" stroke="#7dff9c" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"><path d="M26 46l11 8-11 8"/><path d="M43 64h16"/></g><g stroke="#7dff9c" stroke-opacity=".35" stroke-width="2.2" stroke-linecap="round"><path d="M44 46h28M62 54h12"/></g>`)},
timer:()=>{const a=uid();return tile('#ff8a78','#e02a2a',`<defs>${R(a,[[0,'#fff'],[1,'#eceff4']],{cx:.4,cy:.35,r:.8})}</defs>
<circle cx="50" cy="54" r="31" fill="url(#${a})" filter="url(#cxs)"/><path d="M50 54V25a29 29 0 0 1 27.5 20z" fill="#ff4a3d" opacity=".9"/>
<g stroke="#4b5260" stroke-width="2" stroke-linecap="round">${[...Array(12)].map((_,i)=>{const t=i*30*Math.PI/180;return `<path d="M${50+Math.sin(t)*26} ${54-Math.cos(t)*26}L${50+Math.sin(t)*(i%3?29:27.6)} ${54-Math.cos(t)*(i%3?29:27.6)}"/>`}).join('')}</g>
<path d="M50 54L50 36" stroke="#232834" stroke-width="3" stroke-linecap="round"/><path d="M50 54l12 8" stroke="#232834" stroke-width="2.6" stroke-linecap="round"/><circle cx="50" cy="54" r="3.4" fill="#e02a2a"/><rect x="43" y="17" width="14" height="6" rx="2.5" fill="#cfd5df" stroke="#9aa3b2"/>`)},
stopwatch:()=>{const a=uid(),b=uid();return tile('#ffb25a','#f26a00',`<defs>${R(a,[[0,'#fff'],[1,'#e9edf3']],{cx:.4,cy:.35,r:.8})}${G(b,[[0,'#ffd9a8'],[1,'#e77a10']])}</defs>
<circle cx="50" cy="56" r="32" fill="url(#${b})" filter="url(#cxs)"/><circle cx="50" cy="56" r="27" fill="url(#${a})"/>
<g stroke="#4b5260" stroke-width="1.8" stroke-linecap="round">${[...Array(60)].map((_,i)=>{const t=i*6*Math.PI/180,l=i%5?1.6:4;return `<path d="M${50+Math.sin(t)*(26-l)} ${56-Math.cos(t)*(26-l)}L${50+Math.sin(t)*26} ${56-Math.cos(t)*26}"/>`}).join('')}</g>
<path d="M50 56L66 44" stroke="#e02a2a" stroke-width="2.2" stroke-linecap="round"/><path d="M50 56V38" stroke="#232834" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="56" r="3.2" fill="#232834"/><rect x="45" y="16" width="10" height="7" rx="2" fill="#d9dee8" stroke="#8d96a5"/><path d="M76 26l5 4" stroke="#d9dee8" stroke-width="4" stroke-linecap="round"/>`)},
music:()=>{const a=uid(),b=uid();return tile('#ff6a93','#c4175e',`<defs>${R(a,[[0,'#2b2b33'],[1,'#0a0a0e']],{cx:.4,cy:.35,r:.8})}${G(b,[[0,'#ff9db8'],[1,'#e0306f']])}</defs>
<circle cx="50" cy="52" r="34" fill="url(#${a})" filter="url(#cxs)"/><g fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="1.2"><circle cx="50" cy="52" r="29"/><circle cx="50" cy="52" r="24"/><circle cx="50" cy="52" r="19"/></g>
<path d="M30 30a30 30 0 0 1 40 0" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="52" r="13" fill="url(#${b})"/><circle cx="50" cy="52" r="2.4" fill="#1b1b22"/>
<g fill="#fff"><path d="M54 40v13.4a3.4 3.4 0 1 1-2-3.1V43l9-2v8.4a3.4 3.4 0 1 1-2-3.1V38z" transform="translate(-3 6) scale(.9)"/></g>`)},
photos:()=>{const cols=['#ff3b30','#ff9500','#ffcc00','#34c759','#00c7be','#0a84ff','#5e5ce6','#ff2d55'];return tile('#ffffff','#e6e9f0',`<g filter="url(#cxs2)">${cols.map((c,i)=>`<ellipse cx="50" cy="33" rx="10.5" ry="19" fill="${c}" opacity=".85" transform="rotate(${i*45} 50 50)" style="mix-blend-mode:multiply"/>`).join('')}</g><circle cx="50" cy="50" r="5" fill="#fff" opacity=".7"/>`)},
camera:()=>{const a=uid(),b=uid();return tile('#8a93a3','#2c313c',`<defs>${G(a,[[0,'#9aa3b2'],[1,'#3a404c']])}${G(b,[[0,'#3a404c'],[1,'#0e1016']])}</defs>
<path d="M18 36a6 6 0 0 1 6-6h8l4-6h28l4 6h8a6 6 0 0 1 6 6v36a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6z" fill="url(#${a})" filter="url(#cxs)"/><path d="M18 36a6 6 0 0 1 6-6h52a6 6 0 0 1 6 6v6H18z" fill="#fff" opacity=".18"/>
<circle cx="50" cy="55" r="22" fill="#0b0d12"/><circle cx="50" cy="55" r="19" fill="url(#${b})"/><circle cx="50" cy="55" r="14.5" fill="url(#cxglass)"/><circle cx="50" cy="55" r="14.5" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="1.4"/><ellipse cx="44" cy="49" rx="5.4" ry="3.2" fill="#fff" opacity=".75" transform="rotate(-35 44 49)"/><circle cx="55" cy="60" r="2" fill="#6fd0ff" opacity=".7"/>
<circle cx="72" cy="38" r="3" fill="#ff5148"/><rect x="26" y="36" width="9" height="4" rx="2" fill="#fff" opacity=".7"/>`)},
videos:()=>{const a=uid();return tile('#ff6b6b','#b3123f',`<defs>${G(a,[[0,'#2d2f38'],[1,'#0e0f14']])}</defs>
<rect x="14" y="26" width="72" height="52" rx="7" fill="url(#${a})" filter="url(#cxs)"/>${[0,1,2,3,4].map(i=>`<rect x="18" y="${30+i*9.4}" width="5" height="6" rx="1.2" fill="#fff" opacity=".85"/><rect x="77" y="${30+i*9.4}" width="5" height="6" rx="1.2" fill="#fff" opacity=".85"/>`).join('')}
<rect x="28" y="30" width="44" height="44" rx="4" fill="#ff4b57" opacity=".25"/><circle cx="50" cy="52" r="15" fill="#fff" opacity=".95" filter="url(#cxs2)"/><path d="M45 44v16l14-8z" fill="#e0314a"/>
<g transform="rotate(-8 30 22)"><rect x="16" y="14" width="42" height="11" rx="2.5" fill="#202229"/>${[0,1,2,3,4,5].map(i=>`<path d="M${20+i*7} 25l5-11h4l-5 11z" fill="#fff"/>`).join('')}</g>`)},
weather:()=>{const a=uid(),b=uid(),c=uid();return tile('#5fb4ff','#1b64d6',`<defs>${R(a,[[0,'#fff3a0'],[.5,'#ffc531'],[1,'#ff9a00']],{cx:.4,cy:.35,r:.75})}${G(b,[[0,'#ffffff'],[1,'#cfdaf0']])}${R(c,[[0,'#ffd54a',.8],[1,'#ffd54a',0]])}</defs>
<circle cx="38" cy="38" r="30" fill="url(#${c})"/><g stroke="#ffd54a" stroke-width="3.6" stroke-linecap="round" opacity=".95">${[...Array(8)].map((_,i)=>{const t=i*45*Math.PI/180;return `<path d="M${38+Math.sin(t)*20} ${38-Math.cos(t)*20}L${38+Math.sin(t)*25} ${38-Math.cos(t)*25}"/>`}).join('')}</g>
<circle cx="38" cy="38" r="14" fill="url(#${a})" filter="url(#cxs2)"/>
<g filter="url(#cxs)"><path d="M27 76a13 13 0 0 1 3-25.6 17 17 0 0 1 32.5 3A11 11 0 0 1 70 76z" fill="url(#${b})"/></g><path d="M31 52a17 17 0 0 1 30 2" fill="none" stroke="#fff" stroke-width="2" opacity=".9"/><path d="M28 74h42" stroke="#aab9d8" stroke-width="1.6" opacity=".7"/>`)},
calendar:()=>{const a=uid();return tile('#fafbfd','#dfe3ea',`<defs>${G(a,[[0,'#ff6b63'],[1,'#e0261f']])}</defs>
<path d="M0 22.5A22.5 22.5 0 0 1 22.5 0h55A22.5 22.5 0 0 1 100 22.5V34H0z" fill="url(#${a})"/><text x="50" y="26" text-anchor="middle" font-family="-apple-system,Inter,Helvetica,Arial,sans-serif" font-size="14" font-weight="700" fill="#fff" letter-spacing="1.5">${MON[new Date().getMonth()]}</text>
<text x="50" y="75" text-anchor="middle" font-family="-apple-system,Inter,Helvetica,Arial,sans-serif" font-size="${new Date().getDate()>9?44:50}" font-weight="500" fill="#23262d">${new Date().getDate()}</text><path d="M12 84h76" stroke="#d0d5de" stroke-width="1.6" stroke-linecap="round"/>`)},
monitor:()=>{const a=uid();return tile('#40e0a0','#0a8a5c',`<defs>${G(a,[[0,'#0f1d22'],[1,'#05090c']])}</defs>
<rect x="14" y="22" width="72" height="52" rx="6" fill="url(#${a})" filter="url(#cxs)"/><g stroke="#2b4a44" stroke-width="1"><path d="M14 35h72M14 48h72M14 61h72M32 22v52M50 22v52M68 22v52"/></g>
<path d="M18 52h12l5-14 8 26 7-20 6 8h14" fill="none" stroke="#5dffb0" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" filter="url(#cxglow)"/><rect x="38" y="76" width="24" height="5" rx="2.5" fill="#d9dee8"/><rect x="30" y="80" width="40" height="4" rx="2" fill="#aab3c2"/>`)},
paint:()=>{const a=uid();return tile('#c08bff','#6a2fd8',`<defs>${G(a,[[0,'#f3deb4'],[1,'#d9b074']])}</defs>
<path d="M50 18c-22 0-36 14-36 30 0 18 15 32 33 32 7 0 9-4 7-8-2-5 2-9 8-9h9c9 0 14-6 14-14 0-17-14-31-35-31z" fill="url(#${a})" filter="url(#cxs)"/><path d="M50 18c-22 0-36 14-36 30" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>
<circle cx="32" cy="46" r="6.4" fill="#ff3b30"/><circle cx="42" cy="32" r="6.4" fill="#ffcc00"/><circle cx="58" cy="30" r="6.4" fill="#34c759"/><circle cx="72" cy="42" r="6.4" fill="#0a84ff"/><circle cx="36" cy="64" r="5.8" fill="#bf5af2"/><circle cx="64" cy="64" r="6" fill="#d9b074" stroke="#b58850"/>
<g transform="rotate(38 74 74)"><rect x="70" y="52" width="8" height="30" rx="3" fill="#2f6bff"/><rect x="70" y="46" width="8" height="8" rx="2" fill="#cfd5df"/><path d="M70 82h8l-4 10z" fill="#222"/></g>`)},
snake:()=>{const a=uid();return tile('#5be08a','#0f8f45',`<defs>${G(a,[[0,'#9dff8a'],[1,'#1fa83f']])}</defs>
<path d="M22 70c0-14 14-12 20-12s14 4 14-10-22-8-22-22 14-12 32-6" fill="none" stroke="#0b6b2c" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 2)"/><path d="M22 70c0-14 14-12 20-12s14 4 14-10-22-8-22-22 14-12 32-6" fill="none" stroke="url(#${a})" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="72" cy="22" r="8.4" fill="url(#${a})"/><circle cx="70" cy="19" r="2.4" fill="#fff"/><circle cx="76" cy="20" r="2.4" fill="#fff"/><circle cx="70.6" cy="19.2" r="1.1" fill="#111"/><circle cx="76.6" cy="20.2" r="1.1" fill="#111"/><path d="M80 25l7 3-7 2" fill="#e03a3a"/>
<circle cx="26" cy="80" r="6.4" fill="#ff3b30" filter="url(#cxs2)"/><path d="M26 74c0-4 3-5 5-5" fill="none" stroke="#2f8f3a" stroke-width="2"/><ellipse cx="24" cy="77.5" rx="2" ry="1.4" fill="#fff" opacity=".6"/>`)},
clockw:()=>{const a=uid(),b=uid();return tile('#33d4e8','#0b6f9a',`<defs>${R(a,[[0,'#bfe8ff'],[.5,'#3d9bf0'],[1,'#0b3f9e']],{cx:.35,cy:.3,r:.8})}${G(b,[[0,'#fff'],[1,'#dbe3ee']])}</defs>
<circle cx="50" cy="52" r="33" fill="url(#${b})" filter="url(#cxs)"/><circle cx="50" cy="52" r="29" fill="url(#${a})"/><g fill="#5bcf7a" opacity=".9"><path d="M34 42c4-6 12-5 15-2s0 8-5 9-6 5-11 3-2-7 1-10z"/><path d="M54 58c6-2 12 1 12 7s-6 9-10 6-3-11-2-13z"/></g>
<g stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M50 52V34"/><path d="M50 52l12 6"/></g><circle cx="50" cy="52" r="3" fill="#fff"/>`)},
updates:()=>{const a=uid();return tile('#58e08f','#0d8f4c',`<defs>${G(a,[[0,'#ffffff'],[1,'#c9f5d9']])}</defs>
<g filter="url(#cxs)" fill="none" stroke="url(#${a})" stroke-width="9" stroke-linecap="round"><path d="M72 40A25 25 0 0 0 28 36"/><path d="M28 60a25 25 0 0 0 44 4"/></g><path d="M64 22l14 17-21 4z" fill="#fff" filter="url(#cxs2)"/><path d="M36 78L22 61l21-4z" fill="#fff" filter="url(#cxs2)"/>`)},
installer:()=>{const a=uid();return tile('#62a1ff','#1c47c9',`<defs>${R(a,[[0,'#ffffff'],[.4,'#dfe7f2'],[.75,'#9aa7bd'],[1,'#e8edf5']],{cx:.4,cy:.35,r:.85})}</defs>
<g filter="url(#cxs)"><circle cx="50" cy="48" r="33" fill="url(#${a})"/></g><g fill="none" stroke-width="3" opacity=".55"><path d="M26 40a26 26 0 0 1 24-14" stroke="#ff6bd6"/><path d="M74 56a26 26 0 0 1-22 18" stroke="#5de0ff"/></g><circle cx="50" cy="48" r="9" fill="#2a56c9" stroke="#fff" stroke-width="2"/><circle cx="50" cy="48" r="3.4" fill="#e6ecf7"/>
<circle cx="72" cy="72" r="15" fill="#34c759" stroke="#fff" stroke-width="2.4" filter="url(#cxs2)"/><path d="M72 64v12M66.5 71l5.5 5.5 5.5-5.5" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`)},
launchpad:()=>{const cs=['#ff453a','#ff9f0a','#ffd60a','#30d158','#64d2ff','#0a84ff','#bf5af2','#ff375f','#8e8e93'];return tile('#6a7389','#2c3342',cs.map((c,i)=>`<rect x="${20+(i%3)*22}" y="${20+Math.floor(i/3)*22}" width="17" height="17" rx="5" fill="${c}"/><rect x="${20+(i%3)*22}" y="${20+Math.floor(i/3)*22}" width="17" height="8" rx="4" fill="#fff" opacity=".28"/>`).join(''))}
};
// icono de reloj Nothing/otros no necesitan tile; aquí solo apps.
const APPMAP={calex:'calex',store:'store',files:'files',browser:'browser',settings:'settings',notes:'notes',calc:'calc',terminal:'terminal',timer:'timer',stopwatch:'stopwatch',music:'music',photos:'photos',camera:'camera',videos:'videos',weather:'weather',calendar:'calendar',monitor:'monitor',paint:'paint',snake:'snake',clockw:'clockw',updates:'updates',installer:'installer'};
// los degradados de cada icono van a un bloque global (si el primer ejemplar esta en un contenedor oculto, los demas no pierden su relleno)
const GD=document.getElementById('cxdefs');
function build(k){let t='';try{t=ICONS[k]()}catch(e){return ''}return t.replace(/<defs>([\s\S]*?)<\/defs>/g,(m,i)=>{GD.insertAdjacentHTML('beforeend',i);return ''})}
window.CXICON={build,names:Object.keys(ICONS)};
function paint(id){const k=APPMAP[id],a=APPS[id];if(k&&a){a.icon=build(k);a.bg='transparent';a.realIcon=true}}
Object.keys(APPMAP).forEach(paint);
const _reg=reg;reg=function(a){_reg(a);paint(a.id)};
// boton de Apps del dock con el icono detallado
const _bd2=buildDock;buildDock=function(){_bd2();$$('.di:not([data-id]) .ic').forEach(e=>{if(!e.dataset.os2){e.dataset.os2=1;e.innerHTML=build('launchpad');e.style.background='transparent'}})};

/* el icono de Calendario muestra el día de hoy: se actualiza al cambiar de día */
let day=D.getDate();setInterval(()=>{const n=new Date();if(n.getDate()!==day){day=n.getDate();window.__D=n;paint('calendar');buildDock&&buildDock()}},60000);

const css=el('style');css.textContent=`
.di .ic,#lp .it .ic,.row .ic,#mc .c .ic,#spot .r .ic,#start .a .ic,#home .hi .ic,.pic,.wicon,#am .ai,.ptask .pi{background:transparent!important}
.di .ic svg,#lp .it .ic svg,.row .ic svg,#mc .c .ic svg,#spot .r .ic svg,#start .a .ic svg,#home .hi .ic svg,.wicon svg,#am .ai svg,.ptask .pi svg{width:100%!important;height:100%!important;display:block;filter:drop-shadow(0 3px 5px rgba(0,0,0,.35))}
.wicon{overflow:visible!important}.wicon svg{filter:drop-shadow(0 1px 2px rgba(0,0,0,.4))!important}
.di:hover .ic,#lp .it:hover .ic,#home .hi:hover .ic{transform:translateY(-2px) scale(1.04)}
.di .ic,#lp .it .ic,#home .hi .ic{transition:transform .25s var(--spring)}
`;document.head.appendChild(css);

/* ---------- iconos del sistema (sustituyen a los emojis) ---------- */
const S1=(p,w=2)=>`<svg viewBox="0 0 24 24" width="1.05em" height="1.05em" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-.17em;display:inline-block">${p}</svg>`;
const FILL=(p,c)=>`<svg viewBox="0 0 24 24" width="1.1em" height="1.1em" style="vertical-align:-.2em;display:inline-block">${p}</svg>`;
const wx=(k)=>{const sun=`<circle cx="12" cy="12" r="5.2" fill="#ffc531"/><g stroke="#ffb300" stroke-width="1.8" stroke-linecap="round">${[...Array(8)].map((_,i)=>{const t=i*45*Math.PI/180;return `<path d="M${12+Math.sin(t)*7.4} ${12-Math.cos(t)*7.4}L${12+Math.sin(t)*9.4} ${12-Math.cos(t)*9.4}"/>`}).join('')}</g>`;
  const cloud=(f='#eaf0fa',y=0)=>`<path d="M7 ${19+y}a4 4 0 0 1 .6-7.9 5.6 5.6 0 0 1 10.7 1.2A3.4 3.4 0 0 1 17.5 ${19+y}z" fill="${f}" stroke="#b9c6dc" stroke-width=".6"/>`;
  return {sun:`<svg viewBox="0 0 24 24" width="1.15em" height="1.15em" style="vertical-align:-.25em">${sun}</svg>`,
    part:`<svg viewBox="0 0 24 24" width="1.15em" height="1.15em" style="vertical-align:-.25em"><g transform="translate(-3 -3) scale(.75)">${sun}</g>${cloud('#f5f8fd',0)}</svg>`,
    cloud:`<svg viewBox="0 0 24 24" width="1.15em" height="1.15em" style="vertical-align:-.25em">${cloud('#dfe6f2',-1)}</svg>`,
    fog:`<svg viewBox="0 0 24 24" width="1.15em" height="1.15em" style="vertical-align:-.25em">${cloud('#d5dce8',-3)}<g stroke="#9fb0c9" stroke-width="1.8" stroke-linecap="round"><path d="M5 18h14M7 21h10"/></g></svg>`,
    rain:`<svg viewBox="0 0 24 24" width="1.15em" height="1.15em" style="vertical-align:-.25em">${cloud('#c7d2e6',-4)}<g stroke="#3d9bf0" stroke-width="1.8" stroke-linecap="round"><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/></g></svg>`,
    snow:`<svg viewBox="0 0 24 24" width="1.15em" height="1.15em" style="vertical-align:-.25em">${cloud('#d9e2f2',-4)}<g fill="#7fb8ff"><circle cx="8" cy="19" r="1.3"/><circle cx="12" cy="21" r="1.3"/><circle cx="16" cy="19" r="1.3"/></g></svg>`,
    storm:`<svg viewBox="0 0 24 24" width="1.15em" height="1.15em" style="vertical-align:-.25em">${cloud('#aebad0',-4)}<path d="M12.5 15l-3 4.4h2.6l-1 3.6 4-5.2h-2.8l1-2.8z" fill="#ffd42a" stroke="#e0a800" stroke-width=".5"/></svg>`}};
const W=wx();
const EMO={
 '✨':S1('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" fill="currentColor"/><path d="M19 15l.8 2.2 2.2.8-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" fill="currentColor"/>',1.2),
 '🔔':S1('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.6 2H4.4zM10 20.5a2.2 2.2 0 0 0 4 0"/>'),'⚡':S1('<path d="M13 2L5 13.5h6L10 22l9-12h-6.5z" fill="currentColor"/>',1.2),
 '🔋':S1('<rect x="2" y="7" width="17" height="10" rx="2.5"/><path d="M21.5 10.5v3"/><rect x="4" y="9" width="12" height="6" rx="1" fill="currentColor" stroke="none"/>'),'📶':S1('<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.7 16a5 5 0 0 1 6.6 0"/><circle cx="12" cy="19.2" r="1" fill="currentColor"/>'),
 '🔍':S1('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',2.2),'⚙️':S1('<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>'),
 '📅':S1('<rect x="4" y="5.5" width="16" height="15" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>'),'📝':S1('<path d="M6 3.5h9l4 4v13H6z"/><path d="M9 11h7M9 15h7"/>'),
 '🎵':S1('<path d="M9.5 17.5V6.5l9-2v10.5"/><circle cx="7" cy="17.5" r="2.5" fill="currentColor"/><circle cx="16.5" cy="15" r="2.5" fill="currentColor"/>'),'🎬':S1('<rect x="3.5" y="7" width="17" height="12" rx="2"/><path d="M3.5 11h17M7 7l2.5 4M12 7l2.5 4M17 7l2.5 4"/>'),
 '📷':S1('<path d="M4 8.5a2 2 0 0 1 2-2h2l1.2-1.8h5.6L16 6.5h2a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.5" r="3.4"/>'),
 '☀️':W.sun,'⛅':W.part,'🌤️':W.part,'☁️':W.cloud,'🌫️':W.fog,'🌦️':W.rain,'🌧️':W.rain,'🌨️':W.snow,'❄️':W.snow,'⛈️':W.storm,
 '💿':S1('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.4"/><path d="M5.5 9.5a7 7 0 0 1 4-3.5"/>'),'📦':S1('<path d="M3.5 8L12 3.5 20.5 8v8L12 20.5 3.5 16zM3.5 8L12 12.5 20.5 8M12 12.5v8"/>'),
 '🔒':S1('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'),'🌙':S1('<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="currentColor"/>',1.2),
 '✅':S1('<circle cx="12" cy="12" r="9" fill="#34c759" stroke="none"/><path d="M7.6 12.4l3 3 5.8-6.2" stroke="#fff" stroke-width="2.4"/>'),'✓':S1('<path d="M5 12.5l4.5 4.5L19 7.5"/>',2.6),
 '⚠️':S1('<path d="M12 3.5l9.5 16.5h-19z" fill="#ffb300" stroke="#e08a00" stroke-width="1.2"/><path d="M12 10v5M12 17.6v.4" stroke="#3a2a00" stroke-width="2.2"/>'),'⏳':S1('<path d="M6.5 3.5h11M6.5 20.5h11M7.5 3.5c0 5 4.5 5.5 4.5 8.5s-4.5 3.5-4.5 8.5M16.5 3.5c0 5-4.5 5.5-4.5 8.5s4.5 3.5 4.5 8.5"/>'),'⏱':S1('<circle cx="12" cy="13.5" r="7"/><path d="M12 9.5v4.2l2.8 1.6M9.5 3.5h5"/>'),
 '⬆️':S1('<circle cx="12" cy="12" r="9" fill="#0a84ff" stroke="none"/><path d="M12 17V8M8 11.5l4-4 4 4" stroke="#fff" stroke-width="2.4"/>'),'🚀':S1('<path d="M14 4c3 0 6 1 6 1s1 3 1 6c-3 3-6 5-9 6l-4-4c1-3 3-6 6-9zM8 16l-3 3M10 18l-1 3M6 14l-3 1"/><circle cx="14.5" cy="9.5" r="1.6" fill="currentColor"/>'),
 '📄':S1('<path d="M6 3.5h8l4.5 4.5v12.5H6z"/><path d="M14 3.5V8h4.5"/>'),'🎉':S1('<path d="M4 20l4-12 8 8z" fill="#ffb300" stroke="#e08a00"/><path d="M13 5l1 2M18 9l2-1M16 3.5v2M20 13l-2 .5" stroke="#ff375f"/>'),
 '🖥️':S1('<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M9 20.5h6M12 16.5v4"/>'),'🎨':S1('<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 2-.8 2-1.7 0-1.4-1.2-1.5-1.2-2.6 0-.9.7-1.5 1.7-1.5H17a3.5 3.5 0 0 0 3.5-3.5C20.5 6.7 16.7 3.5 12 3.5z"/><circle cx="8" cy="11" r="1" fill="currentColor"/><circle cx="11" cy="7.5" r="1" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1" fill="currentColor"/>'),
 '🧩':S1('<path d="M10 4a2 2 0 1 1 4 0v2h4v4h-2a2 2 0 1 0 0 4h2v4h-4v-2a2 2 0 1 0-4 0v2H6v-4h2a2 2 0 1 0 0-4H6V6h4z"/>'),'🔊':S1('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>'),
 '💾':S1('<path d="M5 3.5h11l3.5 3.5v13H5z"/><rect x="8" y="3.5" width="7" height="5"/><rect x="8" y="13" width="8" height="7.5"/>'),'👤':S1('<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>'),
 '🌐':S1('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 2.6 14.6 0 17M12 3.5c-2.6 2.4-2.6 14.6 0 17"/>'),'🧭':S1('<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5L13.5 13.5 8.5 15.5l2-5z" fill="currentColor"/>'),
 '🛍️':S1('<path d="M5.5 8.5h13l-1 11h-11zM9 8.5V7.2a3 3 0 0 1 6 0v1.3"/>'),'⛶':S1('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),'🎮':S1('<rect x="3" y="7.5" width="18" height="10" rx="5"/><path d="M8 10.5v4M6 12.5h4"/><circle cx="15.5" cy="11.5" r=".9" fill="currentColor"/><circle cx="17.8" cy="13.5" r=".9" fill="currentColor"/>'),
 '📁':S1('<path d="M3.5 7a2 2 0 0 1 2-2H10l2 2.2h6.5a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>'),'🌍':S1('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 2.6 14.6 0 17"/>'),'💡':S1('<path d="M9 18h6M10 21h4M12 3.5a5.5 5.5 0 0 0-3 10.1V16h6v-2.4A5.5 5.5 0 0 0 12 3.5z"/>'),
 '✕':S1('<path d="M6 6l12 12M18 6L6 18"/>',2.2),'☰':S1('<path d="M4 7h16M4 12h16M4 17h16"/>',2.2),
 '♿':S1('<circle cx="12" cy="4.5" r="1.8" fill="currentColor"/><path d="M12 8v6l4 6M12 12H7M16 12h-4"/><path d="M7.5 11.5A5.5 5.5 0 1 0 15 19"/>'),
 '♪':S1('<path d="M9.5 17.5V6.5l9-2v10.5"/><circle cx="7" cy="17.5" r="2.5" fill="currentColor"/><circle cx="16.5" cy="15" r="2.5" fill="currentColor"/>'),
 '🔌':S1('<path d="M9 3v4M15 3v4M6.5 7h11v4a5.5 5.5 0 0 1-11 0zM12 16.5V21"/>'),
 '📍':S1('<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>'),
 '🎧':S1('<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3.5" y="14" width="4" height="6" rx="1.6"/><rect x="16.5" y="14" width="4" height="6" rx="1.6"/>'),
 '☁':W.cloud,'☀':W.sun,
 '▶':S1('<path d="M7 5l12 7-12 7z" fill="currentColor"/>',1),'⏸':S1('<path d="M8 5v14M16 5v14" stroke-width="3.2"/>'),'⏮':S1('<path d="M6 5v14M18 5v14L9 12z" fill="currentColor"/>',1.6),'⏭':S1('<path d="M18 5v14M6 5v14l9-7z" fill="currentColor"/>',1.6),'❚':S1('<path d="M8 5v14M16 5v14" stroke-width="3.2"/>')
};
window.__EMO=EMO;
const RE=new RegExp('(?:'+Object.keys(EMO).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')\\uFE0F?','gu');
const SKIP='textarea,input,pre,.term,.notes,.log,iframe,script,style,svg,[contenteditable],.nofx,canvas';
const done=new WeakSet();
function iconize(root){
  if(!root||root.nodeType===8)return;
  if(root.nodeType===1&&(root.matches(SKIP)||root.closest(SKIP)))return;
  const walker=document.createTreeWalker(root.nodeType===3?root.parentNode:root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{if(!n.nodeValue||n.nodeValue.length>400)return NodeFilter.FILTER_REJECT;RE.lastIndex=0;if(!RE.test(n.nodeValue))return NodeFilter.FILTER_REJECT;const p=n.parentElement;return p&&!p.closest(SKIP)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}});
  const list=[];let n;while((n=walker.nextNode()))list.push(n);
  list.forEach(t=>{RE.lastIndex=0;const frag=document.createDocumentFragment();let last=0,m;const s=t.nodeValue;
    while((m=RE.exec(s))){if(m.index>last)frag.appendChild(document.createTextNode(s.slice(last,m.index)));const k=m[0].replace(/️/g,'');const span=document.createElement('span');span.className='cxi';span.innerHTML=EMO[m[0]]||EMO[k]||'';frag.appendChild(span);last=m.index+m[0].length}
    if(last<s.length)frag.appendChild(document.createTextNode(s.slice(last)));t.parentNode.replaceChild(frag,t)});
}
let pend=new Set(),raf=0;
const mo=new MutationObserver(ms=>{ms.forEach(m=>{m.addedNodes.forEach(n=>pend.add(n));if(m.type==='characterData')pend.add(m.target)});if(!raf)raf=requestAnimationFrame(()=>{raf=0;const L=[...pend];pend=new Set();L.forEach(n=>{try{iconize(n)}catch(e){}})})});
mo.observe(document.body,{childList:true,subtree:true,characterData:true});
iconize(document.body);
// iconos con emoji dentro de atributos de datos de la UI (toasts, isla) también pasan por el observador
})();
