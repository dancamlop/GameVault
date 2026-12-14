process.env.GV_TEST='1'
const app=require('./servidor')
const assert=require('node:assert/strict')
app.once('listening',async()=>{
 const base='http://127.0.0.1:'+app.address().port
 let checks=0
 function client(){
  let cookie='',csrf=''
  return async function api(action,values={},expected=200){
   const response=await fetch(base+'/api',{method:action?'POST':'GET',headers:{cookie,origin:base,'x-csrf':csrf},body:action?JSON.stringify({...values,action}):undefined})
   const result=await response.json()
   assert.equal(response.status,expected,action+' '+result.error)
   checks++
   cookie=response.headers.get('set-cookie')?.split(';')[0]||cookie
   csrf=result.csrf||csrf
   return result
  }
 }
 async function login(name){
  const api=client()
  await api()
  await api('login',{correo:name+'@vault.test',clave:'VaultDemo26!'})
  await api()
  return api
 }
 try{
  const a=await login('alba'),b=await login('leo'),admin=await login('admin'),guest=client()
  assert.equal((await guest()).games.length,9)
  await guest('add',{id:1},400)
  await a('deleteGame',{id:2,total:1},400)
  await admin('add',{id:1},400)
  await admin('deleteAccount',{id:1},400)
  await a('add',{id:2})
  assert.equal((await a()).entries[0].minutos,90)
  await b('remove',{id:2},400)
  await b('add',{id:2})
  const edit={id:2,estado:'Completado',minutos:120,nota:9,favorito:true}
  await b('edit',{...edit,nota:11},400)
  await b('edit',edit)
  assert.equal((await b()).entries[0].nota,9)
  await b('remove',{id:2})
  assert.equal((await a()).entries[0].nota,8)
  const account={nombre:'Eva',correo:'eva@vault.test',clave:'ClaveLarga!',rol:'admin'}
  await guest('register',account)
  await guest('register',account,400)
  await guest('login',account)
  assert.equal((await guest()).user.rol,'jugador')
  await guest('profile',{...account,nombre:'Eva López'})
  await guest('password',{actual:account.clave,clave:'OtraClave1',repetir:'OtraClave1'})
  await guest()
  await guest('logout')
  await guest()
  await guest('login',account,400)
  await guest('login',{...account,clave:'OtraClave1'})
  const game={titulo:'Doom',anio:1993,descripcion:'Acción',genero:1,plataformas:[1]}
  await admin('game',game)
  await admin('game',{...game,id:10,descripcion:'Prueba'})
  await admin('deleteGame',{id:10,total:0})
  await admin('account',{...account,correo:'otra@vault.test'})
  await admin('account',{...account,correo:'otra@vault.test',id:5,rol:'jugador'})
  await admin('deleteAccount',{id:5})
  console.log(checks+' respuestas HTTP verificadas y comprobaciones de datos superadas')
 }finally{app.close()}
})
