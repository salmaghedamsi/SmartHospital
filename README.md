# SmartHospital - Architecture Microservices

Application de gestion hospitalière basée sur une architecture microservices avec Node.js, gRPC, GraphQL, REST et Kafka.

---

## 📋 Vue d'ensemble

**SmartHospital** est composé de 4 microservices indépendants :
- **Patient Service** : Gestion des dossiers patients
- **Doctor Service** : Gestion des médecins et spécialités
- **Appointment Service** : Gestion des rendez-vous
- **Notification Service** : Notifications événementielles

Tous communiquent via une **API Gateway** unique qui expose REST et GraphQL.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────┐
│         Client (Postman / Web)              │
└────────────────┬────────────────────────────┘
                 │
        ┌────────▼────────┐
        │   API Gateway   │
        │    (Port 3000)  │
        │ REST + GraphQL  │
        └────────┬────────┘
                 │ gRPC
        ┌────────┴─────────────────────┐
        │                              │
    ┌───▼──────┐  ┌──────────┐  ┌─────▼──────┐  ┌──────────┐
    │ Patient  │  │  Doctor  │  │ Appointment│  │Notification│
    │Service   │  │ Service  │  │  Service   │  │  Service  │
    │:50051    │  │  :50052  │  │  :50053    │  │  :50054   │
    └───┬──────┘  └──────────┘  └─────┬──────┘  └──────────┘
        │                              │
    ┌───▼──────────┐              ┌────▼─────────┐
    │ patients.db  │              │appointments  │
    │  (SQLite3)   │              │.db(SQLite3)  │
    └──────────────┘              └──────────────┘

                    ┌──────────┐
                    │  KAFKA   │ (Événements)
                    │  :9092   │
                    └──────────┘
```

---

## 🛠️ Technologies utilisées

| Technologie | Rôle |
|-------------|------|
| **Node.js** | Runtime |
| **Express** | API Gateway |
| **gRPC** | Communication microservices |
| **GraphQL** | Requêtes flexibles |
| **REST** | Endpoints standards |
| **Kafka** | Événements asynchrones |
| **SQLite3** | Bases de données |
| **Protobuf** | Sérialisation gRPC |

---

## 🔧 Microservices

### 1. Patient Service (Port 50051)
**Gestion des patients**
- `CreatePatient(name, age, gender)` → Crée un patient
- `GetPatient(id)` → Récupère un patient
- BD: `patients.db`

### 2. Doctor Service (Port 50052)
**Gestion des médecins**
- `CreateDoctor(name, specialty, email)` → Crée un médecin
- `GetDoctor(id)` → Récupère un médecin
- `GetAllDoctors()` → Liste tous les médecins
- BD: `doctors.db`

### 3. Appointment Service (Port 50053)
**Gestion des rendez-vous**
- `CreateAppointment(patientId, doctorId, date)` → Crée un RDV
- `GetAppointment(id)` → Récupère un RDV
- `GetAllAppointments()` → Liste les RDV
- BD: `appointments.db`
- Publie événements Kafka

### 4. Notification Service (Port 50054)
**Notifications et événements**
- `SendNotification(message, type)` → Envoie une notification
- `GetNotification(id)` → Récupère une notification
- BD: `notifications.db`
- Consomme événements Kafka

---

## 🌐 API Gateway (Port 3000)

Point d'entrée unique pour REST et GraphQL. Communique avec les microservices via gRPC.

### Endpoints REST

```
POST   /patients                  Créer un patient
GET    /patients/:id              Récupérer un patient
POST   /doctors                   Créer un médecin
GET    /doctors                   Lister les médecins
POST   /appointments              Créer un RDV
GET    /appointments              Lister les RDV
GET    /appointments/:id          Récupérer un RDV
POST   /notifications             Envoyer une notification
GET    /notifications             Récupérer les notifications
```

### GraphQL

**URL**: `http://localhost:3000/graphql`

```graphql
# Queries
query {
  allPatients { id name age }
  allDoctors { id name specialty }
  allAppointments { id date patient { name } doctor { name } }
  doctorsBySpecialty(specialty: "Cardiology") { id name }
}

# Mutations
mutation {
  createPatient(name: "John", age: 30, gender: "M") { id name }
  createDoctor(name: "Dr. Smith", specialty: "Cardio", email: "smith@h.com") { id }
  createAppointment(patientId: "1", doctorId: "1", date: "2026-06-01T10:00") { id date }
}
```

---

## 📡 Communication gRPC

Chaque microservice expose une interface gRPC définie en `.proto`.

**Exemple Patient Service (`patient.proto`):**
```protobuf
service PatientService {
  rpc CreatePatient(PatientRequest) returns (PatientResponse);
  rpc GetPatient(PatientId) returns (PatientResponse);
}
```

**Avantages gRPC:**
- Performance HTTP/2
- Sérialisation Protobuf compacte
- Typage fort
- Requêtes asynchrones optimisées

---

## 📨 Kafka - Événements asynchrones

Utilisé pour découpler les microservices et notifier les changements.

| Topic | Producteur | Consommateur | Événement |
|-------|-----------|--------------|-----------|
| `appointment-created` | Appointment Service | Notification Service | Rendez-vous créé |
| `appointment-updated` | Appointment Service | Notification Service | Rendez-vous modifié |

**Scénario métier:**
```
1. Client crée RDV via API
   ↓
2. Appointment Service reçoit (gRPC)
   ↓
3. RDV créé en BD
   ↓
4. Événement "appointment-created" publié sur Kafka
   ↓
5. Notification Service consomme l'événement
   ↓
6. Notification stockée et envoyée
```

---

## 🚀 Installation et démarrage

### Prérequis
- Node.js >= 14.x
- npm/yarn
- Docker (pour Kafka)

### Installation

```bash
# Cloner le projet
git clone <repository-url>
cd SmartHospital

# Installer dépendances pour tous les services
npm install

cd apiGateway && npm install && cd ..
cd patient-Service && npm install && cd ..
cd doctor-service && npm install && cd ..
cd appointment-service && npm install && cd ..
cd notification-service && npm install && cd ..
```

### Démarrer Kafka (optionnel pour gRPC seul)

```bash
docker-compose up -d
```

### Démarrer les services

**Terminal 1 - API Gateway:**
```bash
cd apiGateway
npm start
```

**Terminal 2 - Patient Service:**
```bash
cd patient-Service
npm start
```

**Terminal 3 - Doctor Service:**
```bash
cd doctor-service
npm start
```

**Terminal 4 - Appointment Service:**
```bash
cd appointment-service
npm start
```

**Terminal 5 - Notification Service:**
```bash
cd notification-service
npm start
```

---

## 🧪 Tester l'application

### Option 1 : GraphQL Studio (recommandé)
Ouvrir: `http://localhost:3000/graphql`

Interface visuelle avec autocomplétion.

### Option 2 : Postman

1. Télécharger Postman
2. Créer requête POST sur `http://localhost:3000/graphql`
3. Body JSON:
```json
{
  "query": "{ allDoctors { id name specialty } }"
}
```

### Option 3 : cURL
```bash
curl -X POST http://localhost:3000/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "{ allDoctors { id name } }"}'
```

---

## 📁 Structure du projet

```
SmartHospital/
├── apiGateway/
│   ├── server.js
│   ├── hospitalSchema.gql       (Schéma GraphQL)
│   ├── hospitalResolver.js      (Resolvers)
│   ├── proto/                   (Fichiers .proto)
│   └── package.json
│
├── patient-Service/
│   ├── server.js               (Serveur gRPC)
│   ├── db.js                   (SQLite3)
│   ├── proto/patient.proto
│   └── patients.db
│
├── doctor-service/
│   ├── server.js               (Serveur gRPC)
│   ├── db.js                   (SQLite3)
│   ├── proto/doctor.proto
│   └── doctors.db
│
├── appointment-service/
│   ├── server.js               (Serveur gRPC + Kafka)
│   ├── kafkaProducer.js
│   ├── proto/appointment.proto
│   └── appointments.db
│
├── notification-service/
│   ├── server.js               (Serveur gRPC + Kafka)
│   ├── kafkaConsumer.js
│   ├── proto/notification.proto
│   └── notifications.db
│
├── docker-compose.yml
└── package.json
```

---

## 🎯 Cas d'usage complet

**Créer un rendez-vous avec notification**

```graphql
mutation {
  createAppointment(
    patientId: "1"
    doctorId: "1"
    date: "2026-06-01T10:00:00"
  ) {
    id
    date
    patient { name }
    doctor { name specialty }
  }
}
```

**Flux interne:**
1. API Gateway reçoit la mutation GraphQL
2. Appel gRPC à Appointment Service
3. Rendez-vous créé en BD
4. Événement "appointment-created" publié sur Kafka
5. Notification Service consomme l'événement
6. Notification stockée
7. Réponse retournée au client

---

## ✨ Points clés de l'implémentation

✅ **gRPC** : Communication inter-services via Protobuf  
✅ **REST** : Endpoints standards CRUD  
✅ **GraphQL** : Requêtes flexibles avec schéma Apollo  
✅ **Kafka** : Événements asynchrones pour découplage  
✅ **Bases séparées** : Chaque service a sa BD SQLite3  
✅ **Microservices** : Services autonomes et indépendants  

---

## 🔄 Workflow général

```
Client (REST/GraphQL)
    ↓
API Gateway (Port 3000)
    ↓
gRPC Calls (HTTP/2)
    ↓
Microservices (50051-50054)
    ↓
SQLite3 Databases
    ↓
Kafka Events (Asynchronous)
    ↓
Notification Service
```

---

## 🆘 Troubleshooting

| Problème | Solution |
|----------|----------|
| Port 3000 occupé | `lsof -i :3000 \| kill -9 <PID>` |
| Connexion gRPC échouée | Vérifier que le service est démarré |
| "Cannot find module" | Relancer `npm install` |
| Kafka non connecté | `docker-compose up -d` |

---

## 📚 Documentation supplémentaire

- `apiGateway/GRAPHQL_GUIDE_COMPLET.md` : Exemples GraphQL
- `apiGateway/POSTMAN_QUICK_START.md` : Tests Postman
- `hospitalSchema.gql` : Schéma GraphQL complet
- `*.proto` : Contrats gRPC des services

---

**Fait avec ❤️ pour maîtriser les microservices**

Pour démarrer : Ouvrir 5 terminaux et lancer `npm start` dans chaque service.