import Review from "../models/Review.js";
import Event from "../models/Event.js";

// Average dobara nikal kar event par save
export const recalcEventRating = async (eventId) => {
  const [agg] = await Review.aggregate([
    { $match: { event: eventId } },
    { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  if (!agg) {
    await Event.updateOne({ _id: eventId }, { $set: { reviewsCount: 0 } }); // rating seed wali rahe
    return;
  }
  await Event.updateOne(
    { _id: eventId },
    { $set: { rating: Math.round(agg.avg * 10) / 10, reviewsCount: agg.count } }
  );
};