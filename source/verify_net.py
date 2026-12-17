"""Verify the upstream network and the complete embedded byte range of each engine."""
from pathlib import Path
import argparse,hashlib,subprocess,tempfile
ROOT=Path(__file__).resolve().parent
RAW='663e0531ac71c6c7c6d3bc4f1fac923bf69136f9786fa1da5c4ac25382aee54b'
EXPECTED={'portable':'5cedef19778f1bb784e181fc013543127d1fdcde227795710b1a48f6e53d79cd',
          'zen4':'b89719b050430b5abfb82f0e14a28d3b331ca050e36112c8269b43b9a3e37e0c'}
def verify(compiler,network,arch,players,work=None):
    if hashlib.sha256(network.read_bytes()).hexdigest()!=RAW:raise ValueError('Not the 0178r release network')
    with tempfile.TemporaryDirectory(dir=work) as folder:
        wd=Path(folder)
        arch_flags=['-march=znver4','-mbmi2','-DUSE_BMI2'] if arch=='zen4' else ['-march=x86-64-v2']
        exe=wd/'repack.exe'
        subprocess.run([compiler/'clang++.exe','-std=c++17','-O3','-DARCH_X86','-static',*arch_flags,
                        ROOT/'process_net.cpp','-o',exe],check=True)
        processed=wd/'network.bin'
        subprocess.run([exe,'false',network,processed],check=True)
        payload=processed.read_bytes()
    if hashlib.sha256(payload).hexdigest()!=EXPECTED[arch]:raise ValueError('Converted network mismatch')
    for f in players:
        data=f.read_bytes()
        offset=data.find(payload)
        if offset<0 or data.find(payload,offset+1)>=0:raise ValueError('Network count mismatch for '+f.name)
        print(arch,f.name,len(payload),'bytes at file offset',offset)
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--compiler',type=Path,required=True)
    p.add_argument('--arch',choices=EXPECTED,default='portable')
    p.add_argument('--network',type=Path,default=ROOT/'inputs/0178r.bin')
    p.add_argument('--engines',type=Path,default=ROOT.parent/'engines')
    args=p.parse_args()
    verify(args.compiler.resolve(),args.network.resolve(),args.arch,
           [args.engines/('Rookline-'+r+'.exe') for r in ('analysis','competitive','creative')])
