# Backend propuesto (Firebase Firestore)

Colecciones sugeridas:
- users { email, role }
- groups { name, carrera, turno }
- students { name, group_id }
- attendances { grupo_id, estudiante_id, date, status, note, created_at }

Autenticación:
- Firebase Auth (email/password)

Flujo:
- Docentes inician sesión y crean registros en `attendances`.
- Admin y responsables consultan registros y filtran por grupo/fecha.
- Justificaciones pueden subirse a Storage y la URL guardarse en attendances.justification_file.

Seguridad:
- Implementar reglas de Firestore que permitan:
  - Lectura a responsables/admins según reglas.
  - Escritura de asistencias solo a usuarios autenticados (o solo docentes si implementas fields role).
