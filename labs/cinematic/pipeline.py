"""Experimental external photo acquisition and silent match-cut encoding."""
import argparse, hashlib, html, json, re, subprocess, time
from pathlib import Path
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, build_opener, HTTPRedirectHandler

HOST="commons.wikimedia.org"
MEDIA="upload.wikimedia.org"
UA="LazarusCinematicLab/0.1 (https://github.com/AzrielChoerulHakim/lazarus-design-os)"
LICENSES={"CC0","CC0 1.0","Public domain","CC BY 2.0","CC BY 2.5","CC BY 3.0","CC BY 4.0"}
QUERIES=["brutalist facade rectangular window","architectural door","framed painting museum","historical book cover","typewriter paper","printed document"]

def safe_url(url,host):
    try:
        p=urlsplit(url)
        return p.scheme=="https" and p.netloc==host
    except (ValueError, TypeError):
        return False

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):
        raise ValueError("Redirect refused")

def fetch(url,host,limit):
    if not safe_url(url,host):
        raise ValueError("Unexpected host")
    with build_opener(NoRedirect()).open(Request(url,headers={"User-Agent":UA}),timeout=25) as response:
        data=response.read(limit+1)
        if len(data)>limit:
            raise ValueError("Response too large")
        return data

def candidate(p):
    try:
        i=p["imageinfo"][0]
        m=i["extmetadata"]
        def val(k):
            return html.unescape(re.sub(r"<[^>]*>","",m.get(k,{}).get("value",""))).strip()
        lic,author,licurl=val("LicenseShortName"),val("Artist"),val("LicenseUrl")
        url=i.get("thumburl",i["url"])
        if lic not in LICENSES or not author or val("Restrictions"):
            return None
        if lic.startswith("CC") and not licurl.startswith("https://creativecommons.org/"):
            return None
        if i["mime"]!="image/jpeg" or min(i["width"],i["height"])<700:
            return None
        if not safe_url(url,MEDIA) or not safe_url(i["descriptionurl"],HOST):
            return None
        return dict(id=int(p["pageid"]),title=p["title"],author=author,license=lic,
                    license_url=licurl,source=i["descriptionurl"],download=url)
    except (KeyError, IndexError, TypeError, ValueError):
        return None

def search(query):
    q=dict(action="query",format="json",formatversion=2,generator="search",
           gsrsearch=query+" filetype:bitmap",gsrnamespace=6,gsrlimit=30,prop="imageinfo",
           iiprop="url|mime|size|extmetadata",iiurlwidth=1280,
           iiextmetadatafilter="LicenseShortName|LicenseUrl|Artist|Restrictions")
    result=json.loads(fetch("https://"+HOST+"/w/api.php?"+urlencode(q),HOST,4*1024*1024))
    if "error" in result:
        raise ValueError(str(result["error"]))
    return sorted(result.get("query",{}).get("pages",[]),key=lambda p:p.get("index",999))

def run(*args):
    subprocess.run(args,check=True,timeout=120)

def frames(n):
    if n<1:
        raise ValueError("No assets")
    return [max(4,round(30-22*i/max(1,n-1))) for i in range(n)]

def acquire(out):
    (out/"assets").mkdir(parents=True,exist_ok=True)
    found,seen=[],set()
    for query in QUERIES:
        try:
            pages=search(query)
        except Exception as e:
            print("Search failed",query,e,flush=True)
            continue
        count=0
        for p in pages:
            a=candidate(p)
            if not a or a["id"] in seen:
                continue
            path=out/"assets"/(str(a["id"])+".jpg")
            try:
                data=fetch(a["download"],MEDIA,20*1024*1024)
                if not data.startswith(b"\xff\xd8\xff"):
                    raise ValueError("Invalid JPEG")
                path.write_bytes(data)
                run("ffmpeg","-v","error","-xerror","-i",str(path),"-frames:v","1","-f","null","-")
                a.update(file=str(path.relative_to(out)),sha256=hashlib.sha256(data).hexdigest(),
                         query=query,retrieved_utc=time.strftime("%Y-%m-%dT%H:%M:%SZ",time.gmtime()),
                         changes="Center crop, scale, sequence")
                found.append(a)
                seen.add(a["id"])
                count+=1
                print("Accepted",a["title"],a["license"],flush=True)
            except Exception as e:
                path.unlink(missing_ok=True)
                print("Skipped",a["title"],e,flush=True)
            if count>=2:
                break
            time.sleep(0.5)
        time.sleep(1)
    (out/"manifest.json").write_text(json.dumps(found,ensure_ascii=False,indent=2))
    lines=["# Attribution","Automated screening only; manually clear sources and depicted subjects before publishing.",""]
    for a in found:
        lines.append(f'- {a["title"]} — {a["author"]}; {a["license"]} {a["license_url"]}; {a["source"]}; changes: {a["changes"]}')
    (out/"ATTRIBUTION.md").write_text("\n".join(lines)+"\n")
    if len(found)<6:
        raise RuntimeError(f"Need 6 distinct eligible photos, acquired {len(found)}")
    return found

def render(out,assets):
    seg=out/"segments"
    seg.mkdir(exist_ok=True)
    for i,(a,n) in enumerate(zip(assets,frames(len(assets)))):
        run("ffmpeg","-v","error","-y","-loop","1","-framerate","30","-i",str(out/a["file"]),
            "-vf","scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,setsar=1,format=yuv420p",
            "-frames:v",str(n),"-an","-c:v","libx264","-threads","2","-preset","fast","-crf","20",str(seg/f"{i:03}.mp4"))
    playlist=seg/"list.txt"
    playlist.write_text("".join(f"file '{i:03}.mp4'\n" for i in range(len(assets))))
    target=out/"matchcut-proof.mp4"
    run("ffmpeg","-v","error","-y","-f","concat","-safe","1","-i",str(playlist),"-c","copy","-movflags","+faststart",str(target))
    run("ffmpeg","-v","error","-xerror","-i",str(target),"-f","null","-")
    with (out/"ffprobe.json").open("w") as f:
        subprocess.run(["ffprobe","-v","error","-show_streams","-show_format","-of","json",str(target)],stdout=f,check=True,timeout=30)

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--out",type=Path,required=True)
    out=parser.parse_args().out
    out.mkdir(parents=True,exist_ok=True)
    render(out,acquire(out))
