"""Lokalny start konsoli bez pobierania zależności i bez dostępu z sieci."""
import os
import webbrowser
import threading
from server.app import GameServer, make_http_server


def main():
    game = GameServer()
    with make_http_server(game, host="127.0.0.1", port=0) as http:
        url = f"http://127.0.0.1:{http.server_port}"
        print(f"Hybryda: {url}\nPilot MG: {url}/gm\nZatrzymanie: Ctrl+C", flush=True)
        if os.environ.get("HYBRYDA_NO_BROWSER") != "1":
            def launch():
                webbrowser.open(url)
                if game.console_connected.wait(8):
                    print("Konsola polaczona.", flush=True)
                else:
                    print(f"Brak polaczenia. Otworz w przegladarce {url}", flush=True)
            threading.Thread(target=launch, daemon=True).start()
        try:
            http.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
