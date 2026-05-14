# Word Orbit Racers Submission

## Build Outline
- Built Word Orbit Racers, a real-time English arcade game for kids.
- Added a splash screen with controls, scoring, voice bonus, and win condition.
- Created Canvas movement, collision detection, hazards, particles, and screen shake.
- Added three stages with faster tokens, more decoys, and asteroid hazards.
- Added same-screen co-op with Player 1 and Player 2 controls.
- Added optional voice input for spoken target-word bonuses.
- Saved high score, unlocked stage, and last-played data in localStorage.
- Added touch joysticks for tablet and phone play.
- Created PRD, game files, and this Canvas-ready submission note.

## Reflection
Word Orbit Racers uses arcade design principles instead of feeling like a worksheet. The core loop is simple: see the prompt, move fast, collide with the right English word, and avoid anything that would break your streak. The first level is intentionally friendly because kids need an early win. Later stages add one pressure point at a time: more decoys, faster movement, then hazards. That keeps the difficulty ramp understandable instead of just chaotic.

Feedback was a big focus. Correct words trigger particles, sound, score popups, and a growing streak multiplier. Mistakes create a red flash, screen shake, and a life loss, so players instantly understand what happened. The stakes come from lives, a countdown, stage goals, and a saved high score. Those systems give the game momentum without burying kids in rules.

For advanced features, I picked same-screen co-op and voice input. Co-op makes it more social and classroom-friendly because two kids can play together on one keyboard or touchscreen. Voice input fits the English-learning goal because saying the word becomes part of the game, not a separate quiz. I also added local persistence so the high score and unlock progress survive a refresh.

The hardest part was balancing learning clarity with arcade motion. If everything moves too fast, kids stop reading and just chase shapes. If it is too slow, it stops feeling like a game. The solution was to make Stage 1 generous, make correct tokens pulse, and add difficulty in small steps. That way the game still teaches English, but the main feeling is flying, dodging, and reacting.
