"""Build standard Windows RT_ICON and RT_GROUP_ICON resource directories from ICO.
Data payload fields are relative until the linker resolves the resource RVA.
"""
import struct
def make_resources(ico):
 p=bytes(ico);reserved,kind,n=struct.unpack_from('<HHH',p)
 assert reserved==0 and kind==1 and 0<n<=64
 icons=[];group=bytearray(struct.pack('<HHH',0,1,n))
 for i in range(n):
  w,h,colors,res,planes,bpp,size,off=struct.unpack_from('<BBBBHHII',p,6+i*16)
  assert off+size<=len(p)
  icons.append(p[off:off+size]);group.extend(struct.pack('<BBBBHHIH',w,h,colors,res,planes,bpp,size,i+1))
 blob=bytearray()
 def alloc(size):
  offset=len(blob);blob.extend(b'\0'*size);return offset
 def directory(ids):
  off=alloc(16+8*len(ids))
  struct.pack_into('<H',blob,off+14,len(ids))
  for i,id in enumerate(ids):struct.pack_into('<I',blob,off+16+i*8,id)
  return off
 def entry(parent,index,child,subdirectory):
  struct.pack_into('<I',blob,parent+20+index*8,child|(0x80000000 if subdirectory else 0))
 root=directory([3,14]);ids=directory(list(range(1,n+1)));groups=directory([1])
 entry(root,0,ids,True);entry(root,1,groups,True)
 lang=[]
 for i in range(n):
  d=directory([1033]);entry(ids,i,d,True);lang.append(d)
 d=directory([1033]);entry(groups,0,d,True);lang.append(d)
 patches=[]
 for d,data in zip(lang,icons+[bytes(group)]):
  data_entry=alloc(16);entry(d,0,data_entry,False)
  content=alloc((len(data)+3)&~3);blob[content:content+len(data)]=data
  struct.pack_into('<IIII',blob,data_entry,content,len(data),0,0)
  patches.append(data_entry)
 return bytes(blob),patches
