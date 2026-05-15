const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const db = require("./db");

const packageDef = protoLoader.loadSync("./proto/notification.proto");
const grpcObject = grpc.loadPackageDefinition(packageDef);

const notificationPackage = grpcObject.notification;

const server = new grpc.Server();

// ➕ SEND NOTIFICATION
server.addService(notificationPackage.NotificationService.service, {
  SendNotification: (call, callback) => {
    const { userId, message, type } = call.request;

    db.run(
      "INSERT INTO notifications (userId, message, type, status) VALUES (?, ?, ?, ?)",
      [userId, message, type || "in-app", "sent"],
      function (err) {
        if (err) {
          return callback(err);
        }

        callback(null, {
          id: this.lastID,
          userId,
          message,
          type: type || "in-app",
          status: "sent",
          createdAt: new Date().toISOString(),
          notificationMessage: "Notification sent successfully",
        });
      }
    );
  },

  // 🔍 GET ONE NOTIFICATION
  GetNotification: (call, callback) => {
    db.get(
      "SELECT * FROM notifications WHERE id = ?",
      [call.request.id],
      (err, row) => {
        if (err) return callback(err);
        callback(null, row || {});
      }
    );
  },

  // 📋 GET ALL NOTIFICATIONS
  GetAllNotifications: (_, callback) => {
    db.all("SELECT * FROM notifications", [], (err, rows) => {
      if (err) return callback(err);
      callback(null, { notifications: rows });
    });
  },
});

server.bindAsync(
  "0.0.0.0:50054",
  grpc.ServerCredentials.createInsecure(),
  () => {
    console.log("Notification Service running on port 50054");
    server.start();
  }
);
