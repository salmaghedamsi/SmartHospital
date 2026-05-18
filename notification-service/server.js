const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const { Kafka } = require('kafkajs');

/* =========================================================
   DATABASE
========================================================= */

const db = new sqlite3.Database('./notifications.db', (err) => {
  if (err) {
    console.error('Database connection error:', err.message);
  } else {
    console.log('Connected to SQLite database (Notifications)');
  }
});

db.run(`
CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  userId INTEGER,
  message TEXT,
  type TEXT,
  status TEXT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
)
`);

/* =========================================================
   PROTO
========================================================= */

const PROTO_PATH = path.join(
  __dirname,
  'proto',
  'notification.proto'
);

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const notificationProto =
  grpc.loadPackageDefinition(packageDefinition).notification;

/* =========================================================
   KAFKA
========================================================= */

const kafka = new Kafka({
  clientId: 'notification-service',
  brokers: ['localhost:9092'],
});

const consumer = kafka.consumer({
  groupId: 'notification-group',
});

/* =========================================================
   gRPC METHODS
========================================================= */

// ➕ SEND NOTIFICATION
const sendNotification = (call, callback) => {
  const { userId, message, type } = call.request;

  const sql = `
    INSERT INTO notifications (
      userId,
      message,
      type,
      status
    )
    VALUES (?, ?, ?, ?)
  `;

  db.run(
    sql,
    [userId, message, type, 'SENT'],
    function (err) {
      if (err) {
        return callback(err);
      }

      callback(null, {
        id: this.lastID,
        userId,
        message,
        type,
        status: 'SENT',
      });
    }
  );
};

// 🔍 GET ONE NOTIFICATION
const getNotification = (call, callback) => {
  const sql = `
    SELECT * FROM notifications
    WHERE id = ?
  `;

  db.get(sql, [call.request.id], (err, row) => {
    if (err) {
      return callback(err);
    }

    callback(null, row || {});
  });
};

// 📋 GET ALL NOTIFICATIONS
const getAllNotifications = (call, callback) => {
  const sql = `
    SELECT * FROM notifications
    ORDER BY createdAt DESC
  `;

  db.all(sql, [], (err, rows) => {
    if (err) {
      return callback(err);
    }

    callback(null, {
      notifications: rows,
    });
  });
};

/* =========================================================
   gRPC SERVER
========================================================= */

const server = new grpc.Server();

server.addService(
  notificationProto.NotificationService.service,
  {
    SendNotification: sendNotification,
    GetNotification: getNotification,
    GetAllNotifications: getAllNotifications,
  }
);

server.bindAsync(
  '0.0.0.0:50054',
  grpc.ServerCredentials.createInsecure(),
  () => {
    console.log(
      'Notification Service running on port 50054'
    );

    server.start();
  }
);

/* =========================================================
   KAFKA CONSUMER
========================================================= */

async function runConsumer() {
  try {

    await consumer.connect();

    await consumer.subscribe({
      topic: 'appointment-created',
      fromBeginning: true,
    });

    console.log('Kafka Consumer connected');

    await consumer.run({

      eachMessage: async ({ message }) => {

        try {

          const data = JSON.parse(
            message.value.toString()
          );

          console.log(
            'Received Kafka Event:',
            data
          );

          const sql = `
            INSERT INTO notifications (
              userId,
              message,
              type,
              status
            )
            VALUES (?, ?, ?, ?)
          `;

          db.run(
            sql,
            [
              data.patientId,
              `Appointment confirmed for ${data.date}`,
              'APPOINTMENT',
              'SENT',
            ],
            (err) => {

              if (err) {

                console.error(
                  'Insert notification error:',
                  err.message
                );

              } else {

                console.log(
                  'Notification saved successfully'
                );
              }
            }
          );

        } catch (error) {

          console.error(
            'Kafka message error:',
            error.message
          );
        }
      },
    });

  } catch (error) {

    console.error(
      'Kafka consumer error:',
      error.message
    );
  }
}

/* =========================================================
   START KAFKA CONSUMER
========================================================= */

runConsumer();