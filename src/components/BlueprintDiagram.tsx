export function BlueprintDiagram() {
  return (
    <div className="blueprint-svg-wrap">
      <svg
        className="blueprint-svg"
        viewBox="0 0 580 400"
        role="img"
        aria-label="Class diagram of a parking lot: ParkingLot composes ParkingLevel and Ticket, ParkingLevel aggregates ParkingSpot, ParkingSpot holds a Vehicle, and Ticket uses PricingStrategy."
      >
        <defs>
          <pattern id="bp-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#dbe4f0" strokeWidth="0.6" />
          </pattern>
          <marker
            id="bp-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#10233f" />
          </marker>
        </defs>

        <rect x="0" y="0" width="580" height="400" fill="url(#bp-grid)" />

        <g className="bp-lines">
          <polyline
            className="bp-line"
            points="224,176 245,176 245,70 280,70"
            fill="none"
            stroke="#10233f"
            strokeWidth="1.6"
          />
          <polygon points="204,176 214,169 224,176 214,183" fill="#10233f" />
          <text x="232" y="166" className="bp-mult">1</text>
          <text x="268" y="62" className="bp-mult">*</text>

          <polygon
            className="bp-line"
            points="363,106 355,114 363,122 371,114"
            fill="#ffffff"
            stroke="#10233f"
            strokeWidth="1.6"
          />
          <line
            className="bp-line"
            x1="363"
            y1="122"
            x2="363"
            y2="150"
            stroke="#10233f"
            strokeWidth="1.6"
          />
          <text x="372" y="136" className="bp-mult">1</text>
          <text x="372" y="149" className="bp-mult">*</text>

          <line
            className="bp-line"
            x1="446"
            y1="193"
            x2="476"
            y2="193"
            stroke="#10233f"
            strokeWidth="1.6"
          />
          <text x="450" y="185" className="bp-mult">0..1</text>

          <polygon points="114,270 106,278 114,286 122,278" fill="#10233f" />
          <line
            className="bp-line"
            x1="114"
            y1="286"
            x2="114"
            y2="300"
            stroke="#10233f"
            strokeWidth="1.6"
          />
          <text x="124" y="298" className="bp-mult">*</text>

          <line
            className="bp-line-dashed"
            x1="214"
            y1="332"
            x2="250"
            y2="332"
            stroke="#10233f"
            strokeWidth="1.5"
            strokeDasharray="5 4"
            markerEnd="url(#bp-arrow)"
          />
          <text x="222" y="324" className="bp-mult">uses</text>
        </g>

        <g className="bp-node" style={{ animationDelay: "60ms" }}>
          <rect x="24" y="142" width="180" height="128" fill="#ffffff" stroke="#10233f" strokeWidth="1.8" />
          <line x1="24" y1="170" x2="204" y2="170" stroke="#10233f" strokeWidth="1.2" />
          <text x="40" y="161" className="bp-title">ParkingLot</text>
          <text x="40" y="190" className="bp-field">- levels: ParkingLevel[]</text>
          <text x="40" y="207" className="bp-field">- active: Map&lt;plate, Ticket&gt;</text>
          <line x1="24" y1="216" x2="204" y2="216" stroke="#c3d0e2" strokeWidth="1" />
          <text x="40" y="234" className="bp-method">+ park(vehicle): Ticket</text>
          <text x="40" y="252" className="bp-method">+ unpark(plate): Receipt</text>
        </g>

        <g className="bp-node" style={{ animationDelay: "140ms" }}>
          <rect x="280" y="34" width="166" height="72" fill="#ffffff" stroke="#10233f" strokeWidth="1.8" />
          <line x1="280" y1="58" x2="446" y2="58" stroke="#10233f" strokeWidth="1.2" />
          <text x="296" y="50" className="bp-title">ParkingLevel</text>
          <text x="296" y="78" className="bp-field">- spots: ParkingSpot[]</text>
          <text x="296" y="95" className="bp-method">+ freeSpots(): number</text>
        </g>

        <g className="bp-node" style={{ animationDelay: "220ms" }}>
          <rect x="280" y="150" width="166" height="86" fill="#ffffff" stroke="#10233f" strokeWidth="1.8" />
          <line x1="280" y1="174" x2="446" y2="174" stroke="#10233f" strokeWidth="1.2" />
          <text x="296" y="166" className="bp-title">ParkingSpot</text>
          <text x="296" y="194" className="bp-field">- id, type</text>
          <text x="296" y="211" className="bp-field">- vehicle: Vehicle | null</text>
          <text x="296" y="228" className="bp-method">+ occupy(v), release()</text>
        </g>

        <g className="bp-node" style={{ animationDelay: "300ms" }}>
          <rect x="476" y="150" width="94" height="86" fill="#ffffff" stroke="#10233f" strokeWidth="1.8" />
          <line x1="476" y1="174" x2="570" y2="174" stroke="#10233f" strokeWidth="1.2" />
          <text x="489" y="166" className="bp-title">Vehicle</text>
          <text x="489" y="194" className="bp-field">- plate</text>
          <text x="489" y="211" className="bp-field">- type</text>
          <text x="489" y="228" className="bp-method">+ kind()</text>
        </g>

        <g className="bp-node" style={{ animationDelay: "380ms" }}>
          <rect x="24" y="300" width="190" height="64" fill="#ffffff" stroke="#10233f" strokeWidth="1.8" />
          <line x1="24" y1="324" x2="214" y2="324" stroke="#10233f" strokeWidth="1.2" />
          <text x="40" y="316" className="bp-title">Ticket</text>
          <text x="40" y="342" className="bp-field">- vehicle, spot, entryTime</text>
          <text x="40" y="357" className="bp-field">- closed: boolean</text>
        </g>

        <g className="bp-node" style={{ animationDelay: "460ms" }}>
          <rect x="280" y="294" width="210" height="78" fill="#eef3ff" stroke="#10233f" strokeWidth="1.8" />
          <line x1="280" y1="316" x2="490" y2="316" stroke="#10233f" strokeWidth="1.2" />
          <text x="296" y="309" className="bp-stereo">&lt;&lt;interface&gt;&gt;</text>
          <text x="296" y="334" className="bp-title">PricingStrategy</text>
          <text x="296" y="354" className="bp-method">+ price(hours): number</text>
        </g>

        <g className="bp-ruler" aria-hidden="true">
          <line x1="24" y1="386" x2="570" y2="386" stroke="#10233f" strokeWidth="1" opacity="0.35" />
          <line x1="24" y1="382" x2="24" y2="390" stroke="#10233f" strokeWidth="1" opacity="0.35" />
          <line x1="120" y1="384" x2="120" y2="388" stroke="#10233f" strokeWidth="1" opacity="0.35" />
          <line x1="216" y1="382" x2="216" y2="390" stroke="#10233f" strokeWidth="1" opacity="0.35" />
          <line x1="312" y1="384" x2="312" y2="388" stroke="#10233f" strokeWidth="1" opacity="0.35" />
          <line x1="408" y1="382" x2="408" y2="390" stroke="#10233f" strokeWidth="1" opacity="0.35" />
          <line x1="504" y1="384" x2="504" y2="388" stroke="#10233f" strokeWidth="1" opacity="0.35" />
          <line x1="570" y1="382" x2="570" y2="390" stroke="#10233f" strokeWidth="1" opacity="0.35" />
        </g>
      </svg>
    </div>
  );
}
