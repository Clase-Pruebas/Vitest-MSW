import { useEffect, useState } from "react";
import NoteForm from "./NoteForm";
import Notes from "./Notes";
import { getApiUrl } from "../utils";

const NoteWrapper = () => {
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState("");

  const fetchNotes = async () => {
    try {
      const response = await fetch(getApiUrl("posts"));
      if (!response.ok) throw new Error("Respuesta no exitosa del servidor");
      const data = await response.json();
      setNotes(data.slice(0, 10));
    } catch (err) {
      setError("Error al obtener las notas");
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const addNote = async (note) => {
    if (note.trim() === "") return;

    try {
      const response = await fetch(getApiUrl("posts"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: note,
          body: "nota de prueba",
          userId: Math.floor(Math.random() * 10),
        }),
      });
      const data = await response.json();
      setNotes([data, ...notes]);
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="NoteWrapper">
      <h1>Organiza tus Notas !</h1>
      <NoteForm addNote={addNote} />
      <Notes notes={notes} error={error} />
    </div>
  );
};

export default NoteWrapper;
