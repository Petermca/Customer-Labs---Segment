import React, { useState } from "react";
import "./App.css";

const SCHEMA_OPTIONS = [
  { label: "First Name", value: "first_name", type: "user" },
  { label: "Last Name", value: "last_name", type: "user" },
  { label: "Gender", value: "gender", type: "user" },
  { label: "Age", value: "age", type: "user" },
  { label: "Account Name", value: "account_name", type: "group" },
  { label: "City", value: "city", type: "group" },
  { label: "State", value: "state", type: "group" }
];

const WEBHOOK_URL = "https://webhook.site/f9ed4f56-9582-483f-a372-40211890bb3c";

export default function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [segmentName, setSegmentName] = useState("");
  const [mainSelect, setMainSelect] = useState("");
  const [addedSchemas, setAddedSchemas] = useState([]);

  const nextId = () => Date.now() + Math.floor(Math.random() * 1000);

  const selectedValues = () => addedSchemas.map((s) => s.value).filter(Boolean);

  const addSchemaFunction = () => {
    if (!mainSelect) return;
    if (selectedValues().includes(mainSelect)) {
      setMainSelect("");
      return;
    }
    setAddedSchemas((prev) => [...prev, { id: nextId(), value: mainSelect }]);
    setMainSelect("");
  };

  const changeInnerFunction = (id, newValue) => {
    setAddedSchemas((prev) =>
      prev.map((p) => (p.id === id ? { ...p, value: newValue } : p))
    );
  };

  const removeSchemaFunction = (id) => {
    setAddedSchemas((prev) => prev.filter((p) => p.id !== id));
  };

  const saveSegmentFunction = async () => {
    if (!segmentName.trim()) {
      alert("Please enter a segment name.");
      return;
    }

    const schemaPayload = addedSchemas
      .filter((s) => s.value)
      .map((s) => {
        const opt = SCHEMA_OPTIONS.find((o) => o.value === s.value);
        return { [s.value]: opt ? opt.label : s.value };
      });

    const payload = {
      segment_name: segmentName.trim(),
      schema: schemaPayload
    };

    try {
      const res = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      alert("Segment saved successfully!");
      setSegmentName("");
      setAddedSchemas([]);
      setIsModalOpen(false);
    } catch (err) {
      alert("Failed to send to webhook.");
    }
  };

  const optionsForInner = (currentId) => {
    const otherSelected = addedSchemas
      .filter((s) => s.id !== currentId)
      .map((s) => s.value)
      .filter(Boolean);

    return SCHEMA_OPTIONS.filter((o) => !otherSelected.includes(o.value)).map(
      (o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      )
    );
  };

  const mainOptions = SCHEMA_OPTIONS.filter(
    (o) => !selectedValues().includes(o.value)
  ).map((o) => (
    <option key={o.value} value={o.value}>
      {o.label}
    </option>
  ));

  return (
    <div className="app-container">
      <button className="open-modal-btn" onClick={() => setIsModalOpen(true)}>
        Save segment
      </button>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <span title="Back"  onClick={() => setIsModalOpen(false)} className="back-arrow">←</span>
              <h2>Saving Segment</h2>
            </div>

            <div className="modal-body">
              <label className="field-label">Enter the Name of the Segment</label>
              <input className="input-box" value={segmentName}
                onChange={(e) => setSegmentName(e.target.value)}
                placeholder="Name of the segment"
              />

              <p className="instruction-text">
                To save your segment, you need to add the schemas to build the query
              </p>

              <div className="legend">
                <span className="dot user"></span> User Traits
                <span className="dot group"></span> Group Traits
              </div>

              <div className="schema-box">
                {addedSchemas.map((s) => {
                  const schema = SCHEMA_OPTIONS.find((o) => o.value === s.value);
                  const dotClass = schema?.type === "group" ? "group" : "user";
                  return (
                    <div key={s.id} className="schema-row">
                      <span className={`dot ${dotClass}`}></span>
                      <select value={s.value}
                        onChange={(e) => changeInnerFunction(s.id, e.target.value)}
                        className="dropdown"
                      >
                        <option value="">Select schema</option>
                        {optionsForInner(s.id)}
                      </select>
                      <button className="remove-btn" onClick={() => removeSchemaFunction(s.id)} >
                        –
                      </button>
                    </div>
                  );
                })}

                <div className="schema-row">
                  <select value={mainSelect}
                    onChange={(e) => setMainSelect(e.target.value)}
                    className="dropdown"
                  >
                    <option value="">Add schema to segment</option>
                    {mainOptions}
                  </select>
                  <button className="remove-btn" disabled>
                    –
                  </button>
                </div>

                <button className="add-new-btn" onClick={addSchemaFunction}>
                  + Add new schema
                </button>
              </div>

              <div className="action-buttons">
                <button className="save-btn" onClick={saveSegmentFunction}>
                  Save the Segment
                </button>
                <button className="cancel-btn" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}