/** ecommerce_gpt_review_db: reviews, ratings (aggregate), review_images, review_votes */
import {
  T,
  S,
  req,
  opt,
  bool,
  json,
  define,
} from "../../config/modelHelpers.js";
export function initReviewModels(sq) {
  const Review = define(
    sq,
    "Review",
    "reviews",
    {
      productId: req(T.INTEGER),
      userId: req(T.INTEGER),
      userName: opt(S(120)),
      orderId: opt(T.INTEGER),
      rating: req(T.TINYINT),
      title: opt(S(160)),
      body: opt(T.TEXT),
      isVerifiedPurchase: bool(false),
      status: req(T.ENUM("pending", "approved", "rejected"), {
        defaultValue: "pending",
      }),
      helpfulCount: req(T.INTEGER, { defaultValue: 0 }),
      moderatedBy: opt(T.INTEGER),
      moderationNote: opt(S(300)),
    },
    {
      paranoid: true,
      indexes: [
        { unique: true, fields: ["product_id", "user_id"] },
        { fields: ["product_id", "status"] },
      ],
    },
  );
  const Rating = define(sq, "Rating", "ratings", {
    productId: req(T.INTEGER, { unique: true }),
    count: req(T.INTEGER, { defaultValue: 0 }),
    average: req(T.DECIMAL(3, 2), { defaultValue: 0 }),
    distribution: json({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }),
  });
  const ReviewImage = define(
    sq,
    "ReviewImage",
    "review_images",
    { reviewId: req(T.INTEGER), url: req(S(600)), storageKey: opt(S(300)) },
    { updatedAt: false },
  );
  const ReviewVote = define(
    sq,
    "ReviewVote",
    "review_votes",
    { reviewId: req(T.INTEGER), userId: req(T.INTEGER), isHelpful: bool(true) },
    { indexes: [{ unique: true, fields: ["review_id", "user_id"] }] },
  );
  Review.hasMany(ReviewImage, {
    foreignKey: "reviewId",
    as: "images",
    onDelete: "CASCADE",
  });
  ReviewImage.belongsTo(Review, { foreignKey: "reviewId" });
  Review.hasMany(ReviewVote, {
    foreignKey: "reviewId",
    as: "votes",
    onDelete: "CASCADE",
  });
  ReviewVote.belongsTo(Review, { foreignKey: "reviewId" });
  return { Review, Rating, ReviewImage, ReviewVote };
}
