const express = require('express');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const app = express();
app.use(express.json());
const packageDefinition = protoLoader.loadSync(
  path.join(__dirname, 'proto/patient.proto')
);

const patientProto =
  grpc.loadPackageDefinition(packageDefinition).patient;
  const client = new patientProto.PatientService(
  'localhost:50051',
  grpc.credentials.createInsecure()
);

app.post('/patients', (req, res) => {
  client.CreatePatient(req.body, (err, response) => {
    if (err) {
      return res.status(500).send(err.message);
    }
    res.json(response);
  });
});
app.get('/patients/:id', (req, res) => {
  client.GetPatient(
    { id: Number(req.params.id) },
    (err, response) => {
      if (err) {
        return res.status(500).send(err.message);
      }
      res.json(response);
    }
  );
});

const doctorProto = grpc.loadPackageDefinition(
  protoLoader.loadSync("../doctor-service/proto/doctor.proto")
);

const doctorClient = new doctorProto.doctor.DoctorService(
  "localhost:50052",
  grpc.credentials.createInsecure()
);
app.post("/doctors", (req, res) => {
  doctorClient.CreateDoctor(req.body, (err, response) => {
    if (err) return res.status(500).send(err);
    res.send(response);
  });
});

app.get("/doctors", (req, res) => {
  doctorClient.GetAllDoctors({}, (err, response) => {
    if (err) return res.status(500).send(err);
    res.send(response);
  });
});

// ============ APPOINTMENT SERVICE ============
const appointmentProto = grpc.loadPackageDefinition(
  protoLoader.loadSync("../appointment-service/proto/appointment.proto")
);

const appointmentClient = new appointmentProto.appointment.AppointmentService(
  "localhost:50053",
  grpc.credentials.createInsecure()
);

app.post("/appointments", (req, res) => {
  appointmentClient.CreateAppointment(req.body, (err, response) => {
    if (err) return res.status(500).send(err);
    res.send(response);
  });
});

app.get("/appointments", (req, res) => {
  appointmentClient.GetAllAppointments({}, (err, response) => {
    if (err) return res.status(500).send(err);
    res.send(response);
  });
});

app.get("/appointments/:id", (req, res) => {
  appointmentClient.GetAppointment(
    { id: Number(req.params.id) },
    (err, response) => {
      if (err) return res.status(500).send(err);
      res.send(response);
    }
  );
});

// ============ NOTIFICATION SERVICE ============
const notificationProto = grpc.loadPackageDefinition(
  protoLoader.loadSync("../notification-service/proto/notification.proto")
);

const notificationClient = new notificationProto.notification.NotificationService(
  "localhost:50054",
  grpc.credentials.createInsecure()
);

app.post("/notifications", (req, res) => {
  notificationClient.SendNotification(req.body, (err, response) => {
    if (err) return res.status(500).send(err);
    res.send(response);
  });
});

app.get("/notifications", (req, res) => {
  notificationClient.GetAllNotifications({}, (err, response) => {
    if (err) return res.status(500).send(err);
    res.send(response);
  });
});

app.get("/notifications/:id", (req, res) => {
  notificationClient.GetNotification(
    { id: Number(req.params.id) },
    (err, response) => {
      if (err) return res.status(500).send(err);
      res.send(response);
    }
  );
});

app.listen(3000, () => {
  console.log('API Gateway running on port 3000');
});