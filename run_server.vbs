Set WshShell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
currentDir = fso.GetParentFolderName(WScript.ScriptFullPath)

WshShell.CurrentDirectory = currentDir
WshShell.Environment("Process")("PATH") = "C:\Users\PC\node-v20.18.0-win-x64;" & WshShell.Environment("Process")("PATH")

WshShell.Run "cmd /c npm.cmd run dev", 0, False
