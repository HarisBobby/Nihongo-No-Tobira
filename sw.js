/* 日本語の扉 · Service Worker
   Setiap kali merilis update, ganti nilai BUILD di bawah (mis. '2026-12-05.1').
   Perubahan pada file ini membuat browser mengunduh versi baru aplikasi. */
const BUILD='2026-12-05.294';
const WHATSNEW='TOBIRAPIA diperluas ke timur: ada Komplek Tokutei Ginou yang rapi seperti perumahan, gedung 16 bidang Tokutei Ginou berderet di sisi jalan komplek dengan halaman dan pagar, tiap gedung desainnya menyesuaikan bidangnya, dari Rumah Sakit Kaigo, hotel Perhotelan, sampai pelabuhan Perikanan. Masuk Rumah Sakit dan ngobrol dengan Dokter Sato dan Suster Aoi, percakapannya terhubung langsung ke Pintu Kaigo. Gedung bidang lain bisa diketuk untuk penjelasan bidangnya, materi belajarnya menyusul. Hewan peliharaan sekarang tampil padat, tidak transparan seperti hologram lagi. Kedai ramen kembali jadi kedai ramen biasa. Sekalian: Game no Tobira punya papan skor di masing-masing game, kartu Install Aplikasi sembunyi di HP yang sudah terinstall, tombol Materi tengah bawah tidak lagi menonjol, dan Struktur Komponen kanji menampilkan semua komponen lengkap sejajar, misalnya 語 menjadi 言 五 口 dan 雑 menjadi 九 木 隹.';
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
