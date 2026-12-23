import re
import sys
v=open('src/vendor.js').read()+open('src/game.js').read()
for f in sys.argv[1:]:
    a=open(f).read()
    names=set(re.findall(r'^(?:var|let|const|function|class) ([A-Za-z_$][\w$]*)',a,re.M))|set(re.findall(r'^var .*?, ([A-Za-z_$][\w$]*) = ',a,re.M))
    for n in sorted(names):
        c=len(re.findall(r'(?<![\w$.\'"`-])'+re.escape(n)+r'(?![\w$])\s*(?:=[^=>]|\()',v))
        if c: print(f,n,c)
