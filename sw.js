/* 日本語の扉 · Service Worker
   Setiap kali merilis update, ganti nilai BUILD di bawah (mis. '2026-12-05.1').
   Perubahan pada file ini membuat browser mengunduh versi baru aplikasi. */
const BUILD='2026-12-05.377';
const WHATSNEW='Baru: jadwal warga TOBIRAPIA sekarang diacak — jam berangkat dan pulang tiap orang beda-beda dan berubah tiap hari, tempat main siang dan sore berganti-ganti, dan malam hari sebagian warga masih di luar, ada yang ngelamun lihat bintang di gunung, jadi kota tidak sepi. Baru: masuk bangunan kota yang terhubung ke pintu, musiknya sekarang sama seperti pintu itu — Toko Buku lagu Pintu Cerita, Pagoda Kana lagu Pintu Permainan, Kissaten, Rumah Sakit, Sekolah, Bioskop, dan Stasiun lagu launcher tempat pintu-pintunya berada. Keluar bangunan, musik kota kembali normal. Baru: Kedai Ramen dan Dojo Kuis dirapikan sebaris dengan trotoar dan jalan penghubung ke jalan utama, tidak lagi kehalangan Sungai Tobira. Stamina sekarang dua kali lebih hemat — jalan, bersepeda, duel oni, berkebun, dan naik wahana menguras setengahnya. Baru: warga TOBIRAPIA punya jadwal harian — pagi kerja dan sekolah, siang makan dan main ke Pintu Carnival, sore ke gunung, sungai, dan kebun, malam berendam di onsen lalu pulang. Sapa mereka, dialognya mengikuti kegiatan dan jamnya. Sungai Tobira sekarang mengalir dari pojok barat sampai pojok timur kota: arung jeramnya jauh lebih panjang, kolam koi pindah ke selatan Komplek Tokutei Ginou, dan jalan ke Gerbang Oni sekarang menyeberangi sungai lewat jembatan kayu.';
const CACHE='pbj-'+BUILD;
const CORE=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','icon-maskable-512.png','favicon-32.png','chibi-sambut.webp','pose-trofi.webp','pose-selamat.webp','pose-semangat.webp','chibi-menangis.webp','chibi-selebrasi.webp','chibi-jempol.webp','chibi-senang-bintang.webp','chibi-ngambek.webp','chibi-tidur.webp','chibi-ketakutan.webp','chibi-cowo.webp','chibi-cewe.webp','logo-utama.png','logo-kaigo.png','logo-panduan.png','favicon.ico','favicon-48.png','musik-carnival.mp3'];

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
