const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const db = require("./db");

const packageDef = protoLoader.loadSync("./proto/appointment.proto");
const grpcObject = grpc.loadPackageDefinition(packageDef);

const appointmentPackage = grpcObject.appointment;

const server = new grpc.Server();

// ➕ CREATE APPOINTMENT
server.addService(appointmentPackage.AppointmentService.service, {
  CreateAppointment: (call, callback) => {
    const { patientId, doctorId, date } = call.request;

    db.run(
      "INSERT INTO appointments (patientId, doctorId, date, status) VALUES (?, ?, ?, ?)",
      [patientId, doctorId, date, "Confirmed"],
      function (err) {
        if (err) {
          return callback(err);
        }

        callback(null, {
          id: this.lastID,
          patientId,
          doctorId,
          date,
          status: "Confirmed",
          message: "Appointment created successfully",
        });
      }
    );
  },

  // 🔍 GET ONE APPOINTMENT
  GetAppointment: (call, callback) => {
    db.get(
      "SELECT * FROM appointments WHERE id = ?",
      [call.request.id],
      (err, row) => {
        if (err) return callback(err);
        callback(null, row || {});
      }
    );
  },

  // 📋 GET ALL APPOINTMENTS
  GetAllAppointments: (_, callback) => {
    db.all("SELECT * FROM appointments", [], (err, rows) => {
      if (err) return callback(err);
      callback(null, { appointments: rows });
    });
  },
});

server.bindAsync(
  "0.0.0.0:50053",
  grpc.ServerCredentials.createInsecure(),
  () => {
    console.log("Appointment Service running on port 50053");
    server.start();
  }
);
