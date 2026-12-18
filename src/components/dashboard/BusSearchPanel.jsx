import { FiMapPin, FiRepeat, FiRotateCcw, FiSearch } from "react-icons/fi";
import Badge from "../ui/Badge.jsx";
import Button from "../ui/Button.jsx";
import Card from "../ui/Card.jsx";

export const SEARCH_MODES = [
  { id: "all", label: "All Criteria" },
  { id: "busNumber", label: "Bus Number" },
  { id: "startingLocation", label: "Starting Location" },
  { id: "destination", label: "Destination" },
  { id: "route", label: "Route" },
  { id: "busStop", label: "Bus Stop" },
];

const QUICK_SUGGESTIONS = {
  all: [
    { label: "CB-104", field: "busNumber", value: "CB-104" },
    { label: "Kadapa → Rajampet", field: "route", value: "R-01" },
    { label: "Vontimitta Temple", field: "busStop", value: "Vontimitta Temple" },
    { label: "Proddatur", field: "destination", value: "Proddatur" },
  ],
  busNumber: [
    { label: "CB-104", field: "busNumber", value: "CB-104" },
    { label: "CB-208", field: "busNumber", value: "CB-208" },
    { label: "CB-312", field: "busNumber", value: "CB-312" },
    { label: "CB-415", field: "busNumber", value: "CB-415" },
  ],
  startingLocation: [
    { label: "Kadapa RTC Complex", field: "startingLocation", value: "Kadapa RTC Complex" },
    { label: "Rajampet Bus Stand", field: "startingLocation", value: "Rajampet Bus Stand" },
    { label: "Kadapa Railway Station", field: "startingLocation", value: "Kadapa Railway Station" },
  ],
  destination: [
    { label: "Rajampet Bus Stand", field: "destination", value: "Rajampet Bus Stand" },
    { label: "Proddatur Bus Stand", field: "destination", value: "Proddatur Bus Stand" },
    { label: "Tirupati Central", field: "destination", value: "Tirupati Central" },
  ],
  route: [
    { label: "R-01 Kadapa – Rajampet", field: "route", value: "R-01" },
    { label: "R-04 Kadapa – Proddatur", field: "route", value: "R-04" },
    { label: "R-07 Kadapa – Tirupati", field: "route", value: "R-07" },
  ],
  busStop: [
    { label: "Seven Roads Circle", field: "busStop", value: "Seven Roads Circle" },
    { label: "Vontimitta Temple", field: "busStop", value: "Vontimitta Temple" },
    { label: "Nandalur Junction", field: "busStop", value: "Nandalur Junction" },
  ],
};

const inputClasses =
  "min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-ink outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100";

export default function BusSearchPanel({
  criteria,
  onChangeCriteria,
  onSubmitSearch,
  onResetSearch,
  locations = [],
  routes = [],
  stops = [],
  inputRef,
}) {
  const activeMode = criteria.searchBy || "all";

  function updateField(field, value) {
    onChangeCriteria({ ...criteria, [field]: value });
  }

  function handleModeChange(modeId) {
    onChangeCriteria({ ...criteria, searchBy: modeId });
  }

  function handleSwapLocations() {
    onChangeCriteria({
      ...criteria,
      startingLocation: criteria.destination,
      destination: criteria.startingLocation,
    });
  }

  function handleSuggestionClick(suggestion) {
    const nextCriteria = {
      ...criteria,
      searchBy: suggestion.field,
      [suggestion.field]: suggestion.value,
    };
    onChangeCriteria(nextCriteria);
    onSubmitSearch(nextCriteria);
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    onSubmitSearch(criteria);
  }

  const suggestions = QUICK_SUGGESTIONS[activeMode] || QUICK_SUGGESTIONS.all;

  return (
    <Card
      title="Search Buses & Routes"
      subtitle="Filter sample demo buses by bus number, starting location, destination, route, or bus stop."
      badge={<Badge variant="amber">Demo Search</Badge>}
      headerAction={
        <button
          type="button"
          onClick={onResetSearch}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-500 transition-colors hover:bg-slate-100 hover:text-ink"
        >
          <FiRotateCcw size={13} aria-hidden="true" />
          Reset
        </button>
      }
    >
      <form onSubmit={handleFormSubmit} className="space-y-4">
        {/* Search-by mode pills */}
        <div
          role="tablist"
          aria-label="Search criteria selector"
          className="flex flex-wrap gap-2"
        >
          {SEARCH_MODES.map((mode) => {
            const selected = activeMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => handleModeChange(mode.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                  selected
                    ? "bg-brand-600 text-white shadow-sm"
                    : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                }`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>

        {/* Inputs depending on mode */}
        {activeMode === "all" && (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
            <div>
              <label
                htmlFor="search-bus-number"
                className="mb-1.5 block text-xs font-bold text-slate-600"
              >
                Bus number
              </label>
              <input
                ref={inputRef}
                id="search-bus-number"
                type="text"
                value={criteria.busNumber}
                onChange={(e) => updateField("busNumber", e.target.value)}
                placeholder="e.g. CB-104"
                className={inputClasses}
              />
            </div>

            <div className="relative">
              <label
                htmlFor="search-starting-location"
                className="mb-1.5 block text-xs font-bold text-slate-600"
              >
                Starting location
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="search-starting-location"
                  type="text"
                  list="demo-locations-list"
                  value={criteria.startingLocation}
                  onChange={(e) => updateField("startingLocation", e.target.value)}
                  placeholder="e.g. Kadapa"
                  className={inputClasses}
                />
                <button
                  type="button"
                  onClick={handleSwapLocations}
                  title="Swap starting location and destination"
                  aria-label="Swap starting location and destination"
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                >
                  <FiRepeat size={15} />
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="search-destination"
                className="mb-1.5 block text-xs font-bold text-slate-600"
              >
                Destination
              </label>
              <input
                id="search-destination"
                type="text"
                list="demo-locations-list"
                value={criteria.destination}
                onChange={(e) => updateField("destination", e.target.value)}
                placeholder="e.g. Rajampet"
                className={inputClasses}
              />
            </div>

            <div>
              <label
                htmlFor="search-route"
                className="mb-1.5 block text-xs font-bold text-slate-600"
              >
                Route
              </label>
              <input
                id="search-route"
                type="text"
                list="demo-routes-list"
                value={criteria.route}
                onChange={(e) => updateField("route", e.target.value)}
                placeholder="e.g. R-01 or Express"
                className={inputClasses}
              />
            </div>

            <div>
              <label
                htmlFor="search-bus-stop"
                className="mb-1.5 block text-xs font-bold text-slate-600"
              >
                Bus stop
              </label>
              <input
                id="search-bus-stop"
                type="text"
                list="demo-stops-list"
                value={criteria.busStop}
                onChange={(e) => updateField("busStop", e.target.value)}
                placeholder="e.g. Vontimitta Temple"
                className={inputClasses}
              />
            </div>
          </div>
        )}

        {activeMode === "busNumber" && (
          <div>
            <label
              htmlFor="single-bus-number"
              className="mb-1.5 block text-xs font-bold text-slate-600"
            >
              Search by bus number or vehicle code
            </label>
            <input
              ref={inputRef}
              id="single-bus-number"
              type="text"
              value={criteria.busNumber}
              onChange={(e) => updateField("busNumber", e.target.value)}
              placeholder="Enter bus number (e.g. CB-104, CB-312, AP-04-CB)"
              className={inputClasses}
            />
          </div>
        )}

        {activeMode === "startingLocation" && (
          <div>
            <label
              htmlFor="single-starting-location"
              className="mb-1.5 block text-xs font-bold text-slate-600"
            >
              Search by starting location
            </label>
            <input
              ref={inputRef}
              id="single-starting-location"
              type="text"
              list="demo-locations-list"
              value={criteria.startingLocation}
              onChange={(e) => updateField("startingLocation", e.target.value)}
              placeholder="Enter starting point (e.g. Kadapa RTC Complex, Rajampet)"
              className={inputClasses}
            />
          </div>
        )}

        {activeMode === "destination" && (
          <div>
            <label
              htmlFor="single-destination"
              className="mb-1.5 block text-xs font-bold text-slate-600"
            >
              Search by destination
            </label>
            <input
              ref={inputRef}
              id="single-destination"
              type="text"
              list="demo-locations-list"
              value={criteria.destination}
              onChange={(e) => updateField("destination", e.target.value)}
              placeholder="Enter destination (e.g. Rajampet Bus Stand, Tirupati)"
              className={inputClasses}
            />
          </div>
        )}

        {activeMode === "route" && (
          <div>
            <label
              htmlFor="single-route"
              className="mb-1.5 block text-xs font-bold text-slate-600"
            >
              Search by route code or corridor name
            </label>
            <input
              ref={inputRef}
              id="single-route"
              type="text"
              list="demo-routes-list"
              value={criteria.route}
              onChange={(e) => updateField("route", e.target.value)}
              placeholder="Enter route code or name (e.g. R-01, Express Corridor)"
              className={inputClasses}
            />
          </div>
        )}

        {activeMode === "busStop" && (
          <div>
            <label
              htmlFor="single-bus-stop"
              className="mb-1.5 block text-xs font-bold text-slate-600"
            >
              Search by intermediate or terminal bus stop
            </label>
            <input
              ref={inputRef}
              id="single-bus-stop"
              type="text"
              list="demo-stops-list"
              value={criteria.busStop}
              onChange={(e) => updateField("busStop", e.target.value)}
              placeholder="Enter bus stop (e.g. Seven Roads Circle, Vontimitta Temple)"
              className={inputClasses}
            />
          </div>
        )}

        <datalist id="demo-locations-list">
          {locations.map((loc) => (
            <option key={loc} value={loc} />
          ))}
        </datalist>
        <datalist id="demo-routes-list">
          {routes.map((route) => (
            <option key={route} value={route} />
          ))}
        </datalist>
        <datalist id="demo-stops-list">
          {stops.map((stop) => (
            <option key={stop} value={stop} />
          ))}
        </datalist>

        <div className="flex flex-col gap-3 border-t border-slate-100 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-400">
              <FiMapPin size={12} aria-hidden="true" />
              Try demo:
            </span>
            {suggestions.map((item) => (
              <button
                key={`${item.field}-${item.label}`}
                type="button"
                onClick={() => handleSuggestionClick(item)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600 transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
              >
                {item.label}
              </button>
            ))}
          </div>

          <Button type="submit" className="min-h-11 px-5 py-2.5 sm:shrink-0">
            <FiSearch size={16} aria-hidden="true" />
            Search Buses
          </Button>
        </div>
      </form>
    </Card>
  );
}
