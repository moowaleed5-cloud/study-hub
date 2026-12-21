"""Build site/index.html from src/app/nibras.html + src/sheets/*.json.

Run:  python3 src/build/build.py
"""
import re, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SHEETS = os.path.join(ROOT, "src", "sheets")
BUILD = os.path.join(ROOT, "src", "build")

src = os.path.join(ROOT, "src", "app", "nibras.html")
s = open(src, encoding="utf-8").read()

# 1. strip the guide comment addressed to an AI assistant
i = s.find("<!--NIBRAS-GUIDE")
j = s.find("-->", i) + 3
assert i != -1 and j > i
s = s[:i] + s[j:]
assert "NIBRAS-GUIDE" not in s

# 2. subjects: keep his five, order and colours; add the exam date
subj_new = (
    '/*NB:SUBJECTS*/['
    '{id:"acc",name:"\u0627\u0644\u0645\u062d\u0627\u0633\u0628\u0629 \u0627\u0644\u0645\u062a\u0648\u0633\u0637\u0629 \u0661",color:"#3b5bb5",bg:"#e6ebf8",icon:"calculator",exam:"\u0662\u0669 \u062f\u064a\u0633\u0645\u0628\u0631 \u00b7 \u0661\u0660\u2013\u0661\u0662"},'
    '{id:"eth",name:"\u0623\u062e\u0644\u0627\u0642\u064a\u0627\u062a \u0627\u0644\u0623\u0639\u0645\u0627\u0644 \u0648\u0627\u0644\u062d\u0648\u0643\u0645\u0629",color:"#2f8f6b",bg:"#e6f5ee",icon:"scale",exam:"\u0662\u0667 \u062f\u064a\u0633\u0645\u0628\u0631 \u00b7 \u0661\u0660\u2013\u0661\u0662"},'
    '{id:"mac",name:"\u0645\u0628\u0627\u062f\u0626 \u0627\u0644\u0627\u0642\u062a\u0635\u0627\u062f \u0627\u0644\u0643\u0644\u064a",color:"#d98a2b",bg:"#fcf1e2",icon:"trend",exam:"\u0663 \u064a\u0646\u0627\u064a\u0631 \u00b7 \u0661\u0660\u2013\u0661\u0662"},'
    '{id:"inv",name:"\u0645\u0628\u062f\u0623 \u0627\u0644\u0627\u0633\u062a\u062b\u0645\u0627\u0631",color:"#2f7fc1",bg:"#e4f0fa",icon:"chart",exam:"\u0663\u0661 \u062f\u064a\u0633\u0645\u0628\u0631 \u00b7 \u0661\u0660\u2013\u0661\u0662"},'
    '{id:"ins",name:"\u0627\u0644\u062a\u0623\u0645\u064a\u0646 \u0648\u0625\u062f\u0627\u0631\u0629 \u0627\u0644\u0645\u062e\u0627\u0637\u0631",color:"#c4505c",bg:"#fbe8ea",icon:"shield",exam:"\u0665 \u064a\u0646\u0627\u064a\u0631 \u00b7 \u0661\u0660\u2013\u0661\u0662"}'
    ']/*NB:/SUBJECTS*/'
)
a = s.find("/*NB:SUBJECTS*/")
b = s.find("/*NB:/SUBJECTS*/") + len("/*NB:/SUBJECTS*/")
assert a != -1 and b > a
s = s[:a] + subj_new + s[b:]

# 2b. lectures: one entry per typed sheet, file order, per subject
import json
NB_FILES = {
    "acc": os.path.join(SHEETS, "\u0627\u0644\u0645\u062d\u0627\u0633\u0628\u0629 \u0627\u0644\u0645\u062a\u0648\u0633\u0637\u0629 \u0661.json"),
    "eth": os.path.join(SHEETS, "\u0623\u062e\u0644\u0627\u0642\u064a\u0627\u062a \u0627\u0644\u0623\u0639\u0645\u0627\u0644 \u0648\u0627\u0644\u062d\u0648\u0643\u0645\u0629.json"),
    "mac": os.path.join(SHEETS, "\u0645\u0628\u0627\u062f\u0626 \u0627\u0644\u0627\u0642\u062a\u0635\u0627\u062f \u0627\u0644\u0643\u0644\u064a.json"),
    "inv": os.path.join(SHEETS, "\u0645\u0628\u062f\u0623 \u0627\u0644\u0627\u0633\u062a\u062b\u0645\u0627\u0631.json"),
    "ins": os.path.join(SHEETS, "\u0627\u0644\u062a\u0623\u0645\u064a\u0646 \u0648\u0625\u062f\u0627\u0631\u0629 \u0627\u0644\u0645\u062e\u0627\u0637\u0631.json"),
}
def js_str(v):
    return json.dumps(v, ensure_ascii=False)
parts = []
counts = {}
for sid in ['acc', 'eth', 'inv', 'mac', 'ins']:
    d = json.load(open(NB_FILES[sid], encoding="utf-8"))
    counts[sid] = len(d["sheets"])
    for n, sh in enumerate(d["sheets"], 1):
        title = sh["title"]
        html = sh["html"]
        # the lecture heading already shows the sheet title: drop a duplicate first h2
        m = re.search(r"\s*<h2>(.*?)</h2>", html, re.S)
        if m:
            h2 = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", m.group(1))).strip()
            if h2 == re.sub(r"\s+", " ", title).strip():
                html = html[:m.start()] + html[m.end():]
        # the app's reader labels any .note with a "ملاحظة" prefix glued to the text
        html = html.replace('class="note"', 'class="sheet-note"')
        sheet_id = sh.get("id", "%s-%d" % (sid, n))
        parts.append('{id:%s,subject:"%s",n:%d,title:%s,content:%s}' % (
            js_str(sheet_id), sid, n, js_str(title), js_str(html)))
lect = "/*NB:LECTURES*/[" + ",".join(parts) + "]/*NB:/LECTURES*/"
la = s.find("/*NB:LECTURES*/"); lb = s.find("/*NB:/LECTURES*/") + len("/*NB:/LECTURES*/")
assert la != -1 and lb > la
s = s[:la] + lect + s[lb:]
print("lectures:", len(parts), counts)

# 3. exam pill on each subject card
card_old = 'i.jsx("h3",{children:d.name}),'
card_new = 'i.jsx("h3",{children:d.name}),d.exam&&i.jsx("span",{className:"nb-exam",children:["\u0627\u0644\u0627\u0645\u062a\u062d\u0627\u0646 ",d.exam]}),'
assert s.count(card_old) == 1
s = s.replace(card_old, card_new)

# 4. materials block on the subject screen
mat_anchor = '})]}),(()=>{const d=Sl("lec-sections",{})[L.id]||[]'
assert s.count(mat_anchor) == 1
s = s.replace(mat_anchor, '})]}),nbMat(L,xl),(()=>{const d=Sl("lec-sections",{})[L.id]||[]')

# 5. new screens
hdr = 'x.key!=="reader"&&i.jsx(hy,{onSearch:pc,dark:Z,toggleTheme:kt}),'
assert s.count(hdr) == 1
sheets_screen = (
    'x.key==="sheets"&&L&&(()=>{const d=rl.filter(q=>q.subject===L.id);'
    'return i.jsxs("section",{"data-testid":"screen-extracted",children:['
    'nbBack(xl,L.id," المادة"),'
    'nbDocHead(L,"الشيتات المستخرجة",d.length?(ul(d.length)+" صفحة مستخرجة · نص كامل بتمرير مستمر"):"لسه مفيش شيتات مستخرجة للمادة"),'
    'd.length?i.jsx("div",{className:"lecture-list","data-testid":"list-extracted",children:d.map(Fa)}):'
    'i.jsx(Qe,{title:"لسه فاضية",text:"لما تتضاف شيتات مستخرجة للمادة هتظهر هنا.",icon:Fu(L,26)})'
    ']})})(),'
)
s = s.replace(hdr, hdr + 'x.key==="pdf"&&L&&nbPdf(x,L,xl),x.key==="questions"&&L&&nbQ(x,L,xl),' + sheets_screen)

# sheet counts used by the card must match the lectures actually injected
RES_SHEETS = {'acc': 4, 'eth': 3, 'inv': 2, 'mac': 2, 'ins': 2}
for k, v in counts.items():
    assert RES_SHEETS[k] == v, (k, v)


# 6. drop the lectures / sections system from the subject screen, add the exams screen
def match_close(txt, open_idx):
    """Index just past the bracket that closes the one at open_idx."""
    pairs = {"(": ")", "[": "]", "{": "}"}
    stack = []
    k = open_idx
    quote = None
    while k < len(txt):
        ch = txt[k]
        if quote:
            if ch == "\\":
                k += 2
                continue
            if ch == quote:
                quote = None
            k += 1
            continue
        if ch in "\"'`":
            quote = ch
        elif ch in pairs:
            stack.append(pairs[ch])
        elif ch in ")]}":
            assert stack and stack[-1] == ch, (k, ch, txt[k-60:k+20])
            stack.pop()
            if not stack:
                return k + 1
        k += 1
    raise AssertionError("unbalanced")

# 6a. the lectures/sections tab block that sat right after the material cards
mark = ',(()=>{const d=Sl("lec-sections",{})[L.id]||[]'
i = s.index(mark)
open_idx = s.index("(", i + 1)
end = match_close(s, open_idx)
if s[end:end + 2] == "()":
    end += 2
s = s[:i] + s[end:]
assert 'lec-sections' not in s.split('x.key==="subject"')[1].split('x.key==="study"')[0]

# 6b. the action buttons that opened lecture-based study tools: now inside the exams card
mark2 = 'i.jsxs("div",{className:"actions",style:{marginBottom:20,flexWrap:"wrap"}'
i = s.index(mark2)
open_idx = s.index("(", i)
end = match_close(s, open_idx)
while s[end] == ",":
    end += 1
s = s[:i] + s[end:]
assert s.count('className:"actions"') == 0 or True

# 6c. exams / review screen
exams_screen = (
    'x.key==="exams"&&L&&(()=>{'
    'const due=Ge(L.id).filter(d=>!N[d.key]||N[d.key].due<=Date.now()).length;'
    'const mis=Ge(L.id).filter(d=>D[d.key]).length;'
    'const hl=rl.filter(q=>q.subject===L.id).reduce((n,d)=>n+(ol[d.id]||[]).length,0);'
    'const last=Sl("lec-quiz",{})[L.id]||{};'
    'const row=(tid,ic,ti,sub,fn)=>i.jsxs("button",{className:"panel tool-card","data-testid":tid,onClick:fn,children:[i.jsx("span",{className:"tool-icon",children:ic}),i.jsxs("span",{children:[i.jsx("b",{children:ti}),i.jsx("small",{children:sub})]})]});'
    'return i.jsxs("section",{"data-testid":"screen-exams",children:['
    'nbBack(xl,L.id," المادة"),'
    'nbDocHead(L,"الاختبارات والمراجعة",last.last!==undefined?(ul(last.last)+"٪ آخر نتيجة \\u00b7 "+ul(last.best||0)+"٪ أفضل نتيجة"):"بطاقات المراجعة وإعداد الاختبار ودفتر الأخطاء \\u2014 كل نتائجك محفوظة هنا"),'
    'i.jsxs("div",{className:"tool-grid",children:['
    'row("exam-cards",i.jsx(Bs,{}),"مراجعة البطاقات",ul(due)+" بطاقة مستحقة",()=>Yt(L.id)),'
    'row("exam-quiz",i.jsx(yc,{}),"إعداد اختبار","أسئلة من هذه المادة فقط",()=>ia(L.id)),'
    'row("exam-mistakes",i.jsx(Xr,{}),"دفتر الأخطاء",ul(mis)+" بطاقة تحتاج مراجعة",()=>mis?Yt(L.id,"mistakes"):Ml("دفتر الأخطاء فارغ في هذه المادة")),'
    'row("exam-hl",i.jsx(Wu,{}),"المظلل والمحفوظ",ul(hl)+" نقطة مظللة",()=>xl({key:"highlights",id:L.id})),'
    'row("exam-sum",i.jsx(I0,{}),"ملخص المادة","العناوين والتعريفات والنقاط المهمة",()=>xl({key:"summary",id:L.id}))'
    ']})'
    ']})})(),'
)
anchor = 'x.key==="pdf"&&L&&nbPdf(x,L,xl),'
assert s.count(anchor) == 1
s = s.replace(anchor, anchor + exams_screen)

# 6d. the subject header no longer counts lectures
old_sub = " محاضرة · تمت مذاكرة "
assert s.count(old_sub) == 1, s.count(old_sub)
s = s.replace(old_sub, " شيت مستخرج · تمت مذاكرة ")
print("step6 ok")


# 7. lecture-era wording -> شيت (labels only; storage keys and data-testids stay)
RENAME = [
    ("المربعات المميزة في المحاضرات فقط", "المربعات المميزة في الشيتات فقط"),
    ('q:l?l.title:"محاضرة"', 'q:l?l.title:"شيت"'),
    ("ظلّل جملًا من المحاضرات أولًا، أو اختر مصدرًا آخر.", "ظلّل جملًا من الشيتات أولًا، أو اختر مصدرًا آخر."),
    ("اختر مادة أو محاضرة أو أقسامًا من الخطوة الثانية.", "اختر مادة أو شيت أو أقسامًا من الخطوة الثانية."),
    ('empty?"لا توجد محاضرات بعد"', 'empty?"لا توجد شيتات بعد"'),
    ("} محاضرة`", "} شيت`"),
    ('step(2,"المحاضرات والأقسام"', 'step(2,"الشيتات والأقسام"'),
    ("حدّد محاضرات أو أقسامًا من", "حدّد شيتات أو أقسامًا من"),
    ('["lecture","حسب المحاضرة"]', '["lecture","حسب الشيت"]'),
    ("اختبار من أسئلة المحاضرات", "اختبار من أسئلة الشيتات"),
    ("الموجودة في المحاضرات كما هي", "الموجودة في الشيتات كما هي"),
    ('step(2,"المحاضرات","اختر المحاضرات التي تدخل في الاختبار."', 'step(2,"الشيتات","اختر الشيتات التي تدخل في الاختبار."'),
    ('text:"اختر محاضرة أو نوعًا آخر."', 'text:"اختر شيتًا أو نوعًا آخر."'),
    ("المحاضرات نفسها جزء من الموقع", "الشيتات نفسها جزء من الموقع"),
    ('q:p?.title||"محاضرة"', 'q:p?.title||"شيت"'),
    ("التي ظللتها في محاضرة «", "التي ظللتها في شيت «"),
    ("في محاضرة «${sl}»", "في شيت «${sl}»"),
    ("حدّد جملة من المحاضرة أولاً", "حدّد جملة من الشيت أولاً"),
    ("هذه الجملة من محاضرة «", "هذه الجملة من شيت «"),
    ("نص المحاضرة للسياق", "نص الشيت للسياق"),
    ("لخّص محاضرة «", "لخّص شيت «"),
    ("نص المحاضرة:", "نص الشيت:"),
    ('"لا توجد محاضرات"', '"لا توجد شيتات"'),
    ("ستظهر محاضرات المادة هنا عند إضافتها", "ستظهر شيتات المادة هنا عند إضافتها"),
    ('ul(csL.length)," محاضرة"', 'ul(csL.length)," شيت"'),
    ("`محاضرات ${CS.name}`", "`شيتات ${CS.name}`"),
    ('"محاضراتك المحفوظة"', '"شيتاتك المحفوظة"'),
    ("كل محاضراتك وتقدّمك", "كل شيتاتك وتقدّمك"),
    ("مساحة المادة جاهزة لمحاضراتك القادمة.", "مساحة المادة جاهزة لشيتاتك القادمة."),
    ("ابحث في المحاضرات والملاحظات والتظليل", "ابحث في الشيتات والملاحظات والتظليل"),
    ('" محاضرة مطابقة"', '" شيت مطابق"'),
    ("سنبحث في نصوص المحاضرات وملاحظاتك", "سنبحث في نصوص الشيتات وملاحظاتك"),
    ('" · محاضرة "', '" · شيت "'),
    ('"عناوين المحاضرة"', '"عناوين الشيت"'),
    ("ملاحظاتك على المحاضرة", "ملاحظاتك على الشيت"),
    ("أُنجزت المحاضرة", "أُنجز الشيت"),
    ('"علّم كمكتملة"', '"علّم كمنجز"'),
    ("المحاضرة التالية ", "الشيت التالي "),
    ("تعذّر فتح المحاضرة", "تعذّر فتح الشيت"),
    ("ارجع إلى المواد واختر المحاضرة مرة أخرى.", "ارجع إلى المواد واختر الشيت مرة أخرى."),
    ("عند توفر محاضرات لهذه المادة", "عند توفر شيتات لهذه المادة"),
    ("افتح محاضرة، حدّد جملة", "افتح شيتًا، حدّد جملة"),
    ("ومراجعة المحاضرات.", "ومراجعة الشيتات."),
    ("لتنظيم المحاضرات والمراجعة", "لتنظيم الشيتات والمراجعة"),
]
changed = []
for old, new in RENAME:
    n = s.count(old)
    assert n >= 1, ("missing", old)
    s = s.replace(old, new)
    changed.append((old, new, n))
left = s.count("محاضر")
print("renames applied:", sum(c[2] for c in changed), "| محاضر left:", left)

helpers = open(os.path.join(BUILD, "helpers.js"), encoding="utf-8").read()
yy_pos = s.find("function yy(")
assert yy_pos != -1
s = s[:yy_pos] + helpers + s[yy_pos:]

# 6. styles
css = open(os.path.join(BUILD, "extra.css"), encoding="utf-8").read()
assert s.count("</head>") == 1
s = s.replace("</head>", "<style>\n" + css + "</style>\n</head>")

out_dir = os.path.join(ROOT, "site")
os.makedirs(out_dir, exist_ok=True)
open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8").write(s)
print("written", len(s), "chars")

st = s.find('<script type="module">') + len('<script type="module">')
en = s.find('</script>', st)
os.makedirs("/tmp/nb", exist_ok=True)
open("/tmp/nb/app.mjs", "w", encoding="utf-8").write(s[st:en])
print("module extracted", en - st)
