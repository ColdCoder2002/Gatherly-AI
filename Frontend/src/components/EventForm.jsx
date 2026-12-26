import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LocateFixed } from "lucide-react";
import AIDescriptionGenerator from "./AIDescriptionGenerator";
import ImageUpload from "./ImageUpload";
import { CATEGORIES, toInputDate } from "../utils/format";
import { getErrorMessage } from "../api/axiosInstance";

// Picking one of these fills in the map position, so most organizers never have
// to look up coordinates. Order is [longitude, latitude].
const CITIES = {
  Ahmedabad: [72.5714, 23.0225],
  Bengaluru: [77.5946, 12.9716],
  Chandigarh: [76.7794, 30.7333],
  Chennai: [80.2707, 13.0827],
  Delhi: [77.209, 28.6139],
  Goa: [73.8278, 15.4909],
  Gurugram: [77.0266, 28.4595],
  Hyderabad: [78.4867, 17.385],
  Indore: [75.8577, 22.7196],
  Jaipur: [75.7873, 26.9124],
  Kochi: [76.2673, 9.9312],
  Kolkata: [88.3639, 22.5726],
  Lucknow: [80.9462, 26.8467],
  Mumbai: [72.8777, 19.076],
  Noida: [77.391, 28.5355],
  Pune: [73.8567, 18.5204],
};

const required = (label) => z.string().trim().min(1, `${label} is required`);
const coordinate = (max) =>
  z.string().trim().refine((value) => value === "" || Math.abs(Number(value)) <= max, `Must be between -${max} and ${max}`);

const eventFormSchema = z
  .object({
    title: required("Title").max(120),
    description: required("Description").max(5000),
    date: required("Start date"),
    endDate: required("End date"),
    category: z.enum(CATEGORIES.map((item) => item.value)),
    capacity: z.coerce.number({ error: "Enter a number" }).int().positive("Capacity must be at least 1"),
    venueName: required("Venue name"),
    address: required("Address"),
    city: required("City"),
    lng: coordinate(180),
    lat: coordinate(90),
  })
  .refine((data) => new Date(data.endDate) > new Date(data.date), {
    path: ["endDate"],
    message: "End date must be after the start date",
  })
  .refine((data) => (data.lng === "") === (data.lat === ""), {
    path: ["lat"],
    message: "Enter both coordinates or leave both empty",
  });

const getDefaults = (event) => ({
  title: event?.title ?? "",
  description: event?.description ?? "",
  date: event ? toInputDate(event.date) : "",
  endDate: event ? toInputDate(event.endDate) : "",
  category: event?.category ?? "tech",
  capacity: event?.capacity ?? 100,
  venueName: event?.venue.name ?? "",
  address: event?.venue.address ?? "",
  city: event?.venue.city ?? "",
  lng: String(event?.venue.location?.coordinates[0] ?? ""),
  lat: String(event?.venue.location?.coordinates[1] ?? ""),
});

// Files cannot travel inside JSON, so the whole form is sent as multipart data.
// Multer turns the bracket names back into nested objects.
const toFormData = (values, banner) => {
  const formData = new FormData();
  formData.append("title", values.title);
  formData.append("description", values.description);
  formData.append("date", new Date(values.date).toISOString());
  formData.append("endDate", new Date(values.endDate).toISOString());
  formData.append("category", values.category);
  formData.append("capacity", values.capacity);
  formData.append("venue[name]", values.venueName);
  formData.append("venue[address]", values.address);
  formData.append("venue[city]", values.city);
  if (values.lng !== "") {
    formData.append("venue[location][coordinates][0]", values.lng);
    formData.append("venue[location][coordinates][1]", values.lat);
  }
  if (banner) formData.append("banner", banner);
  return formData;
};

function Field({ label, error, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      {children}
      {error && <span role="alert" className="field-error block">{error.message}</span>}
    </label>
  );
}

function EventForm({ event, onSubmit, submitLabel }) {
  const [banner, setBanner] = useState(null);
  const [bannerError, setBannerError] = useState("");
  const [serverError, setServerError] = useState("");

  const { register, handleSubmit, setValue, getValues, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(eventFormSchema),
    defaultValues: getDefaults(event),
  });

  const setCoordinates = ([lng, lat]) => {
    setValue("lng", String(lng), { shouldValidate: true });
    setValue("lat", String(lat), { shouldValidate: true });
  };

  const useMyLocation = () => {
    navigator.geolocation?.getCurrentPosition(
      ({ coords }) => setCoordinates([coords.longitude.toFixed(5), coords.latitude.toFixed(5)]),
      () => setServerError("Location access was blocked. You can type the coordinates instead."),
    );
  };

  const submit = async (values) => {
    if (!banner && !event) {
      setBannerError("Banner image is required");
      return;
    }
    try {
      setServerError("");
      await onSubmit(toFormData(values, banner));
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-5">
        <Field label="Event title" error={errors.title}>
          <input className="input" {...register("title")} />
        </Field>

        <Field label="Description" error={errors.description}>
          <textarea rows={7} className="input" {...register("description")} />
        </Field>
        <AIDescriptionGenerator
          getDetails={() => {
            const { title, category, venueName, city } = getValues();
            return { title, category, venue: [venueName, city].filter(Boolean).join(", ") };
          }}
          onText={(text) => setValue("description", text)}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Starts" error={errors.date}>
            <input type="datetime-local" className="input" {...register("date")} />
          </Field>
          <Field label="Ends" error={errors.endDate}>
            <input type="datetime-local" className="input" {...register("endDate")} />
          </Field>
          <Field label="Category" error={errors.category}>
            <select className="input" {...register("category")}>
              {CATEGORIES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </Field>
          <Field label="Total capacity" error={errors.capacity}>
            <input type="number" min="1" className="input" {...register("capacity")} />
          </Field>
          <Field label="Venue name" error={errors.venueName}>
            <input className="input" {...register("venueName")} />
          </Field>
          <Field label="City" error={errors.city}>
            <input
              list="cities"
              className="input"
              {...register("city", {
                onChange: (change) => CITIES[change.target.value] && setCoordinates(CITIES[change.target.value]),
              })}
            />
            <datalist id="cities">
              {Object.keys(CITIES).map((city) => <option key={city} value={city} />)}
            </datalist>
          </Field>
          <Field label="Street address" error={errors.address} className="sm:col-span-2">
            <input className="input" {...register("address")} />
          </Field>
        </div>

        <fieldset className="card p-4">
          <legend className="px-1 text-sm font-semibold">Map position (optional)</legend>
          <p className="mb-3 text-sm text-muted">Used for the "near me" search. Choosing a listed city fills this in.</p>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Longitude" error={errors.lng}>
              <input inputMode="decimal" className="input" {...register("lng")} />
            </Field>
            <Field label="Latitude" error={errors.lat}>
              <input inputMode="decimal" className="input" {...register("lat")} />
            </Field>
          </div>
          <button type="button" onClick={useMyLocation} className="btn btn-quiet mt-3">
            <LocateFixed size={18} aria-hidden="true" /> I'm at the venue now
          </button>
        </fieldset>
      </div>

      <div className="space-y-5">
        <ImageUpload
          currentImage={event?.banner}
          error={bannerError}
          onChange={(file) => { setBanner(file); setBannerError(""); }}
        />
        {serverError && <p role="alert" className="rounded-lg bg-danger-soft p-3 text-danger">{serverError}</p>}
        <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full">
          {isSubmitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default EventForm;
