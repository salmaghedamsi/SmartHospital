const { Kafka } = require("kafkajs");

const kafka = new Kafka({
  clientId: "appointment-service",
  brokers: ["localhost:9092"],
});

const producer = kafka.producer();

const connectProducer = async () => {
  await producer.connect();
  console.log("Kafka Producer Connected");
};

const sendAppointmentCreated = async (data) => {
  await producer.send({
    topic: "appointment.created",
    messages: [
      {
        value: JSON.stringify(data),
      },
    ],
  });
};

module.exports = {
  connectProducer,
  sendAppointmentCreated,
};