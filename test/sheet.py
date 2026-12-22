import sys; from PIL import Image
fs=open('test/out/files.txt').read().split(); c=int(sys.argv[1]); n=int(sys.argv[2]); w=int(sys.argv[3])
for a in range(0,len(fs),n):
    im=[Image.open(f) for f in fs[a:a+n]]; h=int(im[0].height*w/im[0].width); r=(len(im)+c-1)//c; s=Image.new('RGB',(w*c,h*r))
    for i,q in enumerate(im): s.paste(q.resize((w,h)),((i%c)*w,(i//c)*h))
    s.save(f'test/out/S{a//n:02d}.jpg',quality=86)
print(len(fs))
