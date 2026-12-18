from csv import QUOTE_MINIMAL, Dialect, DictReader, register_dialect
from pathlib import Path


class LingunoDialect(Dialect):
    delimiter = '|'
    quotechar = '"'
    doublequote = True
    skipinitialspace = False
    lineterminator = '\r\n'
    quoting = QUOTE_MINIMAL

register_dialect("linguno", LingunoDialect)


def get_csv_linguno(file_path:str) -> list[dict]:
    p = Path(file_path)
    if not p.exists():
        raise RuntimeError(f"Expected to find file {p} but it does not exist.")
    with open(p) as fp:
        reader = DictReader(fp, dialect="linguno")

        words = [r for r in reader]
    return words
