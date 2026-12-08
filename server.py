"""Máy chủ tĩnh cho mạng Wi-Fi nội bộ. Chạy: python server.py [cổng]"""
import functools, http.server, os, socket, sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "public")

def lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))  # không gửi dữ liệu, chỉ để chọn card mạng
        return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        s.close()

handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
print(f"May tinh:   http://localhost:{PORT}")
print(f"Dien thoai: http://{lan_ip()}:{PORT}  (cung Wi-Fi). Dung: Ctrl+C")
http.server.ThreadingHTTPServer(("0.0.0.0", PORT), handler).serve_forever()
