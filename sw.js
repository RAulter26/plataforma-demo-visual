/*
 * Service Worker de la DEMOSTRACIÓN VISUAL de Plataforma Ejecutiva.
 * Lo genera frontend/pwa/plugin.mjs en cada compilación (versión + lista de archivos con su huella SHA-256). No editar en dist-demo.
 *
 * Reglas:
 *  - Solo guarda los archivos estáticos de la lista. Nunca guarda datos escritos por la persona, credenciales ni tokens (no los hay).
 *  - Cada versión vive en su propia caché y se instala COMPLETA o no se instala: nunca se mezclan archivos de dos versiones.
 *  - Las pantallas de escritorio (cuarto dato = 1) solo se guardan en equipos cuya pantalla puede mostrarlas: la página lo pide con
 *    el mensaje «amplia» y queda anotado en la caché, de modo que las versiones siguientes ya las incluyen antes de activarse.
 *  - Una versión nueva espera a que la persona la acepte (mensaje «activar») o a que se cierren todas las ventanas.
 *  - El dominio raulter26.github.io lo comparten otros sitios: solo se tocan cachés con el prefijo propio.
 */
const VERSION = "0.7.0-pwa.3+6d3dbc68";
const RECURSOS = [["assets/AjustesMovil-DTRHoCGd.js","0514df640202614a7c2c89a2ada13ee8ffc5da8301e96314949985ebbad32d2a",14220],["assets/AsistenteMovil-CNzGX5xM.js","75fed0865fa5e65fc2ba9557919a44095198eb5b6072c4ba6c1867adaab23cab",21519],["assets/AssistantPage-DG2TUBvI.js","e49e112e7989fdb6158af17cb63cd29b165d8c0acef83466764769f202a6ee96",22991,1],["assets/AuditoriaMovil-Dmyh4I1G.js","9b2a1eaa32c14c4d4dc175b3f98d233446058b7de0271132d382de54f6ac6d3d",11869],["assets/AuditsPages-CfANONO8.js","a5022ffaea9505091cc762c7db17d1c1e669cd964197917e4c269ce25eb8cbe9",17988,1],["assets/BranchCards-OYwSNdN0.js","c2349e4ccc48ef46940ed825e4510dff28bf796cb7da30c69f60ef2c3a96eefb",8969],["assets/BranchDetailPage-Baof13cI.js","27b88d3271954e8c7000597631598219b3f5de9594510202b30f15c5db934fbc",2293,1],["assets/CalendarPage-D_-uJJj_.js","dce1654e9f0ffad6904907c469f2d72f4d5d79635478fe0f00a691ad3b76be4f",300289,1],["assets/CalendarioMovil-NnbPL20p.js","c3995422ae45779ec75281b6de4c89ed0d4455b9bf352888f993350483e74e24",20836],["assets/Chart-DzqOUDhQ.js","ee89aeb08b6955d359872f4348d6c4118fffdbe7c5185b7e34376279dcb911eb",557844,1],["assets/ConfigPages-DKYZ4_IO.js","093d014c1858f732d46e4678026d0c43ef896a5c374c8e4dd1ea1afa292e2c7f",4653,1],["assets/Core-C0bNjHUy.js","7edacd2437128d8ed5466d118d4efdce6a367f2c1727c3a8819abbb5382b48c5",2400],["assets/DashboardPage-DBFld7Pj.js","1c854880b4d0742385aaff70a49a54600265a18aaff9d41cc177591480fbf0f0",32027,1],["assets/DetalleAuditoria-BgF023o7.js","cbdb22a6076b322721d7203d30ecae62ba3ae4362d6e87af2c01af3e3ca4e23a",17099],["assets/Fijo-Caf4B1Jt.js","df26355088aa74856f1fbf97d85f54605118d2c21ff6cdb3d689d14f7a9e89dc",629],["assets/InicioMovil-BLjbhyZQ.js","dc3c3b5bdcaf444d36d5fea8c98fde80f0680220dca9306564f9acf2cc92667e",11390],["assets/InventarioMovil-CdqvTaXj.js","98e99c40ce805040df5b3018f899b9d415cae780661003ade04a695dd9995be9",10838],["assets/InventoryPages-BD0npfBg.js","bae7f6b3f007843a2085a0659ebac1ff92f5e62d4d9bdcb63a53de82973ead0a",11407,1],["assets/MapaViajes-CMVzUMzL.js","4d8e34acac6bb8c1eb6284a0ca17203cffe4aa1132792bcd19f919e7ae6e55e3",4849],["assets/PeriodoMovil-Dwah-jBT.js","63625c6a15ba20302b6b7776cf679bc6673851e6e3c1548395ae1ae83ff9e61d",4331],["assets/ProfilePage-CoDtz9tO.js","8eb8273213d6136f21c8f440d746f7f4a8b3305edf61a7f42584dea9e83c56c9",3623,1],["assets/ReportesMovil--xsJxRst.js","777dfc451c9857af8604519c811a9ba124ff99b74b77b31568d4c3c955003924",4826],["assets/ReportsPages-C1anrLlN.js","b81338a67c636bb2708ea560e72c1fd3a8142e00ee40b92ed6c225827e3b8352",5691,1],["assets/SalesPages-gaNqe_-G.js","40a720676e423ddc5d091fc9b4f1a278fceb9e096d9ed56a5a25d8f3207e13c0",15809,1],["assets/SedeMovil-CzQdq75m.js","ce39a88934bd8882d55c99ffe19d8d489ca4e2b83b36d4b7c615826b8f8bc287",1983],["assets/UsersPages-M5wgItLg.js","bff015960aaaead0afb5700cac6f808a177735eade57dc3ee6e1e196ae79890d",6437,1],["assets/VentasMovil-Bz2PWnO9.js","8dad269e1390bb3d4df31edce4d69954d712fabe697a51a4ccc5a9706473da3a",16093],["assets/acceso-BRX5m57S.js","c9d666342be4a462d37978d366839a35f23a4e6a4f66c6d7d2e7c56b50330900",4033],["assets/actividad-rwgiSH1A.js","cb756376e615985d81d61b026a755efad21de60523a6971b5a14054dae584607",168],["assets/analytics-D8J71mOW.js","c9e9a3e40df474068ba58a5c51b148451cd635a65fb0916896ab32ea952ede8e",4035],["assets/car-1BjdgNb8.js","b4355f494024d09e10358819fbd9230e8252d35a5444e94f59a5fa6dac6d70bb",437],["assets/catalogo-Db9XvgiZ.js","6583b73bcdcb0ddbd92085e6165f3ce4f3493b9f6ca16ea10e47eafb8cd55e7f",21087],["assets/chevron-left-BHidHZL1.js","1da6c851f076a045a7d142e0669663e1ec65404001960b5bea119460179c02b3",160],["assets/compacto-q8DHB2tq.js","c8267bcab70abd2e012d849c7ec60314cbae44cbf28aab0f70bfa84f78ed6b81",619868],["assets/fechas-Bxe2egpe.js","9daff879a82071e038e7bf7a466327413c17e90aa7e95569b870db7fc46d0dcb",1481],["assets/formulario-142ex23E.js","7b12e9c41d174e8107202d2726f4ebee864362945e98a06dd36744e508c2999b",3467],["assets/funnel-pOgci5VB.js","312b0d649f2fa6c0e0481ac18a6d0275792587072332b1e82b261167c4ec0451",305],["assets/index-CDe1zx8W.js","fbdd6d402224b733f8cc53ed14e1c38a40b08a692577bd255831e25a78c1d039",461179],["assets/index-D2LmpY02.css","b35564c2db1961a44a7328360fdf0ce8f1deb17cea9040710267fae6feaf7e7b",120679],["assets/inventory-qxA1XF7U.js","efbce77e5fd132ce5f6531cff9d26c18ad05235ae8a9fc34c4bdb85554bc1723",17994],["assets/links-O9JbEAEA.js","622121c7be0f3d8f26bc89ffe270188f7ca03182645a9d1e7f873fe82b9cbd9c",702],["assets/paleta-B6wDTMfu.js","ac6cc348f5928a45d1097476ed6faddb497f8d5e8d29f2f33ee1f153c40cacbb",111],["assets/permisos-3i719lsq.js","66026466fc654f04befd058fb94dc084e80ce8ef47114a2e15be03a81ea7a79c",1526],["assets/plane-MCWcP_QK.js","9283fc9e0e49329d0208286532c73636e365170890572e6898f9c44dfaeabc02",335],["assets/plus-BDMV5lev.js","151746970fe4c6728ab65f1f39e299bc2ddaa6942c96baf82431d28386dd1d42",183],["assets/reporte-CPQ_mXp7.js","453c968f58404c78653b255edcb60719eeb987d13db40abef519cda5aff0d3ea",1206],["assets/reports-B79x22vQ.js","4b5e02ec6945ad55f084bf475f25a128238cd39eff68e2a192ceebe676115a6b",16525],["assets/reports_audits-Bcit_UyZ.js","f5af9d274b4f5c180ca833fe93c64ca4dd77268ca4534d91ae06af4277b386c4",2669],["assets/rotate-ccw-clock-CviZKQ8I.js","55a719155281adc900e9ad25e60de00c60bdc383df320c94a5d087882ca62a3d",296],["assets/router-DykzCkME.js","ec83a4227a85984d5daab9ea72337b16a56ec5c5fcaa0fe4e5eed398fcf20acb",352782],["assets/sales-DOUp5-4u.js","ccdab36cca9f6d83009a7b0f6177a762b631338964fac0e4e3414b48de80dcec",19694],["assets/sede-DjuBbPZO.js","ff5cb69c2fca2c30229753e8e8288deb956711faffea3b74bb42687fd043d623",1433],["assets/sedes-3vfO3vho.js","2055fbc6dfb3a1263ff57a5fa63c20044c79822bc3cc786c9db8ef420baa6de6",635],["assets/servicio-CJDe1A3T.js","1b8707e962d0734b17d3c118102a8f08f878d9b9100a14ea8a2ab295adfca368",6223],["assets/star-Bi5j9d_h.js","91b7046e625c5f095db01ddcaa129f7f9ec4ea179e9b37e7a290542bfdaa91fb",502],["assets/status-AORusdMS.js","c203337cc414333e08967435be601f1abd0d35d5c14b95752d28b185ba71529c",1007],["assets/undo-2-DCNfVGXb.js","a9b079c1d785230802cdf7322b68ce8c3e38d86d2ef531d27c9d005493cfe3d4",452,1],["iconos/apple-touch-icon.png","607e72ce6d06d4b0500f038a42e9c43bbf33a3992228354d8ce86f1018c452b1",24489],["iconos/favicon-32.png","d2970c0ee1a2ad0c4d6fdd97dc97729736a878bea25e158b711afd5fa6f617bb",1850],["iconos/icono-192.png","305b7251c69ce21b0421f6fbc3121da73fea7fef36ef8b1f8d6d77ebc7ae796a",31221],["iconos/icono.svg","014f4d8e62044d89f6126c91a12f6436839751e3809e9878fa1b7d82039beb2d",1346],["iconos/maskable-192.png","09c33fa2e6ff817f529df08e0dcffb3556c69df37d40d2afd4aa48fd1438aba1",27570],["index.html","e61dd8eed7e616e5bfe3e4734d83ca462cc42cfc5d20accbe1ffb58ba215b37c",9319],["manifest.webmanifest","e5e81eec4a1ff8c876d5a0ac35562d953589489a5e6a7445486b612a00555c1c",1608]]; // [ruta, sha256, bytes, solo pantalla ancha]
const PREFIJO = "pe-demo-visual:";
const CACHE = PREFIJO + VERSION;
const BASE = new URL("./", self.location.href);
const absoluta = (ruta) => new URL(ruta, BASE).href;
const INICIO = absoluta("index.html");
const CONOCIDOS = new Set(RECURSOS.map(([ruta]) => absoluta(ruta)));
const AMPLIOS = new Set(RECURSOS.filter((r) => r[3]).map(([ruta]) => absoluta(ruta)));
const MARCA = absoluta("__pantalla-ancha");

async function huella(buffer) {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", buffer));
  return Array.from(h, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function avisar(mensaje) {
  for (const c of await self.clients.matchAll({ type: "window", includeUncontrolled: true })) c.postMessage(mensaje);
}

const espera = (ms) => new Promise((r) => setTimeout(r, ms));

/** Descarga un archivo y comprueba su huella. Reintenta ante cortes y ante copias antiguas de la red de distribución. */
async function descargar(url, sha) {
  let ultimo;
  for (let intento = 0; intento < 3; intento++) {
    if (intento) await espera(intento * 1200);
    try {
      const r = await fetch(url, { cache: intento ? "reload" : "default", credentials: "same-origin" });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const cuerpo = await r.arrayBuffer();
      if ((await huella(cuerpo)) !== sha) throw new Error("la huella no coincide");
      return { cuerpo, tipo: r.headers.get("Content-Type") || "application/octet-stream" };
    } catch (e) {
      ultimo = e;
    }
  }
  throw new Error(`No se pudo guardar ${url}: ${ultimo && ultimo.message}`);
}

/** Llena la caché de esta versión. Es reanudable: lo ya guardado no se vuelve a bajar y lo que no cambió se copia de la versión anterior. */
async function completar(conAviso) {
  const destino = await caches.open(CACHE);
  const anteriores = (await caches.keys()).filter((n) => n.startsWith(PREFIJO) && n !== CACHE);
  let amplia = Boolean(await destino.match(MARCA));
  for (const n of anteriores) amplia ||= Boolean(await (await caches.open(n)).match(MARCA));
  if (amplia) await destino.put(MARCA, new Response("1"));
  let hecho = 0;
  const cola = RECURSOS.filter((r) => amplia || !r[3]);
  const total = cola.reduce((s, r) => s + r[2], 0);
  const trabajador = async () => {
    for (let r = cola.shift(); r; r = cola.shift()) {
      const [ruta, sha, bytes] = r;
      const url = absoluta(ruta);
      if (!(await destino.match(url, { ignoreVary: true }))) {
        let listo = null;
        for (const n of anteriores) {
          const previa = await (await caches.open(n)).match(url, { ignoreVary: true });
          if (!previa) continue;
          const cuerpo = await previa.arrayBuffer();
          if ((await huella(cuerpo)) === sha) {
            listo = { cuerpo, tipo: previa.headers.get("Content-Type") || "application/octet-stream" };
            break;
          }
        }
        listo ??= await descargar(url, sha);
        await destino.put(url, new Response(listo.cuerpo, { headers: { "Content-Type": listo.tipo } }));
      }
      hecho += bytes;
      if (conAviso) await avisar({ tipo: "progreso", version: VERSION, fraccion: hecho / total });
    }
  };
  await Promise.all([trabajador(), trabajador(), trabajador(), trabajador()]);
}

self.addEventListener("install", (e) => e.waitUntil(completar(true)));

self.addEventListener("activate", (e) => {
  e.waitUntil(
    (async () => {
      for (const n of await caches.keys()) if (n.startsWith(PREFIJO) && n !== CACHE) await caches.delete(n);
      await self.clients.claim();
    })(),
  );
});

let reparando = null;
async function responder(e, url) {
  const guardado = await (await caches.open(CACHE)).match(url, { ignoreVary: true });
  if (guardado) return guardado;
  if (AMPLIOS.has(url) && !(await (await caches.open(CACHE)).match(MARCA))) return fetch(e.request);
  // El sistema pudo liberar espacio y borrar la caché: se atiende desde la red y se repone en segundo plano.
  reparando ??= completar(false).catch(() => undefined).finally(() => (reparando = null));
  e.waitUntil(reparando);
  return fetch(e.request);
}

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== BASE.origin || !url.pathname.startsWith(BASE.pathname)) return;
  url.search = "";
  url.hash = "";
  if (e.request.mode === "navigate") {
    if (url.href === BASE.href || url.href === INICIO) e.respondWith(responder(e, INICIO));
    return;
  }
  if (CONOCIDOS.has(url.href)) e.respondWith(responder(e, url.href));
});

/** La página avisa de que este equipo puede mostrar las pantallas de escritorio: se completan y se responde cuando están todas. */
async function ampliar(puerto) {
  try {
    await (await caches.open(CACHE)).put(MARCA, new Response("1"));
    await completar(true);
    puerto?.postMessage({ lista: true });
  } catch {
    puerto?.postMessage({ lista: false });
  }
}

self.addEventListener("message", (e) => {
  if (e.data?.tipo === "amplia") e.waitUntil(ampliar(e.ports[0]));
  if (e.data?.tipo === "activar") self.skipWaiting();
  if (e.data?.tipo === "version") e.ports[0]?.postMessage({ version: VERSION });
});
