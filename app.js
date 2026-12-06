const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]; const KEY='cartoonmax3';let state=JSON.parse(localStorage.getItem(KEY)||'null')||{theme:'night',lang:'tr',profile:0,profiles:[{name:'Ana Profil',avatar:'😎',kid:false},{name:'Çocuk',avatar:'🧸',kid:true},{name:'Misafir',avatar:'👾',kid:false}],fav:{},cfav:{},ratings:{},comments:{},account:null,accounts:{}};const save=()=>localStorage.setItem(KEY,JSON.stringify(state));const prof=()=>state.profiles[state.profile]||state.profiles[0];const pfav=()=>state.fav[state.profile]||(state.fav[state.profile]=[]);const fav=x=>pfav().includes(x.title);
const T={tr:{home:'Ana Sayfa',shows:'Diziler',movies:'Filmler',people:'Karakterler',years:'Takvim',list:'Listem',today:'Bugün ne izlesem?'},en:{home:'Home',shows:'Shows',movies:'Movies',people:'Characters',years:'Timeline',list:'My List',today:'What should I watch?'}};
function applyPrefs(){document.documentElement.dataset.theme=state.theme;$('#theme').value=state.theme;$('#lang').value=state.lang;let z=T[state.lang];$$('#nav button').forEach(b=>b.textContent=z[b.dataset.view]||b.textContent);$('#todayBtn').textContent=z.today}
function filtered(a){if(!prof().kid)return a;return a.filter(x=>isMovie(x)||x.type==='animation')}
const coverFor=x=>{const art=cmArtwork[x.title];return art?.year===x.year?art:null};
function card(x){
 const img=coverFor(x)?.poster;
 const kind=x.type==='teen'?'Gençlik dizisi':x.type==='movie'?'Film / özel yapım':'Çizgi dizi';
 const label=esc(x.title);
 return `<article class="card cm-cover-card ${img?'has-cover':''}" data-title="${label}"><div class="cm-cover"><span class="cm-cover-fallback">${label}</span>${img?`<img alt="" loading="lazy" decoding="async" src="${esc(img)}">`:''}<span class="year">${x.year}</span><button class="fav" type="button" data-fav="${label}" aria-label="${fav(x)?'Listemden çıkar: ':'Listeme ekle: '}${label}" aria-pressed="${fav(x)}">${fav(x)?'♥':'♡'}</button></div><div class="cm-card-caption"><h3>${label}</h3><div class="net">${esc(x.network)}</div><p>${kind}</p></div></article>`;
}
function esc(s){return s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')}
function bindCards(root=document){root.querySelectorAll('.cm-cover img').forEach(im=>{const failed=()=>{im.hidden=true;im.closest('.cm-cover-card')?.classList.remove('has-cover');};im.addEventListener('error',failed,{once:true});if(im.complete&&!im.naturalWidth)failed();});root.querySelectorAll('.card[data-title]').forEach(c=>{const h=c.querySelector('h3');if(!h||h.querySelector('button'))return;const t=h.textContent,b=document.createElement('button');b.type='button';b.className='cm-card-link';b.textContent=t;h.replaceChildren(b);b.onclick=()=>openDetail(c.dataset.title);c.onclick=e=>{if(e.target.closest('button'))return;openDetail(c.dataset.title)}});root.querySelectorAll('[data-fav]').forEach(b=>b.onclick=e=>{e.stopPropagation();let t=b.dataset.fav,a=pfav(),i=a.indexOf(t);i>=0?a.splice(i,1):a.push(t);save();render();})}
function score(x){let s=0,a=pfav().map(t=>catalog.find(z=>z.title===t)).filter(Boolean);a.forEach(f=>{if(f.network===x.network)s+=3;if(f.type===x.type)s+=2;if(Math.abs(f.year-x.year)<4)s++});s+=((x.title.length*13+x.year)%11)/10;return s}
function daily(){let d=new Date().toISOString().slice(0,10),seed=[...d].reduce((a,c)=>a+c.charCodeAt(0),state.profile*19+7);let a=filtered(catalog);return a[seed%a.length]}
/* Channel and decade controls are initialized below. */
const heroOrder=['Ben 10','Adventure Time','The Amazing World of Gumball','Regular Show'];
const shelfPicks=['Ben 10','The Amazing World of Gumball','Adventure Time','Regular Show','Avatar: The Last Airbender','Gravity Falls','Teen Titans','The Owl House','Samurai Jack','Invader Zim'];
let stageTitle='';
function renderStage(available){
 const choices=heroOrder.map(title=>available.find(x=>x.title===title&&coverFor(x)?.backdrop)).filter(Boolean);
 const pick=choices.find(x=>x.title===stageTitle)||choices[0]||daily()||available[0];
 if(!pick)return;
 stageTitle=pick.title;
 const display={ 'The Amazing World of Gumball':'Gumball', 'Adventure Time':'Adventure Time', 'Regular Show':'Regular Show' };
 $('#cmStageTitle').textContent=display[pick.title]||pick.title;
 $('#cmStageMeta').textContent=pick.network+' · '+pick.year+' · '+(isMovie(pick)?'Film / özel yapım':'Dizi');
 const img=$('#cmStageArt'),src=coverFor(pick)?.backdrop||coverFor(pick)?.poster;
 if(src){img.hidden=false;if(img.getAttribute('src')!==src)img.src=src;}else {img.hidden=true;img.removeAttribute('src');}
 img.onerror=()=>{img.hidden=true;};
 $('#heroBrowse').onclick=()=>openDetail(pick.title);
 $('#cmStageTabs').replaceChildren(...choices.map((x,i)=>{const b=document.createElement('button');b.type='button';b.textContent=String(i+1).padStart(2,'0');b.setAttribute('aria-label','Vitrinde göster: '+x.title);b.setAttribute('aria-pressed',String(x.title===stageTitle));b.onclick=()=>{stageTitle=x.title;renderStage(available);[...$('#cmStageTabs').children][i]?.focus();};return b;}));
}
function mountShelf(id,rows){const el=$('#'+id);el.innerHTML=rows.map(card).join('');}
function render(){
 const a=filtered(catalog),shows=a.filter(x=>!isMovie(x)),movies=a.filter(isMovie);
 $('#countAll').textContent=a.length;$('#countShows').textContent=shows.length;$('#countMovies').textContent=movies.length;
 renderStage(a);
 const curated=shelfPicks.map(t=>a.find(x=>x.title===t&&coverFor(x))).filter(Boolean);
 mountShelf('cmCurated',curated.length?curated:shows.slice(0,8));
 const order=(x,y)=>Number(!!coverFor(y))-Number(!!coverFor(x))||score(y)-score(x);
 mountShelf('homeGrid',shows.filter(x=>x.network==='Cartoon Network').sort(order).slice(0,18));
 mountShelf('recGrid',shows.filter(x=>['Nickelodeon','Disney Channel','Disney XD'].includes(x.network)).sort(order).slice(0,18));
 renderCatalog();$('#moviesGrid').innerHTML=movies.map(card).join('');
 const list=a.filter(fav);$('#listGrid').innerHTML=list.length?list.map(card).join(''):'<p class="muted">Listen henüz boş.</p>';$('#cmSavedShelf').hidden=!list.length;mountShelf('cmSaved',list.slice(0,12));
 renderPeople();renderYears();$$('.grid').forEach(bindCards);
}
$$('[data-row]').forEach(b=>b.onclick=()=>{const el=document.getElementById(b.dataset.row);el?.scrollBy({left:Number(b.dataset.direction)*Math.max(180,el.clientWidth*.68),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});});
function show(id){$$('.view').forEach(v=>v.classList.toggle('on',v.id===id));window.scrollTo({top:0,behavior:'smooth'})}
function renderPeople(){let f=state.cfav[state.profile]||(state.cfav[state.profile]=[]);$('#peopleGrid').innerHTML=people.map(p=>`<article class="card"><div class="net">${p.network}</div><h3>${esc(String(p.name))}</h3><p>${p.show}<br>${p.actor}</p><button class="fav" data-cfav="${esc(p.name)}">${f.includes(p.name)?'♥':'♡'}</button></article>`).join('');$$('[data-cfav]').forEach(b=>b.onclick=()=>{let i=f.indexOf(b.dataset.cfav);i>=0?f.splice(i,1):f.push(b.dataset.cfav);save();renderPeople()})}
function renderYears(){let ys=[...new Set(filtered(catalog).map(x=>x.year))].sort((a,b)=>a-b);$('#yearGrid').innerHTML=ys.map(y=>`<button class="yearbtn" data-y="${y}"><b>${y}</b><br><span class="muted">${catalog.filter(x=>x.year===y).length} yapım</span></button>`).join('');$$('[data-y]').forEach(b=>b.onclick=()=>{let a=filtered(catalog).filter(x=>x.year==b.dataset.y);$('#yearResults').innerHTML=a.map(card).join('');bindCards($('#yearResults'))})}
const eraList=[['any','Tüm dönemler'],['retro','1999 ve öncesi'],['00','2000’ler'],['10','2010’lar'],['20','2020’ler']];
const channels=['Cartoon Network','Nickelodeon','Disney Channel','Disney XD','Jetix'];
const channelTags={'Cartoon Network':'CN','Nickelodeon':'NICK','Disney Channel':'DIS','Disney XD':'XD','Jetix':'JTX'};
let cmFilters={channel:'all',era:'any'};
const eraMatch=(year,v)=>v==='any'||(v==='retro'?year<2000:v==='00'?year>=2000&&year<2010:v==='10'?year>=2010&&year<2020:year>=2020);
function renderCatalog(){
 const rows=filtered(catalog).filter(x=>!isMovie(x)&&(cmFilters.channel==='all'||x.network===cmFilters.channel)&&eraMatch(x.year,cmFilters.era));
 $('#cmResults').textContent=rows.length+' dizi'+(rows.length?' bulundu':' bulunamadı');
 $('#showsGrid').innerHTML=rows.length?rows.map(card).join(''):'<p class="cm-empty">Bu filtrelerde dizi bulunamadı. Başka bir kanal veya dönem seç.</p>';
 bindCards($('#showsGrid'));
}
function filterView(channel,era){cmFilters={channel,era};$('#cmChannel').value=channel;$('#cmEra').value=era;renderCatalog();}
function chips(){
 const opts=[['all','Tüm kanallar'],...channels.map(n=>[n,n])];
 for(const [id,arr] of [['#cmChannel',opts],['#cmEra',eraList]]) $('#'+id.slice(1)).replaceChildren(...arr.map(([k,n])=>new Option(n,k)));
 $('#chips').innerHTML=channels.map((n,i)=>'<button type="button" class="cm-channel" data-cm-network="'+esc(n)+'"><span class="cm-channel-num">0'+(i+1)+'</span><b>'+esc(n)+'</b></button>').join('');
 $('#homeEra').innerHTML=eraList.slice(1).map(([v,n])=>'<button class="chip" type="button" data-cm-era="'+v+'">'+n+'</button>').join('');
 $$('[data-cm-network]').forEach(b=>b.onclick=()=>{filterView(b.dataset.cmNetwork,'any');show('shows')});
 $$('[data-cm-era]').forEach(b=>b.onclick=()=>{filterView('all',b.dataset.cmEra);show('shows')});
 $('#cmChannel').onchange=()=>filterView($('#cmChannel').value,$('#cmEra').value);
 $('#cmEra').onchange=$('#cmChannel').onchange;
 $('#cmReset').onclick=()=>filterView('all','any');
}
let current=null, pendingGuide=null, cmFocus=null, guideSerial=0;
const guideCache=new Map();
const normalizeTitle=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const guideStatus=(t)=>{$('#cmEpisodeState').textContent=t};
function cmNode(tag,value,cls){const e=document.createElement(tag);e.textContent=value??'';if(cls)e.className=cls;return e}
function safeMaze(url){try{const u=new URL(String(url));return u.protocol==='https:'&&u.hostname==='www.tvmaze.com'?u.href:''}catch{return ''}}
async function tvJSON(path,signal){const r=await fetch('https://api.tvmaze.com'+path,{signal});if(!r.ok)throw Error('guide');return r.json()}
function formatAir(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s||''))return 'Yayın tarihi yok';const d=new Date(s+'T12:00:00Z');return isNaN(d)?'Yayın tarihi yok':new Intl.DateTimeFormat('tr-TR',{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'}).format(d);}
function displayGuide(rec){
 const {show,episodes,cast}=rec;
 $('#cast').replaceChildren(...cast.slice(0,12).map(x=>cmNode('span',[x.person?.name,x.character?.name].filter(Boolean).join(' · '),'pill')));
 if(!$('#cast').children.length)$('#cast').textContent='Oyuncu bilgisi bulunamadı.';
 const sets=new Map();for(const e of episodes){if(!Number.isInteger(e.season)||e.season<0)continue;const list=sets.get(e.season)||[];list.push(e);sets.set(e.season,list);}
 const seasons=[...sets.keys()].sort((a,b)=>a-b);
 const maze=safeMaze(show.url);$('#cmMaze').hidden=!maze;if(maze)$('#cmMaze').href=maze+'/episodes';
 if(!seasons.length){guideStatus('Bu dizi için bölüm bilgisi bulunamadı.');return;}
 const select=document.createElement('select');select.id='cmSeason';select.setAttribute('aria-label','Sezon seç');
 for(const n of seasons)select.add(new Option('Sezon '+n+' · '+sets.get(n).length+' bölüm',String(n)));
 const lab=cmNode('label','Sezon');lab.htmlFor=select.id;$('#seasonTabs').replaceChildren(lab,select);
 function selectSeason(){const list=sets.get(+select.value)||[];$('#eps').replaceChildren(...list.map((ep,i)=>{const li=cmNode('li','','ep');const copy=cmNode('div','');copy.append(cmNode('strong',ep.name||'İsimsiz bölüm'),cmNode('div',formatAir(ep.airdate),'muted'));li.append(cmNode('b',String(ep.number??i+1).padStart(2,'0')),copy);const play=officialEpisodesFor(current).find(x=>x.season===ep.season&&x.episode===ep.number);if(play){const b=cmNode('button','Bölümü izle','cm-ep-watch');b.type='button';b.onclick=()=>loadOfficialVideo(play,play.sources[0]);li.append(b);}return li}));guideStatus(seasons.length+' sezon · '+episodes.length+' bölüm • Sezon '+select.value+': '+list.length+' bölüm');}
 select.onchange=selectSeason;selectSeason();
}
async function loadGuide(item){
 pendingGuide?.abort();
 const request=++guideSerial;
 const ctl=new AbortController();pendingGuide=ctl;
 $('#cmRetry').hidden=true;$('#cmMaze').hidden=true;$('#seasonTabs').replaceChildren();$('#eps').replaceChildren();$('#cast').textContent='';
 if(isMovie(item)){$('#cmGuideTitle').textContent='Yayın bilgisi';guideStatus('Bu bir film veya özel yapım. İzleme seçeneklerini yukarıdan arayabilirsin.');$('#cast').textContent='Oyuncu bilgisi yok.';return;}
 $('#cmGuideTitle').textContent='Sezonlar ve bölümler';
 $('#cast').textContent='Yükleniyor…';guideStatus('Bölüm rehberi yükleniyor…');
 const key=item.title+'|'+item.year;
 const timer=setTimeout(()=>ctl.abort(),8500);
 try {
   if(guideCache.has(key)){displayGuide(guideCache.get(key));return;}
   const hits=await tvJSON('/search/shows?q='+encodeURIComponent(item.title),ctl.signal);
   const name=normalizeTitle(item.title);
   const candidates=(Array.isArray(hits)?hits:[]).map(h=>h.show).filter(x=>x&&normalizeTitle(x.name)===name&&Math.abs(Number(String(x.premiered||'').slice(0,4))-item.year)<=1).sort((a,b)=>Math.abs(Number(a.premiered.slice(0,4))-item.year)-Math.abs(Number(b.premiered.slice(0,4))-item.year));
   if(request!==guideSerial)return;
   const hit=candidates[0];
   if(!hit||!Number.isInteger(hit.id)){guideStatus('Bu yapımla eşleşen doğrulanmış bölüm kaydı bulunamadı.');$('#cast').textContent='Oyuncu bilgisi bulunamadı.';return;}
   const record=await tvJSON('/shows/'+hit.id+'?embed[]=episodes&embed[]=cast',ctl.signal);
   if(request!==guideSerial||ctl.signal.aborted)return;
   const data={show:record,episodes:Array.isArray(record._embedded?.episodes)?record._embedded.episodes:[],cast:Array.isArray(record._embedded?.cast)?record._embedded.cast:[]};
   guideCache.set(key,data);displayGuide(data);
 }catch{if(request!==guideSerial)return;guideStatus('Bölüm rehberine şu anda ulaşılamıyor.');$('#cmRetry').hidden=false;$('#cast').textContent='Oyuncu bilgisi yüklenemedi.';}
 finally{clearTimeout(timer);}
}
// The production manifest is the single list of authorized video sources.
const officialYears=new Map([['Ben 10',2005],['Ben 10: Alien Force',2008],['Ben 10: Ultimate Alien',2010],['Ben 10: Omniverse',2012],['Ben 10 (2016)',2016],['The Amazing World of Gumball',2011],['Adventure Time',2010],['Regular Show',2010],['Teen Titans Go!',2013],['Clarence',2014],['We Bare Bears',2015],['The Tom and Jerry Show',2014]]);
const officialEpisodeLists=new Map();
for(const [title,year] of officialYears){
 const byEpisode=new Map();
 for(const video of window.CARTOON_MAX_SOURCES?.[title]||[]){
  if(video.type!=='youtube'||!/^[A-Za-z0-9_-]{11}$/.test(video.id))continue;
  const [stamp,...details]=(video.meta||'').split(' · ');
  const known=/^S(\d+)$/.exec(stamp);
  const number=known?/^B(\d+)$/.exec(details.shift()||''):null;
  const season=known?Number(known[1]):null,episode=number?Number(number[1]):null;
  const key=season&&episode?season+':'+episode:video.label;
  if(!byEpisode.has(key))byEpisode.set(key,{title:video.label,season,episode,sources:[]});
  byEpisode.get(key).sources.push({id:video.id,lang:details[0]||'YouTube',channel:details[1]||'Resmî kanal'});
 }
 officialEpisodeLists.set(title,{year,episodes:[...byEpisode.values()].sort((a,b)=>(a.season??Infinity)-(b.season??Infinity)||(a.episode??Infinity)-(b.episode??Infinity))});
}
function officialEpisodesFor(item){
 if(!item||prof().kid)return [];
 const selected=officialEpisodeLists.get(item.title);
 return selected?.year===Number(item.year)?selected.episodes:[];
}
const ytNote='Bu bölüm resmî YouTube oynatıcısında açılır. Yayın hakkı ülkeye göre değişebilir.';
let ytLoading, activeYouTube, playerSerial=0, bufferingTimer;
function loadYouTubeApi(){
  if(window.YT?.Player)return Promise.resolve(window.YT);
  if(!ytLoading)ytLoading=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    const prior=window.onYouTubeIframeAPIReady;
    const timeout=setTimeout(()=>reject(new Error('YouTube API zaman aşımı')),10000);
    window.onYouTubeIframeAPIReady=()=>{
      clearTimeout(timeout);resolve(window.YT);if(typeof prior==='function')prior();
    };
    script.src='https://www.youtube.com/iframe_api';
    script.async=true;
    script.onerror=()=>{clearTimeout(timeout);reject(new Error('YouTube API yüklenemedi'));};
    document.head.append(script);
  }).catch(()=>null);
  return ytLoading;
}
function stopOfficialVideo(){
 ++playerSerial;clearTimeout(bufferingTimer);
 if(activeYouTube){try{activeYouTube.destroy();}catch{} activeYouTube=null;}
 $('#cmVideoNotice').textContent='';

 for(const id of ['#cmVideoStage','#cmVideoStatus'])$(id).hidden=true;
 $('#cmVideoStage').replaceChildren();$('#cmVideoLink').removeAttribute('href');
 $('#cmVideoNow').textContent='';
 $$('#cmVideoEpisodes button').forEach(b=>b.setAttribute('aria-pressed','false'));
}
function loadOfficialVideo(ep,src){
 if(!officialEpisodesFor(current).includes(ep)||!ep.sources.includes(src)||!/^[A-Za-z0-9_-]{11}$/.test(src.id))return;
 stopOfficialVideo();
 const f=document.createElement('iframe');
 f.title=ep.title+' · '+src.lang+' · resmî YouTube oynatıcısı';
 f.referrerPolicy='strict-origin-when-cross-origin';
 f.allow='autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
 f.allowFullscreen=true;
 const params=new URLSearchParams({rel:'0',playsinline:'1',hl:'tr',enablejsapi:'1',origin:location.origin});
 f.src='https://www.youtube-nocookie.com/embed/'+src.id+'?'+params;
 $('#cmVideoStage').append(f);$('#cmVideoStage').hidden=false;
 $('#cmVideoStatus').hidden=false;
 $('#cmVideoNow').textContent=ep.title+' · '+src.lang+' · '+src.channel;
 $('#cmVideoLink').href='https://www.youtube.com/watch?v='+src.id;
 const notice=$('#cmVideoNotice'),serial=playerSerial;notice.textContent=ytNote;
  loadYouTubeApi().then(yt=>{
    if(!yt?.Player||serial!==playerSerial||!f.isConnected)return;
    const update=text=>{if(serial===playerSerial)notice.textContent=text;};
    activeYouTube=new yt.Player(f,{
      events:{
        onError(event){
          if(serial!==playerSerial)return;
          clearTimeout(bufferingTimer);
          if(event.data===100)update('Bu video YouTube’da kaldırılmış veya gizli olabilir.');
          else if([101,150].includes(event.data))update('YouTube bu bölümü sitede oynatmaya izin vermiyor. Yükleyicinin ve ülkenin kısıtlamaları geçerli olabilir.');
          else if(event.data===153)update('YouTube oynatıcıyı bu tarayıcıda doğrulayamadı.');
          else update('YouTube videoyu oynatamadı. Videonun bölge veya yayın kısıtlaması olabilir.');
        },
        onStateChange(event){
          if(serial!==playerSerial)return;
          clearTimeout(bufferingTimer);
          if(event.data===1)update(ytNote);
          if(event.data===3)bufferingTimer=setTimeout(()=>update('Video henüz başlamadı. Resmî kaynağı YouTube’da açmayı deneyebilirsin.'),12000);
        },
      }
    });
  });

 $$('#cmVideoEpisodes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cmVideo===src.id)));
 $('#cmOfficialTitle').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 $('#cmOfficialTitle').focus({preventScroll:true});
}
function renderOfficial(item){
 stopOfficialVideo();const episodes=officialEpisodesFor(item),ok=episodes.length>0,root=$('#cmOfficialPlayer'),jump=$('#cmWatchEpisodes');
 root.hidden=jump.hidden=!ok;const list=$('#cmVideoEpisodes'),tools=$('#cmVideoFilters'),season=$('#cmVideoSeason'),search=$('#cmVideoSearch'),status=$('#cmVideoCount');
 list.replaceChildren();season.replaceChildren();search.value='';
 if(!ok)return;
 const seasons=[...new Set(episodes.map(e=>e.season).filter(Number.isInteger))], unknown=episodes.some(e=>e.season==null);
 const useSeason=seasons.length>1||seasons.length===1&&unknown, useSearch=episodes.length>=8;
 tools.hidden=!(useSeason||useSearch);$('#cmVideoSeasonWrap').hidden=!useSeason;$('#cmVideoSearchWrap').hidden=!useSearch;
 const option=(value,label)=>Object.assign(cmNode('option',label),{value});
 season.append(option('','Tüm sezonlar'),...seasons.map(n=>option(String(n),'Sezon '+n)));
 if(unknown&&seasons.length)season.append(option('unknown','Sezon numarası belirtilmemiş'));
 const norm=v=>v.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i');
 function filterRows(){
  const q=norm(search.value.trim()),sel=season.value;let visible=0;
  for(const row of list.querySelectorAll('article')){
   const show=(!sel||row.dataset.season===sel)&&(!q||norm(row.querySelector('strong').textContent).includes(q));
   row.hidden=!show;visible+=show?1:0;
  }
  status.textContent=visible===episodes.length?episodes.length+' bölüm':visible+' / '+episodes.length+' bölüm';
  $('#cmVideoEmpty').hidden=visible!==0;list.scrollTop=0;
 }
 season.onchange=search.oninput=filterRows;
 jump.onclick=()=>{$('#cmOfficialTitle').scrollIntoView({block:'start'});$('#cmOfficialTitle').focus({preventScroll:true});};
 for(const ep of episodes){
  const row=cmNode('article','','cm-video-episode'),copy=cmNode('div','');
  copy.append(cmNode('small',(Number.isInteger(ep.season)&&Number.isInteger(ep.episode)?'S'+ep.season+' · B'+ep.episode:'Tam bölüm'),'cm-video-index'),cmNode('strong',ep.title,'cm-video-title'));
  const langs=cmNode('div','','cm-video-langs');
  for(const src of ep.sources){
   const b=cmNode('button',src.lang,'cm-video-lang');b.type='button';b.dataset.cmVideo=src.id;b.setAttribute('aria-label',ep.title+' · '+src.lang+' oynatıcıyı aç');b.setAttribute('aria-pressed','false');b.onclick=()=>loadOfficialVideo(ep,src);langs.append(b);
  }
  row.dataset.season=ep.season??'unknown';row.append(copy,langs);list.append(row);
 }
 const empty=cmNode('p','Bu aramaya uygun bölüm yok.','cm-video-note');empty.id='cmVideoEmpty';empty.hidden=true;list.append(empty);filterRows();
}

function openDetail(title){
 const item=filtered(catalog).find(x=>x.title===title);if(!item)return;
 current=item;
 if(!$('#detailModal').classList.contains('open'))cmFocus=document.activeElement;
 $('#dTitle').textContent=item.title;$('#dNet').textContent=item.network;
 $('#dMeta').textContent=item.year+' · '+(isMovie(item)?'Film / özel yapım':item.type==='teen'?'Gençlik dizisi':'Çizgi dizi');
 $('#dDesc').textContent='';
 const art=$('#cmDetailArt'),url=coverFor(item)?.backdrop||coverFor(item)?.poster;
 if(url){art.src=url;art.hidden=false;}else{art.removeAttribute('src');art.hidden=true;}
 art.onerror=()=>{art.hidden=true;};
 $('#toggleFav').textContent=fav(item)?'✓ Listemde':'+ Listem';
 $('#watchOfficial').href='https://www.justwatch.com/tr/arama?q='+encodeURIComponent(item.title);
 $('#cmRetry').onclick=()=>loadGuide(item);
 renderOfficial(item);
 drawRating();drawComments();openM('detailModal');$('.cm-detail').scrollTop=0;$('#dTitle').focus();loadGuide(item);
}
const closeOriginal=closeM;
closeM=function(m){closeOriginal(m);if(m.id==='detailModal'){guideSerial++;pendingGuide?.abort();stopOfficialVideo();if(cmFocus?.isConnected)cmFocus.focus()}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#detailModal').classList.contains('open')){e.preventDefault();closeM($('#detailModal'))}});

function drawRating(){let n=state.ratings[current?.title]||0;$('#stars').innerHTML=[1,2,3,4,5].map(i=>`<button class="star" data-r="${i}">${i<=n?'★':'☆'}</button>`).join('');$$('[data-r]').forEach(b=>b.onclick=()=>{state.ratings[current.title]=+b.dataset.r;save();drawRating()})}
function drawComments(){let a=state.comments[current?.title]||[];$('#comments').innerHTML=a.slice().reverse().map(c=>`<div class="comment"><div><b>${esc(String(c.by||''))}</b><div>${esc(c.text)}</div></div></div>`).join('')}
function openM(id){$('#'+id).classList.add('open')}function closeM(m){m.classList.remove('open')}
function renderProfiles(){let a=state.profiles;$('#profiles').innerHTML=a.map((p,i)=>`<button class="profile" data-p="${i}"><i>${p.avatar}</i><br><b>${esc(String(p.name))}</b>${p.kid?'<div class="muted">Çocuk</div>':''}</button>`).join('');$$('[data-p]').forEach(b=>b.onclick=()=>{state.profile=+b.dataset.p;save();closeM($('#profileModal'));render()})}
let selAv='😎';function renderAv(){let a=['😎','🧸','👾','🦸','🦄','🐼','🐯','🤖','🛹','🎮','👽','⭐'];$('#avatars').innerHTML=a.map(x=>`<button class="av ${x===selAv?'on':''}" data-av="${x}">${x}</button>`).join('');$$('[data-av]').forEach(b=>b.onclick=()=>{selAv=b.dataset.av;renderAv()})}
async function hash(s){let b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
function accountUI(){if(state.account){$('#accountState').innerHTML=`<p>Giriş yapıldı: <b>${esc(String(state.account))}</b></p><button class="btn alt" id="logout">Çıkış yap</button>`;$('#accountForms').style.display='none';$('#logout').onclick=()=>{state.account=null;save();accountUI()}}else{$('#accountState').innerHTML='';$('#accountForms').style.display='grid'}}
function search(q){q=q.toLowerCase().trim();let a=filtered(catalog).filter(x=>x.title.toLowerCase().includes(q)).slice(0,60);let ps=people.filter(p=>p.name.toLowerCase().includes(q)||p.show.toLowerCase().includes(q)).slice(0,12);$('#searchGrid').innerHTML=a.map(card).join('')+ps.map(p=>`<article class="card" data-charshow="${esc(p.show)}"><div class="net">Karakter</div><h3>${esc(String(p.name))}</h3><p>${p.show}</p></article>`).join('');bindCards($('#searchGrid'));$$('[data-charshow]').forEach(c=>c.onclick=()=>openDetail(c.dataset.charshow))}
$$('#nav button').forEach(b=>b.onclick=()=>show(b.dataset.view));$$('[data-go]').forEach(b=>b.onclick=()=>show(b.dataset.go));$('#searchBtn').onclick=()=>{$('#search').classList.add('open');$('#q').focus()};$('#searchClose').onclick=()=>$('#search').classList.remove('open');$('#q').oninput=e=>search(e.target.value);$('#settingsBtn').onclick=()=>openM('settingsModal');$('#profileBtn').onclick=()=>{renderProfiles();renderAv();openM('profileModal')};$('#accountBtn').onclick=()=>{accountUI();openM('accountModal')};$$('[data-close]').forEach(b=>b.onclick=()=>closeM(b.closest('.modal')));$$('.modal').forEach(m=>m.onclick=e=>{if(e.target===m)closeM(m)});$('#theme').onchange=e=>{state.theme=e.target.value;save();applyPrefs()};$('#lang').onchange=e=>{state.lang=e.target.value;save();applyPrefs()};$('#todayBtn').onclick=$('#heroToday').onclick=()=>openDetail(daily()?.title);$('#toggleFav').onclick=()=>{let a=pfav(),i=a.indexOf(current.title);i>=0?a.splice(i,1):a.push(current.title);save();$('#toggleFav').textContent=fav(current)?'✓ Listemde':'+ Listem';render()};$('#commentBtn').onclick=()=>{let t=$('#commentText').value.trim();if(!t)return;(state.comments[current.title]||(state.comments[current.title]=[])).push({by:state.account||prof().name,text:t});$('#commentText').value='';save();drawComments()};$('#addProfile').onclick=()=>{let n=$('#profileName').value.trim();if(!n)return;state.profiles.push({name:n,avatar:selAv,kid:$('#kid').checked});state.profile=state.profiles.length-1;save();closeM($('#profileModal'));render()};$('#register').onclick=async()=>{let e=$('#email').value.trim().toLowerCase(),p=$('#pass').value;if(!e||p.length<4)return alert('E-posta ve en az 4 karakter şifre gir.');state.accounts[e]=await hash(p);state.account=e;save();accountUI()};$('#login').onclick=async()=>{let e=$('#email').value.trim().toLowerCase(),p=await hash($('#pass').value);if(state.accounts[e]!==p)return alert('E-posta veya şifre yanlış.');state.account=e;save();accountUI()};chips();applyPrefs();render();
const showLinks=new Map([['ben-10','Ben 10'],['gumball','The Amazing World of Gumball'],['adventure-time','Adventure Time'],['surekli-dizi','Regular Show'],['ben-10-alien-force','Ben 10: Alien Force'],['ben-10-ultimate-alien','Ben 10: Ultimate Alien'],['ben-10-omniverse','Ben 10: Omniverse'],['ben-10-2016','Ben 10 (2016)'],['teen-titans-go','Teen Titans Go!'],['clarence','Clarence'],['we-bare-bears','We Bare Bears'],['the-tom-and-jerry-show','The Tom and Jerry Show']]);
const linkedShow=showLinks.get(new URLSearchParams(location.search).get('dizi'));
if(linkedShow)openDetail(linkedShow);
