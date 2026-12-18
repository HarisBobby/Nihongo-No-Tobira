/* 日本語の扉 · Service Worker
   Setiap kali merilis update, ganti nilai BUILD di bawah (mis. '2026-12-05.1').
   Perubahan pada file ini membuat browser mengunduh versi baru aplikasi. */
const BUILD='2026-12-05.287';
const WHATSNEW='Sekarang ada tombol bahasa ID/EN di kapsul pojok kanan atas: antarmuka bisa diganti ke bahasa Inggris (launcher, panduan, chat, menu dan isi antarmuka level, TOBIRAPIA, permainan, cerita, Kaiwa, Pintu Panduan, dan Pintu Kaigo; arti kosakata dan isi materi tetap Indonesia). Di TOBIRAPIA, pemain lain tidak lagi kelihatan membeku atau jalan di tempat, lawan oni dibuat lebih mudah, semua harga toko dipotong 50%, dan ada aksesoris baru: mahkota raja, mahkota ratu, mahkota pangeran, tiara putri, serta jubah raja dan ratu di Butik. Sapaan chibi juga berganti jadi Semangat belajarnya ya, 頑張って. Di Kaiwa & Shadowing, kalimat aktif sekarang bergeser sendiri ke bawah video yang tetap menempel, jadi tidak perlu scroll manual dan zoom tetap bisa. Di chat online, ketuk nama teman untuk melihat dia sedang membuka pintu apa. Ada juga Pintu Dialek baru di Pintu Seru: kata standar besar dengan enam ben dialek berwarna — Kansai, Nagoya, Hakata, Tohoku, Hokkaido, dan Okinawa — lengkap dengan pencarian dan saringan daerah. Panduan di launcher juga dibuat lebih jelas: kartu panduannya sekarang menyebut jalur belajar buat yang baru mulai dari 0.';
const CACHE='pbj-'+BUILD;
const CORE=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','icon-maskable-512.png','favicon-32.png','chibi-sambut.webp','pose-trofi.webp','pose-selamat.webp','pose-semangat.webp','chibi-menangis.webp','chibi-selebrasi.webp','chibi-jempol.webp','chibi-senang-bintang.webp','chibi-ngambek.webp','chibi-tidur.webp','chibi-ketakutan.webp','chibi-cowo.webp','chibi-cewe.webp','logo-utama.png','logo-kaigo.png','logo-panduan.png','favicon.ico','favicon-48.png'];

self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(CACHE);
    /* cache:'reload' melewati cache HTTP supaya yang tersimpan benar-benar versi terbaru */
    await Promise.all(CORE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    const ks=await caches.keys();
    await Promise.all(ks.filter(k=>k.startsWith('pbj-')&&k!==CACHE).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message',e=>{
  if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting();
});

self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin!==location.origin)return;           /* GA, dll. tidak dicegat */
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const hit=r.mode==='navigate'?await c.match('index.html'):await c.match(r);
    if(hit)return hit;                              /* cache-first: cepat dan bisa offline */
    try{
      const res=await fetch(r);
      if(res&&res.ok&&res.type==='basic')c.put(r.mode==='navigate'?'index.html':r,res.clone());
      return res;
    }catch(err){
      const fb=await c.match('index.html');
      if(r.mode==='navigate'&&fb)return fb;
      throw err;
    }
  })());
});
