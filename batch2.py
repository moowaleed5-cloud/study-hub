import json, re, os, glob, shutil

REPO = "/tmp/sh"
DL = "/downloads"
VID = "/workspace/cf-videos/videos"

# ---------- 1. tf rows get ids ----------
sheet_path = os.path.join(REPO, "src/sheets/مبدأ الاستثمار.json")
data = json.load(open(sheet_path, encoding="utf-8"))
tf = next(s for s in data["sheets"] if s["id"] == "inv-tf")
html = tf["html"]

groups = {
    4: "inv-tf-4-9", 18: "inv-tf-18-19", 45: "inv-tf-45-46",
    47: "inv-tf-47-48-49", 50: "inv-tf-50-51", 52: "inv-tf-52-53-55",
    61: "inv-tf-61-62", 63: "inv-tf-63-64", 78: "inv-tf-78-81-82",
}

parts = html.split("<tr")
out = [parts[0]]
n = 0
for chunk in parts[1:]:
    head = chunk.split(">", 1)[0]
    if "data-answer" in head:  # a data row (the header row carries <th> instead)
        n += 1
        rid = groups.get(n, "inv-tf-%d" % n)
        if "id=" in head:
            raise SystemExit("row already has id")
        out.append(' id="%s"' % rid + chunk)
    else:
        out.append(chunk)
html = "<tr".join(out)
assert n == 90, n
tf["html"] = html
json.dump(data, open(sheet_path, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
open(sheet_path, "a", encoding="utf-8").write("\n")
print("tf rows with ids:", len(re.findall(r'<tr id="', html)))

# ---------- 2. videos ----------
vids = {
 "inv-tf-4-9": ("inv-tf-4-9", 45.56, "ص/خ ٤ و٩ — العائد والمخاطرة والسيولة"),
 "inv-tf-18-19": ("inv-tf-18-19", 49.14, "ص/خ ١٨ و١٩ — السهم والسند"),
 "inv-tf-20": ("inv-tf-20", 45.56, "ص/خ ٢٠ — الكود الموحد"),
 "inv-tf-40": ("inv-tf-40", 45.56, "ص/خ ٤٠ — التجزئة ورأس المال"),
 "inv-tf-44": ("inv-tf-44", 45.54, "ص/خ ٤٤ — سعر الفتح بعد التجزئة"),
 "inv-tf-45-46": ("inv-tf-45-46", 45.53, "ص/خ ٤٥ و٤٦ — أثر التجزئة على المؤشر"),
 "inv-tf-58": ("inv-tf-58", 45.55, "ص/خ ٥٨ — الحد الأدنى للمقدم في الهامش"),
 "inv-tf-61-62": ("inv-tf-61-62", 60.11, "ص/خ ٦١ و٦٢ — نسبة المديونية والمهلة"),
 "inv-tf-63-64": ("inv-tf-63-64", 44.69, "ص/خ ٦٣ و٦٤ — تقييم الضمانات الإضافية"),
 "inv-tf-73": ("inv-tf-73", 45.56, "ص/خ ٧٣ — الدوافع الموضوعية والذاتية"),
 "inv-tf-78-81-82": ("inv-tf-78-81-82", 61.91, "ص/خ ٧٨ و٨١ و٨٢ — الترتيب وقرارات البناء"),
 "inv-tf-84": ("inv-tf-84", 45.59, "ص/خ ٨٤ — منحنى استيعاب المعلومات"),
 "inv-essay-1": ("inv-essay-1", 52.19, "المقالي ١ — عناصر الاستثمار المالي"),
 "inv-essay-2": ("inv-essay-2", 54.14, "المقالي ٢ — فئات المستثمرين الأفراد"),
 "inv-essay-4": ("inv-essay-4", 45.56, "المقالي ٤ — المعلومات ودرجة الاستيعاب"),
 "inv-tf-22": ("inv-tf-22", 45.59, "ص/خ ٢٢ — مدة التسوية والمقاصة"),
 "inv-tf-26": ("inv-tf-26", 45.55, "ص/خ ٢٦ — الاكتتاب المطلق والمغلق"),
 "inv-tf-34": ("inv-tf-34", 45.53, "ص/خ ٣٤ — حدود القيمة الاسمية"),
 "inv-tf-47-48-49": ("inv-tf-47-48-49", 57.74, "ص/خ ٤٧ و٤٨ و٤٩ — إجراءات التجزئة ومواعيدها"),
 "inv-tf-50-51": ("inv-tf-50-51", 47.55, "ص/خ ٥٠ و٥١ — معايير دراسة التجزئة"),
 "inv-tf-52-53-55": ("inv-tf-52-53-55", 59.06, "ص/خ ٥٢ و٥٣ و٥٥ — حالات الرفض والقبول"),
}

# downloads: <name>-<hash8>.mp4 ; match by longest known name prefix
files = sorted(glob.glob(os.path.join(DL, "*.mp4")))
names = sorted(vids.keys(), key=len, reverse=True)
copied = []
for f in files:
    base = os.path.basename(f)[:-4]
    for name in names:
        if base.startswith(name + "-"):
            shutil.copy(f, os.path.join(VID, name + ".mp4"))
            copied.append(name)
            break
    else:
        print("UNMATCHED", base)
print("copied", len(copied), "unique", len(set(copied)))

vp = os.path.join(REPO, "site/videos/videos.json")
d = json.load(open(vp, encoding="utf-8"))
for key, (fname, dur, label) in vids.items():
    d["items"][key] = {"file": fname + ".mp4", "title": "فيديو شرح السؤال",
                       "label": label, "duration": dur, "badge": "جديد"}
d["version"] = "11"
json.dump(d, open(vp, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
open(vp, "a", encoding="utf-8").write("\n")
print("videos.json items:", len(d["items"]), "version", d["version"])
print("inv keys:", sum(1 for k in d["items"] if k.startswith("inv-")))
