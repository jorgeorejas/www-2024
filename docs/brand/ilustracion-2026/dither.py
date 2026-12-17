import sys
from PIL import Image
import numpy as np
src=Image.open("ilustracion-3.png").convert("RGB")
names=["bg","hair","skin","shirt","line"]
cols=np.array([[251,250,246],[25,21,18],[239,163,122],[61,94,129],[0,0,0]])
PAPER=np.array([251,250,246],dtype=np.uint8)
ink={"bg":(PAPER,0.0),"hair":((16,15,15),0.86),"skin":((196,104,58),0.7),"shirt":((32,94,166),0.8),"line":((16,15,15),0.97)}
def bayer(n):
    m=np.array([[0,2],[3,1]])
    while m.shape[0]<n: m=np.block([[4*m,4*m+2],[4*m+3,4*m+1]])
    return (m+0.5)/m.size
def run(scale,mode,out):
    W=1024//scale
    s=np.array(src.resize((W,W),Image.LANCZOS)).astype(int)
    d=((s[:,:,None,:]-cols[None,None])**2).sum(-1)
    lab=d.argmin(-1); far=d.min(-1)>900
    lum=s.mean(-1)
    lab[far&(lum<170)]=4; lab[far&(lum>=170)]=0
    cov=np.zeros((W,W))
    for i,n in enumerate(names): cov[lab==i]=ink[n][1]
    if mode=="bayer":
        B=np.tile(bayer(8),(W//8+1,W//8+1))[:W,:W]; on=B<cov
    else:
        on=np.zeros((W,W),bool); err=np.zeros((W+1,W+2))
        for y in range(W):
            for x in range(W):
                v=cov[y,x]+err[y,x+1]; o=v>=0.5; on[y,x]=o; e=v-o
                err[y,x+2]+=e*7/16; err[y+1,x]+=e*3/16; err[y+1,x+1]+=e*5/16; err[y+1,x+2]+=e/16
    img=np.zeros((W,W,3),np.uint8)+PAPER
    for i,n in enumerate(names): img[(lab==i)&on]=ink[n][0]
    Image.fromarray(img).resize((W*scale,W*scale),Image.NEAREST).save(out)
run(4,"fs","dither-fs.png"); run(4,"bayer","dither-bayer.png")
