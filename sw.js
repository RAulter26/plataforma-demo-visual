/*
 * Service Worker de la DEMOSTRACIÓN VISUAL de Plataforma Ejecutiva.
 * Lo genera frontend/pwa/plugin.mjs en cada compilación (versión + lista de archivos con su huella SHA-256). No editar en dist-demo.
 *
 * Reglas:
 *  - Solo guarda los archivos estáticos de la lista. Nunca guarda datos escritos por la persona, credenciales ni tokens (no los hay).
 *  - Cada versión vive en su propia caché y se instala COMPLETA o no se instala: nunca se mezclan archivos de dos versiones.
 *  - Una versión nueva espera a que la persona la acepte (mensaje «activar») o a que se cierren todas las ventanas.
 *  - El dominio raulter26.github.io lo comparten otros sitios: solo se tocan cachés con el prefijo propio.
 */
const VERSION = "0.7.0-pwa.1+e115f1b5";
const RECURSOS = [["assets/AuditsPages-CJ_nlDJf.js","4e2a94726c594add4af464ca67bf42f40113eaee4f4a47713764b9123605bdce",29828],["assets/BranchDetailPage-HFdRCBaU.js","e51660586325917b8f167cb94ede57ce4c1d645d9d6e0bf344e836df14e14e81",3521],["assets/CalendarPage-COJLgX4j.js","56a9f2df9409fafbcf60d793ee745e056f65554aa32bdf8387937ae7f917407d",309762],["assets/InventoryPages-CAo-oAgZ.js","19a6a03cc96c9d7d67a7158af3c98bea72de14983c268b3054cc79a7b5f1d445",11397],["assets/ReportsPages-DFGGXu5d.js","9993f3d528a2a659fae7087ac3df689ebe216651114a30660e58be9bec7e85b0",6554],["assets/SalesPages-DlmEVvQS.js","73c35e0de2d71ae12dd3e04a597265b85ce8b7a8ce1366d291ebe3e60215ed15",15840],["assets/analytics-DGsk_zEN.js","7a4bb2f525a059e37be8895ddc452a4d552cedcf93785c10bd007e36cebfb0f3",4032],["assets/catalogo-Db9XvgiZ.js","6583b73bcdcb0ddbd92085e6165f3ce4f3493b9f6ca16ea10e47eafb8cd55e7f",21087],["assets/index-Bl97xVze.css","075dcc2abb61a1d126d9f1a3abbb903bac5eb05c196a66efed6f73f88e1fe5fd",90142],["assets/index-DnhruEfM.js","75a3692468a2368b3ebeaac2d396d6d409f4b4deff3e23cf0a969847a634f7a5",1083519],["assets/inventario-BhXs5H5F.js","2609bc4217870f498fa81b1a2e36878bc7c52a2f4f3df93dffd9d19597315023",1361834],["assets/inventory-DEXr1UPZ.js","159c2c534ac5bb1d556adc54370c513a22e5d79183da77e367b7301142fcbe07",17994],["assets/reports-BY0C8d7u.js","adcc97bbf7de449425f10b52cd96d45e1a2adccb98d9f8eb63fcd3f2fd3cab52",16525],["assets/reports_audits-w1GqW-Kz.js","363a268765b580b17b18af9975f5814a841e851caa4af98b5ebd187d72b2faf6",2669],["assets/router-8ULhHMUv.js","75628404d03dc1fc3aa80dc64c08f0f29d06d36e925ba058014f3b5daff0fa4a",347385],["assets/sales-CAr4gErA.js","8fb1a501d680beea855f634c345d16a662d9156ed25ee7db438766656d672fea",19694],["assets/ventas-CgBBzDe8.js","d2347e198f4ea971e577109eecf3522cf553e6a0983258ecd583bbaecea9d054",8039824],["iconos/apple-touch-icon.png","607e72ce6d06d4b0500f038a42e9c43bbf33a3992228354d8ce86f1018c452b1",24489],["iconos/favicon-32.png","d2970c0ee1a2ad0c4d6fdd97dc97729736a878bea25e158b711afd5fa6f617bb",1850],["iconos/icono-192.png","305b7251c69ce21b0421f6fbc3121da73fea7fef36ef8b1f8d6d77ebc7ae796a",31221],["iconos/icono-512.png","7489002e132af9c4d9ac158c8d3c9c879849ae84534a23cf0cc65de28ebeed33",194558],["iconos/icono.svg","014f4d8e62044d89f6126c91a12f6436839751e3809e9878fa1b7d82039beb2d",1346],["iconos/maskable-192.png","09c33fa2e6ff817f529df08e0dcffb3556c69df37d40d2afd4aa48fd1438aba1",27570],["iconos/maskable-512.png","b3fc2872d7b867b155fc4c1e8e9d137a54d1efeec8da0d9a57f30c5ab35faf19",176813],["index.html","31ad8efd893a24288c481d51c08a3d9351f59c670f22a1059557d7e2c7546801",9283],["manifest.webmanifest","e5e81eec4a1ff8c876d5a0ac35562d953589489a5e6a7445486b612a00555c1c",1608]]; // [ruta, sha256, bytes]
const PREFIJO = "pe-demo-visual:";
const CACHE = PREFIJO + VERSION;
const BASE = new URL("./", self.location.href);
const absoluta = (ruta) => new URL(ruta, BASE).href;
const INICIO = absoluta("index.html");
const CONOCIDOS = new Set(RECURSOS.map(([ruta]) => absoluta(ruta)));
const TOTAL = RECURSOS.reduce((s, r) => s + r[2], 0);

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
  let hecho = 0;
  const cola = [...RECURSOS];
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
      if (conAviso) await avisar({ tipo: "progreso", version: VERSION, fraccion: hecho / TOTAL });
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

self.addEventListener("message", (e) => {
  if (e.data?.tipo === "activar") self.skipWaiting();
  if (e.data?.tipo === "version") e.ports[0]?.postMessage({ version: VERSION });
});
