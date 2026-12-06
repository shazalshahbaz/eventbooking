import mongoose from "mongoose";
import Event from "../models/Event.js";

const toId = (id) => new mongoose.Types.ObjectId(id);

// ATOMIC: sirf tab sold barhta hai jab itni tickets baqi hon.
// Ek hi database operation, is liye do requests ek saath aayein to bhi overselling nahi.
export const holdTickets = async (eventId, ticketId, quantity) => {
  const tid = toId(ticketId);

  const result = await Event.collection.updateOne(
    { _id: toId(eventId), "tickets._id": tid },
    [
      {
        $set: {
          tickets: {
            $map: {
              input: "$tickets",
              as: "t",
              in: {
                $cond: [
                  {
                    $and: [
                      { $eq: ["$$t._id", tid] },
                      { $gte: [{ $subtract: ["$$t.capacity", "$$t.sold"] }, quantity] },
                    ],
                  },
                  { $mergeObjects: ["$$t", { sold: { $add: ["$$t.sold", quantity] } }] },
                  "$$t",
                ],
              },
            },
          },
        },
      },
    ]
  );

  // Agar tickets kam thin, $cond ne kuch nahi badla; to modifiedCount 0 hoga
  return result.modifiedCount === 1;
};

// Tickets wapas (cancel, expire, rollback)
export const releaseTickets = async (eventId, ticketId, quantity) => {
  await Event.updateOne(
    { _id: eventId, tickets: { $elemMatch: { _id: ticketId, sold: { $gte: quantity } } } },
    { $inc: { "tickets.$.sold": -quantity } }
  );
};