---
title: RoadAI
summary: "Aeroport va mehmonxona o‘rtasidagi transferlar uchun dispetcherlik tizimi: haydovchi ilovasi, jonli xaritali operator paneli va qog‘oz voucherlarni o‘qiydigan AI. Demoga tayyor, pilot uchun birinchi kompaniya izlanmoqda."
order: 3
featured: false
stats: [["945", "avtomatik test va tekshiruv"], ["5 s", "tizim ilovani to‘xtatgach, kuzatuvning tiklanish vaqti (haqiqiy telefon)"]]
tags: [FastAPI, Flutter, React, PostgreSQL]
repo: https://github.com/diyor-ai/roadai-case-study
repoLabel: Loyiha tahlili (ilova kodi yopiq)
---
<figure class="video-fig video-fig--capped">
<video controls preload="none" playsinline width="1280" height="720" poster="/media/roadai-demo-poster.webp" aria-label="RoadAI demosi: haydovchi ilovasida voucher surati, safar va yetkazib berish, keyin operator paneli va jonli xarita">
<source src="/media/roadai-demo.mp4" type="video/mp4">
</video>
<figcaption>Demo video, 2 daqiqa 32 soniya, turkcha yozuvlar bilan, ovozsiz.</figcaption>
</figure>

Ilova va panel turk tilida. Bu yerda ko‘rsatilgan kompaniya va barcha ma’lumotlar uydirma.

## Muammo
Turkiya sohilidagi transfer kompaniyalari yo‘lovchilarni aeroportlar va mehmonxonalar o‘rtasida tashiydi. Har kuni uchta narsa qiynaydi:

- **Qog‘oz voucherlar.** Haydovchilar yo‘lovchi ismi, mehmonxona va telefonni yo‘lda qo‘lda qayta yozadi.
- **Yetkazib berish isboti yo‘q.** "Yetkazildi" degani qayd emas, shunchaki telefon qo‘ng‘irog‘i.
- **Kuzatuvsiz mashinalar.** Kompaniya ish vaqtidan tashqari mashina qayerda bo‘lganini bila olmaydi.

## Nima qurdim
- **Haydovchi ilovasi** (Flutter, Android): voucher surati, safarlar, navigatsiya, yetkazib berish va yo‘lovchi kelmaganini belgilash, shuningdek, oflayn navbatli fon kuzatuvi.
- **Operator paneli** (React 19): safarlar, mashinalar, haydovchilar va WebSocket orqali yangilanadigan jonli Leaflet xaritasi.
- **Backend** (FastAPI): PostgreSQL’da, PostGIS image’i bilan.
- **Voucher o‘qish** (Claude Haiku 4.5): model suratdan uchta maydonni o‘qiydi: yo‘lovchi ismi, mehmonxona va telefon. Unga hech qachon taxmin qilmaslik, buning o‘rniga `null` qaytarish buyurilgan.

![Operator paneli: xaritada to‘rtta mashina, bitta ochiq oyna va mashinalar ro‘yxati](./dashboard-live-map.webp)
*Jonli xarita: oxirgi signal, joylashuv qancha oldin olingani va faol safar.*

**AI taklif qiladi, haydovchi hal qiladi.** Haydovchi uchta maydonni tasdiqlamaguncha safar yaratilmaydi.

![Haydovchi ilovasidagi tekshirish ekrani: yo‘lovchi ismi, mehmonxona va telefon to‘ldirilgan, tasdiqlash tugmasi bor](./app-voucher-review.webp)
*AI uchta maydonni to‘ldiradi; safar yaratilishidan oldin haydovchi ularni tekshiradi.*

Voucher o‘qishni o‘zim tayyorlagan 40 ta sintetik voucherda sinadim; katta-kichik harf va diakritik belgilar hisobga olinmadi:

| Yo‘lovchi ismi | Mehmonxona | Telefon | Mediana vaqt |
|---|---|---|---|
| 39/40 | 40/40 | 40/40 | 2.3 s |

Buni yuqori chegara deb qabul qiling. Haqiqiy voucherlar hali sinalmagan.

Yetkazib berish — telefon qo‘ng‘irog‘i emas, qayd. Server manzilgacha bo‘lgan masofani saqlaydi va shubhali masofani operator uchun belgilaydi, lekin joylashuv yetkazib berishni hech qachon to‘xtatib qo‘ymaydi. Ma’lumotlar bazasi triggerlari yopilgan safarlarni o‘zgartirishga yo‘l qo‘ymaydi.

![Haydovchi ilovasi: yakunlangan safar va manzilgacha bo‘lgan masofa](./app-trip-delivered.webp)
*Yakunlangan safar va manzilgacha bo‘lgan masofa.*

![Operator paneli: safarlar jadvali ustida bugungi safarlar soni](./dashboard-trips-today.webp)
*Bugungi sonlar va safarlar ro‘yxati.*

## Eng qiyin qismi: GPS’ni o‘chirib qo‘yadigan telefon
Haqiqiy Xiaomi/Redmi telefonidagi (HyperOS, Android 16) birinchi tungi sinov yaxshi ko‘rindi: ilova ishlab turdi. Lekin u deyarli hech narsa yozib olmagan edi.

Sababini telefonning o‘z loglari ko‘rsatdi. Telefon qimirlamay yotganida quvvat boshqaruvi GPS’ni taxminan 6 soatga o‘chirib qo‘ygan. Ilovam joylashuvni so‘ragan, ololmagan va heartbeat signalini indamay o‘tkazib yuborgan.

Uchta narsani o‘zgartirdim:

- Heartbeat uchun endi yangi GPS joylashuvi shart emas. U oxirgi ma’lum joylashuvni **qancha oldin olingani bilan birga** yuborishi mumkin.
- Har bir signal yuborilishidan oldin telefondagi navbatga yoziladi.
- Server bilan aloqa bo‘lmasa ham, kuzatuv darhol boshlanadi.

Haqiqiy telefondagi natijalar, ikki sinov tuni va ularga yondosh kunlar davomida:

| Tekshiruv | Natija |
|---|---|
| Heartbeat | taxminan har 5 daqiqada; eng uzun tanaffus ikkinchi tunda 5 daqiqa 41 soniya |
| Tizim ilovani to‘xtatgandan keyin | 5 s ichida tiklandi |
| Telefon qayta yuklangandan keyin | taxminan 95 s ichida, ilovani ochmasdan tiklandi |
| Server bilan aloqa yo‘q | 85 ta oflayn signal keyinroq asl vaqti bilan yetkazildi |

Batareya optimizatsiyasi kuzatuvni to‘xtatib qo‘yishi mumkin bo‘lsa, ilova haydovchini ogohlantiradi ham.

![Haydovchi ilovasi: batareya optimizatsiyasi haqida qizil ogohlantirish va batareya sozlamalarini ochish tugmasi](./app-battery-warning.webp)
*Batareya optimizatsiyasi kuzatuvni to‘xtatib qo‘yishi mumkin bo‘lsa, ilova ogohlantiradi.*

Bitta cheklov qoladi: kimdir ilovani majburan to‘xtatsa, Android uni qayta ishga tushirmaydi. Jimlikni server payqashi kerak; bu ogohlantirish hali qurilmagan.

## Qanday ishladim
RoadAI’ni 2026-yil 15-sentabrdan 25-dekabrgacha yolg‘iz o‘zim, AI dasturlash agentlarini (Claude Code) boshqarib qurdim. Kodning ko‘p qismini agentlar yozgan. Texnik topshiriqlar, qabul qilish mezonlari, dizayn qarorlari va haqiqiy telefondagi sinovlar menga tegishli. Har bir o‘zgarishni dalil bilan tekshirdim: test natijalari, ma’lumotlar bazasidagi qatorlar va telefon loglari.

**945 ta avtomatik test va tekshiruv** muvaffaqiyatli o‘tadi:

- haqiqiy PostgreSQL bazasida 22 ta skriptdagi 679 ta backend tekshiruvi
- 190 ta haydovchi ilovasi testi
- 76 ta panel testi

## Hozirgi holati
RoadAI **demoga tayyor, pilot uchun birinchi kompaniya izlanmoqda**. U hali haqiqiy avtoparkda ishlamagan va pilotga ham hali tayyor emas. Pilotdan oldin quyidagilar kerak:

- kuzatuvdagi oxirgi o‘zgarishlarni haqiqiy telefonda sinash
- telefon signal yubormay qo‘yganda ogohlantirish
- Turkiyaning shaxsiy ma’lumotlarni himoya qilish qonuni KVKK bo‘yicha hujjatlar
- reliz uchun imzolash kaliti
- real foydalanish uchun hosting

## Saboqlar
- Qurishdan oldin ko‘proq mijozlar bilan gaplashish kerak. Kod eng tez bitadigan qismi edi.
- Birinchi haftadanoq maqsadli telefonda sinash kerak. Emulyator GPS muammosini biror marta ham ko‘rsatmadi.

So‘rov bo‘yicha demo: hi@diyor.dev

Xarita ma’lumotlari © OpenStreetMap ishtirokchilari.
