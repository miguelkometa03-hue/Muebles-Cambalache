const db=supabase.createClient(SB.url,SB.key);
const $=s=>document.querySelector(s), vista=$("#vista");
const CATS=["Salas","Comedores","Alcobas","Sillas","Auxiliares"], ESTADOS=["nuevo","contactado","cotizado","vendido","descartado"];
// todo el texto entra con textContent: los datos de clientes vienen del público
function h(tag,attr,...hijos){const e=document.createElement(tag);for(const[k,v]of Object.entries(attr||{})){if(k.startsWith("on"))e.addEventListener(k.slice(2),v);else if(v!==false&&v!=null)e[k]=v}e.append(...hijos.filter(x=>x!=null&&x!==false));return e}
let t;function aviso(m){const a=$("#aviso");a.textContent=m;a.hidden=false;clearTimeout(t);t=setTimeout(()=>a.hidden=true,4000)}
async function q(p){const r=await p;if(r.error){aviso("Error: "+r.error.message);throw r.error}return r.data}
const campo=(nombre,control)=>h("label",{},nombre,control);
const opciones=(lista,actual)=>{const s=h("select",{},...lista.map(x=>h("option",{value:x},x)));s.value=actual;return s};
const pesos=n=>n==null?"Sin precio":"$"+Number(n).toLocaleString("es-CO");
const fecha=d=>new Date(d).toLocaleString("es-CO",{dateStyle:"medium",timeStyle:"short",timeZone:"America/Bogota"});
const url=f=>db.storage.from("mc-archivos").getPublicUrl(f).data.publicUrl;
async function subir(file){
  const ext=(file.name.split(".").pop()||"bin").toLowerCase().replace(/[^a-z0-9]/g,"");
  const base=file.name.replace(/\.[^.]+$/,"").normalize("NFD").replace(/[^\w-]+/g,"-").slice(0,40);
  const ruta=Date.now()+"-"+base+"."+ext;
  await q(db.storage.from("mc-archivos").upload(ruta,file));return url(ruta);
}
const borrar=(tabla,id,que)=>h("button",{className:"x",onclick:async()=>{if(confirm("¿Borrar "+que+"? No se puede deshacer.")){await q(db.from(tabla).delete().eq("id",id));ir(actual)}}},"Borrar");
function wa(tel){let n=(tel||"").replace(/\D/g,"");if(n.length===10)n="57"+n;return n.length>10?h("a",{className:"btn",href:"https://wa.me/"+n,target:"_blank",rel:"noopener"},"WhatsApp"):null}

const VISTAS={
async Dashboard(){
  const [cl,pr,vi]=await Promise.all([q(db.from("mc_clientes").select("*").order("creado",{ascending:false})),q(db.from("mc_productos").select("precio,visible")),q(db.from("mc_videos").select("id"))]);
  const n=(t,v)=>h("div",{className:"card"},h("div",{className:"num"},String(v)),t);
  return [h("div",{className:"grid"},n("Clientes nuevos",cl.filter(c=>c.estado==="nuevo").length),n("Clientes en total",cl.length),n("Vendidos",cl.filter(c=>c.estado==="vendido").length),
    n("Productos visibles",pr.filter(p=>p.visible).length),n("Productos sin precio",pr.filter(p=>p.precio==null).length),n("Videos",vi.length)),
    h("h3",{},"Últimas solicitudes"),...cl.slice(0,5).map(c=>h("div",{className:"card"},h("strong",{},c.nombre)," · "+(c.interes||""),h("div",{},fecha(c.creado))))];
},
async Clientes(){
  const cl=await q(db.from("mc_clientes").select("*").order("creado",{ascending:false}));
  const nombre=h("input",{required:true,maxLength:120}),tel=h("input",{type:"tel",maxLength:30}),int=h("input",{maxLength:150});
  const nuevo=h("details",{className:"card"},h("summary",{},"Agregar cliente"),h("form",{onsubmit:async e=>{e.preventDefault();await q(db.from("mc_clientes").insert({nombre:nombre.value,telefono:tel.value||null,interes:int.value||null}));ir("Clientes")}},
    campo("Nombre",nombre),campo("Teléfono",tel),campo("Interés",int),h("div",{className:"row"},h("button",{className:"p"},"Guardar"))));
  return [nuevo,cl.length?null:h("p",{},"Todavía no hay solicitudes."),...cl.map(c=>{
    const est=opciones(ESTADOS,c.estado),notas=h("textarea",{rows:2,value:c.notas||"",maxLength:2000});
    return h("div",{className:"card"},h("strong",{},c.nombre),h("div",{},fecha(c.creado)+(c.telefono?" · "+c.telefono:"")),h("div",{},c.interes||""),h("p",{},c.mensaje||""),
      campo("Estado",est),campo("Notas",notas),h("div",{className:"row"},h("button",{className:"p",onclick:async()=>{await q(db.from("mc_clientes").update({estado:est.value,notas:notas.value||null}).eq("id",c.id));aviso("Guardado")}},"Guardar"),wa(c.telefono),borrar("mc_clientes",c.id,"este cliente")))})];
},
async "Catálogo"(){
  const pr=await q(db.from("mc_productos").select("*").order("orden").order("creado"));
  const ficha=p=>{
    const nom=h("input",{value:p.nombre||"",required:true,maxLength:120}),cat=opciones(CATS,p.categoria||"Salas"),
      pre=h("input",{type:"number",min:0,step:1,inputMode:"numeric",value:p.precio??""}),des=h("textarea",{rows:2,value:p.descripcion||"",maxLength:1000}),
      ord=h("input",{type:"number",step:1,value:p.orden??0}),vis=h("input",{type:"checkbox",checked:p.visible!==false,style:"width:auto"}),
      foto=h("input",{type:"file",accept:"image/jpeg,image/png,image/webp"});
    const form=h("form",{onsubmit:async e=>{e.preventDefault();
        const d={nombre:nom.value,categoria:cat.value,precio:pre.value===""?null:Number(pre.value),descripcion:des.value||null,orden:Number(ord.value)||0,visible:vis.checked};
        if(foto.files[0])d.foto=await subir(foto.files[0]);
        await q(p.id?db.from("mc_productos").update(d).eq("id",p.id):db.from("mc_productos").insert(d));aviso("Guardado");ir("Catálogo")}},
      campo("Nombre",nom),campo("Categoría",cat),campo("Precio en pesos (vacío = no se muestra)",pre),campo("Descripción",des),campo("Foto",foto),campo("Orden",ord),
      h("label",{},vis," Visible en la web"),h("div",{className:"row"},h("button",{className:"p"},"Guardar"),p.id&&borrar("mc_productos",p.id,p.nombre)));
    return h("details",{className:"card"},h("summary",{},p.id?h("span",{},p.foto?h("img",{className:"mini",src:p.foto,alt:""}):null," "+p.nombre+" · "+pesos(p.precio)+(p.visible?"":" (oculto)")):"➕ Agregar producto"),form);
  };
  return [ficha({orden:pr.length+1}),...pr.map(ficha)];
},
async Videos(){
  const vi=await q(db.from("mc_videos").select("*").order("creado",{ascending:false}));
  const tit=h("input",{required:true,maxLength:120}),link=h("input",{type:"url",placeholder:"https://…"}),file=h("input",{type:"file",accept:"video/mp4,video/webm"});
  const form=h("form",{className:"card",onsubmit:async e=>{e.preventDefault();
      const u=file.files[0]?await subir(file.files[0]):link.value.trim();
      if(!u.startsWith("https://"))return aviso("Pega un enlace https o elige un video.");
      await q(db.from("mc_videos").insert({titulo:tit.value,url:u}));ir("Videos")}},
    campo("Título",tit),campo("Enlace de Instagram, YouTube o TikTok",link),campo("O sube un video (máx. 50 MB)",file),h("div",{className:"row"},h("button",{className:"p"},"Agregar video")));
  return [form,...vi.map(v=>h("div",{className:"card"},h("strong",{},v.titulo),h("div",{},h("a",{href:v.url,target:"_blank",rel:"noopener"},"Ver video")),h("div",{className:"row"},borrar("mc_videos",v.id,"este video"))))];
},
async Archivos(){
  const ls=await q(db.storage.from("mc-archivos").list("",{limit:200,sortBy:{column:"created_at",order:"desc"}}));
  const file=h("input",{type:"file",multiple:true,accept:"image/jpeg,image/png,image/webp,application/pdf,video/mp4,video/webm"});
  const form=h("form",{className:"card",onsubmit:async e=>{e.preventDefault();for(const f of file.files)await subir(f);aviso("Archivos subidos");ir("Archivos")}},
    campo("Subir archivos (fotos, PDF o video, máx. 50 MB)",file),h("div",{className:"row"},h("button",{className:"p"},"Subir")));
  return [form,h("p",{},"Los archivos subidos son públicos: no subas documentos privados."),...ls.filter(f=>f.id).map(f=>{const u=url(f.name),img=/\.(jpe?g|png|webp)$/i.test(f.name);
    return h("div",{className:"card"},img?h("img",{className:"mini",src:u,alt:""}):null,h("div",{},f.name),h("div",{className:"row"},
      h("a",{className:"btn",href:u,target:"_blank",rel:"noopener"},"Abrir"),
      h("button",{onclick:async()=>{await navigator.clipboard.writeText(u);aviso("Enlace copiado")}},"Copiar enlace"),
      img&&h("button",{onclick:async()=>{await q(db.from("mc_ajustes").upsert({clave:"hoja_catalogo",valor:u}));aviso("Ahora es la hoja de catálogo")}},"Usar como hoja de catálogo"),
      h("button",{className:"x",onclick:async()=>{if(confirm("¿Borrar este archivo? Si la web lo usa, dejará de verse.")){await q(db.storage.from("mc-archivos").remove([f.name]));ir("Archivos")}}},"Borrar")))})];
}};
let actual="Dashboard";
async function ir(n){actual=n;[...$("#tabs").children].forEach(b=>b.className=b.textContent===n?"p":"");vista.replaceChildren(h("p",{},"Cargando…"));const c=await VISTAS[n]();if(actual===n)vista.replaceChildren(...c.filter(Boolean))}
$("#tabs").append(...Object.keys(VISTAS).map(n=>h("button",{onclick:()=>ir(n)},n)));
async function sesion(){
  const {data}=await db.auth.getSession(); let ok=false;
  if(data.session){ok=await q(db.rpc("mc_soy_admin"));if(!ok){await db.auth.signOut();aviso("Esta cuenta no es administradora.")}}
  $("#entrar").hidden=ok;$("#tabs").hidden=$("#vista").hidden=$("#salir").hidden=!ok;
  if(ok)ir("Dashboard");
}
$("#login").addEventListener("submit",async e=>{e.preventDefault();const {error}=await db.auth.signInWithPassword({email:$("#correo").value.trim(),password:$("#clave").value});$("#clave").value="";if(error)return aviso("Correo o contraseña incorrectos.");sesion()});
$("#salir").addEventListener("click",async()=>{await db.auth.signOut();location.reload()});
sesion();
