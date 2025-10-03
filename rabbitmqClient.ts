import amqp from "amqplib";

let channel: amqp.Channel;

export const connectRabbitMQ = async () => {
  try {
    const connection = await amqp.connect("amqp://localhost");
    channel = await connection.createChannel();
    console.log("Rabbit MQ connected.");
    return channel;
  } catch (error) {
    console.log("Error not connect with rabbit mq ", error);
    process.exit(1);
  }
};

export const getChannel = () => channel;
