# compõe os renders transparentes sobre um fundo de estúdio
import numpy as np, glob, sys
from PIL import Image
for p in sys.argv[1:]:
    a=np.asarray(Image.open(p).convert("RGBA")).astype(float)/255; h,w=a.shape[:2]; y,x=np.mgrid[0:h,0:w]; r=np.hypot((x/w-.5)*1.1,(y/h-.52)*1.0)
    g=np.clip(1-r*1.15,0,1)[...,None]**.9; bg=np.array([.33,.40,.46])*(1-g)+np.array([.86,.90,.93])*g
    o=a[...,:3]*a[...,3:]+bg*(1-a[...,3:]) if a[...,3].min()<1 else a[...,:3]
    Image.fromarray((o*255).astype("uint8")).save(p.replace("render_","img_").replace(".png",".jpg"),quality=92)
