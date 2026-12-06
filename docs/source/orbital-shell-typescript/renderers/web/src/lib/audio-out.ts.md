## What this file is for
Lines: 1-24
This file defines AudioOut, the class that plays sound for the web shell. It plays what std-audio-cue has already resolved into AudioPlay plans: pooled one-shot sounds with playPlan and one crossfading music track with playMusicPlan. The doc comment notes that browsers block audio until a user gesture, so autostart sounds and music requested earlier start on the first click, key press or touch.

It imports the AudioPlay type from core and HostAudioAsk from the shell-runtime host module. FADE_STEP_MS is 50, the interval of the fade timers. The class stores state in private fields: a map of audio element pools by key, the plans that made each pool, the current music key, plan and element, a fade timer handle, a pending music plan, the autostart list, two flags about unlocking, a set of listeners and the muted and volume values.

## Construction and subscribe
Lines: 26-49
The constructor takes muted and volume with defaults. Two getters expose them read-only, since the backing fields are private. subscribe adds a listener to a set and returns a function that removes it; changed calls every listener. This is the small observer pattern that useGameAudio bridges to React.

## The sound pool
Lines: 51-92
element finds or makes an HTMLAudioElement for a plan. It remembers the plan, then looks in the key's pool for an element that is paused and either ended or at time zero. If none is free and the pool is smaller than the plan's pool size, it creates a new Audio and adds it. If the pool is full and the plan loops it returns null. Otherwise it picks the element with the largest currentTime, the one furthest along, and restarts it with the plan's source, stealing the oldest voice.

playPlan returns when muted or when the key is empty. It sets the volume to the plan volume times the master volume, limited to one, rewinds a non-looping sound, and calls play. The optional call and catch ignore the promise rejection browsers give when playback is blocked. stop pauses and rewinds every element for a key.

```mermaid
stateDiagram-v2
[*] --> Free
Free --> Playing : playPlan
Playing --> Free : ended
Playing --> Free : stop
```

## Music and crossfade
Lines: 94-171
clearMusicFade clears the interval timer. startMusic ignores a plan whose key is already playing, records it as pending and arms the unlock listener. It computes the number of fade steps and the target volume, creates the incoming element at volume zero and looping, and swaps the music fields, keeping the outgoing element and its old values. If not muted, it plays the incoming track, and on a rejected play it restores the old fields, a rollback. A setInterval raises the incoming volume and lowers the outgoing one by the same progress, and at the end clears the timer, pauses the old track and clears its source.

stopMusic fades the current element out the same way. playMusicPlan starts a track if the plan has a key and fades out if the key is empty.

## Volume, mute and unlocking
Lines: 173-241
stopAll pauses every pooled element and stops music with no fade. setMuted pauses looping pools when muting and, when unmuting, resumes only those whose key is in the autostart list, and does the same for music, then notifies. setMasterVolume clamps to the range zero to one, rescales every element and the music unless a fade is running, and notifies. setAutostart stores plans and listens for the first gesture.

unlock is an arrow function stored as a class field, so this stays bound when it is used as an event listener. It stops listening, marks unlocked and, unless muted, plays the autostart plans and any pending music. listenForUnlock adds click, keydown and touchstart listeners once, guarded for server rendering by the document check. stopListening removes them.

## Disposal, the shell audio and asks
Lines: 243-276
dispose stops listening and fades, pauses and clears every element, empties the pools and releases the music. shellAudio is one module-level AudioOut for the whole shell. answerAudioAsk takes a HostAudioAsk and chooses by its op: play-sound, stop-sound with an optional key, change-music or, by default, stop music with the ask's fade time. The if chain relies on the op union, so the last branch handles the one remaining case. useGameAudio imports AudioOut from this file, and the web host answers audio asks with answerAudioAsk.
