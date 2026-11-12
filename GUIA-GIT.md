# Guía de Git para el Equipo — ProyectoAppWebIFIX

> Para gente que nunca ha usado Git. Sigan estos pasos en orden.

---

## 1. Instalar lo necesario (una sola vez)

1. Descargar e instalar **Git**: https://git-scm.com/download/win  
   *(siguiente, siguiente, siguiente — todo por defecto)*
2. Descargar e instalar **Node.js**: https://nodejs.org  
   *(versión LTS)*
3. Descargar e instalar **VS Code**: https://code.visualstudio.com

---

## 2. Clonar el proyecto (una sola vez)

Abrir la terminal de VS Code (`Ctrl + ñ`) y escribir:

```bash
git clone https://github.com/VicenteDavidNC/ProyectoAppWebIFIX
cd ProyectoAppWebIFIX
npm install
```

Luego copiar el archivo de variables de entorno:
```bash
copy .env.example .env.local
```
> Editar `.env.local` con la URL de la base de datos que les dé Vicente.

---

## 3. Flujo de trabajo diario

> **Regla de oro**: Antes de ponerte a trabajar, siempre hala los cambios más recientes.

### Paso 1 — Bajar lo nuevo del repo antes de empezar
```bash
git pull
```

### Paso 2 — Editar tu módulo en VS Code
Abres el archivo que te tocó y lo editas normal.

### Paso 3 — Ver qué archivos cambiaste
```bash
git status
```

### Paso 4 — Marcar tus cambios para guardar
```bash
git add .
```

### Paso 5 — Guardar los cambios con un mensaje
```bash
git commit -m "descripcion corta de lo que hiciste"
```
Ejemplos de mensajes:
- `git commit -m "agregar tabla de inventario"`
- `git commit -m "diseño del schema de BD"`
- `git commit -m "formulario de nueva reparacion"`

### Paso 6 — Subir tus cambios a GitHub
```bash
git push
```

---

## 4. Si hay conflicto con el código de otro

Cuando dos personas editan el mismo archivo, Git avisa. VS Code lo muestra visualmente:

1. Te marca en el archivo qué parte es tuya y cuál es del otro
2. Eliges cuál conservar (o mezclas ambas)
3. Guardas el archivo
4. Vuelves a hacer `git add .` → `git commit -m "resolver conflicto"` → `git push`

---

## 5. Cheatsheet de comandos

| Comando | Para qué sirve |
|---|---|
| `git pull` | Bajar cambios del repo |
| `git status` | Ver qué archivos cambiaste |
| `git add .` | Marcar todos los cambios |
| `git commit -m "mensaje"` | Guardar los cambios |
| `git push` | Subir al repo de GitHub |
| `git log --oneline` | Ver historial de commits |

---

## 6. Configurar tu nombre (una sola vez)

La primera vez que uses Git en tu computadora:
```bash
git config --global user.name "Tu Nombre"
git config --global user.email "tu@correo.com"
```

---

## 7. Iniciar el proyecto en local

```bash
npm run dev
```
Luego abrir el navegador en **http://localhost:3000**

> [!IMPORTANT]
> Siempre hacer `git pull` antes de empezar a trabajar para no tener conflictos.

> [!TIP]
> Si algo sale mal y no sabes qué pasó, avísale a Vicente antes de intentar arreglarlo.
