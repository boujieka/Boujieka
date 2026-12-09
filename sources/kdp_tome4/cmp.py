import sys, numpy as np, cv2
from PIL import Image
for p in sys.argv[1:]:
    a=np.array(Image.open(f'up/{p}.png').convert('RGB')); b=np.array(Image.open(f'fin/{p}.png').convert('RGB'))
    d=(np.abs(a.astype(int)-b.astype(int)).sum(2)>40).astype('uint8'); d[-250:,-300:]=0
    d=cv2.dilate(d,np.ones((40,40),np.uint8)); n,lab,st,_=cv2.connectedComponentsWithStats(d); tiles=[]
    for i in range(1,n):
        x,y,w,h,ar=st[i]
        if ar<3000: continue
        t=Image.new('RGB',(w*2+20,h),'white');t.paste(Image.fromarray(a[y:y+h,x:x+w]),(0,0));t.paste(Image.fromarray(b[y:y+h,x:x+w]),(w+20,0));tiles.append(t)
    if not tiles: print(p,0); continue
    W=max(t.width for t in tiles);H=sum(t.height+10 for t in tiles);sh=Image.new('RGB',(W,H),'gray');y=0
    for t in tiles: sh.paste(t,(0,y));y+=t.height+10
    sc=min(1,1500/W,1800/H); sh=sh.resize((int(W*sc),int(H*sc))); sh.save(f'rev8w/{p}_cmp.png'); print(p,len(tiles),sh.size)
