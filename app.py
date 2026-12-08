"""Mitate: the team's site for Entrepreneurship Advanced 2026 (TUAT), served with Streamlit.

The site is one HTML page (site/index.html with its CSS, scripts and pictures) that build.py assembles; this file shows it
full screen in a component iframe, deployed like the Oddech site: GitHub repository -> Streamlit Community Cloud.
The pitch deck as PDF and PowerPoint is served from static/ (enableStaticServing in .streamlit/config.toml).
Run locally:  streamlit run app.py
"""
import importlib
from pathlib import Path

import streamlit as st
import streamlit.components.v1 as components

import build

HERE = Path(__file__).parent

st.set_page_config(page_title="Mitate · a second look for clinic doctors", page_icon=str(HERE / "assets" / "icon.png"),
                   layout="wide", initial_sidebar_state="collapsed")
st.markdown("""<style>
header[data-testid="stHeader"], footer, #MainMenu, [data-testid="stToolbar"], [data-testid="stDecoration"],
[data-testid="stStatusWidget"], [data-testid="stSidebar"], [data-testid="collapsedControl"] { display: none !important; }
html, body, .stApp, [data-testid="stAppViewContainer"], [data-testid="stMain"] { background: #0F0E0C; overflow: hidden; }
.block-container, [data-testid="stMainBlockContainer"] { padding: 0 !important; max-width: 100% !important; }
[data-testid="stVerticalBlock"] { gap: 0 !important; }
iframe { display: block; width: 100vw !important; height: 100vh !important; border: 0; }
</style>""", unsafe_allow_html=True)


def stamp() -> float:
    """The newest source file time: a new value tells Streamlit's cache to rebuild the page."""
    return max(p.stat().st_mtime for p in [*(HERE / "site").iterdir(), *(HERE / "site" / "img").iterdir(), HERE / "build.py"] if p.is_file())


@st.cache_data(show_spinner=False)
def page(stamp: float) -> str:
    """The assembled page; `stamp` (newest file time) is part of the cache key, so a push rebuilds it.
    Never name it with a leading underscore: Streamlit leaves such arguments out of the key.
    build is reloaded too: the server keeps the module it imported first, and an old build.py would assemble the new
    files with the old script list (8 Dec 2026: the plan deck's scripts were left out)."""
    importlib.reload(build)
    return build.page()


components.html(page(stamp()), height=900, scrolling=True)
