const done=tx=>new Promise((ok,ko)=>{tx.oncomplete=()=>ok();tx.onabort=tx.onerror=()=>ko(tx.error)});
export async function openDb(name='ourlife'){
  const db=await new Promise((ok,ko)=>{
    const r=indexedDB.open(name,1);
    r.onupgradeneeded=()=>{r.result.createObjectStore('meta');r.result.createObjectStore('records',{keyPath:'id'})};
    r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error);
  });
  const read=(store,method,arg)=>new Promise((ok,ko)=>{const r=db.transaction(store).objectStore(store)[method](arg);r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
  return {
    meta:key=>read('meta','get',key),
    records:()=>read('records','getAll'),
    setMeta(key,value){const tx=db.transaction('meta','readwrite');tx.objectStore('meta').put(value,key);return done(tx)},
    put(record){const tx=db.transaction('records','readwrite');tx.objectStore('records').put(record);return done(tx)},
    putMany(records){const tx=db.transaction('records','readwrite');records.forEach(x=>tx.objectStore('records').put(x));return done(tx)},
    // Remplace d'anciens identifiants en une seule transaction et efface l'instantané qui les contient
    swap(oldIds,records){const tx=db.transaction(['meta','records'],'readwrite'),r=tx.objectStore('records');oldIds.forEach(id=>r.delete(id));records.forEach(x=>r.put(x));tx.objectStore('meta').put(null,'avantFusion');return done(tx)},
    replaceAll(header,records){
      const tx=db.transaction(['meta','records'],'readwrite'),m=tx.objectStore('meta'),r=tx.objectStore('records');
      m.put(header,'header');r.clear();records.forEach(x=>r.put(x));return done(tx);
    },
    close:()=>db.close()
  };
}
