import re, sys

APP = "/tmp/sh/src/app/nibras.html"
CSS = "/tmp/sh/src/build/extra.css"
MI = "/tmp/sh/site/merged-index.html"

s = open(APP, encoding="utf-8").read()
def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, (n, old[:80])
    s = s.replace(old, new, count)

# ---------- 1. home shortcuts follow the nearest-exam subject ----------
old_head = '(()=>{const homeOrder=Ye.slice(),nextExam=homeOrder[0],'
assert s.count(old_head) == 1
s = s.replace(old_head, '(()=>{const homeOrder=Ye.slice(),nextExam=homeOrder[0],'
    'nbFocus=(()=>{const it=NB_EXAM_SCHEDULE[nextExam.id],end=Date.parse(it&&it.end||"");return Number.isFinite(end)&&end>=Date.now()?nextExam:null})(),', 1)

rep('i.jsxs("div",{className:"section-head",children:[i.jsx("h2",{children:"اختصارات سريعة"})]})',
    'i.jsxs("div",{className:"section-head",children:[i.jsx("h2",{children:"اختصارات سريعة"}),nbFocus?i.jsx("span",{className:"subtle",children:"على مادة "+nbFocus.name}):null]})')

rep('"data-testid":"home-shortcut-tests",onClick:()=>xl({key:"study"})',
    '"data-testid":"home-shortcut-tests",onClick:()=>xl(nbFocus?{key:"quiz",id:nbFocus.id}:{key:"study"})')

rep('"data-testid":"home-shortcut-subjects",onClick:()=>xl({key:"subjects"})',
    '"data-testid":"home-shortcut-subjects",onClick:()=>xl(nbFocus?{key:"subject",id:nbFocus.id}:{key:"subjects"})')

rep('i.jsxs("a",{className:"panel tool-card",href:"./merged-index.html",style:{color:"inherit",textDecoration:"none"},"data-testid":"home-shortcut-index"',
    'i.jsxs("a",{className:"panel tool-card",href:nbFocus?"./merged-index.html#mi-"+nbFocus.id:"./merged-index.html",style:{color:"inherit",textDecoration:"none"},"data-testid":"home-shortcut-index"')

rep('"data-testid":"home-shortcut-essay",onClick:()=>xl({key:"summary",id:nextExam.id})',
    '"data-testid":"home-shortcut-essay",onClick:()=>xl({key:"summary",id:(nbFocus||nextExam).id})')

# ---------- 2. skip split into two buttons ----------
old_skip = ('qh("button",{type:"button",className:"button button-soft quiz-skip","data-testid":"skip-question",onClick:skip},"تخطي السؤال",qh(Be,{size:15})),')
new_skip = ('qh("div",{className:"quiz-skip-row"},'
    'qh("button",{type:"button",className:"button button-soft quiz-skip","data-testid":"skip-question",onClick:skip},"تخطي السؤال",qh(Be,{size:15})),'
    'qh("button",{type:"button",className:"button button-soft quiz-skip","data-testid":"prev-question",disabled:idx<=0,onClick:back},"رجوع للسؤال اللي قبله",qh(Ja,{size:15}))),')
rep(old_skip, new_skip)

# back(): return to the previous question, showing its recorded answer when there is one
old_back = 'const latest=_l.useRef();latest.current={commit,go};'
assert s.count(old_back) == 1
s = s.replace(old_back,
    'const back=()=>{if(idx<=0)return;autoRef.current=false;const prev=ans.current[idx-1];'
    'setSourceOpen(false);setExpectedGrade(null);setExpectedReferenceOpen(false);'
    'setIdx(idx-1);'
    'setCur(prev&&!prev.skipped?{...fresh,sel:prev.given==null?null:prev.given,revealed:true,timedOut:!!prev.timedOut}:fresh);'
    'setLeft(cfg.timer||0)};' + old_back, 1)

# ---------- 3. auto-skip after solving ----------
rep('function QuizRun({run,onDone,onExit}){\n  const {qs,cfg,counterTotals,counterTypes}=run;\n  const instant=true;',
    'function QuizRun({run,onDone,onExit}){\n  const {qs,cfg,counterTotals,counterTypes}=run;\n  const instant=true;\n'
    '  const autoSkip=Sl("qz-auto-skip",false);\n  const autoRef=_l.useRef(false);', 1)

a0 = s.index("const choose=o=>{")
a1 = s.index("const clearAnswer=", a0)
choose_src = s[a0:a1]
assert "setCur({...cur,sel:o,revealed:true})" in choose_src, choose_src
new_choose = choose_src.replace("setCur({...cur,sel:o,revealed:true})",
    "autoRef.current=!!autoSkip;setCur({...cur,sel:o,revealed:true})")
assert new_choose != choose_src
effect = ('   _l.useEffect(()=>{     if(!autoRef.current)return;     const t=setTimeout(()=>{autoRef.current=false;go()},900);'
          '     return()=>clearTimeout(t);   },[cur.revealed,cur.sel]);')
s = s[:a0] + new_choose + effect + s[a1:]

b0 = s.index("const next=()=>{")
b1 = s.index("const grade=(g,given)=>{", b0)
next_src = s[b0:b1]
assert next_src.lstrip().startswith("const next=()=>{")
s = s[:b0] + next_src.replace("const next=()=>{", "const next=()=>{autoRef.current=false;", 1) + s[b1:]

# settings switch component + insert into both setup screens
helper = ('function qzAutoSkipRow(){\n'
 '  const [on,setOn]=_l.useState(function(){return Sl("qz-auto-skip",false)});\n'
 '  return qh("div",{className:"qz-row qz-row-switch","data-testid":"row-auto-skip"},\n'
 '    qh("span",null,"سكيب تلقائي بعد الحل"),\n'
 '    qh("button",{type:"button",role:"switch","aria-checked":on,"data-testid":"toggle-auto-skip",'
 '"aria-label":"سكيب تلقائي بعد الحل",className:"qz-switch"+(on?" on":""),'
 'onClick:function(){const v=!on;setOn(v);re("qz-auto-skip",v)}},qh("span",{className:"qz-switch-knob"})));\n'
 '}\n')
anchor = 'function QuizRun({run,onDone,onExit}){'
assert s.count(anchor) == 1
s = s.replace(anchor, helper + anchor, 1)

n = s.count('qh("div",{className:"qz-settings"},')
assert n == 2, n
s = s.replace('qh("div",{className:"qz-settings"},', 'qh("div",{className:"qz-settings"},qzAutoSkipRow(),')

open(APP, "w", encoding="utf-8").write(s)
print("app patched", len(s))

# ---------- 4. css ----------
css = '''
/* شريط أزرار التخطي/الرجوع في الاختبار */
.quiz-skip-row{display:flex;gap:8px;margin:8px 0 12px;flex-wrap:wrap}
.quiz-skip-row .quiz-skip{flex:1 1 0;width:auto;min-width:0;min-height:44px;margin:0;font-size:12.5px;line-height:1.35;padding:8px 10px;white-space:normal;justify-content:center}
.quiz-skip-row .quiz-skip svg{flex:0 0 auto}
.quiz-skip-row .quiz-skip:disabled{opacity:.45;cursor:default}
@media(max-width:400px){.quiz-skip-row .quiz-skip{font-size:11.5px;padding:7px 8px;gap:4px}}
/* مفتاح السكيب التلقائي */
.qz-row-switch{gap:12px}
.qz-switch{position:relative;width:46px;height:26px;border-radius:999px;background:#cdd7dc;border:0;padding:0;cursor:pointer;flex:0 0 auto;transition:background .18s ease}
.qz-switch.on{background:#2f8b9b}
.qz-switch-knob{position:absolute;top:3px;inset-inline-start:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px #0003;transition:transform .18s ease}
.qz-switch.on .qz-switch-knob{transform:translateX(-20px)}
.qz-switch:focus-visible{outline:2px solid #48a0ad;outline-offset:2px}
html.dark .qz-switch{background:#3b4b52}
html.dark .qz-switch.on{background:#3fa4b5}
'''
open(CSS, "a", encoding="utf-8").write(css)
print("css appended")

# ---------- 5. merged index anchors ----------
mi = open(MI, encoding="utf-8").read()
pairs = [("أخلاقيات المهنة", "eth"), ("المحاسبة المتوسطة", "acc"), ("الاستثمار", "inv"),
         ("الاقتصاد الكلي", "mac"), ("التأمين", "ins")]
for name, sid in pairs:
    old = "<h2>%s <span class=\"tag\">" % name
    assert mi.count(old) == 1, (name, mi.count(old))
    mi = mi.replace(old, "<h2 id=\"mi-%s\" style=\"scroll-margin-top:18px\">%s <span class=\"tag\">" % (sid, name), 1)
open(MI, "w", encoding="utf-8").write(mi)
print("merged-index anchored")
