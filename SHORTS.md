# Artist Shorts

Ten existing artist profiles share a lightweight Shorts section. Metadata from the public channel Shorts tab is stored in `data/youtube-shorts.json`. Run `python scripts/update-youtube-shorts.py` to refresh; a daily GitHub Actions workflow performs the same operation. No API keys are required. YouTube page markup can change; a failed refresh retains the last successful channel snapshot. Channels without readable Shorts retain their channel link and a fallback message. A snapshot is not proof of current embedding permissions.

Players use YouTube's privacy-enhanced embed and load only on click; only one player per page remains active. Thumbnail requests go to YouTube before playback. No video files are downloaded or hosted. Each card includes a direct YouTube link for disabled embeds, unavailable videos or player errors. Videos do not guarantee increased subscribers, revenue or views.

Initial refresh: 2026-11-27. Eight channels returned 17 Shorts; Deniz & Ekin and Vivian Hale did not return readable Shorts and are not presented as empty channels conclusively. Future updates may populate them.

The embedded player opens after a poster click and queues the remaining videos for that artist. It keeps the existing YouTube links available if embedding is disabled. [YouTube embed parameters](https://developers.google.com/youtube/player_parameters#playlist)

Add confirmed public video releases to `data/shorts-publications.json` as an array of records with `id` (the 11-character YouTube video ID), `slug` (the artist's directory name), `artist`, `title`, `publishedAt` (ISO 8601 with a timezone offset or Z), and `visibility` (public). Keep drafts and scheduled videos out of this public file until they are confirmed public. Records newer than the current time are ignored. The artist page prioritizes these releases and deduplicates them against the channel snapshot. The home page adds the releases to the Social Media filter with their Istanbul dates and direct links to the corresponding artist-page video cards.
