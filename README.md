# Centimal

Aplicación móvil multiplataforma (**iOS** y **Android**) para el registro y control de gastos personales, diseñada con arquitectura **Local-First** en React Native, Expo Router y TypeScript. Permite contabilizar el gasto mensual, analizar el desglose por categorías y comparar cualquier mes frente al mes anterior o frente a períodos históricos.

---

## Funcionalidades principales

- **Registro ágil de gastos:** Alta de movimientos con importe en euros (admite coma o punto decimal), concepto, categoría y fecha con atajos rápidos (`Hoy`, `Ayer` o fecha manual en formato `AAAA-MM-DD`).
- **Contabilidad mensual y desglose por categoría:** Cálculo automático del gasto total del mes seleccionado y distribución porcentual entre 7 categorías (`Alimentación`, `Transporte`, `Vivienda`, `Ocio`, `Salud`, `Servicios` y `Otros`).
- **Comparativa intermensual:** Comparación inmediata del mes seleccionado frente al mes anterior o frente a cualquier otro mes con datos registrados, mostrando la variación absoluta en euros y el porcentaje de cambio.
- **Almacenamiento 100 % local y offline:** Persistencia nativa en SQLite (`centimal.db`) sin necesidad de conexión a internet ni cuentas externas.
- **Gestión segura de movimientos:** Listado cronológico de los gastos del mes con confirmación nativa previa a la eliminación y actualización mediante gesto _pull-to-refresh_.

---

## Arquitectura y decisiones técnicas

El proyecto sigue una arquitectura en capas con dependencias unidireccionales hacia el dominio puro:

```text
┌──────────────────────────────────────────────────────────┐
│  src/app/ + src/components/   (UI, formularios y listas) │
└────────────────────────────┬─────────────────────────────┘
                             │ consume
                             ▼
┌──────────────────────────────────────────────────────────┐
│  src/hooks/                   (Estado reactivo y casos)  │
└──────────────┬─────────────────────────────┬─────────────┘
               │ llama                       │ invoca
               ▼                             ▼
┌────────────────────────────┐  ┌──────────────────────────┐
│  src/infrastructure/       │  │  src/domain/             │
│  (Repositorio expo-sqlite) │->│  (Entidades y cálculos   │
│                            │  │   puros sin framework)   │
└────────────────────────────┘  └──────────────────────────┘

```

- **Exactitud aritmética en céntimos:** Todos los importes se validan y almacenan como números enteros en céntimos (`amountCents`) para evitar errores de precisión en coma flotante (`IEEE 754`).
- **Persistencia SQLite optimizada:** Conexión _singleton_ en modo `WAL` (_Write-Ahead Logging_), migraciones de esquema versionadas mediante `PRAGMA user_version` e índice compuesto `(year_month, date_iso DESC)` para consultas mensuales instantáneas.
- **Consistencia de fechas locales:** Las fechas ISO (`YYYY-MM-DD`) y las claves de agrupación mensual (`YYYY-MM`) se calculan con el reloj local del dispositivo, evitando desfases horarios con UTC.
- **Desacoplamiento de repositorio:** `useMonthlyExpenses` depende de la interfaz `ExpenseRepository`, facilitando pruebas aisladas o futuras extensiones de sincronización sin modificar la capa visual.

---

## Estructura del proyecto

```text
centimal/
├── assets/                                  # Iconos y recursos gráficos de la app
├── src/
│   ├── app/                                 # Rutas y navegación (Expo Router)
│   │   ├── _layout.tsx                      # Layout raíz con SafeAreaProvider y Stack
│   │   └── index.tsx                        # Pantalla principal de Centimal
│   ├── components/                          # Componentes visuales reutilizables
│   │   ├── AddExpenseForm.tsx               # Formulario de alta de gastos
│   │   ├── ExpenseList.tsx                  # Listado mensual con borrado confirmado
│   │   └── MonthlyComparisonCard.tsx        # Resumen mensual, comparativa y categorías
│   ├── domain/                              # Lógica de negocio pura (sin React/Expo)
│   │   ├── expense.ts                       # Entidades, categorías y validación de céntimos/fechas
│   │   └── monthlyAnalytics.ts              # Agregaciones mensuales y comparativas intermensuales
│   ├── hooks/                               # Gestión de estado reactivo y formularios
│   │   ├── useExpenseForm.ts                # Normalización decimal y validación de entradas
│   │   └── useMonthlyExpenses.ts            # Orquestación de consultas, mutaciones y comparativas
│   └── infrastructure/                      # Acceso a datos y migraciones SQLite
│       ├── database.ts                      # Inicialización singleton y PRAGMA user_version
│       └── sqliteExpenseRepository.ts       # Implementación SQLite de ExpenseRepository
├── app.json                                 # Configuración de Expo (com.teamsalram.centimal)
├── eas.json                                 # Perfiles de compilación con EAS Build
├── package.json
└── tsconfig.json

```

---

## Stack tecnológico

| Tecnología                         | Uso en el proyecto                                               |
| ---------------------------------- | ---------------------------------------------------------------- |
| **React Native + Expo**            | Base multiplataforma nativa para iOS y Android                   |
| **Expo Router**                    | Enrutamiento basado en archivos (`src/app/`)                     |
| **TypeScript**                     | Tipado estricto de dominio, repositorios, hooks y UI             |
| **Expo SQLite (`expo-sqlite`)**    | Base de datos relacional local en dispositivo                    |
| **React Native Safe Area Context** | Gestión de márgenes seguros en iOS y Android _edge-to-edge_      |
| **EAS Build**                      | Compilación en la nube de binarios instalables (`.apk` / `.aab`) |

---

## Instalación y desarrollo local

1. **Instalar dependencias:**

```bash
npm install
```

2. **Verificar tipos con TypeScript:**

```bash
npx tsc --noEmit
```

3. **Arrancar el servidor de desarrollo de Expo:**

```bash
npx expo start
```

Escanea el código QR con **Expo Go** en tu dispositivo móvil o pulsa `a` / `i` en la terminal para abrirlo en un emulador de Android o simulador de iOS.

---

## Compilación de APK para Android (EAS Build)

Para generar un archivo `.apk` instalable directamente en dispositivos Android mediante el perfil `preview` configurado en `eas.json` (`"buildType": "apk"`):

```bash
eas build -p android --profile preview
```

Al finalizar la compilación, EAS mostrará un código QR y un enlace de descarga directa del `.apk` firmado.

---

## Hoja de ruta

- [ ] Edición de gastos existentes (importe, concepto, categoría y fecha).
- [ ] Presupuestos mensuales globales y por categoría con indicadores de progreso.
- [ ] Gastos recurrentes / fijos mensuales.
- [ ] Búsqueda y filtrado de movimientos, junto con gráficas de evolución histórica.
- [ ] Exportación de informes mensuales a CSV / PDF y soporte para tema oscuro.
- [ ] Suite de tests unitarios para la capa `src/domain/`.
