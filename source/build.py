"""Rebuild from these sources and the 0178r network. Python 3.10+, LLVM-MinGW."""
from pathlib import Path
import hashlib,json,shutil,subprocess,sys,tempfile,argparse
ROOT=Path(__file__).resolve().parent
ROLES=('analysis','competitive','creative')

def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()

def build(compiler,inputs,output,arch='portable',roles=ROLES):
    output.mkdir(parents=True,exist_ok=True)
    machine=['-march=znver4','-mbmi2','-DUSE_BMI2'] if arch=='zen4' else ['-march=x86-64-v2']
    meta=json.loads((ROOT/'players.json').read_bytes())
    cc=compiler/'clang++.exe'
    if digest(inputs/'0178r.bin')!=meta['raw']:raise ValueError('Wrong 0178r network')
    if digest(inputs/'plenty.profdata')!=meta['profile']:raise ValueError('Wrong PGO data')
    def call(command):
        subprocess.run([str(x) for x in command],cwd=tmp,check=True)
    with tempfile.TemporaryDirectory(dir=output) as work:
        tmp=Path(work).resolve()
        call([cc,'-std=c++17','-O3','-DARCH_X86','-static',*machine,ROOT/'process_net.cpp','-o','convert.exe'])
        call([tmp/'convert.exe','false',inputs/'0178r.bin','processed.bin'])
        net=digest(tmp/'processed.bin')
        if arch=='zen4' and net!=meta['zen4_network']:raise ValueError('Processed network mismatch')
        print(arch,'processed network',net,flush=True)
        shutil.copyfile(inputs/'plenty.profdata',tmp/'plenty.profdata')
        for role in roles:
            info=meta['players'][role]
            engine=tmp/'lab/engine'
            # The private temp directory is discarded after the build.
            shutil.copytree(ROOT/role/'lab/engine',engine,dirs_exist_ok=True)
            for args in info['commands']:
                tool=compiler/args[0]
                if tool.name not in ('clang++.exe','clang.exe') or tool.parent!=compiler:raise ValueError('Toolchain')
                flags=[]
                for arg in args[1:]:
                    if arch=='portable' and arg in ('-DUSE_BMI2','-mbmi2'):continue
                    flags.append(machine[0] if arg=='-march=znver4' else arg)
                call([tool,*flags])
            dest=output/('Rookline-'+role+'.exe')
            if dest.exists():raise FileExistsError(dest)
            shutil.copyfile(tmp/'candidate.exe',dest)
            print(role,digest(dest),flush=True)
            if arch=='zen4' and digest(cc)==meta['compiler'] and digest(dest)!=info['engine']:
                raise ValueError('Pinned Zen 4 build differs')

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--compiler',type=Path,required=True,help='LLVM-MinGW bin directory')
    p.add_argument('--inputs',type=Path,default=ROOT/'inputs')
    p.add_argument('--out',type=Path,default=ROOT.parent/'engines')
    p.add_argument('--arch',choices=('portable','zen4'),default='portable')
    p.add_argument('--player',choices=ROLES)
    opt=p.parse_args()
    build(opt.compiler.resolve(),opt.inputs.resolve(),opt.out.resolve(),opt.arch,[opt.player] if opt.player else ROLES)
