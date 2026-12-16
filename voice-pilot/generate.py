#!/usr/bin/env python3
"""Generate only approved, fixed scripts; dry run by default. No secrets in outputs."""
import argparse, hashlib, json, os, pathlib, re, subprocess, urllib.request, urllib.error
ROOT=pathlib.Path(__file__).resolve().parent

def read_key():
    k=os.environ.get('ELEVENLABS_API_KEY','').strip()
    if k: return k
    try:
        p=subprocess.run(['security','find-generic-password','-s','elevenlabs','-w'],capture_output=True,text=True,timeout=10)
        if p.returncode==0 and p.stdout.strip(): return p.stdout.strip()
    except (OSError,subprocess.TimeoutExpired): pass
    raise RuntimeError('No accessible API key. Add the elevenlabs item in Keychain Access or set a private environment variable.')

def make_plan(items,voice,model,output):
    rows=[]; seen=set()
    for item in items:
        slug=item['id']
        if not re.fullmatch(r'[a-z0-9-]+',slug) or slug in seen: raise ValueError('Invalid or duplicate id')
        seen.add(slug)
        for lang in ('en','es'):
            text=item[lang].strip()
            if not text or len(text)>2000: raise ValueError('Invalid script length')
            digest=hashlib.sha256(json.dumps([voice, model, lang, text],ensure_ascii=False).encode()).hexdigest()[:16]
            name=f'{slug}-{lang}-{digest}.mp3'
            file=output/name
            cached=file.exists() and file.stat().st_size>300
            rows.append(dict(id=slug,language=lang,text=text,characters=len(text),filename=name,cached=cached))
    return rows

def generate(row,output,voice,model,key):
    if row['cached']: return
    req=urllib.request.Request('https://api.elevenlabs.io/v1/text-to-speech/'+voice+'?output_format=mp3_44100_128',data=json.dumps({'text':row['text'],'model_id':model,'language_code':row['language']}).encode(),headers={'xi-api-key':key,'Content-Type':'application/json','Accept':'audio/mpeg'},method='POST')
    try:
        with urllib.request.urlopen(req,timeout=120) as response:
            if 'audio' not in response.headers.get('Content-Type',''): raise RuntimeError('Unexpected media type')
            data=response.read(20_000_001)
        if not 300<len(data)<=20_000_000: raise RuntimeError('Unexpected audio length')
    except urllib.error.HTTPError as e: raise RuntimeError(f'ElevenLabs request failed with HTTP {e.code}; stopped without retry') from None
    dest=output/row['filename']; tmp=dest.with_suffix('.tmp'); tmp.write_bytes(data); tmp.replace(dest)
    row['cached']=True

def main():
    p=argparse.ArgumentParser();p.add_argument('--voice-id',default=os.environ.get('ELEVENLABS_VOICE_ID','preview'));p.add_argument('--model',default='eleven_multilingual_v2');p.add_argument('--manifest',type=pathlib.Path,default=ROOT/'narrations.json');p.add_argument('--output',type=pathlib.Path,default=ROOT/'audio');p.add_argument('--generate',action='store_true');p.add_argument('--max-characters',type=int,default=6000);a=p.parse_args()
    if not re.fullmatch(r'[A-Za-z0-9_-]+',a.voice_id):p.error('invalid voice ID')
    rows=make_plan(json.loads(a.manifest.read_text()),a.voice_id,a.model,a.output);pending=[r for r in rows if not r['cached']];cost=sum(r['characters'] for r in pending)
    print(json.dumps({'assets':len(rows),'cached':len(rows)-len(pending),'pending_characters':cost,'mode':'generate' if a.generate else 'dry-run'},indent=2))
    if not a.generate:return
    if a.voice_id=='preview':p.error('Provide the confirmed personal voice ID')
    if cost>a.max_characters:p.error('Character budget exceeded; no request sent')
    if pending:
        key=read_key();a.output.mkdir(parents=True,exist_ok=True)
        for row in pending:generate(row,a.output,a.voice_id,a.model,key)
    a.output.mkdir(parents=True,exist_ok=True)
    (a.output/'manifest.json').write_text(json.dumps([dict(id=r['id'],language=r['language'],text=r['text'],filename=r['filename']) for r in rows],ensure_ascii=False,indent=2))
if __name__=='__main__':main()
