// Funcionalidades del sitio. El contenido se edita en content.js.
const $ = s => document.querySelector(s);
const make = (tag, text, cls) => { const el = document.createElement(tag); if(text) el.textContent=text; if(cls) el.className=cls; return el; };

function makeIcon(name, size='md') {
  const icon=make('i','','hgi-stroke hgi-'+name+' ui-icon icon-'+size);
  icon.setAttribute('aria-hidden','true'); return icon;
}
function iconLabel(tag,text,cls,name,size='md',before=false){
  const el=make(tag,'',cls); const label=document.createTextNode(text);
  const icon=makeIcon(name,size); el.append(...(before?[icon,label]:[label,icon])); return el;
}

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
  if(item.url){const link=iconLabel('a','Ver proyecto','cta','arrow-up-right-01');link.href=item.url;link.target='_blank';link.rel='noopener noreferrer';body.append(link);}
  dialog.showModal();
}
for(const item of CONTENT.home){const a=make('a','','tile');a.href='#'+item.route;a.append(artwork(item),iconLabel('h3',item.title,'','arrow-up-right-01','lg'),make('p',item.description));$('#homecards').append(a);}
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
function filmLink(v){const a=iconLabel('a',v.label||'Ver video','cta','arrow-up-right-01');a.href=v.url;a.target='_blank';a.rel='noopener noreferrer';return a;}
$('#film-reel').append(filmVideo(CONTENT.demoreel));if(CONTENT.demoreel.url)$('#film-reel').append(filmLink(CONTENT.demoreel));
// Componente compartido de filtros múltiples
function multiFilters(root, groups, onChange, count) {
  root.replaceChildren();
  const fields = make('div','','multi-fields');
  const chips = make('div','','multi-chips');
  const footer = make('div','','multi-footer');
  const clear = make('button','Limpiar filtros','multi-clear'); clear.type='button';
  footer.append(count,clear); root.append(fields,chips,footer);
  const panels=[];
  function close(except){for(const p of panels)if(p!==except){p.panel.hidden=true;p.trigger.setAttribute('aria-expanded','false');p.trigger.lastChild.classList.replace('hgi-arrow-up-01','hgi-arrow-down-01');}}
  function refresh(){
    chips.replaceChildren();
    for(const p of panels){
      const {group,trigger,inputs,all}=p;
      all.checked=!group.values.size;
      for(const [id,input] of inputs)input.checked=group.values.has(id);
      trigger.firstChild.textContent=group.values.size===0?'Todos':group.values.size===1?group.options.find(([id])=>group.values.has(id))[1]:`${group.values.size} seleccionados`;
      for(const [id,label] of group.options)if(group.values.has(id)){
        const chip=iconLabel('button',label,'multi-chip','cancel-01','xs');chip.type='button';chip.setAttribute('aria-label','Quitar '+label);
        chip.onclick=()=>{group.values.delete(id);refresh();trigger.focus();};chips.append(chip);
      }
    }
    chips.hidden=!chips.children.length;clear.hidden=chips.hidden;onChange();
  }
  for(const [i,group] of groups.entries()){
    const field=make('div','','multi-field');const label=make('span',group.label,'multi-label');label.id=root.id+'-label-'+i;
    const trigger=make('button','','multi-trigger');trigger.type='button';trigger.append(make('span','Todos'),makeIcon('arrow-down-01'));trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-labelledby',label.id+' '+(trigger.id=root.id+'-trigger-'+i));
    const panel=make('div','','multi-panel');panel.id=root.id+'-panel-'+i;panel.hidden=true;panel.setAttribute('role','group');panel.setAttribute('aria-labelledby',label.id);trigger.setAttribute('aria-controls',panel.id);
    const inputs=new Map();
    function option(text,change){const row=make('label','','multi-option');const input=make('input');input.type='checkbox';input.addEventListener('change',change);row.append(input,make('span',text));panel.append(row);return input;}
    const all=option('Todos',()=>{group.values.clear();refresh();});
    for(const [id,text] of group.options)inputs.set(id,option(text,e=>{if(e.target.checked)group.values.add(id);else group.values.delete(id);refresh();}));
    const done=make('button','Cerrar','multi-done');done.type='button';panel.append(done);
    const p={group,trigger,panel,inputs,all};panels.push(p);
    trigger.onclick=()=>{const open=panel.hidden;close();panel.hidden=!open;trigger.setAttribute('aria-expanded',String(open));trigger.lastChild.classList.toggle('hgi-arrow-up-01',open);trigger.lastChild.classList.toggle('hgi-arrow-down-01',!open);};
    done.onclick=()=>{close();trigger.focus();};
    field.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();close();trigger.focus();}});
    field.append(label,trigger,panel);fields.append(field);
  }
  clear.onclick=()=>{for(const g of groups)g.values.clear();close();refresh();panels[0].trigger.focus();};
  document.addEventListener('click',e=>{if(!root.contains(e.target))close();});
  window.addEventListener('hashchange',()=>close());
  refresh();
}
const filmGenres=new Set();
const filmCount=make('p','','notice');filmCount.setAttribute('role','status');
function renderFilms(){
 const grid=$('#films');grid.replaceChildren();
 const items=CONTENT.films.filter(p=>!filmGenres.size||filmGenres.has(p.genre));
 filmCount.textContent=`${items.length} de ${CONTENT.films.length} proyectos`;
 for(const p of items){const a=make('a','','tile film-card');a.href='#audiovisual/'+p.id;a.append(artwork(p),make('div',p.year+' · '+p.genre,'eyebrow'),iconLabel('h3',p.title,'','arrow-up-right-01','lg'),make('p',p.description));grid.append(a);}
 if(!items.length)grid.append(make('p','No hay proyectos con estos filtros.','notice'));
}
multiFilters($('#film-filters'),[{label:'Género',values:filmGenres,options:[...new Set(CONTENT.films.map(p=>p.genre))].map(g=>[g,g])}],renderFilms,filmCount);
function filmAccess(p){
  const panel=make('section','','film-access');
  const email=CONTENT.filmContactEmail;
  const subject=encodeURIComponent('Solicitud de visualización - '+p.title);
  const message=encodeURIComponent('Hola, Andrea.\n\nMe gustaría solicitar acceso a '+p.title+'.\n\nMotivo de la solicitud: \n\nGracias.');
  const link=iconLabel('a','Solicitar visualización','cta film-access-cta','arrow-up-right-01');
  link.href='mailto:'+email+'?subject='+subject+'&body='+message;
  panel.append(make('h2','Visualización privada'),make('p','La obra completa está disponible bajo solicitud. Si tienes interés en conocer el proyecto, puedes solicitar un enlace de visualización por correo electrónico.'),link,make('p',email,'film-access-email'));
  return panel;
}
function renderFilmDetail(p){const body=$('#film-detail-body');body.replaceChildren();const back=iconLabel('a','Volver a Audiovisual','film-back','arrow-left-02','md',true);back.href='#audiovisual';const title=make('h1',p.title);title.tabIndex=-1;body.append(back,make('div',p.year+' · '+p.genre,'eyebrow'),title,artwork(p,true),make('h2','Sinopsis'),make('p',p.description));const facts=make('dl','','film-facts');for(const [label,value] of [['Año',p.year],['Periodo',p.period],['Ciclo',p.cycle],['Producción del ciclo',p.institution],['Curaduría del ciclo',p.curator],['Género',p.genre],['Formato',p.format],['Duración',p.duration],['Colaboración',p.collaboration.join(' · ')],['Mi rol',p.roles.join(' · ')]]){if(value){const d=make('div');d.append(make('dt',label,'eyebrow'),make('dd',String(value)));facts.append(d);}}body.append(facts);if(p.credits.length){body.append(make('h2','Créditos'));for(const c of p.credits)body.append(make('p',c.role+': '+c.name));}if(p.requestAccess !== false)body.append(filmAccess(p));for(const section of p.sections)body.append(make('h2',section.title),make('p',section.text));if(p.gallery.length){body.append(make('h2','Fotogramas'));const g=make('div','','film-gallery');for(const photo of p.gallery)g.append(artwork(photo,true));body.append(g);}const next=CONTENT.films[(CONTENT.films.indexOf(p)+1)%CONTENT.films.length];const a=iconLabel('a','Siguiente proyecto: '+next.title,'film-next','arrow-right-02');a.href='#audiovisual/'+next.id;body.append(a);return title;}

// DISEÑO — filtros y casos de estudio
const designState={context:new Set(),category:new Set()};
const designFilters=$('#design-filters');
const designGroups=[
 ['context','Contexto profesional',CONTENT.designContexts,'professionalContext'],
 ['category','Especialidad',CONTENT.designCategories,'categories']
].map(([key,label,options,field])=>({label,values:designState[key],options:Object.entries(options).filter(([id])=>CONTENT.designs.some(p=>p[field].includes(id)))}));
function designContext(p) {
  return [p.organization, ...p.professionalContext.map(c => CONTENT.designContexts[c])].filter(Boolean).join(' / ');
}
function renderDesigns() {
  const items = CONTENT.designs.filter(p => (!designState.context.size || p.professionalContext.some(c=>designState.context.has(c))) && (!designState.category.size || p.categories.some(c=>designState.category.has(c))));
  const grid = $('#designs'); grid.replaceChildren();
  $('#design-count').textContent = `${items.length} de ${CONTENT.designs.length} proyectos`;
  for (const p of items) {
    const a = make('a', '', 'tile design-card' + (p.featured && items.length > 1 ? ' design-featured' : ''));
    a.href = '#diseno/' + p.id;
    a.append(artwork(p), make('div', designContext(p), 'eyebrow'), iconLabel('h3',p.title,'','arrow-up-right-01','lg'), make('p', p.subtitle, 'design-subtitle'), make('p', p.description));
    const tags = make('div', '', 'design-tags');
    for (const c of p.categories) tags.append(make('span', CONTENT.designCategories[c], 'design-tag'));
    a.append(tags); grid.append(a);
  }
  if (!items.length) grid.append(make('p', 'No hay proyectos con esta combinación de filtros.', 'notice'));
}
function renderDesignDetail(p) {
  const body = $('#design-detail-body'); body.replaceChildren();
  const back = iconLabel('a','Volver a proyectos','design-back','arrow-left-02','md',true); back.href = '#diseno';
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
  if(p.url){const link=iconLabel('a','Visitar sitio web','cta','arrow-up-right-01');link.href=p.url;link.target='_blank';link.rel='noopener noreferrer';body.append(link);}
  const next=CONTENT.designs[(CONTENT.designs.indexOf(p)+1)%CONTENT.designs.length];const link=iconLabel('a','Siguiente proyecto: '+next.title,'design-next','arrow-right-02');link.href='#diseno/'+next.id;body.append(link);
  return title;
}
multiFilters(designFilters,designGroups,renderDesigns,$('#design-count'));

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
  if(item.relatedProjects?.length){const links=make('div','','event-projects');for(const p of item.relatedProjects){const a=iconLabel('a',p.label,'','arrow-up-right-01','sm');a.href=p.url;links.append(a);}content.append(links);}
  event.append(date,marker,content);timeline.append(event);
}
updateTimelineEnd();

if(CONTENT.profile.portrait) document.querySelectorAll('.portrait').forEach(el=>{const img=make('img');img.src=CONTENT.profile.portrait;img.alt='Retrato de Andrea Blasco';img.loading='lazy';el.replaceChildren(img);});
let missing=false;
document.querySelectorAll('[data-profile]').forEach(b=>{const key=b.dataset.profile;const value=CONTENT.profile[key];if(!value){b.disabled=true;missing=true;return;}const a=make('a','','cta');a.append(...b.childNodes);a.href=key==='email'?'mailto:'+value:value;if(key.startsWith('cv'))a.download='';else if(key!=='email'){a.target='_blank';a.rel='noopener noreferrer';}b.replaceWith(a);});
if(!missing) $('#links-notice').hidden=true;

function route(){let id=location.hash.slice(1)||'inicio';if(id==='ilustracion')renderIllustrations();if(id!=='audiovisual'){const reel=$('#film-reel');reel.querySelectorAll('video').forEach(v=>v.pause());reel.querySelectorAll('iframe').forEach(v=>v.remove());}else if(!$('#film-reel .film-player iframe')&&CONTENT.demoreel.embed){$('#film-reel .film-player').replaceWith(filmVideo(CONTENT.demoreel));}if(!id.startsWith('audiovisual/'))$('#film-detail-body').replaceChildren();if(id.startsWith('audiovisual/')){const p=CONTENT.films.find(p=>p.id===id.slice(12));if(p){const title=renderFilmDetail(p);document.querySelectorAll('.page').forEach(el=>el.classList.toggle('active',el.id==='film-detail'));document.querySelectorAll('.links a').forEach(a=>{const active=a.hash==='#audiovisual';a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});window.scrollTo(0,0);title.focus({preventScroll:true});return;}id='audiovisual';}if(id.startsWith('diseno/')){const p=CONTENT.designs.find(p=>p.id===id.slice(7));if(p){const title=renderDesignDetail(p);document.querySelectorAll('.page').forEach(el=>el.classList.toggle('active',el.id==='design-detail'));document.querySelectorAll('.links a').forEach(a=>{const active=a.hash==='#diseno';a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});window.scrollTo(0,0);title.focus({preventScroll:true});return;}id='diseno';}if(id==='main'){ $('#main').focus();return;}const anchor=id==='especialidades';if(anchor)id='inicio';if(!document.getElementById(id)?.classList.contains('page'))id='inicio';document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id===id));document.querySelectorAll('.links a').forEach(a=>{const active=a.hash==='#'+id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});if(anchor)$('#especialidades').scrollIntoView();else window.scrollTo(0,0);}
window.addEventListener('hashchange',route);route();$('#close-detail').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});

/* ========================================
   MOBILE — CONTROL DEL MENÚ
   ======================================== */

const mobileMenuToggle = document.getElementById(
  'mobile-menu-toggle'
);

const mobileNavLinks = document.getElementById(
  'nav-links'
);

if (mobileMenuToggle && mobileNavLinks) {

  const menuIcon = mobileMenuToggle.querySelector('i');
  const menuLabel = mobileMenuToggle.querySelector('.menu-label');
  const mobileBreakpoint = window.matchMedia('(max-width: 700px)');

  function setMobileMenu(isOpen) {

    mobileNavLinks.classList.toggle('is-open', isOpen);

    mobileMenuToggle.setAttribute(
      'aria-expanded',
      String(isOpen)
    );

    mobileMenuToggle.setAttribute(
      'aria-label',
      isOpen
        ? 'Cerrar menú de navegación'
        : 'Abrir menú de navegación'
    );

    menuLabel.textContent = isOpen ? 'Cerrar' : 'Menú';

    menuIcon.classList.toggle(
      'hgi-more-vertical',
      !isOpen
    );

    menuIcon.classList.toggle(
      'hgi-cancel-01',
      isOpen
    );
  }

  /* Abrir y cerrar */

  mobileMenuToggle.addEventListener('click', () => {

    const isOpen =
      mobileMenuToggle.getAttribute('aria-expanded') === 'true';

    setMobileMenu(!isOpen);
  });

  /* Cerrar al seleccionar una sección */

  mobileNavLinks.querySelectorAll('a').forEach(link => {

    link.addEventListener('click', () => {
      setMobileMenu(false);
    });

  });

  /* Cerrar al pulsar fuera */

  document.addEventListener('click', event => {

    if (
      !mobileMenuToggle.contains(event.target) &&
      !mobileNavLinks.contains(event.target)
    ) {
      setMobileMenu(false);
    }

  });

  /* Cerrar con Escape */

  document.addEventListener('keydown', event => {

    if (
      event.key === 'Escape' &&
      mobileMenuToggle.getAttribute('aria-expanded') === 'true'
    ) {
      setMobileMenu(false);
      mobileMenuToggle.focus();
    }

  });

  /* Cerrar al cambiar de página */

  window.addEventListener('hashchange', () => {
    setMobileMenu(false);
  });

  /* Restablecer al cambiar a desktop */

  mobileBreakpoint.addEventListener('change', () => {
    setMobileMenu(false);
  });

}