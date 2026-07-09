import { useState } from "react";

const NoteForm = ({ addNote }) => {
  const [value, setValue] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    addNote(value);
    setValue("");
  };

  return (
    <form className="NoteForm" onSubmit={handleSubmit}>
      <input
        data-testid="inputNotas"
        name="noteinput"
        type="text"
        className="note-input"
        placeholder="¿Qué quieres anotar hoy?"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <button type="submit" className="note-btn" data-testid="botonNotas">
        Agregar Nota
      </button>
    </form>
  );
};

export default NoteForm;
