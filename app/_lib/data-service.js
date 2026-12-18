import { notFound } from "next/navigation";
import { eachDayOfInterval } from "date-fns";
import { supabase } from "./supabase";

const CABIN_IMAGE_PATH = "/storage/v1/object/public/cabin-images/";
const supabaseOrigin = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin;

export function normalizeImageUrl(url) {
  if (!url) return url;

  try {
    const imageUrl = new URL(url);
    if (!imageUrl.pathname.startsWith(CABIN_IMAGE_PATH)) return url;

    imageUrl.hostname = new URL(supabaseOrigin).hostname;
    imageUrl.pathname = imageUrl.pathname.replace(
      /\/(cabin-\d{3})\.(?:avif|webp)$/i,
      "/$1.jpg"
    );

    return imageUrl.toString();
  } catch {
    return url;
  }
}

function normalizeCabinImage(cabin) {
  if (!cabin?.image) return cabin;

  return {
    ...cabin,
    image: normalizeImageUrl(cabin.image),
  };
}

function sortCabinImages(images = []) {
  const unique = [];
  const seen = new Set();

  [...images]
    .sort((a, b) => {
      if (a.is_primary && !b.is_primary) return -1;
      if (!a.is_primary && b.is_primary) return 1;
      return (a.display_order ?? 0) - (b.display_order ?? 0);
    })
    .forEach((image) => {
      const url = normalizeImageUrl(image.image_url);
      if (!url || seen.has(url)) return;
      seen.add(url);
      unique.push({ ...image, image_url: url });
    });

  return unique;
}

/////////////
// GET

export async function getCabin(id) {
  // On tente de récupérer la galerie (table cabin_images). Si la migration
  // n'a pas encore été appliquée, on retombe proprement sur cabins.image.
  let data = null;
  let error = null;

  const withImages = await supabase
    .from("cabins")
    .select("*, cabin_images(id, image_url, display_order, is_primary)")
    .eq("id", id)
    .single();

  data = withImages.data;
  error = withImages.error;

  if (error) {
    const fallback = await supabase
      .from("cabins")
      .select("*")
      .eq("id", id)
      .single();

    data = fallback.data;
    error = fallback.error;
  }

  // For testing
  // await new Promise((res) => setTimeout(res, 2000));

  if (error) {
    console.error(error);
    notFound();
  }

  const images = sortCabinImages(data.cabin_images);
  const primaryImage = normalizeImageUrl(data.image);

  if (images.length === 0 && primaryImage) {
    images.push({
      id: `fallback-${id}`,
      image_url: primaryImage,
      display_order: 0,
      is_primary: true,
    });
  }

  return {
    ...normalizeCabinImage(data),
    image: images[0]?.image_url ?? primaryImage,
    images,
  };
}

export async function getCabinPrice(id) {
  const { data, error } = await supabase
    .from("cabins")
    .select("regularPrice, discount")
    .eq("id", id)
    .single();

  if (error) {
    console.error(error);
  }

  return data;
}

export const getCabins = async function () {
  const { data, error } = await supabase
    .from("cabins")
    .select("id, name, maxCapacity, regularPrice, discount, image, description")
    .order("id");

  // For testing
  // await new Promise((res) => setTimeout(res, 2000));

  if (error) {
    console.error(error);
    throw new Error("Cabins could not be loaded");
  }

  return data.map(normalizeCabinImage);
};

// Guests are uniquely identified by their email address
export async function getGuest(email) {
  const { data, error } = await supabase
    .from("guests")
    .select("*")
    .eq("email", email)
    .single();

  // No error here! We handle the possibility of no guest in the sign in callback
  return data;
}

export async function getBookingForGuest(id, guestId) {
  const bookingId = Number(id);
  if (!Number.isInteger(bookingId) || bookingId <= 0) return null;

  const { data, error } = await supabase
    .from("bookings")
    .select(
      "id, guestId, numGuests, observations, cabinId, startDate, endDate, numNights, isPaid, hasBreakfast, babysittingNights, transfer"
    )
    .eq("id", bookingId)
    .eq("guestId", guestId)
    .maybeSingle();

  if (error) {
    console.error(error);
    throw new Error("Booking could not get loaded");
  }

  return data;
}

export async function getBooking(id) {
  const { data, error, count } = await supabase
    .from("bookings")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error(error);
    throw new Error("Booking could not get loaded");
  }

  return data;
}

export async function getBookings(guestId) {
  const { data, error, count } = await supabase
    .from("bookings")
    // We actually also need data on the cabins as well. But let's ONLY take the data that we actually need, in order to reduce downloaded data.
    .select(
      "id, created_at, startDate, endDate, numNights, numGuests, totalPrice, extrasPrice, isPaid, hasBreakfast, guestId, cabinId, cabins(name, image)"
    )
    .eq("guestId", guestId)
    .order("startDate");

  if (error) {
    console.error(error);
    throw new Error("Bookings could not get loaded");
  }

  return data.map((booking) => ({
    ...booking,
    cabins: normalizeCabinImage(booking.cabins),
  }));
}

export async function getBookedDatesByCabinId(cabinId) {
  let today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  today = today.toISOString();

  // Getting all bookings
  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .eq("cabinId", cabinId)
    .or(`startDate.gte.${today},status.eq.checked-in`);

  if (error) {
    console.error(error);
    throw new Error("Bookings could not get loaded");
  }

  // Converting to actual dates to be displayed in the date picker
  const bookedDates = data
    .map((booking) => {
      return eachDayOfInterval({
        start: new Date(booking.startDate),
        end: new Date(booking.endDate),
      });
    })
    .flat();

  return bookedDates;
}

export async function getSettings() {
  const { data, error } = await supabase.from("settings").select("*").single();

  // await new Promise((res) => setTimeout(res, 5000));

  if (error || !data) {
    console.warn("Settings table empty or error:", error?.message || "no data");
    return {
      minBookingLength: 2,
      maxBookingLength: 30,
      breakfastPrice: 15,
      babySitterPrice: 25,
      transportVip: 80,
    };
  }

  return data;
}

export async function getCountries() {
  const res = await fetch(
    "https://countriesnow.space/api/v0.1/countries/flag/images"
  );

  if (!res.ok) {
    throw new Error(`Could not fetch countries (${res.status})`);
  }

  const { data } = await res.json();
  if (!Array.isArray(data)) {
    throw new Error("Countries response has an invalid format");
  }

  return data.map(({ name, flag }) => ({ name, flag }));
}

/////////////
// CREATE

export async function createGuest(newGuest) {
  const { data, error } = await supabase
    .from("guests")
    .insert([newGuest])
    .select("id")
    .single();

  if (error) {
    console.error(error);
    throw new Error("Guest could not be created");
  }

  return data;
}
/*
export async function createBooking(newBooking) {
  const { data, error } = await supabase
    .from("bookings")
    .insert([newBooking])
    // So that the newly created object gets returned!
    .select()
    .single();

  if (error) {
    console.error(error);
    throw new Error("Booking could not be created");
  }

  return data;
}
*/
/////////////
// UPDATE

/*
// The updatedFields is an object which should ONLY contain the updated data
export async function updateGuest(id, updatedFields) {
  const { data, error } = await supabase
    .from("guests")
    .update(updatedFields)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error(error);
    throw new Error("Guest could not be updated");
  }
  return data;
}

export async function updateBooking(id, updatedFields) {
  const { data, error } = await supabase
    .from("bookings")
    .update(updatedFields)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error(error);
    throw new Error("Booking could not be updated");
  }
  return data;
}

/////////////
// DELETE

export async function deleteBooking(id) {
  const { data, error } = await supabase.from("bookings").delete().eq("id", id);

  if (error) {
    console.error(error);
    throw new Error("Booking could not be deleted");
  }
  return data;
}
*/
