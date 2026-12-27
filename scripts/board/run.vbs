' Task 026: starts watch.mjs with no window. The scheduled task's action (register.ps1 writes it):
'   wscript.exe //B //NoLogo "<project>\scripts\board\run.vbs" "<full path of node.exe>" [--no-guard]
' wscript.exe is a GUI program (no console of its own); WScript.Shell.Run with window style 0 starts node with its console
' hidden, and True waits for it, so the task's 15-minute limit and its last result follow the run. //B: no error dialog.
Option Explicit
Dim sh, fso, here, root, cmd, i, rc
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
If WScript.Arguments.Count < 1 Then WScript.Quit 64
here = fso.GetParentFolderName(WScript.ScriptFullName)
root = fso.GetParentFolderName(fso.GetParentFolderName(here))
sh.CurrentDirectory = root
cmd = """" & WScript.Arguments(0) & """ """ & here & "\watch.mjs"""
For i = 1 To WScript.Arguments.Count - 1
  cmd = cmd & " " & WScript.Arguments(i)
Next
On Error Resume Next
rc = sh.Run(cmd, 0, True)
If Err.Number <> 0 Then WScript.Quit 65
' Task 034: rebuild the page (npm run board:view) after the read, not waited for: it changes neither the read nor rc.
' Task 085b: the roads' tables between derive and the build; "&", so a failed roads.mjs still leaves the page built
' Task 092: the counters' tables beside the roads, "&" too: a failed counters.mjs changes nothing else
' Task S10-15: the book of the day last, after the roads, the counters and the page: "&", so its failure changes nothing else
sh.Run "cmd /c """"" & WScript.Arguments(0) & """ scripts\board\derive.mjs && (""" & WScript.Arguments(0) & """ scripts\board\roads.mjs & """ & WScript.Arguments(0) & """ scripts\board\counters.mjs & """ & WScript.Arguments(0) & """ scripts\board\view\build.mjs & """ & WScript.Arguments(0) & """ scripts\board\book.mjs)""", 0, False
WScript.Quit rc
