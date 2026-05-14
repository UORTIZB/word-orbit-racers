# Deploy Word Orbit Racers To Streamlit

## Streamlit Community Cloud
1. Push this folder to a GitHub repository.
2. Go to Streamlit Community Cloud and create a new app.
3. Select the repository, branch, and app file:
   `applications/word-orbit-racers/app.py`
4. Deploy.
5. Open the generated Streamlit URL in a new browser tab and play through Stage 1 and Stage 2.

## Files Needed
- `app.py`
- `requirements.txt`
- `index.html`
- `styles.css`
- `game.js`
- `PRD.md`
- `SUBMISSION.md`

## Notes
- The game runs inside a Streamlit HTML component.
- High scores use the browser's localStorage, so each browser keeps its own saved progress.
- Voice input support depends on the browser. Chrome-based browsers are the best bet.
