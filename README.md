# Diseño Solex Onyx - Estructura de Archivos

Esta carpeta contiene el diseño visual extraído del código fuente de Solex, sin funciones lógicas.

## 📁 Estructura de Archivos

```
solex/
├── styles.css          - Estilos CSS globales con todas las animaciones y efectos visuales
├── landing.html        - Página principal completa con hero, navegación y footer
├── widget.html         - Widget de cambio de divisas (componente independiente)
└── README.md          - Este archivo
```

## 🎨 Componentes de Diseño Incluidos

### 1. **styles.css**
- Paleta de colores (variables CSS)
- Efectos de glassmorphism
- Animaciones de partículas flotantes
- Efectos de blur y gradientes
- Animaciones de marquesina
- Tipografía personalizada

### 2. **landing.html**
- Banner promocional animado
- Navegación premium con efecto glass
- Sección Hero con título principal
- Grid de beneficios
- Botones con efectos hover
- Footer completo
- Integra el widget mediante iframe

### 3. **widget.html**
- Calculadora de cambio visual
- Inputs con diseño premium
- Tabla de cotización detallada
- Sección de cupones
- Botón de acción principal
- Diseño glassmorphic

## 🚀 Cómo Usar

1. **Abrir `landing.html`** en tu navegador para ver la página completa
2. **Abrir `widget.html`** para ver solo el widget de cambio
3. Todos los archivos están listos para usar sin necesidad de servidor

## 🎯 Características del Diseño

- ✅ **Diseño Premium**: Efectos glassmorphism, gradientes y sombras suaves
- ✅ **Animaciones**: Partículas flotantes, marquesinas infinitas, efectos hover
- ✅ **Responsive**: Adaptable a diferentes tamaños de pantalla (Tailwind CSS)
- ✅ **Tipografía**: Plus Jakarta Sans y JetBrains Mono
- ✅ **Iconos**: Font Awesome 6.4.0
- ✅ **Sin Lógica**: Solo HTML/CSS estático para visualización

## 🎨 Paleta de Colores

- **Fondo principal**: `#020617` (Deep Dark)
- **Superficie**: `#0f172a` (Slate Dark)
- **Acento**: `#10b981` (Emerald Green)
- **Texto**: `#f1f5f9` (Slate Light)

## 📝 Notas

- Todos los archivos son independientes y no requieren compilación
- El widget se puede integrar en cualquier página mediante iframe
- Los estilos están optimizados para Tailwind CSS v3
- Fuentes cargadas desde Google Fonts
