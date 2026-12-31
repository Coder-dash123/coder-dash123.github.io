# Splitjaw VR

This puts the game online and builds the headset app, `Splitjaw-VR.apk`. The app opens straight in VR.

1. Name the repository exactly `YOURNAME.github.io`, with your own GitHub name, and make it public.
2. Upload every file from this folder.
3. If `.github` did not come along (iPhones hide it): press Add file, Create new file, type `.github/workflows/build.yml` as the name and paste everything from `build-yml-copy.txt`.
4. Settings, Pages, Source: choose GitHub Actions.
5. Settings, Secrets and variables, Actions, New repository secret. Name: `KEY_PASS`. Value: the code you got in a separate file. Never upload that file.
6. Actions, Splitjaw VR, Run workflow. The app appears under Releases.

To update the game, replace `index.html`. People who have the app get the new version by themselves.
