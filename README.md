# React CSV Firebase (Firestore BD)

Pequeña aplicación en React (Vite) que permite subir un archivo CSV, mapear sus campos y cargar registros a Firestore. También permite buscar, editar y eliminar registros.

Pasos rápidos:

1. Ir a la carpeta del proyecto:

```bash
cd react_firebase_csv_app
```

2. Instalar dependencias:

```bash
npm install
```

3. Rellenar la configuración de Firebase en `src/firebase.js` con tu `firebaseConfig`.

4. Iniciar en modo desarrollo:

```bash
npm run dev
```

Notas:
- El CSV se parsea con `papaparse` y se sube a la colección `records` de Firestore.
- La búsqueda usa una consulta `where(field, '==', value)`, por lo que el campo debe existir en los documentos.

Reglas de Firestore:
- Si ves `Missing or insufficient permissions`, necesitas actualizar las reglas de Firestore.
- En Firebase Console, abre Firestore Database > Rules y usa estas reglas de prueba:

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

> Importante: estas reglas permiten acceso público. Úsalas solo durante desarrollo y cambia a reglas seguras antes de publicar.
