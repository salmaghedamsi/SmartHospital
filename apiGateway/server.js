const express = require('express');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@apollo/server/express4');
const { addResolversToSchema } = require('@graphql-tools/schema');
const hospitalSchemaPromise = require('./hospitalSchema');
const hospitalResolver = require('./hospitalResolver');

const app = express();
app.use(express.json());

/* =========================================================
   🟢 PATIENT SERVICE
========================================================= */

const patientDef = protoLoader.loadSync(
  path.join(__dirname, '../patient-service/proto/patient.proto'),
  { keepCase: true }
);

const patientProto = grpc.loadPackageDefinition(patientDef).patient;

const patientClient = new patientProto.PatientService(
  'localhost:50051',
  grpc.credentials.createInsecure()
);

app.post('/patients', (req, res) => {
  patientClient.CreatePatient(req.body, (err, response) => {
    if (err) return res.status(500).send(err.message);
    res.json(response);
  });
});

app.get('/patients/:id', (req, res) => {
  patientClient.GetPatient(
    { id: Number(req.params.id) },
    (err, response) => {
      if (err) return res.status(500).send(err.message);
      res.json(response);
    }
  );
});

/* =========================================================
   🟣 DOCTOR SERVICE
========================================================= */

const doctorPackageDef = protoLoader.loadSync(
  path.join(__dirname, '../doctor-service/proto/doctor.proto'),
  {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
  }
);

const doctorProto = grpc.loadPackageDefinition(doctorPackageDef).doctor;

const doctorClient = new doctorProto.DoctorService(
  'localhost:50052',
  grpc.credentials.createInsecure()
);

app.post('/doctors', (req, res) => {
  doctorClient.CreateDoctor(req.body, (err, response) => {
    if (err) return res.status(500).send(err.message);
    res.json(response);
  });
});

app.get('/doctors', (req, res) => {
  doctorClient.GetAllDoctors({}, (err, response) => {
    if (err) return res.status(500).send(err.message);
    res.json(response);
  });
});

/* =========================================================
   🔵 APPOINTMENT SERVICE
========================================================= */
const appointmentDef = protoLoader.loadSync(
  path.join(__dirname, '../appointment-service/proto/appointment.proto'),
  {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
  }
);

const appointmentProto =
  grpc.loadPackageDefinition(appointmentDef).appointment;

const appointmentClient = new appointmentProto.AppointmentService(
  'localhost:50053',
  grpc.credentials.createInsecure()
);

/* CREATE */
app.post('/appointments', (req, res) => {
  appointmentClient.CreateAppointment(req.body, (err, response) => {
    if (err) return res.status(500).send(err.message);
    res.json(response);
  });
});

/* GET ALL */
app.get('/appointments', (req, res) => {
  appointmentClient.GetAllAppointments({}, (err, response) => {
    if (err) return res.status(500).send(err.message);
    res.json(response);
  });
});

/* GET ONE */
app.get('/appointments/:id', (req, res) => {
  appointmentClient.GetAppointment(
    { id: Number(req.params.id) },
    (err, response) => {
      if (err) return res.status(500).send(err.message);
      res.json(response);
    }
  );
});
/* =========================================================
   🔔 NOTIFICATION SERVICE
========================================================= */

const notificationPackageDef = protoLoader.loadSync(
  path.join(__dirname, '../notification-service/proto/notification.proto'),
  {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
  }
);

const notificationProto =
  grpc.loadPackageDefinition(notificationPackageDef).notification;

const notificationClient =
  new notificationProto.NotificationService(
    'localhost:50054',
    grpc.credentials.createInsecure()
  );

// ➕ Send Notification
app.post('/notifications', (req, res) => {
  notificationClient.SendNotification(req.body, (err, response) => {
    if (err) return res.status(500).send(err.message);
    res.json(response);
  });
});

// 📋 Get All Notifications
app.get('/notifications', (req, res) => {
  notificationClient.GetAllNotifications({}, (err, response) => {
    if (err) return res.status(500).send(err.message);
    res.json(response);
  });
});

// 🔍 Get Notification by ID
app.get('/notifications/:id', (req, res) => {
  notificationClient.GetNotification(
    { id: Number(req.params.id) },
    (err, response) => {
      if (err) return res.status(500).send(err.message);
      res.json(response);
    }
  );
});

/* =========================================================
   🚀 START SERVER - GRAPHQL + REST
========================================================= */

async function startServer() {
  try {
    // Charger le schéma GraphQL
    const hospitalSchema = await hospitalSchemaPromise;
    
    // Ajouter les resolvers au schéma
    const schemaWithResolvers = addResolversToSchema({
      schema: hospitalSchema,
      resolvers: hospitalResolver,
    });

    // Créer le serveur Apollo
    const server = new ApolloServer({
      schema: schemaWithResolvers,
      introspection: true,
    });

    await server.start();
    
    // Middleware Apollo pour les requêtes GraphQL
    app.use('/graphql', expressMiddleware(server));

    // Démarrer le serveur Express
    app.listen(3000, () => {
      console.log('✅ API Gateway running on port 3000');
      console.log('📊 REST API: /patients, /doctors, /appointments, /notifications');
      console.log('📈 GraphQL Studio: http://localhost:3000/graphql');
    });

  } catch (error) {
    console.error('❌ Erreur au démarrage du serveur:', error);
    process.exit(1);
  }
}

startServer();