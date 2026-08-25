import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import App from "./App";
import { mockNotes } from "./mocks/handlers";
import { server } from "./mocks/server";
import { getApiUrl } from "./utils";

describe("App", () => {
  it("renderiza las 3 notas iniciales que regresa el mock", async () => {
    render(<App />);

    const notes = await screen.findAllByTestId("notas");

    await waitFor(() => {
      expect(notes).toHaveLength(mockNotes.length);
    });
  });

  it("renderiza el texto 'Organiza tus Notas!'", async () => {
    render(<App />);

    await screen.findAllByTestId("notas");

    expect(
      screen.getByRole("heading", { level: 1, name: /Organiza tus Notas !/i })
    ).toBeInTheDocument();
  });

  it("muestra los títulos 'Estudiar para el examen de Vitest' y 'Aprender MSW'", async () => {
    render(<App />);

    await screen.findAllByTestId("notas");

    expect(screen.getByText(/Estudiar para el examen de Vitest/i)).toBeInTheDocument();
    expect(screen.getByText(/Aprender MSW/i)).toBeInTheDocument();
  });

  it("agrega una nueva nota llamada 'ideas' y la muestra", async () => {
    render(<App />);

    await screen.findAllByTestId("notas");

    await userEvent.type(screen.getByTestId("inputNotas"), "ideas");
    await userEvent.click(screen.getByTestId("botonNotas"));

    await waitFor(() => {
      expect(screen.getByText(/ideas/i)).toBeInTheDocument();
    });
  });

  it("muestra un mensaje de error si el servidor responde 500", async () => {
    server.use(
      http.get(getApiUrl("posts"), () => {
        return new HttpResponse(null, { status: 500 });
      })
    );

    render(<App />);

    expect(await screen.findByTestId("errorNotas")).toHaveTextContent(
      /Error al obtener las notas/i
    );
  });

  it("muestra 'No se encontraron notas' si el servidor regresa un arreglo vacío", async () => {
    server.use(
      http.get(getApiUrl("posts"), () => {
        return HttpResponse.json([]);
      })
    );

    render(<App />);

    expect(await screen.findByTestId("sinNotas")).toHaveTextContent(
      /No se encontraron notas/i
    );
  });
});
