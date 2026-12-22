"""把要发给小机的几个文件打成一个 home-jam.zip"""
import os, sys, zipfile
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); out = sys.argv[1] if len(sys.argv) > 1 else 'home-jam.zip'
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    for f in ('START_HERE.txt', 'homejam.py', 'watch.html', 'LICENSE'): z.write(os.path.join(d, f), 'home-jam/' + f)
