# atc45-mitsngr

Aplicación móvil para la evaluación rápida de daños en infraestructura por eventos adversos (ATC-45). MIT–SNGR. 17 de diciembre de 2026.

## Estado: candidato PWA dev-004

Implementación de la interfaz móvil derivada del modelo v023 y de las funciones v026 del servidor ATC-45. Se conserva el instrumento de 78 elementos y 11 secciones, sus dominios, dependencias, cálculos originales, clasificación confirmada por el evaluador y requisitos de evidencias. No constituye aprobación metodológica del MIT: las ponderaciones suman 160% y una referencia histórica del XLSForm es inconsistente; se conserva para equivalencia y se advierte en la interfaz.

### Componentes
- `index.html`, `app.css`, `app.js`: aplicación móvil y revisión de evaluación.
- `modelo.js`, `instrumento.js`: esquema y lógica extraídos del código fuente migrado; no incluyen IDs de Drive ni credenciales.
- `vault.js`: IndexedDB, PBKDF2 y AES-GCM; datos y paquete territorial cifrados con contraseña local, clave y sesión en memoria. Bloqueo por inactividad. No existe recuperación automática de contraseña.
- `transport.js`: intercambio de sesión temporal, consulta de eventos y protocolo servidor v026.
- `manifest.webmanifest`, `sw.js`, iconos: shell instalable en navegador compatible. El service worker no cachea respuestas del servidor.
- `diagnostico_pwa.html`: diagnóstico de comunicación anterior, independiente.
- `tests/`: pruebas de dominio, lógica, DPA sintética, cifrado, transporte y shell.

### Estado funcional
La captura offline requiere preparar previamente la cuenta y descargar los eventos. El paquete territorial oficial se descarga por API autenticado cuando el backend v028 está disponible; la importación manual queda como alternativa. Las coordenadas y la asignación local son preliminares. El backend conserva la validación definitiva.

Las evaluaciones se guardan localmente como borrador o pendiente; se genera UUID por evaluación y solicitud, y se conserva el payload para reintentos. La subida real está bloqueada explícitamente con `ENABLE_UPLOAD=false` en este candidato, además de la condición `PWA_RECEPCION` del backend. Usar exclusivamente datos ficticios hasta la validación institucional, no ingresar datos personales reales.

### Ejecución
Servir el directorio mediante un servidor estático HTTPS autorizado (localhost para pruebas técnicas). Abrir `index.html`. En un entorno local con Node.js:
```sh
npm test
python -m http.server 8000
```
No hay dependencias de npm. El segundo comando debe usarse únicamente en una red de desarrollo aislada o localhost (preferir `--bind 127.0.0.1`). Las URL /exec entregadas por el responsable para el acceso y transporte institucional están fijadas en `config.js`. Son destinos del frontend, no secretos. La conectividad y la autenticación real todavía se deben verificar; no incluir tokens ni credenciales en el repositorio.

### Criterios pendientes de aceptación
1. Aprobar mecanismo de transporte externo o backend institucional equivalente; el endpoint de API no debe exponerse sin aprobación y controles de abuso.
2. Verificar con Google real autenticación, roles, sesión, CORS, expiración y revocación. Verificar en funcionamiento las URL fijadas en la configuración antes de habilitar escritura.
3. Revisar política institucional sobre almacenamiento local de datos personales, administración de dispositivos, borrado seguro, cuotas y recuperación. El cifrado no sustituye dichos controles.
4. Verificar paquetes DPA reales en dispositivos de capacidad limitada y verificar la descarga autenticada; validar coordenadas y coincidencia con servidor.
5. Ensayar instalación, offline, fotografías y sincronización en Android e iOS; probar idempotencia, respuesta ambigua, cierre de evento y recuperación.
6. Validación de equivalencia XLSForm, criterios MIT, acceso a PDFs y trazabilidad; autorización antes de recibir registros reales.

Repositorio público por decisión del responsable. El portal web institucional sigue independiente. No publicar información sensible, bases, claves, credenciales, fichas ni evidencias.

### Preparación automática (dev-003)
Después de una autorización válida y del desbloqueo, se actualizan eventos y, cuando el API ofrece `dpa_info` y `dpa_chunk`, se descarga el paquete territorial autenticado por fragmentos, se compara SHA-256 y se cifra localmente. Se conserva el paquete anterior si falla la descarga. La importación manual permanece como recuperación. Requiere sustituir ApiMovil.gs por v028 y publicar una nueva versión de la implementación del API (sin cambiar su URL); recepción permanece deshabilitada.

### Control de versiones (dev-004)
Compilación instalada: 4; instrumento 0.2. El API v029 entrega política vigente y mínima en ping; la PWA registra la última política conocida de forma cifrada y bloquea nuevas capturas/sincronización si la versión queda debajo de la mínima. El botón de actualización solicita la nueva versión del service worker sin borrar IndexedDB. Los pendientes conservan su contenido e instrumento. El primer arranque sin red no puede conocer cambios posteriores a la última consulta; el backend rechaza versiones incompatibles al sincronizar. Configurar la política desde el portal solo después de validar la publicación. La recepción real conserva sus dos barreras de seguridad.

### Compilación 005 — instalación y preparación móvil
- Nuevo shell index.html + app-v005.js/app-v005.css (archivos versionados para evitar mezcla con el cache 004). Editor, modelo.js e instrumento.js conservados, sin cambios en preguntas, orden, dominios ni fórmulas.
- Primera verificación abre el acceso Google; retorno explícito mediante fragmento de URL de destino fijo y canal BroadcastChannel del mismo origen, prueba/challenge de un uso. Si un navegador separa ventanas, se conserva el flujo de código manual (canje automático al pegar). No se envía prueba ni token en URL ni canal. Requiere ApiMovil.gs v031 para el botón de retorno; v029 sigue funcionando con código manual.
- Sesión temporal se conserva únicamente dentro del almacén AES-GCM existente, expira según servidor; revalidación por solicitud. No token en texto plano, localStorage ni sessionStorage. Cerrar sesión elimina copia local y revoca si hay conexión. El piloto mantiene PWA_RECEPCION=NO y ENABLE_UPLOAD=false; no se enviarán evaluaciones hasta aprobación y pruebas.
- Primer ingreso prepara automáticamente eventos y territorio; reapertura muestra desbloqueo local. El modo offline es automático. Se mantienen los datos si falla una actualización. No elevar versión mínima a 5 antes de confirmar instalación, retorno y conservación de borradores en dispositivos reales.
- Los archivos app.js y app.css originales se conservan para clientes 004; los cambios de la 005 se encuentran en sus archivos versionados.

### Compilación 006 — instalación obligatoria, validaciones y prueba controlada
- El sitio abierto en navegador sin almacenamiento existente se limita a instrucciones de instalación y enlace para abrir en Chrome/Safari. Nuevas evaluaciones solo desde modo standalone. El navegador con registros locales preexistentes permite recuperar y enviar pendientes, sin nuevas fichas. No borrar datos ni reinstalar antes de verificar registros existentes.
- Alertas de validación junto al campo, foco/desplazamiento, se eliminan al corregir; estados generales se limpian en navegación o próxima acción, éxitos transitorios. Autosave cifrado con espera breve, guardado al cambiar paso y mejor esfuerzo al ocultar pantalla, recuperación de paso local uiStep, bloqueo por inactividad 30 min durante captura / 10 min fuera, actividad de scroll/touch incluida. No se garantiza conservación ante cierre abrupto antes de concluir transacción.
- Prueba de recepción ficticia autorizada por responsable el 18/12/2026. Frontend ENABLE_UPLOAD=true y PILOT_MANUAL_SYNC=true: solo una ficha pendiente seleccionada y confirmada; API debe tener PWA_RECEPCION=SI temporalmente. No envío automático durante prueba. Después comprobar base, adjuntos/PDF y cerrar PWA_RECEPCION=NO. No modificar Apps Script para esta compilación. No cargar datos reales.
- Modelo e instrumento sin cambios; misma estructura del payload de recepción. Mantener mínimo de versión hasta las pruebas reales y confirmar recuperación antes de actualización obligatoria.
