import socket
import threading
import subprocess
import sys

def get_wsl_ip():
    try:
        out = subprocess.check_output(["wsl", "-d", "Debian", "-e", "hostname", "-I"], text=True)
        return out.strip().split()[0]
    except Exception:
        return "172.21.87.0"

def forward(src, dst):
    try:
        while True:
            data = src.recv(4096)
            if not data:
                break
            dst.sendall(data)
    except Exception:
        pass
    finally:
        try:
            src.close()
        except Exception:
            pass
        try:
            dst.close()
        except Exception:
            pass

def handle_client(client_sock, target_ip, target_port):
    try:
        target_sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        target_sock.connect((target_ip, target_port))
    except Exception as e:
        client_sock.close()
        return

    t1 = threading.Thread(target=forward, args=(client_sock, target_sock), daemon=True)
    t2 = threading.Thread(target=forward, args=(target_sock, client_sock), daemon=True)
    t1.start()
    t2.start()

def main():
    target_ip = get_wsl_ip()
    target_port = 5432
    server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    server.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    try:
        server.bind(('127.0.0.1', 5432))
    except Exception as e:
        print(f"Failed to bind 127.0.0.1:5432: {e}")
        sys.exit(1)

    server.listen(50)
    print(f"PG Forwarder listening on 127.0.0.1:5432 -> {target_ip}:{target_port}", flush=True)

    while True:
        try:
            client_sock, addr = server.accept()
            client_thread = threading.Thread(target=handle_client, args=(client_sock, target_ip, target_port), daemon=True)
            client_thread.start()
        except Exception as e:
            break

if __name__ == '__main__':
    main()
