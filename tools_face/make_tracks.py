"""Turn ElevenLabs character timings plus the audio loudness into mouth tracks for face-voice.js."""
import json, re, subprocess, sys, unicodedata
import numpy as np
U, A = sys.argv[1], sys.argv[2]; FPS = 25
MAP = {'a':(.95,.0,.15),'e':(.5,.0,.6),'i':(.28,.0,.75),'y':(.28,.0,.6),'o':(.6,.8,.0),'u':(.28,1.,.0),'w':(.15,1.,.0),
 'm':(0,0,0),'b':(0,0,0),'p':(0,0,0),'f':(.08,0,.1),'v':(.08,0,.1),'q':(.15,.8,0),'r':(.25,.35,0),'h':(.35,0,.1)}
out = {}
for l in ('en', 'es'):
    al = json.load(open('%s/face-%s.json' % (U, l)))
    C, S, E = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
    keep, depth = [], 0
    for c, s, e in zip(C, S, E):
        if c == '[': depth += 1
        if depth == 0: keep.append((c, s, e))
        if c == ']': depth -= 1
    raw = subprocess.run(['ffmpeg','-v','error','-i','%s/face-%s.mp3' % (A, l),'-f','f32le','-ac','1','-ar','16000','-'], stdout=subprocess.PIPE).stdout
    x = np.frombuffer(raw, np.float32); n = int(len(x) / 16000 * FPS) + 1; hop = 16000 // FPS
    rms = np.array([np.sqrt(np.mean(x[i*hop:(i+1)*hop] ** 2)) if len(x[i*hop:(i+1)*hop]) else 0 for i in range(n)])
    env = np.clip(rms / np.percentile(rms, 85), 0, 1.15) ** .6; env[rms < .006] = 0
    W = np.zeros((n, 3)); t = (np.arange(n) + .5) / FPS
    for c, s, e in keep:
        c = unicodedata.normalize('NFD', c.lower())[0]
        if not c.isalpha(): continue
        W[(t >= s - .02) & (t < max(e, s + .04))] = MAP.get(c, (.24, 0, .2))
    k = np.array([.25, .5, .25]); W = np.stack([np.convolve(W[:, i], k, 'same') for i in range(3)], 1) * env[:, None]
    enc = lambda v: ''.join(str(int(min(9, round(q * 9)))) for q in v)
    txt = ''.join(c for c, _, _ in keep); caps = []
    for m in re.finditer(r'[^.!?,]+[.!?,]*', txt):
        q = m.group().strip()
        if q: caps.append([round(keep[m.start() + len(m.group()) - len(m.group().lstrip())][1], 2), q])
    # join short comma pieces so each caption is readable
    J = []
    for s, q in caps:
        if J and not re.search(r'[.!?]$', J[-1][1]) and len(J[-1][1]) + len(q) < 74: J[-1][1] += ' ' + q
        else: J.append([s, q])
    J = [[s, q.replace('Doctor GPT', 'DR GPT™')] for s, q in J]
    cue = lambda w: round(keep[txt.lower().index(w)][1], 2)
    out[l] = {'fps': FPS, 'dur': round(n / FPS, 2), 'o': enc(W[:, 0]), 'r': enc(W[:, 1]), 'w': enc(W[:, 2]), 'caps': J,
      'smile': cue('smile' if l == 'en' else 'sonre'), 'wow': cue('surprised' if l == 'en' else 'sorprend')}
    print(l, out[l]['dur'], out[l]['smile'], out[l]['wow'], [c for c in J], float((W[:,0]>.3).mean()))
json.dump(out, open('/tmp/tracks.json', 'w'), ensure_ascii=False)
