# Matriz MITRE ATT&CK Banca & Playbooks SOC

[![CI](https://github.com/codeuserbelike/matriz-mitre-attack-react/actions/workflows/ci.yml/badge.svg)](https://github.com/codeuserbelike/matriz-mitre-attack-react/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0ea5e9?logo=githubpages&logoColor=white)](https://codeuserbelike.github.io/matriz-mitre-attack-react/)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)

Aplicación web interactiva **100% client-side** construida con **React 18 + TypeScript 5 + Tailwind CSS v4** que unifica el ecosistema de herramientas de ciberseguridad defensiva de **Orlando Mo Chen** bajo una vista operativa estilo **MITRE ATT&CK Navigator** orientada al sector bancario y financiero.

Permite evaluar cobertura de detecciones (SIEM, WAF, Cloud AWS IAM, Kubernetes, Phishing ML, OWASP API y SBOM), inspeccionar reglas reales (Sigma YAML, SQL, Regex, OPA), consultar **Playbooks SOC (NIST SP 800-61)**, simular cierres de brechas de roadmap en tiempo real y exportar la matriz en formato **MITRE ATT&CK Navigator Layer JSON (v4.5)**.

---

## Arquitectura del Ecosistema Defensivo

```mermaid
flowchart LR
    subgraph "Fuentes de Telemetría Bancaria"
        T1["WAF / API Gateway"]
        T2["Auth / IdP / MFA"]
        T3["AWS CloudTrail & IAM"]
        T4["Kubernetes Audit & CI/CD"]
        T5["DNS / Email Gateway"]
    end

    subgraph "Repositorios de Detección (codeuserbelike)"
        R1["simulador-firewall-waf-python"]
        R2["auditor-seguridad-owasp"]
        R3["detector-phishing-urls-ml"]
        R4["analizador-logs-seguridad"]
        R5["auditor-seguridad-aws-iam"]
        R6["auditor-seguridad-docker-k8s"]
        R7["motor-reglas-siem-yaml"]
        R8["escaner-dependencias-sbom"]
    end

    subgraph "Visibilidad SOC & Purple Team"
        M["Matriz MITRE ATT&CK React"]
        P["Playbooks NIST SP 800-61"]
        N["Exportación ATT&CK Navigator JSON"]
    end

    T1 --> R1 & R2
    T5 --> R3 & R7
    T2 --> R4 & R7
    T3 --> R5 & R7
    T4 --> R6 & R8

    R1 & R2 & R3 & R4 & R5 & R6 & R7 & R8 --> M
    M --> P
    M --> N
```

---

## Características Principales

- **KPI Strip de Cobertura en Vivo:** Muestra total de técnicas mapeadas (`14`), porcentaje de detección activa (`86%` base), barra segmentada de madurez ponderada (`Cubierta` 100%, `Parcial` 50%, `Brecha` 0%), cobertura de tácticas (`6/6`) y los `8` repositorios vinculados en GitHub.
- **6 Columnas de Tácticas MITRE ATT&CK para Banca:**
  1. `Reconnaissance` (`TA0043`): `T1595`
  2. `Initial Access` (`TA0001`): `T1190`, `T1566`, `T1078`
  3. `Persistence & PrivEsc` (`TA0003 / TA0004`): `T1098`, `T1611`
  4. `Defense Evasion` (`TA0005`): `T1562.008`, `T1195.002`
  5. `Credential Access` (`TA0006`): `T1110.003`, `T1621`, `T1552`
  6. `Collection & C2` (`TA0009 / TA0011`): `T1530`, `T1071.004`, `T1486`
- **Búsqueda y Filtrado Instantáneo:** Filtra por ID MITRE (ej. `T1110`), nombre, fuente de telemetría (`CloudTrail`, `WAF/HTTP`, `Auth/IdP`), repositorio vinculado, estado de cobertura (`Cubierta`, `Parcial`, `Brecha / Roadmap`) y severidad (`CRÍTICA`, `ALTA`, `MEDIA`).
- **Modo Simulación de Cobertura (Purple Team Roadmap):** Permite alternar localmente el estado de cualquier técnica para proyectar el impacto de cerrar brechas en el roadmap SOC y ver el incremento (`+X%`) en tiempo real.
- **Panel Lateral de Detalle y Playbook SOC:** Incluye escenario de amenaza bancaria, fuentes de telemetría, regla de detección copiable (Sigma YAML / SQL / Regex / OPA / Python), enlace directo al repositorio en GitHub y playbook de 3 pasos (**Contención, Erradicación, Recuperación**) con SLA objetivo.
- **Exportación ATT&CK Navigator JSON:** Genera y descarga `matriz-mitre-attack-banca-navigator.json` compatible con el esquema Layer v4.5 oficial de MITRE ATT&CK Navigator.
- **Modo Oscuro SOC por defecto + Modo Claro:** Interfaz responsiva y accesible sin dependencias pesadas de gráficos.

---

## Mapeo de Técnicas y Repositorios Vinculados

| ID MITRE | Técnica | Táctica | Estado Base | Repositorio Vinculado |
| :--- | :--- | :--- | :--- | :--- |
| `T1595` | Active Scanning | Reconnaissance | Cubierta | [`simulador-firewall-waf-python`](https://github.com/codeuserbelike/simulador-firewall-waf-python) |
| `T1190` | Exploit Public-Facing Application | Initial Access | Cubierta | [`auditor-seguridad-owasp`](https://github.com/codeuserbelike/auditor-seguridad-owasp) |
| `T1566` | Phishing (URLs Bancarias) | Initial Access | Cubierta | [`detector-phishing-urls-ml`](https://github.com/codeuserbelike/detector-phishing-urls-ml) |
| `T1078` | Valid Accounts (Viaje Imposible) | Initial Access | Cubierta | [`analizador-logs-seguridad`](https://github.com/codeuserbelike/analizador-logs-seguridad) |
| `T1098` | Account Manipulation (IAM Admin) | Persistence & PrivEsc | Cubierta | [`auditor-seguridad-aws-iam`](https://github.com/codeuserbelike/auditor-seguridad-aws-iam) |
| `T1611` | Escape to Host (K8s Privilegiado) | Persistence & PrivEsc | Cubierta | [`auditor-seguridad-docker-k8s`](https://github.com/codeuserbelike/auditor-seguridad-docker-k8s) |
| `T1562.008` | Disable or Modify Cloud Logs | Defense Evasion | Cubierta | [`motor-reglas-siem-yaml`](https://github.com/codeuserbelike/motor-reglas-siem-yaml) |
| `T1195.002` | Compromise Software Supply Chain | Defense Evasion | Parcial | [`escaner-dependencias-sbom`](https://github.com/codeuserbelike/escaner-dependencias-sbom) |
| `T1110.003` | Brute Force: Password Spraying | Credential Access | Cubierta | [`motor-reglas-siem-yaml`](https://github.com/codeuserbelike/motor-reglas-siem-yaml) |
| `T1621` | MFA Request Generation (Fatiga) | Credential Access | Parcial | [`analizador-logs-seguridad`](https://github.com/codeuserbelike/analizador-logs-seguridad) |
| `T1552` | Unsecured Credentials (SSRF IMDS) | Credential Access | Parcial | [`auditor-seguridad-owasp`](https://github.com/codeuserbelike/auditor-seguridad-owasp) |
| `T1530` | Data from Cloud Storage (S3/API) | Collection & C2 | Parcial | [`auditor-seguridad-aws-iam`](https://github.com/codeuserbelike/auditor-seguridad-aws-iam) |
| `T1071.004` | Application Layer Protocol: DNS | Collection & C2 | Brecha | [`motor-reglas-siem-yaml`](https://github.com/codeuserbelike/motor-reglas-siem-yaml) |
| `T1486` | Data Encrypted for Impact | Collection & C2 | Brecha | [`motor-reglas-siem-yaml`](https://github.com/codeuserbelike/motor-reglas-siem-yaml) |

---

## Stack Tecnológico

- **Frontend:** React 18, TypeScript 5 (`strict: true`), Vite 6
- **Estilos e Iconos:** Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React
- **Testing:** Vitest, Testing Library (`@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`), jsdom
- **CI/CD:** GitHub Actions (verificación de tipos, pruebas y despliegue automático a GitHub Pages)

---

## Comandos Locales

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Verificar tipos TypeScript (modo estricto)
npx tsc --noEmit

# Ejecutar pruebas unitarias y de componentes
npm test

# Generar build de producción
npm run build
```

---

## Estructura del Proyecto

```text
matriz-mitre-attack-react/
├── .github/workflows/
│   ├── ci.yml                 # Verificación automática: tsc, vitest y build
│   └── deploy.yml             # Despliegue automático a GitHub Pages
├── src/
│   ├── components/
│   │   ├── FilterBar.tsx      # Búsqueda, filtros de estado/severidad y modo simulación
│   │   ├── Header.tsx         # Cabecera SOC, exportación JSON y tema claro/oscuro
│   │   ├── KpiStrip.tsx       # Métricas de cobertura, madurez ponderada y tácticas
│   │   ├── MatrixBoard.tsx    # Tablero de 6 columnas MITRE ATT&CK
│   │   ├── RepoStrip.tsx      # Barra interactiva de los 8 repositorios vinculados
│   │   ├── TechniqueCard.tsx  # Tarjeta de técnica con selector rápido en modo simulación
│   │   └── TechniqueDrawer.tsx# Panel de detalle, regla copiable y Playbook SOC
│   ├── data/
│   │   └── techniques.ts      # Catálogo de 14 técnicas bancarias, tácticas y repos
│   ├── types/
│   │   └── mitre.ts           # Tipos TypeScript estrictos y esquema Navigator v4.5
│   ├── utils/
│   │   ├── mitreEngine.ts     # Motor puro de estadísticas, filtros y exportación JSON
│   │   └── mitreEngine.test.ts# Pruebas unitarias del motor
│   ├── App.tsx                # Orquestación principal del estado cliente
│   └── App.test.tsx           # Pruebas de integración UI con Testing Library
├── GUIA_APRENDIZAJE.md        # Guía técnica de MITRE ATT&CK, Purple Team y entrevista SOC
├── LICENSE                    # Licencia MIT (2026 Orlando Mo Chen)
└── vite.config.ts             # Configuración Vite con base para GitHub Pages
```

---

## Guía de Estudio

Consulta [`GUIA_APRENDIZAJE.md`](./GUIA_APRENDIZAJE.md) para profundizar en la taxonomía MITRE ATT&CK, el análisis de brechas Purple Team, el ciclo de vida de respuesta a incidentes (NIST SP 800-61) y 8 preguntas técnicas de entrevista SOC / Detection Engineering.
