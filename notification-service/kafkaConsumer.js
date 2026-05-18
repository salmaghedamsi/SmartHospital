const { Kafka } = require("kafkajs");
const db = require("./db");

const kafka = new Kafka({
  clientId: "notification-service",
  brokers: ["localhost:9092"],
});

const consumer = kafka.consumer({
  groupId: "notification-group",
});

const runConsumer = async () => {

  await consumer.connect();

  await consumer.subscribe({
    topic: "appointment.created",
    fromBeginning: true,
  });

  console.log("Kafka Consumer Connected");

  await consumer.run({

    eachMessage: async ({ message }) => {

      const data = JSON.parse(
        message.value.toString()
      );

      console.log(
        "Received Kafka Event:",
        data
      );

      db.run(
        `
        INSERT INTO notifications
        (userId, message, type, status)
        VALUES (?, ?, ?, ?)
        `,
        [
          data.patientId,
          `Appointment confirmed for ${data.date}`,
          "appointment",
          "sent",
        ]
      );
    },
  });
};

module.exports = runConsumer;