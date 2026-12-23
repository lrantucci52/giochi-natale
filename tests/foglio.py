import sys,os
from PIL import Image,ImageDraw
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); im=[]
for f in sys.argv[4:]:
    if not os.path.exists(f): print('manca',f); continue
    i=Image.open(f).convert('RGB'); i=i.resize((w,int(i.height*w/i.width))); ImageDraw.Draw(i).text((5,3),os.path.basename(f),fill='red'); im.append(i)
h=max(i.height for i in im); r=-(-len(im)//cols); s=Image.new('RGB',(cols*w,r*h),'gray')
for k,i in enumerate(im): s.paste(i,((k%cols)*w,(k//cols)*h))
s.save(out)
