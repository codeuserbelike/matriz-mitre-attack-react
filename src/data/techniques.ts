import type { LinkedRepo, MitreTechnique, TacticColumn } from '../types/mitre';

const GITHUB_BASE = 'https://github.com/codeuserbelike';

export const SECURITY_REPOS: Record<string, LinkedRepo> = {
  'motor-reglas-siem-yaml': {
    name: 'motor-reglas-siem-yaml',
    url: `${GITHUB_BASE}/motor-reglas-siem-yaml`,
    category: 'SIEM / Detection Engineering',
    summary: 'Motor de detección basado en reglas YAML estilo Sigma sobre eventos de autenticación, DNS y CloudTrail.',
  },
  'analizador-logs-seguridad': {
    name: 'analizador-logs-seguridad',
    url: `${GITHUB_BASE}/analizador-logs-seguridad`,
    category: 'SOC / Log Analytics',
    summary: 'Correlacionador de logs de identidad, viaje imposible, fuerza bruta y anomalías de acceso bancario.',
  },
  'auditor-seguridad-owasp': {
    name: 'auditor-seguridad-owasp',
    url: `${GITHUB_BASE}/auditor-seguridad-owasp`,
    category: 'AppSec / OWASP API',
    summary: 'Auditoría automatizada de APIs financieras contra SQLi, SSRF, BOLA/IDOR y cabeceras HTTP.',
  },
  'auditor-seguridad-aws-iam': {
    name: 'auditor-seguridad-aws-iam',
    url: `${GITHUB_BASE}/auditor-seguridad-aws-iam`,
    category: 'CloudSec / AWS IAM',
    summary: 'Evaluador de privilegios mínimos IAM, políticas wildcard, buckets S3 públicos y riesgos de escalación.',
  },
  'auditor-seguridad-docker-k8s': {
    name: 'auditor-seguridad-docker-k8s',
    url: `${GITHUB_BASE}/auditor-seguridad-docker-k8s`,
    category: 'Container / Kubernetes Security',
    summary: 'Escáner de manifiestos Docker y K8s para contenedores privilegiados, hostPath y capabilities peligrosas.',
  },
  'detector-phishing-urls-ml': {
    name: 'detector-phishing-urls-ml',
    url: `${GITHUB_BASE}/detector-phishing-urls-ml`,
    category: 'Threat Intel / ML',
    summary: 'Clasificador ML de URLs maliciosas, typosquatting de dominios bancarios y enlaces de smishing.',
  },
  'simulador-firewall-waf-python': {
    name: 'simulador-firewall-waf-python',
    url: `${GITHUB_BASE}/simulador-firewall-waf-python`,
    category: 'Network / WAF Defensivo',
    summary: 'Simulador WAF con firmas regex, rate-limiting y mitigación de escaneos automatizados HTTP/API.',
  },
  'escaner-dependencias-sbom': {
    name: 'escaner-dependencias-sbom',
    url: `${GITHUB_BASE}/escaner-dependencias-sbom`,
    category: 'DevSecOps / Supply Chain',
    summary: 'Generador de inventario SBOM y auditoría de dependencias vulnerables (CVE) en pipelines CI/CD.',
  },
};

export const ALL_LINKED_REPOS: LinkedRepo[] = Object.values(SECURITY_REPOS);

export const TACTIC_COLUMNS: TacticColumn[] = [
  {
    id: 'reconnaissance',
    mitreId: 'TA0043',
    navigatorTactic: 'reconnaissance',
    title: 'Reconnaissance',
    spanishSubtitle: 'Reconocimiento',
    description: 'Enumeración externa de endpoints de banca abierta, pasarelas de pago y subdominios.',
  },
  {
    id: 'initial-access',
    mitreId: 'TA0001',
    navigatorTactic: 'initial-access',
    title: 'Initial Access',
    spanishSubtitle: 'Acceso Inicial',
    description: 'Vectores de entrada mediante explotación web/API, phishing bancario y cuentas comprometidas.',
  },
  {
    id: 'persistence-privesc',
    mitreId: 'TA0003 / TA0004',
    navigatorTactic: 'privilege-escalation',
    title: 'Persistence & PrivEsc',
    spanishSubtitle: 'Persistencia y Escalación',
    description: 'Mantenimiento de acceso y elevación a roles críticos de nube AWS o nodos de Kubernetes.',
  },
  {
    id: 'defense-evasion',
    mitreId: 'TA0005',
    navigatorTactic: 'defense-evasion',
    title: 'Defense Evasion',
    spanishSubtitle: 'Evasión de Defensas',
    description: 'Cegamiento de telemetría cloud y compromiso silencioso de artefactos en cadena de suministro.',
  },
  {
    id: 'credential-access',
    mitreId: 'TA0006',
    navigatorTactic: 'credential-access',
    title: 'Credential Access',
    spanishSubtitle: 'Acceso a Credenciales',
    description: 'Robo de tokens, password spraying distribuido, fatiga MFA y captura de credenciales IMDS.',
  },
  {
    id: 'collection-c2',
    mitreId: 'TA0009 / TA0011',
    navigatorTactic: 'collection',
    title: 'Collection & C2',
    spanishSubtitle: 'Recolección, C2 e Impacto',
    description: 'Exfiltración de datos financieros PII/PCI, túneles encubiertos DNS y disrupción por ransomware.',
  },
];

export const MITRE_TECHNIQUES: MitreTechnique[] = [
  // 1. Reconnaissance
  {
    id: 'T1595',
    name: 'Active Scanning',
    spanishName: 'Escaneo Activo de Perímetro y APIs',
    tacticId: 'reconnaissance',
    navigatorTactic: 'reconnaissance',
    severity: 'MEDIA',
    defaultStatus: 'cubierta',
    mitreUrl: 'https://attack.mitre.org/techniques/T1595/',
    bankingScenario:
      'Adversarios ejecutan barridos automatizados (Nuclei, ffuf, masscan) sobre APIs de Open Banking (/api/v2/transfers, /oauth/token) buscando rutas de administración expuestas, Swagger sin autenticación o versiones vulnerables.',
    telemetrySources: ['WAF/HTTP', 'API Gateway', 'NetFlow'],
    detectionRule: {
      format: 'Regex / WAF',
      ruleName: 'WAF-RECON-001: Burst de enumeración 404/403 y User-Agents de escáner',
      code: `# Regla de detección de reconocimiento automatizado
rule_id: WAF-RECON-001
window_seconds: 60
threshold_404_per_ip: 45
match_user_agent_regex: "(?i)(nuclei|sqlmap|ffuf|nikto|gobuster|zgrab)"
match_uri_probes:
  - "/.env"
  - "/swagger-ui"
  - "/actuator/heapdump"
  - "/api/v1/admin"
action: "BLOCK_TEMP_30M_AND_ALERT_SOC"`,
    },
    repo: SECURITY_REPOS['simulador-firewall-waf-python']!,
    playbook: {
      contencion:
        'Aplicar bloqueo temporal (rate-limit / challenge CAPTCHA o deny-list IP/ASN) en el WAF perimetral para la fuente del barrido sin afectar clientes legítimos.',
      erradicacion:
        'Revisar qué endpoints devolvieron códigos 200/302/500 durante el escaneo, deshabilitar documentación Swagger/Actuator en producción y corregir exposición de banners.',
      recuperacion:
        'Actualizar firmas WAF con los patrones observados, habilitar alertas de correlación si la misma IP reaparece en autenticación y documentar IOCs en Threat Intel.',
      slaMinutos: 30,
    },
  },

  // 2. Initial Access
  {
    id: 'T1190',
    name: 'Exploit Public-Facing Application',
    spanishName: 'Explotación de API Pública (SQLi / BOLA / RCE)',
    tacticId: 'initial-access',
    navigatorTactic: 'initial-access',
    severity: 'CRÍTICA',
    defaultStatus: 'cubierta',
    mitreUrl: 'https://attack.mitre.org/techniques/T1190/',
    bankingScenario:
      'Un atacante explota inyección SQL en endpoints de consulta de movimientos o vulnerabilidades OWASP API1 (BOLA/IDOR) alterando el parámetro account_id para leer saldos o iniciar transferencias de otros clientes.',
    telemetrySources: ['WAF/HTTP', 'App Logs', 'API Gateway'],
    detectionRule: {
      format: 'Regex / WAF',
      ruleName: 'OWASP-APP-1190: Payload SQLi / Path Traversal en APIs de Banca',
      code: `# Auditoría defensiva OWASP API + Firma WAF
id: OWASP-API-1190
severity: CRITICAL
patterns:
  sqli: "(?i)(\\bunion\\b\\s+\\bselect\\b|'\\s*or\\s*'1'='1|--\\s*$|;\\s*drop\\s+table)"
  bola_anomaly: "authenticated_user_id != request.path.account_owner_id"
  rce_probe: "(?i)(\\$\\{jndi:|;\\s*(wget|curl|bash)\\b)"
alert_channel: "SOC-P1-APPSEC"`,
    },
    repo: SECURITY_REPOS['auditor-seguridad-owasp']!,
    playbook: {
      contencion:
        'Activar regla de parcheo virtual en el WAF para el endpoint afectado, revocar sesiones activas asociadas al payload y aislar el microservicio si hubo ejecución de código.',
      erradicacion:
        'Validar autorización a nivel de objeto (ownership check en backend), migrar a consultas parametrizadas estrictas y auditar commits recientes del endpoint comprometido.',
      recuperacion:
        'Desplegar corrección validada por pruebas automatizadas OWASP DAST/SAST, verificar integridad de saldos/transacciones y reanudar monitoreo reforzado.',
      slaMinutos: 15,
    },
  },
  {
    id: 'T1566',
    name: 'Phishing',
    spanishName: 'URLs de Phishing Bancario y Smishing',
    tacticId: 'initial-access',
    navigatorTactic: 'initial-access',
    severity: 'ALTA',
    defaultStatus: 'cubierta',
    mitreUrl: 'https://attack.mitre.org/techniques/T1566/',
    bankingScenario:
      'Campañas de smishing y correo corporativo imitan el portal de banca en línea mediante dominios homógrafos (punycode / typosquatting) para capturar credenciales corporativas de analistas o clientes VIP.',
    telemetrySources: ['Email/URL Gateway', 'Proxy HTTP', 'DNS'],
    detectionRule: {
      format: 'Python / ML',
      ruleName: 'ML-PHISH-1566: Scoring léxico y entropía de URLs bancarias',
      code: `# Pipeline de clasificación ML (detector-phishing-urls-ml)
features = extract_url_features(url)
# Indicadores: entropía de dominio > 3.8, punycode 'xn--',
# marcas bancarias en subdominio + TLD riesgoso (.top, .xyz)
risk_score = model.predict_proba([features])[0][1]
if risk_score >= 0.85 or features["brand_typosquat_dist"] <= 2:
    emit_alert(technique="T1566", action="QUARANTINE_URL", score=risk_score)`,
    },
    repo: SECURITY_REPOS['detector-phishing-urls-ml']!,
    playbook: {
      contencion:
        'Bloquear el dominio/URL en proxy corporativo, DNS RPZ y puerta de enlace de correo; purgar el mensaje de todos los buzones internos afectados.',
      erradicacion:
        'Identificar usuarios que hicieron clic mediante logs de proxy, revocar sus tokens de sesión/SSO y solicitar takedown del dominio fraudulento ante el registrador.',
      recuperacion:
        'Rotar credenciales y factores MFA de cuentas expuestas, reentrenar el modelo ML con las nuevas URLs confirmadas y emitir aviso preventivo al personal.',
      slaMinutos: 20,
    },
  },
  {
    id: 'T1078',
    name: 'Valid Accounts',
    spanishName: 'Cuentas Válidas y Viaje Imposible',
    tacticId: 'initial-access',
    navigatorTactic: 'initial-access',
    severity: 'CRÍTICA',
    defaultStatus: 'cubierta',
    mitreUrl: 'https://attack.mitre.org/techniques/T1078/',
    bankingScenario:
      'Uso de credenciales robadas por infostealers para iniciar sesión legítima en la consola operativa o banca corporativa desde dos ubicaciones geográficas incompatibles en menos de 15 minutos (Impossible Travel).',
    telemetrySources: ['Auth/IdP', 'VPN/SSO', 'Core Banking Logs'],
    detectionRule: {
      format: 'SQL / SIEM',
      ruleName: 'SIEM-AUTH-1078: Correlación de Viaje Imposible (>900 km/h)',
      code: `SELECT user_id, prev_country, curr_country,
       distance_km, time_diff_minutes,
       ROUND(distance_km / NULLIF(time_diff_minutes / 60.0, 0), 1) AS speed_kmh
FROM auth_login_sessions_enriched
WHERE login_result = 'SUCCESS'
  AND prev_ip != curr_ip
  AND is_corporate_vpn = FALSE
  AND (distance_km / NULLIF(time_diff_minutes / 60.0, 0)) > 900;`,
    },
    repo: SECURITY_REPOS['analizador-logs-seguridad']!,
    playbook: {
      contencion:
        'Revocar inmediatamente refresh tokens y sesiones activas en el IdP, bloquear la cuenta comprometida y congelar transferencias pendientes en revisión antifraude.',
      erradicacion:
        'Auditar todas las acciones ejecutadas durante la ventana de sesión (cambios de correo, reglas de reenvío, creación de beneficiarios o API keys) y revertir cambios no autorizados.',
      recuperacion:
        'Restablecer contraseña y re-enrolar dispositivo MFA FIDO2/Passkey tras verificación out-of-band con el titular, aplicando políticas de Acceso Condicional por geolocalización.',
      slaMinutos: 15,
    },
  },

  // 3. Persistence & PrivEsc
  {
    id: 'T1098',
    name: 'Account Manipulation',
    spanishName: 'Manipulación de Cuentas / Escalación IAM Admin',
    tacticId: 'persistence-privesc',
    navigatorTactic: 'privilege-escalation',
    severity: 'CRÍTICA',
    defaultStatus: 'cubierta',
    mitreUrl: 'https://attack.mitre.org/techniques/T1098/',
    bankingScenario:
      'Tras comprometer un rol CI/CD con permisos excesivos, un atacante adjunta AdministratorAccess a un usuario secundario o crea nuevas Access Keys persistentes en AWS para controlar entornos de pagos.',
    telemetrySources: ['CloudTrail', 'AWS IAM', 'SIEM'],
    detectionRule: {
      format: 'IAM Policy Audit',
      ruleName: 'AWS-IAM-1098: Adjuntar política administrativa o crear AccessKey anómala',
      code: `title: Escalación de Privilegios IAM y Persistencia de Llaves
status: production
logsource:
  product: aws
  service: cloudtrail
detection:
  selection_priv:
    eventName:
      - AttachUserPolicy
      - AttachRolePolicy
      - PutUserPolicy
      - CreateAccessKey
    requestParameters.policyArn|contains:
      - "AdministratorAccess"
      - "IAMFullAccess"
  condition: selection_priv`,
    },
    repo: SECURITY_REPOS['auditor-seguridad-aws-iam']!,
    playbook: {
      contencion:
        'Desactivar de inmediato las Access Keys recién creadas, adjuntar una política Deny-All temporal al principal involucrado y revocar sesiones STS activas.',
      erradicacion:
        'Eliminar políticas inline/administrativas agregadas fuera de cambio aprobado (Terraform/IaC), revisar trust policies de roles asumibles y buscar backdoors IAM.',
      recuperacion:
        'Aplicar principio de menor privilegio con Permission Boundaries y SCPs en AWS Organizations, forzando aprovisionamiento IAM únicamente por GitOps revisado.',
      slaMinutos: 15,
    },
  },
  {
    id: 'T1611',
    name: 'Escape to Host',
    spanishName: 'Escape al Host / Contenedor Privilegiado K8s',
    tacticId: 'persistence-privesc',
    navigatorTactic: 'privilege-escalation',
    severity: 'CRÍTICA',
    defaultStatus: 'cubierta',
    mitreUrl: 'https://attack.mitre.org/techniques/T1611/',
    bankingScenario:
      'Un pod de microservicios desplegado con privileged: true o montaje hostPath: / permite al atacante montar el sistema de archivos del nodo worker de Kubernetes y robar secretos de otros pods bancarios.',
    telemetrySources: ['K8s Audit', 'Container Runtime', 'CI/CD Gate'],
    detectionRule: {
      format: 'OPA / K8s',
      ruleName: 'K8S-SEC-1611: Bloqueo de Pod Privilegiado o HostPath raíz',
      code: `# Política defensiva (auditor-seguridad-docker-k8s)
package kubernetes.admission.banking

deny[msg] {
  container := input.request.object.spec.containers[_]
  container.securityContext.privileged == true
  msg := sprintf("T1611: Contenedor privilegiado prohibido: %v", [container.name])
}

deny[msg] {
  vol := input.request.object.spec.volumes[_]
  startswith(vol.hostPath.path, "/")
  msg := sprintf("T1611: Montaje hostPath bloqueado: %v", [vol.hostPath.path])
}`,
    },
    repo: SECURITY_REPOS['auditor-seguridad-docker-k8s']!,
    playbook: {
      contencion:
        'Aplicar NetworkPolicy de aislamiento total al pod comprometido, ejecutar cordon/drain del nodo worker afectado y capturar snapshot forense de memoria/filesystem.',
      erradicacion:
        'Destruir el pod y reemplazar el nodo worker desde una AMI inmutable limpia; rotar ServiceAccount tokens y secretos Kubernetes (KMS/Vault) accesibles desde ese nodo.',
      recuperacion:
        'Activar Pod Security Standards en modo Restricted, reforzar gates en CI/CD con auditoría de manifiestos y validar ausencia de imágenes con usuario root.',
      slaMinutos: 15,
    },
  },

  // 4. Defense Evasion
  {
    id: 'T1562.008',
    name: 'Impair Defenses: Disable or Modify Cloud Logs',
    spanishName: 'Desactivación de Logs Cloud / CloudTrail',
    tacticId: 'defense-evasion',
    navigatorTactic: 'defense-evasion',
    severity: 'CRÍTICA',
    defaultStatus: 'cubierta',
    mitreUrl: 'https://attack.mitre.org/techniques/T1562/008/',
    bankingScenario:
      'Antes de exfiltrar datos o modificar reglas de enrutamiento financiero, el atacante ejecuta StopLogging o DeleteTrail sobre AWS CloudTrail para operar sin dejar rastro en el SIEM.',
    telemetrySources: ['CloudTrail', 'AWS EventBridge', 'SIEM'],
    detectionRule: {
      format: 'Sigma YAML',
      ruleName: 'SIGMA-CLOUD-1562-008: Manipulación o detención de AWS CloudTrail',
      code: `title: Detección de Desactivación de AWS CloudTrail
id: 9f4e2a10-1562-4008-a91b-cloudtrail
level: critical
logsource:
  product: aws
  service: cloudtrail
detection:
  selection:
    eventSource: cloudtrail.amazonaws.com
    eventName:
      - StopLogging
      - DeleteTrail
      - UpdateTrail
      - PutEventSelectors
  condition: selection
tags:
  - attack.defense_evasion
  - attack.t1562.008`,
    },
    repo: SECURITY_REPOS['motor-reglas-siem-yaml']!,
    playbook: {
      contencion:
        'Reactivar inmediatamente CloudTrail (StartLogging) mediante automatización out-of-band, revocar credenciales del principal infractor y elevar el incidente a Severidad 1.',
      erradicacion:
        'Correlacionar logs alternativos (VPC Flow Logs, S3 Access Logs, GuardDuty) durante el intervalo ciego para reconstruir acciones del atacante y purgar persistencia.',
      recuperacion:
        'Bloquear StopLogging/DeleteTrail vía AWS Organizations SCP, habilitar validación de integridad de archivos de log (SHA-256) y replicación S3 Object Lock (WORM).',
      slaMinutos: 10,
    },
  },
  {
    id: 'T1195.002',
    name: 'Compromise Software Supply Chain',
    spanishName: 'Compromiso de Cadena de Suministro / SBOM',
    tacticId: 'defense-evasion',
    navigatorTactic: 'initial-access',
    severity: 'ALTA',
    defaultStatus: 'parcial',
    mitreUrl: 'https://attack.mitre.org/techniques/T1195/002/',
    bankingScenario:
      'Una librería de terceros (npm/PyPI) incluida en la app de banca móvil o microservicio de liquidación recibe un update troyanizado o contiene una CVE crítica con ejecución en tiempo de build.',
    telemetrySources: ['CI/CD SBOM', 'SCA Scanner', 'Artifact Registry'],
    detectionRule: {
      format: 'SBOM / SCA',
      ruleName: 'SBOM-GATE-1195: Bloqueo de CVEs críticos y paquetes sin firma/hash',
      code: `# Gate de seguridad en pipeline CI/CD (escaner-dependencias-sbom)
policy:
  require_lockfile_integrity: true
  block_cvss_gte: 7.5
  require_sbom_format: "CycloneDX-1.5"
  flag_new_postinstall_scripts: true
  alert_on_typosquatting: true
  mitre_technique: "T1195.002"`,
    },
    repo: SECURITY_REPOS['escaner-dependencias-sbom']!,
    playbook: {
      contencion:
        'Pausar despliegues del pipeline afectado, cuarentenar el artefacto/imagen comprometida en el registro interno y bloquear tráfico saliente no autorizado desde runners CI.',
      erradicacion:
        'Consultar el SBOM para enumerar todos los repositorios que consumen la versión comprometida, fijar versión segura verificada por hash y rotar secretos expuestos en CI/CD.',
      recuperacion:
        'Recompilar y firmar artefactos desde entorno limpio (SLSA/Cosign), reforzar proxy privado de paquetes y activar monitoreo continuo de nuevas advisories.',
      slaMinutos: 30,
    },
  },

  // 5. Credential Access
  {
    id: 'T1110.003',
    name: 'Brute Force: Password Spraying',
    spanishName: 'Password Spraying contra Banca / IdP',
    tacticId: 'credential-access',
    navigatorTactic: 'credential-access',
    severity: 'ALTA',
    defaultStatus: 'cubierta',
    mitreUrl: 'https://attack.mitre.org/techniques/T1110/003/',
    bankingScenario:
      'Un adversario prueba pocas contraseñas comunes ("Banco2026!", "Verano2026") contra cientos de usuarios distintos del directorio corporativo o portal bancario para evadir umbrales tradicionales de bloqueo por cuenta.',
    telemetrySources: ['Auth/IdP', 'WAF/HTTP', 'SIEM'],
    detectionRule: {
      format: 'Sigma YAML',
      ruleName: 'SIGMA-AUTH-1110-003: Múltiples cuentas fallidas desde una misma IP/ASN',
      code: `title: Detección de Password Spraying en IdP Bancario
id: 6c1a9b44-1110-4003-9e21-spray
level: high
logsource:
  category: authentication
  service: idp_banking
detection:
  selection:
    event_outcome: failure
    failure_reason: invalid_credentials
  timeframe: 10m
  condition: selection | count(distinct user_name) by source_ip > 15
tags:
  - attack.credential_access
  - attack.t1110.003`,
    },
    repo: SECURITY_REPOS['motor-reglas-siem-yaml']!,
    playbook: {
      contencion:
        'Aplicar bloqueo inteligente (smart lockout / rate-limit por IP y fingerprint TLS JA3) en el IdP y WAF sin provocar denegación de servicio masiva por bloqueo de cuentas válidas.',
      erradicacion:
        'Cruzar las IPs del spraying con eventos de login EXITOSO para detectar cuentas vulneradas, revocar inmediatamente sus tokens y exigir cambio de contraseña.',
      recuperacion:
        'Aplicar listas de contraseñas filtradas/prohibidas en el IdP, exigir MFA resistente a phishing y auditar exposición de correos corporativos.',
      slaMinutos: 20,
    },
  },
  {
    id: 'T1621',
    name: 'MFA Request Generation',
    spanishName: 'Fatiga MFA / Push Bombing',
    tacticId: 'credential-access',
    navigatorTactic: 'credential-access',
    severity: 'ALTA',
    defaultStatus: 'parcial',
    mitreUrl: 'https://attack.mitre.org/techniques/T1621/',
    bankingScenario:
      'Con la contraseña de un operador de tesorería ya obtenida, el atacante envía ráfagas repetidas de notificaciones Push MFA en horario nocturno esperando que la víctima apruebe una por agotamiento.',
    telemetrySources: ['Auth/IdP', 'MFA Logs', 'SIEM'],
    detectionRule: {
      format: 'SQL / SIEM',
      ruleName: 'SOC-MFA-1621: Ráfaga de rechazos/timeouts MFA seguida de aprobación',
      code: `SELECT user_id, source_ip,
       COUNT(*) FILTER (WHERE mfa_status IN ('DENIED', 'TIMEOUT')) AS rejected_pushes,
       COUNT(*) FILTER (WHERE mfa_status = 'APPROVED') AS approved_pushes
FROM idp_mfa_events
WHERE event_time >= NOW() - INTERVAL '15 minutes'
GROUP BY user_id, source_ip
HAVING COUNT(*) FILTER (WHERE mfa_status IN ('DENIED', 'TIMEOUT')) >= 5;`,
    },
    repo: SECURITY_REPOS['analizador-logs-seguridad']!,
    playbook: {
      contencion:
        'Suspender la sesión recién aprobada tras ráfaga de rechazos MFA, contactar al empleado por canal verificado y bloquear temporalmente la cuenta en el IdP.',
      erradicacion:
        'Forzar rotación inmediata de contraseña (el bombardeo confirma que el primer factor está comprometido) y auditar actividad post-autenticación en sistemas críticos.',
      recuperacion:
        'Habilitar Number Matching obligatorio con contexto geográfico/aplicación en MFA Push y migrar perfiles privilegiados a llaves FIDO2/WebAuthn.',
      slaMinutos: 15,
    },
  },
  {
    id: 'T1552',
    name: 'Unsecured Credentials',
    spanishName: 'Credenciales Expuestas / SSRF hacia AWS IMDS',
    tacticId: 'credential-access',
    navigatorTactic: 'credential-access',
    severity: 'CRÍTICA',
    defaultStatus: 'parcial',
    mitreUrl: 'https://attack.mitre.org/techniques/T1552/',
    bankingScenario:
      'Una función de vista previa de facturas o webhook en la plataforma bancaria sufre SSRF y consulta http://169.254.169.254/latest/meta-data/iam/security-credentials/ para robar credenciales temporales del rol EC2.',
    telemetrySources: ['WAF/HTTP', 'CloudTrail', 'VPC Flow Logs'],
    detectionRule: {
      format: 'Regex / WAF',
      ruleName: 'OWASP-SSRF-1552: Intento de acceso a AWS IMDSv1 o secretos en URL',
      code: `# Detección combinada AppSec + Cloud (auditor-seguridad-owasp)
rule_id: OWASP-SSRF-1552
severity: CRITICAL
match_outbound_or_param_regex: "(?i)(169\\.254\\.169\\.254|fd00:ec2::254|metadata\\.google\\.internal|/latest/meta-data/iam)"
cloudtrail_correlation: "EC2 role credentials used from external non-AWS IP"
action: "BLOCK_AND_ROTATE_ROLE_SESSION"`,
    },
    repo: SECURITY_REPOS['auditor-seguridad-owasp']!,
    playbook: {
      contencion:
        'Revocar sesiones activas del rol IAM comprometido (AWSRevokeOlderSessions), aislar la instancia EC2/contenedor vulnerable y bloquear destinos link-local en el proxy de salida.',
      erradicacion:
        'Corregir la validación de URLs con allow-list estricta de dominios/IPs resueltas y eliminar secretos en variables de entorno o repositorios sin cifrar.',
      recuperacion:
        'Imponer IMDSv2 obligatorio (HttpTokens=required, hop-limit=1) en todas las instancias EC2 mediante políticas IaC y auditoría continua.',
      slaMinutos: 15,
    },
  },

  // 6. Collection & C2
  {
    id: 'T1530',
    name: 'Data from Cloud Storage',
    spanishName: 'Exfiltración de S3 / APIs de Datos Bancarios',
    tacticId: 'collection-c2',
    navigatorTactic: 'collection',
    severity: 'CRÍTICA',
    defaultStatus: 'parcial',
    mitreUrl: 'https://attack.mitre.org/techniques/T1530/',
    bankingScenario:
      'Lectura masiva inusual (GetObject / ListBucket) sobre buckets S3 con extractos bancarios, copias KYC o respaldos cifrados del Data Warehouse desde una identidad o IP externa no habitual.',
    telemetrySources: ['CloudTrail Data Events', 'S3 Access Logs', 'DLP'],
    detectionRule: {
      format: 'IAM Policy Audit',
      ruleName: 'CLOUD-S3-1530: Volumen anómalo de GetObject y buckets sin Block Public Access',
      code: `# Auditoría S3 + Alerta de exfiltración (auditor-seguridad-aws-iam)
rule: S3_SENSITIVE_BULK_EXFIL
checks:
  - bucket_public_access_block == true
  - sse_kms_encryption == "aws:kms"
  - bucket_policy_denies_insecure_transport == true
runtime_threshold:
  eventName: "GetObject"
  bucket_tag: "classification=PCI_PII"
  max_objects_per_5m_per_principal: 250`,
    },
    repo: SECURITY_REPOS['auditor-seguridad-aws-iam']!,
    playbook: {
      contencion:
        'Aplicar denegación explícita en la bucket policy al principal/IP sospechosa, desactivar acceso público (Block Public Access) y revocar tokens de acceso involucrados.',
      erradicacion:
        'Cuantificar exactamente qué objetos PII/PCI fueron descargados mediante S3 Access Logs y CloudTrail Data Events para evaluación regulatoria y de brecha de datos.',
      recuperacion:
        'Restringir acceso a buckets críticos vía VPC Endpoints (aws:SourceVpce), habilitar cifrado KMS con políticas estrictas y activar alertas de volumen anómalo.',
      slaMinutos: 15,
    },
  },
  {
    id: 'T1071.004',
    name: 'Application Layer Protocol: DNS',
    spanishName: 'DNS Tunneling / Exfiltración Encubierta',
    tacticId: 'collection-c2',
    navigatorTactic: 'command-and-control',
    severity: 'ALTA',
    defaultStatus: 'brecha',
    mitreUrl: 'https://attack.mitre.org/techniques/T1071/004/',
    bankingScenario:
      'Malware alojado en un servidor interno sin salida HTTP directa codifica datos de tarjetas o comandos C2 dentro de subdominios largos en consultas TXT/A hacia un servidor DNS controlado por el atacante.',
    telemetrySources: ['DNS', 'VPC Route53 Resolver', 'NDR'],
    detectionRule: {
      format: 'Sigma YAML',
      ruleName: 'ROADMAP-DNS-1071-004: Consultas DNS de alta entropía y subdominios extensos',
      code: `# Regla planificada en Roadmap Q2 (motor-reglas-siem-yaml)
title: Posible DNS Tunneling por Entropía y Longitud de Query
status: experimental_roadmap
logsource:
  category: dns
detection:
  selection_long_label:
    query_length|gte: 65
    query_type:
      - TXT
      - NULL
      - CNAME
  filter_known_cdn:
    query|endswith:
      - ".cloudfront.net"
      - ".akamaiedge.net"
  condition: selection_long_label and not filter_known_cdn | count() by src_ip > 80`,
    },
    repo: SECURITY_REPOS['motor-reglas-siem-yaml']!,
    playbook: {
      contencion:
        'Sinkholear el dominio sospechoso en el resolver DNS corporativo (RPZ), aislar el host origen en la red y capturar tráfico PCAP para análisis de payload.',
      erradicacion:
        'Identificar el proceso responsable de las consultas en el endpoint/contenedor, eliminar persistencia del implante y verificar movimiento lateral en la subred.',
      recuperacion:
        'Bloquear tráfico DNS saliente directo (UDP/TCP 53) fuera de resolvers autorizados, habilitar Route53 DNS Firewall y promover la regla experimental a producción.',
      slaMinutos: 25,
    },
  },
  {
    id: 'T1486',
    name: 'Data Encrypted for Impact',
    spanishName: 'Ransomware sobre Core Bancario (Brecha Roadmap)',
    tacticId: 'collection-c2',
    navigatorTactic: 'impact',
    severity: 'CRÍTICA',
    defaultStatus: 'brecha',
    mitreUrl: 'https://attack.mitre.org/techniques/T1486/',
    bankingScenario:
      'Cifrado masivo de volúmenes compartidos, servidores de archivos o bases de datos de conciliación junto con intento de eliminación de snapshots/backups para extorsionar la continuidad operativa bancaria.',
    telemetrySources: ['EDR/Core', 'Backup Audit', 'SIEM'],
    detectionRule: {
      format: 'Sigma YAML',
      ruleName: 'ROADMAP-IMPACT-1486: Cifrado masivo de archivos y borrado de snapshots',
      code: `# Brecha priorizada Roadmap Q3 — requiere telemetría EDR + Backup
title: Indicadores Tempranos de Ransomware y Destrucción de Backups
status: roadmap_gap
logsource:
  category: process_creation
detection:
  selection_shadow:
    CommandLine|contains:
      - "vssadmin delete shadows"
      - "wbadmin delete catalog"
      - "aws backup delete-recovery-point"
  selection_burst_rename:
    file_rename_entropy_spike_per_min|gte: 150
  condition: selection_shadow or selection_burst_rename`,
    },
    repo: SECURITY_REPOS['motor-reglas-siem-yaml']!,
    playbook: {
      contencion:
        'Ejecutar aislamiento inmediato de red en endpoints/VLANs afectados, suspender tareas automatizadas de sincronización hacia respaldos y activar comité de crisis BCP/DRP.',
      erradicacion:
        'Preservar evidencia forense y muestras cifradas, identificar vector inicial y credenciales de dominio comprometidas, y erradicar el actor antes de restaurar.',
      recuperacion:
        'Restaurar servicios críticos únicamente desde backups inmutables offline (air-gapped / S3 Object Lock), validar integridad de datos contables y cerrar la brecha EDR.',
      slaMinutos: 10,
    },
  },
];
