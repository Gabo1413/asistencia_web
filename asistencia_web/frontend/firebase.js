// -----------------------------
// CONFIGURACIÓN FIREBASE
// -----------------------------
const firebaseConfig = {
  apiKey: "AIzaSyBRzIQLzthQkf6puTCtw_kmwcTHgQJD-d0",
  authDomain: "asistenciaunp.firebaseapp.com",
  projectId: "asistenciaunp",
  storageBucket: "asistenciaunp.firebasestorage.app",
  messagingSenderId: "194828132750",
  appId: "1:194828132750:web:a0dd17050751474cac44df"
};

// Inicializar Firebase (compat mode)
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();

// ---------- Auth ----------
async function firebaseAuthSignUp(email, password){
  const cred = await auth.createUserWithEmailAndPassword(email, password);
  
  await db.collection('usuarios').doc(cred.user.uid).set({
    email: email,
    role: 'teacher',
    created_at: firebase.firestore.FieldValue.serverTimestamp()
  });

  return cred;
}

async function firebaseAuthSignIn(email, password){
  return auth.signInWithEmailAndPassword(email, password);
}

async function firebaseSignOut(){
  return auth.signOut();
}

async function getUserRole(){
  const u = auth.currentUser;
  if(!u) return null;

  const doc = await db.collection('usuarios').doc(u.uid).get();
  if(!doc.exists) return null;

  return doc.data().role;
}

// ---------- Groups / Students ----------
async function getGroups(){
  const snap = await db.collection('grupos').get();
  return snap.docs.map(d=>({id:d.id, ...d.data()}));
}

async function getStudentsForGroup(groupId){
  const snap = await db.collection('estudiantes')
    .where('group_id','==',groupId)
    .get();

  return snap.docs.map(d=>({id:d.id, ...d.data()}));
}

// ---------- Attendance ----------
async function saveAttendance(record){
  return db.collection('asistencias').add({
    ...record,
    created_at: firebase.firestore.FieldValue.serverTimestamp()
  });
}

async function getRecentAttendances(limit=20){
  const snap = await db.collection('asistencias')
    .orderBy('created_at','desc')
    .limit(limit)
    .get();

  return snap.docs.map(d=>({id:d.id, ...d.data()}));
}

async function queryAttendances(filters){
  let q = db.collection('asistencias');

  if(filters.grupo_id) q = q.where('grupo_id','==',filters.grupo_id);
  if(filters.date) q = q.where('date','==',filters.date);

  const snap = await q.orderBy('created_at','desc').limit(100).get();
  return snap.docs.map(d=>({id:d.id, ...d.data()}));
}

// ---------- Storage ----------
async function uploadJustification(file, path){
  const ref = storage.ref().child(path);
  const snap = await ref.put(file);
  return await snap.ref.getDownloadURL();
}

