const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const db = require("./db");

const packageDef = protoLoader.loadSync("./proto/doctor.proto");
const grpcObject = grpc.loadPackageDefinition(packageDef);

const doctorPackage = grpcObject.doctor;

const server = new grpc.Server();

// ➕ CREATE DOCTOR
server.addService(doctorPackage.DoctorService.service, {
  CreateDoctor: (call, callback) => {
    const { name, specialty, email } = call.request;

    db.run(
      "INSERT INTO doctors (name, specialty, email) VALUES (?, ?, ?)",
      [name, specialty, email],
      function (err) {
        if (err) {
          return callback(err);
        }

        callback(null, {
          message: "Doctor created successfully",
          doctor: {
            id: this.lastID,
            name,
            specialty,
            email,
          },
        });
      }
    );
  },

  // 🔍 GET ONE
  GetDoctor: (call, callback) => {
    db.get(
      "SELECT * FROM doctors WHERE id = ?",
      [call.request.id],
      (err, row) => {
        if (err) return callback(err);
        callback(null, row || {});
      }
    );
  },

  // 📋 GET ALL
  GetAllDoctors: (_, callback) => {
    db.all("SELECT * FROM doctors", [], (err, rows) => {
      if (err) return callback(err);
      callback(null, { doctors: rows });
    });
  },
});

server.bindAsync(
  "0.0.0.0:50052",
  grpc.ServerCredentials.createInsecure(),
  () => {
    console.log("Doctor Service running on port 50052");
    server.start();
  }
);