# كيف تكمّل المحادثة على جهاز ثاني

## انقل معك (من الجهاز القديم)
1. ملف المحادثة كاملة: `C:\Users\Zyll\Downloads\session-export-1796842807675.zip` (54MB).
2. ملف الجلسة نفسه (للاستكمال الحرفي): مجلد `C:\Users\Zyll\.claude\projects\C--Users-Zyll-Work-web-Zain\`
   (فيه `550ba06c-a905-4b71-97f7-da108cd44a0b.jsonl` ومجلد بنفس الاسم ومجلد `memory`).
3. مجلد `Works` الأصلي (8.9GB) بس إذا بتضيف أعمال جديدة. الموقع ما يحتاجه.
انقلها بفلاشة أو Google Drive.

## الطريقة 1 (الأسهل والأضمن)
1. على الجهاز الجديد: ثبّت Claude (التطبيق أو Claude Code) و Node.
2. `git clone https://github.com/zyllhamood/Zain.git` ثم `cd Zain/frontend` ثم `npm install`.
3. افتح مجلد `Zain` في Claude Code وابدأ محادثة جديدة. ملف `CLAUDE.md` ينقرأ تلقائياً.
4. أول رسالة: «اقرأ CLAUDE.md و docs/HANDOFF.md وكمّل معي».
5. (اختياري) انسخ ملفات `docs/claude-memory/` إلى مجلد الذاكرة على الجهاز الجديد:
   `~/.claude/projects/<مسار المشروع مشفّر>/memory/`.

## الطريقة 2 (نفس المحادثة حرفياً)
1. حط المشروع على نفس المسار إذا تقدر: `C:\Users\<اسمك>\Work\web\Zain`.
2. انسخ مجلد الجلسة (البند 2 فوق) إلى `C:\Users\<اسمك>\.claude\projects\`
   واسم المجلد لازم يطابق مسار المشروع الجديد: كل `:` و `\` تصير `-`.
   مثال: `C:\Users\Zyll\Work\web\Zain` ← `C--Users-Zyll-Work-web-Zain`.
3. افتح الطرفية داخل مجلد المشروع واكتب:
   `claude --resume 550ba06c-a905-4b71-97f7-da108cd44a0b`
المحادثة طويلة جداً، فبتنضغط (compact) تلقائياً؛ لهذا الطريقة 1 مع `HANDOFF.md` أضمن، وممكن تجمع الطريقتين.
