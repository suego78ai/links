import { NextRequest, NextResponse } from 'next/server';
import { spawn, exec } from 'child_process';
import path from 'path';
import fs from 'fs';

const DEFAULT_TARGET_URL = 'https://links.mojuk.kr/';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = body?.action;
    const targetUrl = body?.url || DEFAULT_TARGET_URL;

    const projectRoot = process.cwd();
    const pythonwPath = path.join(projectRoot, '.venv', 'Scripts', 'pythonw.exe');
    const launcherPath = path.join(projectRoot, 'widget_launcher.py');
    const startBatPath = path.join(projectRoot, 'start_widget.bat');

    if (action === 'launch') {
      // 1. 위젯 런처 실행 (--url 지정)
      if (fs.existsSync(pythonwPath) && fs.existsSync(launcherPath)) {
        const child = spawn(pythonwPath, [launcherPath, '--url', targetUrl], {
          cwd: projectRoot,
          detached: true,
          stdio: 'ignore',
        });
        child.unref();
      } else if (fs.existsSync(startBatPath)) {
        const child = spawn('cmd.exe', ['/c', startBatPath, '--url', targetUrl], {
          cwd: projectRoot,
          detached: true,
          stdio: 'ignore',
        });
        child.unref();
      } else {
        return NextResponse.json(
          { success: false, message: '위젯 실행 파일(widget_launcher.py)을 찾을 수 없습니다.' },
          { status: 404 }
        );
      }

      const displayUrl = targetUrl.includes('mojuk.kr') ? 'https://links.mojuk.kr/' : targetUrl;
      return NextResponse.json({
        success: true,
        message: `바탕화면 위젯이 실행되었습니다! (${displayUrl})`,
      });
    }

    if (action === 'create-shortcut') {
      // 2. 바탕화면 바로가기(.lnk) 생성 (PowerShell WScript.Shell + EncodedCommand)
      const targetExe = fs.existsSync(pythonwPath) ? pythonwPath : startBatPath;
      const targetArgs = fs.existsSync(pythonwPath)
        ? `"${launcherPath}" --url "${targetUrl}"`
        : `--url "${targetUrl}"`;

      const shortcutFileName = '바탕화면 포털 위젯.lnk';

      const psScript = `
$ws = New-Object -ComObject WScript.Shell
$desktop = [Environment]::GetFolderPath('Desktop')
$shortcutPath = Join-Path $desktop '${shortcutFileName}'
$shortcut = $ws.CreateShortcut($shortcutPath)
$shortcut.TargetPath = '${targetExe.replace(/'/g, "''")}'
$shortcut.Arguments = '${targetArgs.replace(/'/g, "''")}'
$shortcut.WorkingDirectory = '${projectRoot.replace(/'/g, "''")}'
$shortcut.Description = '부서 포틀릿 포털 (${targetUrl}) 바탕화면 위젯'
$shortcut.Save()
`.trim();

      const encodedCommand = Buffer.from(psScript, 'utf16le').toString('base64');

      await new Promise<void>((resolve, reject) => {
        exec(
          `powershell.exe -NoProfile -ExecutionPolicy Bypass -EncodedCommand ${encodedCommand}`,
          { windowsHide: true },
          (err, stdout, stderr) => {
            if (err) {
              console.error('[바로가기 생성 오류]', stderr || err.message);
              reject(new Error(stderr || err.message));
            } else {
              resolve();
            }
          }
        );
      });

      return NextResponse.json({
        success: true,
        message: `컴퓨터 바탕화면에 [${shortcutFileName}] 바로가기가 생성되었습니다! (${targetUrl})`,
      });
    }

    return NextResponse.json({ success: false, message: '알 수 없는 요청입니다.' }, { status: 400 });
  } catch (error: any) {
    console.error('[위젯 API 오류]', error);
    return NextResponse.json(
      { success: false, message: error?.message || '위젯 처리 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type');
  const host = req.headers.get('host') || 'links.mojuk.kr';
  const protocol = req.headers.get('x-forwarded-proto') || 'https';
  const currentUrl = `${protocol}://${host}/`;

  // 1. 원격 PC용 원클릭 위젯 설치기 (.bat 파일)
  // Python 설치가 안 된 일반 사용자 PC에서도 Windows 기본 Edge 앱 모드로 위젯 바로가기를 자동 생성
  if (type === 'installer') {
    const batContent = `@echo off
chcp 65001 >nul
echo ========================================================
echo   부서 포틀릿 포털 바탕화면 위젯 바로가기 생성기
echo ========================================================
echo.
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ws = New-Object -ComObject WScript.Shell; $desktop = [Environment]::GetFolderPath('Desktop'); $shortcut = $ws.CreateShortcut((Join-Path $desktop '바탕화면 포털 위젯.lnk')); $shortcut.TargetPath = 'msedge.exe'; $shortcut.Arguments = '--app=${currentUrl} --window-size=520,880'; $shortcut.Description = '부서 포틀릿 포털 바탕화면 위젯'; $shortcut.Save(); Write-Host '[성공] 바탕화면에 바로가기 아이콘이 생성되었습니다!' -ForegroundColor Green"
echo.
echo 이제 바탕화면의 [바탕화면 포털 위젯] 아이콘을 더블클릭하세요.
timeout /t 3 >nul
exit
`;
    return new NextResponse(batContent, {
      status: 200,
      headers: {
        'Content-Type': 'application/x-bat',
        'Content-Disposition': 'attachment; filename*=UTF-8\'\'%EB%B0%94%ED%83%95%ED%99%94%EB%A9%B4_%EC%9C%84%EC%A0%AF_%EC%84%A4%EC%B9%98.bat',
      },
    });
  }

  // 2. 표준 인터넷 바로가기 파일 (.url)
  const shortcutContent = `[InternetShortcut]\r\nURL=${currentUrl}\r\nIconIndex=0\r\n`;

  return new NextResponse(shortcutContent, {
    status: 200,
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': 'attachment; filename*=UTF-8\'\'%ED%8F%AC%ED%84%B8%EC%9C%84%EC%A0%AF_%EB%B0%94%EB%A1%9C%EA%B0%80%EA%B8%B0.url',
    },
  });
}
