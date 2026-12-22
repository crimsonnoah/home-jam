"""把 src/car3d.js 放进 watch.html（还是只有一个文件，不用联网）"""
import os
d=os.path.dirname(os.path.abspath(__file__));p=d+'/../watch.html';s=open(p).read();A,B='/*C3>*/\n','/*<C3*/\n'
i=s.index(A)+len(A);s=s[:i]+open(d+'/car3d.js').read()+s[s.index(B):];open(p,'w').write(s)
