from pathlib import Path

import streamlit as st
import streamlit.components.v1 as components


ROOT = Path(__file__).parent


def load_game_html() -> str:
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "styles.css").read_text(encoding="utf-8")
    js = (ROOT / "game.js").read_text(encoding="utf-8")

    html = html.replace('<link rel="stylesheet" href="./styles.css" />', f"<style>{css}</style>")
    html = html.replace('<script src="./game.js"></script>', f"<script>{js}</script>")
    return html


st.set_page_config(
    page_title="Word Orbit Racers",
    page_icon="🎮",
    layout="wide",
    initial_sidebar_state="collapsed",
)

st.markdown(
    """
    <style>
      .stApp {
        background: #071013;
      }
      .block-container {
        max-width: none;
        padding: 0;
      }
      header, footer, [data-testid="stToolbar"], [data-testid="stDecoration"] {
        display: none;
      }
      iframe {
        display: block;
      }
    </style>
    """,
    unsafe_allow_html=True,
)

components.html(load_game_html(), height=760, scrolling=False)
