const {app,BrowserWindow,ipcMain}=require('electron');
const path=require('node:path');const {DatabaseSync}=require('node:sqlite');
if(!app.requestSingleInstanceLock()){app.quit();return;}
app.whenReady().then(()=>{
 const db=new DatabaseSync(path.join(app.getPath('userData'),'pos-v05.sqlite'));db.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; CREATE TABLE IF NOT EXISTS outbox (owner TEXT PRIMARY KEY, body TEXT NOT NULL)');
 const w=new BrowserWindow({width:1500,height:900,webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}});
 function check(e,owner){if(e.sender!==w.webContents||e.senderFrame!==w.webContents.mainFrame||typeof owner!=='string'||owner.length>500)throw Error('Invalid storage request')}
 ipcMain.handle('pos:read',(e,owner)=>{check(e,owner);return db.prepare('SELECT body FROM outbox WHERE owner=?').get(owner)?.body||'[]'});
 ipcMain.handle('pos:write',(e,owner,body)=>{check(e,owner);if(typeof body!=='string'||body.length>10000000||!Array.isArray(JSON.parse(body)))throw Error('Invalid queue');db.prepare('INSERT INTO outbox VALUES (?,?) ON CONFLICT(owner) DO UPDATE SET body=excluded.body').run(owner,body);return true});
 ipcMain.handle('pos:share',(e,url)=>{check(e,'share');const u=new URL(url);if(u.origin!=='https://wa.me'||u.pathname!=='/'||url.length>10000)throw Error('Invalid share URL');return require('electron').shell.openExternal(u.href)});
 const backupDir=path.join(app.getPath('userData'),'backups');
 const runBackup=()=>{try{return require('./backup.cjs').backup(db,backupDir)}catch(e){console.error('Backup failed:',e.message);return null}};
 require('./printers.cjs').install(w,db);
 runBackup();setInterval(runBackup,24*60*60*1000).unref();
 ipcMain.handle('pos:backup',e=>{check(e,'backup');const file=runBackup();if(!file)throw Error('Backup failed; check disk space');return file});
 w.webContents.setWindowOpenHandler(()=>({action:'deny'}));w.webContents.on('will-navigate',e=>e.preventDefault());w.loadFile(path.join(__dirname,'../dist/index.html'));
});app.on('window-all-closed',()=>app.quit());
