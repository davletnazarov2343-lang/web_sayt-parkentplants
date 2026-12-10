# parkentplants.uz sayti — Claude uchun

Til: o'zbekcha (lotin). Loyiha holati va sozlamalari: `HANDOFF.md`, `README.md`. `master` branch Vercel orqali
avtomatik jonli saytga chiqadi. Repo ochiq (public): kalit, token, telefon raqami va ichki ma'lumot commit qilinmaydi.

## Merge'dan oldin kod tekshiruvi (`/code-review`)

- Doniyorbekka "birlashtir" uchun beriladigan har bir PR'ni avval `/code-review <PR raqami>` bilan o'zing tekshir
  (Max limiti ichida, alohida pul yo'q).
- To'g'rilik va xavfsizlik topilmalari shu PR'da tuzatiladi, qolgani sababi bilan PR tavsifiga yoziladi. Tavsifda qator:
  `Code review: N topilma, M tuzatildi, K qoldi (sababi)`.
- Topilma chiqmasa ham `npm run build` va Vercel preview baribir tekshiriladi.
- `/code-review ultra` faqat Doniyorbekning ruxsati bilan (akkauntda umumiy 3 ta bepul run, keyin ~$5–25 usage credits).
- Tekshiruv nimaga qarashi — `REVIEW.md`.
