; Ultra Formatter installer (Inno Setup 6.7+)
; Build with: build.bat exe
;
; The payload is a self-contained .NET executable plus the web assets that
; sit next to it. Only the WebView2 Runtime is an external requirement, and it
; is downloaded and installed only when the user leaves that task checked and
; the runtime is actually missing.

#ifndef PayloadDir
  #define PayloadDir "..\dist\payload"
#endif

#define MyAppName "Ultra Formatter"
#define MyAppVersion "1.0.0"
#define MyAppPublisher "Ultra Formatter"
#define MyAppExeName "UltraFormatter.exe"
#define MyAppId "{{B7281037-E25C-4083-B1C2-9A711AEF7325}"

[Setup]
AppId={#MyAppId}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppVerName={#MyAppName} {#MyAppVersion}
AppPublisher={#MyAppPublisher}
VersionInfoVersion=1.0.0.0
VersionInfoCompany={#MyAppPublisher}
VersionInfoDescription={#MyAppName} installer
VersionInfoProductName={#MyAppName}
VersionInfoProductVersion={#MyAppVersion}
DefaultDirName={localappdata}\Programs\UltraFormatter
DefaultGroupName={#MyAppName}
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=dialog
MinVersion=10.0.17763
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
OutputDir=..\dist
OutputBaseFilename=UltraFormatter-Setup
SetupIconFile=..\Assets\icon.ico
UninstallDisplayIcon={app}\{#MyAppExeName}
UninstallDisplayName={#MyAppName}
Compression=lzma2/ultra64
SolidCompression=yes
WizardStyle=modern
CloseApplications=yes
RestartApplications=no
AllowNoIcons=no
DisableWelcomePage=no

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"
Name: "webview2"; Description: "Download and install Microsoft Edge WebView2 Runtime if it is missing"; GroupDescription: "Requirements:"

[Files]
Source: "{#PayloadDir}\{#MyAppExeName}"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#PayloadDir}\Assets\*"; DestDir: "{app}\Assets"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "..\README.md"; DestDir: "{app}"; Flags: ignoreversion
; Optional runtime. Inno Setup downloads this only when the check below says
; the runtime is missing and the user kept the requirement task selected.
Source: "https://go.microsoft.com/fwlink/p/?LinkId=2124703"; DestName: "MicrosoftEdgeWebview2Setup.exe"; DestDir: "{tmp}"; ExternalSize: 1846536; Flags: external download deleteafterinstall ignoreversion; Check: ShouldInstallWebView2

[Icons]
Name: "{autoprograms}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; WorkingDir: "{app}"
Name: "{autodesktop}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; WorkingDir: "{app}"; Tasks: desktopicon
Name: "{autoprograms}\Uninstall {#MyAppName}"; Filename: "{uninstallexe}"

[Run]
Filename: "{tmp}\MicrosoftEdgeWebview2Setup.exe"; Parameters: "/silent /install"; StatusMsg: "Installing Microsoft Edge WebView2 Runtime..."; Flags: runhidden waituntilterminated; Check: ShouldInstallWebView2
Filename: "{app}\{#MyAppExeName}"; Description: "{cm:LaunchProgram,{#StringChange(MyAppName, '&', '&&')}}"; WorkingDir: "{app}"; Flags: nowait postinstall skipifsilent

[Code]
function WebView2VersionAt(RootKey: Integer; const SubKey: String): String;
var
  Version: String;
begin
  Version := '';
  if RegQueryStringValue(RootKey, SubKey, 'pv', Version) then
  begin
    if (Version = '') or (Version = '0.0.0.0') then
      Version := '';
  end;
  Result := Version;
end;

function WebView2Installed(): Boolean;
var
  RuntimeId: String;
begin
  RuntimeId := '\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}';
  Result :=
    (WebView2VersionAt(HKLM, 'SOFTWARE\WOW6432Node' + RuntimeId) <> '') or
    (WebView2VersionAt(HKLM, 'SOFTWARE' + RuntimeId) <> '') or
    (WebView2VersionAt(HKCU, 'Software' + RuntimeId) <> '');
end;

function ShouldInstallWebView2(): Boolean;
begin
  Result := (not WebView2Installed()) and WizardIsTaskSelected('webview2');
end;
