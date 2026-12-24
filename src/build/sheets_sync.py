"""Compare extracted page bodies in a built index.html against the grouped page JSONs."""
import json, re, sys, glob, os

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SHEETS = os.path.join(ROOT, "src", "sheets")

NB_FILES = {
    "acc": os.path.join(SHEETS, "\u0627\u0644\u0645\u062d\u0627\u0633\u0628\u0629 \u0627\u0644\u0645\u062a\u0648\u0633\u0637\u0629 \u0661.json"),
    "eth": os.path.join(SHEETS, "\u0623\u062e\u0644\u0627\u0642\u064a\u0627\u062a \u0627\u0644\u0623\u0639\u0645\u0627\u0644 \u0648\u0627\u0644\u062d\u0648\u0643\u0645\u0629.json"),
    "mac": os.path.join(SHEETS, "\u0645\u0628\u0627\u062f\u0626 \u0627\u0644\u0627\u0642\u062a\u0635\u0627\u062f \u0627\u0644\u0643\u0644\u064a.json"),
    "inv": os.path.join(SHEETS, "\u0645\u0628\u062f\u0623 \u0627\u0644\u0627\u0633\u062a\u062b\u0645\u0627\u0631.json"),
    "ins": os.path.join(SHEETS, "\u0627\u0644\u062a\u0623\u0645\u064a\u0646 \u0648\u0625\u062f\u0627\u0631\u0629 \u0627\u0644\u0645\u062e\u0627\u0637\u0631.json"),
}

def built_sheets(path):
    s = open(path, encoding="utf-8").read()
    a = s.index("/*NB:LECTURES*/") + len("/*NB:LECTURES*/")
    b = s.index("/*NB:/LECTURES*/")
    region = s[a:b]
    out = {}
    for m in re.finditer(r'\{id:"([^"]+)",subject:"([^"]+)",n:(\d+),title:("(?:[^"\\]|\\.)*"),content:("(?:[^"\\]|\\.)*")\}', region):
        out[m.group(1)] = {
            "subject": m.group(2), "n": int(m.group(3)),
            "title": json.loads(m.group(4)), "content": json.loads(m.group(5)),
        }
    built_dir = os.path.dirname(os.path.abspath(path))
    for sid in NB_FILES:
        sidecar_path = os.path.join(built_dir, "sheets", sid + ".json")
        if not os.path.isfile(sidecar_path):
            continue
        for page in json.load(open(sidecar_path, encoding="utf-8")):
            if page["id"] in out:
                out[page["id"]]["content"] = page["content"]
    return out

def normalize(title, html):
    """The same two edits the build makes: drop a leading h2 equal to the title, rename .note."""
    m = re.search(r"\s*<h2>(.*?)</h2>", html, re.S)
    if m:
        h2 = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", m.group(1))).strip()
        if h2 == re.sub(r"\s+", " ", title).strip():
            html = html[:m.start()] + html[m.end():]
    return html.replace('class="note"', 'class="sheet-note"')


def json_sheets():
    out = {}
    for sid, path in NB_FILES.items():
        d = json.load(open(path, encoding="utf-8"))
        for n, sh in enumerate(d["sheets"], 1):
            page_id = sh.get("id", "%s-%d" % (sid, n))
            out[page_id] = {"subject": sid, "n": n, "title": sh["title"], "content": normalize(sh["title"], sh["html"])}
    return out

if __name__ == "__main__":
    target = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "site", "index.html")
    b, j = built_sheets(target), json_sheets()
    print("built:", len(b), "json:", len(j))
    missing = set(j) - set(b); extra = set(b) - set(j)
    if missing: print("missing in built:", sorted(missing)[:10])
    if extra: print("extra in built:", sorted(extra)[:10])
    diffs = [k for k in j if k in b and (b[k]["title"] != j[k]["title"] or b[k]["content"] != j[k]["content"])]
    print("sheets differing:", len(diffs))
    for k in diffs[:10]:
        print(" ", k, b[k]["title"], "| content equal:", b[k]["content"] == j[k]["content"])
