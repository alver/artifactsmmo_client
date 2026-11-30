' Task 058: starts the digest (scripts/digest.mts) with no window. The scheduled task's action (register.ps1 writes it):
'   wscript.exe //B //NoLogo "<project>\scripts\digest\run.vbs" "<full path of node.exe>"
' wscript.exe is a GUI program (no console of its own); WScript.Shell.Run with window style 0 starts node with its console
' hidden, and True waits for it, so the task's 5-minute limit and its last result follow the run. //B: no error dialog.
Option Explicit
Dim sh, fso, here, root, rc
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
If WScript.Arguments.Count < 1 Then WScript.Quit 64
here = fso.GetParentFolderName(WScript.ScriptFullName)
root = fso.GetParentFolderName(fso.GetParentFolderName(here))
sh.CurrentDirectory = root
On Error Resume Next
rc = sh.Run("""" & WScript.Arguments(0) & """ --import tsx """ & root & "\scripts\digest.mts""", 0, True)
If Err.Number <> 0 Then WScript.Quit 65
WScript.Quit rc
