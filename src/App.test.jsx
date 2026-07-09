import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { server } from "./mocks/server";
import { getApiUrl } from "./utils";
import App from "./App";

describe("App", () => {
  
  // prueba 1
  it("Renderiza las 3 notas iniciales que regresa el mock", async () => {
    render(<App />);
    const items = await screen.findAllByTestId("notas");
    expect(items).toHaveLength(3);
  });
  
  // prueba 2
  it('Renderiza el texto "Organiza tus Notas !"', async () => {
    render(<App />);
    expect(await screen.findByText("Organiza tus Notas !")).toBeInTheDocument();
  });

  // prueba 3
  it('Los títulos Estudiar para el examen de Vitest y Aprender MSW deben aparecer', async () => {
    render(<App />);
    expect(await screen.findByText("Estudiar para el examen de Vitest")).toBeInTheDocument();
    expect(await screen.findByText("Aprender MSW")).toBeInTheDocument();
  });

  // prueba 4
  it('Agrega una nueva nota llamada ideas y verifica que se haya agregado', async () => {
    const user = userEvent.setup();
    render(<App />);
    
    await screen.findAllByTestId("notas");
    const input = screen.getByTestId("inputNotas");
    const boton = screen.getByTestId("botonNotas");
    await user.type(input, "ideas");
    await user.click(boton);
    expect(await screen.findByText("ideas")).toBeInTheDocument();
  });

  // prueba 5
  it("Muestra un mensaje de error si el servidor responde 500", async () => {
    server.use(
      http.get(getApiUrl("posts"), () => {
        return new HttpResponse(null, { status: 500 });
      })
    );
    
    render(<App />);
    expect(await screen.findByTestId("errorNotas")).toHaveTextContent(
      "Error al obtener las notas"
    );
  });

  // prueba 6
  it('Muestra No se encontraron notas si el servidor regresa un arreglo vacío', async () => {
    server.use(
      http.get(getApiUrl("posts"), () => {
        return HttpResponse.json([]);
      })
    );
    
    render(<App />);
    expect(await screen.findByTestId("sinNotas")).toBeInTheDocument();
  });
});