# Roadmap

## 2026-11-10 Shaxsiy Supabase'ga bazani o'tkazish
- [x] Bitta fayl tayyorlandi: `Files → bazani-nusxa-olish.html` — ochib «1 — Hammasini nusxa olish» tugmasini bosish butun SQL'ni (734 688 belgi) buferga soladi; brauzerda sinov: buferdagi matn fayl bilan bir xil, «2 — .sql faylini yuklab olish» ham bir xil fayl berdi
- [ ] Foydalanuvchi faylni yuklab olib ochadi, nusxa oladi va Supabase SQL Editor'da «Run» qiladi — natija tekshiriladi
- [ ] Yuklab bo'lgach yangi bazada sonlar tekshiriladi (797 o'quvchi, 51 guruh, 435 biriktirish, 44 login)
- [ ] Cloudflare sozlamalari yangi bazaga ulanadi

## 2026-11-09 Chek printeri (Xprinter XP-58IIH, USB, 58 mm)
- [x] To'lovdan keyin 58 mm chek avtomatik chiqadi (o'chirish mumkin), "Chekni chop etish" tugmasi va To'lovlar ro'yxatidan qayta chiqarish; 3 test o'tdi, chek ko'rinishi tekshirildi
- [x] Foydalanuvchi 3-namunani (to'liq: logo, sayt, ota-ona, o'qituvchi, qolgan qarz, keyingi to'lov, imzo, QR) tanladi — tizimga qo'yildi, 4 test o'tdi
- [x] Bahodir (admin) logini o'chirildi; mavjud Feruza admin logini (feruza.admin9977) paroli yangilandi va kirish tekshirildi
- [ ] Haqiqiy printerda sinov — foydalanuvchi kompyuterida Xprinter drayveri o'rnatilishi kerak
- [ ] Markaz telefoni chekda chiqishi uchun Sozlamalar → Markaz profilida telefon kiritilishi kerak

## 2026-11-09 Davomat va kambag'al oila reyestri
- [x] O'qituvchi har bir guruhda o'quvchilarni ptichka bilan belgilaydi ("Hammasi keldi", "Tozalash"); o'qituvchi menyusidan Face ID olindi; oylik hisob endi Face ID kirishiga bog'liq emas. Admin sessiyasida 10 o'quvchili darsda ptichkalar ishladi (saqlanmadi).
- [x] O'quvchilar ro'yxati bitta; "Kambag'al oila reyestri" belgisi o'quvchi profilida (hozir 0 ta belgilangan)
- [x] O'qituvchi profilida har bir guruh: pullik va reyestr ro'yxati alohida; Maftuna Abduqaxxorova profilida 6 guruh ko'rindi
- [x] Reyestrdagi o'quvchilardan oylik olinmaydi — trigger qo'yildi: reyestr belgisi bo'lsa guruh narxi avtomatik 0, narx kiritilsa ham 0 saqlanadi; belgi keyin yoqilsa joriy guruh narxlari ham 0 ga tushadi. 4 holat sinovdan o'tdi.

## 2026-11-09 Saytga kirishni tiklash va Lovable'siz ishlash
- [x] Baza yoqildi; sayt va login ishlaydi, Bahodir (admin) sessiyasida o'quvchi profili ochildi, xato yo'q
- [x] AI (Jarvis, kunlik hisobot, ota-ona bot) OpenAI → Gemini → Lovable kaliti bilan ishlaydi; 6 provayder testi o'tdi
- [x] DEPLOY.md 7-bo'lim: Lovable'dan ko'chirish

## 2026-11-01 O'quvchi profili
- [x] Har bir ro'yxatdagi (O'quvchilar, Guruhlar, Davomat, To'lovlar, Qarzdorlar, qidiruv) ism profilga olib boradi; profilda 4 ko'rsatkich, guruhlarni boshqarish, oylik, to'lovlar va davomat tarixi. Tur tekshiruvi xatosiz.
- [x] Haqiqiy o'quvchi (Ilyos Boynazarov) profili admin sessiyasida ochildi

## 2026-10-24 CRM tezligi va 50 GB
- [x] Bosh sahifadagi parallel takroriy o‘qishlar foydalanuvchi bo‘yicha birlashtirildi; tugagan qiymatlar keshlanmaydi. Uch mahalliy o‘lchov: oldin 3.481/2.452/2.970 s, keyin 2.656/2.318/2.121 s (o‘rtacha 2.968→2.365 s, taxminan 20%). Bosh sahifa Data API o‘qishlari 23→14 (9 takroriy so‘rov olib tashlandi), real 663 faol o‘quvchi va 37 guruh ko‘rindi. Jonli sayt tezligi va tushumli moliyaviy sinov hali tasdiqlanmagan.
- [x] Qidiruv eskirgan so‘rovlarni bekor qiladi; o‘qituvchi va o‘quvchi o‘qishlari parallel. Bosh sahifa olti oylik tarix o‘rniga 6 ta jami va 5 ta faoliyat oladi. To‘lov xabarlari faqat ko‘rsatilgan to‘lovlar uchun, ro‘yxatni kutdirmasdan olinadi; to‘lov oynasi talabda yuklanadi. 15 test o‘tdi, direktor sessiyasida qidiruv natijasi va to‘lov oynasi ochildi, runtime xatosi yo‘q. To‘lovlarga ichki o‘tish 0.41 s (bitta mahalliy sinov, oldingi bir xil o‘lchov yo‘q); bosh sahifa sovuq ochilishi 6.43 s. RPC 200, jami qiymatlar ko‘rinadigan tarix bilan mos, lekin tarixda 0 tranzaksiya bo‘lgani uchun haqiqiy tushumli sinov tasdiqlanmagan.
- [ ] 50 GB qo‘shilmagan: disk 17%, kattalashtirish vositasi faqat disk tiqilinchida ishlatiladi; Backend → Advanced settings → Disk yo‘li ko‘rsatildi. Kattalashtirishni foydalanuvchi shu boshqaruvda tasdiqlashi kerak; hajmni keyin kichraytirib bo‘lmaydi, qo‘shimcha foydalanish to‘lovi bo‘lishi mumkin.

## 2026-10-19 guruh haftalik jadvali
- [x] Guruhda hafta kunlari, boshlanish/tugash tanlovi; darslar guruh saqlanishi bilan tranzaksiyada yaratiladi. Jadval o‘zgarsa eski darslar o‘chirilmaydi, faol bo‘lmagan holda saqlanadi, qo‘lda kiritilgan darslar saqlanadi.
- [x] Guruh/dars hodisalari ochiq jadvalni yangilaydi; oynaga qaytilganda qayta o‘qiladi. 12 qoida sinovi o‘tdi; bazada Du/Chor/Ju 08–10 avtomatik yaratish va Se/Pay 10–12 ga o‘zgartirish tekshirildi, sinov guruhi tozalandi. Yig‘ilish xatosiz.
- [ ] Administrator oynasidan guruh yaratib boshqa ochiq jadvalda ko‘rishni yakuniy tekshirish — preview administrator sifatida kirilmagan.

## 2026-10-19 nom va o‘quvchi qo‘shish
- [x] Akhmad Academy nomi va mavjud to‘g‘ri logolar tekshirildi; eski saqlangan belgilar yangilanishi uchun rasm havolalari yangilandi. EduNest ekranda yo‘q, eski login domeni kirish mosligi uchun saqlandi.
- [x] Guruh kartasidan mavjud yoki yangi o‘quvchini qo‘shish oynasi qo‘shildi; yangi o‘quvchi asosiy guruh triggeri bilan tranzaksiyada biriktiriladi, login talab qilinmaydi. 4 mavjud guruh sinovi o‘tdi, sahifa yig‘ilishi xatosiz.
- [ ] Administrator sessiyasida yangi o‘quvchini saqlab guruh ro‘yxatidan qayta o‘qishni tekshirish — preview kirilmagan, o‘z akkaunti bilan avtomatik kirish mavjud emas; administrator previewga kirishi kerak.

## 2026-10-19 guruh, kamera va hisobot
- [x] Saqlangan 24 ta asosiy guruh biriktirishi tiklandi; import vaqtni hisobga oladi va noaniq moslikni rad etadi. Guruh tahriri saqlandi; individual oylik va tarixiy to‘lovlar o‘zgarmaydi. Mahalliy preview boshqa nusxa/ko‘rinishdan faqat bitta o‘quvchini o‘qidi; real 24 kishilik ro‘yxatni ekran orqali tekshirish hali tasdiqlanmagan.
- [x] USB va telefon/ichki kameralar qo‘llandi; kamera 640×480 da ishladi va 390×844 ekran sig‘di. Haqiqiy telefon kamerasi/yuzni tanish foydalanuvchi qurilmasida tekshirilishi kerak.
- [x] Akhmad Director bilan bog‘langan Telegram chatiga 19.10.2026 haqiqiy jami raqamlar bilan sinov hisoboti yuborildi; Telegram success va message_id 159 qaytardi.

## O‘lchangan tezlik — 2026-10-17
- [x] Admin sessiyasida mahalliy oldin/keyin o‘lchandi: Face ID 2.888→2.159 s, O‘quvchilar 1.279→0.966 s, To‘lovlar 1.669→0.962 s. Bitta juft o‘lchov, yuk ostidagi yoki published tezlik kafolati emas; 100X tasdiqlanmadi
- [x] Jarvis faqat tugma bosilganda yuklanadi; keraksiz uch sahifa preloaddi olib tashlandi, root auth subscription tozalanadi. Boshlang‘ich so‘rovlar 12–17 taga kamaydi; kirish/ruxsatlar o‘zgarmadi
- [x] Jarvis tugmasi suhbat oynasini ochdi, uch admin sahifasi ochildi, ekran xatosi yo‘q; 12 ruxsat/AI sinovi o‘tdi. Cloud xotira 55%, ulanish 10/60, tiqilinch yo‘q — kattaroq instance tavsiya qilinmadi

## Bot, hisob va yagona Face ID — 2026-10-17
- [~] O‘qituvchi o‘z telefon kontaktini yuborganda bot ulanishi qo‘shildi; rol, raqam va eski bog‘lanish tekshiriladi. Haqiqiy o‘qituvchi Telegram kontaktini yuborishi bilan yakuniy sinov kutilmoqda
- [x] AI hisob-kitobni faqat tahlil qiladi; pul amallari qo‘lda, ruxsat va bajarish chegarasi sinovdan o‘tdi
- [~] Bir martalik o‘quvchi/xodim ro‘yxati, avtomatik tanish va kirish/chiqish rejimi qo‘shildi; admin kamera/tugmalar tekshirildi. Haqiqiy shaxs, rozilik va USB kamera bilan ro‘yxat→tanish→qaydni to‘liq sinash kerak; surat bilan aldashga qarshi sertifikatlangan liveness yo‘q
- [x] AI moliya konteksti 4000 qator yuklash o‘rniga bitta jami natija oladi; yuz qidiruvi 300 ms kutadi, tanish parallel ishlamaydi. Mahalliy Face ID ochilishi 6.77–7.68 s; 100X tezlashish tasdiqlanmadi
- [x] 29 qoida sinovi va 9 mavjud dars sinovi o‘tdi; ekran xatosi yo‘q. To‘liq kamera/Telegram sinovi yuqoridagi tashqi shaxs harakatlarini kutadi

## Face ID — 2026-10-17
- [~] Ichki Face ID bugungi faol enrollment darsi davomatiga tranzaksiyada bog‘landi; takroriy va noaniq darslarda yangi davomat yozilmaydi, qo‘lda yozilgan belgilar saqlanadi; 15 qoida sinovi va admin ekran/kamera boshqaruvi tekshirildi. Bazada o‘quvchi yo‘q — haqiqiy o‘quvchi va USB kamera bilan to‘liq sinov kutilmoqda
- [~] Haqiqiy yuz solishtirish va old/o‘ng/chap avtomatik ro‘yxatga olish qo‘shildi; 6 qoida sinovi o‘tdi; haqiqiy o‘quvchi va USB kamera bilan aniqlik tekshiruvi kerak
- [x] OneID/MyID rasmiy imkoniyatlari tekshirildi; MyID biometrika, OneID kirish uchun; amaliy ulanish provayder shartnomasi, kirish ma’lumotlari va voyaga yetmaganlar talablari tasdig‘ini kutadi

- [x] Tizim nosozligi aniqlanganda ovozli signal (SystemAlertIndicator)
- [x] Kam ta'minlangan (reyestr) oila farzandlari guruh/ro'yxatlarda alohida belgi

## Professional daraja (Modme kabi) — dizayn o'zgarmaydi
### Moliya va to'lovlar
- [x] Har oy boshida avtomatik hisob (invoice) + avto chegirma
- [x] Qisman to'lov va oldindan to'lov balansi
- [x] Chegirmalarni to'lovda avtomatik qo'llash, qaytarish (refund) va to'lovni bekor qilish tarixi
- [x] Kassa yopilishi + o'qituvchi oyligi avtomatik hisoblanishi (cron 1-sana, qo'lda saqlanganlarni qayta yozmaydi)
### Guruh va jadval
- [ ] Guruh ichida darslar kalendari, xona/o'qituvchi to'qnashuvini tekshirish
- [ ] Bir bosishda guruh davomati, o'quvchini guruhdan guruhga ko'chirish
- [ ] O'qituvchi yuklamasi va bo'sh xonalar ko'rinishi
### Hisobot va analitika
- [x] Direktor paneli (/reports): tushum, xarajat, qarz, o'sish/ketish, davomat, guruh to'liqligi (sig'im tahrirlanadi); direktor sessiyasida tekshirildi
- [x] 12 oylik, fan va o'qituvchi bo'yicha jadvallar + 5 varaqli Excel; yuklab olish tekshirildi
### Yangi so'rovlar
- [x] CRM ichki dizayni barcha rollar uchun namuna palitrasida yangilandi; Ahmad direktor akkauntida katta/kichik ekran, grafik va menyu tekshirildi; ruxsat va oylik to‘lov sinovlari o‘tdi
- [~] Har bir o‘quvchining oylik to‘lovini alohida o‘zgartirish — qo‘shildi, 9 sinov o‘tdi; haqiqiy saqlashni tekshirish uchun preview’da admin/direktor kirishi kerak
- [x] Har qanday Excel: barcha varaqlar o'qiladi, fan varaq/fayl nomi yoki sarlavhadan aniqlanadi, guruh avtomatik ochiladi
- [x] Admin uchun bitta yagona boshqaruv paneli (AdminDesk — 12 ta tugma, tekshirildi)
- [~] Jarvis butun tizim ishini bajarishi va muammolarni hal qilishi (qarzdorlar, bugungi hisobot, to'lov qabul qilish, davomat qo'shildi; qolgan: to'liq avtonom hal qilish)
- [~] Direktorga 21:00 Jarvis hisoboti — cron tayyor, direktor botga /start yozishi kerak

## 2026-10-17 so'rovlar
- [x] Yangi login yaratish: zaif parol xabari o'zbekcha va forma ichida ko'rinadi; admin sessiyasida xavfsiz parol bilan login yaratildi, ro'yxatdan o'qildi va sinov akkaunti o'chirildi
- [x] Barcha eski ma'lumotlarni tozalash (akkauntlar saqlanadi)
- [x] Admin panel qidiruvi tuzatildi (guruh-o0027qituvchi bog0027lanishi xatosi edi)
- [x] Telefoniya (qo'ng'iroqlar) va chek chiqarishni olib tashlash
- [x] Admin ham Telegram (avvaldan qo0027llab-quvvatlangan, username orqali ulanadi) botdan foydalana olsin
- [ ] O'qituvchi balansi o'rniga Oylik katalogi: o'qituvchi/admin/oshpaz/farrosh
- [ ] Face ID: o'qituvchi 10 daqiqada kirmasa, o'quvchiga oylik yozilmasin

## 2026-10-20 tenant domen, logo, guruh
- [x] Markaz domeni (masalan ilmnuri.xyz) ochilganda o‘sha markaz nomi va kirish sahifasi chiqadi; CRM yon panelida foydalanuvchi markazi nomi.
- [x] EduNest logo/nomi tekshirildi: fayllar, sahifalar va bazada yo‘q; faqat Telegram eski preview keshi.
- [x] Guruhlar: bitta "O‘quvchi qo‘shish" tugmasi (guruh tanlanadi); global qidiruvdagi guruh shu guruhni ochadi.
- [x] ILM NURI direktor logini markazga biriktirildi (0023); admin logini hali yaratilmagan — Sozlamalar → Loginlar orqali.
- [x] ILM NURI: naqd/karta/bank kassalari yaratildi (0024); logo, manzil, fanlar markaz tomonidan o'zi to'ldiriladi.
- [x] Sozlamalarda "Markaz profili": nom, logo, telefon, manzil tahriri (updateMyCenter, rol + o'z markazi tekshiriladi).
- [x] O'quvchi profili: bitta "Guruhlarni boshqarish" oynasi — joriy guruhlar, chiqarish, almashtirish, yangi guruhga qo'shish.
- [ ] ilmnuri.xyz jonli trafikda qayta tekshirish (nashrdan keyin).

## 2026-10-31 O‘quvchi profili
- [x] Profil tepasida 4 ko‘rsatkich (balans, davomat %, faol guruhlar, oxirgi to‘lov) va “Davomat tarixi” bo‘limi; Qarzdorlar ro‘yxatidagi ismlar profilga olib boradi. Xatosiz tekshirildi.
- [ ] Profilni haqiqiy hisob bilan ochib sinash — Cloud krediti tugagani uchun ma’lumotlar bazasi to‘xtatilgan; kredit qo‘shilgach tekshiriladi.

## 2026-11-09 Ixcham CRM va profil
- [x] Yon menyu guruhlandi (Asosiy / Moliya / O'qish / Boshqa / Sozlamalar); xodim uchun keraksiz bo'limlar (Bilim o'yini, Maqsad xaritasi, Metodika, Marketplace, Face ID lokatsiya, Oylik KPI) yashirildi — sahifalar o'chirilmadi.
- [x] O'quvchi profili: "To'lov qabul qilish" umumiy to'lov oynasini ochadi (chek avtomatik), to'lovlar ro'yxatida har bir to'lov uchun chek chiqarish; noto'g'ri hisob-kitoblar (taxminiy sana, kalendar, eski qo'lda to'lov) olib tashlandi.
- [x] O'qituvchi profili: tezkor tugmalar, oylik tushum, oxirgi oylik to'lovlari.
- [x] To'lov oynasidagi kassa ro'yxati faqat o'z markazi kassalarini ko'rsatadi.

## 2026-11-09 Mobil ilovalar va chek
- [x] Printerdan chek chiqmadi — to‘lov saqlanmayotgan edi (bazada o‘qituvchi ustuni yo‘q edi); ustun qo‘shildi, sinov to‘lovi saqlanib bekor qilindi
- [x] Ota-ona portali (/ota-ona): telefon + Telegram kod bilan kirish, farzand davomati/to'lovi/baholari — sinov kodi bilan kirish va ma'lumot ko'rinishi tekshirildi
- [x] Xodimlar va ota-onalar uchun alohida imzolangan Android APK + AAB (/ilova sahifasidan yuklanadi)
- [ ] Play Market'ga chiqarish — Google Play ishlab chiquvchi hisobi (25$) foydalanuvchida bo'lishi kerak; haqiqiy telefonda APK sinovi
- [x] iPhone: ekranga qo'shiladigan ilova (xodim — Akhmad CRM, ota-ona — Akhmad Ota-ona)
- [x] Telefon ko'rinishi namunadagi ilovadek: pastki menyu, ilova sarlavhasi, bosh sahifa kartalari va bugungi darslar, o'quvchilar kartalari, davomatda yumaloq belgilar va pastki "Saqlash", ota-ona ilovasida pastki bo'limlar

## 2026-11-10 Telegram Mini App
- [x] Bot menyusida "Ilovani ochish" tugmasi (akhmadacademy.life/tg); xodim → CRM, ota-ona → ota-ona ilovasi, yangi odam → ro'yxatdan o'tish
- [x] Yangi o'quvchi/ota-ona: login-parol avtomatik yaratilib Telegramga yuboriladi; admin "Yangi arizalar"da tasdiqlamaguncha rolsiz, guruhga qo'shilmaydi
- [ ] Haqiqiy Telegram ichida sinov — sayt nashr qilinishi kerak

## 2026-11-10 CRM kamchiliklari
- [x] O'quvchini sana bilan muzlatish (shu muddatda oylik hisoblanmaydi, muddat tugagach avtomatik faol)
- [x] Profildan 2 nusxali A4 shartnoma chop etish
- [x] Lidlarda "Sinov darsida" bosqichi
- [ ] SMS (Eskiz) — foydalanuvchining Eskiz login/kaliti kerak
- [x] Imtihon jurnali (guruh bo'yicha ball, profil va ota-ona ilovasida ko'rinadi); o'qituvchi foiz ulushi "O'qituvchi ulushi" sahifasida allaqachon bor

## 2026-11-17 Hammasini ishga tushirish
- [x] Baza yoqildi, kunlik hisobot yuborildi, bilim o'yini ishlaydi (8 savol, o'yin ochiladi)
- [x] Kunlik va ota-ona hisoboti cron so'rovlari 5 soniyada uzilmasligi uchun 60 soniyaga uzaytirildi
- [x] Haftalik hisobot qo'shildi: har dushanba 21:00 da o'tgan hafta (Du–Ya) hisoboti Telegramga yuboriladi; endpoint va cron qo'yildi
- [x] Reyestr narx avtomatizatsiyasi: trigger + guruhga qo'shish oynasida katakcha; 156 nafar reyestr o'quvchisining joriy narxlari 0 ga tushirildi
- [x] Holat tarixi triggeri: o'quvchi holati (Faol/Ketgan/Muzlagan/Arxiv) o'zgarganda yozuv avtomatik saqlanadi — "ketganlar" raqami endi haqiqiy; sinovda 0 → 1 bo'ldi, sinov yozuvlari tozalandi
- [ ] Haftalik hisobotning birinchi real yuborilishi — dushanba 21:00 ni kutadi
- [x] Nashr qilindi: sayt 200 qaytardi, reyestr katakchasi nashrda ham ochiladi, narx 0 ga qulflanadi
- [x] O'qituvchi paneli nashrda tekshirildi: Sodiq matem /dashboard dan avtomatik /teacher-panel ga o'tdi, "Matem Sodiq Toq 8-10" guruhi va 4 o'quvchisi ko'rindi
- [x] Davomat nashrda sinovdan o'tdi: Sodiq hisobi bilan 2026-11-16 da "Keldi" belgilanib saqlandi ("Davomat saqlandi"), sinov yozuvlari (4 ta) o'chirib tashlandi

- [x] CRM tezligini oshirish (o'quvchi soni ortsa ham tez ishlashi)
- [x] Saytga suzuvchi yon panel (Telegram, qo'ng'iroq, qabul)

## 2026-12-02 CRMni vaqtincha bloklash (bekor qilindi)
- [x] CRM bir marta bloklangan edi: xodim sahifalari «CRM vaqtincha bloklangan» ekraniga yo'naltirilardi — brauzerda va jonli saytda tekshirildi
- [x] Foydalanuvchi «bloklama kerak emas» deb aytgach blok ochildi: `CRM_LOCKED = false`, ichida hech narsa o'chirilmagan edi
- [ ] Qayta bloklash kerak bo'lsa: `src/lib/crm-lock.ts` da `CRM_LOCKED = true` qilib nashr qilish

## 2026-12-03 ILM NURI brendi
- [x] Rasmiy logo, to'liq tashqi sahifa, o'z nomidagi ilova banneri, CRM ichida ko'k mavzu (faqat ILM NURI; Akhmad Academy o'zgarmaydi)

- [x] ILM NURI boti (@ilmnuri_edubot) ulandi: /start ilova tugmasini beradi, Mini App ILM NURI nomi bilan ochiladi, arizalar ILM NURI markaziga tushadi — publishdan keyin ishlaydi
- [x] ILM NURI saytida ariza formasi — arizalar faqat ILM NURI «Lidlar» bo'limiga tushadi

## 2026-12-22 To‘lov va oylik
- [x] To‘lov tahriri va tarixni saqlaydigan o‘chirish
- [x] Oylik izohi, olingan summa va oylik jami
- [x] Oylik qoidalari: 3 test; build tekshirildi. Haqiqiy direktor/admin sessiyasida saqlash tekshiruvi foydalanuvchi previewga kirishini kutadi.
