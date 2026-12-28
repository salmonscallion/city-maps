import zlib,struct,pathlib
def png(n,path):
    def px(x,y):
        u,v=x/n,y/n
        cx,cy=0.5,0.40
        d=((u-cx)**2+(v-cy)**2)**.5
        tail = 0.45<v<0.80 and abs(u-cx) < (0.80-v)*0.62
        if d<0.09: return (26,26,26)
        if d<0.23 or tail: return (235,94,40)
        return (26,26,26)
    raw=b''.join(b'\0'+bytes(c for x in range(n) for c in px(x,y)) for y in range(n))
    ch=lambda t,d: struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
    open(path,'wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',n,n,8,2,0,0,0))+ch(b'IDAT',zlib.compress(raw,9))+ch(b'IEND',b''))
for n in (180,512): png(n,f'{pathlib.Path(__file__).resolve().parent.parent}/icons/icon-{n}.png')
