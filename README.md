# Transcord Plugins

A collection of plugins for Transcord by [neura-neura](https://github.com/neura-neura).

## Current plugins

- **TaskbarPresence** shows your voice status on the Windows taskbar and blinks the notification-area icon next to the Windows clock when a new message triggers a notification while Transcord is in the background.
- **Translate** adds automatic incoming translation, local Ollama support, and Transcord's message composer improvements to Vencord's Translate plugin.

## Install

1. In Transcord, open **User Settings → Vencord → Plugins**.
2. Under **Repositorio de plugins**, paste `https://github.com/neura-neura/transcord-plugins` and click **Importar desde GitHub**.
3. Confirm the import. After Transcord restarts, enable and configure the plugins in the Plugins tab.

Select **Buscar cambios** to check for a newer version or **Restaurar plugins integrados** to return to the bundled plugin list.

## Build

The bundle uses Vencord revision `d2ca11f59747f1c4fb7c10a3fee62c2ef40186f2` with Transcord's patches. TaskbarPresence lives in `plugins/`. The Translate changes are in `patches/translate.patch`.

On Windows, run this from a local checkout using Node.js 22 or later.

```powershell
powershell -ExecutionPolicy Bypass -File scripts/build-transcord-vencord.ps1 -PluginRepository .
```

Commit `transcord-plugins.json` and the generated files in `bundle/` alongside your source changes. Transcord imports the latest commit on the default branch when you confirm.
