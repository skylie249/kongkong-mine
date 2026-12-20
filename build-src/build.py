# 빌드: art.js + game.js 를 page.html에 넣고 눈 지킴이(숨기기 버전)를 붙여 index.html을 만듦
import os
d=os.path.dirname(os.path.abspath(__file__));root=os.path.join(d,'..')
r=lambda f:open(os.path.join(d,f),encoding='utf-8').read()
p=r('page.html').replace('/*@@GAME@@*/',r('art.js')+'\n'+r('game.js'))
if 'kkeye-css' not in p:
    i=p.rfind('</body>');p=p[:i]+r('eyecare.html')+p[i:]
open(os.path.join(root,'index.html'),'w',encoding='utf-8').write(p)
print(len(p))
