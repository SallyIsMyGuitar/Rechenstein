# Hinweise für Claude

- Vor jedem Deploy (Merge nach main) die Versionsnummer setzen: `python werkzeuge/version.py`. Sie steht unten im Hauptmenü (`index.html`).
  Form: JJJJ.MM.TT, bei weiteren Deploys am selben Tag JJJJ.MM.TT-a, -b, -c und so weiter. Es gilt das Datum des Deploys, nicht das des Commits.
- Nach dem Deploy prüfen, ob die neue Nummer auf https://sallyismyguitar.github.io/Rechenstein/ erscheint, und sie in der Rückmeldung nennen.
- Nach main wird nur auf ausdrücklichen Auftrag gemergt.
