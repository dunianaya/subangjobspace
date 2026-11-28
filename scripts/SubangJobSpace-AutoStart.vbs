Set WshShell = CreateObject("WScript.Shell")
WshShell.CurrentDirectory = "C:\xampp\htdocs\subangjobspace"
' 0 = Hide window, False = Do not wait for script to finish
WshShell.Run "cmd.exe /c ""C:\xampp\htdocs\subangjobspace\scripts\autostart.bat""", 0, False
