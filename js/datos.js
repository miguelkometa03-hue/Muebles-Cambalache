// Carga catálogo, videos y hoja desde Supabase. Si falla, queda lo que trae index.html.
(function(){
  const cab={apikey:SB.key};
  const leer=async t=>{const r=await fetch(SB.url+"/rest/v1/"+t,{headers:cab});if(!r.ok)throw new Error(r.status);return r.json()};
  const el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e};
  const pesos=n=>"$"+Number(n).toLocaleString("es-CO")+" COP";
  const seguro=u=>/^(https:\/\/|img\/)/.test(u||"")?u:"";

  function tarjeta(p){
    const a=document.querySelector("#catalogo article").cloneNode(true);
    a.dataset.cat=p.categoria.toLowerCase(); a.style.display="";
    const link=a.querySelector("a"), img=a.querySelector("img"), src=seguro(p.foto)||"img/emblema.png";
    link.href=src; img.src=src; img.alt=p.nombre;
    const caja=a.querySelector("h3").parentElement;
    caja.textContent="";
    caja.append(el("p","text-[11px] font-extrabold tracking-[0.16em] text-[var(--honey)]",p.categoria.toUpperCase()),
      el("h3","font-display mt-1.5 text-[21px] font-medium leading-tight",p.nombre));
    if(p.descripcion) caja.append(el("p","mt-2 text-sm leading-relaxed text-[var(--muted)]",p.descripcion));
    if(p.precio!=null) caja.append(el("p","mt-4 text-[15px] font-extrabold text-[var(--brown)]",pesos(p.precio)));
    caja.append(el("div","flex-1"));
    const b=el("button","mt-3 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[var(--mist)] px-4 py-2.5 font-extrabold text-[var(--brown)]","Cotizar");
    b.type="button"; b.dataset.cotizar=p.nombre; caja.append(b);
    return a;
  }

  async function catalogo(){
    const lista=await leer("mc_productos?select=*&visible=is.true&order=orden,creado");
    if(!lista.length) return;
    const nuevas=lista.map(tarjeta), grid=document.querySelector("#catalogo article").parentElement;
    grid.replaceChildren(...nuevas);
    const activo=document.querySelector('[data-filtro][aria-pressed="true"]');
    if(activo) activo.click(); else document.getElementById("conteo").textContent=lista.length+" referencias";
    const sel=document.getElementById("servicio"), propios=new Set([...document.querySelectorAll("#servicios [data-cotizar]")].map(b=>b.dataset.cotizar));
    const antes=sel.value;
    const nombres=["Tapicería / retapizado",...lista.map(p=>p.nombre),...propios,"Otro"];
    sel.replaceChildren(...[...new Set(nombres)].map(n=>{const o=el("option",null,n);o.value=n;return o}));
    if(nombres.includes(antes)) sel.value=antes;
  }

  function incrustar(u){
    let m;
    if(m=u.match(/instagram\.com\/(?:reel|p)\/([\w-]+)/)) return "https://www.instagram.com/reel/"+m[1]+"/embed/";
    if(m=u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/)) return "https://www.youtube-nocookie.com/embed/"+m[1];
    if(m=u.match(/tiktok\.com\/.*\/video\/(\d+)/)) return "https://www.tiktok.com/embed/v2/"+m[1];
    return "";
  }

  async function videos(){
    const lista=await leer("mc_videos?select=*&visible=is.true&order=creado.desc");
    if(!lista.length) return;
    const grid=document.querySelector("#tapiceria figure").parentElement;
    grid.replaceChildren(...lista.filter(v=>seguro(v.url)).map(v=>{
      const f=el("figure"), marco=el("div","overflow-hidden rounded-3xl bg-black/30"), emb=incrustar(v.url);
      let m;
      if(emb){m=el("iframe","block w-full aspect-[9/16]");m.src=emb;m.title=v.titulo;m.loading="lazy";m.allowFullscreen=true;m.style.border="0"}
      else if(/\.(mp4|webm)$/i.test(v.url)){m=el("video","block w-full aspect-[9/16]");m.src=v.url;m.controls=true;m.preload="metadata"}
      else{m=el("a","block p-5 underline","Ver video");m.href=v.url;m.target="_blank";m.rel="noopener"}
      marco.append(m); const c=el("figcaption","mt-2.5 text-[13px] leading-snug"); c.append(el("strong","block",v.titulo)); f.append(marco,c); return f}));
    document.querySelectorAll("#tapiceria p").forEach(p=>p.textContent=p.textContent.replace("Estos videos de otros talleres muestran cómo es un retapizado.","Mira nuestro trabajo en video."));
  }

  async function hoja(){
    const [a]=await leer("mc_ajustes?select=valor&clave=eq.hoja_catalogo");
    if(!a||!seguro(a.valor)) return;
    document.querySelectorAll("#hoja img, #visor img").forEach(i=>i.src=a.valor);
    document.querySelector("#hoja a[download]").href=a.valor;
  }

  window.guardarCliente=d=>fetch(SB.url+"/rest/v1/mc_clientes",{method:"POST",keepalive:true,
    headers:{...cab,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify(d)}).catch(()=>{});
  [catalogo,videos,hoja].forEach(f=>f().catch(e=>console.warn(e)));
})();
