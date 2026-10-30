import os
import sys

# 프로젝트 가상환경(.venv) 패키지 경로를 sys.path에 우선 등록
# (시스템 파이썬이나 IDLE 등 어떤 환경에서 실행되더라도 의존성 패키지를 즉시 인식)
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
venv_site_packages = os.path.join(SCRIPT_DIR, ".venv", "Lib", "site-packages")
if os.path.exists(venv_site_packages) and venv_site_packages not in sys.path:
    sys.path.insert(0, venv_site_packages)

import json
import time
import socket
import argparse
import subprocess
import urllib.request
import webview

# 설정 파일 경로
CONFIG_FILE = os.path.join(SCRIPT_DIR, "widget_config.json")
NODE_EXE = r"C:\Users\PC\node-v20.18.0-win-x64\node.exe"
NEXT_BIN = os.path.join(SCRIPT_DIR, "node_modules", "next", "dist", "bin", "next")
SERVER_PORT = 2114
DOMAIN_URL = "https://links.mojuk.kr/"
LOCAL_URL = f"http://localhost:{SERVER_PORT}"

DEFAULT_CONFIG = {
    "url": DOMAIN_URL,
    "width": 520,
    "height": 880,
    "x": None,
    "y": None,
    "on_top": False,
    "frameless": False,
}

def load_config():
    config = DEFAULT_CONFIG.copy()
    if os.path.exists(CONFIG_FILE):
        try:
            with open(CONFIG_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
                config.update(data)
        except Exception as e:
            print(f"[위젯] 설정 로드 실패: {e}")
    return config

def save_config(config):
    try:
        with open(CONFIG_FILE, "w", encoding="utf-8") as f:
            json.dump(config, f, indent=2, ensure_ascii=False)
    except Exception as e:
        print(f"[위젯] 설정 저장 실패: {e}")

def is_port_open(port):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(0.5)
        return s.connect_ex(("127.0.0.1", port)) == 0

def ensure_server():
    """서버가 켜져 있지 않으면 백그라운드로 실행"""
    if is_port_open(SERVER_PORT):
        return True

    print("[위젯] 로컬 서버를 실행합니다...")
    cmd = [NODE_EXE, NEXT_BIN, "dev", "-H", "0.0.0.0", "-p", str(SERVER_PORT)]
    
    # 윈도우에서 콘솔 창 없이 백그라운드 프로세스로 실행
    creationflags = 0x08000000  # CREATE_NO_WINDOW
    try:
        subprocess.Popen(cmd, cwd=SCRIPT_DIR, creationflags=creationflags)
    except Exception as e:
        print(f"[위젯] 서버 프로세스 실행 오류: {e}")

    # 서버 준비 대기 (최대 25초)
    for _ in range(50):
        time.sleep(0.5)
        if is_port_open(SERVER_PORT):
            try:
                with urllib.request.urlopen(LOCAL_URL, timeout=1) as resp:
                    if resp.status == 200:
                        return True
            except Exception:
                pass
    return is_port_open(SERVER_PORT)

class WidgetApi:
    def __init__(self, window, config, target_url):
        self.window = window
        self.config = config
        self.target_url = target_url

    def toggle_on_top(self):
        self.config["on_top"] = not self.config.get("on_top", False)
        self.window.on_top = self.config["on_top"]
        save_config(self.config)
        return self.config["on_top"]

    def reload_page(self):
        self.window.load_url(self.target_url)

    def switch_url(self, new_url):
        self.target_url = new_url
        self.config["url"] = new_url
        save_config(self.config)
        self.window.load_url(new_url)

    def reset_position(self):
        screens = webview.screens
        if screens:
            screen = screens[0]
            w = 520
            h = min(880, screen.height - 100)
            x = screen.width - w - 40
            y = 60
            self.window.resize(w, h)
            self.window.move(x, y)
            self.config["x"] = x
            self.config["y"] = y
            self.config["width"] = w
            self.config["height"] = h
            save_config(self.config)

    def close_widget(self):
        self.window.destroy()

def inject_floating_bar(window, target_url):
    """위젯 상단에 마우스 호버 시 나타나는 플로팅 미니 컨트롤러 바 주입"""
    is_domain = "links.mojuk.kr" in target_url
    display_badge = "mojuk.kr" if is_domain else "localhost"
    
    js_code = f"""
    (function() {{
        if (document.getElementById('__portal_widget_bar__')) return;

        const bar = document.createElement('div');
        bar.id = '__portal_widget_bar__';
        bar.style.cssText = `
            position: fixed;
            top: 6px;
            right: 12px;
            z-index: 999999;
            display: flex;
            align-items: center;
            gap: 4px;
            background: rgba(15, 23, 42, 0.85);
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
            border: 1px solid rgba(255, 255, 255, 0.15);
            border-radius: 20px;
            padding: 3px 8px;
            opacity: 0.25;
            transition: opacity 0.2s ease, transform 0.2s ease;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
            user-select: none;
        `;
        
        bar.onmouseenter = () => {{ bar.style.opacity = '1'; }};
        bar.onmouseleave = () => {{ bar.style.opacity = '0.25'; }};

        // 배지
        const badge = document.createElement('span');
        badge.innerText = '{display_badge}';
        badge.style.cssText = `
            font-size: 10px;
            font-weight: bold;
            color: #38bdf8;
            padding: 1px 6px;
            border-radius: 8px;
            background: rgba(56, 189, 248, 0.15);
            margin-right: 4px;
        `;
        bar.appendChild(badge);

        function makeBtn(icon, title, onClick) {{
            const btn = document.createElement('button');
            btn.innerHTML = icon;
            btn.title = title;
            btn.style.cssText = `
                background: transparent;
                border: none;
                color: #e2e8f0;
                cursor: pointer;
                padding: 3px 6px;
                font-size: 12px;
                border-radius: 12px;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: background 0.15s;
            `;
            btn.onmouseenter = () => {{ btn.style.background = 'rgba(255, 255, 255, 0.2)'; }};
            btn.onmouseleave = () => {{ btn.style.background = 'transparent'; }};
            btn.onclick = (e) => {{ e.stopPropagation(); onClick(); }};
            return btn;
        }}

        // 항상 위 고정 토글 버튼
        const pinBtn = makeBtn('📌', '항상 위에 고정 토글', () => {{
            if (window.pywebview && window.pywebview.api) {{
                window.pywebview.api.toggle_on_top().then(isOnTop => {{
                    pinBtn.style.color = isOnTop ? '#38bdf8' : '#e2e8f0';
                }});
            }}
        }});

        // 새로고침 버튼
        const reloadBtn = makeBtn('🔄', '페이지 새로고침', () => {{
            if (window.pywebview && window.pywebview.api) {{
                window.pywebview.api.reload_page();
            }} else {{
                location.reload();
            }}
        }});

        // 위치/크기 초기화 버튼
        const resetBtn = makeBtn('⚙️', '위치/크기 기본값 초기화', () => {{
            if (window.pywebview && window.pywebview.api) {{
                window.pywebview.api.reset_position();
            }}
        }});

        // 닫기 버튼
        const closeBtn = makeBtn('✕', '위젯 닫기', () => {{
            if (window.pywebview && window.pywebview.api) {{
                window.pywebview.api.close_widget();
            }} else {{
                window.close();
            }}
        }});

        bar.appendChild(pinBtn);
        bar.appendChild(reloadBtn);
        bar.appendChild(resetBtn);
        bar.appendChild(closeBtn);
        document.body.appendChild(bar);
    }})();
    """
    try:
        window.evaluate_js(js_code)
    except Exception:
        pass

def main():
    parser = argparse.ArgumentParser(description="바탕화면 포털 위젯 런처")
    parser.add_argument("--url", "-u", type=str, default=None, help="로드할 대상 URL (예: https://links.mojuk.kr/)")
    args = parser.parse_args()

    config = load_config()

    # 인자로 받은 URL이 있으면 최우선 적용, 없으면 config 파일의 url, 그것도 없으면 DOMAIN_URL
    target_url = args.url or config.get("url") or DOMAIN_URL

    # 만약 localhost URL인 경우에만 로컬 서버 구동 확인
    if "localhost" in target_url or "127.0.0.1" in target_url:
        ensure_server()

    # 위치 및 크기 결정
    screens = webview.screens
    screen = screens[0] if screens else None

    width = config.get("width", 520)
    height = config.get("height", 880)

    if screen:
        height = min(height, screen.height - 80)

    x = config.get("x")
    y = config.get("y")

    if x is None or y is None:
        if screen:
            x = screen.width - width - 30
            y = 50
        else:
            x = 100
            y = 100

    on_top = config.get("on_top", False)
    frameless = config.get("frameless", False)

    # 도메인 또는 로컬에 맞게 타이틀 표시
    title_suffix = " (mojuk.kr)" if "links.mojuk.kr" in target_url else ""
    window_title = f"바탕화면 포털 위젯{title_suffix}"

    # 창 생성
    window = webview.create_window(
        title=window_title,
        url=target_url,
        width=width,
        height=height,
        x=x,
        y=y,
        resizable=True,
        on_top=on_top,
        frameless=frameless,
        background_color="#0f172a"
    )

    api = WidgetApi(window, config, target_url)
    window.expose(api.toggle_on_top, api.reload_page, api.switch_url, api.reset_position, api.close_widget)

    # 페이지 로드 시 플로팅 바 주입
    def on_loaded():
        time.sleep(0.3)
        inject_floating_bar(window, target_url)

    window.events.loaded += on_loaded

    # 창 종료 시 현재 위치, 크기, URL 저장
    def on_closing():
        try:
            config["x"] = window.x
            config["y"] = window.y
            config["width"] = window.width
            config["height"] = window.height
            config["url"] = target_url
            save_config(config)
        except Exception as e:
            print(f"[위젯] 상태 저장 실패: {e}")

    window.events.closing += on_closing

    # webview 시작 (Edge Chromium WebView2 엔진 사용)
    webview.start(gui="edgechromium")

if __name__ == "__main__":
    main()
