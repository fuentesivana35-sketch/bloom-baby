import{K as e,N as d,O as a,U as c,i,n,o,ot as l,r,s,t,u}from"./luz-D4SVwS9g.js";var f=[...e,...c.map(e=>({...e,colores:[``]})),{id:`cosmos`,nombre:`Cosmos (Lola)`,colores:[`blanco`],sinImagen:!0}],p=document.querySelector(`#prueba`);p.className=`prueba`,p.innerHTML=`
  <header class="prueba-cabeza">
    <h1>Prueba de flores</h1>
    <p>A la izquierda el modelo de papel; a la derecha, la imagen del catálogo.</p>
    <label class="deslizador">Apertura de todas <input type="range" min="0" max="100" value="100" data-todas> <output>100%</output></label>
  </header>
  <div class="prueba-rejilla">
    ${f.map(e=>`
    <article class="tarjeta" data-id="${e.id}">
      <div class="prueba-par">
        <div class="prueba-3d" data-vista></div>
        ${e.sinImagen?`<div class="prueba-sin">Sin imagen: no está en el catálogo</div>`:`<img src="./img/flor-${e.id}.webp" alt="${e.nombre} en el catálogo" >`}
      </div>
      <h2>${e.nombre}</h2>
      <label class="deslizador">Apertura <input type="range" min="0" max="100" value="100"> <output>100%</output></label>
      <div class="muestras" role="group" aria-label="Colores">
        ${e.colores.filter(Boolean).map((e,d)=>`<button type="button" class="muestra" data-color="${e}" aria-pressed="${d===0}" style="--c:${l[e]}"><span class="solo-lector">${e}</span></button>`).join(``)}
      </div>
    </article>`).join(``)}
  </div>`;var m=360,h=new u({antialias:!0,alpha:!0,preserveDrawingBuffer:!0});h.setSize(m,m),h.shadowMap.enabled=!0,h.shadowMap.type=1;var g=f.map(e=>{let c=p.querySelector(`[data-id="${e.id}"]`),l=document.createElement(`canvas`);l.width=l.height=m,c.querySelector(`[data-vista]`).append(l);let u=new d;t(u,{alcance:2.5,mapa:512});let f=new a(28,1,.1,50),h=i.has(e.id);f.position.set(0,0,h?4.6:4.2*Math.max(.75,r[e.id]+.12));let g=e.id===`tulipan`?.5:0;f.position.y=g,f.lookAt(0,g,0);let v=n(20);v.position.z=-1,u.add(v);let y={f:e,art:c,escena:u,camara:f,ctx:l.getContext(`2d`),color:e.colores[0],apertura:1,sucia:!0},b=()=>{y.planta&&(u.remove(y.planta),y.planta.userData.soltar()),y.planta=o(e.id,y.color,y.apertura),h||(y.planta.rotation.x=s(e.id)),u.add(y.planta),y.sucia=!0};y.armar=b,b();let x=c.querySelector(`input`);return x.addEventListener(`input`,()=>_(y,x.value)),c.querySelectorAll(`.muestra`).forEach(e=>e.addEventListener(`click`,()=>{y.color=e.dataset.color,c.querySelectorAll(`.muestra`).forEach(d=>d.setAttribute(`aria-pressed`,d===e)),b()})),y});function _(e,d){e.apertura=d/100,e.planta.userData.abrir(e.apertura),e.art.querySelector(`input`).value=d,e.art.querySelector(`output`).textContent=`${d}%`,e.sucia=!0}var v=p.querySelector(`[data-todas]`);function y(){for(let e of g)e.sucia&&(e.sucia=!1,h.render(e.escena,e.camara),e.ctx.clearRect(0,0,m,m),e.ctx.drawImage(h.domElement,0,0,m,m));requestAnimationFrame(y)}v.addEventListener(`input`,()=>{v.nextElementSibling.textContent=`${v.value}%`,g.forEach(e=>_(e,v.value))}),y(),window.__prueba={fijarTodas:e=>g.forEach(d=>_(d,e))};