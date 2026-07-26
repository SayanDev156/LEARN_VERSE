import os
import socket
import subprocess
import sys


ROOT = os.path.dirname(os.path.abspath(__file__))
DEFAULT_PORT = 8000


def find_free_port(start_port: int = DEFAULT_PORT) -> int:
    port = start_port
    while True:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            try:
                sock.bind(("0.0.0.0", port))
                return port
            except OSError:
                port += 1


def main() -> None:
    os.chdir(ROOT)
    port = find_free_port()
    print(f"Starting the app on port {port}...")
    backend = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "backend.app:app", "--host", "0.0.0.0", "--port", str(port)],
        cwd=ROOT,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
    )

    try:
        while True:
            line = backend.stdout.readline()
            if not line:
                break
            print(line.rstrip())
    except KeyboardInterrupt:
        backend.terminate()
        backend.wait(timeout=10)
        print("Stopped the app.")


if __name__ == "__main__":
    main()
