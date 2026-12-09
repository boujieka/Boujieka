import cv2,os
from PIL import Image, ImageFilter
sr=cv2.dnn_superres.DnnSuperResImpl_create(); sr.readModel('models/FSRCNN_x2.pb'); sr.setModel('fsrcnn',2)
for f in sorted(os.listdir('src')):
    o='up/'+f
    if os.path.exists(o): continue
    im=cv2.imread('src/'+f); out=sr.upsample(im)
    p=Image.fromarray(cv2.cvtColor(out,cv2.COLOR_BGR2RGB)).filter(ImageFilter.UnsharpMask(radius=1.2,percent=40,threshold=2))
    p.save(o); print(f,p.size,flush=True)
