"""Iskierka i pięć zaginionych run. Punkty kontrolne należą do profilu."""
from heapq import heappop, heappush

# Nazwa, tryb, cel, nagroda
CHAPTERS = (
    ("Tajemnicze jajko", "scan_and_charge", "W popiele drży jajko. Dotknij karty Ognia.", ""),
    ("Przebudzenie", "scan_and_charge", "Przytrzymaj Ogień do pełna. W skorupce widać pierwszą runę.", "Żar"),
    ("Zaczarowany las", "forest_quest", "Zbierz cztery skarby lasu za pomocą czujników.", "Las"),
    ("Śpiący strażnik", "dragon", "Powtarzaj sny strażnika, żeby przejść po cichu.", "Sen"),
    ("Brama wiedzy", "edu_quiz", "Dokończ rundę słówek. Po odpowiedzi użyj Klucza.", ""),
    ("Zapomniana świątynia", "altar", "Odtwórz sekwencje z ołtarza, aby odzyskać czwartą runę.", "Echo"),
    ("Podziemia", "board", "Zdobądź kryształ i dotrzyj do bramy. Ogień odpędzi goblina.", "Kamień"),
    ("Strażnik run", "rpg_battle", "Pokonaj strażnika. Pięć run daje ci na start trzy punkty tarczy.", ""),
    ("Skarbiec", "escape", "Odblokuj zamek. Zwój podpowie, której karty użyć.", ""),
    ("Powrót", "catalog", "Przyłóż kartę Smoka, żeby zabrać Iskierkę do domu.", ""),
)


def info(state):
    n = state["learner"].get("chapter", 0)
    active = state.get("quest") == n
    title, _, goal, _ = CHAPTERS[n] if n < len(CHAPTERS) else (
        "W domu", "", "Iskierka zasnęła przy kominku. Wszystkie runy wróciły na miejsce.", "")
    return dict(index=n, title=title, active=active, goal=goal, total=len(CHAPTERS),
                runes=[r for _, _, _, r in CHAPTERS[:n] if r])


def enter(g, dev):
    n = g.state["learner"].get("chapter", 0)
    if n >= len(CHAPTERS):
        return g._resync(dev)
    _, mode, goal, _ = CHAPTERS[n]
    g._set_mode(dev, mode)
    g.state["quest"] = n
    if mode == "rpg_battle":
        g.state["rpg"]["shield"] = 3
    return g._current_view(dev, goal)


def advance(g, msg, out):
    s = g.state
    n = s.get("quest")
    if n is None or s["gm"]["paused"] or n != s["learner"].get("chapter", 0):
        return
    if msg.get("type") not in ("card_tap", "card_hold_end", "sensors", "sensor", "board_move"):
        return
    screens = {e["screen"] for e in out if e["type"] == "render"}
    targets = ("scan", "full", "forest_win", "dragon_win", "edu_done", "altar_win",
               "board_win", "rpg_win", "escape_win", "catalog")
    if targets[n] not in screens or (n in (0, 1, 9) and msg.get("slot") != (11 if n == 9 else 1)):
        return
    s["learner"]["chapter"] = n + 1
    s.pop("quest")
    rune = CHAPTERS[n][3]
    text = "Zdobywasz runę " + rune + "." if rune else "Rozdział ukończony."
    if n + 1 == len(CHAPTERS):
        text = g.milestone("home", "odzyskaliśmy pięć run", 10, "Jesteśmy w domu! Dziękuję za pięć run.")
    for event in out:
        if event["type"] == "narrate":
            event["text"] += " " + text
            return
    out.append(g._narrate(msg["device"], text))


def new_board(size=8):
    return dict(size=size, hero=0, goblin=size*size-3, key=size-1, gate=size*size-1,
                walls=[size*row+col for row, col in [(1,2),(2,2),(3,2),(4,4),(5,4),(6,4),(2,5)]],
                status="playing", turn=0, hp=3, path=[])


def neighbors(cell, size):
    for dx, dy in ((1,0),(0,1),(-1,0),(0,-1)):
        x, y = cell % size + dx, cell // size + dy
        if 0 <= x < size and 0 <= y < size:
            yield y*size+x


def route(start, goal, size, blocked):
    """A* na polach. Odległość Manhattan, bez przechodzenia po skosie."""
    todo = [(0, 0, start)]
    cost, parent = {start: 0}, {}
    while todo:
        _, steps, cell = heappop(todo)
        if cell == goal:
            path = [cell]
            while cell in parent:
                cell = parent[cell]
                path.append(cell)
            return path[::-1]
        if steps > cost[cell]:
            continue
        for nxt in neighbors(cell, size):
            if nxt in blocked or steps+1 >= cost.get(nxt, size*size):
                continue
            cost[nxt] = steps+1
            parent[nxt] = cell
            distance = abs(nxt%size - goal%size) + abs(nxt//size - goal//size)
            heappush(todo, (steps+1+distance, steps+1, nxt))
    return []


def view(g, dev, text=None):
    board = g.state["board"]
    g.scene_id += 1
    screen = {"won":"board_win", "lost":"board_lost"}.get(board["status"], "board")
    result = [dict(g._render(dev, screen), board={**board})]
    if text:
        result.append(g._narrate(dev, text))
    return result


def move(g, dev, cell=None, slot=None):
    b = g.state["board"]
    if g.state["mode"] != "board" or not b or b["status"] != "playing":
        return []
    size, hero, enemy = b["size"], b["hero"], b["goblin"]
    b["path"] = []
    if slot is not None:
        if slot != 1 or enemy is None or enemy not in neighbors(hero, size):
            return view(g, dev, "Ogień działa tylko na goblina przy sąsiednim polu.")
        b["goblin"] = None
        b["turn"] += 1
        return view(g, dev, "Goblin ucieka w popłochu!")
    if type(cell) is not int or cell not in neighbors(hero, size) or cell in b["walls"] or cell == enemy:
        return view(g, dev, "Wybierz wolne pole obok bohatera.")
    if cell == b["gate"] and b["key"] is not None:
        return view(g, dev, "Brama potrzebuje kryształu.")
    b["turn"] += 1
    b["hero"] = cell
    text = None
    if cell == b["key"]:
        b["key"] = None
        text = "Masz kryształ! Idź do bramy."
    if cell == b["gate"]:
        b["status"] = "won"
        text = g.note("gate", "otworzyliśmy bramę podziemi", 4, "Brama otwarta!")
    elif enemy is not None:
        path = route(enemy, cell, size, set(b["walls"]) | {b["gate"], b["key"]})
        if len(path) == 2:
            b["hp"] -= 1
            text = "Goblin atakuje! Użyj Ognia."
            if not b["hp"]:
                b["status"] = "lost"
                text = "Goblin zatrzymał wyprawę. Spróbuj od nowa."
        elif len(path) > 2:
            b["path"] = path[:2]
            b["goblin"] = path[1]
            if len(path) == 3:
                text = "Goblin jest tuż obok! Użyj Ognia."
    return view(g, dev, text)
