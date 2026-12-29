import { useCallback, useEffect, useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "/api";

function App() {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchSlots = useCallback(async ({ showSpinner = false } = {}) => {
    if (showSpinner) {
      setLoading(true);
    }
    setError("");

    try {
      const response = await fetch(`${API_BASE}/parking`);
      if (!response.ok) {
        throw new Error(`Server responded with status ${response.status}`);
      }
      const data = await response.json();
      setSlots(data);
    } catch (err) {
      setError(
        `Could not load parking slots. Please check that the backend is running. (${err.message})`
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSlots({ showSpinner: true });
  }, [fetchSlots]);

  async function handleToggle(slotId) {
    setUpdatingId(slotId);
    setError("");

    try {
      const response = await fetch(`${API_BASE}/parking/${slotId}/toggle`, {
        method: "PATCH",
      });
      if (!response.ok) {
        throw new Error(`Update failed with status ${response.status}`);
      }
      await fetchSlots();
    } catch (err) {
      setError(`Could not update parking space. (${err.message})`);
    } finally {
      setUpdatingId(null);
    }
  }

  const totalCount = slots.length;
  const availableCount = slots.filter(
    (slot) => slot.status === "available"
  ).length;
  const occupiedCount = totalCount - availableCount;

  return (
    <div className="page">
      <div className="container">
        <header className="header">
          <div>
            <p className="eyebrow">Smart Parking Dashboard</p>
            <h1>ParkSense — Smart Parking Availability</h1>
            <p className="subtitle">
              View live parking availability and update any slot status with one
              click.
            </p>
          </div>
          <button
            type="button"
            className="refresh-btn"
            onClick={() => fetchSlots({ showSpinner: true })}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </header>

        <section className="summary-grid" aria-label="Parking summary">
          <div className="summary-card summary-total">
            <span className="summary-label">Total Spaces</span>
            <strong className="summary-value">{totalCount}</strong>
          </div>
          <div className="summary-card summary-available">
            <span className="summary-label">Available</span>
            <strong className="summary-value">{availableCount}</strong>
          </div>
          <div className="summary-card summary-occupied">
            <span className="summary-label">Occupied</span>
            <strong className="summary-value">{occupiedCount}</strong>
          </div>
        </section>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {loading && slots.length === 0 ? (
          <div className="status-box">Loading parking spaces...</div>
        ) : slots.length === 0 && !error ? (
          <div className="status-box">No parking spaces found.</div>
        ) : (
          <section className="slots-grid" aria-label="Parking spaces">
            {slots.map((slot) => {
              const isAvailable = slot.status === "available";
              const isUpdating = updatingId === slot._id;

              return (
                <article
                  key={slot._id}
                  className={`slot-card ${
                    isAvailable ? "slot-available" : "slot-occupied"
                  }`}
                >
                  <div className="slot-top">
                    <span className="slot-label">{slot.label}</span>
                    <span
                      className={`status-badge ${
                        isAvailable ? "badge-available" : "badge-occupied"
                      }`}
                    >
                      <span className="status-dot" aria-hidden="true" />
                      {isAvailable ? "Available" : "Occupied"}
                    </span>
                  </div>

                  <p className="slot-meta">
                    {isAvailable
                      ? "Ready for a vehicle"
                      : "Currently in use"}
                  </p>

                  <button
                    type="button"
                    className={`toggle-btn ${
                      isAvailable ? "btn-mark-occupied" : "btn-mark-available"
                    }`}
                    onClick={() => handleToggle(slot._id)}
                    disabled={isUpdating}
                  >
                    {isUpdating
                      ? "Updating..."
                      : isAvailable
                      ? "Mark Occupied"
                      : "Mark Available"}
                  </button>
                </article>
              );
            })}
          </section>
        )}

        <footer className="footer">
          ParkSense • React + Express + MongoDB • Auto-deployed via GitHub
          Actions to AWS EC2
        </footer>
      </div>
    </div>
  );
}

export default App;
