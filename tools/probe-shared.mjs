import fs from 'fs'; import path from 'path'; import url from 'url';
const dir='.vite-build/tmp/probe-shared';
const copies={
 'index-BVS4T5_D.js':'barrel.mjs',
 'index-5uYI7rOK.js':'i18n.mjs',
 'useStorageState-hbwNMVUA.js':'useStorageState.mjs',
 'PermissionManager-9s959502.js':'permissionManager.mjs',
};
for(const [src,dst] of Object.entries(copies)){
  let s=fs.readFileSync('assets/'+src,'utf8');
  const map={'index-BVS4T5_D.js':'barrel.mjs','index-5uYI7rOK.js':'i18n.mjs','useStorageState-hbwNMVUA.js':'useStorageState.mjs','PermissionManager-9s959502.js':'permissionManager.mjs'};
  for(const [k,v] of Object.entries(map)){ s=s.replace(new RegExp('[\'"]\\./'+k.replace(/[.]/g,'\\.')+'[\'"]','g'), JSON.stringify('./'+v)); }
  fs.writeFileSync(path.join(dir,dst),s);
}
// ---- DOM/chrome stubs ----
const listeners={addListener(){},removeListener(){}};
const el=()=>({relList:{supports:()=>true},setAttribute(){},removeAttribute(){},getAttribute(){return null},appendChild(){},removeChild(){},addEventListener(){},removeEventListener(){},style:{},dataset:{},classList:{add(){},remove(){},contains(){return false}},getContext:()=>null,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({})});
globalThis.window=globalThis; globalThis.self=globalThis;
globalThis.__CP_TELEMETRY_DISABLED__=true;
globalThis.document={documentElement:el(),head:el(),body:el(),createElement:el,createElementNS:el,createTextNode:()=>({}),getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},removeEventListener(){},currentScript:null,createTreeWalker:()=>({nextNode:()=>null})};
Object.defineProperty(globalThis,'navigator',{value:{language:'en-US',languages:['en-US'],userAgent:'node',platform:'linux',clipboard:{writeText:async()=>{}},mediaDevices:{getUserMedia:async()=>({})}},configurable:true,writable:true});
Object.defineProperty(globalThis,'location',{value:{href:'chrome-extension://probe/options.html',hash:'',search:'',pathname:'/options.html'},configurable:true,writable:true});
globalThis.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});
globalThis.MutationObserver=class{observe(){}disconnect(){}takeRecords(){return[]}};
globalThis.ResizeObserver=class{observe(){}disconnect(){}};
globalThis.IntersectionObserver=class{observe(){}disconnect(){}};
globalThis.requestIdleCallback=(cb)=>setTimeout(()=>cb({didTimeout:false,timeRemaining:()=>50}),0);
globalThis.cancelIdleCallback=()=>{};
globalThis.getComputedStyle=()=>({getPropertyValue:()=>''});
globalThis.fetch=async()=>({ok:true,status:200,json:async()=>({}),text:async()=>''});
const store={};
globalThis.localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]},key:i=>Object.keys(store)[i]||null,get length(){return Object.keys(store).length}};
globalThis.chrome={storage:{local:{get:async()=>({}),set:async()=>{},remove:async()=>{},clear:async()=>{},onChanged:listeners},session:{get:async()=>({}),set:async()=>{}},onChanged:listeners},runtime:{id:'probe',getManifest:()=>({version:'1.0.66.9'}),getURL:p=>'chrome-extension://probe/'+p,onMessage:listeners,onConnect:listeners,connect:()=>({postMessage(){},onMessage:listeners,onDisconnect:listeners,disconnect(){}}),sendMessage:async()=>({}),lastError:null},tabs:{query:async()=>[],sendMessage:async()=>({}),create:async()=>({}),onUpdated:listeners},permissions:{contains:async()=>true,request:async()=>true,getAll:async()=>({permissions:[],origins:[]})},management:{getSelf:async()=>({version:'1.0.66.9'})},i18n:{getMessage:(k)=>k},commands:{getAll:async()=>[]}};
// ---- probe ----
async function probe(file,names,label){
  let mod;
  try{ mod=await import(url.pathToFileURL(path.resolve(dir,file)).href); }
  catch(e){ console.log('IMPORT_FAIL',label,e.message); return; }
  console.log('=== '+label+' exports ===');
  for(const n of names){
    let v; try{v=mod[n];}catch(e){console.log(n,'GETFAIL');continue;}
    let info={sym:n,type:typeof v};
    if(typeof v==='function'){
      info.name=v.name; info.len=v.length;
      const src=Function.prototype.toString.call(v).replace(/\s+/g,' ').slice(0,110);
      info.cls=/^class /.test(Function.prototype.toString.call(v));
      info.head=src;
    } else if(v && typeof v==='object'){
      info.keys=Object.keys(v).slice(0,12);
      info.displayName=v.displayName||(v.render&&(v.render.displayName||v.render.name))||null;
      info.hasRender=typeof v.render==='function';
    }
    console.log(JSON.stringify(info));
  }
}
await probe('useStorageState.mjs',['v','Q','al','am','V','ao','aa','P','X','B','aj','Z','_','E','a8','ac','ab','K','ad','ae','af','ag','N','a5','ak','ap','aq'],'useStorageState');
await probe('permissionManager.mjs',['S','m','c','g','r','p','n','o'],'PermissionManager');
