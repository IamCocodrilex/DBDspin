"""Reproducible minimal PE32+ launcher build for Linux x86-64 with GCC/binutils.
Uses normal static Win32 imports, not an executable packer."""
import pathlib, subprocess, struct, tempfile, sys
from icon_resource import make_resources
HERE=pathlib.Path(__file__).resolve().parent
OUT=pathlib.Path(sys.argv[1]).resolve() if len(sys.argv)>1 else HERE.parent/'DBDspin.exe'
IMPORTS={'KERNEL32.dll':['GetModuleFileNameW','GetFileAttributesW','ExitProcess','Sleep'],
         'SHELL32.dll':['ShellExecuteW'],'USER32.dll':['MessageBoxW','FindWindowW','ShowWindowAsync']}
def run(*args):return subprocess.check_output(args,text=True)
with tempfile.TemporaryDirectory() as td:
 t=pathlib.Path(td)
 asm=['.section .idata,"aw"','.balign 8','.globl imports','imports:']
 for dll in IMPORTS:asm+=['.space 20']
 asm+=['.space 20']
 for i,(dll, names) in enumerate(IMPORTS.items()):
  asm+=['.balign 8',f'.globl lookup_{i}',f'lookup_{i}:',f'.space {8*(len(names)+1)}']
 asm+=['.balign 8','.globl iat_begin','iat_begin:']
 for i,(dll,names) in enumerate(IMPORTS.items()):
  for name in names:asm += [f'.globl imp_{name}',f'imp_{name}:','.quad 0']
  asm+=['.quad 0']
 asm+=['.globl iat_end','iat_end:']
 for i,(dll,names) in enumerate(IMPORTS.items()):
  asm += [f'.globl dll_{i}',f'dll_{i}:',f'.asciz "{dll}"']
  for name in names:asm += ['.balign 2',f'.globl hint_{name}',f'hint_{name}:','.short 0',f'.asciz "{name}"']
 resource,resource_patches=make_resources((HERE.parent/'branding/dbdspin.ico').read_bytes())
 (t/'icon.bin').write_bytes(resource)
 asm+=['.section .rsrc,"a"','.balign 4','.globl resource_begin','resource_begin:',f'.incbin "{t / "icon.bin"}"']
 (t/'imports.s').write_text('\n'.join(asm)+'\n')
 run('gcc','-c','-Os','-mabi=ms','-fshort-wchar','-fno-stack-protector','-fpie','-fno-asynchronous-unwind-tables','-fno-unwind-tables','-fno-ident','-mno-red-zone',str(HERE/'launcher.c'),'-o',str(t/'launcher.o'))
 run('as','--64',str(t/'imports.s'),'-o',str(t/'imports.o'))
 run('ld','-m','i386pep','--subsystem','windows','--entry=start','--image-base','0x140000000','--dynamicbase','--nxcompat','-o',str(t/'launcher.exe'),str(t/'launcher.o'),str(t/'imports.o'))
 # Linker resolves all references. Fill standard import descriptors and thunks with image-relative addresses.
 symbols={}
 for line in run('nm','-n',str(t/'launcher.exe')).splitlines():
  fields=line.split()
  if len(fields)==3:
   try:symbols[fields[2]]=int(fields[0],16)
   except ValueError:pass
 b=bytearray((t/'launcher.exe').read_bytes())
 pe=struct.unpack_from('<I',b,0x3c)[0];opt=pe+24
 base=struct.unpack_from('<Q',b,opt+24)[0];nsect=struct.unpack_from('<H',b,pe+6)[0];opsize=struct.unpack_from('<H',b,pe+20)[0]
 sections=[]
 for i in range(nsect):
  o=opt+opsize+i*40; vs,va,rs,rp=struct.unpack_from('<IIII',b,o+8);sections.append((va,rs,rp))
  if b[o:o+8].rstrip(b'\0')==b'.idata':
   flags=struct.unpack_from('<I',b,o+36)[0];struct.pack_into('<I',b,o+36,flags|0x80000000)
 def rva(name):return symbols[name]-base
 def offset(address):
  for va,rs,rp in sections:
   if va<=address<va+rs:return rp+address-va
  raise ValueError(f'Unmapped RVA {address:x}')
 for i,(dll,names) in enumerate(IMPORTS.items()):
  p=offset(rva('imports'))+i*20
  struct.pack_into('<IIIII',b,p,rva(f'lookup_{i}'),0,0,rva(f'dll_{i}'),rva('imp_'+names[0]))
  for j,name in enumerate(names):
   val=rva('hint_'+name)
   struct.pack_into('<Q',b,offset(rva(f'lookup_{i}'))+8*j,val)
   struct.pack_into('<Q',b,offset(rva('imp_'+name)),val)
  # Windows resource data entry addresses are RVAs, not relative offsets.
 resource_rva=rva('resource_begin');resource_pos=offset(resource_rva)
 for patch in resource_patches:
  relative=struct.unpack_from('<I',b,resource_pos+patch)[0]
  struct.pack_into('<I',b,resource_pos+patch,resource_rva+relative)
 struct.pack_into('<II',b,opt+112+2*8,resource_rva,len(resource))
 # PE32+ DataDirectories begin at offset 112. Set IMPORT and IAT.
 struct.pack_into('<II',b,opt+112+8,rva('imports'),20*(len(IMPORTS)+1))
 struct.pack_into('<II',b,opt+112+12*8,rva('iat_begin'),rva('iat_end')-rva('iat_begin'))
 struct.pack_into('<I',b,opt+64,0) # optional checksum for non-driver executables
 OUT.write_bytes(b)
 print(OUT)
