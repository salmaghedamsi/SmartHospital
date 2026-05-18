const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const { Kafka } = require('kafkajs');

/* ================= DATABASE ================= */

const db = new sqlite3.Database('./appointments.db');

db.run(`
CREATE TABLE IF NOT EXISTS appointments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patientId INTEGER,
  doctorId INTEGER,
  date TEXT,
  status TEXT
)
`);

/* ================= PROTO ================= */

const packageDef = protoLoader.loadSync(
  path.join(__dirname, 'proto/appointment.proto'),
  {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
  }
);

const appointmentProto =
  grpc.loadPackageDefinition(packageDef).appointment;

/* ================= KAFKA ================= */

const kafka = new Kafka({
  clientId: 'appointment-service',
  brokers: ['localhost:9092'],
});

const producer = kafka.producer();

async function connectKafka() {
  await producer.connect();
  console.log("Kafka Producer connected");
}

connectKafka();

async function sendAppointmentCreated(data) {
  await producer.send({
    topic: 'appointment-created',
    messages: [
      { value: JSON.stringify(data) }
    ],
  });
}

/* ================= gRPC METHODS ================= */

const createAppointment = (call, callback) => {
  const { patientId, doctorId, date } = call.request;

  db.run(
    `INSERT INTO appointments (patientId, doctorId, date, status)
     VALUES (?, ?, ?, ?)`,
    [patientId, doctorId, date, 'CONFIRMED'],
    async function (err) {
      if (err) return callback(err);

      const response = {
        id: this.lastID,
        patientId,
        doctorId,
        date,
        status: 'CONFIRMED',
        message: 'Appointment created'
      };

      await sendAppointmentCreated({
        appointmentId: this.lastID,
        patientId,
        doctorId,
        date,
      });

      callback(null, response);
    }
  );
};

const getAppointment = (call, callback) => {
  db.get(
    `SELECT * FROM appointments WHERE id = ?`,
    [call.request.id],
    (err, row) => {
      if (err) return callback(err);
      callback(null, row || {});
    }
  );
};

const getAppointments = (call, callback) => {
  db.all(
    `SELECT * FROM appointments ORDER BY id DESC`,
    [],
    (err, rows) => {
      if (err) return callback(err);
      callback(null, { appointments: rows });
    }
  );
};

/* ================= SERVER ================= */

const server = new grpc.Server();

server.addService(
  appointmentProto.AppointmentService.service,
  {
    CreateAppointment: createAppointment,
    GetAppointment: getAppointment,
    GetAllAppointments: getAppointments
  }
);

server.bindAsync(
  '0.0.0.0:50053',
  grpc.ServerCredentials.createInsecure(),
  () => {
    console.log('Appointment Service running on port 50053');
    server.start();
  }
);