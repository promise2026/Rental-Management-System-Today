import exterior from "../assets/images (1).jpeg";
import hostelExterior from "../assets/images (2).jpeg";
import singleExterior from "../assets/images (3).jpeg";
import singleRow from "../assets/images (4).jpeg";
import livingRoom from "../assets/images (5).jpeg";
import hostelPreview from "../assets/images (6).jpeg";
import doubleExterior from "../assets/images (7).jpeg";
import rentalWalkway from "../assets/images (8).jpeg";
import guestExterior from "../assets/images (9).jpeg";
import hostelBunks from "../assets/images (10).jpeg";
import singleBedroom from "../assets/images (11).jpeg";
import doubleBedroom from "../assets/images (12).jpeg";
import guestHall from "../assets/images (13).jpeg";
import guestHouse from "../assets/images (14).jpeg";
import kitchen from "../assets/images.jpeg";

export { exterior as listingFallback };

const photos = {
  1: [[hostelExterior, "Hostel exterior"], [hostelBunks, "Shared room with bunk beds"], [hostelPreview, "Hostel room preview"]],
  2: [[livingRoom, "Living area"], [kitchen, "Kitchen"]],
  3: [[guestHouse, "Guest house exterior"], [guestHall, "Guest house hallway"]],
  4: [[doubleExterior, "Building exterior"], [doubleBedroom, "Bedroom"]],
  5: [[singleExterior, "Single-room rentals"], [singleBedroom, "Single bedroom"]],
  6: [[kitchen, "Private kitchen"], [livingRoom, "Living area"]],
  7: [[doubleBedroom, "Double bedroom"], [doubleExterior, "Building exterior"]],
  8: [[singleRow, "Rental entrance"], [rentalWalkway, "Shared walkway"], [singleBedroom, "Bedroom"]],
  9: [[guestExterior, "Guest house exterior"], [exterior, "Illustrative garden view"], [guestHall, "Hallway"]],
};

export function listingPhotos(id) {
  return (photos[id] || []).map(([image_url, caption], index) => ({ id: `sample-${id}-${index}`, image_url, caption }));
}
