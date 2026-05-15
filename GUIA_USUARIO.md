# Guía de Usuario — GDI CityHub Prospector

## ¿Qué es el Prospector?

Herramienta de prospección B2B para identificar negocios locales con carencias digitales, analizarlos automáticamente con IA y generar scripts de venta personalizados listos para usar.

---

## 1. Buscar negocios

1. Introduce una **dirección o zona** en el campo de texto (ej: "Calle Mayor, Madrid" o simplemente "Laredo")
2. O pulsa el botón 📍 para usar tu **ubicación actual**
3. Selecciona el **tipo de negocio** en el desplegable (restaurantes, peluquerías, médicos, etc.)
   - Si tu sector no aparece, selecciona **"Otro (escribir)"** e introduce el término manualmente
4. Ajusta el **radio de búsqueda** con el slider (de 200m a 5km)
5. Pulsa **"Buscar negocios"**

> Aparecerán hasta 20 negocios de la zona con su nombre, dirección, teléfono, rating de Google y si tienen web o no.

---

## 2. Auditar negocios

Una vez tienes los resultados puedes auditar cada negocio individualmente o todos a la vez.

### Auditar uno a uno
- Haz clic en **"Auditar"** en la tarjeta del negocio

### Auditar todos de golpe
- Usa el botón naranja **"Auditar todos con IA"** en el panel izquierdo

> La auditoría analiza: SSL, web responsive, Meta Pixel, Google Tag Manager, Instagram, Facebook, TikTok y Google Business Profile. Después la IA genera el diagnóstico completo.

---

## 3. Interpretar los resultados

Cada tarjeta auditada muestra:

### Puntuación de oportunidad (0-100)
| Color | Puntuación | Significado |
|-------|-----------|-------------|
| 🔴 Rojo | 75-100 | Oportunidad muy alta — necesita todo |
| 🟠 Naranja | 50-74 | Oportunidad alta |
| 🟡 Amarillo | 25-49 | Oportunidad media |
| 🟢 Verde | 0-24 | Ya tiene buena presencia digital |

### Badges de auditoría
- **✓ Verde** = tiene esa herramienta
- **✗ Rojo** = le falta esa herramienta
- **SSL** — web con certificado de seguridad (https)
- **Responsive** — web adaptada a móvil
- **Pixel** — Meta Pixel instalado (seguimiento de Facebook/Instagram)
- **Instagram / Facebook** — redes sociales vinculadas en su web
- **GBP** — Google Business Profile optimizado

### Carencias detectadas
Lista de los problemas más críticos identificados para ese negocio específico.

### Script de venta
Texto personalizado generado por IA para llamar al negocio hoy mismo. Menciona el nombre del negocio y sus carencias concretas.

- Pulsa **"Copiar script →"** para copiarlo al portapapeles

---

## 4. Gestionar leads

### Cambiar el estado
Cada tarjeta tiene un selector de estado en la esquina superior derecha:
- **Nuevo** — recién encontrado
- **Contactado** — ya le has llamado o escrito
- **Cualificado** — tiene interés y presupuesto
- **Cerrado** — cliente ganado
- **Descartado** — no interesa

### Añadir notas
Campo de texto libre en cada tarjeta para apuntar:
- Nombre del contacto
- Lo que se habló en la llamada
- Próximo paso acordado
- Cualquier detalle relevante

### Filtrar y ordenar
En la parte superior del listado puedes:
- **Filtrar por estado** — ver solo los contactados, cualificados, etc.
- **Ordenar** por oportunidad (score), rating de Google o nombre

---

## 5. Exportar leads

### Seleccionar leads
- Marca la casilla ☑ en las tarjetas que quieras exportar
- O pulsa **"Seleccionar todos"** para marcar todos los visibles

### Exportar
- **"Exportar seleccionados (N)"** — solo los marcados
- **"Exportar todos (N)"** — todos los del listado

El Excel incluye 24 columnas: nombre, teléfono, web, todos los datos de auditoría, carencias, score, script de venta, estado, notas y enlace a Google Maps.

> Al exportar, los leads se guardan automáticamente en la base de datos de Supabase para mantener el historial.

---

## 6. Flujo de trabajo recomendado

```
1. Busca una zona + sector
2. Pulsa "Auditar todos con IA"
3. Ordena por puntuación de oportunidad
4. Llama con el script a los de mayor score
5. Apunta el resultado en Notas y cambia el estado
6. Exporta los más interesantes a Excel
```

---

## 7. Consejos de uso

- **Sectores con más oportunidad**: restaurantes, peluquerías, talleres mecánicos y clínicas suelen tener presencia digital muy deficiente
- **Score 70+**: llama ese mismo día, la oportunidad es muy alta
- **Sin web propia**: argumento de venta más directo — el 80% de los clientes buscan en Google antes de ir
- **Bajo rating de Google**: ofrece gestión de reseñas como servicio adicional
- **Busca por barrios pequeños**: la competencia entre agencias es menor fuera de grandes ciudades

---

## Acceso

- **Producción**: gdi-citiyhub-prospector.vercel.app
- **Repositorio**: github.com/Rogi206/gdi-citiyhub-prospector
- **Base de datos**: supabase.com → proyecto gdi-cityhub → tabla leads

---

*GDI CityHub — Herramientas de prospección B2B para agencias digitales*
