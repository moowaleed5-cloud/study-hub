# فيديوهات حل التمارين

- كل الفيديوهات في المجلد ده. اسم الملف يبدأ بـ id التمرين، مثال: `acc-ex-1.mp4`.
- الخريطة في `videos.json`: المفتاح = id التمرين زي ما هو في صفحة الشيتات (`acc-ex-1`, `acc-ex-2`, ...)، والقيمة فيها `file` و`title` و`label` و`duration` بالثواني و`badge` (اختياري).
- سكربت الفيديو نفسه في آخر `index.html`، وبيحط شريط الفيديو تحت كل `.essay[id]` اللي له مدخل في الخريطة.
- حدود كلاودفلير Pages: أقصى حجم للملف الواحد ٢٥ ميجا. لو فيديو أكبر، اضغطه الأول (ffmpeg) قبل الرفع.
- بعد أي إضافة: `wrangler pages deploy site --project-name=study-hub --branch=main` (سكربت جاهز: /workspace/deploy-study-hub.sh).
