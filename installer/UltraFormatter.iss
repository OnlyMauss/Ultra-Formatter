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
; Inno's [Setup] AppId uses doubled braces to escape a literal brace. Pascal
; strings need the real registry key name instead, so keep it separately.
#define MyAppIdKey "{B7281037-E25C-4083-B1C2-9A711AEF7325}_is1"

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
DisableDirPage=no
UsePreviousAppDir=yes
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
Name: "{autoprograms}\Uninstall {#MyAppName}"; Filename: "{app}\uninstall.exe"

[Run]
Filename: "{tmp}\MicrosoftEdgeWebview2Setup.exe"; Parameters: "/silent /install"; StatusMsg: "Installing Microsoft Edge WebView2 Runtime..."; Flags: runhidden waituntilterminated; Check: ShouldInstallWebView2
Filename: "{app}\{#MyAppExeName}"; Description: "{cm:LaunchProgram,{#StringChange(MyAppName, '&', '&&')}}"; WorkingDir: "{app}"; Flags: nowait postinstall skipifsilent

[Code]
var
  ModePage: TWizardPage;
  UpdateRadio: TNewRadioButton;
  UpdateInfo: TNewStaticText;
  CleanRadio: TNewRadioButton;
  CleanInfo: TNewStaticText;
  DeleteUserDataCheck: TNewCheckBox;

function CommandLineSwitch(const Switch: String): Boolean;
var
  I: Integer;
begin
  Result := False;
  for I := 1 to ParamCount do
  begin
    if CompareText(ParamStr(I), Switch) = 0 then
    begin
      Result := True;
      Break;
    end;
  end;
end;

function ExistingInstallDir(): String;
var
  Value: String;
begin
  Result := '';
  if RegQueryStringValue(HKA,
       'Software\Microsoft\Windows\CurrentVersion\Uninstall\{#MyAppIdKey}',
       'InstallLocation', Value) then
    Result := Value;
  if Result = '' then
  begin
    Value := ExpandConstant('{localappdata}\Programs\UltraFormatter');
    if FileExists(AddBackslash(Value) + '{#MyAppExeName}') then
      Result := Value;
  end;
end;

function IsCleanInstall(): Boolean;
begin
  if Assigned(CleanRadio) then
    Result := CleanRadio.Checked
  else
    Result := CommandLineSwitch('/CLEANINSTALL');
end;

function ShouldDeleteUserData(): Boolean;
begin
  if Assigned(DeleteUserDataCheck) then
    Result := DeleteUserDataCheck.Checked
  else
    Result := CommandLineSwitch('/DELETEDATA');
end;

procedure UpdateModeControls();
begin
  if not Assigned(DeleteUserDataCheck) then
    Exit;
  DeleteUserDataCheck.Enabled := IsCleanInstall();
  if not DeleteUserDataCheck.Enabled then
    DeleteUserDataCheck.Checked := False;
end;

procedure ModeRadioClick(Sender: TObject);
begin
  UpdateModeControls();
end;

procedure InitializeWizard();
begin
  ModePage := CreateCustomPage(wpWelcome, 'Installation mode',
    'Choose whether to update an existing installation or perform a clean install.');

  UpdateRadio := TNewRadioButton.Create(ModePage);
  UpdateRadio.Parent := ModePage.Surface;
  UpdateRadio.Left := 0;
  UpdateRadio.Top := 0;
  UpdateRadio.Width := ModePage.SurfaceWidth;
  UpdateRadio.Height := ScaleY(17);
  UpdateRadio.Caption := 'Update an existing installation (keep my documents and settings)';
  UpdateRadio.OnClick := @ModeRadioClick;

  UpdateInfo := TNewStaticText.Create(ModePage);
  UpdateInfo.Parent := ModePage.Surface;
  UpdateInfo.Left := ScaleX(20);
  UpdateInfo.Top := UpdateRadio.Top + UpdateRadio.Height + ScaleY(3);
  UpdateInfo.Width := ModePage.SurfaceWidth - ScaleX(20);
  UpdateInfo.Height := ScaleY(34);
  UpdateInfo.AutoSize := False;
  UpdateInfo.WordWrap := True;
  UpdateInfo.Caption :=
    'On the next page, choose the folder where Ultra Formatter is already installed. ' +
    'Program files are replaced; your documents, settings and logs are kept.';

  CleanRadio := TNewRadioButton.Create(ModePage);
  CleanRadio.Parent := ModePage.Surface;
  CleanRadio.Left := 0;
  CleanRadio.Top := UpdateInfo.Top + UpdateInfo.Height + ScaleY(14);
  CleanRadio.Width := ModePage.SurfaceWidth;
  CleanRadio.Height := ScaleY(17);
  CleanRadio.Caption := 'Clean install (remove old app files and start fresh)';
  CleanRadio.OnClick := @ModeRadioClick;

  CleanInfo := TNewStaticText.Create(ModePage);
  CleanInfo.Parent := ModePage.Surface;
  CleanInfo.Left := ScaleX(20);
  CleanInfo.Top := CleanRadio.Top + CleanRadio.Height + ScaleY(3);
  CleanInfo.Width := ModePage.SurfaceWidth - ScaleX(20);
  CleanInfo.Height := ScaleY(34);
  CleanInfo.AutoSize := False;
  CleanInfo.WordWrap := True;
  CleanInfo.Caption :=
    'Removes the old program files and the WebView2 cache before installing. ' +
    'Use this to repair or reinstall Ultra Formatter.';

  DeleteUserDataCheck := TNewCheckBox.Create(ModePage);
  DeleteUserDataCheck.Parent := ModePage.Surface;
  DeleteUserDataCheck.Left := ScaleX(20);
  DeleteUserDataCheck.Top := CleanInfo.Top + CleanInfo.Height + ScaleY(8);
  DeleteUserDataCheck.Width := ModePage.SurfaceWidth - ScaleX(20);
  DeleteUserDataCheck.Height := ScaleY(17);
  DeleteUserDataCheck.Caption :=
    'Also delete saved documents, settings and logs (%APPDATA%\UltraFormatter)';

  if CommandLineSwitch('/CLEANINSTALL') then
  begin
    UpdateRadio.Checked := False;
    CleanRadio.Checked := True;
  end
  else if CommandLineSwitch('/UPDATE') then
  begin
    UpdateRadio.Checked := True;
    CleanRadio.Checked := False;
  end
  else if ExistingInstallDir() <> '' then
  begin
    UpdateRadio.Checked := True;
    CleanRadio.Checked := False;
  end
  else
  begin
    UpdateRadio.Checked := False;
    CleanRadio.Checked := True;
  end;

  DeleteUserDataCheck.Checked := CommandLineSwitch('/DELETEDATA');
  UpdateModeControls();
end;

function NextButtonClick(CurPageID: Integer): Boolean;
var
  AppDir: String;
begin
  Result := True;
  if (CurPageID = wpSelectDir) and (not IsCleanInstall()) then
  begin
    AppDir := WizardDirValue;
    if not FileExists(AddBackslash(AppDir) + '{#MyAppExeName}') then
    begin
      if MsgBox(
           'Ultra Formatter was not found in:' + #13#10 + AppDir + #13#10#13#10 +
           'Do you want to install there anyway?',
           mbConfirmation, MB_YESNO) = IDNO then
        Result := False;
    end;
  end;
end;

procedure DeleteIfExists(const FileName: String);
begin
  if FileExists(FileName) then
    DeleteFile(FileName);
end;

procedure CleanOldInstall();
var
  AppDir: String;
begin
  AppDir := AddBackslash(ExpandConstant('{app}'));
  DeleteIfExists(AppDir + '{#MyAppExeName}');
  DeleteIfExists(AppDir + 'README.md');
  DeleteIfExists(AppDir + 'unins000.exe');
  DeleteIfExists(AppDir + 'unins000.dat');
  DeleteIfExists(AppDir + 'unins000.msg');
  DeleteIfExists(AppDir + 'uninstall.exe');
  DeleteIfExists(AppDir + 'uninstall.dat');
  DeleteIfExists(AppDir + 'uninstall.msg');
  DelTree(AppDir + 'Assets', True, True, True);

  // A clean install always clears the WebView2 cache.
  DelTree(ExpandConstant('{localappdata}\UltraFormatter\WebView2'), True, True, True);

  if ShouldDeleteUserData() then
    DelTree(ExpandConstant('{userappdata}\UltraFormatter'), True, True, True);
end;

procedure RenameUninstaller();
var
  AppDir, Key: String;
  RootKey: Integer;
begin
  AppDir := AddBackslash(ExpandConstant('{app}'));
  DeleteIfExists(AppDir + 'uninstall.exe');
  DeleteIfExists(AppDir + 'uninstall.dat');
  DeleteIfExists(AppDir + 'uninstall.msg');

  if FileExists(AppDir + 'unins000.exe') then
    RenameFile(AppDir + 'unins000.exe', AppDir + 'uninstall.exe');
  if FileExists(AppDir + 'unins000.dat') then
    RenameFile(AppDir + 'unins000.dat', AppDir + 'uninstall.dat');
  if FileExists(AppDir + 'unins000.msg') then
    RenameFile(AppDir + 'unins000.msg', AppDir + 'uninstall.msg');

  if FileExists(AppDir + 'uninstall.exe') and FileExists(AppDir + 'uninstall.dat') then
  begin
    // Do this in the final step so Inno's own uninstall registry values are
    // already written and cannot overwrite the renamed uninstaller path.
    if IsAdminInstallMode() then
      RootKey := HKLM
    else
      RootKey := HKCU;
    Key := 'Software\Microsoft\Windows\CurrentVersion\Uninstall\{#MyAppIdKey}';
    RegWriteStringValue(RootKey, Key, 'UninstallString',
      '"' + AppDir + 'uninstall.exe"');
    RegWriteStringValue(RootKey, Key, 'QuietUninstallString',
      '"' + AppDir + 'uninstall.exe" /SILENT');
  end;
end;

procedure CurStepChanged(CurStep: TSetupStep);
begin
  if CurStep = ssInstall then
  begin
    if IsCleanInstall() then
      CleanOldInstall();
  end
  else if CurStep = ssDone then
  begin
    RenameUninstaller();
  end;
end;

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
