"""Static installer validation; actual compilation still requires Inno Setup."""
from pathlib import Path
import json, re, struct
root = Path(__file__).resolve().parent.parent
iss = root / 'installer' / 'DBDspin.iss'
config = iss.read_text(encoding='utf-8-sig')
assert re.search(r'^AppId=\{\{[0-9A-F-]{36}\}$',config,re.M)
for required in [
    'PrivilegesRequired=lowest','MinVersion=10.0','ArchitecturesAllowed=x64compatible',
    'Uninstallable=yes','CreateUninstallRegKey=yes','DisableDirPage=no',
    'Name: "{autodesktop}\\DBDspin"','Tasks: desktopicon',
    'Filename: "{uninstallexe}"','OutputDir=..\\dist',
    '#define MyAppVersion "0.11.0"','compiler:Languages\\Spanish.isl',
]:
    assert required in config, required
task = next(l for l in config.splitlines() if l.startswith('Name: "desktopicon"'))
assert 'unchecked' not in task.lower()
for filename in re.findall(r'^Source: "([^"]+)"',config,re.M):
    pattern = filename.replace('\\','/')
    path = (iss.parent / pattern.removesuffix('/*')).resolve()
    assert path.is_relative_to(root), filename
    assert path.exists(), filename
    if pattern.endswith('/*'):assert any(path.rglob('*')), filename
data=json.loads((root/'data/runtime.json').read_text(encoding='utf-8'))
for entry in data['entries']:
    image = (root/entry['image']).resolve()
    assert image.is_relative_to(root/'assets') and image.is_file(), entry['image']
assert (root/'assets/General/sin-item.png').is_file()
assert '0.11.0' in (root/'DBDspin.html').read_text()
exe=(root/'DBDspin.exe').read_bytes()
pe=struct.unpack_from('<I',exe,0x3c)[0]
assert exe[:2]==b'MZ' and exe[pe:pe+4]==b'PE\0\0' and struct.unpack_from('<H',exe,pe+4)[0]==0x8664
build=(root/'Compilar-Instalador.bat').read_text()
assert 'ISCC.exe' in build and '-Encoding UTF8' in build and 'DBDspin-v0.11.0-Setup-x64.exe' in build
assert 'ko_fi: alejo39588' in (root/'.github/FUNDING.yml').read_text()
print(f'OK: installer script, installer manifest ({len(data["entries"])} images), x64 launcher, shortcuts, uninstall, funding, version. Static checks only.')
