# Transcord Plugins

Complementos para la compilación de prueba de Transcord.

- **TaskbarPresence** muestra el estado de voz y hace parpadear el botón de la barra de tareas de Windows al recibir mensajes.
- **Translate** incluye la traducción entrante, la integración con Ollama local y los cambios del compositor del fork de Transcord.

En Transcord abre **Ajustes de usuario → Vencord → Plugins → Repositorio de plugins**, pega la URL de este repositorio y pulsa **Importar desde GitHub**. Tras el reinicio, puedes activar o configurar cada plugin desde la lista.

## Compilación

Los paquetes de este repositorio se compilan con Vencord `d2ca11f59747f1c4fb7c10a3fee62c2ef40186f2` y las adaptaciones de Transcord. El TS de TaskbarPresence está en `plugins/` y los cambios de Translate sobre esa revisión están en `patches/translate.patch`.

Desde una copia local de este repositorio con Node.js 22 o posterior, ejecuta lo siguiente después de editar los plugins.

```powershell
powershell -ExecutionPolicy Bypass -File scripts/build-transcord-vencord.ps1 -PluginRepository .
```

Incluye `transcord-plugins.json` y los archivos generados bajo `bundle/` en el mismo commit que los cambios de código. En la pestaña Plugins, **Buscar cambios** importa el commit más reciente de la rama predeterminada cuando lo confirmas.
