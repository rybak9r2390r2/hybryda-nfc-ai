"""Krótkie komentarze Iskierki, poza silnikiem reguł i dziennikiem gry."""
import json
from http.client import HTTPConnection

from .narrator import narration_context

PORT = 11434
LINES = {
    "scan_and_charge": "Pod skorupką coś cichutko stuka. Czy to już pora na przygodę?",
    "dragon": "Słyszę przez sen szelest twoich kart…",
    "forest_quest": "Między gałęziami przemknęło coś złotego. Mam nadzieję, że to świetlik!",
    "altar": "Gdy kamienie rozbłyskują, moje łuski migoczą razem z nimi.",
    "catalog": "Każda karta pachnie inaczej. Najbardziej lubię tę z zapachem ogniska.",
    "board": "W ciemności słychać kroki. Całe szczęście, że jesteśmy tu razem.",
    "rpg_battle": "Czuję ciepło w skrzydłach. Jestem z tobą!",
    "escape": "Czy ten zamek właśnie do nas mrugnął?",
    "edu_quiz": "Posłucham uważnie. Może i ja się czegoś nauczę?",
}


def local_api(path, body=None):
    # Stały adres pętli zwrotnej. Bez przekierowań, serwerów proxy ani pobierania modeli.
    conn = HTTPConnection("127.0.0.1", PORT, timeout=2 if body is None else 15)
    try:
        conn.request("GET" if body is None else "POST", path,
                     None if body is None else json.dumps(body).encode(),
                     {"Content-Type": "application/json"})
        response = conn.getresponse()
        if response.status != 200:
            raise ValueError("Ollama")
        result = json.loads(response.read(262145))
        if not isinstance(result, dict):
            raise ValueError("format")
        return result
    finally:
        conn.close()


def models():
    rows = local_api("/api/tags").get("models")
    if not isinstance(rows, list):
        return []
    return [row["name"] for row in rows if isinstance(row, dict)
            and isinstance(row.get("name"), str) and row["name"]
            and "cloud" not in row["name"].lower() and not row.get("remote_host")
            and not row.get("remote_model")]


def context(game):
    data = narration_context(game.state)
    return {"scene": game.scene_id, "mode": data["mode"], "weather": data["weather"],
            "level": data["companion"]["level"], "memories": data["companion"]["memories"][-2:]}


def draft(ctx, model=""):
    text = LINES.get(ctx["mode"], "Co dziś odkryjemy?")
    if ctx["memories"]:
        text += " Pamiętam, jak " + ctx["memories"][-1].rstrip(".") + "."
    result = {"scene": ctx["scene"], "text": text, "source": "offline"}
    if not model:
        return result
    from http.client import HTTPException
    try:
        if model not in models():
            raise ValueError("model")
        reply = local_api("/api/generate", {
            "model": model, "stream": False, "options": {"num_predict": 100},
            "system": ("Jesteś Iskierką, małym smokiem w rodzinnej grze. Powiedz po polsku jedno "
                       "krótkie zdanie w pierwszej osobie o nastroju lub wspomnieniu. Bez poleceń, "
                       "odpowiedzi, punktów, zasad i zmian stanu gry. Tylko wypowiedź smoka."),
            "prompt": json.dumps(ctx, ensure_ascii=False)})
        line = reply.get("response")
        if not isinstance(line, str) or not line.strip() or len(line) > 240 or "<" in line:
            raise ValueError("text")
        result.update(text=" ".join(line.split()), source="Ollama")
    except (OSError, HTTPException, ValueError):
        result["source"] = "fallback"
    return result
