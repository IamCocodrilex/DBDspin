#define MyAppName "DBDspin"
#define MyAppVersion "0.11.0"
#define MyAppExeName "DBDspin.exe"

; Keep this AppId unchanged for upgrades.
[Setup]
AppId={{C78D5548-1970-4FE5-AAFF-B273AC3F579D}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppVerName={#MyAppName} {#MyAppVersion}
AppPublisher=DBDspin
DefaultDirName={localappdata}\Programs\DBDspin
DefaultGroupName=DBDspin
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0
WizardStyle=modern
DisableWelcomePage=no
DisableDirPage=no
SetupIconFile=..\branding\dbdspin.ico
UninstallDisplayIcon={app}\{#MyAppExeName}
Uninstallable=yes
CreateUninstallRegKey=yes
VersionInfoVersion=0.11.0.0
OutputDir=..\dist
OutputBaseFilename=DBDspin-v{#MyAppVersion}-Setup-x64
Compression=lzma2/max
SolidCompression=yes
CloseApplications=no
RestartApplications=no
UsePreviousAppDir=yes
UsePreviousTasks=yes

[Languages]
Name: "es"; MessagesFile: "compiler:Languages\Spanish.isl"
Name: "en"; MessagesFile: "compiler:Default.isl"

[CustomMessages]
es.UninstallDBDspin=Desinstalar DBDspin
en.UninstallDBDspin=Uninstall DBDspin

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"

[Files]
Source: "..\DBDspin.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\DBDspin.html"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\DBDspin.bat"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\README.md"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\LEEME.md"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\src\*"; DestDir: "{app}\src"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "..\branding\*"; DestDir: "{app}\branding"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "..\vendor\*"; DestDir: "{app}\vendor"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "..\data\*"; DestDir: "{app}\data"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "..\database\*"; DestDir: "{app}\database"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "..\assets\*"; DestDir: "{app}\assets"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\DBDspin"; Filename: "{app}\{#MyAppExeName}"; WorkingDir: "{app}"; IconFilename: "{app}\{#MyAppExeName}"
Name: "{group}\{cm:UninstallDBDspin}"; Filename: "{uninstallexe}"; WorkingDir: "{app}"
Name: "{autodesktop}\DBDspin"; Filename: "{app}\{#MyAppExeName}"; WorkingDir: "{app}"; IconFilename: "{app}\{#MyAppExeName}"; Tasks: desktopicon

[Run]
Filename: "{app}\{#MyAppExeName}"; Description: "{cm:LaunchProgram,DBDspin}"; Flags: nowait postinstall skipifsilent
