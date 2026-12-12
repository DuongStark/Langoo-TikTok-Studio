"""Timeline ước lượng (chưa có giọng) để xem thử hình: out/sy01-otoshi/tl_est.json"""
import sys, json
sys.path.insert(0, 'scripts'); sys.argv = ['studio.py']
import studio as S
ep_id, d, out, pub = S.ep_paths('sy01-otoshi')
tl, _ = S.plan(S.load_script(d), d, real_audio=False)
tl['audioSrc'] = 'episodes/hd03-dango/audio.m4a'
open('out/sy01-otoshi/tl_est.json', 'w', encoding='utf8').write(json.dumps(tl, ensure_ascii=False))
print(tl['durationInFrames'], [(s['from'], s['to']) for s in tl['scenes']])
