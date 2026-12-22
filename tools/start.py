"""Lokalny start konsoli bez pobierania zależności i bez dostępu z sieci."""
import os
import webbrowser
from server.app import GameServer, make_http_server


def main():
    game = GameServer()
    with make_http_server(game, host="127.0.0.1", port=0) as http:
        url = f"http://127.0.0.1:{http.server_port}"
        print(f"Hybryda: {url}\nPilot MG: {url}/gm\nZatrzymanie: Ctrl+C", flush=True)
        if os.environ.get("HYBRYDA_NO_BROWSER") != "1":
            webbrowser.open(url)
        try:
            http.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
