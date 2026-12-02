const {contextBridge,ipcRenderer}=require('electron');contextBridge.exposeInMainWorld('posDisk',{backup:()=>ipcRenderer.invoke('pos:backup'),read:owner=>ipcRenderer.invoke('pos:read',owner),write:(owner,body)=>ipcRenderer.invoke('pos:write',owner,body)});

contextBridge.exposeInMainWorld('posPrinter',Object.fromEntries(['list','get','save','jobs','queue','retry','cancel'].map(n=>[n,(...args)=>ipcRenderer.invoke('printer:'+n,...args)])));

contextBridge.exposeInMainWorld('posShare',url=>ipcRenderer.invoke('pos:share',url));
