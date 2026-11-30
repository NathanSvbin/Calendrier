const DATA_FILE = 'data.csv';
const YEAR = 2026;
const MONTH = 11; // décembre, index JavaScript
const $ = (s) => document.querySelector(s);
let items = [];
const preview = location.pathname.toLowerCase().endsWith('/preview.html') || location.pathname.toLowerCase() === 'preview.html';
let currentItem = null;
const openedKey = 'alycia-calendar-opened-2026';
const opened = new Set(JSON.parse(localStorage.getItem(openedKey) || '[]').map(Number));
const icons = {music:'♫',playlist:'♡',quiz:'❔',blindtest:'🎧',barbie:'🎀',video:'▶',article:'📰',movie:'🎬',game:'🕹',robux:'💎'};

function parseCSV(text){
  const rows=[]; let row=[], cell='', quoted=false;
  for(let i=0;i<text.length;i++){
    const c=text[i], n=text[i+1];
    if(c==='"' && quoted && n==='"'){cell+='"';i++;}
    else if(c==='"') quoted=!quoted;
    else if(c===',' && !quoted){row.push(cell);cell='';}
    else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&n==='\n')i++;row.push(cell);if(row.some(v=>v!==''))rows.push(row);row=[];cell='';}
    else cell+=c;
  }
  if(cell.length||row.length){row.push(cell);rows.push(row);}
  const headers=rows.shift();
  return rows.map(r=>Object.fromEntries(headers.map((h,i)=>[h,(r[i]||'').trim()])));
}
function todayDate(){return new Date();}
function isUnlocked(day){if(preview)return true;const d=todayDate();return d.getFullYear()>YEAR || (d.getFullYear()===YEAR && (d.getMonth()>MONTH || (d.getMonth()===MONTH && d.getDate()>=day)));}
function render(){
  const grid=$('#calendar');grid.innerHTML='';
  items.forEach(item=>{
    const day=Number(item.id), unlocked=isUnlocked(day), isOpened=opened.has(day);
    const btn=document.createElement('button');btn.className='door'+(isOpened?' opened':'')+(day===todayDate().getDate()&&todayDate().getMonth()===MONTH&&todayDate().getFullYear()===YEAR?' today':'')+(!unlocked?' locked':'');
    btn.type='button';btn.disabled=!unlocked;btn.setAttribute('aria-label',`Case ${day}${unlocked?' à ouvrir':' verrouillée'}`);
    btn.innerHTML=`${!unlocked?'<span class="lock">🔒</span>':''}<span class="number">${String(day).padStart(2,'0')}</span><span class="door-label">${isOpened?'ouverte':unlocked?'ouvrir':'bientôt'}</span>`;
    btn.addEventListener('click',()=>openItem(item));grid.appendChild(btn);
  });
  const d=todayDate();
  $('#countdown').textContent=d.getFullYear()===YEAR&&d.getMonth()===MONTH?`Nous sommes le ${d.getDate()} décembre — ${Math.max(0,24-d.getDate())} surprise(s) restante(s) ♡`:d.getFullYear()>YEAR?'Le calendrier est prêt à être redécouvert ✨':'La magie commence le 1er décembre ✨';
  if(preview) $('#countdown').textContent='Mode aperçu : les 24 surprises sont accessibles.';
}
function safeLink(url,label){if(!url)return '';return `<a href="${escapeAttr(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;}
function escapeAttr(s){return String(s).replace(/[&"<>]/g,c=>({'&':'&amp;','"':'&quot;','<':'&lt;','>':'&gt;'}[c]));}
function openItem(item){currentItem=item;$('#modalDay').textContent=`${item.id} DÉCEMBRE`;
  $('#modalTitle').textContent=item.title;$('#modalArt').textContent=icons[item.type]||'♡';
  const content=$('#modalContent');content.innerHTML='';
  const p=document.createElement('p');p.textContent=item.description;content.appendChild(p);
  const links=$('#modalLinks');links.innerHTML='';
  if(item.type==='quiz') renderQuiz(item,content,links);
  else if(item.type==='blindtest') renderBlindtest(content);
  else if(item.type==='barbie') renderBarbiePoster(content);
  else if(item.type==='game') renderMonsterGame(content);
  else if(item.type==='robux'){
    const note=document.createElement('div');note.className='highlight';note.textContent='Financé par Noucham le plus beau';content.appendChild(note);
    if(item.robux_code){const code=document.createElement('code');code.className='robux-code';code.textContent=item.robux_code;content.appendChild(code);}
  }
  if(item.video_url)links.insertAdjacentHTML('beforeend',safeLink(item.video_url,item.type==='video'?'Voir la vidéo ↗':item.type==='movie'?'Voir le film ↗':'Lancer / découvrir ↗'));
  if(item.external_url)links.insertAdjacentHTML('beforeend',safeLink(item.external_url,item.type==='music'||item.type==='playlist'?'Écouter sur Spotify ↗':item.type==='movie'?'Où regarder légalement ↗':'Ouvrir le lien ↗'));
  if(item.type==='robux' && !item.robux_code){const n=document.createElement('small');n.textContent='<3';links.appendChild(n);}
  $('#modal').classList.add('visible');$('#modal').setAttribute('aria-hidden','false');
}
function renderQuiz(item,content){
  const sets={
    '5':[
      {q:'🕊️🪶',opts:['Birds of a Feather','Bad Guy','Ocean Eyes'],a:0},
      {q:'💔🌲',opts:['Evergreen','Invincible','Go Away'],a:0},
      {q:'💉❤️',opts:['Tattooed Heart','7 rings','pov'],a:0},
      {q:'☀️🌻',opts:['Happier Than Ever','Lunch','Lovely'],a:0},
      {q:'🌙🚗',opts:['Midnight Sky','The Way','Into You'],a:1}
    ],
    barbiequiz:[{q:'Ton samedi idéal ?',opts:['Une aventure imprévue','Une journée créative','Une soirée avec tes proches'],a:0},{q:'Choisis une couleur',opts:['Rose','Violet','Bleu'],a:0}],
    mhquiz:[{q:'Ton style ?',opts:['Glamour et audacieux','Mystérieux et chic','Sportif et solaire'],a:0},{q:'Ton super-pouvoir ?',opts:['Faire rire tout le monde','Lire les ambiances','Oser être différente'],a:2}],
    psgquiz:[{q:'En quelle année le PSG a-t-il remporté sa première Ligue des champions ?',opts:['2020','2023','2025'],a:2},{q:'Quel club le PSG a-t-il battu en finale 2025 ?',opts:['Inter','Bayern','Dortmund'],a:0},{q:'Quel était le score de la finale 2025 ?',opts:['2-0','5-0','3-1'],a:1},{q:'Quel stade accueille le PSG à domicile ?',opts:['Vélodrome','Parc des Princes','Stade de France'],a:1}]
  };
  const questions=sets[item.answer]||sets['5'];let index=0,score=0;
  const area=document.createElement('div');area.className='quiz-area';content.appendChild(area);
  function show(){if(index>=questions.length){area.innerHTML=`<p class="quiz-result">${score}/${questions.length} bonnes réponses ! ${score===questions.length?'Incroyable, tu es imbattable !':'Bien joué Alycia ! ♡'}</p>`;return;}
    const q=questions[index];area.innerHTML=`<p><b>${index+1}/${questions.length}</b> — ${q.q}</p><div class="quiz-options">${q.opts.map((o,i)=>`<button data-i="${i}">${o}</button>`).join('')}</div>`;
    area.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{if(Number(b.dataset.i)===q.a)score++;index++;show();}));}
  show();
}
function renderBarbiePoster(content){
  const poster=document.createElement('div');poster.className='barbie-poster';poster.innerHTML='<span>THE DREAM ISSUE</span><strong>ALYCIA</strong><em>La fille qui peut tout être.</em><small>ÉDITION LIMITÉE • DÉCEMBRE 2026</small>';content.appendChild(poster);
  const p=document.createElement('p');p.textContent='Une couverture rien que pour toi : aujourd’hui, c’est toi la star.';content.appendChild(p);
}
function renderMonsterGame(content){
  const questions=[
    {q:'La vampire élégante, fille de Dracula ?',opts:['Draculaura','Clawdeen Wolf','Frankie Stein'],a:0},
    {q:'La louve stylée et sûre d’elle ?',opts:['Lagoona Blue','Clawdeen Wolf','Cleo de Nile'],a:1},
    {q:'La fille du monstre de Frankenstein ?',opts:['Frankie Stein','Draculaura','Ghoulia Yelps'],a:0},
    {q:'La momie royale ?',opts:['Abbey Bominable','Cleo de Nile','Lagoona Blue'],a:1}
  ];let i=0,score=0;const area=document.createElement('div');area.className='quiz-area';content.appendChild(area);
  function show(){if(i===questions.length){area.innerHTML=`<p class="quiz-result">${score}/4 personnages retrouvés ! Bien joué, ghoul ! 🖤</p>`;return;}const q=questions[i];area.innerHTML=`<p><b>${i+1}/4</b> — ${q.q}</p><div class="quiz-options">${q.opts.map((o,n)=>`<button data-i="${n}">${o}</button>`).join('')}</div>`;area.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{if(+b.dataset.i===q.a)score++;i++;show();}));}show();
}
function renderBlindtest(content){
  const tracks=[['neergrevE','Evergreen — Omar Apollo'],['rehtaef a fo sdrib','BIRDS OF A FEATHER — Billie Eilish'],['traeh deootat','Tattooed Heart — Ariana Grande'],['yug dab','bad guy — Billie Eilish'],['reve naht reippaH','Happier Than Ever — Billie Eilish']];
  const box=document.createElement('div');box.className='quiz-options';
  tracks.forEach((t,i)=>{const row=document.createElement('div');row.className='highlight';row.innerHTML=`<b>Défi ${i+1} :</b> <span>${t[0]}</span><br><small>Indice : remets le titre dans le bon sens.</small><details><summary>Voir la réponse</summary><p>${t[1]}</p></details>`;box.appendChild(row);});
  content.appendChild(box);
  const disclaimer=document.createElement('p');disclaimer.innerHTML='<small>Version texte du blind test : les extraits audio inversés ne sont pas fournis. Pour un vrai blind test sonore, ajoute des extraits audio dont tu as les droits.</small>';content.appendChild(disclaimer);
}
function closeModal(){ $('#modal').classList.remove('visible');$('#modal').setAttribute('aria-hidden','true'); }
$('#closeModal').addEventListener('click',closeModal);$('#modal').addEventListener('click',e=>{if(e.target.hasAttribute('data-close'))closeModal();});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
$('#markOpened').addEventListener('click',()=>{if(currentItem){opened.add(Number(currentItem.id));localStorage.setItem(openedKey,JSON.stringify([...opened]));render();}closeModal();});
fetch(DATA_FILE).then(r=>{if(!r.ok)throw new Error('CSV introuvable');return r.text();}).then(t=>{items=parseCSV(t).sort((a,b)=>Number(a.id)-Number(b.id));render();}).catch(()=>{$('#calendar').innerHTML='<p>Impossible de charger data.csv. Ouvre le site avec un petit serveur local (voir README).</p>';});
