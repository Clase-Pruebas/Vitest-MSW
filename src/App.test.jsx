import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { server } from "./mocks/server";
import { getApiUrl } from "./utils";
import { describe, it, expect } from "vitest";
import App from "./App";

describe("App", () => {
  it("Renderiza las 3 notas iniciales que regresa el mock", async () => {
    render(<App />);
    const items = await screen.findAllByTestId("notas");
    expect(items).toHaveLength(3);
  });

  it('Renderiza el texto "Organiza tus Notas !"', () => {
    render(<App />);
    expect(screen.getByText("Organiza tus Notas !")).toBeInTheDocument();
  });

  it('Los títulos "Estudiar para el examen de React" y "Aprender MSW" deben aparecer', async () => {
    render(<App />);
    expect(await screen.findByText("Estudiar para el examen de React")).toBeInTheDocument();
    expect(await screen.findByText("Aprender MSW")).toBeInTheDocument();
  });

  it('Agrega una nueva nota llamada "ideas" y verifica que se haya agregado', async () => {
    server.use(
      http.post(getApiUrl("posts"), async ({ request }) => {
        const body = await request.json();
        return HttpResponse.json({
          id: 4,
          title: body.title,
          body: body.body,
          userId: body.userId,
        });
      })
    );

    render(<App />);
    const user = userEvent.setup();

    await screen.findAllByTestId("notas");

    await user.type(screen.getByTestId("inputNotas"), "ideas");
    await user.click(screen.getByTestId("botonNotas"));

    await waitFor(() => {
      expect(screen.getByText("ideas")).toBeInTheDocument();
    });
  });

  it("Muestra un mensaje de error si el servidor responde 500", async () => {
    server.use(
      http.get(getApiUrl("posts"), () => {
        return new HttpResponse(null, { status: 500 });
      })
    );

    render(<App />);

    await waitFor(() => {
      expect(screen.getByTestId("errorNotas")).toHaveTextContent(
        "Error al obtener las notas"
      );
    });
  });

  it('Muestra "No se encontraron notas" si el servidor regresa un arreglo vacío', async () => {
    server.use(
      http.get(getApiUrl("posts"), () => {
        return HttpResponse.json([]);
      })
    );

    render(<App />);

    await waitFor(() => {
      expect(screen.getByTestId("sinNotas")).toBeInTheDocument();
    });
  });
});
