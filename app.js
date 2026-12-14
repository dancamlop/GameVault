const $=s=>document.querySelector(s)
const modal=$('dialog')
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const btn=(label,action,id=0)=>`<button type="button" data-do="${action}" data-id="${id}">${label}</button>`
const field=(label,key,value='',type='text',extra='required')=>`<label>${label}<input type="${type}" name="${key}" value="${esc(value)}" ${extra}></label>`
const options=(items,selected)=>items.map(([v,n])=>`<option value="${esc(v)}" ${v===selected?'selected':''}>${esc(n)}</option>`).join('')
const select=(label,key,items,value)=>`<label>${label}<select name="${key}">${options(items,value)}</select></label>`
const profile=u=>field('Nombre','nombre',u?.nombre)+field('Correo','correo',u?.correo,'email')
const key=()=>field('Contraseña · mínimo 8 caracteres','clave','','password','required minlength="8"')
const form=(action,body,label='Guardar',id=0)=>`<form data-action="${action}" data-id="${id}">${body}<button class="primary">${label}</button></form>`
const steam=new Map([
 ['Red Dead Redemption 2',1174180],['Portal 2',620],['Celeste',504230],
 ['Gears 5',1097840],['Hollow Knight',367520],['Forza Horizon 5',1551360],
 ['Elden Ring',1245620],['Cyberpunk 2077',1091500],['Stardew Valley',413150]
])
// Algunos títulos usan una carpeta versionada en la tienda de Steam.
const versions={
 620:'faffc0f560786e2f05104a8d2fac837c6969bf13/',
 367520:'3c3489495136b26b34f8a9543c7f5645b99d388c/',
 1091500:'e9047d8ec47ae3d94bb8b464fb0fc9e9972b4ac7/'
}
function coverURL(id,wide){
 const path=wide?'library_hero.jpg':(versions[id]||'')+'header.jpg'
 return 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/'+id+'/'+path
}
// Las ilustraciones locales siguen visibles cuando la imagen externa no carga.
function art(g,wide=false){
 const app=steam.get(g.titulo)
 const img=app?`<img loading="${wide?'eager':'lazy'}" alt="" referrerpolicy="no-referrer" src="${coverURL(app,wide)}">`:''
 return `<div class="art theme${g.id%9}" style="--a:${g.color1};--b:${g.color2}"><i></i><b></b>${img}</div>`
}
document.addEventListener('error',event=>{
 const image=event.target
 if(!image.matches?.('.art img'))return
 if(!image.dataset.retry){
  image.dataset.retry='1'
  image.src=image.src.replace('shared.fastly','shared.akamai')
 }else image.remove()
},true)
let slide=0
function featured(){
 const box=$('#featured')
 if(!box)return
 const games=data.games.slice(0,5)
 if(!games.length){box.hidden=true;return}
 slide=(slide+games.length)%games.length
 const g=games[slide]
 box.innerHTML=art(g,true)+`<div class="copy">
 <small>DESTACADO &nbsp; / &nbsp; ${String(slide+1).padStart(2,'0')}</small>
 <h1>${esc(g.titulo)}</h1><p>${esc(g.descripcion)}</p>
 ${btn('Ver juego  ↗','featured',g.id)}</div>
 <div class="arrows"><button aria-label="Anterior" data-do="prev">←</button><button aria-label="Siguiente" data-do="next">→</button></div>`
}
let data,page
async function load(target){
 const response=await fetch('/api')
 data=await response.json()
 if(data.error)throw Error(data.error)
 const admin=data.user?.rol==='admin'
 page=target||(admin?'panel':data.user?'library':'catalog')
 $('nav').innerHTML='<strong><i aria-hidden="true"></i>GameVault</strong>'+(admin?
 btn('Panel','panel')+btn('Usuarios','users')+btn('Juegos','games'):
 btn('Catálogo','catalog')+(data.user?btn('Mi biblioteca','library')+btn('Perfil','profile'):btn('Entrar','login')+btn('Crear cuenta','register')))+(data.user?btn('Salir','logout'):'')
 $('footer').innerHTML=admin?'Administración':btn('Sobre nosotros','about')+btn('Contacto','contact')+btn('Condiciones','terms')
 render()
}
function render(){
 document.querySelectorAll('nav button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.do===page))
 const titles={catalog:'Catálogo',library:'Mi biblioteca',panel:'Resumen',users:'Usuarios',games:'Videojuegos',profile:'Mi perfil'}
 $('main').innerHTML=`${page==='catalog'?'<div id="featured" aria-label="Juegos destacados"></div><h2 class="heading">Catálogo</h2>':'<small>'+esc(data.user?.nombre)+'</small><h1>'+titles[page]+'</h1>'}<div id="body"></div>`
 featured()
 const root=$('#body')
 if(page==='panel'){
  const stats=[['Jugadores',data.users.filter(u=>u.rol==='jugador').length],['Videojuegos',data.games.length],['Entradas de biblioteca',data.counts.reduce((n,x)=>n+x.n,0)]]
  root.innerHTML='<section>'+stats.map(([l,n])=>`<article>${l}<h1>${n}</h1></article>`).join('')+'</section>'
 }else if(page==='profile'){
  root.innerHTML='<section><article>'+form('profile',profile(data.user),'Guardar perfil')+'</article><article>'+form('password',field('Clave actual','actual','','password')+key()+field('Repite la nueva clave','repetir','','password'),'Cambiar contraseña')+'</article></section>'
 }else if(page==='users'){
  root.innerHTML=btn('Crear usuario','account')+'<section>'+data.users.map(u=>`<article><h2>${esc(u.nombre)}</h2><p>${esc(u.correo)} · ${u.rol}</p>${btn('Editar','account',u.id)} ${u.id===data.user.id?'':btn('Eliminar','deleteAccount',u.id)}</article>`).join('')+'</section>'
 }else{
  const filters=(label,key,arr)=>select(label,key,[['','Todos'],...arr.map(a=>[a.id,a.nombre])],'')
  const mine=page==='library'
  root.innerHTML=(page==='games'?btn('Nuevo videojuego','game'):'')+
   (mine?libraryOverview()+'<div class="stats">'+data.states.map(s=>{
    const n=data.entries.filter(e=>e.estado===s).length
    return `<div>${s} · ${n}<progress max="${data.entries.length||1}" value="${n}"></progress></div>`
   }).join('')+'</div>':'')+
   '<div class="filters">'+field('Buscar título','q','','search','placeholder="Ej. Portal 2"')+filters('Género','genre',data.genres)+filters('Plataforma','platform',data.platforms)+
   (mine?select('Progreso','state',[['','Todos'],...data.states.map(s=>[s,s]),['fav','★ Favoritos']],''):'')+'</div><p id="summary"></p><section></section>'
  $('.filters').oninput=cards
  cards()
 }
}
const entry=id=>data.entries?.find(e=>e.juego_id===id)
const platforms=g=>data.platforms.filter(p=>g.plataformas.includes(p.id)).map(p=>p.nombre).join(' · ')
function libraryOverview(){
 const entries=data.entries
 const minutes=entries.reduce((sum,e)=>sum+e.minutos,0)
 const hours=Math.floor(minutes/60)
 const scores=entries.filter(e=>e.nota!==null)
 const average=scores.length?(scores.reduce((sum,e)=>sum+e.nota,0)/scores.length).toLocaleString('es-ES',{maximumFractionDigits:1})+'/10':'Sin notas'
 const pending=entries.filter(e=>e.estado==='Pendiente')
 const summary=[['Tiempo total',hours+' h '+minutes%60+' min'],['Nota media',average],['Favoritos',entries.filter(e=>e.favorito).length]]
 const metrics=summary.map(([label,value])=>`<div><span>${label}</span><b>${value}</b></div>`).join('')
 return `<div class="metrics">${metrics}${pending.length?btn('¿Qué juego hoy?','suggest'):btn('Explorar catálogo','catalog')}</div>`
}
function suggest(){
 const pending=data.entries.filter(e=>e.estado==='Pendiente')
 const favorites=pending.filter(e=>e.favorito)
 const pool=favorites.length?favorites:pending
 if(!pool.length)return
 const pick=pool[Math.floor(Math.random()*pool.length)]
 const game=data.games.find(g=>g.id===pick.juego_id)
 const reason=favorites.length?'Lo tienes pendiente y marcado como favorito.':'Sale de tu lista de juegos pendientes.'
 show(game.titulo,art(game)+'<p>'+reason+'</p><p>'+esc(game.genero)+' · '+esc(platforms(game))+'</p>'+btn('Ver ficha','detail',game.id))
}
function cards(){
 const [q,genre,platform,state]=Array.from(document.querySelectorAll('.filters input,.filters select'),el=>el.value)
 const games=data.games.filter(g=>{
  const e=entry(g.id)
  return (page!=='library'||e)&&(!state||(state==='fav'?e.favorito:e.estado===state))&&g.titulo.toLowerCase().includes(q.trim().toLowerCase())&&(!genre||+genre===g.genero_id)&&(!platform||g.plataformas.includes(+platform))
 })
 $('#summary').textContent=games.length?games.length+(games.length===1?' juego':' juegos'):'Sin resultados. Revisa los filtros o explora el catálogo.'
 $('section').innerHTML=games.map(g=>{
  const e=entry(g.id)
  return `<article>${art(g)}
  <h2>${e?.favorito?'★ ':''}${esc(g.titulo)}</h2><p>${g.anio} · ${esc(g.genero)}</p>
  ${e?'<p>'+e.estado+' · '+e.minutos+' min · '+(e.nota?e.nota+'/10':'Sin nota')+'</p>':''}
  ${page==='games'?btn('Editar','game',g.id)+' '+btn('Eliminar','deleteGame',g.id):btn('Ver ficha','detail',g.id)+' '+(e?btn('Editar progreso','edit',g.id):'')}</article>`
 }).join('')
}
function show(title,content){
 modal.scrollTop=0
 modal.innerHTML='<h2 id="dialog-title">'+esc(title)+'</h2>'+content+'<p role="alert"></p>'+btn('Cerrar','close')
 modal.setAttribute('aria-labelledby','dialog-title')
 if(!modal.open)modal.showModal()
}
async function post(action,id,values={}){
 const response=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json','X-CSRF':data.csrf},body:JSON.stringify({...values,action,id})})
 const result=await response.json()
 if(result.error)throw Error(result.error)
 modal.close()
 await load(['login','logout','register'].includes(action)?null:action==='add'?'library':page)
 if(action==='register')openView('login')
 else $('#message').textContent=['login','logout'].includes(action)?'':'Cambios guardados'
}
function detail(g,e){
 const id=steam.get(g.titulo)
 const facts=[['Lanzamiento',g.anio],['Género',g.genero],['Plataformas',platforms(g)]]
 if(e)facts.push(['Tu progreso',e.estado+' · '+e.minutos+' min'],['Tu nota',e.nota?e.nota+'/10':'Sin puntuar'])
 const action=e?btn('Editar progreso','edit',g.id):data.user?btn('Añadir a mi biblioteca','add',g.id):btn('Entrar para añadir','login')
 const link=id?`<a href="https://store.steampowered.com/app/${id}/" target="_blank" rel="noopener noreferrer">Steam ↗</a>`:''
 const rows=facts.map(([name,value])=>`<dt>${name}</dt><dd>${esc(value)}</dd>`).join('')
 show(g.titulo,art(g)+`<p>${esc(g.descripcion)}</p><dl>${rows}</dl><div class="actions">${action} ${link}</div>`)
}
function openView(a,id){
 const g=data.games.find(x=>x.id===id),e=entry(id)
 const info={about:['Sobre nosotros','GameVault es un proyecto de DAW para organizar tus juegos y registrar tu progreso. Las plataformas indicadas son una selección.'],contact:['Contacto','Proyecto de Daniel Campos. Comunica incidencias por el aula virtual del centro.'],terms:['Condiciones','Demostración local. Utiliza datos ficticios. El tiempo de juego se introduce a mano.']}
 if(info[a])return show(...info[a])
 if(a==='login')return show('Iniciar sesión',form(a,field('Correo','correo','','email')+field('Contraseña','clave','','password'),'Entrar'))
 if(a==='register')return show('Crear cuenta',form(a,profile()+key(),'Registrarme'))
 if(a==='detail')return detail(g,e)
 if(a==='edit')return show(g.titulo,form(a,select('Estado','estado',data.states.map(s=>[s,s]),e.estado)+field('Minutos jugados','minutos',e.minutos,'number','min="0" required')+field('Nota opcional','nota',e.nota,'number','min="1" max="10"')+`<label><input type="checkbox" name="favorito" ${e.favorito?'checked':''}> Favorito</label>`,'Guardar',id)+btn('Retirar','remove',id))
 if(a==='account'){
  const u=data.users.find(x=>x.id===id)
  return show(id?'Editar usuario':'Crear usuario',form(a,profile(u)+(u?'':key())+select('Rol','rol',[['jugador','Jugador'],['admin','Administrador']],u?.rol),'Guardar',id))
 }
 if(a==='game'){
  return show(id?'Editar juego':'Crear juego',form(a,field('Título','titulo',g?.titulo)+field('Año','anio',g?.anio,'number')+field('Descripción','descripcion',g?.descripcion)+select('Género','genero',data.genres.map(x=>[x.id,x.nombre]),g?.genero_id)+'<fieldset><legend>Plataformas</legend>'+data.platforms.map(p=>`<label><input type="checkbox" name="plataformas" value="${p.id}" ${g?.plataformas.includes(p.id)?'checked':''}> ${esc(p.nombre)}</label>`).join('')+'</fieldset>','Guardar',id))
 }
}
function error(e){(modal.open?modal.querySelector('[role=alert]'):$('#message')).textContent=e.message}
document.onclick=async event=>{
 const button=event.target.closest('[data-do]')
 if(!button)return
 const a=button.dataset.do,id=Number(button.dataset.id)
 $('#message').textContent=''
 try{
  if(a==='prev'||a==='next'){
   slide+=a==='prev'?-1:1
   featured()
   $('#featured [data-do='+a+']').focus({preventScroll:true})
   return
  }
  if(a==='suggest')return suggest()
  if(a==='featured')return openView('detail',id)
  if(a==='close')return modal.close()
  if(['library','profile','catalog','users','games','panel'].includes(a)){page=a;render();return}
  if(['add','logout'].includes(a))return await post(a,id)
  if(['remove','deleteAccount','deleteGame'].includes(a)){
   const total=data.counts?.find(c=>c.juego_id===id)?.n||0
   if(confirm(a==='deleteGame'?'¿Eliminar el juego y sus '+total+' entradas de biblioteca?':a==='remove'?'¿Retirar el juego de tu biblioteca?':'¿Eliminar la cuenta y sus entradas?'))await post(a,id,{total})
   return
  }
  openView(a,id)
 }catch(e){error(e)}
}
document.onsubmit=event=>{
 event.preventDefault()
 const f=event.target,values=new FormData(f)
 post(f.dataset.action,Number(f.dataset.id),{...Object.fromEntries(values),plataformas:values.getAll('plataformas')}).catch(error)
}
load().catch(error)
