const http=require('node:http')
const fs=require('node:fs')
const {run,one,all,transaction,hash,token}=require('./datos')
const sessions=new Map()
const files={'/':['index.html','text/html'],'/app.js':['app.js','text/javascript'],'/estilo.css':['estilo.css','text/css']}
const states=['Pendiente','Jugando','Completado','Abandonado']
class Invalid extends Error{}
function check(ok,msg='Operación no permitida'){if(!ok)throw new Invalid(msg)}
function text(v,max=100){
 check(typeof v==='string' && v.trim() && v.trim().length<=max,'Revisa los campos obligatorios y su longitud')
 return v.trim()
}
function password(v){
 check(typeof v==='string'&&v.length>=8&&v.length<=128,'Usa entre 8 y 128 caracteres')
 return hash(v)
}
const matches=(v,h)=>typeof v==='string'&&hash(v,h.split(':')[0])===h
function revoke(id){
 for(const [key,s] of sessions)if(s.id===id)sessions.delete(key)
}
function view(user,csrf){
 const admin=user?.rol==='admin'
 const games=all(`SELECT j.*,g.nombre genero FROM juego j JOIN genero g ON g.id=j.genero_id ORDER BY j.id`)
 const links=all('SELECT * FROM disponible')
 for(const game of games)game.plataformas=links.filter(l=>l.juego_id===game.id).map(l=>l.plataforma_id)
 const result={user,csrf,games,states,genres:all('SELECT * FROM genero'),platforms:all('SELECT * FROM plataforma')}
 if(admin){
  result.users=all('SELECT id,nombre,correo,rol FROM usuario')
  result.counts=all('SELECT juego_id,count(*) n FROM entrada GROUP BY juego_id')
 }else result.entries=user?all('SELECT * FROM entrada WHERE usuario_id=?',user.id):[]
 return result
}
function action(b,u,sid,res){
 const a=b.action,id=Number(b.id),admin=u?.rol==='admin'
 if(a==='logout'){
  sessions.delete(sid)
  res.setHeader('Set-Cookie','gv=; Path=/; Max-Age=0; HttpOnly; SameSite=Strict')
  return
 }
 if(a==='login'){
  check(!u)
  const account=one('SELECT * FROM usuario WHERE correo=?',text(b.correo).toLowerCase())
  check(account&&matches(b.clave,account.hash),'Correo o contraseña incorrectos')
  sessions.delete(sid)
  newSession(res,account.id)
  return
 }
 if(['register','profile','account'].includes(a)){
  check(a==='register'?!u:a==='profile'?u?.rol==='jugador':admin)
  const name=text(b.nombre,60),mail=text(b.correo).toLowerCase()
  check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail),'Correo no válido')
  const role=admin?b.rol:'jugador'
  check(['admin','jugador'].includes(role))
  if(a==='profile')run('UPDATE usuario SET nombre=?,correo=? WHERE id=?',name,mail,u.id)
  else if(admin&&id){
   check(id!==u.id||role==='admin','No puedes retirar tu propio permiso')
   run('UPDATE usuario SET nombre=?,correo=?,rol=? WHERE id=?',name,mail,role,id)
   if(id!==u.id)revoke(id)
  }else run('INSERT INTO usuario(nombre,correo,hash,rol) VALUES(?,?,?,?)',name,mail,password(b.clave),role)
  return
 }
 if(admin){
  if(a==='deleteAccount'){
   check(id&&id!==u.id,'No puedes eliminar tu propia cuenta')
   run('DELETE FROM usuario WHERE id=?',id)
   revoke(id)
  }else if(a==='deleteGame'){
   check(Number(b.total)===one('SELECT count(*) n FROM entrada WHERE juego_id=?',id).n,'El total ha cambiado. Recarga antes de borrar.')
   run('DELETE FROM juego WHERE id=?',id)
  }else{
   check(a==='game')
   const year=Number(b.anio)
   check(Number.isInteger(year)&&year>=1950&&year<=2100,'Año inválido')
   check(Array.isArray(b.plataformas)&&b.plataformas.length,'Selecciona una plataforma')
   const args=[text(b.titulo),year,text(b.descripcion,600),Number(b.genero)]
   transaction(()=>{
    let game=id
    if(game)run('UPDATE juego SET titulo=?,anio=?,descripcion=?,genero_id=? WHERE id=?',...args,game)
    else game=run('INSERT INTO juego(titulo,anio,descripcion,genero_id) VALUES(?,?,?,?)',...args).lastInsertRowid
    run('DELETE FROM disponible WHERE juego_id=?',game)
    for(const platform of b.plataformas)run('INSERT INTO disponible VALUES(?,?)',game,Number(platform))
   })
  }
  return
 }
 check(u?.rol==='jugador')
 if(a==='password'){
  check(matches(b.actual,one('SELECT hash FROM usuario WHERE id=?',u.id).hash)&&b.clave===b.repetir,'Revisa las contraseñas')
  run('UPDATE usuario SET hash=? WHERE id=?',password(b.clave),u.id)
  revoke(u.id)
  newSession(res,u.id)
 }else if(a==='add'){
  run('INSERT OR IGNORE INTO entrada(usuario_id,juego_id) VALUES(?,?)',u.id,id)
 }else if(a==='remove'){
  check(run('DELETE FROM entrada WHERE usuario_id=? AND juego_id=?',u.id,id).changes)
 }else{
  check(a==='edit'&&states.includes(b.estado))
  const n=Number(b.minutos),score=b.nota===''?null:Number(b.nota)
  check(b.minutos!==''&&Number.isSafeInteger(n)&&n>=0&&(score===null||Number.isInteger(score)&&score>=1&&score<=10),'Tiempo o nota incorrectos')
  check(run('UPDATE entrada SET estado=?,minutos=?,nota=?,favorito=? WHERE usuario_id=? AND juego_id=?',b.estado,n,score,b.favorito?1:0,u.id,id).changes)
 }
}
function newSession(res,id){
 const sid=token()
 sessions.set(sid,{id,csrf:token(),expires:Date.now()+8*3600000})
 res.setHeader('Set-Cookie','gv='+sid+'; Path=/; HttpOnly; SameSite=Strict')
 return sid
}
const server=http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Frame-Options','DENY')
 res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' https://cdn.cloudflare.steamstatic.com https://shared.fastly.steamstatic.com https://shared.akamai.steamstatic.com; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'")
 res.setHeader('Content-Type','application/json; charset=utf-8')
 try{
  const host='127.0.0.1:'+server.address().port
  check(req.headers.host===host)
  if(Object.hasOwn(files,req.url)){
   const [file,type]=files[req.url]
   res.setHeader('Content-Type',type+'; charset=utf-8')
   return res.end(fs.readFileSync(__dirname+'/'+file))
  }
  check(req.url==='/api')
  let data=''
  req.setEncoding('utf8')
  for await(const part of req){data+=part;check(data.length<16000)}
  let sid=req.headers.cookie?.match(/(?:^|; )gv=([a-f0-9]+)/)?.[1]
  if(req.method==='GET'&&!(sessions.get(sid)?.expires>Date.now()))sid=newSession(res,null)
  const session=sessions.get(sid)
  check(session?.expires>Date.now(),'Sesión caducada. Recarga la página.')
  const user=one('SELECT id,nombre,correo,rol FROM usuario WHERE id=?',session.id)
  if(req.method==='GET')return res.end(JSON.stringify(view(user,session.csrf)))
  check(req.method==='POST'&&req.headers.origin==='http://'+host&&req.headers['x-csrf']===session.csrf)
  action(JSON.parse(data),user,sid,res)
  res.end('{}')
 }catch(e){
  res.statusCode=400
  res.end(JSON.stringify({error:e instanceof Invalid?e.message:e.message.includes('UNIQUE')?'Ya existe ese correo o título y año.':'No se pudo guardar. Revisa los datos.'}))
 }
})
server.listen(process.env.GV_TEST?0:3211,'127.0.0.1',()=>console.log('GameVault · http://127.0.0.1:'+server.address().port))
module.exports=server
