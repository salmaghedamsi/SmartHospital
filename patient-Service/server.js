const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const db = require('./db');

const packageDefinition = protoLoader.loadSync(
  './proto/patient.proto'
);

const patientProto =
  grpc.loadPackageDefinition(packageDefinition).patient;


const server = new grpc.Server();


server.addService(patientProto.PatientService.service, {

  CreatePatient: (call, callback) => {
    const { name, age, gender } = call.request;

    db.run(
      `INSERT INTO patients (name, age, gender) VALUES (?, ?, ?)`,
      [name, age, gender],
      function (err) {
        if (err) return callback(err);

        callback(null, {
          id: this.lastID,
          name,
          age,
          gender
        });
      }
    );
  },


  GetPatient: (call, callback) => {
    db.get(
      `SELECT * FROM patients WHERE id = ?`,
      [call.request.id],
      (err, row) => {
        if (err) return callback(err);

        callback(null, row);
      }
    );
  }
});

/*

*/
server.bindAsync(
  '0.0.0.0:50051',
  grpc.ServerCredentials.createInsecure(),
  () => {
    console.log('Patient Service running on port 50051');
  }
);