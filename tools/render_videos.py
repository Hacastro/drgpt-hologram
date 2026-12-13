"""Render a scene of the DR GPT Hologram to 9:16, 4:5 and 16:9 silent H.264 videos with a footer, plus posters.

Usage: python3 tools/render_videos.py SCENE SECONDS "Footer second line" [page_url]
Example: python3 tools/render_videos.py rocket 26 "Launch and booster catch · 3D illustration, not to scale"
Output: exports/video/hologram_<scene>_<format>_<date>_v1.mp4 and _poster_ .jpg
Needs: playwright with chromium, ffmpeg, the Inter font (set INTER_DIR).
The page clock is paused and stepped, so every frame is exact and the scene starts from its beginning.
"""
import os, sys, subprocess, datetime, shutil
from playwright.sync_api import sync_playwright

scene, secs, line2 = sys.argv[1], float(sys.argv[2]), sys.argv[3]
url = sys.argv[4] if len(sys.argv) > 4 else 'http://localhost:8822/test_page.html'
FPS = 24
fonts = os.environ.get('INTER_DIR', '/usr/share/fonts/opentype/inter/')
date = datetime.date.today().isoformat()
formats = [('9x16', 540, 960, 2, 34), ('4x5', 432, 540, 2.5, 30), ('16x9', 960, 540, 2, 30)]
os.makedirs('exports/video', exist_ok=True)
open('/tmp/holo_foot1.txt', 'w').write('DR GPT™ Labs Hologram · harveycastromd.com/tools/hologram')
open('/tmp/holo_foot2.txt', 'w').write(line2)
for name, w, h, dsf, fs in formats:
    fdir = '/tmp/holo_frames_' + name
    shutil.rmtree(fdir, ignore_errors=True); os.makedirs(fdir)
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=dsf)
        pg.clock.install(); pg.goto(url); pg.wait_for_timeout(5000)
        pg.clock.pause_at(pg.evaluate('Date.now()') + 500); pg.clock.run_for(500)
        pg.click('#iTouch'); pg.select_option('#mSel', scene); pg.keyboard.press('h')
        pg.add_style_tag(content='#toast,.mv-sign,#strip,#rk,#shareFab{display:none!important}')
        pg.clock.run_for(200)
        for i in range(int(secs * FPS)):
            pg.clock.run_for(int(1000 / FPS))
            pg.screenshot(path='%s/f%04d.jpg' % (fdir, i), type='jpeg', quality=92)
        b.close()
    out = 'exports/video/hologram_%s_%s_%s_v1' % (scene, name, date)
    vf = ("drawbox=x=0:y=ih-ih*0.085:w=iw:h=ih*0.085:color=black@0.55:t=fill,"
          "drawtext=fontfile=%sInter-SemiBold.otf:textfile=/tmp/holo_foot1.txt:fontcolor=white:fontsize=%d:x=(w-tw)/2:y=h-h*0.085+h*0.016,"
          "drawtext=fontfile=%sInter-Regular.otf:textfile=/tmp/holo_foot2.txt:fontcolor=0xc6d2dc:fontsize=%d:x=(w-tw)/2:y=h-h*0.085+h*0.016+%d,format=yuv420p"
          % (fonts, fs, fonts, fs * 7 // 10, fs + 8))
    subprocess.check_call(['ffmpeg', '-loglevel', 'error', '-y', '-framerate', str(FPS), '-i', fdir + '/f%04d.jpg', '-vf', vf,
                           '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-an', '-movflags', '+faststart', out + '.mp4'])
    subprocess.check_call(['ffmpeg', '-loglevel', 'error', '-y', '-ss', str(secs * 0.7), '-i', out + '.mp4', '-frames:v', '1', '-q:v', '3',
                           out.replace('_v1', '_poster_v1') + '.jpg'])
    print('wrote', out + '.mp4')
