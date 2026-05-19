# 📮 Tester avec Postman

## 📋 Setup Postman

### 1. Télécharger Postman
- https://www.postman.com/downloads/
- Installer pour Windows

### 2. Créer une requête

1. **Cliquer "+" → New Request**
2. **Méthode**: POST
3. **URL**: `http://localhost:3000/graphql`
4. **Headers Tab**:
   - Key: `Content-Type`
   - Value: `application/json`
5. **Body Tab → raw → JSON**

---

## 🧪 Exemples à tester

### Test 1: Récupérer tous les médecins

**URL:** `http://localhost:3000/graphql`  
**Body (raw JSON):**
```json
{
  "query": "{ allDoctors { id name specialty email } }"
}
```

**Cliquer Send** ✅

---

### Test 2: Récupérer tous les patients

```json
{
  "query": "{ allPatients { id name age gender } }"
}
```

---

### Test 3: Créer un patient

```json
{
  "query": "mutation { createPatient(name: \"Karim Ahmed\", age: 28, gender: \"Male\") { id name age } }"
}
```

---

### Test 4: Créer un rendez-vous

```json
{
  "query": "mutation { createAppointment(patientId: \"1\", doctorId: \"1\", date: \"2026-06-01T14:00:00\") { id date status patient { name } doctor { name } } }"
}
```

---

### Test 5: Récupérer les rendez-vous avec relations

```json
{
  "query": "{ allAppointments { id date status patient { name age } doctor { name specialty } } }"
}
```

---

### Test 6: Médecins par spécialité

```json
{
  "query": "{ doctorsBySpecialty(specialty: \"Cardiology\") { id name specialty } }"
}
```

---

### Test 7: Mettre à jour un patient

```json
{
  "query": "mutation { updatePatient(id: \"1\", age: 50, name: \"Ahmed Hassan Updated\") { id name age } }"
}
```

---

### Test 8: Supprimer un patient

```json
{
  "query": "mutation { deletePatient(id: \"1\") }"
}
```

---

## 💾 Copier/Coller rapide

Pour chaque requête:
1. Copier le **Body** ci-dessus
2. Dans Postman → **Body** tab → Select **raw** → Coller
3. Cliquer **Send**

---

## ✅ Réponse attendue

```json
{
  "data": {
    "allDoctors": [
      {
        "id": "1",
        "name": "Dr. Salim",
        "specialty": "Cardiology",
        "email": "salim@hospital.com"
      },
      {
        "id": "2",
        "name": "Dr. Leila",
        "specialty": "Neurology",
        "email": "leila@hospital.com"
      }
    ]
  }
}
```

---

## 🆘 Problèmes

| Erreur | Solution |
|--------|----------|
| "Connection refused" | Vérifier que le serveur est démarré: `npm start` |
| "Cannot find module" | Installer les dépendances: `npm install` |
| "Syntax error in query" | Vérifier la syntaxe GraphQL |
| "Port 3000 already in use" | Utiliser un autre port ou tuer le processus |

---

**Bon testing! 🚀**
