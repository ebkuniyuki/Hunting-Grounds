import sys,glob
from PIL import Image
out=sys.argv[1]; R=[]
for x in sys.argv[2:]:
    L=sorted(glob.glob(f'/tmp/v/{x}/*.jpg')); k=max(1,-(-len(L)//11)); L=L[::k][:11]
    r=Image.new('RGB',(11*170,302))
    for i,p in enumerate(L): r.paste(Image.open(p).resize((168,299)),(i*170,0))
    R.append(r)
S=Image.new('RGB',(1870,302*len(R)))
for i,r in enumerate(R): S.paste(r,(0,302*i))
S.save(f'/tmp/v/{out}.jpg',quality=88)
