const {app,BrowserWindow,dialog,Menu} = require('electron');
const {join} = require('node:path');
const {shinobiOrigin:origin,shinobiAppId} = require('./package.json');

if (!origin || !origin.startsWith('https:') || new URL(origin).origin !== origin) {
  throw new Error('Origem do jogo inválida.');
}

app.setAppUserModelId(shinobiAppId);
app.setPath('userData',join(app.getPath('appData'),shinobiAppId));
const allowed = (url) => {
  try {
    const target = new URL(url);
    return target.protocol==='https:'&&target.origin===origin;
  }
  catch { return false; }
};

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  const window = new BrowserWindow({
    width:1366,height:860,minWidth:800,minHeight:580,title:app.getName(),
    webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,webviewTag:false,devTools:false},
  });
  const contents = window.webContents;
  contents.setWindowOpenHandler(()=>({action:'deny'}));
  const guard = event => { if (!allowed(event.url)) event.preventDefault(); };
  contents.on('will-navigate',guard);
  contents.on('will-frame-navigate',guard);
  contents.on('will-redirect',guard);
  contents.session.on('will-download',event=>event.preventDefault());
  // O jogo usa pointer lock. Os demais pedidos de permissão ficam bloqueados.
  contents.session.setPermissionRequestHandler((source,permission,callback,details)=>
    callback(source===contents&&permission==='pointerLock'&&allowed(details.requestingUrl)));
  contents.session.setPermissionCheckHandler((source,permission,requestingOrigin)=>
    source===contents&&permission==='pointerLock'&&allowed(requestingOrigin));

  const load = async () => {
    try { await window.loadURL(origin); }
    catch {
      if (window.isDestroyed()) return;
      const {response} = await dialog.showMessageBox(window,{
        type:'warning',title:'ShinobiBonk',message:'Não foi possível abrir o jogo.',
        detail:'Confira a conexão e tente novamente.',
        buttons:['Tentar novamente','Fechar'],cancelId:1,
      });
      if (response===0) void load();
      else window.close();
    }
  };
  void load();
});

app.on('window-all-closed',()=>app.quit());
