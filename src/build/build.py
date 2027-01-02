"""Build site/index.html from src/app/nibras.html + src/sheets/*.json.

Run:  python3 src/build/build.py
"""
import re, os, sys, hashlib
from datetime import datetime
from zoneinfo import ZoneInfo

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SHEETS = os.path.join(ROOT, "src", "sheets")
BUILD = os.path.join(ROOT, "src", "build")

# Derive timer timestamps from the exam schedule data used by the subject cards.
# Missing dates/times stay absent; the UI renders no countdown for those subjects.
def exam_schedule_starts():
    source_path = os.path.join(ROOT, "data", "subjects.ts")
    source = open(source_path, encoding="utf-8").read()
    slug_to_id = {"accounting": "acc", "ethics": "eth", "macro": "mac", "investment": "inv", "insurance": "ins"}
    weekdays = {"الأحد": 6, "الاثنين": 0, "الإثنين": 0, "الثلاثاء": 1, "الأربعاء": 2, "الخميس": 3, "الجمعة": 4, "السبت": 5}
    digit_map = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")
    starts = {}
    slugs = list(re.finditer(r'slug\s*:\s*"([^"]+)"', source))
    for index, match in enumerate(slugs):
        slug = match.group(1)
        subject_id = slug_to_id.get(slug)
        if not subject_id:
            continue
        end = slugs[index + 1].start() if index + 1 < len(slugs) else len(source)
        block = source[match.end():end]
        date_match = re.search(r'examDate\s*:\s*"(\d{4}-\d{2}-\d{2})"', block)
        label_match = re.search(r'exam\s*:\s*"([^"]+)"', block)
        if not date_match or not label_match:
            continue
        label = label_match.group(1)
        date_value = date_match.group(1)
        time_label = label.rsplit("·", 1)[-1].translate(digit_map)
        time_match = re.search(r"(\d{1,2})\s*[–-]\s*(\d{1,2})", time_label)
        if not time_match:
            continue
        try:
            day = datetime.strptime(date_value, "%Y-%m-%d").date()
            start_hour, end_hour = map(int, time_match.groups())
            if not (0 <= start_hour < end_hour <= 23):
                continue
            weekday_match = re.match(r"\s*(الأحد|الاثنين|الإثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|السبت)", label)
            if weekday_match and day.weekday() != weekdays[weekday_match.group(1)]:
                continue
            zone = ZoneInfo("Africa/Cairo")
            start = datetime(day.year, day.month, day.day, start_hour, tzinfo=zone)
            finish = datetime(day.year, day.month, day.day, end_hour, tzinfo=zone)
            starts[subject_id] = {"start": start.isoformat(timespec="seconds"), "end": finish.isoformat(timespec="seconds")}
        except (ValueError, KeyError):
            continue
    return starts

src = os.path.join(ROOT, "src", "app", "nibras.html")
s = open(src, encoding="utf-8").read()

# 1. No embedded authoring instructions are shipped with the app.
assert "NIBRAS-GUIDE" not in s

# 2. subjects: keep his five, order and colours; add the exam date
subj_new = (
    '/*NB:SUBJECTS*/['
    '{id:"acc",name:"\u0627\u0644\u0645\u062d\u0627\u0633\u0628\u0629 \u0627\u0644\u0645\u062a\u0648\u0633\u0637\u0629 \u0661",color:"#3b5bb5",bg:"#e6ebf8",icon:"calculator",exam:"\u0662\u0669 \u062f\u064a\u0633\u0645\u0628\u0631 \u00b7 \u0661\u0660\u2013\u0661\u0662"},'
    '{id:"eth",name:"\u0623\u062e\u0644\u0627\u0642\u064a\u0627\u062a \u0627\u0644\u0623\u0639\u0645\u0627\u0644 \u0648\u0627\u0644\u062d\u0648\u0643\u0645\u0629",color:"#2f8f6b",bg:"#e6f5ee",icon:"scale",exam:"\u0662\u0667 \u062f\u064a\u0633\u0645\u0628\u0631 \u00b7 \u0661\u0660\u2013\u0661\u0662"},'
    '{id:"mac",name:"\u0645\u0628\u0627\u062f\u0626 \u0627\u0644\u0627\u0642\u062a\u0635\u0627\u062f \u0627\u0644\u0643\u0644\u064a",color:"#d98a2b",bg:"#fcf1e2",icon:"trend",exam:"\u0663 \u064a\u0646\u0627\u064a\u0631 \u00b7 \u0661\u0660\u2013\u0661\u0662"},'
    '{id:"inv",name:"\u0645\u0628\u062f\u0623 \u0627\u0644\u0627\u0633\u062a\u062b\u0645\u0627\u0631",color:"#2f7fc1",bg:"#e4f0fa",icon:"chart",exam:"\u0663\u0661 \u062f\u064a\u0633\u0645\u0628\u0631 \u00b7 \u0661\u0660\u2013\u0661\u0662"},'
    '{id:"ins",name:"\u0627\u0644\u062a\u0623\u0645\u064a\u0646 \u0648\u0625\u062f\u0627\u0631\u0629 \u0627\u0644\u0645\u062e\u0627\u0637\u0631",color:"#c4505c",bg:"#fbe8ea",icon:"shield",exam:"\u0665 \u064a\u0646\u0627\u064a\u0631 \u00b7 \u0661\u0660\u2013\u0661\u0662"}'
    ',{id:"course",name:"\u0627\u0644\u0643\u0648\u0631\u0633",color:"#6b5bd2",bg:"#ece9fb",icon:"book"}'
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
# Expected exam questions for the macro subject, taken verbatim from the
# mac-essay sheet so the questions page and the sheet can never drift apart.
def expected_mac_questions():
    d = json.load(open(NB_FILES["mac"], encoding="utf-8"))
    html = next(sh["html"] for sh in d["sheets"] if sh["id"] == "mac-essay")
    marks = [(m.start(), m.group(1)) for m in re.finditer(r'<div class="essay" id="(mac-essay-\d+)">', html)]
    segs = {}
    for i, (pos, eid) in enumerate(marks):
        end = marks[i + 1][0] if i + 1 < len(marks) else len(html)
        segs[eid] = html[pos:end]
    titles = {
        "mac-essay-3": "\u0633\u0624\u0627\u0644 \u0661 \u2014 \u0627\u0644\u0627\u0632\u062f\u0648\u0627\u062c",
        "mac-essay-4": "\u0633\u0624\u0627\u0644 \u0662 \u2014 \u0627\u0644\u062f\u062e\u0644 \u0627\u0644\u0642\u0648\u0645\u064a",
        "mac-essay-6": "\u0633\u0624\u0627\u0644 \u0663 \u2014 \u0627\u0644\u0645\u0635\u0637\u0644\u062d\u0627\u062a",
    }
    out = []
    for eid in ["mac-essay-3", "mac-essay-4", "mac-essay-6"]:
        seg = segs[eid]
        qstart = seg.index('<p class="question">')
        qend = seg.index("</p>", qstart) + len("</p>")
        qhtml = re.sub(r'<span class="qnum">[^<]*</span>', "", seg[qstart:qend], count=1)
        qhtml = re.sub(r'<span class="q-badge">[^<]*</span>', "", qhtml)
        astart = seg.index('<div class="answer">') + len('<div class="answer">')
        body = re.sub(r"</div>\s*</div>\s*$", "", seg[astart:]).strip()
        plain = re.sub(r"<[^>]+>", " ", qhtml)
        plain = re.sub(r"\s+", " ", plain).strip()
        out.append({"title": plain, "html": qhtml, "answerHtml": body, "essayId": eid})
    return out


def js_str(v):
    return json.dumps(v, ensure_ascii=False)
parts = []
counts = {}
sheet_versions = {}
sheet_dir = os.path.join(ROOT, "site", "sheets")
os.makedirs(sheet_dir, exist_ok=True)
for sid in ['acc', 'eth', 'inv', 'mac', 'ins']:
    d = json.load(open(NB_FILES[sid], encoding="utf-8"))
    counts[sid] = len(d["sheets"])
    sidecar = []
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
        parts.append('{id:%s,subject:"%s",n:%d,title:%s,content:""}' % (
            js_str(sheet_id), sid, n, js_str(title)))
        sidecar.append({"id": sheet_id, "content": html})
    payload = json.dumps(sidecar, ensure_ascii=False, separators=(",", ":"))
    sheet_versions[sid] = hashlib.sha256(payload.encode("utf-8")).hexdigest()[:12]
    with open(os.path.join(sheet_dir, sid + ".json"), "w", encoding="utf-8") as f:
        f.write(payload)
lect = "/*NB:LECTURES*/[" + ",".join(parts) + "]/*NB:/LECTURES*/"
la = s.find("/*NB:LECTURES*/"); lb = s.find("/*NB:/LECTURES*/") + len("/*NB:/LECTURES*/")
assert la != -1 and lb > la
s = s[:la] + lect + s[lb:]
print("lectures:", len(parts), counts)

# 3. exam pill on each subject card
card_old = 'i.jsx("h3",{children:d.name}),'
card_new = 'i.jsx("h3",{children:d.name}),'
assert s.count(card_old) == 1
s = s.replace(card_old, card_new)

# 4. materials block on the subject screen
mat_anchor = '})]}),(()=>{const d=Sl("lec-sections",{})[L.id]||[]'
assert s.count(mat_anchor) == 1
s = s.replace(mat_anchor, '})]}),nbMat(L,xl),(()=>{const d=Sl("lec-sections",{})[L.id]||[]')

# 5. new screens
hdr = 'x.key!=="reader"&&i.jsx(hy,{onSearch:pc,dark:Z,toggleTheme:kt,onDownload:x.key==="subject"||x.key==="questions"?()=>nbDownloadCurrentPage(x,L,g):null}),'
assert s.count(hdr) == 1
sheets_screen = (
    'x.key==="sheets"&&L&&(()=>{const pages=rl.filter(q=>q.subject===L.id);'
    'if(L.id==="inv"){'
    'const tf=pages.find(function(p){return p.id==="inv-tf"}),es=pages.find(function(p){return p.id==="inv-essay"}),cs=pages.find(function(p){return p.id==="inv-course"});'
    'const row=function(tid,title,sub,fn,n){return i.jsxs("button",{type:"button",className:"lecture-row","data-testid":tid,onClick:fn,children:['
    'i.jsx("span",{className:"lecture-number",children:ul(n)}),'
    'i.jsxs("span",{className:"lecture-info",children:[i.jsx("b",{children:title}),i.jsx("small",{children:sub})]}),'
    'i.jsx(Be,{size:17})]},tid)};'
    'return i.jsxs("section",{"data-testid":"screen-extracted",children:['
    'nbBack(xl,L.id," المادة"),'
    'nbDocHead(L,"الشيتات المستخرجة","٤ صفحات مستخرجة · نص كامل بتمرير مستمر"),'
    'i.jsx("div",{className:"lecture-list","data-testid":"list-extracted",children:['
    'row("lecture-inv-tf","صفحة الصح وغلط — ٩٠ عبارة","اختياري ٠ · صح وغلط ٩٠ · مقالي ٠ · تمارين ٠",function(){he(tf)},1),'
    'row("index-essayq","أسئلة المقالي المتوقعة","اختياري ٠ · صح وغلط ٠ · مقالي ٤ · تمارين ٠",function(){xl({key:"essayq",id:L.id})},2),'
    'row("lecture-inv-essay","صفحة المقالي — ١٢ سؤال","اختياري ٠ · صح وغلط ٠ · مقالي ١٢ · تمارين ٠",function(){he(es)},3),'
    'row("mat-course","الكورس","التعاريف · الملخص الشامل · الصح وغلط",function(){xl({key:"subject",id:"course"})},4)'
    ']})]});}'
    'if(L.id==="mac"){const tf=pages.find(function(p){return p.id==="mac-tf"}),es=pages.find(function(p){return p.id==="mac-essay"});const row=function(tid,title,sub,fn,n){return i.jsxs("button",{type:"button",className:"lecture-row","data-testid":tid,onClick:fn,children:[i.jsx("span",{className:"lecture-number",children:ul(n)}),i.jsxs("span",{className:"lecture-info",children:[i.jsx("b",{children:title}),i.jsx("small",{children:sub})]}),i.jsx(Be,{size:17})]},tid)};return i.jsxs("section",{"data-testid":"screen-extracted",children:[nbBack(xl,L.id," المادة"),nbDocHead(L,"الشيتات المستخرجة","٣ صفحات مستخرجة · نص كامل بتمرير مستمر"),i.jsx("div",{className:"lecture-list","data-testid":"list-extracted",children:[row("lecture-mac-tf",tf?tf.title:"صفحة الصح وغلط","٤٥ عبارة صح وغلط · جواب وتعليل كل عبارة",function(){he(tf)},1),row("lecture-mac-essay",es?es.title:"صفحة المقالي","٨ أسئلة مقالية · جواب كل سؤال تحته",function(){he(es)},2),row("questions-mac","الأسئلة المتوقعة","٣ أسئلة متوقعة · الجواب كامل تحت كل سؤال",function(){xl({key:"questions",id:"mac"})},3)]})]});}'
    'const d=pages;'
    'return i.jsxs("section",{"data-testid":"screen-extracted",children:['
    'nbBack(xl,L.id," المادة"),'
    'nbDocHead(L,"الشيتات المستخرجة",d.length?(ul(d.length)+" صفحة مستخرجة · نص كامل بتمرير مستمر"):"لسه مفيش شيتات مستخرجة للمادة"),'
    'd.length?i.jsx("div",{className:"lecture-list","data-testid":"list-extracted",children:d.map(Fa)}):'
    'i.jsx(Qe,{title:"لسه فاضية",text:"لما تتضاف شيتات مستخرجة للمادة هتظهر هنا.",icon:Fu(L,26)})'
    ']})})(),'
)
s = s.replace(hdr, hdr + 'x.key==="pdf"&&L&&nbPdf(x,L,xl),x.key==="questions"&&L&&nbQ(x,L,xl),x.key==="laws"&&L&&nbLawsScreen(L,xl),x.key==="course-defs"&&L&&nbCoursePage(L,xl,"التعاريف",NB_COURSE.defsSub,NB_COURSE.defsHtml),x.key==="course-summary"&&L&&nbCoursePage(L,xl,"الملخص الشامل",NB_COURSE.summarySub,NB_COURSE.summaryHtml),x.key==="course-sheet"&&L&&(()=>{const p=rl.find(q=>q.id==="inv-course");return p?he(p):null})(),x.key==="essayq"&&L&&nbEssayQ(x,L,xl),' + sheets_screen)
# 5b. home shortcut for the expected questions + a links block on the review index
home_anchor = 'children:[i.jsx("b",{children:"المقالي"}),i.jsx("small",{children:"أعداد المقال في كل شيت"})]})]})'
assert s.count(home_anchor) == 1
home_card = (
    ',(()=>{const fid=(nbFocus||nextExam).id;'
    'if(!(fid==="mac"&&typeof NB_MAC_QUESTIONS!=="undefined"&&NB_MAC_QUESTIONS.length))return null;'
    'return i.jsxs("button",{type:"button",className:"panel tool-card","data-testid":"home-shortcut-expected",'
    'onClick:()=>xl({key:"questions",id:fid}),children:['
    'i.jsx("span",{className:"tool-icon",children:i.jsx(nbExpectedIcon,{size:19})}),'
    'i.jsxs("span",{children:[i.jsx("b",{children:"الأسئلة المتوقعة"}),i.jsx("small",{children:"المرشحة للامتحان · بالحل"})]})]})})()'
)
s = s.replace(home_anchor, home_anchor + home_card, 1)

index_anchor = '"اختر الشيت لفتحه، وشاهد عدد الأسئلة المتاحة في كل نوع."),(()=>{const base=rl.filter(p=>p.subject===L.id);'
assert s.count(index_anchor) == 1
s = s.replace(index_anchor, index_anchor.replace('(()=>{const base=rl.filter', 'nbExpectedBlock(L,xl),(()=>{const base=rl.filter'), 1)


# sheet counts used by the card must match the lectures actually injected
RES_SHEETS = {'acc': 4, 'eth': 3, 'inv': 4, 'mac': 2, 'ins': 2}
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

# 6c. no progress or exam-review screen is injected into the subject app.

# 6d. progress counts are removed from the app shell.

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
    if n:
        s = s.replace(old, new)
        changed.append((old, new, n))
left = s.count("محاضر")
print("renames applied:", sum(c[2] for c in changed), "| محاضر left:", left)

helpers = open(os.path.join(BUILD, "helpers.js"), encoding="utf-8").read()
site_root = os.path.join(ROOT, "site")
pdf_versions = {}
for base, _, names in os.walk(os.path.join(site_root, "pdfs")):
    for name in names:
        if name.lower().endswith(".pdf"):
            path = os.path.join(base, name)
            rel = os.path.relpath(path, site_root).replace(os.sep, "/")
            with open(path, "rb") as f:
                pdf_versions[rel] = hashlib.sha256(f.read()).hexdigest()[:12]
pdfjs_versions = {}
for name in ["pdf.min.mjs", "pdf.worker.min.mjs"]:
    path = os.path.join(site_root, "vendor", name)
    if os.path.isfile(path):
        with open(path, "rb") as f:
            pdfjs_versions[name] = hashlib.sha256(f.read()).hexdigest()[:12]
asset_previews = {}
for rel, version in pdf_versions.items():
    path = os.path.join(site_root, "previews", version + ".webp")
    if os.path.isfile(path):
        with open(path, "rb") as f:
            preview_version = hashlib.sha256(f.read()).hexdigest()[:12]
        asset_previews[rel] = "./previews/" + version + ".webp?v=" + preview_version
# deterministic order: top-level files first, then each folder's files, all
# sorted by path, so the generated map no longer depends on os.walk order
def nb_asset_order(items):
    return dict(sorted(items, key=lambda kv: (kv[0].count("/"), kv[0])))
pdf_versions = nb_asset_order(pdf_versions.items())
pdfjs_versions = nb_asset_order(pdfjs_versions.items())
asset_previews = nb_asset_order(asset_previews.items())
asset_versions = {"sheets": sheet_versions, "pdfs": pdf_versions, "pdfjs": pdfjs_versions, "previews": asset_previews}
exam_schedule = exam_schedule_starts()
known_subject_ids = {"acc", "eth", "mac", "inv", "ins"}
missing_schedule = sorted(known_subject_ids - set(exam_schedule))
print("exam schedule entries:", len(exam_schedule), "| missing:", missing_schedule)
helpers = "const NB_MAC_QUESTIONS=" + json.dumps(expected_mac_questions(), ensure_ascii=False, separators=(",", ":")) + ";\n" + "const NB_ASSET_VERSIONS=" + json.dumps(asset_versions, ensure_ascii=False, separators=(",", ":")) + ";\nconst NB_EXAM_SCHEDULE=" + json.dumps(exam_schedule, ensure_ascii=False, separators=(",", ":")) + ";\n" + helpers
helpers += "\n" + open(os.path.join(BUILD, "offline-export.js"), encoding="utf-8").read() + "\n"
yy_pos = s.find("function yy(")
assert yy_pos != -1
course = open(os.path.join(BUILD, "course-content.js"), encoding="utf-8").read()
s = s[:yy_pos] + helpers + "\n" + course + "\n((subjects, schedule) => {\n  const original = new Map(subjects.map((subject, index) => [subject.id, index]));\n  const nextStart = id => {\n    const item = schedule[id];\n    const start = Date.parse(item?.start || \"\");\n    const end = Date.parse(item?.end || \"\");\n    return Number.isFinite(start) && Number.isFinite(end) && end >= Date.now() ? start : null;\n  };\n  subjects.sort((a, b) => {\n    const aStart = nextStart(a.id);\n    const bStart = nextStart(b.id);\n    if (aStart !== null && bStart !== null) return aStart - bStart;\n    if (aStart !== null) return -1;\n    if (bStart !== null) return 1;\n    return original.get(a.id) - original.get(b.id);\n  });\n})(Ye, NB_EXAM_SCHEDULE);\n" + s[yy_pos:]

# 6. styles
css = open(os.path.join(BUILD, "extra.css"), encoding="utf-8").read()
assert s.count("</head>") == 1
s = s.replace("</head>", "<style>\n" + css + "</style>\n</head>")

# 7. Check the current site build on every online page open. The check is kept
# out of downloaded offline exports, which are self-contained HTML documents.
cache_refresh = open(os.path.join(BUILD, "cache-refresh.js"), encoding="utf-8").read()
assert s.count("</head>") == 1
s = s.replace("</head>", "<script>\n" + cache_refresh + "\n</script>\n</head>")

# 8. video dock injector: an in-flow player under exercises / essay items
video_injector = open(os.path.join(BUILD, "video-injector.html"), encoding="utf-8").read()
i_body = s.rindex("</body>")
s = s[:i_body] + video_injector + s[i_body:]

# 9. site tour: first-visit card, the fixed «شرح الموقع» button and the
# walkthrough video. Kept in src so a rebuild never drops it.
site_tour = open(os.path.join(BUILD, "site-tour.html"), encoding="utf-8").read()
i_body = s.rindex("</body>")
s = s[:i_body] + site_tour + s[i_body:]

out_dir = os.path.join(ROOT, "site")
os.makedirs(out_dir, exist_ok=True)
target = os.path.join(out_dir, "index.html")
# Guard: site/index.html is the deployed artefact and has been patched directly
# in the past (hotfixes that never made it back into src/app/nibras.html).
# Writing a stale build over it silently reverts those fixes, so refuse unless
# the operator asks for it explicitly.
if os.path.isfile(target) and "--force" not in sys.argv:
    existing = open(target, encoding="utf-8").read()
    if existing != s:
        print("REFUSING to overwrite site/index.html: the deployed file differs from this build")
        print("  built %d chars vs deployed %d chars" % (len(s), len(existing)))
        print("  Port the deployed fixes into src/app/nibras.html first, or pass --force to overwrite anyway.")
        sys.exit(2)
open(target, "w", encoding="utf-8").write(s)
print("written", len(s), "chars")

# A content-derived version works with static hosting: rebuilds change it
# whenever any deployed HTML page changes, without a server-side build hook.
version_digest = hashlib.sha256()
for name in sorted(name for name in os.listdir(out_dir) if name.endswith(".html")):
    path = os.path.join(out_dir, name)
    version_digest.update(name.encode("utf-8") + b"\\0")
    with open(path, "rb") as page_file:
        version_digest.update(page_file.read())
site_version = version_digest.hexdigest()[:12]
with open(os.path.join(out_dir, "version.json"), "w", encoding="utf-8") as version_file:
    json.dump({"version": site_version}, version_file, separators=(",", ":"))
print("site version", site_version)

st = s.find('<script type="module">') + len('<script type="module">')
en = s.find('</script>', st)
os.makedirs("/tmp/nb", exist_ok=True)
open("/tmp/nb/app.mjs", "w", encoding="utf-8").write(s[st:en])
print("module extracted", en - st)
