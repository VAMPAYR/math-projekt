"""Turns the site's web fonts into fixed-weight TTF files that Manim can use. Node supplies the Brotli step."""
import subprocess, sys, types
from pathlib import Path
b = types.ModuleType('brotli'); b.error = Exception
b.decompress = lambda d: subprocess.run(['node', '-e', "const c=[];process.stdin.on('data',x=>c.push(x)).on('end',()=>process.stdout.write(require('zlib').brotliDecompressSync(Buffer.concat(c))))"], input=bytes(d), capture_output=True, check=True).stdout
sys.modules['brotli'] = b
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
for file, weight, family in (('gabarito-latin-wght-normal', 700, 'MP Display'), ('atkinson-hyperlegible-next-latin-wght-normal', 500, 'MP Body'), ('atkinson-hyperlegible-mono-latin-700-normal', 0, 'MP Mono')):
    f = TTFont(src / f'{file}.woff2'); f.flavor = None
    if weight: f = instancer.instantiateVariableFont(f, {'wght': weight})
    for r in f['name'].names:
        if r.nameID in (1, 16): r.string = family
        elif r.nameID in (2, 17): r.string = 'Regular'
        elif r.nameID == 4: r.string = family
        elif r.nameID == 6: r.string = family.replace(' ', '') + '-Regular'
    f['OS/2'].usWeightClass = 400; f['OS/2'].fsSelection = 64; f['head'].macStyle = 0
    f.save(out / f'{family.replace(" ", "")}.ttf'); print(family, 'ok')
