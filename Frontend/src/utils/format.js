const dateFormat = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const timeFormat = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" });
const priceFormat = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2, minimumFractionDigits: 0 });

export const formatDate = (value) => dateFormat.format(new Date(value));
export const formatTime = (value) => timeFormat.format(new Date(value));
export const formatDateTime = (value) => `${formatDate(value)}, ${formatTime(value)}`;
export const formatPrice = (rupees) => (rupees === 0 ? "Free" : priceFormat.format(rupees));
export const formatMoney = (rupees) => priceFormat.format(rupees);

// <input type="datetime-local"> needs local time without a timezone suffix.
export const toInputDate = (value) => {
  const date = new Date(value);
  return new Date(date - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export const CATEGORIES = [
  { value: "tech", label: "Tech" },
  { value: "music", label: "Music" },
  { value: "sports", label: "Sports" },
  { value: "college", label: "College" },
  { value: "corporate", label: "Corporate" },
  { value: "other", label: "Other" },
];

export const categoryLabel = (value) => CATEGORIES.find((item) => item.value === value)?.label ?? value;
