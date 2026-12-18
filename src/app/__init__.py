import os
import sys
from collections import namedtuple
from logging.config import dictConfig
from pathlib import Path

from flask import Flask, redirect, render_template, request

dictConfig({
    'version': 1,
    'formatters': {'default': {
        'format': '[%(asctime)s] %(levelname)s in %(module)s: %(message)s',
    }},
    'handlers': {'wsgi': {
        'class': 'logging.StreamHandler',
        'stream': 'ext://flask.logging.wsgi_errors_stream',
        'formatter': 'default'
    }},
    'root': {
        'level': 'DEBUG',
        'handlers': ['wsgi']
    }
})

sys.path.append(str(Path("./modules").resolve()))

Context = namedtuple('PuzzleContext', ['word', 'form', 'description', 'primary', 'keyboard_lang', 'guesses', 'next_puzzle'])

CONFIG = "config.py"
WORDLIST_DIR = "wordlists"
ROW_COUNT = 6

VALID_WORDLISTS = {
    "Verbs": ("dummy", None, None, "dummy", ),
    "Nouns": ("dummy", None, None, "dummy", ),
    "Mock": ("dummy", None, None, "dummy", ),
    # "MyWords": ("csv", get_csv_linguno, LINGUNO_FIELDNAMES, "es", ),
}


current_puzzles:set[tuple[str,...]] = set()


def create_app(test_config=None):
    app = Flask(__name__, instance_relative_config=True)
    app.instance_path = os.path.abspath(os.path.dirname(__file__))
    if test_config is None:
        app.config.from_pyfile(os.path.join(app.instance_path, CONFIG))
    else:
        ## load the test config if passed in
        app.config.from_mapping(test_config)

    @app.get('/')
    def index():
        next_puzzle = len(current_puzzles) > 0
        wordlists=[l for l in VALID_WORDLISTS.keys()]
        return render_template("index.html", wordlists=wordlists, puzzle_exists=next_puzzle)

    @app.get('/<wordlist>/')
    def new_puzzle(wordlist:str):
        if wordlist not in VALID_WORDLISTS:
            return render_template("puzzle_error.html")
        ext, get_words, fieldnames, keyboard_lang = VALID_WORDLISTS[wordlist]
        if keyboard_lang == "dummy":
            return redirect("/")
        fname = ".".join([wordlist, ext])
        fpath = os.path.join(WORDLIST_DIR, fname)
        puzzles:list[list[str]] = [[p[f] for f in fieldnames] for p in get_words(fpath)]
        for p in puzzles:
            p.extend([keyboard_lang, str(ROW_COUNT)])
        current_puzzles.clear()
        current_puzzles.update([tuple(p) for p in puzzles])
        app.logger.debug(f"{request.url}\t\tpuzzle loaded from {fpath} with {len(current_puzzles)} words")
        return redirect('/puzzle/')


    @app.get('/puzzle/')
    def next_puzzle():
        next_puzzle = len(current_puzzles) > 0
        if not next_puzzle:
            return redirect('/')
        word, form, description, primary, lang, guesses = current_puzzles.pop()
        puzzle_context=Context(word, form, description, primary=='yes', lang, int(guesses), next_puzzle)
        app.logger.debug(f"{request.url}\t\tpuzzle Context={puzzle_context}")
        return render_template("puzzle.html", context=puzzle_context)

    return app
