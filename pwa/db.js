const DB_NAME='gouri-audio-v1';
let opening;
function db(){return opening ||= new Promise((resolve,reject)=>{const request=indexedDB.open(DB_NAME,1);request.onupgradeneeded=()=>{const d=request.result;d.createObjectStore('tracks',{keyPath:'id'});d.createObjectStore('audio');};request.onsuccess=()=>resolve(request.result);request.onerror=()=>{opening=null;reject(request.error);};request.onblocked=()=>{opening=null;reject(new Error('Storage blocked. Close other Gouri tabs and retry.'));};});}
async function transaction(stores,mode,operation){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction(stores,mode);let req;tx.oncomplete=()=>resolve(req?.result);tx.onabort=()=>reject(tx.error||new Error('Storage operation canceled'));tx.onerror=()=>reject(tx.error||new Error('Storage error'));try{req=operation(tx);}catch(error){tx.abort();reject(error);}});}
export const allTracks=()=>transaction(['tracks'],'readonly',tx=>tx.objectStore('tracks').getAll());
export const getAudio=id=>transaction(['audio'],'readonly',tx=>tx.objectStore('audio').get(id));
export const addTrack=(track,blob)=>transaction(['tracks','audio'],'readwrite',tx=>{tx.objectStore('tracks').put(track);tx.objectStore('audio').put(blob,track.id);});
export const updateTrack=track=>transaction(['tracks'],'readwrite',tx=>tx.objectStore('tracks').put(track));
export const removeTrack=id=>transaction(['tracks','audio'],'readwrite',tx=>{tx.objectStore('tracks').delete(id);tx.objectStore('audio').delete(id);});
