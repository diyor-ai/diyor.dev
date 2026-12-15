---
title: Support RAG eval — ko‘p tilli yordam markazi boti (to‘qima do‘kon)
summary: "To‘qima do‘konning 25 ta yordam sahifasi asosidagina ingliz, rus yoki o‘zbek tilidagi savollarga javob berish, manbalarini ko‘rsatish va javob topilmasa rad etish uchun mo‘ljallangan qo‘llab-quvvatlash boti. Oldindan ro‘yxatdan o‘tkazilgan baholash: 30 tadan 18 ta to‘g‘ri javob; doiradan tashqaridagi 10 ta savolning barchasi rad etildi, biroq javobi bor 10 ta savol ham rad etildi."
order: 3
stats: [["18/30", "to‘g‘ri javob"], ["23/30", "to‘g‘ri sahifa top-5 ichida"]]
tags: [Python, FastAPI, multilingual-e5, BM25 + RRF, Claude API, pytest + CI]
repo: https://github.com/diyor-ai/support-rag-eval
---
> **To‘qima kompaniya, namunaviy ma’lumotlar.** Kettlewick Home, uning qoidalari va barcha 25 ta yordam sahifasi o‘ylab topilgan.

## Bu nima
Uy-ro‘zg‘or buyumlari sotadigan to‘qima Kettlewick Home do‘koni uchun retrieval-augmented qo‘llab-quvvatlash boti. Mijozlar ingliz, rus yoki o‘zbek tilida so‘raydi; yordam sahifalari ingliz tilida. Bot faqat shu 25 ta sahifa asosida javob berish, foydalangan sahifalariga havola qilish va javob ularda bo‘lmasa, buni ochiq aytish uchun mo‘ljallangan. Loyihaning asosiy qismi — baholash: oldindan ro‘yxatdan o‘tkazilgan protokol, muzlatilgan savollar to‘plami, bitta test ishga tushirish hamda ishonch oraliqlari va cheklovlari bilan berilgan natijalar.

<figure class="video-fig video-fig--capped">
<video controls preload="none" playsinline width="720" height="714" poster="/media/support-rag-eval-demo-poster.webp" aria-label="Support RAG eval demosi: ingliz va o‘zbek tilidagi savollarga manbali javob, doiradan tashqaridagi ruscha savol rad etildi">
<source src="/media/support-rag-eval-demo.mp4" type="video/mp4">
</video>
<figcaption>Demo: ingliz tilidagi bitta va o‘zbek tilidagi bitta savolga bosiladigan manbalar bilan javob berildi, doiradan tashqaridagi ruscha savol esa rad etildi. Video, 54 soniya, ovozsiz.</figcaption>
</figure>

## Qanday ishlaydi
25 ta yordam sahifasi 83 ta bo‘lakka ajratilgan; vektor ma’lumotlar bazasi yo‘q, faqat numpy matritsasi. Asosiy konfiguratsiyada Claude Haiku 5.5 avval savolni qisqa inglizcha so‘rovga aylantiradi (so‘rov tekshiriladi, 1 marta qayta urinish bor; aks holda asl savol ishlatiladi). Qidiruv gibrid: BM25 va multilingual-e5-base reciprocal rank fusion (RRF) bilan birlashtirilib, eng yaxshi 5 ta bo‘lakni qaytaradi. Generator (u ham Haiku 5.5) asl savolni va shu 5 ta bo‘lakni ko‘radi va JSON qaytaradi: "hujjatlarda yo‘q" belgisi, `[DOC-ID]` havolalari bilan javob va manbalar. LLM hakam (o‘sha model) javobni namunaviy javob bilan solishtiradi. Demo sahifa javobni bosiladigan havolalar bilan ko‘rsatadi; ular topilgan bo‘lakni ochadi.

## Metod: oldindan ro‘yxatdan o‘tkazilgan baholash
Protokol, promptlar va metrikalar ta’riflari test to‘plami ishga tushirilishidan oldin yozib qo‘yilgan va git’da muzlatilgan. Birinchi muzlatish — `pre-eval-freeze` tegi; undan keyin bitta savol (T22) noaniqlikni yo‘qotish uchun bir marta qayta yozildi, bu hali qidiruv yoki LLM kodi yo‘q paytda bo‘ldi (`pre-eval-freeze-v2` tegi). To‘liq protokol `pre-test-freeze` tegi bilan muzlatildi, shundan so‘ng test to‘plami bir marta ishga tushirildi, qayta ishga tushirishlarsiz. Bitta buyruq o‘z faylini yozib bo‘lgach, oxirgi `print`da to‘xtab qoldi; qidiruv qayta ishga tushirilmadi. Asosiy konfiguratsiya (tarjima qilingan so‘rov + gibrid qidiruv) har qanday ishga tushirishdan oldin belgilangan.

Test to‘plamida 40 ta savol bor: javobi bor 30 ta (10 ta inglizcha, 10 ta ruscha, 10 ta o‘zbekcha) va javobi yo‘q 10 ta. Yana ikki konfiguratsiya keltirilgan: ablatsiya (asl savol + dense qidiruv) va faqat qidiruv uchun diagnostik konfiguratsiya (tarjima qilingan so‘rov + dense qidiruv).

## Natijalar
Test to‘plami, bitta ishga tushirish, asosiy konfiguratsiya. Qiymatlar k/n ko‘rinishida, Wilson 95% ishonch oralig‘i bilan. Har bir katakda n ≤ 30, ko‘pchiligida n = 10, shuning uchun oraliqlar keng.

| Metrika | Natija |
|---|---|
| To‘g‘ri javoblar (hakam bahosi), barcha tillar | 18/30 = 0.60 [0.42, 0.75] |
| Ingliz tili | 7/10 |
| Rus tili | 7/10 |
| O‘zbek tili | 4/10 |
| To‘g‘ri yoki qisman to‘g‘ri | 24/30 = 0.80 [0.63, 0.90] |
| To‘g‘ri hujjat top-5 ichida (hit@5) | 23/30 = 0.77 [0.59, 0.88] |
| Javobi yo‘q savollar rad etildi · javobi bor savollar noto‘g‘ri rad etildi | 10/10 = 1.00 [0.72, 1.00] · 10/30 = 0.33 [0.19, 0.51] |
| Manbalar to‘g‘riligi (har bir kerakli fakt iqtibos qilingan; rad etishlar hisobga olinmagan) | 22/30 = 0.73 [0.56, 0.86] |
| Bitta so‘rov kechikishi, mediana / maksimum (tarjima + generatsiya; hakamsiz) | 5.35 s / 11.85 s |
| Bitta so‘rovning o‘rtacha narxi (barcha chaqiruvlar, hakam bilan) | $0.00071 |

Rad etishlar mukammal ko‘rinadi, lekin qisman ortiqcha rad etishdir: javobi yo‘q 10 ta savolning barchasi rad etildi, ammo model javobi bor 30 ta savoldan 10 tasini ham "hujjatlarda yo‘q" deb belgiladi. O‘zbek tili eng zaif til, va buning sabablaridan biri tarjima: 13 ta o‘zbekcha savoldan 5 tasi (javobi bor 10 tadan 4 tasi, javobi yo‘q 3 tadan 1 tasi) tarjima tekshiruvidan ikki marta o‘tmadi va qidiruv asl o‘zbekcha matn bilan bajarildi. Tekshiruv so‘rovning to‘g‘riligini emas, shaklini tekshiradi. Ha/yo‘q savollarida taxmin qilishning quyi chegarasi 50%, shuning uchun repozitoriyda ular ochiq savollardan alohida keltirilgan. Test ishga tushirishning haqiqiy xarajati (ikkala konfiguratsiya) $0.0527 bo‘ldi.

## Ablatsiya
So‘rovni tarjima qilish va BM25 qo‘shish (asosiy konfiguratsiya va faqat dense qidiruvli ablatsiya) hit@1 ni 0.23 dan 0.40 ga, javoblar to‘g‘riligini 14/30 dan 18/30 ga oshirdi, biroq ishonch oraliqlari kuchli kesishadi va hit@3 bir xil. Bu yo‘nalish, isbotlangan ta’sir emas. O‘sish asosan o‘zbekcha qidiruvning hit@1 (0/10 → 3/10) va ha/yo‘q savollarida jamlangan. Diagnostik konfiguratsiya (tarjima qilingan so‘rov, faqat dense) taxminan asosiy konfiguratsiya bilan bir xil natija beradi, demak bu to‘plamda BM25 o‘lchanadigan foyda bermadi. Asosiy konfiguratsiya g‘olib bo‘lgani uchun emas, balki har qanday ishga tushirishdan oldin belgilangani uchun asosiy hisoblanadi.

## Hakamni qo‘lda tekshirish
Asosiy konfiguratsiyaning 12 ta test javobini namunaviy javoblarga qarab, o‘sha baholash mezonlari bilan ko‘r-ko‘rona baholadim. Birinchi o‘tishda 10/12 hakam bilan mos keldi (0.83 [0.55, 0.95]); bu mustaqil raqam. Claude bilan baholash mezonini muhokama qilganimdan keyin ikki belgini "qisman"dan "to‘g‘ri"ga o‘zgartirdim va 12/12 bo‘ldi; hakamning belgilari emas, baholash mezoni muhokama qilingan, ikkala belgi to‘plami ham saqlangan. Hakam belgilari baholashdan oldin sessiyada ko‘rsatilgan edi; men ularni o‘qimadim. O‘n ikki misol faqat hakamning qo‘pol xatolarini ko‘rsata oladi: kichik siljishni istisno qila olmaydi, uchinchi baholovchi esa bo‘lmagan.

## Cheklovlar
- Kompaniya, uning shartlari va barcha hujjatlar to‘qima. Test to‘plamida 40 ta savol bor (dev to‘plamida 10 ta).
- Korpusni Claude yozgan va barcha savollarning qoralamasini ham u tuzgan. 13 ta o‘zbekcha test savolining o‘zbekcha matnini Claude qayta yozgan, men esa ona tili sohibi sifatida ko‘rib chiqqanman; inglizcha va ruscha savollarni ona tili sohibi mustaqil yozmagan yoki ko‘rib chiqmagan.
- Claude javob beradi va Claude baholaydi (bir xil model, `claude-haiku-5-5`), shuning uchun umumiy ko‘r nuqtalar bo‘lishi mumkin. Yagona mustaqil nazorat — 12 ta javobni qo‘lda tekshirish, u kichik siljishni topish uchun juda kichik.
- Ingliz, rus va o‘zbek savol to‘plamlari turli savollardan iborat, shuning uchun tillar orasidagi farqlar qiyinlikdagi farqlar bilan aralashgan. Har bir tilda n = 10 bo‘lgani uchun tillarni taqqoslash statistik jihatdan asoslanmagan.
- Korpus birinchi savol qoralamalari paydo bo‘lgandan keyin kengaytirilgan (har qanday muzlatishdan va qidiruv kodidan oldin); yangi matn savollardagi holatlardan qochgan, lekin uning muallifi savollarni ko‘rgan.
- Qidiruv hujjat bo‘yicha hisoblanadi, parcha bo‘yicha emas, shuning uchun qidiruv ballari generator olgan narsani oshirib ko‘rsatishi mumkin.
- Tarjima xatolari tuzatilmaydi, faqat shakli tekshiriladi, va 13 ta o‘zbekcha test so‘rovidan 5 tasi asl matnga qaytdi.
- Temperature nazorati yo‘q: model bu parametrni qabul qilmaydi, shuning uchun natijalar deterministik emas. Natija sifatida yagona test ishga tushirishning fayllari olinadi; qayta ishga tushirishlar bo‘lmagan.

## AI yordami
Kod Claude Code yordamida yozilgan; baholash dizayni, qarorlar va tekshiruv menga tegishli.
