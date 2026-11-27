# Artist Shorts

Ten existing artist profiles share a lightweight Shorts section. Metadata from the public channel Shorts tab is stored in `data/youtube-shorts.json`. Run `python scripts/update-youtube-shorts.py` to refresh; a daily GitHub Actions workflow performs the same operation. No API keys are required. YouTube page markup can change; a failed refresh retains the last successful channel snapshot. Channels without readable Shorts retain their channel link and a fallback message. A snapshot is not proof of current embedding permissions.

Players use YouTube's privacy-enhanced embed and load only on click; only one player per page remains active. Thumbnail requests go to YouTube before playback. No video files are downloaded or hosted. Each card includes a direct YouTube link for disabled embeds, unavailable videos or player errors. Videos do not guarantee increased subscribers, revenue or views.

Initial refresh: 2026-11-27. Eight channels returned 17 Shorts; Deniz & Ekin and Vivian Hale did not return readable Shorts and are not presented as empty channels conclusively. Future updates may populate them.
