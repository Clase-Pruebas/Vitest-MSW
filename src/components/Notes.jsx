const Notes = ({ notes, error }) => {
  if (error) {
    return (
      <p data-testid="errorNotas" className="Note-error">
        {error}
      </p>
    );
  }

  return (
    <>
      {notes.length > 0 ? (
        <ul>
          {notes.map((note) => (
            <li data-testid="notas" key={note.id} className="Note">
              {note.title}
            </li>
          ))}
        </ul>
      ) : (
        <p className="Note" data-testid="sinNotas">
          No se encontraron notas
        </p>
      )}
    </>
  );
};

export default Notes;
