"""Run the app suites or build the existing offline launcher. Python 3.12+, Node 24."""
import argparse
from pathlib import Path
import json
import re
import shutil
import subprocess
import tempfile
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
APPS = ROOT / 'apps'


def inventory():
    names = sorted(json.loads((ROOT / 'sources.json').read_bytes()))
    found = sorted(p.parent.name for p in APPS.glob('*/package.json'))
    if not names or names != found or any(not re.fullmatch('[a-z0-9-]+', n) for n in names):
        raise ValueError('Compare apps/ and sources.json')
    index = (ROOT / 'launcher/index.html').read_text('utf-8')
    links = set(re.findall('apps/([a-z0-9-]+)[.]html', index))
    if links != set(names):
        raise ValueError('Update launcher/index.html: ' + str(links ^ set(names)))
    for n in names:
        for f in [APPS/n/'LICENSE', APPS/n/'README.md', APPS/n/'README.zh-CN.md', ROOT/'launcher/previews'/(n+'.webp')]:
            if not f.is_file():
                raise FileNotFoundError(f)
    return names


def test(names):
    failed = []
    for name in names:
        folder = APPS / name
        argv = json.loads((folder / 'package.json').read_bytes())['scripts']['test'].split()
        if argv[:2] != ['node','--test']:
            raise ValueError('Review test command for ' + name)
        print('===',name,'===',flush=True)
        if subprocess.run(argv, cwd=folder).returncode:
            failed.append(name)
    print('App suites:',len(names),'failed:',len(failed), *failed)
    if failed:
        raise SystemExit(1)


def build(names, dest):
    if dest.suffix.lower() != '.zip' or dest.exists():
        raise ValueError('Choose a new .zip file')
    with tempfile.TemporaryDirectory() as wd:
        out = Path(wd)/'Duyu-中文离线工具箱'
        shutil.copytree(ROOT/'launcher', out)
        (out/'apps').mkdir()
        for name in names:
            target = out / 'apps' / (name+'.html')
            src = APPS / name
            if name == 'chordharbor':
                # Its upstream builder always writes dist/ in its own project.
                tmp = Path(wd)/'chordharbor'
                shutil.copytree(src,tmp,ignore=shutil.ignore_patterns('dist','node_modules','.git'))
                subprocess.run(['node','tools/inline.cjs'],cwd=tmp,check=True)
                shutil.copyfile(tmp/'dist'/target.name,target)
            else:
                tool = 'standalone.cjs' if name=='pulseweft' else 'inline.cjs'
                subprocess.run(['node','tools/'+tool,str(target)],cwd=src,check=True)
            page = target.read_text('utf-8').lower()
            if '<script' not in page or '</html>' not in page:
                raise ValueError('Incomplete app: ' + name)
            shutil.copyfile(src/'LICENSE',out/'licenses'/(name+'.txt'))
        dest.parent.mkdir(parents=True,exist_ok=True)
        with ZipFile(dest,'x',compression=ZIP_DEFLATED,compresslevel=9) as z:
            for f in sorted(out.rglob('*')):
                if f.is_file():
                    z.write(f, f.relative_to(out.parent).as_posix())
        with ZipFile(dest) as z:
            if z.testzip() or len(z.namelist()) != 3+len(names)*3:
                raise ValueError('Damaged or incomplete ZIP')
            print('Built:',len(names),'apps,',len(z.namelist()),'files:',dest)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=['test','build','check'])
    parser.add_argument('--out', type=Path, default=ROOT/'dist/duyu-offline-zh.zip')
    options=parser.parse_args()
    names=inventory()
    if options.action=='test':
        test(names)
    elif options.action=='build':
        build(names,options.out.resolve())
    else:
        print('Launcher, source and previews:',len(names),'apps')
