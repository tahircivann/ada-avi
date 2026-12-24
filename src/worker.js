const home='https://offline.invalid/';
self.fetch=async (url)=>{
 const name=String(url).slice(home.length);
 if(!String(url).startsWith(home)||!Object.hasOwn(embedded,name))throw new Error('Çevrimdışı çalışırken ağ kullanılamaz.');
 const bytes=atob(embedded[name]),data=new Uint8Array(bytes.length);
 for(let i=0;i<bytes.length;i++)data[i]=bytes.charCodeAt(i);
 return new Response(data,{status:200,headers:{'Content-Type':name.endsWith('wasm')?'application/wasm':name.endsWith('.json')?'application/json':'application/zip'}});
};
(async()=>{
 try{
  const py=await self.loadPyodide({indexURL:home,jsglobals:{},stdin:()=>null});
  py.runPython(harness);
  const run=py.globals.get('grade');
  self.onmessage=e=>{
   try{postMessage({kind:'result',data:JSON.parse(run(JSON.stringify(e.data)))})}
   catch(err){postMessage({kind:'error',message:String(err).slice(-600)})}
  };
  postMessage({kind:'ready',version:py.runPython('sys.version.split()[0]')});
 }catch(err){postMessage({kind:'error',message:String(err).slice(-1000)})}
})();
