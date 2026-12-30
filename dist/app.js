'use strict';
const $ = q => document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const drinks=tienda.sabores, groups=Object.entries(tienda.opciones);
const money=n=>'$'+n.toLocaleString('es-MX');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const photo=(n,cls='')=>`<img class="${cls}" draggable="false" src="assets/${n}.webp" alt="">`;
const fruit=(i,cls='')=>photo('fruit'+i,cls);
const theme=s=>['base','light','accent','pop','ink','tile'].map((n,i)=>'--'+n+':'+s.colors[i]).join(';');
const defaults=()=>({opts:[1,0,1,2],extra:[],qty:1});
let active=0,settings=drinks.map(defaults),bag=[],selected='Todos';
function price(v){
  const s=drinks[v.id];
  return (s.price+v.opts.reduce((n,x,k)=>n+groups[k][1][x][1],0)+v.extra.reduce((n,x)=>n+s.extras[x][1],0))*v.qty;
}
function summary(v){
  const s=drinks[v.id], [size,milk,ice,sugar]=v.opts.map((x,k)=>groups[k][1][x]);
  return [size[0]+' '+size[2],'Leche '+milk[0].toLowerCase(),'Hielo '+ice[0].toLowerCase(),
    sugar[0]==='Sin añadir'?'Sin azúcar añadida':'Azúcar '+sugar[0].toLowerCase(),...v.extra.map(x=>s.extras[x][0])].join(' · ');
}
function steps(q){
  return `<button data-step="-1" aria-label="Restar uno" ${q<=1?'disabled':''}>−</button><span>${q}</span><button data-step="1" aria-label="Sumar uno" ${q>=99?'disabled':''}>+</button>`;
}
function updatePrice(){
  const item={...settings[active],id:active};
  $('#qty').innerHTML=steps(item.qty);
  $('#add').innerHTML='<span>Agregar</span><span>'+money(price(item))+'</span>';
}
function configure(){
  const state=settings[active];
  $('#choices').innerHTML=groups.map(([label,choices],k)=>`
    <fieldset><legend>${label}</legend><div class="choices">${choices.map(([text,plus,ml],i)=>`
    <label><input type="radio" name="o${k}" value="${i}" ${state.opts[k]===i?'checked':''}>
    <span>${text}${ml?' <small>'+ml+'</small>':plus?' +$'+plus:''}</span></label>`).join('')}</div></fieldset>`).join('')+
    '<fieldset class="extras"><legend>Extras</legend>'+drinks[active].extras.map(([name,cost],k)=>`
    <label><input type="checkbox" value="${k}" ${state.extra.includes(k)?'checked':''}><span>${name}</span><b>+${money(cost)}</b></label>`).join('')+'</fieldset>';
  updatePrice();
}
$('#choices').onchange=e=>{
  const el=e.target;
  if(el.type==='radio')settings[active].opts[Number(el.name[1])]=Number(el.value);
  else settings[active].extra=all('#custom .extras input:checked').map(x=>Number(x.value));
  updatePrice();
};
$('#qty').onclick=e=>{
  if(e.target.dataset.step){settings[active].qty+=Number(e.target.dataset.step);updatePrice()}
};
$('#flavors').innerHTML=drinks.map((s,i)=>`<button data-choose="${i}" aria-label="${s.name}" title="${s.name}" style="${theme(s)}">${photo('mini'+i)}</button>`).join('');
const canvas=$('#show'),opening=$('#opening'),hero=$('.hero');
const pictures={}, isStatic=reduced.matches||typeof CanvasRenderingContext2D==='undefined';
const context=isStatic?null:canvas.getContext('2d',{alpha:false});
const display=context?NeoverseScene(context,pictures,drinks):null;
const curtain=display?NeoverseScene(opening.getContext('2d'),pictures,drinks):null;
let state={index:0,from:null,first:false,dir:1},begin=0,offset=0,raf=0,visible=true,started=false,lastFrame=-100;
const shortScreen=()=>innerWidth<=1000;
const demo=$('#demo'), cues=[0,3290,5032,6870,8510,10120];
let auto=false,interacted=false,moment=0,cue=1;
function setAuto(value){
  auto=value;
  demo.hidden=!display;
  demo.setAttribute('aria-label',value?'Pausar recorrido':'Repetir recorrido');
  demo.title=demo.getAttribute('aria-label');
  demo.innerHTML=value?'<svg viewBox="0 0 24 24"><path d="M8 6v12M16 6v12" stroke-width="4"/></svg>':'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 5v14l12-7z"/></svg>';
}
function takeControl(e){
  if(e?.target?.closest?.('#demo'))return;
  interacted=true;
  if(auto)setAuto(false)
}
for(const type of ['pointerdown','wheel','keydown','click','focusin'])document.addEventListener(type,takeControl,{capture:true,passive:true});
window.addEventListener('scroll',()=>{if(scrollY>12){takeControl();opening.remove()}},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&auto)takeControl()});
demo.onclick=()=>{
  if(auto){setAuto(false);return}
  if(!started)return;
  choose(0,1,true);
  if(!opening.isConnected)document.body.prepend(opening);
  sizeFilm();
  begin=moment=performance.now();cue=1;
  state={index:0,from:null,dir:1,first:true};setAuto(true);
  enterUI(true);resume();
};
const loadTexture=key=>{
  const img=new Image();
  img.src='assets/'+key+(key==='badge'?'.png':'.webp');
  return img.decode().then(()=>{pictures[key]=img}).catch(()=>{if(img.naturalWidth)pictures[key]=img});
};
function sizeFilm(){
  const density=Math.min(2,devicePixelRatio,2030/Math.max(1,canvas.clientWidth),1550/Math.max(1,canvas.clientHeight));
  for(const layer of [canvas,opening]){
    if(!layer.isConnected)continue;
    layer.width=Math.max(1,Math.round(layer.clientWidth*density));
    layer.height=Math.max(1,Math.round(layer.clientHeight*density));
  }
}
function paint(stamp){
  raf=0;
  if(!visible||document.hidden||!started)return;
  if(auto&&cue<cues.length&&stamp-moment>=cues[cue]){
    choose(cue,1);begin=moment+cues[cue++]
  }
  if(auto&&stamp-moment>11660)setAuto(false);
  const time=Math.max(0,(stamp-begin)/1000);
  const fast=time<(state.first?2.9:1.36)||offset!==0;
  if(fast||stamp-lastFrame>32){
    lastFrame=stamp;
    display.frame({...state,time,now:(stamp-moment)/1000,small:shortScreen(),offset});
    if(opening.isConnected){
      if(!state.first||time>=1.23)opening.remove();
      else{
        const c=opening.getContext('2d');c.clearRect(0,0,opening.width,opening.height);

        curtain.opening(time);
      }
    }
  }
  if(!raf)raf=requestAnimationFrame(paint)
}
function resume(){if(display&&visible&&started&&!raf)raf=requestAnimationFrame(paint)}
function play(node,frames,delay,duration,easing='cubic-bezier(.22,.78,.22,1)'){
  if(!node||!display)return;
  node.getAnimations().forEach(a=>{if(a.id==='sequence')a.cancel()});
  return node.animate(frames,{delay,duration,easing,fill:'backwards',id:'sequence'});
}
const rise=[{clipPath:'inset(0 0 100% 0)',transform:'translateY(24px)',opacity:0},{clipPath:'inset(-8px -4px -8px -4px)',transform:'none',opacity:1}];
function previousCopy(){
  const panel=$('#custom');
  if(panel.getBoundingClientRect().top<innerHeight&&getComputedStyle(panel).opacity>.75){
    const ghost=panel.cloneNode(true);
    ghost.removeAttribute('id');ghost.classList.add('ghost');ghost.inert=true;ghost.setAttribute('aria-hidden','true');
    ghost.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
    ghost.querySelectorAll('input').forEach(el=>el.removeAttribute('name'));
    ghost.style.cssText='position:absolute;pointer-events:none;z-index:5;top:'+panel.offsetTop+'px;left:'+panel.offsetLeft+'px;width:'+panel.offsetWidth+'px;color:'+getComputedStyle(panel).color+';--accent:'+getComputedStyle(panel).getPropertyValue('--accent')+';margin:0';
    panel.parentNode.append(ghost);
    play(ghost,[{opacity:1},{opacity:0,transform:'translateY(10px)',clipPath:'inset(100% 0 0 0)'}],0,194).onfinish=()=>ghost.remove();
  }
  const story=$('.story'),out=story.cloneNode(true);
  out.classList.add('fading');out.setAttribute('aria-hidden','true');out.removeAttribute('aria-live');
  out.style.cssText='position:absolute;top:'+story.offsetTop+'px;left:'+story.offsetLeft+'px;width:'+story.offsetWidth+'px;color:'+getComputedStyle(story).color;
  story.parentNode.append(out);
  Array.from(out.children).forEach((child,k)=>play(child,[{clipPath:'inset(-5px)'},{clipPath:'inset(100% 0 0 0)',transform:'translateY(-16px)',opacity:0}],k*23,154).effect.updateTiming({fill:'forwards'}));
  setTimeout(()=>out.remove(),315)
}
function enterUI(first){
  const lead=first?1140:0;
  if(first){
    play($('header'),[{transform:'translateY(-100%)'},{transform:'none'}],1060,270);
    play($('#picker'),[{transform:'translateY(60px)',opacity:0},{transform:'translateY(0)',opacity:1}],2090,410);
    all('#flavors button').forEach((node,k)=>play(node,[{opacity:0,scale:'.45'},{opacity:1,scale:'1'}],2110+40*k,300));
  }
  all('.story:not(.fading)>*').forEach((child,k)=>play(child,rise,lead+714+k*69,385));
  const panel=$('#custom');
  play(panel,[{opacity:0,scale:'.94'},{opacity:1,scale:'1'}],lead+765,420);
  [panel.querySelector('h2'),...panel.querySelectorAll('fieldset'),$('.buy')].forEach((el,k)=>{
    play(el,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],lead+817+k*73,314);
  });
}
function startScene(){
  if(!display){opening.remove();return}
  hero.classList.add('waiting');
  const initial=['glass0','badge','fruit0','fruit2','fruit4','fruit6','fruit7','fruit8','fruit9','fruit10','fruit11','fruit15','wave0'];
  const ready=initial.map(loadTexture);
  ready.push(document.fonts.load('180px Titan'),document.fonts.load('700 18px DM'));
  const next=Array.from({length:5},(_,k)=>'glass'+(k+1)).concat(['wave1','wave2','wave3','fruit1','fruit3','fruit5','fruit12','fruit13','fruit14','fruit16','fruit17']);
  next.forEach(loadTexture);
  function run(){
    sizeFilm();
    hero.classList.remove('waiting');
    started=true;
    const intro=scrollY<10&&(!location.hash||location.hash==='#sabores')&&active===0&&!interacted;
    state={index:active,from:null,dir:1,first:intro};
    begin=moment=performance.now()-(intro?0:3400);
    setAuto(intro&&!interacted&&!document.hidden);
    if(intro)enterUI(true);
    else opening.remove();
    document.body.classList.add('ready');
    paint(performance.now());
    window.addEventListener('resize',()=>{sizeFilm();lastFrame=-100;resume()});
    document.addEventListener('visibilitychange',resume);
    if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;resume()}).observe(canvas);
  }
  Promise.race([Promise.allSettled(ready),new Promise(resolve=>setTimeout(resolve,1900))]).then(run);
}
function choose(id,dir=1,first=false){
  id=(id+drinks.length)%drinks.length;
  if(!first&&active===id)return;
  const prev=active,old=$('.story:not(.fading)');
  if(!first&&display&&started){
    previousCopy();
    if(opening.isConnected)opening.remove();
    state={index:id,from:prev,dir,first:false};
    begin=performance.now();
  }
  active=id;
  const s=drinks[id];
  if(display&&!pictures['cup'+id]){const cached=new Image();cached.src='assets/cup'+id+'.webp';pictures['cup'+id]=cached}
  const colors=display?.colors[id];
  document.documentElement.style.cssText=theme(s)+(colors?';--fg:'+colors[5]+';--accent:'+colors[6]+';--ink:'+colors[7]+';--edge:'+colors[2]:'');
  document.body.dataset.flavor=id;
  $('meta[name=theme-color]').content=colors?.[2]||s.colors[0];
  $('#scene').setAttribute('aria-label','Frappé '+s.title);
  if(!display)$('#scene').innerHTML=photo('cup'+id,'cup');
  old.innerHTML=`<div class="label">${s.tag}</div>
    <h1>${s.title.replace(' ',' <br>')}</h1><h3>${s.line}</h3><p>${s.desc}</p>
    <div class="tags">${s.tags.map(tag=>'<span>'+tag+'</span>').join('')}</div>
    <div class="price"><span>Desde</span><strong>${money(s.price)}</strong> MXN</div>`;
  all('#flavors button').forEach((el,k)=>el.setAttribute('aria-pressed',k===id));
  configure();
  if(!first&&display&&started){enterUI(false);resume()}
}
$('#prev').onclick=()=>choose(active-1,-1);
$('#next').onclick=()=>choose(active+1);
const stage=$('.stage');let drag=null;
stage.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  drag={x:e.clientX,id:e.pointerId};stage.setPointerCapture(e.pointerId);
};
stage.onpointermove=e=>{
  if(drag&&e.pointerId===drag.id)offset=Math.max(-.21,Math.min(.21,(e.clientX-drag.x)*.76/innerWidth));
};
stage.onpointerup=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=drag.x-e.clientX;
  if(Math.abs(dx)>36)choose(active+Math.sign(dx),Math.sign(dx));
  resetDrag();
};
function resetDrag(){drag=null;offset=0}
stage.onpointercancel=resetDrag;
stage.onlostpointercapture=resetDrag;
stage.onwheel=e=>{
  if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&Math.abs(e.deltaX)>5){
    e.preventDefault();if(!stage.wait){choose(active+Math.sign(e.deltaX),Math.sign(e.deltaX));stage.wait=true}
    clearTimeout(stage.timer);stage.timer=setTimeout(()=>stage.wait=false,230)
  }
};
document.addEventListener('keydown',e=>{
  if($('#cart').open||e.target.matches('input,textarea')||scrollY>innerHeight*.45)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const d=e.key==='ArrowRight'?1:-1;choose(active+d,d)}
});
function menu(){
  $('#filters').innerHTML=['Todos','Café','Fruta','Té','Cacao'].map(t=>`<button data-filter="${t}" aria-pressed="${selected===t}">${t}</button>`).join('');
  $('#list').innerHTML=drinks.map((s,i)=>selected==='Todos'||selected===s.group?`
    <article class="card" data-flavor="${i}" style="${theme(s)}">
    <button class="pic" data-choose="${i}" aria-label="Ver ${s.title}"><span class="watermark" aria-hidden="true">${s.name.toUpperCase()}</span>${fruit([0,1,8,10,4,12][i])}${photo('cup'+i)}${fruit([6,6,2,11,4,1][i])}</button>
    <div class="name"><h3>${s.title}</h3><b>${money(s.price)}</b></div>
    <p>${s.desc}</p><div class="buttons"><button data-choose="${i}">Personalizar</button><button data-quick="${i}">Agregar</button></div>
    </article>`:'').join('');
}
$('#ingredients').innerHTML=drinks.map((s,i)=>`<article class="ingredient" data-flavor="${i}" style="${theme(s)}">${fruit(i)}${fruit([7,1,8,10,7,12][i],"satellite left")}${fruit([0,1,14,11,4,5][i],"satellite right")}<h3>${s.ingredient}</h3><p>${s.note}</p></article>`).join('');
$('.lineup').innerHTML=drinks.map((s,i)=>`<button style="${theme(s)}" data-flavor="${i}" data-choose="${i}">${photo('cup'+i)}<span>${s.name}</span></button>`).join('');
document.addEventListener('click',e=>{
  const el=e.target.closest('button');
  if(el?.hasAttribute('data-choose')){
    const id=Number(el.dataset.choose);choose(id,id>active?1:-1);
    if(!el.closest('#picker'))$('#sabores').scrollIntoView();
  }
  if(el?.dataset.filter){selected=el.dataset.filter;menu();$('#filters [aria-pressed=true]').focus({preventScroll:true})}
  if(el?.hasAttribute('data-quick'))add({id:Number(el.dataset.quick),...defaults(),opts:[0,0,1,2]});
  if(!e.target.closest('#burger'))toggle(false);
});
function toggle(isOpen){$('#burger').setAttribute('aria-expanded',isOpen);$('nav').classList.toggle('open',isOpen)}
$('#burger').onclick=()=>toggle(!$('nav').classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
function add(v){
  const line=bag.find(x=>x.id===v.id&&String(x.opts)===String(v.opts)&&String(x.extra)===String(v.extra)&&x.qty+v.qty<=99);
  if(line)line.qty+=v.qty;
  else bag.push(structuredClone(v));
  showBag();
}
$('#add').onclick=()=>{add({id:active,...settings[active]});settings[active].qty=1;updatePrice()};
function renderBag(){
  const total=bag.reduce((n,v)=>n+price(v),0);
  const count=bag.reduce((n,v)=>n+v.qty,0);
  $('#count').textContent=count;$('#count').hidden=!count;
  $('#basket').setAttribute('aria-label','Ver mi selección ('+count+')');
  $('#lines').innerHTML=bag.length?bag.map((v,k)=>`
    <div class="line" data-line="${k}">${photo('mini'+v.id)}
    <div><div class="name"><h3>${drinks[v.id].title}</h3><b>${money(price(v))}</b></div><p>${summary(v)}</p>
    <div class="line-actions"><div class="stepper">${steps(v.qty)}</div><button data-remove>Quitar</button></div></div></div>`).join(''):
    '<div class="empty"><img alt="" src="assets/mark.svg"><h3>Tu bolsa está vacía</h3><p>Elige un frappé para empezar.</p></div>';
  $('#checkout').innerHTML=(count?`<div class="name"><b>Total</b><b>${money(total)} MXN</b></div>
    <p>Precios de ejemplo. Tu selección se borra al recargar la página.</p>
    <button type="button" class="pill" id="reset-bag">Vaciar bolsa</button>`:'')+
    '<button class="continue">'+(count?'Seguir eligiendo':'Explorar sabores')+'</button>';
  if(count)$('#reset-bag').onclick=()=>{bag=[];renderBag()};
  $('.continue').onclick=()=>{$('#cart').close();if(!count)$('#sabores').scrollIntoView()};
}
function showBag(){renderBag();$('#cart').showModal();document.body.classList.add('locked')}
$('#basket').onclick=$('#view-cart').onclick=showBag;
$('#order').onclick=()=>{
  if(bag.length)showBag();
  else {
    $('#custom').scrollIntoView({block:'center'});
    if(!reduced.matches)$('#custom').animate([{outline:'3px solid transparent'},{outline:'3px solid var(--accent)'},{outline:'3px solid transparent'}],{duration:1300,delay:250});
    $('#custom input:checked').focus({preventScroll:true});
  }
};
$('#dismiss').onclick=()=>$('#cart').close();
$('#cart').onclose=()=>document.body.classList.remove('locked');
$('#cart').onclick=e=>{if(e.target===$('#cart')&&e.clientX<$('#cart').getBoundingClientRect().left)$('#cart').close()};
$('#lines').onclick=e=>{
  const row=e.target.closest('.line'),b=e.target.closest('button');
  if(!row||!b)return;
  const k=Number(row.dataset.line);
  if(b.hasAttribute('data-remove'))bag.splice(k,1);
  else bag[k].qty+=Number(b.dataset.step);
  renderBag();
};
function onScroll(){
  $('header').classList.toggle('scrolled',scrollY>35);
  const cur=all('main section[id]').filter(el=>el.getBoundingClientRect().top<innerHeight*.4).pop();
  all('nav a').forEach(el=>el.classList.toggle('current',el.hash==='#'+cur?.id));
}
window.addEventListener('scroll',onScroll,{passive:true});
function scrollMotion(){
  if(!display||!('IntersectionObserver' in window))return;
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      const el=entry.target;
      observer.unobserve(el);
      el.classList.remove('pending');
      const elIndex=Array.from(el.parentElement.children).indexOf(el);
      const cols=getComputedStyle(el.parentElement).gridTemplateColumns.split(' ').length;
      const lag=(elIndex%Math.max(1,cols))*82;
      if(el.matches('.card, .ingredient')){
        play(el,[{transform:'translateY(105px)',opacity:0},{transform:'translateY(0)',opacity:1}],lag,638);
        const body=el.querySelector('.pic img:nth-of-type(2)')||el.querySelector('img');
        play(body,[{transform:'translateY(-24%) rotate(-12deg) scale(1.12)'},{transform:'none'}],lag,863);
        el.querySelectorAll('.pic img:not(:nth-of-type(2)),.satellite').forEach((node,k)=>{
          play(node,[{opacity:0,transform:'translateY(74%) rotate('+(-65+k*95)+'deg)'},{opacity:1,transform:'none'}],lag+87,730)
        })
      }else if(el.matches('.lineup')){
        el.querySelectorAll('button').forEach((b,k)=>{
          play(b,[{transform:'translateY(100%)'},{transform:'none'}],k*52,630);
          play(b.querySelector('img'),[{transform:'translateY(135%) rotate(14deg)'},{transform:'none'}],175+k*61,750);
          play(b.querySelector('span'),rise,418+k*42,430);
        })
      }else if(el.matches('.giant')){
        play(el,[{transform:'translateY(104%)'},{transform:'none'}],0,806);
        el.querySelectorAll('img').forEach((img,k)=>play(img,[{transform:'translateY(-270%) rotate(-186deg)'},{transform:'translateY(5%) rotate(7deg)',offset:.56},{transform:'translateY(-42%) rotate(-17deg)',offset:.76},{transform:'none'}],240+100*k,900));
      }else{
        play(el,rise,0,635)
      }
    }
  },{threshold:.045,rootMargin:'0px 0px 0px 0px'});
  function observe(selector){
    all(selector).forEach(n=>{n.classList.add('pending');observer.observe(n)})
  }
  observe('.section-head h2,.card,.ingredient,#ingredientes h2,.lineup,#labs h2,.footcols,.giant');
  new MutationObserver(()=>observe('.card')).observe($('#list'),{childList:true});
  const phrase=$('#labs h2'),fill=()=>{
    const box=phrase.getBoundingClientRect();
    const p=Math.max(0,Math.min(1,(innerHeight*.91-box.top)/(innerHeight*.39)));
    phrase.style.setProperty('--read',p*100+'%');
  };
  window.addEventListener('scroll',fill,{passive:true});fill();
}
choose(0,1,true);menu();renderBag();onScroll();startScene();scrollMotion();
if('IntersectionObserver' in window && !reduced.matches){
  const clip=$('video');
  let manual=false;
  clip.addEventListener('pointerdown',()=>manual=true);
  clip.addEventListener('keydown',()=>manual=true);
  new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)clip.pause();
    else if(!manual)clip.play().catch(()=>{});
  },{threshold:.3}).observe(clip);
}
