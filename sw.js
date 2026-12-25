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
const VERSION = "0.7.0-pwa.1+65aaaccd";
const RECURSOS = [["assets/AuditsPages-CFnyb5pM.js","2f0be8e5737472eeb2bcc9357fcdec21732faeeed0943d0fef423be0399b47e0",29828],["assets/BranchDetailPage-CVIXQMun.js","12e2ada9b6ffa28f2e3f0b8aacc732fe7248a4f315a50468e1ee8f900fe42c60",3521],["assets/CalendarPage-B4CHg17B.js","f3d4e0df09f58ab357cb991920d7760fa02db28b9c8f864d3677b710f55e2227",309834],["assets/InventoryPages-gNoERK58.js","55426332551dabc42d586cdef2ea181f19fa6f94a7d7048764ec3f7759e4c921",11397],["assets/ReportsPages-DjUc-_hr.js","6bdd03e437428265ce21e6b054aa60598dca2b37ab98fc237862e4f1d1df1834",6554],["assets/SalesPages-DbO5jYoU.js","b3392a8095850edf2ec3edc8506a33f9e184984e4ef9ccf1081fbf9768b19ac5",15840],["assets/analytics-D_glI0uZ.js","462301f69c6cebb1631a48365a13a3a7e4fac06917b3da22b4abb3e79bd003e1",4032],["assets/catalogo-Db9XvgiZ.js","6583b73bcdcb0ddbd92085e6165f3ce4f3493b9f6ca16ea10e47eafb8cd55e7f",21087],["assets/index-BpoTDoSl.css","c54a11fb2419dc50bd79692833916a4dbf926506336d5cc36d4211bbd027c78d",90594],["assets/index-CASX7sTu.js","497769c93d8a9fd6b0460d73a091ff79b537d2c3a72ab5773a5fa673ca0ed105",1083939],["assets/inventario-BhXs5H5F.js","2609bc4217870f498fa81b1a2e36878bc7c52a2f4f3df93dffd9d19597315023",1361834],["assets/inventory-dXczHrvh.js","6e50477a3705d591f650d76cf317a9a0e6324c96257eaa0b7b780fe02855c846",17994],["assets/reports-DjOoGBLE.js","eb729b8bf0c869b7c5f4ec0b2941fd9139be7115a93dd8e72fd2b383527289a7",16525],["assets/reports_audits-DqV4Ipiw.js","8abbb9ba7ddd673d3e2d187973bfd8d82aedff8cbbbf90d3155eb420189f7d00",2669],["assets/router-CyF68FES.js","5d435ede5875b066d3559db69c8747350b2500332388af767313d4438a833533",347385],["assets/sales-A32Yzfr7.js","df5cd04612289d3d8a018f00d9eff2cee445834910c519275c694fbe6869d3e8",19694],["assets/ventas-CgBBzDe8.js","d2347e198f4ea971e577109eecf3522cf553e6a0983258ecd583bbaecea9d054",8039824],["iconos/apple-touch-icon.png","607e72ce6d06d4b0500f038a42e9c43bbf33a3992228354d8ce86f1018c452b1",24489],["iconos/favicon-32.png","d2970c0ee1a2ad0c4d6fdd97dc97729736a878bea25e158b711afd5fa6f617bb",1850],["iconos/icono-192.png","305b7251c69ce21b0421f6fbc3121da73fea7fef36ef8b1f8d6d77ebc7ae796a",31221],["iconos/icono-512.png","7489002e132af9c4d9ac158c8d3c9c879849ae84534a23cf0cc65de28ebeed33",194558],["iconos/icono.svg","014f4d8e62044d89f6126c91a12f6436839751e3809e9878fa1b7d82039beb2d",1346],["iconos/maskable-192.png","09c33fa2e6ff817f529df08e0dcffb3556c69df37d40d2afd4aa48fd1438aba1",27570],["iconos/maskable-512.png","b3fc2872d7b867b155fc4c1e8e9d137a54d1efeec8da0d9a57f30c5ab35faf19",176813],["index.html","eeb8e8ebacdc7573af76e0b42ed82d6797ee65dff8e1439f0ce3421c828e0154",9283],["manifest.webmanifest","e5e81eec4a1ff8c876d5a0ac35562d953589489a5e6a7445486b612a00555c1c",1608]]; // [ruta, sha256, bytes]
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
