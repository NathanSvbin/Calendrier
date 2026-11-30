const DATA_FILE = 'data3.csv';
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
  if(item.answer==='psgquiz') renderQuiz('psgquiz',content);
  else if(item.answer==='mhquiz') renderPersonalityQuiz('monster',content);
  else if(item.answer==='barbiequiz') renderPersonalityQuiz('barbie',content);
  else if(item.answer==='emoji') renderTrackQuiz('emoji',content);
  else if(item.type==='blindtest') renderTrackQuiz('blindtest',content);
  else if(item.type==='barbie') renderBarbiePoster(content);
  else if(item.type==='game') renderMonsterGame(content);
  else if(item.type==='article') renderArticle(content);
  else if(item.type==='robux'){
    const note=document.createElement('div');note.className='highlight';note.textContent='Robux financé par Noucham le plus beau';content.appendChild(note);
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

const blindtestTracks=[
 {q:'Une chanson où l’on avoue avoir besoin d’attention, de réassurance et d’affection.',opts:['Needy — Ariana Grande','Petal — Ariana Grande','Ghostin — Ariana Grande'],a:0},
 {q:'Une fleur sauvage se retrouve au cœur d’une histoire sentimentale compliquée.',opts:['Wildflower — Billie Eilish','Evergreen — Omar Apollo','Like a Tattoo — Sade'],a:0},
 {q:'Un cœur que l’on voudrait voir marqué par un amour qui dure.',opts:['Amour toxic — Dadju','Tattooed Heart — Ariana Grande','Living Legend — Lana Del Rey'],a:1},
 {q:'Un sentiment comparé à quelque chose qui reste vert et ne fane pas.',opts:['Petal — Ariana Grande','Evergreen — Omar Apollo','Come Out and Play — Billie Eilish'],a:1},
 {q:'Un titre qui encourage à garder son originalité et à ne pas copier les autres.',opts:['Be Original — Tyler Lewis','IFHY — Tyler, The Creator','Less — Olivia Rodrigo'],a:0},
 {q:'Quand une personne reste dans tes pensées et que tu voudrais réussir à l’en faire sortir.',opts:['Like Him — Tyler, The Creator','Sors de ma tête — Niro','Needy — Ariana Grande'],a:1},
 {q:'Quatre lettres qui résument un sentiment contradictoire : je te déteste, mais…',opts:['IFHY — Tyler, The Creator','Less — Olivia Rodrigo','De Bâtard — Laylow'],a:0},
 {q:'Une déclaration où l’on serait prêt à tout risquer pour quelqu’un.',opts:['Risk It All — Bruno Mars','Superpowers — Daniel Caesar','Happier Than Ever — Billie Eilish'],a:0},
 {q:'Une personne tellement marquante qu’elle devient presque une légende vivante.',opts:['Living Legend — Lana Del Rey','Like a Tattoo — Sade','Wildflower — Billie Eilish'],a:0},
 {q:'Une chanson qui pose une question sur la ressemblance avec son père.',opts:['Like Him — Tyler, The Creator','Be Original — Tyler Lewis','Sors de ma tête — Niro'],a:0}
];
const emojiTracks=[
 {q:'🖋️🩹❤️',opts:['Like a Tattoo — Sade','Tattooed Heart — Ariana Grande','Petal — Ariana Grande'],a:0},
 {q:'❤️☠️⛓️',opts:['Ghostin — Ariana Grande','Amour Toxic — Dadju','Needy — Ariana Grande'],a:1},
 {q:'👻💭🌫️',opts:['Ghostin — Ariana Grande','Wildflower — Billie Eilish','Less — Olivia Rodrigo'],a:0},
 {q:'➖📉',opts:['Less — Olivia Rodrigo','De Bâtard — Laylow','Be Original — Tyler Lewis'],a:0},
 {q:'😤🗯️🖤',opts:['De Bâtard — Laylow','IFHY — Tyler, The Creator','Risk It All — Bruno Mars'],a:0},
 {q:'😊⬆️✨',opts:['Happier Than Ever — Billie Eilish','Come Out and Play — Billie Eilish','Living Legend — Lana Del Rey'],a:0},
 {q:'🚪🌳🎮',opts:['Come Out and Play — Billie Eilish','Superpowers — Daniel Caesar','Evergreen — Omar Apollo'],a:0},
 {q:'🦸‍♀️⚡✨',opts:['Risk It All — Bruno Mars','Superpowers — Daniel Caesar','Like Him — Tyler, The Creator'],a:1},
 {q:'⚰️⛰️🔥',opts:['Die on This Hill — Sienna Spiro','Living Legend — Lana Del Rey','Sors de ma tête — Niro'],a:0},
 {q:'🌸🌷💗',opts:['Wildflower — Billie Eilish','Petal — Ariana Grande','Evergreen — Omar Apollo'],a:1}
];
function renderTrackQuiz(kind,content){
 const questions=kind==='blindtest'?blindtestTracks:emojiTracks;let index=0,score=0;
 const area=document.createElement('div');area.className='quiz-area';content.appendChild(area);
 function show(){if(index>=questions.length){area.innerHTML=`<p class="quiz-result">${score}/10 ! ${score>=9?'Un sans-faute, tu connais tes sons ! 🎧':score>=7?'Très bon score, bien joué ! ♡':'Pas mal du tout, Alycia !'}</p>`;return;}
  const q=questions[index];area.innerHTML=`<p><b>${index+1}/10</b> — ${q.q}</p><div class="quiz-options">${q.opts.map((o,i)=>`<button data-i="${i}">${o}</button>`).join('')}</div>`;
  area.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{if(Number(b.dataset.i)===q.a)score++;index++;show();}));}
 show();
}

function renderBarbiePoster(content){
 const poster=document.createElement('div');poster.className='barbie-cover';
 poster.innerHTML='<div class="cover-top"><span>THE DREAM ISSUE</span><span>NO. 01 • 2026</span></div><div class="cover-star star-one">✦</div><div class="cover-star star-two">✧</div><div class="cover-orbit"></div><div class="cover-name">ALYCIA</div><div class="cover-subtitle">THE GIRL WHO CAN BE EVERYTHING</div><div class="cover-tag tag-left">ICONIC<br>ENERGY</div><div class="cover-tag tag-right">100%<br>UNIQUE</div><div class="cover-bottom"><span>CONFIDENT • BOLD • UNSTOPPABLE</span><strong>BARBIE</strong></div>';
 content.appendChild(poster);
 const p=document.createElement('p');p.textContent='Une édition collector rien que pour toi. La couverture est à ton nom : le personnage principal, c’est toi.';content.appendChild(p);
}
function renderArticle(content){
 const article=document.createElement('article');article.className='press-article';
 article.innerHTML='<div class="press-kicker">LE PARISIEN • ÉDITION SPÉCIALE</div><h3>De photographe à joueuse : Alycia rejoint le PSG féminin !</h3><p class="press-deck">Le club parisien aurait trouvé une nouvelle pépite. Norvégienne et allemande, Alycia passe de l’autre côté de l’objectif et s’apprête à fouler la pelouse du Parc.</p><div class="press-rule"></div><p><b>PARIS —</b> D’abord connue dans les coulisses du club, Alycia était jusqu’ici photographe pour le Paris Saint-Germain. Toujours au plus près des joueuses, elle immortalisait les entraînements, les matchs et les grands moments de l’équipe.</p><p>Mais derrière l’objectif se cachait un véritable talent de footballeuse. Norvégienne et allemande, technique, déterminée et particulièrement à l’aise balle au pied, elle aurait fini par attirer l’attention du staff.</p><p>Dans cette histoire, un coup de pouce décisif de <b>Désiré Doué</b> lui aurait permis de saisir sa chance et de rejoindre l’équipe féminine. Un changement de rôle spectaculaire : Alycia quitte les tribunes et les appareils photo pour retrouver le terrain, aux côtés de <b>Sakina Karchaoui</b>.</p><blockquote>« J’ai longtemps raconté leurs exploits en images. Maintenant, je vais pouvoir écrire la suite sur le terrain. »</blockquote><div class="press-stamp">BIENVENUE<br>AU PSG</div><small class="press-note">Article fictif imaginé pour le calendrier d’Alycia ❤️💙</small>';
 content.appendChild(article);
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
