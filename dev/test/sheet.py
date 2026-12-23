import sys
from PIL import Image
fs=sys.argv[1:]
ims=[Image.open(f'/tmp/w/{f}.jpg') for f in fs]; w,h=ims[0].size
W=Image.new('RGB',(w*2,h*((len(fs)+1)//2)))
for i,m in enumerate(ims):W.paste(m,(w*(i%2),h*(i//2)))
W.save('/tmp/w/sheet.png')
