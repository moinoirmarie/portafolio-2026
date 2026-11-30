// Funcionalidades del sitio. El contenido se edita en content.js.
const $ = s => document.querySelector(s);
const make = (tag, text, cls) => { const el = document.createElement(tag); if(text) el.textContent=text; if(cls) el.className=cls; return el; };
function artwork(item, detail=false) {
  const box=make('div','', 'art'+(detail?' detail-image':''));
  if(item.ratio) box.style.setProperty('--ratio',item.ratio);
  const img=make('img'); img.src=item.image; img.alt=item.alt||''; img.loading='lazy'; img.decoding='async';
  box.append(img); if(item.placeholder) box.append(make('span','Imagen provisional')); return box;
}
const dialog=$('#detail');
function show(item){
  const body=$('#detailbody'); body.replaceChildren();
  const title=make('h2',item.title); title.id='detail-title';
  body.append(make('div',item.meta,'eyebrow'),title,artwork(item,true),make('p',item.description));
  for(const section of item.sections||[]) body.append(make('h3',section.title),make('p',section.text));
  for(const photo of item.gallery||[]) body.append(artwork(photo,true));
  if(item.url){const link=make('a','Ver proyecto ↗','cta');link.href=item.url;link.target='_blank';link.rel='noopener noreferrer';body.append(link);}
  dialog.showModal();
}
for(const item of CONTENT.home){const a=make('a','','tile');a.href='#'+item.route;a.append(artwork(item),make('h3',item.title+' ↗'),make('p',item.description));$('#homecards').append(a);}
// ILUSTRACIÓN — publicaciones seleccionadas de Instagram
function renderIllustrations(){
 const grid=$('#drawings'); grid.replaceChildren();
 const profile=$('.illustration-profile'); profile.href=CONTENT.illustrationInstagram;
 for(const item of CONTENT.drawings){
  if(item.visible!==true) continue;
  let url; try{url=new URL(item.url);}catch{continue;}
  if(url.protocol!=='https:'||!['www.instagram.com','instagram.com'].includes(url.hostname)||!/^\/(p|reel)\/[A-Za-z0-9_-]+\/?$/.test(url.pathname))continue;
  const permalink='https://www.instagram.com'+url.pathname.replace(/\/$/,'')+'/';
  const card=make('article','','illustration-post');
  const embed=make('blockquote','','instagram-media');
  embed.setAttribute('data-instgrm-permalink',permalink);
  embed.setAttribute('data-instgrm-version','14');
  const link=make('a',item.title||'Ver publicación en Instagram');link.href=permalink;link.target='_blank';link.rel='noopener noreferrer';embed.append(link);card.append(embed);
  if(item.title)card.append(make('h3',item.title));
  grid.append(card);
 }
 $('#drawings-empty').hidden=grid.children.length>0;
 if(grid.children.length){
  if(window.instgrm?.Embeds)window.instgrm.Embeds.process();
  else if(!$('#instagram-embed-script')){const script=make('script');script.id='instagram-embed-script';script.src='https://www.instagram.com/embed.js';script.async=true;document.head.append(script);}
 }
}

// AUDIOVISUAL
function filmVideo(v){
 const box=make('div','','film-player');
 if(v.embed){const frame=make('iframe');frame.src=v.embed;frame.title=v.title||v.label||'Video audiovisual';frame.allow='fullscreen; picture-in-picture';frame.allowFullscreen=true;frame.loading='lazy';box.append(frame);}
 else if(v.file){const video=make('video');video.src=v.file;video.controls=true;video.preload='metadata';video.playsInline=true;if(v.poster)video.poster=v.poster;box.append(video);}
 else {if(v.poster){const img=make('img');img.src=v.poster;img.alt='';box.append(img);}box.append(make('span','Demoreel · Próximamente'));}
 return box;
}
function filmLink(v){const a=make('a',v.label||'Ver video ↗','cta');a.href=v.url;a.target='_blank';a.rel='noopener noreferrer';return a;}
$('#film-reel').append(filmVideo(CONTENT.demoreel));if(CONTENT.demoreel.url)$('#film-reel').append(filmLink(CONTENT.demoreel));
let filmGenre='';
function renderFilms(){const grid=$('#films');grid.replaceChildren();for(const p of CONTENT.films.filter(p=>!filmGenre||p.genre===filmGenre)){const a=make('a','','tile film-card');a.href='#audiovisual/'+p.id;a.append(artwork(p),make('div',p.year+' · '+p.genre,'eyebrow'),make('h3',p.title+' ↗'),make('p',p.description));grid.append(a);}}
for(const genre of ['',...new Set(CONTENT.films.map(p=>p.genre))]){const b=make('button',genre||'Todos','film-filter');b.type='button';b.setAttribute('aria-pressed',String(!genre));b.addEventListener('click',()=>{filmGenre=genre;for(const x of $('#film-filters').children)x.setAttribute('aria-pressed',String(x===b));renderFilms();});$('#film-filters').append(b);}renderFilms();
function filmAccess(p){
  const panel=make('section','','film-access');
  const email=CONTENT.filmContactEmail;
  const subject=encodeURIComponent('Solicitud de visualización - '+p.title);
  const message=encodeURIComponent('Hola, Andrea.\n\nMe gustaría solicitar acceso a '+p.title+'.\n\nMotivo de la solicitud: \n\nGracias.');
  const link=make('a','Solicitar visualización ↗','cta film-access-cta');
  link.href='mailto:'+email+'?subject='+subject+'&body='+message;
  panel.append(make('h2','Visualización privada'),make('p','La obra completa está disponible bajo solicitud. Si tienes interés en conocer el proyecto, puedes solicitar un enlace de visualización por correo electrónico.'),link,make('p',email,'film-access-email'));
  return panel;
}
function renderFilmDetail(p){const body=$('#film-detail-body');body.replaceChildren();const back=make('a','← Volver a Audiovisual','film-back');back.href='#audiovisual';const title=make('h1',p.title);title.tabIndex=-1;body.append(back,make('div',p.year+' · '+p.genre,'eyebrow'),title,artwork(p,true),make('h2','Sinopsis'),make('p',p.description));const facts=make('dl','','film-facts');for(const [label,value] of [['Año',p.year],['Periodo',p.period],['Ciclo',p.cycle],['Producción del ciclo',p.institution],['Curaduría del ciclo',p.curator],['Género',p.genre],['Formato',p.format],['Duración',p.duration],['Colaboración',p.collaboration.join(' · ')],['Mi rol',p.roles.join(' · ')]]){if(value){const d=make('div');d.append(make('dt',label,'eyebrow'),make('dd',String(value)));facts.append(d);}}body.append(facts);if(p.credits.length){body.append(make('h2','Créditos'));for(const c of p.credits)body.append(make('p',c.role+': '+c.name));}if(p.requestAccess !== false)body.append(filmAccess(p));for(const section of p.sections)body.append(make('h2',section.title),make('p',section.text));if(p.gallery.length){body.append(make('h2','Fotogramas'));const g=make('div','','film-gallery');for(const photo of p.gallery)g.append(artwork(photo,true));body.append(g);}const next=CONTENT.films[(CONTENT.films.indexOf(p)+1)%CONTENT.films.length];const a=make('a','Siguiente proyecto: '+next.title+' ↗','film-next');a.href='#audiovisual/'+next.id;body.append(a);return title;}

// DISEÑO — filtros y casos de estudio
const designState = { context: '', category: '' };
const designFilters = $('#design-filters');
for (const [key, label, options] of [
  ['context', 'Contexto profesional', CONTENT.designContexts],
  ['category', 'Especialidad', CONTENT.designCategories]
]) {
  const group = make('div', '', 'design-filter-group');
  group.setAttribute('role', 'group'); group.setAttribute('aria-label', label);
  group.append(make('div', label, 'eyebrow'));
  const buttons = make('div', '', 'design-filter-options');
  for (const [value, text] of [['', 'Todos'], ...Object.entries(options).filter(([id]) => CONTENT.designs.some(p => (key === 'context' ? p.professionalContext : p.categories).includes(id)))]) {
    const button = make('button', text, 'design-filter'); button.type = 'button';
    button.setAttribute('aria-pressed', String(!value));
    button.addEventListener('click', () => {
      designState[key] = value;
      for (const b of buttons.children) b.setAttribute('aria-pressed', String(b === button));
      renderDesigns();
    }); buttons.append(button);
  }
  group.append(buttons); designFilters.append(group);
}
function designContext(p) {
  return [p.organization, ...p.professionalContext.map(c => CONTENT.designContexts[c])].filter(Boolean).join(' / ');
}
function renderDesigns() {
  const items = CONTENT.designs.filter(p => (!designState.context || p.professionalContext.includes(designState.context)) && (!designState.category || p.categories.includes(designState.category)));
  const grid = $('#designs'); grid.replaceChildren();
  $('#design-count').textContent = `${items.length} ${items.length === 1 ? 'proyecto' : 'proyectos'}`;
  for (const p of items) {
    const a = make('a', '', 'tile design-card' + (p.featured && items.length > 1 ? ' design-featured' : ''));
    a.href = '#diseno/' + p.id;
    a.append(artwork(p), make('div', designContext(p), 'eyebrow'), make('h3', p.title + ' ↗'), make('p', p.subtitle, 'design-subtitle'), make('p', p.description));
    const tags = make('div', '', 'design-tags');
    for (const c of p.categories) tags.append(make('span', CONTENT.designCategories[c], 'design-tag'));
    a.append(tags); grid.append(a);
  }
  if (!items.length) grid.append(make('p', 'No hay proyectos con esta combinación de filtros.', 'notice'));
}
function renderDesignDetail(p) {
  const body = $('#design-detail-body'); body.replaceChildren();
  const back = make('a', '← Volver a proyectos', 'design-back'); back.href = '#diseno';
  const title = make('h1', p.title); title.tabIndex = -1;
  body.append(back, make('div', designContext(p), 'eyebrow'), title, make('p', p.subtitle, 'design-lead'), artwork(p, true), make('p', p.description, 'design-lead'));
  const facts = make('dl', '', 'design-facts');
  for (const [label, value] of [['Organización',p.organization],['Cliente',p.client],['Área',p.department],['Contexto profesional',p.professionalContext.map(c=>CONTENT.designContexts[c]).join(' · ')],['Mi rol',p.roles.join(' · ')],['Periodo del proyecto',p.projectPeriod],['Periodo profesional',p.professionalPeriod],['Equipo',p.teamSize ? String(p.teamSize) : ''],['Tecnologías',p.technologies?.join(' · ')],['Especialidades',p.categories.map(c=>CONTENT.designCategories[c]).join(' · ')]]) {
    if (!value) continue; const cell = make('div'); cell.append(make('dt',label,'eyebrow'),make('dd',value)); facts.append(cell);
  } body.append(facts);
  if (p.metrics?.length) { const metrics=make('div','','design-metrics'); for(const m of p.metrics){const cell=make('div');cell.append(make('strong',m.value),make('p',m.label));metrics.append(cell);}body.append(metrics); }
  if (p.platforms?.length) {const section=make('section','','design-case-section');section.append(make('h2','Plataformas'));const ul=make('ul');for(const name of p.platforms)ul.append(make('li',name));section.append(ul);body.append(section);}
  for(const s of p.sections || []) {const section=make('section','','design-case-section');section.append(make('h2',s.title),make('p',s.text));for(const photo of s.images||[])section.append(artwork(photo,true));body.append(section);}
  for(const photo of p.gallery||[])body.append(artwork(photo,true));
  if(p.url){const link=make('a','Visitar sitio web ↗','cta');link.href=p.url;link.target='_blank';link.rel='noopener noreferrer';body.append(link);}
  const next=CONTENT.designs[(CONTENT.designs.indexOf(p)+1)%CONTENT.designs.length];const link=make('a','Siguiente proyecto: '+next.title+' →','design-next');link.href='#diseno/'+next.id;body.append(link);
  return title;
}
renderDesigns();

// ========================================
// TIMELINE — Trayectoria profesional
// ========================================

const timelineTypes = {
  academic: "Formación académica",
  work: "Experiencia laboral",
  creative: "Experiencia creativa",
  training: "Formación complementaria"
};

const timeline = $("#timeline");

// Limpiar contenido anterior
timeline.replaceChildren();

// Crear leyenda de categorías
const legend = make("div", "", "timeline-legend");
legend.setAttribute("role", "group");
legend.setAttribute("aria-label", "Filtrar trayectoria por categoría");
const selectedTimelineTypes = new Set();

for (const [type, label] of Object.entries(timelineTypes)) {
  const tag = make("label", "", "timeline-tag");
  tag.dataset.type = type;
  const checkbox = make("input");
  checkbox.type = "checkbox";
  checkbox.value = type;
  checkbox.addEventListener("change", () => {
    if (checkbox.checked) {
      selectedTimelineTypes.add(type);
    } else {
      selectedTimelineTypes.delete(type);
    }

    for (const event of timeline.querySelectorAll('.event')) {
      event.hidden = selectedTimelineTypes.size > 0 && !event.dataset.types.split(' ').some(t => selectedTimelineTypes.has(t));
    }
    updateTimelineEnd();
    timeline.scrollTop = 0;
  });
  tag.append(make("span", label), checkbox);
  legend.append(tag);
}

timeline.closest(".timeline-section").querySelector(".timeline-sidebar").append(legend);

// Orden descendente por inicio; los años sin mes quedan al final de su año.
function updateTimelineEnd(){
  const all=[...timeline.querySelectorAll('.event')];
  all.forEach(e=>e.classList.remove('event-last-visible'));
  all.filter(e=>!e.hidden).at(-1)?.classList.add('event-last-visible');
}
for (const item of CONTENT.timeline.filter(e=>e.visible!==false).sort((a,b)=>(b.startDate||'').localeCompare(a.startDate||''))) {
  const types=(item.types||[item.type]).filter(t=>Object.hasOwn(timelineTypes,t));
  const event=make('article','','event');
  event.dataset.type=types[0]||'other'; event.dataset.types=types.join(' ');
  const date=make('div',item.date,'event-date');
  const marker=make('div','','event-marker'); marker.setAttribute('aria-hidden','true');
  const content=make('div','','event-content');
  const tags=make('div','','event-tags');
  for(const type of types){const tag=make('span',timelineTypes[type],'timeline-tag');tag.dataset.type=type;tags.append(tag);}
  content.append(tags,make('h3',item.title));
  if(item.organization)content.append(make('p',item.organization,'event-organization'));
  if(item.location)content.append(make('p',item.location,'event-location'));
  content.append(make('p',item.description,'event-description'));
  if(item.modules?.length){const block=make('div','','event-modules');block.append(make('div','Módulos de formación','eyebrow'));for(const m of item.modules){const row=make('div');row.append(make('strong',m.title),make('p',m.teacher));block.append(row);}content.append(block);}
  if(item.certified)content.append(make('p','Formación certificada','event-certificate'));
  if(item.relatedProjects?.length){const links=make('div','','event-projects');for(const p of item.relatedProjects){const a=make('a',p.label+' ↗');a.href=p.url;links.append(a);}content.append(links);}
  event.append(date,marker,content);timeline.append(event);
}
updateTimelineEnd();

if(CONTENT.profile.portrait) document.querySelectorAll('.portrait').forEach(el=>{const img=make('img');img.src=CONTENT.profile.portrait;img.alt='Retrato de Andrea Blasco';img.loading='lazy';el.replaceChildren(img);});
let missing=false;
document.querySelectorAll('[data-profile]').forEach(b=>{const key=b.dataset.profile;const value=CONTENT.profile[key];if(!value){b.disabled=true;missing=true;return;}const a=make('a',b.textContent.trim(),'cta');a.href=key==='email'?'mailto:'+value:value;if(key.startsWith('cv'))a.download='';else if(key!=='email'){a.target='_blank';a.rel='noopener noreferrer';}b.replaceWith(a);});
if(!missing) $('#links-notice').hidden=true;

function route(){let id=location.hash.slice(1)||'inicio';if(id==='ilustracion')renderIllustrations();if(id!=='audiovisual'){const reel=$('#film-reel');reel.querySelectorAll('video').forEach(v=>v.pause());reel.querySelectorAll('iframe').forEach(v=>v.remove());}else if(!$('#film-reel .film-player iframe')&&CONTENT.demoreel.embed){$('#film-reel .film-player').replaceWith(filmVideo(CONTENT.demoreel));}if(!id.startsWith('audiovisual/'))$('#film-detail-body').replaceChildren();if(id.startsWith('audiovisual/')){const p=CONTENT.films.find(p=>p.id===id.slice(12));if(p){const title=renderFilmDetail(p);document.querySelectorAll('.page').forEach(el=>el.classList.toggle('active',el.id==='film-detail'));document.querySelectorAll('.links a').forEach(a=>{const active=a.hash==='#audiovisual';a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});window.scrollTo(0,0);title.focus({preventScroll:true});return;}id='audiovisual';}if(id.startsWith('diseno/')){const p=CONTENT.designs.find(p=>p.id===id.slice(7));if(p){const title=renderDesignDetail(p);document.querySelectorAll('.page').forEach(el=>el.classList.toggle('active',el.id==='design-detail'));document.querySelectorAll('.links a').forEach(a=>{const active=a.hash==='#diseno';a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});window.scrollTo(0,0);title.focus({preventScroll:true});return;}id='diseno';}if(id==='main'){ $('#main').focus();return;}const anchor=id==='especialidades';if(anchor)id='inicio';if(!document.getElementById(id)?.classList.contains('page'))id='inicio';document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id===id));document.querySelectorAll('.links a').forEach(a=>{const active=a.hash==='#'+id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});if(anchor)$('#especialidades').scrollIntoView();else window.scrollTo(0,0);}
window.addEventListener('hashchange',route);route();$('#close-detail').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
