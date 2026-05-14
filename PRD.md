# Word Orbit Racers PRD

## Product Summary
Word Orbit Racers is a kid-friendly English learning arcade game built with HTML Canvas. Players steer glowing space racers through moving word tokens, collect the English word that matches a picture prompt, and dodge decoy words and asteroid hazards.

## Audience
- Ages 7-11
- Beginning English learners
- Works for solo play, family co-op, and classroom demos

## Core Game Loop
1. Show a visual prompt and target sentence.
2. Players move around the arena in real time.
3. Correct word collisions earn points, streaks, particles, and time.
4. Wrong word or asteroid collisions cost lives and reset streak.
5. Fill the stage meter to advance through three stages.
6. Save high score and unlocked stage locally.

## First 5 Seconds
- Splash screen explains controls and goal.
- Player presses Start.
- Stage 1 starts with one prompt, slow-moving word tokens, and no asteroids for the first moments.
- A large target prompt appears: "Find: APPLE."
- Correct words pulse so the first success is easy.

## Controls
- Player 1 keyboard: WASD or arrow keys.
- Player 2 keyboard: IJKL.
- Touch: drag the left or right on-screen joystick.
- Voice: say the target word for a bonus when speech recognition is available.

## Scoring And Stakes
- Correct word: +100 points.
- Streak multiplier: +25 per streak level.
- Voice match: +75 bonus.
- Wrong word: -1 life, streak reset.
- Asteroid collision: -1 life, screen shake.
- Stage timer: reach stage goal before time runs out.
- High score persists across sessions.

## Level Progression
- Stage 1: Colors and foods, slow tokens, no hazards at start.
- Stage 2: Animals and objects, faster tokens, asteroids appear.
- Stage 3: Action verbs and short phrases, more decoys, faster hazards.

## Advanced Features
- Same-screen two-player co-op with independent controls and collision zones.
- Voice input using the browser SpeechRecognition API for spoken-word bonuses.
- Local persistence using localStorage for high score, unlocked stage, and player stats.

## Feedback Loops
- Particle bursts on correct answers.
- Screen shake and red flash on damage.
- Floating score text.
- Sound effects generated through Web Audio.
- Streak multiplier and stage meter give constant progress feedback.

## Success Criteria
- Game starts from a splash screen with instructions.
- Movement works with keyboard and touch.
- Collisions register for correct words, wrong words, and hazards.
- At least three stages are playable with increasing difficulty.
- High score persists after refresh.
- Game does not freeze during stage transitions.
