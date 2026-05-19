# SmartHospital - Microservices

Application de gestion hospitalière avec 4 microservices Node.js, gRPC, GraphQL, REST et Kafka.

## Architecture

```
Client (REST/GraphQL)
    ↓
API Gateway (3000)
    ↓
gRPC (50051-50054)
    ↓
4 Microservices + Bases SQLite3 + Kafka
```

## Microservices

| Service | Port | Rôle | BD |
|---------|------|------|-----|
| Patient | 50051 | Patients | patients.db |
| Doctor | 50052 | Médecins | doctors.db |
| Appointment | 50053 | Rendez-vous | appointments.db |
| Notification | 50054 | Notifications | notifications.db |

## API Gateway

**REST Endpoints:**
```
POST /patients              GET /patients/:id
POST /doctors               GET /doctors
POST /appointments          GET /appointments/:id
POST /notifications         GET /notifications
```

**GraphQL:** `http://localhost:3000/graphql`

```graphql
query { allPatients { id name } allDoctors { id name } }
mutation { createAppointment(patientId: "1" doctorId: "1" date: "2026-06-01") { id } }
```

## Kafka Topics

| Topic | Producteur | Consommateur | Événement |
|-------|-----------|--------------|-----------|
| appointment-created | Appointment | Notification | Créé |
| appointment-updated | Appointment | Notification | Modifié |

## Installation

```bash
git clone <repo>
cd SmartHospital

# Terminal 1
cd apiGateway && npm install && npm start

# Terminal 2
cd patient-Service && npm install && npm start

# Terminal 3
cd doctor-service && npm install && npm start

# Terminal 4
cd appointment-service && npm install && npm start

# Terminal 5
cd notification-service && npm install && npm start

# Optional - Kafka
docker-compose up -d
```

## Test

```bash
# GraphQL Studio
http://localhost:3000/graphql

# cURL
curl -X POST http://localhost:3000/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "{ allDoctors { id name } }"}'
```

## Structure

```
SmartHospital/
├── apiGateway/        (Express + GraphQL)
├── patient-Service/   (gRPC + SQLite)
├── doctor-service/    (gRPC + SQLite)
├── appointment-service/ (gRPC + Kafka)
├── notification-service/ (gRPC + Kafka)
└── docker-compose.yml
```

## Key Points

✅ gRPC entre API Gateway et microservices  
✅ GraphQL + REST au gateway  
✅ Kafka pour événements asynchrones  
✅ Chaque service a sa BD SQLite3  
✅ Services autonomes et indépendants