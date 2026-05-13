import React, { useState } from "react";
import "../componentStyles/Rating.css";

function Rating({ value, onRatingChange, disable }) {
  const [hoveredRating, setHoveredRating] = useState(0);
  const [selectedRating, setSelectedRating] = useState(value || 0);

  // Handle start hover
  const handleMouseEnter = (rating) => {
    if (!disable) {
      setHoveredRating(rating);
    }
  };

  // Mouse Leave
  const handleMouseLeave = () => {
    if (!disable) {
      setHoveredRating(0);
    }
  };

  // Rating Click
  const handleRatingClick = (rating) => {
    if (!disable) {
      setSelectedRating(rating);
      if (onRatingChange) {
        onRatingChange(rating);
      }
    }
  };

  // Function to generate the stars based on the selected rating
  const generateStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      const isFilled = i <= (selectedRating || hoveredRating);

      stars.push(
        <span
          key={i}
          className={`star ${i <= selectedRating ? "filled" : "empty"} ${
            i <= hoveredRating ? "hovered" : ""
          }`}
          onMouseEnter={() => handleMouseEnter(i)}
          onMouseLeave={handleMouseLeave}
          onClick={() => handleRatingClick(i)}
          style={{ pointerEvents: disable ? "none" : "auto" }}
        >
          ★
        </span>,
      );
    }
    return stars;
  };

  return (
    <div>
      <div className="rating">{generateStars()}</div>
    </div>
  );
}

export default Rating;
