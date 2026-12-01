const DATA_FILE = 'data.csv';
const YEAR = 2026;
const MONTH = 11; // décembre, index JavaScript
const $ = (s) => document.querySelector(s);
let items = [];
const preview = location.pathname.toLowerCase().endsWith('/preview.html') || location.pathname.toLowerCase() === 'preview.html';
let currentItem = null;
const openedKey = 'alycia-calendar-opened-2026';
const opened = new Set(JSON.parse(localStorage.getItem(openedKey) || '[]').map(Number));
const icons = {music:'♫',playlist:'♡',quiz:'❔',blindtest:'🎧',barbie:'🎀',video:'▶',article:'📰',movie:'🎬',game:'🕹',robux:'💎',birthday:'🎂'};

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
  if(item.answer==='psgquiz') renderQuiz('psgquiz',content);
  else if(item.answer==='mhquiz') renderPersonalityQuiz('monster',content);
  else if(item.answer==='barbiequiz') renderPersonalityQuiz('barbie',content);
  else if(item.answer==='emoji') renderTrackQuiz('emoji',content);
  else if(item.type==='blindtest') renderTrackQuiz('blindtest',content);
  else if(item.type==='playlist') renderPlaylist(content);
  else if(item.type==='birthday') renderBirthday(content);
  else if(item.type==='game') renderMonsterGame(content);
  else if(item.type==='article') renderArticle(content);
  else if(item.type==='robux'){
    const note=document.createElement('div');note.className='highlight';note.textContent='Financé par Noucham le plus beau';content.appendChild(note);
    if(item.robux_code){const code=document.createElement('code');code.className='robux-code';code.textContent=item.robux_code;content.appendChild(code);}
  }
  if(item.video_url){
    const label=item.type==='video'?'Voir la vidéo ↗':item.type==='movie'?'Regarder le film ↗':item.type==='music'?'Écouter sur YouTube ↗':'Ouvrir ↗';
    links.insertAdjacentHTML('beforeend',safeLink(item.video_url,label));
  }
  if(item.external_url)links.insertAdjacentHTML('beforeend',safeLink(item.external_url,item.type==='music'||item.type==='playlist'?'Écouter sur Spotify ↗':'Ouvrir le lien ↗'));
  if(item.type==='robux' && !item.robux_code){const n=document.createElement('small');n.textContent='<3';links.appendChild(n);}
  $('#modal').classList.add('visible');$('#modal').setAttribute('aria-hidden','false');
}

const psgQuestions=[
 {q:'En quelle année le PSG a-t-il été fondé ?',opts:['1968','1970','1972','1975'],a:1},
 {q:'Quel club le PSG a-t-il battu en finale de Ligue des champions 2025 ?',opts:['Bayern Munich','Real Madrid','Inter Milan','Arsenal'],a:2},
 {q:'Quel était le score de cette finale ?',opts:['3-0','4-1','5-0','5-1'],a:2},
 {q:'Qui entraînait le PSG lors de ce sacre européen ?',opts:['Thomas Tuchel','Luis Enrique','Unai Emery','Mauricio Pochettino'],a:1},
 {q:'Quel joueur a inscrit un doublé pendant la finale 2025 ?',opts:['Ousmane Dembélé','Achraf Hakimi','Désiré Doué','Khvicha Kvaratskhelia'],a:2},
 {q:'Contre qui le PSG a-t-il perdu sa première finale de Ligue des champions, en 2020 ?',opts:['Liverpool','Bayern Munich','Manchester City','Chelsea'],a:1},
 {q:'Quel joueur a marqué l’unique but de la finale 2020 ?',opts:['Kingsley Coman','Robert Lewandowski','Thomas Müller','Serge Gnabry'],a:0},
 {q:'Quel est le stade où le PSG joue habituellement à domicile ?',opts:['Stade de France','Parc des Princes','Stade Jean-Bouin','Stade Charléty'],a:1},
 {q:'Quel joueur est le meilleur buteur de l’histoire du PSG ?',opts:['Edinson Cavani','Zlatan Ibrahimović','Kylian Mbappé','Neymar'],a:2},
 {q:'Quelle joueuse est une figure majeure de l’équipe féminine du PSG ?',opts:['Sakina Karchaoui','Amandine Henry','Ada Hegerberg','Wendie Renard'],a:0}
];
function renderQuiz(kind,content){
  const questions=psgQuestions;let index=0,score=0;
  const area=document.createElement('div');area.className='quiz-area';content.appendChild(area);
  function show(){if(index>=questions.length){area.innerHTML=`<p class="quiz-result">${score}/10 bonnes réponses ! ${score>=9?'Incroyable, vraie experte du PSG ! 🔴🔵':score>=7?'Très solide, tu connais ton club !':'Bien joué Alycia, allez Paris ! ♡'}</p>`;return;}
    const q=questions[index];area.innerHTML=`<p><b>${index+1}/10</b> — ${q.q}</p><div class="quiz-options">${q.opts.map((o,i)=>`<button data-i="${i}">${o}</button>`).join('')}</div>`;
    area.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{if(Number(b.dataset.i)===q.a)score++;index++;show();}));}
  show();
}

const monsterQuestions=[
 {q:'Quand tu arrives dans un endroit où tu ne connais personne…',a:[['Je vais vers les gens avec le sourire','draculaura'],['J’observe avant de me lancer','ghoulia'],['Je prends naturellement ma place','cleo'],['Je cherche quelqu’un avec qui rire','lagoona']]},
 {q:'Ton amie traverse une mauvaise journée. Tu…',a:[['Lui prépares une attention adorable','draculaura'],['L’aides à trouver une solution concrète','frankie'],['Lui changes les idées et la fais rire','lagoona'],['Lui rappelles sa valeur sans détour','clawdeen']]},
 {q:'Quel défaut te ressemble le plus ?',a:[['Je réfléchis beaucoup trop','ghoulia'],['Je peux être un peu têtue','abbey'],['Je veux parfois tout contrôler','cleo'],['Je prends les choses très à cœur','draculaura']]},
 {q:'Dans un groupe, tu es plutôt…',a:[['La créative qui propose des idées','frankie'],['La personne qui protège tout le monde','clawdeen'],['La discrète qui remarque tout','twyla'],['Celle qui motive les autres','cleo']]},
 {q:'Ton style idéal ?',a:[['Coloré, doux et romantique','draculaura'],['Audacieux, affirmé et sauvage','clawdeen'],['Élégant, chic et royal','cleo'],['Original, un peu décalé','frankie']]},
 {q:'Face à un problème inattendu, tu…',a:[['Improvises et t’adaptes','frankie'],['Gardes ton calme et analyses','ghoulia'],['Fonces sans avoir peur','abbey'],['Écoutes ton instinct','twyla']]},
 {q:'Ce qui compte le plus en amitié ?',a:[['La loyauté sans condition','clawdeen'],['La douceur et l’écoute','lagoona'],['Pouvoir être totalement soi-même','frankie'],['La confiance et les petits secrets','twyla']]},
 {q:'Ton week-end parfait ?',a:[['Une sortie avec toute ma bande','lagoona'],['Une activité créative ou artistique','frankie'],['Un moment tranquille dans mon univers','twyla'],['Un événement où je peux briller','cleo']]},
 {q:'Quelle phrase te correspond le mieux ?',a:[['Je veux rendre le monde plus doux','draculaura'],['Je n’ai pas besoin de rentrer dans une case','frankie'],['Je sais ce que je vaux','cleo'],['Je préfère être vraie que parfaite','clawdeen']]},
 {q:'Quand tu dois prendre une décision importante…',a:[['Je demande conseil à mes proches','lagoona'],['Je fais une liste et j’analyse','ghoulia'],['Je suis mon instinct, même si c’est risqué','abbey'],['Je prends le temps de ressentir ce qui est juste','twyla']]}
];
const monsterResults={
 draculaura:['Draculaura','Tu es solaire, affectueuse et pleine de petites attentions. Tu accordes énormément d’importance aux liens sincères et tu assumes ton côté romantique.'],
 clawdeen:['Clawdeen Wolf','Tu as du caractère, du style et une vraie force intérieure. Tu protèges les personnes que tu aimes et tu n’as pas peur d’être toi-même.'],
 frankie:['Frankie Stein','Curieuse, créative et originale, tu aimes découvrir, tester et inventer. Tu fais de tes différences une vraie force.'],
 cleo:['Cleo de Nile','Tu es ambitieuse, élégante et déterminée. Tu sais ce que tu veux, tu as de la présence et tu aimes relever les défis.'],
 lagoona:['Lagoona Blue','Tu es chaleureuse, spontanée et facile à vivre. Tu sais mettre les autres à l’aise et tu as un grand cœur.'],
 ghoulia:['Ghoulia Yelps','Tu es observatrice, réfléchie et intelligente. Tu préfères comprendre les choses à fond et tu remarques des détails qui échappent aux autres.'],
 abbey:['Abbey Bominable','Tu es indépendante, franche et solide. Tu ne te laisses pas facilement impressionner et tu sais rester fidèle à tes valeurs.'],
 twyla:['Twyla','Tu es sensible, imaginative et plutôt réservée. Tu as un univers intérieur riche et tu comprends souvent les émotions sans qu’on ait besoin de te les expliquer.']
};
const barbieQuestions=[
 {q:'Dans un nouveau groupe, tu…',a:[['Lances facilement la conversation','malibu'],['Trouves vite les personnes qui te ressemblent','brooklyn'],['Prends naturellement les choses en main','president'],['Observes avant de te dévoiler','detective']]},
 {q:'Ton dimanche idéal ?',a:[['Plage, soleil et amis','malibu'],['Musique, dessin ou création','brooklyn'],['Un projet qui me fait avancer','astronaut'],['Un moment calme dans mon monde','mermaid']]},
 {q:'On te confie un gros défi. Tu…',a:[['Y vas avec enthousiasme','malibu'],['Cherches une idée originale','brooklyn'],['Organises tout et fixes un objectif','president'],['Fais des recherches avant de commencer','astronaut']]},
 {q:'Ce que tes proches apprécient le plus chez toi ?',a:[['Ma bonne humeur','malibu'],['Mon imagination','brooklyn'],['Mon sens des responsabilités','president'],['Mon écoute','doctor']]},
 {q:'Choisis un accessoire indispensable.',a:[['Des lunettes de soleil','malibu'],['Un carnet rempli d’idées','brooklyn'],['Un agenda bien organisé','president'],['Un objet porte-bonheur','mermaid']]},
 {q:'Quand il y a un conflit, tu préfères…',a:[['Détendre l’atmosphère','malibu'],['Exprimer franchement ce que tu ressens','brooklyn'],['Trouver une solution juste pour tout le monde','president'],['Écouter chaque version avant de juger','doctor']]},
 {q:'Quel compliment te ferait le plus plaisir ?',a:[['Tu rends tout plus joyeux','malibu'],['Tu as une personnalité unique','brooklyn'],['Tu inspires confiance','president'],['Tu as une grande sensibilité','mermaid']]},
 {q:'Tu pourrais passer des heures à…',a:[['Découvrir de nouveaux endroits','astronaut'],['Créer quelque chose de tes mains','brooklyn'],['Aider les autres','doctor'],['Imaginer des histoires','mermaid']]},
 {q:'Ton plus grand moteur ?',a:[['Vivre plein d’expériences','malibu'],['M’exprimer librement','brooklyn'],['Atteindre mes objectifs','president'],['Comprendre le monde','astronaut']]},
 {q:'Quelle devise te ressemble ?',a:[['La vie est une aventure','malibu'],['Ose être différente','brooklyn'],['Rien n’est impossible avec de la volonté','president'],['La douceur est une force','mermaid']]}
];
const barbieResults={
 malibu:['Barbie Malibu','Tu es ouverte, pétillante et pleine d’énergie. Tu aimes profiter de la vie, découvrir de nouvelles choses et partager de bons moments.'],
 brooklyn:['Barbie Brooklyn','Tu es créative, expressive et indépendante. Tu as ton propre style et tu n’as pas peur de faire les choses à ta manière.'],
 president:['Barbie Présidente','Tu es déterminée, organisée et inspirante. Tu sais prendre des décisions et tu as naturellement le sens du leadership.'],
 astronaut:['Barbie Astronaute','Tu es curieuse, ambitieuse et toujours prête à apprendre. Tu regardes loin devant et tu aimes repousser tes limites.'],
 mermaid:['Barbie Sirène','Tu es rêveuse, intuitive et sensible. Tu as une imagination débordante et une façon bien à toi de voir le monde.'],
 detective:['Barbie Détective','Tu es observatrice, maligne et perspicace. Rien ne t’échappe et tu aimes comprendre ce qui se cache derrière les apparences.'],
 doctor:['Barbie Docteure','Tu es généreuse, attentive et profondément humaine. Tu sais écouter et tu veux naturellement prendre soin des autres.']
};
function renderPersonalityQuiz(kind,content){
 const questions=kind==='monster'?monsterQuestions:barbieQuestions;const results=kind==='monster'?monsterResults:barbieResults;
 const scores={};Object.keys(results).forEach(k=>scores[k]=0);let index=0;
 const area=document.createElement('div');area.className='quiz-area';content.appendChild(area);
 function show(){
  if(index>=questions.length){const winner=Object.keys(scores).sort((a,b)=>scores[b]-scores[a])[0];const [name,desc]=results[winner];area.innerHTML=`<div class="personality-result"><span class="result-kicker">TON RÉSULTAT</span><h3>${name}</h3><p>${desc}</p><small>Résultat calculé à partir de tes 10 réponses ♡</small></div>`;return;}
  const q=questions[index];area.innerHTML=`<p><b>${index+1}/10</b> — ${q.q}</p><div class="quiz-options">${q.a.map((o,i)=>`<button data-i="${i}">${o[0]}</button>`).join('')}</div>`;
  area.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{const answer=q.a[Number(b.dataset.i)][1];scores[answer]=(scores[answer]||0)+1;index++;show();}));
 }
 show();
}

const artistOpts=['Ariana Grande','Billie Eilish','Sienna Spiro','Tyler, The Creator'];
const blindtestTracks=[
 {q:'Sept bagues au doigt, et une envie qui ne se refuse rien : quand on veut quelque chose, on se l’offre.',opts:artistOpts,a:0},
 {q:'Un battement d’ailes minuscule qui finit par tout bouleverser à l’autre bout du monde.',opts:artistOpts,a:2},
 {q:'Elle sourit en coin et avoue que, dans cette histoire, le méchant, c’est elle.',opts:artistOpts,a:1},
 {q:'Un « à bientôt » murmuré à quelqu’un qu’on ne retrouve que dans ses rêves.',opts:artistOpts,a:3},
 {q:'Une liste d’ex remerciés un par un, avant de passer tranquillement au suivant.',opts:artistOpts,a:0},
 {q:'Après une grosse envie de changement, retour à la couleur de départ.',opts:artistOpts,a:2},
 {q:'Des yeux sans fond, aussi profonds que la mer, dans lesquels on se perd.',opts:artistOpts,a:1},
 {q:'Un tremblement de terre qui commence par les oreilles… et finit dans le cœur.',opts:artistOpts,a:3},
 {q:'À toutes les critiques, la réponse tient en deux mots, suivis d’un point d’interrogation : « oui, et ? »',opts:artistOpts,a:0},
 {q:'Les lumières s’éteignent, la musique s’arrête et il ne reste que le silence de la fin de soirée.',opts:artistOpts,a:1}
];
const emojiTracks=[
 {q:'🚫😢➡️😊',opts:artistOpts,a:0},
 {q:'🚕🧑',opts:artistOpts,a:2},
 {q:'🍽️😋',opts:artistOpts,a:1},
 {q:'🍬👅',opts:artistOpts,a:3},
 {q:'🙏👩✨',opts:artistOpts,a:0},
 {q:'📄🦢',opts:artistOpts,a:2},
 {q:'⚰️🫂',opts:artistOpts,a:1},
 {q:'🪴🏚️',opts:artistOpts,a:3},
 {q:'3️⃣4️⃣➕3️⃣5️⃣',opts:artistOpts,a:0},
 {q:'🎀❓🛠️',opts:artistOpts,a:1}
];
function renderTrackQuiz(kind,content){
 const questions=kind==='blindtest'?blindtestTracks:emojiTracks;let index=0,score=0;
 const intro=kind==='blindtest'?'Quel artiste se cache derrière cette phrase ?':'Quel artiste se cache derrière ces emojis ?';
 const area=document.createElement('div');area.className='quiz-area';content.appendChild(area);
 function show(){if(index>=questions.length){area.innerHTML=`<p class="quiz-result">${score}/10 ! ${score>=9?'Un sans-faute, tu connais tes sons ! 🎧':score>=7?'Très bon score, bien joué ! ♡':'Pas mal du tout, Alycia !'}</p>`;return;}
  const q=questions[index];area.innerHTML=`<p><b>${index+1}/10</b> — ${intro}</p><p class="riddle ${kind}">${q.q}</p><div class="quiz-options">${q.opts.map((o,i)=>`<button data-i="${i}">${o}</button>`).join('')}</div>`;
  area.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{if(Number(b.dataset.i)===q.a)score++;index++;show();}));}
 show();
}

const playlistLinks=[
 'https://youtu.be/Km__cJEJ3JI?si=IWFTbJHoZJxNtKTW',
 'https://youtu.be/l08Zw-RY__Q?si=ObI4M_GwfuqYUSGA',
 'https://youtu.be/H6DeIBK0yuc?si=_7PrD70fjFwJZwJn',
 'https://youtu.be/ixTkLjTBQyk?si=UU6rtYgtcq-K-EZB',
 'https://youtu.be/k3TU98P7xBY?si=_wmN6a74KjGEyMGS',
 'https://youtu.be/9St354vShQs?si=r4FF5aW2roD1nWlA',
 'https://youtu.be/3lDqMx4rmFU?si=ns4TfEQLUj3n1bXA',
 'https://youtu.be/lY5V4hSLWY8?si=nsH0SECNDYt8bzH0',
 'https://youtu.be/CZBaZoALkhU?si=owumyB6hFwzCgcnG',
 'https://youtu.be/Z0CQf3JDKAY?si=GlNsySuN63FGth39',
 'https://youtu.be/oP4sBeV7llE?si=AjqXJYSQQNY1Ne1G',
 'https://youtu.be/ynqHvt9PCmo?si=q45u-KPNVxIGacrm',
 'https://youtu.be/Z1pmpDRrQhU?si=rLghodjAFfsLR7Ry',
 'https://youtu.be/EV_eMMhS0Iw?si=YwWxiCFS3aKhLNlr',
 'https://youtu.be/eQL-E_TtB0o?si=xw0YlQMTRG56boL-',
 'https://youtu.be/5GJWxDKyk3A?si=ksW-jXaa3gAoP3En',
 'https://youtu.be/xXFdnHiGwos?si=Ehet2UwvovkXcWo5',
 'https://youtu.be/rScwLoES2bM?si=TMCcuypotRvr4sQS',
 'https://youtu.be/otzXtiodkEE?si=uRafiTIHjVNY9yke',
 'https://youtu.be/afSgBNwmZrQ?si=yK5iI1SH_5ndbeb7'
];
function renderPlaylist(content){
 const grid=document.createElement('div');grid.className='playlist-grid';
 playlistLinks.forEach((url,i)=>{const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=`♫ Music ${i+1}`;grid.appendChild(a);});
 content.appendChild(grid);
}
function renderBirthday(content){
 const box=document.createElement('div');box.className='highlight birthday';
 box.innerHTML='🎂🎉🎁<br><b>Joyeux anniversaire Alycia !</b><br>🎁 Cadeau du jour : <b>150 Robux</b> 💎';
 content.appendChild(box);
}

function renderBarbiePoster(content){
 const poster=document.createElement('div');poster.className='barbie-cover';
 poster.innerHTML='<div class="cover-top"><span>THE DREAM ISSUE</span><span>NO. 01 • 2026</span></div><div class="cover-star star-one">✦</div><div class="cover-star star-two">✧</div><div class="cover-orbit"></div><div class="cover-name">ALYCIA</div><div class="cover-subtitle">THE GIRL WHO CAN BE EVERYTHING</div><div class="cover-tag tag-left">ICONIC<br>ENERGY</div><div class="cover-tag tag-right">100%<br>UNIQUE</div><div class="cover-bottom"><span>CONFIDENT • BOLD • UNSTOPPABLE</span><strong>BARBIE</strong></div>';
 content.appendChild(poster);
 const p=document.createElement('p');p.textContent='Une édition collector rien que pour toi. La couverture est à ton nom : le personnage principal, c’est toi.';content.appendChild(p);
}
const alyciaStory=[
 {
  "t": "Chapitre 1 — Derrière l’objectif",
  "p": [
   "Le réveil sonna à 5 h 45, et Alycia ouvrit les yeux avant même la première note. Dehors, Paris dormait encore sous une pluie fine de novembre. À côté d’elle, Nathan, son mari depuis deux ans, avait glissé un bras sur son oreiller à elle, comme s’il refusait de la laisser partir sans lutter.",
   "— Tu n’es même pas obligée d’être là si tôt, marmonna-t-il, le visage enfoui dans les draps.",
   "— Les meilleures photos, ce sont celles du matin, répondit-elle en l’embrassant sur le front. La lumière, les respirations qui fument, les crampons qui claquent dans le froid. Personne ne voit ça.",
   "Il sourit sans ouvrir les yeux. Il savait. Il savait toujours.",
   "Alycia était photographe officielle du Paris Saint-Germain. Mi-norvégienne, mi-allemande, elle avait grandi entre les fjords de son père et les rues de Hambourg de sa mère, avec une seule certitude : le monde se comprenait mieux à travers un viseur. Depuis trois ans, elle vivait dans l’ombre du club, au bord des terrains, à immortaliser des exploits qui n’étaient pas les siens. Elle aimait ça. Vraiment. Mais parfois, quand un ballon filait à travers un angle parfait et qu’elle sentait ses propres jambes se tendre, quelque chose en elle protestait doucement.",
   "Ce matin-là, au centre d’entraînement, il y avait dans l’air une nervosité inhabituelle. Les joueuses s’échauffaient en cercle, les entraîneurs chuchotaient près de la ligne de touche. Alycia installa son trépied, régla son objectif et crut que ce serait une journée comme les autres.",
   "Elle ne savait pas encore que c’était le dernier matin de sa vie d’avant."
  ]
 },
 {
  "t": "Chapitre 2 — Le match du jeudi",
  "p": [
   "Chaque jeudi, après l’entraînement principal, le staff du club organisait un petit match : kinés, analystes vidéo, préparateurs, quelques membres de la com’. Une tradition bon enfant, avec des chasubles orange et beaucoup de mauvaise foi. Alycia y jouait toujours en cachette, tout au fond du terrain, en prétendant que « ce n’était que pour faire nombre ».",
   "Ce jeudi-là, il manquait une joueuse.",
   "— Alycia ! cria l’un des kinés. Pose ton appareil, on est dix contre onze !",
   "Elle hésita. Puis elle posa l’appareil sur son sac, noua ses cheveux et entra sur la pelouse en baskets de ville.",
   "Les dix premières minutes furent banales. Puis le ballon lui arriva, un peu trop fort, sur le côté. Sans réfléchir, elle le contrôla du plat du pied, feinta d’une épaule, laissa deux adversaires filer dans le vide et, depuis presque le milieu du terrain, déclencha une frappe qui alla mourir dans la lucarne.",
   "Un silence. Pas un cri, pas un rire. Juste le bruit lointain d’un ballon qui rebondit.",
   "— C’était quoi, ça ? souffla quelqu’un.",
   "Sur le bord du terrain, une femme aux cheveux grisonnants et au survêtement impeccable avait cessé de parler au téléphone. Marianne Roussel, entraîneure principale de l’équipe féminine, regardait Alycia comme on regarde un tableau qu’on aurait cru connaître par cœur.",
   "— Encore, dit-elle simplement.",
   "Alycia marqua deux fois de plus avant la fin de la partie, sans vraiment comprendre ce qui lui arrivait. Quand elle ressortit du terrain, essoufflée, le cœur battant à toute allure, Marianne l’attendait près de son sac.",
   "— Viens me voir lundi à 9 heures, dit-elle. Et prends des vraies chaussures."
  ]
 },
 {
  "t": "Chapitre 3 — La nuit des doutes",
  "p": [
   "Ce soir-là, Alycia ne dit rien à table. Elle repoussa ses pâtes dans son assiette, fixa la fenêtre, puis la pluie, puis encore la fenêtre.",
   "— D’accord, dit Nathan en posant sa fourchette. Soit tu as vu un fantôme, soit tu as marqué trois buts devant l’entraîneure du PSG.",
   "Elle le regarda, stupéfaite.",
   "— Comment tu…",
   "— Une collègue de la com’ m’a envoyé la vidéo il y a une heure. Tu es devenue virale chez les gens du club, ma chérie.",
   "Elle éclata d’un rire nerveux, presque en larmes.",
   "— Ce n’est pas sérieux, Nathan. J’ai un métier. Une vie. Et puis je n’ai jamais joué dans un vrai club. À mon âge, on ne commence pas une carrière de footballeuse.",
   "Nathan se leva, ouvrit un tiroir du buffet et en sortit une petite boîte en bois. À l’intérieur, un vieux lacet de cuir, usé, presque fendu.",
   "— Ta grand-mère Ingrid me l’a donné le jour de notre mariage, tu te souviens ? Elle m’a dit : « Garde-le pour le jour où elle aura peur. »",
   "Alycia sentit sa gorge se serrer. Ingrid, sa grand-mère de Hambourg, avait joué au football dans les années soixante, en secret, quand les femmes n’en avaient pas le droit. Elle racontait toujours l’histoire en riant : les matchs clandestins derrière un entrepôt, les crampons cachés dans un sac à provisions, la fois où la police avait failli les arrêter.",
   "— Elle croyait en toi avant même que tu y croies, murmura Nathan. Va lundi. Si ça ne marche pas, on aura juste une belle histoire de plus à raconter.",
   "Alycia serra le lacet contre sa poitrine. Cette nuit-là, elle ne dormit pas. Mais pour la première fois depuis longtemps, ce n’était pas de l’angoisse qui la tenait éveillée."
  ]
 },
 {
  "t": "Chapitre 4 — La signature",
  "p": [
   "Il lui fallut trois mois de tests, de séances de nuit, de courbatures et de doutes. Trois mois à courir sous le regard de joueuses qui l’observaient avec méfiance : qui était cette photographe qui débarquait de nulle part ? Certaines souriaient. D’autres, non.",
   "Le jour de la signature, le soleil traversait les baies vitrées du siège du club. Alycia, les mains moites, fixait le stylo posé devant elle.",
   "— Tu n’es pas obligée de signer, dit Marianne avec un demi-sourire. Mais je te promets que tu le regretteras toute ta vie si tu ne le fais pas.",
   "Alycia signa. Le bruit du stylo sur le papier lui parut aussi fort qu’un coup de tonnerre.",
   "Dehors, sur le parking, Nathan l’attendait avec un bouquet de tulipes jaunes et un thermos de chocolat chaud, comme tous les soirs après ses reportages. Elle se jeta dans ses bras.",
   "— Je l’ai fait, dit-elle, riant et pleurant à la fois. Je suis une joueuse du Paris Saint-Germain.",
   "— Madame la footballeuse, murmura-t-il, ému. Je suis tellement fier de toi que je pourrais exploser.",
   "Ce soir-là, ils dînèrent dans leur petit restaurant italien préféré, celui où le patron les connaissait par leur prénom. Elle leva son verre.",
   "— À Ingrid.",
   "— À Ingrid, répondit Nathan.",
   "Elle ne savait pas encore que les mois à venir seraient les plus durs de sa vie."
  ]
 },
 {
  "t": "Chapitre 5 — La saison de tous les dangers",
  "p": [
   "Être professionnelle, ce n’était pas seulement courir après un ballon. C’était des levers à l’aube, des séances de musculation à en pleurer, des analyses vidéo où chaque erreur était disséquée à l’image près. Alycia découvrit qu’un corps pouvait être épuisé et un esprit pourtant encore plus.",
   "Les premières semaines, elle resta sur le banc. Les titulaires du milieu de terrain, des joueuses formées depuis l’enfance, la regardaient à peine. Surtout une : Camille Vasseur, capitaine, brillante, impitoyable, qui voyait en Alycia une anomalie médiatique plus qu’une coéquipière.",
   "— Les photographes, ça reste derrière la ligne, lui lança-t-elle un jour dans le vestiaire, assez fort pour que tout le monde entende.",
   "Alycia ne répondit pas. Elle serra les dents, enfila ses protège-tibias, et le lendemain, elle courut plus vite que n’importe qui.",
   "Elle rentrait le soir épuisée, et Nathan la trouvait souvent endormie sur le canapé, encore en tenue d’entraînement, les cheveux collés de sueur. Il la portait jusqu’à la chambre, lui retirait ses chaussettes, éteignait la lumière.",
   "Un soir, elle craqua.",
   "— Je ne suis pas à ma place, Nathan. Elles ont toutes quinze ans de football dans les jambes et moi, j’ai trois mois de rattrapage. J’ai l’impression d’usurper quelque chose.",
   "Il s’assit près d’elle, silencieux, longtemps.",
   "— Tu sais ce que Marianne m’a dit à la soirée du club ? « Elle joue comme quelqu’un qui a regardé le football derrière un objectif pendant des années. Elle voit les espaces avant tout le monde. »",
   "— Elle t’a dit ça ?",
   "— Mot pour mot. Tu vois le jeu autrement, Alycia. Ce n’est pas un défaut. C’est ton arme secrète.",
   "Le week-end suivant, elle entra à la mi-temps contre Lyon, dans un match tendu, bloqué à 0-0. Elle ne marqua pas. Mais elle fit trois passes décisives que personne d’autre n’avait vues venir. À la fin du match, Camille Vasseur ne dit rien. Elle lui tendit simplement la main, avec un hochement de tête presque imperceptible.",
   "C’était un début."
  ]
 },
 {
  "t": "Chapitre 6 — La mauvaise nouvelle",
  "p": [
   "Elle avait eu l’impression que tout allait enfin bien. Cela aurait dû lui mettre la puce à l’oreille.",
   "C’était un mardi de février. Alycia sortait d’un entraînement épuisant quand son téléphone vibra : sa mère, appelant de Hambourg, d’une voix qu’elle ne lui connaissait pas.",
   "— Ma chérie, il faut que tu viennes. C’est Oma. Elle est à l’hôpital.",
   "Elle prit le premier avion avec Nathan, sans prévenir personne d’autre que Marianne, qui lui répondit simplement : « Va. Le reste peut attendre. »",
   "Ingrid était alitée dans une petite chambre aux murs jaunes, plus fragile que dans ses souvenirs, mais ses yeux brillaient encore de leur éclat taquin.",
   "— Alors, c’est vrai, dit-elle d’une voix rauque. Ma petite-fille joue pour de vrai.",
   "— C’est vrai, Oma.",
   "— Et tu gagnes ?",
   "Alycia rit à travers ses larmes.",
   "— Pas encore.",
   "— Alors tu vas gagner. Promets-le-moi.",
   "Alycia serra sa main fine, marquée par les années.",
   "— Je te le promets.",
   "Ingrid s’éteignit trois jours plus tard, un matin pâle de printemps naissant, la main dans celle de sa petite-fille. Alycia ne pleura pas tout de suite. Elle ne parla pas pendant l’enterrement. Elle ne parla presque plus pendant la semaine qui suivit. Elle rentra à Paris vidée, comme si quelqu’un avait éteint la lumière derrière ses yeux.",
   "Au centre d’entraînement, elle courait sans sentir le sol. Aux matchs, elle ne voyait plus les espaces. Les passes ne passaient plus. Un soir, après une défaite humiliante en Coupe, elle s’enferma dans les vestiaires et ne répondit pas aux coups à la porte.",
   "C’est Camille Vasseur qui finit par entrer, s’asseoir par terre à côté d’elle, et dire sans la regarder :",
   "— J’ai perdu mon père l’an dernier. Personne ne le sait. Je ne te dirai pas que ça passe. Mais je te dirai qu’on ne joue pas seule.",
   "Alycia leva vers elle des yeux rougis. Elle avait cru avoir une rivale. Elle venait de trouver une sœur."
  ]
 },
 {
  "t": "Chapitre 7 — Le secret de Nathan",
  "p": [
   "La remontée fut lente, puis fulgurante. Portée par le soutien de ses coéquipières, par la tendresse silencieuse de Nathan et par un deuil enfin apprivoisé, Alycia retrouva son jeu. Mieux : elle le transforma. Elle ne jouait plus pour prouver sa légitimité. Elle jouait pour Ingrid.",
   "Au printemps, le PSG enchaîna les victoires en Ligue des champions. Quart de finale : gagné, après une prolongation haletante. Demi-finale : gagnée aussi, grâce à un but d’Alycia dans les dernières minutes, un enchaînement si limpide que les commentateurs parlèrent d’« un geste de photographe, un cadrage parfait ».",
   "Un soir, après la demi-finale, elle ouvrit un tiroir de son bureau pour chercher un chargeur et tomba sur un dossier qu’elle n’avait jamais vu. À l’intérieur : une clé USB, une lettre de recommandation à l’en-tête du club et un petit mot manuscrit, de la main de Nathan.",
   "« Marianne, voici quelques vidéos de ma femme à l’entraînement du jeudi. Elle ne vous dira jamais qu’elle mérite sa chance. Alors c’est moi qui le dis. »",
   "Elle resta immobile, le papier tremblant entre ses doigts. Quand Nathan rentra, il la trouva debout dans le salon, la lettre à la main.",
   "— C’était toi, souffla-t-elle. Tout ça. Ce n’était pas un hasard.",
   "Il baissa les yeux, soudain très jeune.",
   "— Je savais que tu avais ça en toi. Et que tu ne te le permettrais jamais. Je t’ai juste ouvert la porte, Alycia. C’est toi qui as traversé.",
   "Elle éclata en sanglots et se jeta dans ses bras. Il la tint serrée longtemps, contre lui, dans le salon éclairé d’une seule lampe, tandis que la ville bourdonnait doucement derrière la fenêtre.",
   "— Tu aurais pu me le dire, murmura-t-elle.",
   "— Si je te l’avais dit, tu aurais cru que je t’avais offert ta place. Et tu l’as gagnée toute seule."
  ]
 },
 {
  "t": "Chapitre 8 — La veille du grand soir",
  "p": [
   "La finale se jouait à Oslo. La ville de son enfance, celle où son père lui avait appris à tenir un ballon sur la neige gelée. Le destin, parfois, a un sens de l’humour presque cruel.",
   "La veille du match, dans l’hôtel de l’équipe, Alycia ne dormait pas. À 2 heures du matin, elle descendit au hall pour marcher un peu. Nathan, arrivé le matin même, l’y attendait, assis dans un fauteuil, une enveloppe sur les genoux.",
   "— Je ne voulais pas te la donner avant, dit-il doucement. Ta mère me l’a confiée à Hambourg, après l’enterrement. Ingrid l’avait écrite à l’hôpital. Elle voulait que tu la lises la veille de ton plus grand match.",
   "Alycia prit l’enveloppe d’une main tremblante. L’écriture d’Ingrid, ample et penchée, couvrait une seule page.",
   "Elle y parlait des matchs clandestins, de la peur, de la joie, des chaussures cachées dans un sac. Elle y disait que le football lui avait appris une chose : on ne joue jamais pour la victoire. On joue pour les gens qui nous regardent et qui n’ont pas eu le droit de jouer.",
   "« Demain, ma Lycia, tu ne joueras pas seule. Tu joueras pour toutes celles qu’on a empêchées. Pour moi. Et pour la petite fille qui regardait les autres derrière un objectif. Ne regarde plus de l’autre côté. C’est ton tour. »",
   "Elle replia la lettre, longtemps, très lentement. Nathan lui prit la main. Ils restèrent là jusqu’à l’aube, sans un mot, dans le hall silencieux d’un hôtel d’Oslo.",
   "Avant de monter se préparer, elle prit dans son sac le vieux lacet de cuir, et le noua autour de sa cheville gauche, sous la chaussette."
  ]
 },
 {
  "t": "Chapitre 9 — La finale",
  "p": [
   "Quand Alycia entra sur la pelouse du stade d’Oslo, le bruit lui parut venir d’un autre monde. Quarante mille voix, des drapeaux rouges et bleus, des drapeaux norvégiens, et quelque part dans les tribunes, son père, les yeux déjà mouillés.",
   "Les adversaires étaient les tenantes du titre, imbattables depuis trois ans. À la 12e minute, elles ouvrirent le score sur une action fulgurante. Un silence de plomb tomba sur les supporters parisiens. À la mi-temps, 0-1, Marianne tourna autour du vestiaire sans trouver ses mots.",
   "— Alycia, dit-elle enfin. Tu entres à l’heure de jeu.",
   "Elle resta quarante-cinq minutes sur le banc, les mains crispées sur ses genoux, à regarder les jambes de ses coéquipières s’alourdir. Puis, à la 63e minute, on l’appela.",
   "Dès qu’elle posa le pied sur le terrain, quelque chose changea. Elle ne courait plus, elle lisait. Les espaces s’ouvraient devant elle comme des fenêtres, des angles de caméra imaginaires. À la 71e minute, elle récupéra un ballon dans son camp, élimina deux joueuses d’un dribble sec et servit Camille Vasseur dans la profondeur. Le ballon alla au fond des filets. 1-1.",
   "Le stade explosa.",
   "Les minutes suivantes furent un tourbillon : des duels, des cris, une barre transversale qui trembla, une parade miraculeuse de la gardienne parisienne dans les dernières secondes. 1-1 à la fin du temps réglementaire. Prolongation. Puis toujours rien. Épuisement, crampes, regards qui se cherchent.",
   "Tirs au but.",
   "Les deux équipes tirèrent, tour à tour, dans un silence si dense qu’on aurait entendu un battement de cœur. Quatre tirs chacune : tout était égal. Le cinquième tir parisien revenait à Alycia.",
   "Elle posa le ballon sur le point de penalty. Sentit le lacet d’Ingrid contre sa cheville. Ferma les yeux une demi-seconde.",
   "« Ne regarde plus de l’autre côté. »",
   "Elle prit son élan. Frappa.",
   "Le ballon traversa la ligne sous la barre, côté gauche, avant même que la gardienne ne décolle. Une seconde de silence absolu. Puis un rugissement qui fit trembler le stade jusque dans ses fondations.",
   "Le PSG était champion d’Europe.",
   "Alycia tomba à genoux, les mains sur le visage. Autour d’elle, ses coéquipières se ruaient dans ses bras, un amas de bras, de cris, de larmes. Camille Vasseur la souleva littéralement du sol. Marianne pleurait ouvertement, sans honte.",
   "Et quelque part dans cette marée, Alycia chercha un visage. Elle le trouva dans les tribunes, debout sur son siège, les bras tendus vers le ciel, hurlant son prénom sans qu’aucun son ne lui parvienne.",
   "Nathan."
  ]
 },
 {
  "t": "Épilogue — Ce que l’on garde",
  "p": [
   "La nuit de la victoire, il y eut des chants, du champagne, des selfies, des larmes de joie, des messages par milliers. Mais l’un des plus beaux moments vint bien plus tard, à 4 heures du matin, sur le balcon de leur chambre d’hôtel, enveloppés dans une couverture, face à la ville endormie.",
   "— Tu as tenu ta promesse, dit Nathan.",
   "— Je l’ai tenue pour deux, répondit Alycia.",
   "Elle sortit de sa poche le vieux lacet de cuir, usé, un peu plus abîmé qu’avant. Elle le fit courir entre ses doigts.",
   "— Tu sais ce qu’elle écrivait dans sa lettre ? « Ne regarde plus de l’autre côté. » Mais je crois que j’ai encore besoin de ce côté-là. Il m’a appris à voir.",
   "Nathan sourit.",
   "— Alors garde les deux. L’objectif et le terrain.",
   "Quelques jours plus tard, au Parc des Princes, des dizaines de milliers de supporters scandèrent son nom pendant la parade. Une immense banderole se déploya dans le virage : « DE L’OBJECTIF AU SACRE ». Alycia, la coupe dans les mains, regarda la foule et comprit qu’un jour, des petites filles dans les tribunes regarderaient le football autrement parce qu’elle avait osé traverser la ligne.",
   "Elle ne l’avait pas fait pour la gloire. Elle l’avait fait parce que quelqu’un avait cru en elle, avant elle, et ne l’avait jamais lâché.",
   "Et quelque part, dans un ciel de printemps, une vieille dame de Hambourg devait bien rire.",
   "*Fin… ou plutôt, début d’une grande histoire.*"
  ]
 }
];
function renderArticle(content){
 const article=document.createElement('article');article.className='press-article story';
 const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\*(.+?)\*/g,'<em>$1</em>');
 let html='<div class="press-kicker">LE PARISIEN • ÉDITION SPÉCIALE</div><h3>De l’objectif au sacre : l’incroyable histoire d’Alycia</h3><p class="press-deck">Photographe du PSG devenue joueuse, elle va vivre la plus belle — et la plus bouleversante — saison de sa vie.</p><p class="press-note">⏱ Environ 12 minutes de lecture • installe-toi bien ♡</p><div class="press-rule"></div>';
 alyciaStory.forEach(ch=>{html+=`<h4 class="chapter">${esc(ch.t)}</h4>`+ch.p.map(p=>`<p>${esc(p)}</p>`).join('');});
 html+='<div class="press-stamp">CHAMPIONNE<br>D’EUROPE</div><small class="press-note">Histoire fictive imaginée pour le calendrier d’Alycia ❤️💙</small>';
 article.innerHTML=html;content.appendChild(article);
}

function renderMonsterGame(content){
 const questions=[
  {q:'Quel personnage est la fille du Fantôme de l’Opéra et adore la musique ?',opts:['Spectra Vondergeist','Operetta','Twyla','Rochelle Goyle'],a:1},
  {q:'Quelle goule est connue pour son lien avec les plantes et la défense de l’environnement ?',opts:['Venus McFlytrap','Jinafire Long','Lagoona Blue','Casta Fierce'],a:0},
  {q:'Qui est la fille du monstre du Loch Ness ?',opts:['Abbey Bominable','Lagoona Blue','Skelita Calaveras','Gigi Grant'],a:1},
  {q:'Quel personnage est une gargouille venue de Scaris ?',opts:['Rochelle Goyle','Cleo de Nile','Toralei Stripe','Catty Noir'],a:0},
  {q:'Qui est la fille du Boogey Man et aime les coins sombres ?',opts:['Howleen Wolf','Twyla','Ghoulia Yelps','Purrsephone'],a:1},
  {q:'Quel personnage est un robot à vapeur, construit par son père ?',opts:['Frankie Stein','Robecca Steam','Nefera de Nile','Elissabat'],a:1},
  {q:'Qui est la fille d’un dragon chinois ?',opts:['Jinafire Long','Skelita Calaveras','Vandala Doubloons','Cleo de Nile'],a:0},
  {q:'Quel personnage est une momie et la sœur de Cleo ?',opts:['Luna Mothews','Nefera de Nile','Amanita Nightshade','Gigi Grant'],a:1},
  {q:'Qui est la fille du Minotaure ?',opts:['Mouscedes King','Catrine DeMew','Toralei Stripe','Clawdia Wolf'],a:0},
  {q:'Quel personnage est une fantôme et tient un blog de rumeurs ?',opts:['Spectra Vondergeist','Draculaura','River Styxx','Vandala Doubloons'],a:0},
  {q:'Qui est la fille du Kraken ?',opts:['Kala Mer’ri','Lorna McNessie','Lagoona Blue','Peri and Pearl'],a:0},
  {q:'Quel personnage est une werecat rousse, connue pour son tempérament piquant ?',opts:['Catrine DeMew','Toralei Stripe','Catty Noir','Purrsephone'],a:1}
 ];
 let i=0,score=0;const area=document.createElement('div');area.className='quiz-area';content.appendChild(area);
 function show(){if(i===questions.length){area.innerHTML=`<p class="quiz-result">${score}/12 personnages retrouvés ! ${score>=10?'Tu es une vraie experte Monster High, ghoul ! 🖤':score>=7?'Pas mal, tu connais bien les monstres !':'Il est temps de refaire un tour à Monster High !'}</p>`;return;}const q=questions[i];area.innerHTML=`<p><b>${i+1}/12</b> — ${q.q}</p><div class="quiz-options">${q.opts.map((o,n)=>`<button data-i="${n}">${o}</button>`).join('')}</div>`;area.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{if(+b.dataset.i===q.a)score++;i++;show();}));}show();
}
function closeModal(){ $('#modal').classList.remove('visible');$('#modal').setAttribute('aria-hidden','true'); }
$('#closeModal').addEventListener('click',closeModal);$('#modal').addEventListener('click',e=>{if(e.target.hasAttribute('data-close'))closeModal();});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
$('#markOpened').addEventListener('click',()=>{if(currentItem){opened.add(Number(currentItem.id));localStorage.setItem(openedKey,JSON.stringify([...opened]));render();}closeModal();});
fetch(DATA_FILE).then(r=>{if(!r.ok)throw new Error('CSV introuvable');return r.text();}).then(t=>{items=parseCSV(t).sort((a,b)=>Number(a.id)-Number(b.id));render();}).catch(()=>{$('#calendar').innerHTML='<p>Impossible de charger data.csv. Ouvre le site avec un petit serveur local (voir README).</p>';});
