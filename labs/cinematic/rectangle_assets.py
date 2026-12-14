import pipeline as p
from pathlib import Path
import json, time, hashlib
out=Path("cinematic-output")
(out/"assets").mkdir(parents=True,exist_ok=True)
# Narrow visual nouns rather than long search phrases; keep the pool diverse.
queries=["intitle:poster","intitle:bookcover OR intitle:\"book cover\"","intitle:magazine intitle:cover","intitle:certificate","intitle:postcard","intitle:envelope","intitle:manuscript","intitle:passport","intitle:stamp","intitle:ticket","intitle:letter","intitle:document","intitle:photograph","intitle:album intitle:cover","intitle:painting"]
found=[]; seen=set()
for query in queries:
    try:
        pages=p.search(query)
    except Exception as exc:
        print("Search failure",query,exc,flush=True)
        continue
    count=0
    for page in pages:
        a=p.candidate(page)
        if not a or a["id"] in seen: continue
        path=out/"assets"/(str(a["id"])+".jpg")
        try:
            data=p.fetch(a["download"],p.MEDIA,20*1024*1024)
            if not data.startswith(b"\xff\xd8\xff"): raise ValueError("not JPEG")
            path.write_bytes(data)
            p.run("ffmpeg","-v","error","-xerror","-i",str(path),"-frames:v","1","-f","null","-")
            a.update(file=str(path.relative_to(out)),sha256=hashlib.sha256(data).hexdigest(),query=query,changes="Crop and grade for draft film")
            found.append(a);seen.add(a["id"]);count+=1
            print("Accepted",a["title"],a["license"],flush=True)
        except Exception as exc:
            path.unlink(missing_ok=True);print("Skip",exc,flush=True)
        if count>=5: break
        time.sleep(.2)
    if len(found)>=55: break
    time.sleep(.3)
(out/"manifest.json").write_text(json.dumps(found,ensure_ascii=False,indent=2))
(out/"ATTRIBUTION.md").write_text("# Candidate asset credits\n\n"+ "\n".join(f'- {a["title"]} — {a["author"]}; {a["license"]} {a["license_url"]}; {a["source"]}' for a in found))
print("Total",len(found),flush=True)

if len(found)<15: raise RuntimeError(f'Insufficient photo pool: {len(found)}')
