const {DatabaseSync}=require('node:sqlite')
const {randomBytes,scryptSync}=require('node:crypto')
const db=new DatabaseSync(process.env.GV_TEST?':memory:':__dirname+'/gamevault.sqlite')
const run=(sql,...args)=>db.prepare(sql).run(...args)
const one=(sql,...args)=>db.prepare(sql).get(...args)
const all=(sql,...args)=>db.prepare(sql).all(...args)
const token=()=>randomBytes(24).toString('hex')
const hash=(key,salt=token())=>salt+':'+scryptSync(key,salt,32).toString('hex')
function transaction(fn){
 db.exec('BEGIN IMMEDIATE')
 try{fn();db.exec('COMMIT')}
 catch(e){db.exec('ROLLBACK');throw e}
}
db.exec(`
PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS usuario(
 id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, correo TEXT UNIQUE NOT NULL,
 hash TEXT NOT NULL, rol TEXT NOT NULL CHECK(rol IN ('jugador','admin')));
CREATE TABLE IF NOT EXISTS genero(id INTEGER PRIMARY KEY, nombre TEXT UNIQUE NOT NULL);
CREATE TABLE IF NOT EXISTS plataforma(id INTEGER PRIMARY KEY, nombre TEXT UNIQUE NOT NULL);
CREATE TABLE IF NOT EXISTS juego(
 id INTEGER PRIMARY KEY AUTOINCREMENT, titulo TEXT NOT NULL, anio INTEGER NOT NULL,
 descripcion TEXT NOT NULL, genero_id INTEGER NOT NULL REFERENCES genero,
 color1 TEXT DEFAULT '#815ac8',color2 TEXT DEFAULT '#214562', estilo TEXT DEFAULT 'b',
 UNIQUE(titulo,anio));
CREATE TABLE IF NOT EXISTS disponible(
 juego_id INTEGER REFERENCES juego ON DELETE CASCADE, plataforma_id INTEGER REFERENCES plataforma,
 PRIMARY KEY(juego_id,plataforma_id)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS entrada(
 usuario_id INTEGER REFERENCES usuario ON DELETE CASCADE,juego_id INTEGER REFERENCES juego ON DELETE CASCADE,
 estado TEXT NOT NULL DEFAULT 'Pendiente' CHECK(estado IN ('Pendiente','Jugando','Completado','Abandonado')),
 minutos INTEGER NOT NULL DEFAULT 0 CHECK(minutos>=0),nota INTEGER CHECK(nota BETWEEN 1 AND 10),
 favorito INTEGER NOT NULL DEFAULT 0 CHECK(favorito IN (0,1)), PRIMARY KEY(usuario_id,juego_id)) WITHOUT ROWID;
`)
if(!one('SELECT id FROM usuario'))transaction(()=>{
 for(const name of ['admin','alba','leo']){
  run('INSERT INTO usuario(nombre,correo,hash,rol) VALUES(?,?,?,?)',name,name+'@vault.test',hash('VaultDemo26!'),name==='admin'?'admin':'jugador')
 }
 run("INSERT INTO plataforma(nombre) VALUES('PC'),('Xbox'),('PlayStation'),('Nintendo Switch')")
 for(const [title,year,genre,desc,a,b,style] of require('./catalogo.json')){
  run('INSERT OR IGNORE INTO genero(nombre) VALUES(?)',genre)
  const id=run('INSERT INTO juego(titulo,anio,descripcion,genero_id,color1,color2,estilo) VALUES(?,?,?,(SELECT id FROM genero WHERE nombre=?),?,?,?)',title,year,desc,genre,a,b,style).lastInsertRowid
  run('INSERT INTO disponible VALUES(?,1)',id)
  if([1,4,6].includes(id))run('INSERT INTO disponible VALUES(?,2)',id)
  if([1,7,8].includes(id))run('INSERT INTO disponible VALUES(?,3)',id)
  if([3,5,9].includes(id))run('INSERT INTO disponible VALUES(?,4)',id)
 }
 run("INSERT INTO entrada VALUES(2,2,'Jugando',90,8,1)")
})
module.exports={run,one,all,transaction,hash,token}
