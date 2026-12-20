/* 日本語の扉 · Service Worker
   Setiap kali merilis update, ganti nilai BUILD di bawah (mis. '2026-12-05.1').
   Perubahan pada file ini membuat browser mengunduh versi baru aplikasi. */
const BUILD='2026-12-05.387';
const WHATSNEW='Baru: alamat aplikasi sendiri nihongonotobira.my.id sekarang boleh diketik di chat, tidak lagi kesensor filter tautan. Baru: ikan di kolam dan sungai TOBIRAPIA sekarang tetap berenang di dalam air, tidak lagi keluar ke darat. Baru: label di atas warga TOBIRAPIA sekarang hanya namanya saja, tanpa nama kegiatan — kegiatannya tetap diceritakan saat kamu ngobrol dengan mereka. Baru: naik wahana Pintu Carnival sekarang bisa bareng pemain lain — pemain online yang sedang naik merry go round, bianglala, jet coaster, atau arung jeram kelihatan di wahananya, kereta dan perahunya ikut terlihat, dan nama pemain yang jalan-jalan di kawasan Carnival terlihat dari lebih jauh. Baru: Bioskop Tobira dan Stasiun Tobira sekarang bisa dimasuki ruangannya dulu — di dalam bioskop ada layar, kursi penonton, dan loket tiket, di dalam stasiun ada papan keberangkatan, gerbang tiket, dan bangku peron. Tombol masuk Pintu Kaiwa dan Shadowing serta Pintu Dialek ada di dalam, musik bangunannya tetap bunyi, keluar kembali ke depan bangunan. Baru: Kebun Kota pindah ke pojok kanan atas sebelah Stasiun Tobira, tanamanmu tetap aman. Baru: kolam koi TOBIRAPIA pindah, satu di tengah Taman Sakura dan satu di sebelah kanan sekolah. Baru: sekarang bisa mancing di tepi Sungai Tobira mana pun di TOBIRAPIA, tidak cuma di titik tertentu. Perbaikan: jalan di jembatan TOBIRAPIA sekarang tampil di atas jembatan, dan naik arung jeram lewat kolong jembatan tampil di bawahnya. Perbaikan: kapsul uang dan HP di TOBIRAPIA tidak kelap-kelip lagi dan logo hatinya selalu tampil. Baru: jadwal warga TOBIRAPIA sekarang diacak — jam berangkat dan pulang tiap orang beda-beda dan berubah tiap hari, tempat main siang dan sore berganti-ganti, dan malam hari sebagian warga masih di luar, ada yang ngelamun lihat bintang di gunung, jadi kota tidak sepi. Baru: masuk bangunan kota yang terhubung ke pintu, musiknya sekarang sama seperti pintu itu — Toko Buku lagu Pintu Cerita, Pagoda Kana lagu Pintu Permainan, Kissaten, Rumah Sakit, Sekolah, Bioskop, dan Stasiun lagu launcher tempat pintu-pintunya berada. Keluar bangunan, musik kota kembali normal. Baru: Kedai Ramen dan Dojo Kuis dirapikan sebaris dengan trotoar dan jalan penghubung ke jalan utama, tidak lagi kehalangan Sungai Tobira. Stamina sekarang dua kali lebih hemat — jalan, bersepeda, duel oni, berkebun, dan naik wahana menguras setengahnya. Baru: warga TOBIRAPIA punya jadwal harian — pagi kerja dan sekolah, siang makan dan main ke Pintu Carnival, sore ke gunung, sungai, dan kebun, malam berendam di onsen lalu pulang. Sapa mereka, dialognya mengikuti kegiatan dan jamnya. Sungai Tobira sekarang mengalir dari pojok barat sampai pojok timur kota: arung jeramnya jauh lebih panjang, kolam koi pindah ke selatan Komplek Tokutei Ginou, dan jalan ke Gerbang Oni sekarang menyeberangi sungai lewat jembatan kayu.';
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
