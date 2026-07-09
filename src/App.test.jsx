import { describe, it, expect, beforeAll, afterEach, afterAll } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { setupServer } from "msw/node";
import { http, HttpResponse } from "msw";
import App from "./App";
import { getApiUrl } from "./utils";

export const mockNotes = [
  {
    userId: 1,
    id: 1,
    title: "Comprar café",
    body: "necesitamos más café para la oficina",
  },
  {
    userId: 1,
    id: 2,
    title: "Estudiar para el examen de Vitest",
    body: "repasar hooks, props y estado",
  },
  {
    userId: 1,
    id: 3,
    title: "Aprender MSW",
    body: "practicar mocking de peticiones con vitest",
  },
];

const server = setupServer(
  http.get(getApiUrl("posts"), () => HttpResponse.json(mockNotes)),
  http.post(getApiUrl("posts"), () => HttpResponse.json({ id: 4, title: "ideas", body: "nota", userId: 1 }, { status: 201 }))
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("Pruebas App.jsx", () => {
  it("1. Renderiza las 3 notas iniciales que regresa el mock", async () => {
    render(<App />);
    await waitFor(() => expect(screen.getAllByTestId("notas")).toHaveLength(3));
  });

  it('2. Renderiza el texto "Organiza tus Notas !"', () => {
    render(<App />);
    expect(screen.getByText("Organiza tus Notas !")).toBeInTheDocument();
  });

  it('3. Los títulos "Estudiar para el examen de React" y "Aprender MSW" deben aparecer', async () => {
    render(<App />);
    expect(await screen.findByText(/Estudiar para el examen de (React|Vitest)/i)).toBeInTheDocument();
    expect(screen.getByText("Aprender MSW")).toBeInTheDocument();
  });

  it('4. Agrega una nueva nota llamada "ideas" y verifica que se haya agregado', async () => {
    render(<App />);
    await userEvent.type(screen.getByTestId("inputNotas"), "ideas");
    await userEvent.click(screen.getByTestId("botonNotas"));
    expect(await screen.findByText("ideas")).toBeInTheDocument();
  });

  it("5. Muestra un mensaje de error si el servidor responde 500", async () => {
    server.use(
      http.get(getApiUrl("posts"), () => {
        return new HttpResponse(null, { status: 500 });
      })
    );
    render(<App />);
    expect(await screen.findByTestId("errorNotas")).toBeInTheDocument();
  });

  it('6. Muestra "No se encontraron notas" si el servidor regresa un arreglo vacío', async () => {
    server.use(
      http.get(getApiUrl("posts"), () => {
        return HttpResponse.json([]);
      })
    );
    render(<App />);
    expect(await screen.findByTestId("sinNotas")).toHaveTextContent("No se encontraron notas");
  });
});