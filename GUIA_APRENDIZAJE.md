# Guía de Aprendizaje: MITRE ATT&CK, Purple Team y Respuesta a Incidentes SOC

Esta guía explica los fundamentos técnicos detrás de **Matriz MITRE ATT&CK Banca & Playbooks SOC** y cómo aplicarlos en operaciones de Blue Team, Detection Engineering y entrevistas técnicas de ciberseguridad.

---

## 1. Taxonomía MITRE ATT&CK: Tácticas vs. Técnicas vs. Subtécnicas

**MITRE ATT&CK** (*Adversarial Tactics, Techniques, and Common Knowledge*) es una base de conocimiento global sobre el comportamiento real de adversarios basada en observaciones de incidentes reales.

| Nivel | Pregunta que responde | Ejemplo | Formato de ID |
| :--- | :--- | :--- | :--- |
| **Táctica** (*Tactic*) | **¿Por qué?** Objetivo táctico del atacante en esa fase | *Credential Access* (robar credenciales) | `TA0006` |
| **Técnica** (*Technique*) | **¿Cómo?** Método general para lograr el objetivo | *Brute Force* (fuerza bruta) | `T1110` |
| **Subtécnica** (*Sub-technique*) | **¿De qué forma específica?** Variante concreta del método | *Password Spraying* (pocas claves contra muchos usuarios) | `T1110.003` |
| **Procedimiento** (*Procedure*) | **¿Con qué herramienta/pasos exactos?** Implementación real de un grupo APT | Uso de scripts contra `/oauth/token` desde proxies residenciales | Ejemplos por grupo (ej. FIN7, Scattered Spider) |

> **Clave práctica en banca:** Una misma técnica puede aparecer en múltiples tácticas (por ejemplo, `T1078 Valid Accounts` sirve tanto para *Initial Access* como para *Persistence* y *Defense Evasion*). Por ello, las detecciones deben correlacionar contexto (identidad, horario, geolocalización, privilegio) y no solo una firma aislada.

---

## 2. Capas de MITRE ATT&CK Navigator (Layers JSON)

**ATT&CK Navigator** es la herramienta estándar de la industria para visualizar cobertura defensiva, campañas de amenazas y mapas de calor sobre la matriz ATT&CK mediante archivos **Layer JSON** (esquema `4.5`).

Campos esenciales del archivo que exporta esta aplicación (`matriz-mitre-attack-banca-navigator.json`):

- `domain`: `"enterprise-attack"` (matriz corporativa que cubre Windows, Linux, Cloud, SaaS, Contenedores y Redes).
- `versions`: especifica la versión de ATT&CK (`15`), del Navigator (`5.1.0`) y del esquema de capa (`4.5`).
- `techniques[]`: lista de técnicas anotadas con:
  - `techniqueID`: identificador oficial (`T1562.008`, `T1110.003`, etc.).
  - `tactic`: slug de táctica en minúsculas (`defense-evasion`, `credential-access`).
  - `score`: puntuación numérica (`100` = Cubierta, `50` = Parcial, `0` = Brecha).
  - `color`: color hexadecimal de mapa de calor (`#10b981`, `#f59e0b`, `#ef4444`).
  - `comment` y `metadata`: trazabilidad directa al repositorio de reglas, severidad, SLA SOC y fuentes de telemetría.
- `gradient` y `legendItems`: permiten que el archivo se cargue directamente en el Navigator web oficial sin configuración manual adicional.

---

## 3. Análisis de Brechas Purple Team (Gap Analysis)

El enfoque **Purple Team** combina la perspectiva ofensiva (Red Team / emulación de adversarios) con la defensiva (Blue Team / SIEM y SOC) para medir y mejorar la cobertura real:

1. **Mapeo de Telemetría antes que Reglas:** Antes de escribir una regla Sigma, validar que el log exista, llegue al SIEM con baja latencia y contenga los campos necesarios (ej. `T1530` requiere *CloudTrail Data Events* para S3, no solo *Management Events*).
2. **Madurez Ponderada vs. Conteo Binario:** Marcar todo como "cubierto" o "descubierto" oculta matices. En esta matriz utilizamos ponderación estándar:
   - **Cubierta (`1.0`):** telemetría validada + regla en producción + alerta probada + playbook SOC.
   - **Parcial (`0.5`):** telemetría o control preventivo parcial, pero falta correlación automatizada o pruebas periódicas.
   - **Brecha (`0.0`):** visibilidad inexistente o regla pendiente en roadmap (ej. `T1071.004` DNS Tunneling o `T1486` Ransomware EDR).
3. **Priorización por Riesgo Bancario:** No todas las brechas pesan igual. Una brecha de severidad `CRÍTICA` sobre el Core Bancario (`T1486`) o robo de credenciales cloud (`T1552`) tiene prioridad sobre técnicas de reconocimiento de bajo impacto (`T1595`).
4. **Simulación de Roadmap:** El **Modo Simulación de Cobertura** permite justificar inversiones ante liderazgo técnico (CISO / Gerencia de Riesgo), demostrando exactamente cuánto sube la madurez por táctica al incorporar una nueva fuente de logs o repositorio de detección.

---

## 4. Ciclo de Vida de Respuesta a Incidentes SOC (NIST SP 800-61)

Cada técnica de la matriz incorpora un playbook operativo alineado con **NIST SP 800-61 Rev. 2/3**:

1. **Preparación:** Telemetría centralizada, repositorios de reglas versionados (Detection-as-Code), acceso *break-glass* y acuerdos de SLA.
2. **Detección y Análisis:** Triaje de alertas del SIEM/WAF/Cloud, enriquecimiento de contexto (GeoIP, propietario de cuenta, criticidad del activo) y validación de verdaderos positivos.
3. **Contención:** Detener el daño inmediato sin destruir evidencia forense (revocar refresh tokens, bloquear IP/ASN en WAF, aislar un pod K8s con `NetworkPolicy`, reactivar CloudTrail).
4. **Erradicación:** Eliminar la causa raíz y cualquier mecanismo de persistencia (borrar *Access Keys* no autorizadas, corregir SQLi/BOLA, rotar secretos CI/CD, reconstruir nodos desde AMIs inmutables).
5. **Recuperación:** Restaurar la operación segura desde respaldos inmutables verificados, validar integridad contable/transaccional y reforzar controles preventivos (IMDSv2, FIDO2, SCPs, Pod Security Restricted).
6. **Actividad Post-Incidente (Lecciones Aprendidas):** Actualizar reglas de detección, ajustar falsos positivos, incorporar nuevos IOCs y promover brechas de la matriz a estado `Cubierta`.

---

## 5. Preguntas y Respuestas de Entrevista Técnica (SOC / Detection Engineering)

### 1. ¿Cuál es la diferencia entre MITRE ATT&CK y la Cyber Kill Chain de Lockheed Martin?
La **Cyber Kill Chain** describe un modelo lineal de 7 fases de alto nivel (desde reconocimiento hasta acciones sobre objetivos), útil para visión ejecutiva. **MITRE ATT&CK** es una matriz no lineal y granular de tácticas, técnicas y subtécnicas enfocada en comportamientos observables (especialmente post-compromiso, nube, identidad y contenedores), permitiendo mapear reglas SIEM y pruebas de detección concretas.

### 2. ¿Por qué *Password Spraying* (`T1110.003`) evade alertas clásicas de fuerza bruta?
La fuerza bruta tradicional prueba muchas contraseñas contra un solo usuario y dispara el bloqueo de cuenta tras 5 intentos. *Password Spraying* invierte la relación: prueba 1 o 2 contraseñas comunes contra cientos de cuentas distintas. Por eso la detección debe agrupar por `source_ip` o ASN y contar **usuarios distintos fallidos** (`count(distinct user_name)`) en una ventana corta de tiempo.

### 3. Un atacante desactiva AWS CloudTrail (`T1562.008`). ¿Cómo lo detectas y previenes?
- **Detección:** Regla de alta prioridad sobre el evento `StopLogging`, `DeleteTrail` o `UpdateTrail` enviado a EventBridge/SIEM en tiempo real (el propio evento de detención suele registrarse antes de que el trail se detenga).
- **Prevención:** Aplicar una **Service Control Policy (SCP)** en AWS Organizations que deniegue explícitamente `cloudtrail:StopLogging` y `cloudtrail:DeleteTrail` a todos los roles excepto el rol de auditoría de seguridad, además de enviar los logs a una cuenta centralizada de *Log Archive* con S3 Object Lock (WORM).

### 4. ¿Cómo mitigar el robo de credenciales mediante SSRF hacia AWS IMDS (`T1552`)?
En arquitectura cloud, exigir **IMDSv2** (`HttpTokens=required` y `HttpPutResponseHopLimit=1`), que obliga a enviar una petición `PUT` previa con cabecera personalizada para obtener un token de sesión — bloqueando la gran mayoría de SSRF clásicos vía `GET`. En capa AppSec, aplicar validación de URLs con listas blancas estrictas y bloqueo de rangos link-local (`169.254.169.254`) tras la resolución DNS.

### 5. ¿Por qué es crítico detectar Fatiga MFA (`T1621`) aunque el usuario tenga MFA activado?
Porque una ráfaga de solicitudes MFA demuestra dos cosas críticas: primero, **la contraseña del usuario ya fue comprometida**; segundo, el atacante intenta explotar el factor humano para lograr una aprobación accidental. La respuesta requiere revocar sesión, rotar la contraseña inmediatamente y migrar a MFA resistente a phishing (**FIDO2/WebAuthn** o al menos *Number Matching* con contexto geográfico).

### 6. ¿Qué es *Detection-as-Code* y cómo se refleja en este portafolio?
Es aplicar prácticas de ingeniería de software a las detecciones del SOC: definir reglas en formato declarativo (como **Sigma YAML** en `motor-reglas-siem-yaml`), versionarlas en Git, validarlas con pruebas automatizadas en CI/CD y mapearlas sistemáticamente a IDs de MITRE ATT&CK para medir cobertura objetiva.

### 7. ¿Cómo detectarías *DNS Tunneling* (`T1071.004`) en una red bancaria segmentada?
Analizando logs del resolver DNS corporativo (o Route53 Resolver Query Logs) buscando: subdominios anormalmente largos (`> 60` caracteres), alta entropía de Shannon en las etiquetas (datos codificados en Base32/Hex), volumen inusual de consultas `TXT`/`NULL`/`CNAME` hacia un mismo dominio recién registrado y bloqueando tráfico saliente UDP/TCP 53 directo que omita los resolvers internos.

### 8. Al detectar un posible incidente de *Valid Accounts* con Viaje Imposible (`T1078`), ¿qué falsos positivos debes descartar antes de bloquear una cuenta ejecutiva?
Verificar si alguna de las dos IPs pertenece a una **VPN corporativa, proxy cloud (Zscaler/Netskope), Apple Private Relay o Carrier-Grade NAT (CGNAT)** de operadoras móviles, donde la geolocalización por IP puede saltar entre ciudades o países en segundos. Correlacionar con el *User-Agent*, identificador de dispositivo gestionado (MDM) y señales de MFA antes de escalar la contención.
