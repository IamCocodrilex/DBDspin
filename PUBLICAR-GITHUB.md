# Publicar DBDspin en GitHub

## 1. Preparar el repositorio
- Crea un repositorio llamado `DBDspin` desde https://github.com/new.
- Selecciona primero **Private** mientras revisas el contenido y los permisos de redistribución.
- Descomprime el ZIP «GitHub-Fuentes» en una carpeta.
- Si usas la web, inicializa el repositorio con un README. Abre el repositorio y pulsa **Add file → Upload files**. Arrastra LOS ARCHIVOS Y CARPETAS extraídos, no el ZIP. Usa **Commit changes** para guardar. Si el README inicial se reemplaza, es correcto.
- Conserva `.github/FUNDING.yml` en la rama principal; conecta el botón Sponsor con Ko-fi.

En GitHub Desktop: agrega la carpeta como repositorio local, haz el primer commit y publica el repositorio. Si prefieres Git desde la terminal, dentro de la carpeta descomprimida:

```bat
git init
git add .
git commit -m "DBDspin v0.11.0"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/DBDspin.git
git push -u origin main
```

Si eliges estos comandos en lugar de la web, crea el repositorio remoto vacío (sin README) antes de utilizarlos; reemplaza TU_USUARIO por tu usuario real.

## 2. Compilar el instalador
En Windows 10/11 x64:
1. Descomprime el ZIP «Kit-Instalador» completo.
2. Instala Inno Setup 6.3+ (6 o 7) desde https://jrsoftware.org/inno-setup/downloads .
3. Ejecuta `Compilar-Instalador.bat`. Comprueba que aparezca el archivo `dist/DBDspin-v0.11.0-Setup-x64.exe`.
4. Prueba instalación y desinstalación antes de ofrecerlo. El instalador no requiere administrador, usa por defecto la carpeta del usuario, permite elegir otra ruta, crea un acceso en el menú Inicio y ofrece crear uno en el escritorio. La desinstalación se realiza mediante su desinstalador generado por Inno Setup.
5. Antes de actualizar o desinstalar, cierra la ventana de DBDspin. No es necesario cerrar las otras ventanas de Edge.

## 3. Release
Cuando tengas autorización para redistribuir los recursos incluidos, crea una Release en GitHub con la etiqueta `v0.11.0`. Añade el instalador generado y, si quieres, el ZIP portable como archivos de la release. El ZIP de fuentes no contiene las imágenes originales del juego: están pensadas para importarse localmente desde el kit.

No se ha publicado el repositorio todavía. No distribuyas los archivos originales del juego sin verificar sus condiciones y los permisos de redistribución. La app es un proyecto independiente de aficionados. Los pagos por Ko-fi son voluntarios.
