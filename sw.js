/* 日本語の扉 · Service Worker
   Setiap kali merilis update, ganti nilai BUILD di bawah (mis. '2026-12-05.1').
   Perubahan pada file ini membuat browser mengunduh versi baru aplikasi. */
const BUILD='2026-12-05.289';
const WHATSNEW='Perbaikan bahasa Inggris: sekarang mode EN benar-benar berlaku di dalam semua level N5 sampai N1 dan Gabungan, bukan hanya di launcher (arti kosakata dan isi materi tetap Indonesia). Riwayat chat online dan pengumuman sekarang tersimpan di server, jadi tidak hilang lagi setiap server restart, dan pengumuman tampil sebagai teks berjalan satu baris supaya tidak memenuhi tampilan chat. Baru di detail kanji: Struktur Komponen — pohon radikal dan komponen pembentuk kanji untuk semua kanji di bank, lengkap dengan cerita mnemonik; ketuk radikal atau komponennya untuk melihat kanji lain yang memakai komponen yang sama. Papan peringkat: tombol halaman kini menyatu dengan gaya aplikasi dan bisa loncat langsung ke halaman berapa pun. Pintu Dialek bertambah jadi 147 kata, tampil bertahap supaya ringan di HP mana pun, ada kapsul Hafal di samping level kata, dan posisimu tersimpan jadi membuka lagi langsung kembali ke tempat kemarin. Header Kaiwa dan Dialek kini seperti Pintu Panduan: ketuk logonya untuk kembali ke menu utama, dan logo speaker di semua pintu disamakan dengan desain aplikasi. Ada tombol Install Aplikasi di atas Panduan Penggunaan: di Chrome/Android sekali ketuk langsung muncul popup install, di iPhone/iPad muncul petunjuk Share lalu Add to Home Screen.';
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
