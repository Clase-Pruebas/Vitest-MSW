import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import { getApiUrl } from "../utils";
import App from "../App";

describe("App", () => {
  it("renderiza las 3 notas iniciales que regresa el mock", async () => {
    render(<App />);
    const notas = await screen.findAllByTestId("notas");
    expect(notas).toHaveLength(3);
  });

  it('renderiza el texto "Organiza tus Notas !"', async () => {
    render(<App />);
    expect(await screen.findByText("Organiza tus Notas !")).toBeInTheDocument();
  });

  it('los títulos "Estudiar para el examen de Vitest" y "Aprender MSW" deben aparecer', async () => {
    render(<App />);
    expect(await screen.findByText("Estudiar para el examen de Vitest")).toBeInTheDocument();
    expect(await screen.findByText("Aprender MSW")).toBeInTheDocument();
  });

  it('agrega una nueva nota llamada "ideas" y verifica que se haya agregado', async () => {
    const user = userEvent.setup();
    render(<App />);
    const initialNotas = await screen.findAllByTestId("notas");
    expect(initialNotas).toHaveLength(3);
    const input = screen.getByTestId("inputNotas");
    const boton = screen.getByTestId("botonNotas");
    await user.type(input, "ideas");
    await user.click(boton);
    const notas = await screen.findAllByTestId("notas");
    expect(notas).toHaveLength(4);
    expect(screen.getByText("ideas")).toBeInTheDocument();
  });

  it("muestra un mensaje de error si el servidor responde 500", async () => {
    server.use(http.get(getApiUrl("posts"), () => { return new HttpResponse(null, { status: 500 });
  })
    );
    render(<App />);
    expect(await screen.findByText("Error al obtener las notas")).toBeInTheDocument();
  });

  it('muestra "No se encontraron notas" si el servidor regresa un arreglo vacío', async () => {
    server.use(http.get(getApiUrl("posts"), () => {
        return HttpResponse.json([]);
      })
    );

    render(<App />);
    expect(await screen.findByText("No se encontraron notas")).toBeInTheDocument();
  });
});
