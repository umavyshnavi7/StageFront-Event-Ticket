import toast from 'react-hot-toast';

const STATUS_STYLES = {
  AVAILABLE: { bg: '#dcfce7', color: '#166534', label: 'Available' },
  HELD:      { bg: '#fef9c3', color: '#854d0e', label: 'On Hold'   },
  BOOKED:    { bg: '#fee2e2', color: '#991b1b', label: 'Booked'    },
};

export default function SeatMap({ seats, selectedSeats, onToggle, maxSelect = 8 }) {
  const sections = [...new Set(seats.map((s) => s.section))];

  const handleClick = (seat) => {
    if (seat.status !== 'AVAILABLE') return;
    if (!selectedSeats.includes(seat.id) && selectedSeats.length >= maxSelect) {
      toast.error(`You can select up to ${maxSelect} seats per booking`);
      return;
    }
    onToggle(seat.id);
  };

  return (
    <div className="seat-map">
      <div className="stage-label">🎭 &nbsp; S T A G E &nbsp; 🎭</div>

      {sections.map((section) => {
        const sectionSeats = seats.filter((s) => s.section === section);
        const price = sectionSeats[0]?.price;
        return (
          <div key={section} className="seat-section">
            <div className="section-header">
              <h4 className="section-label">{section}</h4>
              <span className="section-price">${price} / seat</span>
            </div>
            <div className="seats-grid">
              {sectionSeats.map((seat) => {
                const style    = STATUS_STYLES[seat.status] || STATUS_STYLES.AVAILABLE;
                const isSelected = selectedSeats.includes(seat.id);
                const isDisabled = seat.status !== 'AVAILABLE';
                return (
                  <button
                    key={seat.id}
                    className={`seat-btn ${isSelected ? 'selected' : ''} ${isDisabled ? 'disabled' : ''}`}
                    style={
                      isSelected
                        ? { background: '#7c3aed', color: '#fff', borderColor: '#5b21b6' }
                        : { background: style.bg, color: style.color }
                    }
                    onClick={() => handleClick(seat)}
                    title={`Row ${seat.row} · Seat ${seat.number} · ${style.label} · $${seat.price}`}
                    disabled={isDisabled}
                  >
                    {seat.row}{seat.number}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      <div className="seat-legend">
        {Object.entries(STATUS_STYLES).map(([, val]) => (
          <span key={val.label} className="legend-item">
            <span className="legend-dot" style={{ background: val.bg, border: `2px solid ${val.color}` }} />
            {val.label}
          </span>
        ))}
        <span className="legend-item">
          <span className="legend-dot" style={{ background: '#7c3aed', border: '2px solid #5b21b6' }} />
          Selected
        </span>
      </div>
    </div>
  );
}
